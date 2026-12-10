(function () {
  "use strict";

  var Engine = typeof globalThis !== "undefined" && globalThis.N8nAuditorEngine
    ? globalThis.N8nAuditorEngine
    : require("../src/js/n8n-engine.js");

  function assert(cond, msg) {
    if (!cond) {
      throw new Error("ASSERTION FAILED: " + msg);
    }
  }

  function assertIncludes(haystack, needle, msg) {
    if (String(haystack).indexOf(needle) < 0) {
      throw new Error("ASSERTION FAILED (" + msg + "): expected " + JSON.stringify(needle) + " in:\n" + haystack);
    }
  }

  // Test 1: All 6 required preloaded starter blueprints parse and audit cleanly
  var expectedKeys = [
    "tech_stack_outbound",
    "sec_edgar_alert",
    "ofac_kyb_screening",
    "cisa_kev_sla",
    "api_changelog",
    "federal_grants"
  ];
  assert(Object.keys(Engine.STARTER_BLUEPRINTS).length === 6, "Must include exactly 6 starter blueprints");
  expectedKeys.forEach(function (key) {
    var bp = Engine.STARTER_BLUEPRINTS[key];
    assert(Boolean(bp && bp.workflow), "Missing blueprint: " + key);
    var res = Engine.auditWorkflow(JSON.stringify(bp.workflow));
    assert(res.ok === true, "Blueprint failed audit: " + key + " -> " + res.error);
    assert(res.score >= 0 && res.score <= 100, "Score out of range for " + key);
    assert(res.detectedActors.length >= 1, "Expected detected Apify actor in " + key);
  });

  // Test 2: Hardened SEC 8-K/13F & CISA KEV SLA blueprints score >= 95 (Grade A+)
  var secRes = Engine.auditWorkflow(Engine.STARTER_BLUEPRINTS.sec_edgar_alert.workflow);
  assert(secRes.score >= 95 && secRes.grade === "A+", "SEC blueprint should grade A+, got " + secRes.grade + " (" + secRes.score + ")");
  assert(secRes.graph.brokenConnections.length === 0, "SEC blueprint should have 0 broken connections");
  assert(secRes.graph.danglingNodes.length === 0, "SEC blueprint should have 0 dangling nodes");

  var kevRes = Engine.auditWorkflow(Engine.STARTER_BLUEPRINTS.cisa_kev_sla.workflow);
  assert(kevRes.score >= 95 && kevRes.grade === "A+", "KEV blueprint should grade A+, got " + kevRes.grade + " (" + kevRes.score + ")");

  // Test 3: OFAC KYB Screening blueprint catches broken connection, orphan node, unauth webhook & hardcoded Bearer token
  var ofacRes = Engine.auditWorkflow(Engine.STARTER_BLUEPRINTS.ofac_kyb_screening.workflow);
  assert(ofacRes.score < 70, "OFAC unhardened blueprint should score < 70, got " + ofacRes.score);
  assert(ofacRes.graph.brokenConnections.length === 1, "Expected 1 broken connection in OFAC blueprint");
  assert(ofacRes.graph.danglingNodes.length === 1 && ofacRes.graph.danglingNodes[0] === "Orphan Legacy CSV Archive", "Expected dangling node detection");
  var ofacSecCodes = ofacRes.secretFindings.map(function (f) { return f.code; }).join(",");
  assertIncludes(ofacSecCodes, "HARDCODED_HEADER_PAIR", "Detects hardcoded Bearer pair");
  assertIncludes(ofacSecCodes, "UNAUTHENTICATED_WEBHOOK", "Detects unauthenticated webhook");
  assertIncludes(ofacRes.hardenedPatchJson, '"onError": "continueErrorOutput"', "Remediation JSON recommends continueErrorOutput");

  // Test 4: Synthetic secret & SSRF patterns (constructed dynamically with zero literal keys in repo)
  var synOpenAi = "sk-" + "proj-" + "abcdef1234567890abcdef123456";
  var synApify = "apify_" + "api_" + "1234567890abcdef1234567890";
  var synAws = "AKIA" + "IOSFODNN7EXAMPLE";
  var synPem = "-----BEGIN " + "RSA PRIVATE " + "KEY-----";
  var dirtyWf = {
    name: "Dirty Secret Workflow",
    nodes: [
      { id: "1", name: "Trigger", type: "n8n-nodes-base.manualTrigger", parameters: {} },
      {
        id: "2",
        name: "Bad HTTP",
        type: "n8n-nodes-base.httpRequest",
        parameters: {
          url: "http://169.254.169.254/latest/meta-data/",
          apiKey: synOpenAi,
          apifyToken: synApify,
          awsKey: synAws,
          pem: synPem
        }
      }
    ],
    connections: {
      Trigger: { main: [[{ node: "Bad HTTP", type: "main", index: 0 }]] }
    }
  };
  var dirtyRes = Engine.auditWorkflow(dirtyWf);
  var dirtyCodes = dirtyRes.secretFindings.map(function (f) { return f.code; }).join(",");
  assertIncludes(dirtyCodes, "OPENAI_API_KEY", "Flags OpenAI pattern");
  assertIncludes(dirtyCodes, "APIFY_API_TOKEN", "Flags Apify token pattern");
  assertIncludes(dirtyCodes, "AWS_ACCESS_KEY", "Flags AWS key pattern");
  assertIncludes(dirtyCodes, "PEM_PRIVATE_KEY", "Flags PEM block");
  assertIncludes(dirtyCodes, "CLOUD_IMDS_SSRF", "Flags 169.254.169.254 IMDS SSRF");
  assert(dirtyRes.breakdown.secretHygiene === 0, "Multiple critical secret leaks should clamp secretHygiene to 0");

  // Test 5: Apify Pay-Per-Event (PPE) monthly cost calculator math & CSV export
  var ppe = Engine.estimateApifyPpeCost({
    actorId: "cisa-kev-nvd-radar-mcp",
    runsPerDay: 6,
    daysPerMonth: 30,
    queriesPerRun: 2,
    itemsPerRun: 10,
    llmCostPerRunUsd: 0.005
  });
  // per run apify = 0.005 + 2*0.010 + 10*0.003 = 0.055; + 0.005 llm = 0.060; * 180 runs = 10.80
  assert(ppe.monthlyRuns === 180, "Expected 180 monthly runs");
  assert(Math.abs(ppe.apifyPerRunUsd - 0.055) < 0.0001, "Expected $0.055 Apify/run, got " + ppe.apifyPerRunUsd);
  assert(Math.abs(ppe.monthlyTotalUsd - 10.80) < 0.01, "Expected $10.80 monthly total, got " + ppe.monthlyTotalUsd);
  assert(ppe.monthlySavingsUsd > 100, "Expected significant monthly savings vs legacy SaaS");
  assertIncludes(ppe.csvBudget, "monthly_total_usd,10.80", "CSV export contains monthly total");

  var inferred = Engine.inferPpeInputsFromAudit(Engine.auditWorkflow(Engine.STARTER_BLUEPRINTS.federal_grants.workflow));
  assert(inferred.actorId === "grants-gov-funding-radar-mcp", "Infers grants actor from workflow");
  assert(inferred.llmCostPerRunUsd > 0, "Infers non-zero LLM cost when langchain agent node is present");

  print("ALL_JS_TESTS_PASSED=5");
})();
