/*
 * DevPulse n8n Workflow JSON Auditor Studio — Zero-Upload Browser Controller
 * Strict CSP compatible: no inline scripts, DOM textContent/createElement only, zero eval, connect-src 'none'.
 */
(function () {
  "use strict";

  var Engine = typeof globalThis !== "undefined" ? globalThis.N8nAuditorEngine : null;

  var state = {
    activeMode: "linter",
    linterOutputMode: "patch",
    lastAudit: null,
    lastPpe: null
  };

  function byId(id) {
    return typeof document !== "undefined" && document.getElementById ? document.getElementById(id) : null;
  }

  function clearChildren(el) {
    while (el && el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function showToast(msg) {
    var toast = byId("toastMsg");
    if (!toast) {
      return;
    }
    toast.textContent = msg;
    toast.classList.remove("hidden");
    if (typeof setTimeout === "function") {
      setTimeout(function () {
        toast.classList.add("hidden");
      }, 2500);
    }
  }

  function applyTheme(theme) {
    if (typeof document === "undefined" || !document.documentElement) {
      return;
    }
    var next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    var btn = byId("themeToggleBtn");
    if (btn) {
      btn.textContent = next === "dark" ? "Light Theme" : "Dark Theme";
    }
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("devpulse_n8n_studio_theme", next);
      }
    } catch (_e) {
      // Ignore storage errors
    }
  }

  function initTheme() {
    var saved = "light";
    try {
      if (typeof localStorage !== "undefined") {
        var raw = localStorage.getItem("devpulse_n8n_studio_theme");
        if (raw === "dark" || raw === "light") {
          saved = raw;
        }
      }
    } catch (_e) {
      saved = "light";
    }
    applyTheme(saved);
    var btn = byId("themeToggleBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }
  }

  function fallbackCopy(content, label) {
    if (typeof document === "undefined" || !document.body) {
      return;
    }
    var ta = document.createElement("textarea");
    ta.value = content;
    ta.className = "sr-only-copy";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast((label || "Output") + " copied to clipboard.");
    } catch (_e) {
      showToast("Copy failed — select and copy manually.");
    }
    document.body.removeChild(ta);
  }

  function copyText(text, label) {
    var content = String(text || "");
    if (!content) {
      showToast("Nothing to copy yet.");
      return;
    }
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(content).then(
        function () { showToast((label || "Output") + " copied to clipboard."); },
        function () { fallbackCopy(content, label); }
      );
      return;
    }
    fallbackCopy(content, label);
  }

  function downloadFile(content, filename, mimeType) {
    if (typeof Blob === "undefined" || typeof URL === "undefined" || typeof document === "undefined") {
      return;
    }
    var blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (typeof setTimeout === "function") {
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    }
  }

  function makeBadgeClass(severity) {
    if (severity === "pass") { return "pill pill-success"; }
    if (severity === "warn" || severity === "medium") { return "pill pill-warn"; }
    return "pill pill-danger";
  }

  function appendFindingRow(container, badgeText, severity, titleText, detailText) {
    var row = document.createElement("div");
    row.className = "finding-row";

    var left = document.createElement("div");
    var titleEl = document.createElement("div");
    titleEl.className = "finding-title";
    titleEl.textContent = titleText;
    var detailEl = document.createElement("div");
    detailEl.className = "finding-detail";
    detailEl.textContent = detailText;
    left.appendChild(titleEl);
    left.appendChild(detailEl);

    var badge = document.createElement("span");
    badge.className = makeBadgeClass(severity);
    badge.textContent = badgeText;

    row.appendChild(left);
    row.appendChild(badge);
    container.appendChild(row);
  }

  function switchMode(mode) {
    state.activeMode = mode;
    var modeMap = {
      linter: { panel: "panelLinter", btn: "modeTabLinter" },
      secrets: { panel: "panelSecrets", btn: "modeTabSecrets" },
      ppe: { panel: "panelPpe", btn: "modeTabPpe" }
    };
    Object.keys(modeMap).forEach(function (k) {
      var panel = byId(modeMap[k].panel);
      var btn = byId(modeMap[k].btn);
      if (panel) {
        if (k === mode) { panel.classList.remove("hidden"); }
        else { panel.classList.add("hidden"); }
      }
      if (btn) {
        if (k === mode) { btn.classList.add("active"); }
        else { btn.classList.remove("active"); }
      }
    });
  }

  function renderLinterOutput() {
    var outEl = byId("linterOutputArea");
    var patchBtn = byId("linterOutputModePatchBtn");
    var repBtn = byId("linterOutputModeReportBtn");
    if (patchBtn) {
      if (state.linterOutputMode === "patch") { patchBtn.classList.add("active"); }
      else { patchBtn.classList.remove("active"); }
    }
    if (repBtn) {
      if (state.linterOutputMode === "report") { repBtn.classList.add("active"); }
      else { repBtn.classList.remove("active"); }
    }
    if (!outEl || !state.lastAudit || !state.lastAudit.ok) {
      if (outEl) { outEl.value = ""; }
      return;
    }
    outEl.value = state.linterOutputMode === "report"
      ? state.lastAudit.markdownReport
      : state.lastAudit.hardenedPatchJson;
  }

  function renderNodeInventory(inventory) {
    var tbody = byId("nodeInventoryBody");
    if (!tbody) {
      return;
    }
    clearChildren(tbody);
    for (var i = 0; i < inventory.length; i += 1) {
      var item = inventory[i];
      var tr = document.createElement("tr");

      var tdName = document.createElement("td");
      var strong = document.createElement("strong");
      strong.textContent = item.name;
      tdName.appendChild(strong);
      if (item.disabled) {
        var dis = document.createElement("span");
        dis.className = "pill pill-warn";
        dis.textContent = "Disabled";
        tdName.appendChild(document.createTextNode(" "));
        tdName.appendChild(dis);
      }

      var tdType = document.createElement("td");
      var codeEl = document.createElement("code");
      codeEl.textContent = item.type;
      tdType.appendChild(codeEl);

      var tdRole = document.createElement("td");
      var roleText = item.isTrigger ? "Trigger" : (item.isAi ? "AI / MCP" : (item.isExternal ? "External Call" : "Transform / Note"));
      tdRole.textContent = roleText + " (in:" + item.inDegree + " / out:" + item.outDegree + ")";

      var tdRetry = document.createElement("td");
      if (!item.isExternal) {
        tdRetry.textContent = "N/A";
      } else if (item.retryOnFail) {
        var rPill = document.createElement("span");
        rPill.className = "pill pill-success";
        rPill.textContent = "retryOnFail (" + (item.maxTries || 3) + "x)";
        tdRetry.appendChild(rPill);
      } else {
        var rWarn = document.createElement("span");
        rWarn.className = "pill pill-danger";
        rWarn.textContent = "No Retry";
        tdRetry.appendChild(rWarn);
      }

      var tdErr = document.createElement("td");
      if (!item.isExternal) {
        tdErr.textContent = "N/A";
      } else if (item.onError === "continueErrorOutput") {
        var ePass = document.createElement("span");
        ePass.className = "pill pill-success";
        ePass.textContent = "continueErrorOutput";
        tdErr.appendChild(ePass);
      } else {
        var eWarn = document.createElement("span");
        eWarn.className = item.onError === "stopWorkflow" ? "pill pill-danger" : "pill pill-warn";
        eWarn.textContent = item.onError;
        tdErr.appendChild(eWarn);
      }

      tr.appendChild(tdName);
      tr.appendChild(tdType);
      tr.appendChild(tdRole);
      tr.appendChild(tdRetry);
      tr.appendChild(tdErr);
      tbody.appendChild(tr);
    }
  }

  function refreshWorkflowAudit() {
    if (!Engine) {
      return;
    }
    var inputEl = byId("n8nJsonInput");
    var errBox = byId("n8nParseErrorAlert");
    if (!inputEl) {
      return;
    }
    var res = Engine.auditWorkflow(inputEl.value);
    state.lastAudit = res;

    if (!res.ok) {
      if (errBox) {
        errBox.textContent = res.error;
        errBox.classList.remove("hidden");
      }
      return;
    }

    if (errBox) {
      errBox.textContent = "";
      errBox.classList.add("hidden");
    }

    var badge = byId("linterGradeBadge");
    if (badge) {
      badge.textContent = res.grade;
      badge.className = "grade-badge grade-" + res.grade.charAt(0);
    }
    var scoreEl = byId("linterScoreValue");
    if (scoreEl) {
      scoreEl.textContent = res.score + " / 100";
    }
    var bdEl = byId("linterBreakdownText");
    if (bdEl) {
      bdEl.textContent =
        "Graph " + res.breakdown.graphIntegrity + "/20 · Retry " + res.breakdown.retryAndTimeout +
        "/30 · Error " + res.breakdown.errorRouting + "/25 · Secrets " + res.breakdown.secretHygiene + "/25";
    }

    var nodesVal = byId("linterNodesValue");
    if (nodesVal) {
      nodesVal.textContent = String(res.graph.operationalNodeCount);
    }
    var nodesSub = byId("linterNodesSub");
    if (nodesSub) {
      nodesSub.textContent =
        res.graph.totalEdges + " edges · " + res.graph.triggerNodes.length + " trigger(s) · " +
        res.graph.externalNodes.length + " external";
    }

    var graphIssues = res.graph.brokenConnections.length + res.graph.danglingNodes.length;
    var giVal = byId("linterGraphIssuesValue");
    if (giVal) {
      giVal.textContent = String(graphIssues);
      giVal.className = "kpi-value " + (graphIssues === 0 ? "kpi-success" : "kpi-danger");
    }
    var giSub = byId("linterGraphIssuesSub");
    if (giSub) {
      giSub.textContent =
        res.graph.brokenConnections.length + " broken link(s) · " + res.graph.danglingNodes.length + " dangling node(s)";
    }

    var secVal = byId("linterSecretsCountValue");
    if (secVal) {
      secVal.textContent = String(res.secretFindings.length);
      secVal.className = "kpi-value " + (res.criticalSecretCount > 0 ? "kpi-danger" : (res.warnSecretCount > 0 ? "kpi-warn" : "kpi-success"));
    }
    var secSub = byId("linterSecretsCountSub");
    if (secSub) {
      secSub.textContent = res.criticalSecretCount + " critical · " + res.warnSecretCount + " warning(s)";
    }

    var findingsWrap = byId("linterFindingsList");
    if (findingsWrap) {
      clearChildren(findingsWrap);
      for (var i = 0; i < res.lintFindings.length; i += 1) {
        var lf = res.lintFindings[i];
        appendFindingRow(findingsWrap, lf.category.toUpperCase() + " · " + lf.severity.toUpperCase(), lf.severity, lf.title, lf.detail);
      }
    }

    renderNodeInventory(res.graph.nodeInventory);
    renderLinterOutput();

    // Update Panel 2: Secret & SSRF Scanner
    var secHygieneEl = byId("secretScoreValue");
    if (secHygieneEl) {
      secHygieneEl.textContent = res.breakdown.secretHygiene + " / 25";
    }
    var critEl = byId("secretCriticalValue");
    if (critEl) {
      critEl.textContent = String(res.criticalSecretCount);
      critEl.className = "kpi-value " + (res.criticalSecretCount > 0 ? "kpi-danger" : "kpi-success");
    }
    var warnEl = byId("secretWarnValue");
    if (warnEl) {
      warnEl.textContent = String(res.warnSecretCount);
      warnEl.className = "kpi-value " + (res.warnSecretCount > 0 ? "kpi-warn" : "kpi-success");
    }
    var actorsEl = byId("secretActorsValue");
    if (actorsEl) {
      actorsEl.textContent = String(res.detectedActors.length);
    }

    var secList = byId("secretFindingsList");
    if (secList) {
      clearChildren(secList);
      if (res.secretFindings.length === 0) {
        appendFindingRow(
          secList,
          "PASS",
          "pass",
          "Zero Hardcoded Secrets or SSRF Targets Detected",
          "All parameters, headers, and webhook triggers use safe expressions or predefined n8n credentials."
        );
      } else {
        for (var s = 0; s < res.secretFindings.length; s += 1) {
          var sf = res.secretFindings[s];
          appendFindingRow(
            secList,
            sf.code,
            sf.severity === "critical" ? "fail" : "warn",
            sf.title + " [" + sf.path + "]",
            sf.detail
          );
        }
      }
    }
  }

  function applyBlueprint(bpKey) {
    if (!Engine || !Engine.STARTER_BLUEPRINTS[bpKey]) {
      return;
    }
    var bp = Engine.STARTER_BLUEPRINTS[bpKey];
    var inputEl = byId("n8nJsonInput");
    if (inputEl) {
      inputEl.value = JSON.stringify(bp.workflow, null, 2);
    }
    refreshWorkflowAudit();
    syncPpeFromAudit(false);
  }

  // --- Module 3: Apify PPE Cost Calculator ---
  function populateActorSelect() {
    var sel = byId("ppeActorSelect");
    if (!sel || !Engine) {
      return;
    }
    clearChildren(sel);
    Object.keys(Engine.APIFY_ACTOR_CATALOG).forEach(function (id) {
      var a = Engine.APIFY_ACTOR_CATALOG[id];
      var opt = document.createElement("option");
      opt.value = id;
      opt.textContent = a.name + " (" + a.actorSlug + ")";
      sel.appendChild(opt);
    });
  }

  function applyActorDefaultsToPpeInputs(actorId) {
    if (!Engine || !Engine.APIFY_ACTOR_CATALOG[actorId]) {
      return;
    }
    var a = Engine.APIFY_ACTOR_CATALOG[actorId];
    var map = {
      ppeQueriesPerRun: a.defaultQueriesPerRun,
      ppeItemsPerRun: a.defaultItemsPerRun,
      ppeActorStartUsd: a.actorStartUsd,
      ppeQueryEventUsd: a.queryEventUsd,
      ppeItemEventUsd: a.itemEventUsd,
      ppeLegacySaasUsd: a.legacySaasMonthlyUsd
    };
    Object.keys(map).forEach(function (id) {
      var el = byId(id);
      if (el) {
        el.value = String(map[id]);
      }
    });
  }

  function syncPpeFromAudit(notify) {
    if (!Engine || !state.lastAudit || !state.lastAudit.ok) {
      return;
    }
    var inferred = Engine.inferPpeInputsFromAudit(state.lastAudit);
    var sel = byId("ppeActorSelect");
    if (sel) {
      sel.value = inferred.actorId;
    }
    applyActorDefaultsToPpeInputs(inferred.actorId);
    var llmEl = byId("ppeLlmCostPerRunUsd");
    if (llmEl) {
      llmEl.value = String(inferred.llmCostPerRunUsd);
    }
    refreshPpeCalculator();
    if (notify) {
      showToast("Synced Apify PPE pricing from loaded n8n workflow.");
    }
  }

  function refreshPpeCalculator() {
    if (!Engine) {
      return;
    }
    var res = Engine.estimateApifyPpeCost({
      actorId: byId("ppeActorSelect") ? byId("ppeActorSelect").value : "website-tech-stack-headers-mcp",
      runsPerDay: byId("ppeRunsPerDay") ? byId("ppeRunsPerDay").value : 4,
      daysPerMonth: byId("ppeDaysPerMonth") ? byId("ppeDaysPerMonth").value : 30,
      queriesPerRun: byId("ppeQueriesPerRun") ? byId("ppeQueriesPerRun").value : 5,
      itemsPerRun: byId("ppeItemsPerRun") ? byId("ppeItemsPerRun").value : 15,
      actorStartUsd: byId("ppeActorStartUsd") ? byId("ppeActorStartUsd").value : 0.005,
      queryEventUsd: byId("ppeQueryEventUsd") ? byId("ppeQueryEventUsd").value : 0.004,
      itemEventUsd: byId("ppeItemEventUsd") ? byId("ppeItemEventUsd").value : 0.002,
      llmCostPerRunUsd: byId("ppeLlmCostPerRunUsd") ? byId("ppeLlmCostPerRunUsd").value : 0.004,
      legacyMonthlyUsd: byId("ppeLegacySaasUsd") ? byId("ppeLegacySaasUsd").value : 99
    });
    state.lastPpe = res;

    var monthlyEl = byId("ppeMonthlyTotalValue");
    if (monthlyEl) {
      monthlyEl.textContent = "$" + res.monthlyTotalUsd.toFixed(2);
    }
    var monthlySub = byId("ppeMonthlyTotalSub");
    if (monthlySub) {
      monthlySub.textContent = "Apify $" + res.monthlyApifyUsd.toFixed(2) + " + LLM $" + res.monthlyLlmUsd.toFixed(2) + " / mo";
    }
    var perRunEl = byId("ppePerRunValue");
    if (perRunEl) {
      perRunEl.textContent = "$" + res.totalPerRunUsd.toFixed(4);
    }
    var perRunSub = byId("ppePerRunSub");
    if (perRunSub) {
      perRunSub.textContent = "Apify $" + res.apifyPerRunUsd.toFixed(4) + " / run";
    }
    var runsEl = byId("ppeMonthlyRunsValue");
    if (runsEl) {
      runsEl.textContent = String(res.monthlyRuns);
    }
    var savEl = byId("ppeMonthlySavingsValue");
    if (savEl) {
      savEl.textContent = "$" + res.monthlySavingsUsd.toFixed(2);
    }
    var savSub = byId("ppeMonthlySavingsSub");
    if (savSub) {
      savSub.textContent = res.savingsPct + "% saved vs $" + res.legacyMonthlyUsd.toFixed(0) + "/mo SaaS";
    }
    var csvArea = byId("ppeCsvOutputArea");
    if (csvArea) {
      csvArea.value = res.csvBudget;
    }
  }

  function bindEvents() {
    var modeMap = {
      modeTabLinter: "linter",
      modeTabSecrets: "secrets",
      modeTabPpe: "ppe"
    };
    Object.keys(modeMap).forEach(function (btnId) {
      var btn = byId(btnId);
      if (btn) {
        btn.addEventListener("click", function () {
          switchMode(modeMap[btnId]);
        });
      }
    });

    var bpMap = {
      bpTechStackBtn: "tech_stack_outbound",
      bpSec8kBtn: "sec_edgar_alert",
      bpOfacKybBtn: "ofac_kyb_screening",
      bpCisaKevBtn: "cisa_kev_sla",
      bpApiChangelogBtn: "api_changelog",
      bpFederalGrantsBtn: "federal_grants"
    };
    Object.keys(bpMap).forEach(function (btnId) {
      var btn = byId(btnId);
      if (btn) {
        btn.addEventListener("click", function () {
          applyBlueprint(bpMap[btnId]);
        });
      }
    });

    var jsonInput = byId("n8nJsonInput");
    if (jsonInput) {
      jsonInput.addEventListener("input", refreshWorkflowAudit);
    }
    var runBtn = byId("n8nAuditRunBtn");
    if (runBtn) {
      runBtn.addEventListener("click", refreshWorkflowAudit);
    }
    var clearBtn = byId("n8nClearBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (jsonInput) {
          jsonInput.value = "";
          refreshWorkflowAudit();
        }
      });
    }
    var fileEl = byId("n8nFileInput");
    if (fileEl) {
      fileEl.addEventListener("change", function () {
        var file = fileEl.files && fileEl.files[0];
        if (!file || typeof FileReader === "undefined") {
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          if (jsonInput) {
            jsonInput.value = String(reader.result || "");
            refreshWorkflowAudit();
            syncPpeFromAudit(false);
            showToast("Loaded " + file.name + " locally.");
          }
        };
        reader.readAsText(file);
      });
    }

    var patchBtn = byId("linterOutputModePatchBtn");
    if (patchBtn) {
      patchBtn.addEventListener("click", function () {
        state.linterOutputMode = "patch";
        renderLinterOutput();
      });
    }
    var repBtn = byId("linterOutputModeReportBtn");
    if (repBtn) {
      repBtn.addEventListener("click", function () {
        state.linterOutputMode = "report";
        renderLinterOutput();
      });
    }

    var copyOutBtn = byId("linterCopyOutputBtn");
    if (copyOutBtn) {
      copyOutBtn.addEventListener("click", function () {
        var out = byId("linterOutputArea");
        copyText(out ? out.value : "", state.linterOutputMode === "report" ? "Markdown audit report" : "Hardened JSON patch");
      });
    }
    var dlOutBtn = byId("linterDownloadOutputBtn");
    if (dlOutBtn) {
      dlOutBtn.addEventListener("click", function () {
        var out = byId("linterOutputArea");
        var fname = state.linterOutputMode === "report" ? "n8n-audit-report.md" : "n8n-hardened-patch.json";
        downloadFile(out ? out.value : "", fname, "text/plain;charset=utf-8");
      });
    }

    var secCopyBtn = byId("secretCopyReportBtn");
    if (secCopyBtn) {
      secCopyBtn.addEventListener("click", function () {
        copyText(state.lastAudit && state.lastAudit.ok ? state.lastAudit.markdownReport : "", "Security audit report");
      });
    }
    var secDlBtn = byId("secretDownloadReportBtn");
    if (secDlBtn) {
      secDlBtn.addEventListener("click", function () {
        if (state.lastAudit && state.lastAudit.ok) {
          downloadFile(state.lastAudit.markdownReport, "n8n-secret-audit-report.md", "text/markdown;charset=utf-8");
        }
      });
    }

    var actorSel = byId("ppeActorSelect");
    if (actorSel) {
      actorSel.addEventListener("change", function () {
        applyActorDefaultsToPpeInputs(actorSel.value);
        refreshPpeCalculator();
      });
    }
    var syncBtn = byId("ppeSyncWorkflowBtn");
    if (syncBtn) {
      syncBtn.addEventListener("click", function () {
        syncPpeFromAudit(true);
      });
    }
    [
      "ppeRunsPerDay",
      "ppeDaysPerMonth",
      "ppeQueriesPerRun",
      "ppeItemsPerRun",
      "ppeActorStartUsd",
      "ppeQueryEventUsd",
      "ppeItemEventUsd",
      "ppeLlmCostPerRunUsd",
      "ppeLegacySaasUsd"
    ].forEach(function (id) {
      var el = byId(id);
      if (el) {
        el.addEventListener("input", refreshPpeCalculator);
      }
    });

    var copyCsvBtn = byId("ppeCopyCsvBtn");
    if (copyCsvBtn) {
      copyCsvBtn.addEventListener("click", function () {
        var out = byId("ppeCsvOutputArea");
        copyText(out ? out.value : "", "Apify PPE budget CSV");
      });
    }
    var dlCsvBtn = byId("ppeDownloadCsvBtn");
    if (dlCsvBtn) {
      dlCsvBtn.addEventListener("click", function () {
        var out = byId("ppeCsvOutputArea");
        downloadFile(out ? out.value : "", "apify-ppe-monthly-budget.csv", "text/csv;charset=utf-8");
      });
    }
  }

  function init() {
    initTheme();
    populateActorSelect();
    bindEvents();

    applyBlueprint("tech_stack_outbound");
    refreshPpeCalculator();

    var wb = byId("n8nWorkbench");
    var defaultTab = wb ? wb.getAttribute("data-default-tab") : "linter";
    if (defaultTab === "secrets" || defaultTab === "ppe" || defaultTab === "linter") {
      switchMode(defaultTab);
    } else {
      switchMode("linter");
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
