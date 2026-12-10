/*
 * DevPulse n8n Workflow JSON Auditor Studio — Pure Client-Side Analysis Engine
 * Runs identically in browser memory (connect-src 'none') and macOS JavaScriptCore (jsc).
 * Zero network calls, zero eval, zero DOM dependencies.
 */
(function (root) {
  "use strict";

  var APIFY_ACTOR_CATALOG = {
    "website-tech-stack-headers-mcp": {
      id: "website-tech-stack-headers-mcp",
      name: "Website Tech Stack & Security Headers MCP",
      actorSlug: "devpulse_labs/website-tech-stack-headers-mcp",
      url: "https://github.com/allengoldon/website-tech-stack-headers-mcp",
      apifyUrl: "https://apify.com/devpulse_labs",
      actorStartUsd: 0.005,
      queryEventUsd: 0.004,
      itemEventUsd: 0.002,
      defaultQueriesPerRun: 5,
      defaultItemsPerRun: 15,
      legacySaasMonthlyUsd: 99
    },
    "us-startup-funding-radar-mcp": {
      id: "us-startup-funding-radar-mcp",
      name: "US Startup Funding (SEC Form D / 8-K) Radar MCP",
      actorSlug: "devpulse_labs/us-startup-funding-radar-mcp",
      url: "https://apify.com/devpulse_labs/us-startup-funding-radar-mcp",
      apifyUrl: "https://apify.com/devpulse_labs/us-startup-funding-radar-mcp",
      actorStartUsd: 0.005,
      queryEventUsd: 0.010,
      itemEventUsd: 0.003,
      defaultQueriesPerRun: 2,
      defaultItemsPerRun: 12,
      legacySaasMonthlyUsd: 149
    },
    "ofac-sanctions-kyb-radar-mcp": {
      id: "ofac-sanctions-kyb-radar-mcp",
      name: "OFAC Sanctions & Trade KYB Radar MCP",
      actorSlug: "devpulse_labs/ofac-sanctions-kyb-radar-mcp",
      url: "https://apify.com/devpulse_labs/ofac-sanctions-kyb-radar-mcp",
      apifyUrl: "https://apify.com/devpulse_labs/ofac-sanctions-kyb-radar-mcp",
      actorStartUsd: 0.005,
      queryEventUsd: 0.008,
      itemEventUsd: 0.003,
      defaultQueriesPerRun: 3,
      defaultItemsPerRun: 5,
      legacySaasMonthlyUsd: 199
    },
    "cisa-kev-nvd-radar-mcp": {
      id: "cisa-kev-nvd-radar-mcp",
      name: "CISA KEV & NIST NVD CVE Radar MCP",
      actorSlug: "devpulse_labs/cisa-kev-nvd-radar-mcp",
      url: "https://apify.com/devpulse_labs/cisa-kev-nvd-radar-mcp",
      apifyUrl: "https://apify.com/devpulse_labs/cisa-kev-nvd-radar-mcp",
      actorStartUsd: 0.005,
      queryEventUsd: 0.010,
      itemEventUsd: 0.003,
      defaultQueriesPerRun: 2,
      defaultItemsPerRun: 10,
      legacySaasMonthlyUsd: 129
    },
    "api-changelog-breaking-monitor": {
      id: "api-changelog-breaking-monitor",
      name: "API Changelog & Breaking Monitor MCP",
      actorSlug: "devpulse_labs/api-changelog-breaking-monitor",
      url: "https://apify.com/devpulse_labs/api-changelog-breaking-monitor",
      apifyUrl: "https://apify.com/devpulse_labs/api-changelog-breaking-monitor",
      actorStartUsd: 0.005,
      queryEventUsd: 0.008,
      itemEventUsd: 0.003,
      defaultQueriesPerRun: 4,
      defaultItemsPerRun: 6,
      legacySaasMonthlyUsd: 79
    },
    "domain-tls-dns-security-mcp": {
      id: "domain-tls-dns-security-mcp",
      name: "Domain TLS/SSL, DoH DNS & Security Headers MCP",
      actorSlug: "devpulse_labs/domain-tls-dns-security-mcp",
      url: "https://apify.com/devpulse_labs/domain-tls-dns-security-mcp",
      apifyUrl: "https://apify.com/devpulse_labs/domain-tls-dns-security-mcp",
      actorStartUsd: 0.005,
      queryEventUsd: 0.006,
      itemEventUsd: 0.002,
      defaultQueriesPerRun: 5,
      defaultItemsPerRun: 10,
      legacySaasMonthlyUsd: 99
    },
    "ai-site-seo-llms-audit-mcp": {
      id: "ai-site-seo-llms-audit-mcp",
      name: "AI Site Readiness (llms.txt) & SEO Auditor MCP",
      actorSlug: "devpulse_labs/ai-site-seo-llms-audit-mcp",
      url: "https://apify.com/devpulse_labs/ai-site-seo-llms-audit-mcp",
      apifyUrl: "https://apify.com/devpulse_labs/ai-site-seo-llms-audit-mcp",
      actorStartUsd: 0.005,
      queryEventUsd: 0.006,
      itemEventUsd: 0.002,
      defaultQueriesPerRun: 4,
      defaultItemsPerRun: 8,
      legacySaasMonthlyUsd: 79
    },
    "grants-gov-funding-radar-mcp": {
      id: "grants-gov-funding-radar-mcp",
      name: "US Grants.gov & USASpending Federal Funding Radar MCP",
      actorSlug: "devpulse_labs/grants-gov-funding-radar-mcp",
      url: "https://github.com/allengoldon/grants-gov-funding-radar-mcp",
      apifyUrl: "https://apify.com/devpulse_labs",
      actorStartUsd: 0.005,
      queryEventUsd: 0.010,
      itemEventUsd: 0.003,
      defaultQueriesPerRun: 2,
      defaultItemsPerRun: 10,
      legacySaasMonthlyUsd: 99
    }
  };

  function makeBlueprintTechStackOutbound() {
    return {
      name: "Tech Stack Outbound & AI Readiness Enrichment",
      active: true,
      settings: {
        executionOrder: "v1",
        saveExecutionProgress: true,
        errorWorkflow: "global-ops-error-notifier"
      },
      nodes: [
        {
          id: "n1",
          name: "Daily Outbound Schedule",
          type: "n8n-nodes-base.scheduleTrigger",
          typeVersion: 1.2,
          position: [120, 240],
          parameters: {
            rule: { interval: [{ field: "hours", hoursInterval: 24 }] }
          }
        },
        {
          id: "n2",
          name: "Website Tech Stack & Headers MCP",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [360, 240],
          retryOnFail: true,
          maxTries: 3,
          waitBetweenTries: 2000,
          onError: "continueErrorOutput",
          parameters: {
            method: "POST",
            url: "https://api.apify.com/v2/acts/devpulse_labs~website-tech-stack-headers-mcp/run-sync-get-dataset-items",
            authentication: "predefinedCredentialType",
            nodeCredentialType: "apifyApi",
            options: { timeout: 25000 },
            jsonBody: "={{ JSON.stringify({ urls: ['https://example-saas.com'], checkSecurityHeaders: true, checkAiReadiness: true }) }}"
          }
        },
        {
          id: "n3",
          name: "Filter High-Fit Targets",
          type: "n8n-nodes-base.if",
          typeVersion: 2,
          position: [620, 200],
          parameters: {
            conditions: {
              number: [{ value1: "={{ $json.securityGradeScore }}", operation: "smaller", value2: 75 }]
            }
          }
        },
        {
          id: "n4",
          name: "AI Outbound Angle Agent",
          type: "@n8n/n8n-nodes-langchain.agent",
          typeVersion: 1.7,
          position: [880, 180],
          retryOnFail: true,
          maxTries: 2,
          waitBetweenTries: 1500,
          parameters: {
            promptType: "define",
            text: "Summarize security header gaps and missing llms.txt opportunities for {{ $json.domain }}."
          }
        },
        {
          id: "n5",
          name: "CRM Webhook Sync",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [1140, 180],
          parameters: {
            method: "POST",
            url: "https://crm.example.com/api/v1/leads",
            sendHeaders: true,
            headerParameters: {
              parameters: [
                { name: "Authorization", value: "={{ 'Bearer ' + $env.CRM_API_TOKEN }}" }
              ]
            },
            options: { timeout: 10000 }
          }
        },
        {
          id: "n6",
          name: "Ops Error Alert",
          type: "n8n-nodes-base.slack",
          typeVersion: 2.2,
          position: [620, 380],
          parameters: {
            channel: "#revops-alerts",
            text: "Tech Stack MCP failed: {{ $json.error }}"
          }
        }
      ],
      connections: {
        "Daily Outbound Schedule": {
          main: [[{ node: "Website Tech Stack & Headers MCP", type: "main", index: 0 }]]
        },
        "Website Tech Stack & Headers MCP": {
          main: [
            [{ node: "Filter High-Fit Targets", type: "main", index: 0 }],
            [{ node: "Ops Error Alert", type: "main", index: 0 }]
          ]
        },
        "Filter High-Fit Targets": {
          main: [[{ node: "AI Outbound Angle Agent", type: "main", index: 0 }]]
        },
        "AI Outbound Angle Agent": {
          main: [[{ node: "CRM Webhook Sync", type: "main", index: 0 }]]
        }
      }
    };
  }

  function makeBlueprintSec8kAlert() {
    return {
      name: "SEC EDGAR 8-K & 13F Materiality Alert (Hardened)",
      active: true,
      settings: {
        executionOrder: "v1",
        executionTimeout: 180,
        errorWorkflow: "compliance-global-error-handler"
      },
      nodes: [
        {
          id: "s1",
          name: "Every 30m Market Hours Trigger",
          type: "n8n-nodes-base.scheduleTrigger",
          typeVersion: 1.2,
          position: [100, 220],
          parameters: {
            rule: { interval: [{ field: "minutes", minutesInterval: 30 }] }
          }
        },
        {
          id: "s2",
          name: "SEC EDGAR 8-K/13F Radar MCP",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [360, 220],
          retryOnFail: true,
          maxTries: 3,
          waitBetweenTries: 3000,
          onError: "continueErrorOutput",
          parameters: {
            method: "POST",
            url: "https://api.apify.com/v2/acts/devpulse_labs~us-startup-funding-radar-mcp/run-sync-get-dataset-items",
            authentication: "predefinedCredentialType",
            nodeCredentialType: "apifyApi",
            options: { timeout: 30000 },
            jsonBody: "={{ JSON.stringify({ forms: ['8-K', '13F-HR', 'D'], minMateriality: 70 }) }}"
          }
        },
        {
          id: "s3",
          name: "Filter Critical Materiality >= 75",
          type: "n8n-nodes-base.if",
          typeVersion: 2,
          position: [640, 180],
          parameters: {
            conditions: {
              number: [{ value1: "={{ $json.materialityScore }}", operation: "largerEqual", value2: 75 }]
            }
          }
        },
        {
          id: "s4",
          name: "Dispatch SEC Slack Brief",
          type: "n8n-nodes-base.slack",
          typeVersion: 2.2,
          position: [920, 160],
          retryOnFail: true,
          maxTries: 3,
          waitBetweenTries: 2000,
          onError: "continueErrorOutput",
          parameters: {
            channel: "#sec-filings-alerts",
            text: "SEC {{ $json.formType }} ({{ $json.ticker }}): Score {{ $json.materialityScore }}"
          }
        },
        {
          id: "s5",
          name: "Dead-Letter Filing Audit Log",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [920, 360],
          retryOnFail: true,
          maxTries: 2,
          waitBetweenTries: 1500,
          onError: "continueErrorOutput",
          parameters: {
            method: "POST",
            url: "https://logs.example.com/v1/compliance-dlq",
            authentication: "predefinedCredentialType",
            nodeCredentialType: "httpHeaderAuth",
            options: { timeout: 10000 }
          }
        },
        {
          id: "s6",
          name: "Note: Official SEC EDGAR JSON Only",
          type: "n8n-nodes-base.stickyNote",
          typeVersion: 1,
          position: [100, 40],
          parameters: {
            content: "Hardened blueprint using retryOnFail + continueErrorOutput + predefined credentials."
          }
        }
      ],
      connections: {
        "Every 30m Market Hours Trigger": {
          main: [[{ node: "SEC EDGAR 8-K/13F Radar MCP", type: "main", index: 0 }]]
        },
        "SEC EDGAR 8-K/13F Radar MCP": {
          main: [
            [{ node: "Filter Critical Materiality >= 75", type: "main", index: 0 }],
            [{ node: "Dead-Letter Filing Audit Log", type: "main", index: 0 }]
          ]
        },
        "Filter Critical Materiality >= 75": {
          main: [[{ node: "Dispatch SEC Slack Brief", type: "main", index: 0 }]]
        },
        "Dispatch SEC Slack Brief": {
          main: [
            [],
            [{ node: "Dead-Letter Filing Audit Log", type: "main", index: 0 }]
          ]
        }
      }
    };
  }

  function makeBlueprintOfacKybScreening() {
    return {
      name: "OFAC Sanctions & KYB Onboarding Gate (Needs Audit)",
      active: false,
      settings: {
        executionOrder: "v1"
      },
      nodes: [
        {
          id: "o1",
          name: "KYB Intake Webhook",
          type: "n8n-nodes-base.webhook",
          typeVersion: 2,
          position: [120, 240],
          parameters: {
            path: "kyb-vendor-screen",
            httpMethod: "POST",
            authentication: "none"
          }
        },
        {
          id: "o2",
          name: "OFAC Sanctions KYB Radar MCP",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [380, 240],
          parameters: {
            method: "POST",
            url: "https://api.apify.com/v2/acts/devpulse_labs~ofac-sanctions-kyb-radar-mcp/run-sync-get-dataset-items",
            sendHeaders: true,
            headerParameters: {
              parameters: [
                { name: "Authorization", value: "Bearer demo_plaintext_apify_placeholder_99" }
              ]
            },
            jsonBody: "={{ JSON.stringify({ entities: [$json.vendorName] }) }}"
          }
        },
        {
          id: "o3",
          name: "Compliance Match Router",
          type: "n8n-nodes-base.if",
          typeVersion: 2,
          position: [640, 240],
          parameters: {
            conditions: {
              number: [{ value1: "={{ $json.matchScore }}", operation: "largerEqual", value2: 80 }]
            }
          }
        },
        {
          id: "o4",
          name: "Escalate to Compliance Officer",
          type: "n8n-nodes-base.slack",
          typeVersion: 2.2,
          position: [900, 160],
          parameters: {
            channel: "#kyb-escalations",
            text: "OFAC Match Alert: {{ $json.entityName }}"
          }
        },
        {
          id: "o5",
          name: "Orphan Legacy CSV Archive",
          type: "n8n-nodes-base.code",
          typeVersion: 2,
          position: [640, 420],
          parameters: {
            jsCode: "return items;"
          }
        }
      ],
      connections: {
        "KYB Intake Webhook": {
          main: [[{ node: "OFAC Sanctions KYB Radar MCP", type: "main", index: 0 }]]
        },
        "OFAC Sanctions KYB Radar MCP": {
          main: [[{ node: "Compliance Match Router", type: "main", index: 0 }]]
        },
        "Compliance Match Router": {
          main: [
            [{ node: "Escalate to Compliance Officer", type: "main", index: 0 }],
            [{ node: "Deleted Auto-Approve Node", type: "main", index: 0 }]
          ]
        }
      }
    };
  }

  function makeBlueprintCisaKevSla() {
    return {
      name: "CISA KEV & NIST NVD P0-P1 SLA Triage (Hardened)",
      active: true,
      settings: {
        executionOrder: "v1",
        executionTimeout: 240,
        errorWorkflow: "secops-global-error-workflow"
      },
      nodes: [
        {
          id: "c1",
          name: "4-Hour KEV Poll Trigger",
          type: "n8n-nodes-base.scheduleTrigger",
          typeVersion: 1.2,
          position: [120, 220],
          parameters: {
            rule: { interval: [{ field: "hours", hoursInterval: 4 }] }
          }
        },
        {
          id: "c2",
          name: "CISA KEV & NVD Radar MCP",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [380, 220],
          retryOnFail: true,
          maxTries: 4,
          waitBetweenTries: 2500,
          onError: "continueErrorOutput",
          parameters: {
            method: "POST",
            url: "https://api.apify.com/v2/acts/devpulse_labs~cisa-kev-nvd-radar-mcp/run-sync-get-dataset-items",
            authentication: "predefinedCredentialType",
            nodeCredentialType: "apifyApi",
            options: { timeout: 30000 },
            jsonBody: "={{ JSON.stringify({ kevOnly: true, minCvss: 7.0 }) }}"
          }
        },
        {
          id: "c3",
          name: "Assign P0/P1 Remediation SLA",
          type: "n8n-nodes-base.code",
          typeVersion: 2,
          position: [640, 180],
          parameters: {
            jsCode: "return $input.all().map(i => ({ json: { ...i.json, slaHours: i.json.ransomwareUse ? 24 : 72 } }));"
          }
        },
        {
          id: "c4",
          name: "Create SecOps Jira Ticket",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [900, 180],
          retryOnFail: true,
          maxTries: 3,
          waitBetweenTries: 2000,
          onError: "continueErrorOutput",
          parameters: {
            method: "POST",
            url: "https://jira.example.com/rest/api/3/issue",
            authentication: "predefinedCredentialType",
            nodeCredentialType: "jiraSoftwareCloudApi",
            options: { timeout: 15000 }
          }
        },
        {
          id: "c5",
          name: "PagerDuty Error Fallback",
          type: "n8n-nodes-base.slack",
          typeVersion: 2.2,
          position: [900, 380],
          retryOnFail: true,
          maxTries: 2,
          waitBetweenTries: 1000,
          onError: "continueErrorOutput",
          parameters: {
            channel: "#secops-kev-errors",
            text: "KEV SLA pipeline fault: {{ $json.message }}"
          }
        }
      ],
      connections: {
        "4-Hour KEV Poll Trigger": {
          main: [[{ node: "CISA KEV & NVD Radar MCP", type: "main", index: 0 }]]
        },
        "CISA KEV & NVD Radar MCP": {
          main: [
            [{ node: "Assign P0/P1 Remediation SLA", type: "main", index: 0 }],
            [{ node: "PagerDuty Error Fallback", type: "main", index: 0 }]
          ]
        },
        "Assign P0/P1 Remediation SLA": {
          main: [[{ node: "Create SecOps Jira Ticket", type: "main", index: 0 }]]
        },
        "Create SecOps Jira Ticket": {
          main: [
            [],
            [{ node: "PagerDuty Error Fallback", type: "main", index: 0 }]
          ]
        }
      }
    };
  }

  function makeBlueprintApiChangelog() {
    return {
      name: "API Changelog & Breaking Change Radar",
      active: true,
      settings: {
        executionOrder: "v1"
      },
      nodes: [
        {
          id: "a1",
          name: "Morning SDK Digest Trigger",
          type: "n8n-nodes-base.scheduleTrigger",
          typeVersion: 1.2,
          position: [120, 220],
          parameters: {
            rule: { interval: [{ field: "hours", hoursInterval: 24 }] }
          }
        },
        {
          id: "a2",
          name: "API Changelog Monitor MCP",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [380, 220],
          retryOnFail: true,
          maxTries: 2,
          waitBetweenTries: 1000,
          onError: "continueRegularOutput",
          parameters: {
            method: "POST",
            url: "https://api.apify.com/v2/acts/devpulse_labs~api-changelog-breaking-monitor/run-sync-get-dataset-items",
            authentication: "predefinedCredentialType",
            nodeCredentialType: "apifyApi",
            options: { timeout: 20000 }
          }
        },
        {
          id: "a3",
          name: "Filter Breaking Changes",
          type: "n8n-nodes-base.if",
          typeVersion: 2,
          position: [640, 220],
          parameters: {
            conditions: {
              boolean: [{ value1: "={{ $json.hasBreakingChange }}", value2: true }]
            }
          }
        },
        {
          id: "a4",
          name: "Notify Staging Dev Webhook",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [900, 220],
          parameters: {
            method: "POST",
            url: "http://staging-hooks.example.com/api/breaking-alerts",
            jsonBody: "={{ JSON.stringify($json) }}"
          }
        }
      ],
      connections: {
        "Morning SDK Digest Trigger": {
          main: [[{ node: "API Changelog Monitor MCP", type: "main", index: 0 }]]
        },
        "API Changelog Monitor MCP": {
          main: [[{ node: "Filter Breaking Changes", type: "main", index: 0 }]]
        },
        "Filter Breaking Changes": {
          main: [[{ node: "Notify Staging Dev Webhook", type: "main", index: 0 }]]
        }
      }
    };
  }

  function makeBlueprintFederalGrants() {
    return {
      name: "US Grants.gov & USASpending SBIR AI Agent",
      active: true,
      settings: {
        executionOrder: "v1",
        executionTimeout: 300,
        errorWorkflow: "grants-ops-error-handler"
      },
      nodes: [
        {
          id: "g1",
          name: "Weekly SBIR/STTR Trigger",
          type: "n8n-nodes-base.scheduleTrigger",
          typeVersion: 1.2,
          position: [100, 240],
          parameters: {
            rule: { interval: [{ field: "weeks", weeksInterval: 1 }] }
          }
        },
        {
          id: "g2",
          name: "Grants.gov Funding Radar MCP",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [360, 240],
          retryOnFail: true,
          maxTries: 3,
          waitBetweenTries: 2000,
          onError: "continueErrorOutput",
          parameters: {
            method: "POST",
            url: "https://api.apify.com/v2/acts/devpulse_labs~grants-gov-funding-radar-mcp/run-sync-get-dataset-items",
            authentication: "predefinedCredentialType",
            nodeCredentialType: "apifyApi",
            options: { timeout: 25000 }
          }
        },
        {
          id: "g3",
          name: "AI Eligibility & Deadline Scorer",
          type: "@n8n/n8n-nodes-langchain.agent",
          typeVersion: 1.7,
          position: [640, 180],
          retryOnFail: true,
          maxTries: 2,
          waitBetweenTries: 1500,
          onError: "continueErrorOutput",
          parameters: {
            promptType: "define",
            text: "Rank SBIR/STTR fit and summarize close date for {{ $json.opportunityTitle }}"
          }
        },
        {
          id: "g4",
          name: "Claude LLM Tool Model",
          type: "@n8n/n8n-nodes-langchain.lmChatAnthropic",
          typeVersion: 1.3,
          position: [640, 380],
          parameters: {
            model: "claude-sonnet-4-20250514"
          }
        },
        {
          id: "g5",
          name: "Publish Digest to Notion",
          type: "n8n-nodes-base.notion",
          typeVersion: 2.2,
          position: [920, 180],
          retryOnFail: true,
          maxTries: 3,
          waitBetweenTries: 1500,
          onError: "continueErrorOutput",
          parameters: {
            resource: "databasePage",
            operation: "create"
          }
        },
        {
          id: "g6",
          name: "Grants Error Escalation",
          type: "n8n-nodes-base.slack",
          typeVersion: 2.2,
          position: [920, 380],
          parameters: {
            channel: "#grants-radar-ops",
            text: "Grants workflow issue: {{ $json.error }}"
          }
        }
      ],
      connections: {
        "Weekly SBIR/STTR Trigger": {
          main: [[{ node: "Grants.gov Funding Radar MCP", type: "main", index: 0 }]]
        },
        "Grants.gov Funding Radar MCP": {
          main: [
            [{ node: "AI Eligibility & Deadline Scorer", type: "main", index: 0 }],
            [{ node: "Grants Error Escalation", type: "main", index: 0 }]
          ]
        },
        "Claude LLM Tool Model": {
          ai_languageModel: [[{ node: "AI Eligibility & Deadline Scorer", type: "ai_languageModel", index: 0 }]]
        },
        "AI Eligibility & Deadline Scorer": {
          main: [
            [{ node: "Publish Digest to Notion", type: "main", index: 0 }],
            [{ node: "Grants Error Escalation", type: "main", index: 0 }]
          ]
        },
        "Publish Digest to Notion": {
          main: [
            [],
            [{ node: "Grants Error Escalation", type: "main", index: 0 }]
          ]
        }
      }
    };
  }

  var STARTER_BLUEPRINTS = {
    tech_stack_outbound: {
      key: "tech_stack_outbound",
      label: "Tech Stack Outbound",
      actorId: "website-tech-stack-headers-mcp",
      workflow: makeBlueprintTechStackOutbound()
    },
    sec_edgar_alert: {
      key: "sec_edgar_alert",
      label: "SEC 8-K/13F Alert",
      actorId: "us-startup-funding-radar-mcp",
      workflow: makeBlueprintSec8kAlert()
    },
    ofac_kyb_screening: {
      key: "ofac_kyb_screening",
      label: "OFAC KYB Screening",
      actorId: "ofac-sanctions-kyb-radar-mcp",
      workflow: makeBlueprintOfacKybScreening()
    },
    cisa_kev_sla: {
      key: "cisa_kev_sla",
      label: "CISA KEV SLA",
      actorId: "cisa-kev-nvd-radar-mcp",
      workflow: makeBlueprintCisaKevSla()
    },
    api_changelog: {
      key: "api_changelog",
      label: "API Changelog",
      actorId: "api-changelog-breaking-monitor",
      workflow: makeBlueprintApiChangelog()
    },
    federal_grants: {
      key: "federal_grants",
      label: "Federal Grants",
      actorId: "grants-gov-funding-radar-mcp",
      workflow: makeBlueprintFederalGrants()
    }
  };

  function isTriggerType(nodeType) {
    var t = String(nodeType || "").toLowerCase();
    return (
      t.indexOf("trigger") >= 0 ||
      t.indexOf("webhook") >= 0 ||
      t.indexOf(".cron") >= 0 ||
      t.indexOf("emailread") >= 0 ||
      t.indexOf("start") >= 0 ||
      t.indexOf("poller") >= 0
    );
  }

  function isStickyNoteType(nodeType) {
    return String(nodeType || "").toLowerCase().indexOf("stickynote") >= 0;
  }

  function isAiSubNodeType(nodeType) {
    var t = String(nodeType || "").toLowerCase();
    return (
      t.indexOf("langchain.lm") >= 0 ||
      t.indexOf("langchain.memory") >= 0 ||
      t.indexOf("langchain.tool") >= 0 ||
      t.indexOf("langchain.outputparser") >= 0 ||
      t.indexOf("langchain.embeddings") >= 0 ||
      t.indexOf("langchain.vectorstore") >= 0 ||
      t.indexOf("langchain.document") >= 0 ||
      t.indexOf("langchain.textsplitter") >= 0
    );
  }

  function isExternalCallNode(node) {
    var t = String((node && node.type) || "").toLowerCase();
    if (isStickyNoteType(t) || isTriggerType(t)) {
      return false;
    }
    return (
      t.indexOf("httprequest") >= 0 ||
      t.indexOf("apify") >= 0 ||
      t.indexOf("mcp") >= 0 ||
      t.indexOf("langchain.agent") >= 0 ||
      t.indexOf("openai") >= 0 ||
      t.indexOf("anthropic") >= 0 ||
      t.indexOf("slack") >= 0 ||
      t.indexOf("discord") >= 0 ||
      t.indexOf("telegram") >= 0 ||
      t.indexOf("notion") >= 0 ||
      t.indexOf("airtable") >= 0 ||
      t.indexOf("hubspot") >= 0 ||
      t.indexOf("googlesheets") >= 0 ||
      t.indexOf("gmail") >= 0 ||
      t.indexOf("emailsend") >= 0 ||
      t.indexOf("postgres") >= 0 ||
      t.indexOf("mysql") >= 0 ||
      t.indexOf("mongodb") >= 0 ||
      t.indexOf("jira") >= 0 ||
      t.indexOf("github") >= 0 ||
      t.indexOf("graphql") >= 0
    );
  }

  function isAiAgentNode(nodeType) {
    var t = String(nodeType || "").toLowerCase();
    return (
      t.indexOf("langchain") >= 0 ||
      t.indexOf("openai") >= 0 ||
      t.indexOf("anthropic") >= 0 ||
      t.indexOf("mcp") >= 0
    );
  }

  function isExpressionValue(val) {
    if (typeof val !== "string") {
      return false;
    }
    var trimmed = val.trim();
    return trimmed.indexOf("={{") === 0 || (trimmed.indexOf("{{") >= 0 && trimmed.indexOf("}}") > trimmed.indexOf("{{"));
  }

  function buildSecretMatchers() {
    return [
      {
        code: "PEM_PRIVATE_KEY",
        severity: "critical",
        title: "Hardcoded PEM Private Key Block",
        regex: new RegExp("-----BEGIN [A-Z0-9 ]*PRIVATE " + "KEY-----")
      },
      {
        code: "OPENAI_API_KEY",
        severity: "critical",
        title: "Hardcoded OpenAI-Style Secret Key",
        regex: new RegExp("\\b" + "sk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{24,}\\b")
      },
      {
        code: "GOOGLE_API_KEY",
        severity: "critical",
        title: "Hardcoded Google API Key",
        regex: new RegExp("\\b" + "AIza[0-9A-Za-z_-]{30,}\\b")
      },
      {
        code: "GITHUB_TOKEN",
        severity: "critical",
        title: "Hardcoded GitHub Personal Access Token",
        regex: new RegExp("\\b" + "(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\\b|\\b" + "github_pat_[A-Za-z0-9_]{30,}\\b")
      },
      {
        code: "AWS_ACCESS_KEY",
        severity: "critical",
        title: "Hardcoded AWS Access Key ID",
        regex: new RegExp("\\b" + "AKIA[0-9A-Z]{16}\\b")
      },
      {
        code: "APIFY_API_TOKEN",
        severity: "critical",
        title: "Hardcoded Apify API Token",
        regex: new RegExp("\\b" + "apify_api_[A-Za-z0-9]{20,}\\b")
      },
      {
        code: "SLACK_TOKEN",
        severity: "critical",
        title: "Hardcoded Slack Bot/User Token",
        regex: new RegExp("\\b" + "xox[baprs]-[A-Za-z0-9-]{12,}\\b")
      },
      {
        code: "STRIPE_LIVE_KEY",
        severity: "critical",
        title: "Hardcoded Stripe Live API Key",
        regex: new RegExp("\\b" + "(?:sk|rk)_live_[0-9A-Za-z]{20,}\\b")
      }
    ];
  }

  var SECRET_MATCHERS = buildSecretMatchers();

  var SENSITIVE_PARAM_KEYS = {
    apikey: true,
    api_key: true,
    accesstoken: true,
    access_token: true,
    secret: true,
    clientsecret: true,
    client_secret: true,
    password: true,
    privatekey: true,
    private_key: true,
    bearertoken: true,
    bearer_token: true,
    authtoken: true,
    auth_token: true,
    "x-api-key": true,
    "x-auth-token": true
  };

  function redactTokenSample(raw) {
    var s = String(raw || "").trim();
    if (s.length <= 10) {
      return "[REDACTED]";
    }
    return s.slice(0, 6) + "..." + s.slice(-4);
  }

  function scanSecretsAndSsrf(workflow) {
    var findings = [];
    var seenKeys = {};

    function pushFinding(severity, code, title, path, detail) {
      var dedup = code + "|" + path + "|" + title;
      if (seenKeys[dedup]) {
        return;
      }
      seenKeys[dedup] = true;
      findings.push({
        severity: severity,
        code: code,
        title: title,
        path: path,
        detail: detail
      });
    }

    function checkStringValue(str, path, keyHint) {
      var val = String(str || "").trim();
      if (!val || isExpressionValue(val)) {
        return;
      }

      for (var i = 0; i < SECRET_MATCHERS.length; i += 1) {
        var m = SECRET_MATCHERS[i];
        var match = m.regex.exec(val);
        if (match) {
          pushFinding(
            m.severity,
            m.code,
            m.title,
            path,
            "Matched credential pattern (" + redactTokenSample(match[0]) + "). Move to n8n Credentials or ={{ $env.VAR_NAME }}."
          );
        }
      }

      if (/^Bearer\s+[A-Za-z0-9._~+/-]{8,}=*$/i.test(val) || /^Basic\s+[A-Za-z0-9+/=]{8,}$/i.test(val)) {
        pushFinding(
          "critical",
          "HARDCODED_AUTH_HEADER",
          "Hardcoded Authorization Header Literal",
          path,
          "Static Authorization header (" + redactTokenSample(val) + ") found in node JSON. Use n8n predefinedCredentialType or ={{ $env.TOKEN }}."
        );
      }

      var lowerKey = String(keyHint || "").toLowerCase();
      if (SENSITIVE_PARAM_KEYS[lowerKey] && val.length >= 6 && val !== "none" && val !== "false" && val !== "true") {
        pushFinding(
          "critical",
          "HARDCODED_SECRET_PARAM",
          "Hardcoded Secret Parameter (" + keyHint + ")",
          path,
          "Literal secret string stored under '" + keyHint + "'. Replace with n8n Credentials or environment variable."
        );
      }

      if (/^http:\/\/[^\s]+/i.test(val)) {
        var isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(val);
        pushFinding(
          isLocal ? "warn" : "warn",
          "PLAINTEXT_HTTP_URL",
          isLocal ? "Localhost HTTP Endpoint in Workflow" : "Unencrypted Plaintext http:// Endpoint",
          path,
          "Endpoint '" + val.slice(0, 72) + "' uses plaintext HTTP. Enforce HTTPS TLS in production."
        );
      }

      if (/169\.254\.169\.254|metadata\.google\.internal|100\.100\.100\.200/i.test(val)) {
        pushFinding(
          "critical",
          "CLOUD_IMDS_SSRF",
          "Cloud Metadata IP / SSRF Target Detected",
          path,
          "Workflow references cloud metadata endpoint inside '" + path + "'. Block link-local IMDS targets."
        );
      } else if (/https?:\/\/(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})/i.test(val)) {
        pushFinding(
          "warn",
          "PRIVATE_RFC1918_TARGET",
          "Private RFC 1918 IP Endpoint Detected",
          path,
          "HTTP request targets internal private IP space; verify SSRF allowlist boundaries."
        );
      }
    }

    function walk(value, path, keyHint) {
      if (value === null || value === undefined) {
        return;
      }
      if (typeof value === "string") {
        checkStringValue(value, path, keyHint);
        return;
      }
      if (Array.isArray(value)) {
        for (var idx = 0; idx < value.length; idx += 1) {
          walk(value[idx], path + "[" + idx + "]", keyHint);
        }
        return;
      }
      if (typeof value === "object") {
        // Detect n8n headerParameters pair { name: "Authorization", value: "Bearer ..." }
        if (typeof value.name === "string" && typeof value.value === "string") {
          var hdrName = value.name.trim().toLowerCase();
          if (hdrName === "authorization" || hdrName === "x-api-key" || hdrName === "api-key" || hdrName === "x-auth-token") {
            if (!isExpressionValue(value.value) && value.value.trim().length > 0) {
              pushFinding(
                "critical",
                "HARDCODED_HEADER_PAIR",
                "Hardcoded Secret Header (" + value.name + ")",
                path + ".value",
                "Literal header value (" + redactTokenSample(value.value) + ") will leak if JSON is shared. Use n8n Credentials or ={{ $env... }}."
              );
            }
          }
        }
        var keys = Object.keys(value);
        for (var k = 0; k < keys.length; k += 1) {
          var prop = keys[k];
          walk(value[prop], path + "." + prop, prop);
        }
      }
    }

    var nodes = Array.isArray(workflow.nodes) ? workflow.nodes : [];
    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i] || {};
      var label = node.name ? String(node.name) : "node[" + i + "]";
      walk(node.parameters || {}, "nodes[" + label + "].parameters", "");
      if (node.credentials && typeof node.credentials === "object") {
        var credKeys = Object.keys(node.credentials);
        for (var c = 0; c < credKeys.length; c += 1) {
          var cred = node.credentials[credKeys[c]];
          if (cred && typeof cred === "object") {
            walk(cred, "nodes[" + label + "].credentials." + credKeys[c], credKeys[c]);
          }
        }
      }
      var t = String(node.type || "").toLowerCase();
      if (t.indexOf("webhook") >= 0 && t.indexOf("respond") < 0) {
        var auth = node.parameters && node.parameters.authentication;
        if (!auth || auth === "none") {
          pushFinding(
            "warn",
            "UNAUTHENTICATED_WEBHOOK",
            "Unauthenticated Public Webhook Trigger (" + label + ")",
            "nodes[" + label + "].parameters.authentication",
            "Webhook node allows authentication='none'. Enable Header Auth / Basic Auth / HMAC verification before production."
          );
        }
      }
    }

    if (workflow.pinData && typeof workflow.pinData === "object" && Object.keys(workflow.pinData).length > 0) {
      pushFinding(
        "warn",
        "PINDATA_PRESENT",
        "Pinned Sample Data (pinData) Embedded in Export",
        "pinData",
        "Exported workflow includes pinData fixtures; verify no customer PII or auth payloads are embedded before sharing."
      );
      walk(workflow.pinData, "pinData", "");
    }

    return findings;
  }

  function detectApifyActorsInWorkflow(workflow) {
    var raw = JSON.stringify(workflow || {});
    var found = [];
    var keys = Object.keys(APIFY_ACTOR_CATALOG);
    for (var i = 0; i < keys.length; i += 1) {
      var k = keys[i];
      if (raw.indexOf(k) >= 0) {
        found.push(k);
      }
    }
    return found;
  }

  function analyzeGraph(workflow) {
    var nodes = Array.isArray(workflow.nodes) ? workflow.nodes : [];
    var connections = workflow.connections && typeof workflow.connections === "object" ? workflow.connections : {};

    var nodeByName = {};
    var duplicateNames = [];
    var triggerNodes = [];
    var stickyNotes = [];
    var operationalNodes = [];
    var disabledNodes = [];
    var externalNodes = [];
    var aiNodes = [];
    var uniqueTypes = {};

    for (var i = 0; i < nodes.length; i += 1) {
      var n = nodes[i] || {};
      var name = typeof n.name === "string" && n.name.trim() ? n.name.trim() : "(unnamed-" + i + ")";
      if (nodeByName[name]) {
        duplicateNames.push(name);
      } else {
        nodeByName[name] = n;
      }

      var ntype = String(n.type || "unknown");
      uniqueTypes[ntype] = true;
      if (n.disabled === true) {
        disabledNodes.push(name);
      }
      if (isStickyNoteType(ntype)) {
        stickyNotes.push(name);
        continue;
      }
      operationalNodes.push(name);
      if (isTriggerType(ntype)) {
        triggerNodes.push(name);
      }
      if (isExternalCallNode(n)) {
        externalNodes.push(n);
      }
      if (isAiAgentNode(ntype)) {
        aiNodes.push(name);
      }
    }

    var adj = {};
    var inDegree = {};
    var outDegree = {};
    for (var opIdx = 0; opIdx < operationalNodes.length; opIdx += 1) {
      var opName = operationalNodes[opIdx];
      adj[opName] = [];
      inDegree[opName] = 0;
      outDegree[opName] = 0;
    }

    var brokenConnections = [];
    var totalEdges = 0;
    var errorEdges = 0;

    var srcNames = Object.keys(connections);
    for (var s = 0; s < srcNames.length; s += 1) {
      var src = srcNames[s];
      var branches = connections[src];
      if (!branches || typeof branches !== "object") {
        continue;
      }
      if (!nodeByName[src]) {
        brokenConnections.push({
          source: src,
          target: "(unknown)",
          branchType: "main",
          reason: "Connection source '" + src + "' does not exist in nodes[]"
        });
      }
      var branchTypes = Object.keys(branches);
      for (var bt = 0; bt < branchTypes.length; bt += 1) {
        var bType = branchTypes[bt];
        var lists = branches[bType];
        if (!Array.isArray(lists)) {
          continue;
        }
        for (var outIdx = 0; outIdx < lists.length; outIdx += 1) {
          var targets = lists[outIdx];
          if (!Array.isArray(targets)) {
            continue;
          }
          for (var tIdx = 0; tIdx < targets.length; tIdx += 1) {
            var edge = targets[tIdx];
            if (!edge || typeof edge !== "object") {
              continue;
            }
            var tgt = String(edge.node || "");
            totalEdges += 1;
            if ((bType === "main" && outIdx >= 1) || bType === "error") {
              errorEdges += 1;
            }
            if (!tgt || !nodeByName[tgt]) {
              brokenConnections.push({
                source: src,
                target: tgt || "(empty)",
                branchType: bType,
                reason: "Target node '" + (tgt || "(empty)") + "' referenced by '" + src + "' (" + bType + "[" + outIdx + "]) is missing from nodes[]"
              });
              continue;
            }
            if (nodeByName[src] && !isStickyNoteType(nodeByName[src].type) && !isStickyNoteType(nodeByName[tgt].type)) {
              // AI subnodes (lmChat*, memory, tool) point into an Agent over ai_* branches; treat both directions for reachability
              if (bType.indexOf("ai_") === 0) {
                adj[tgt].push(src);
                inDegree[src] = (inDegree[src] || 0) + 1;
                outDegree[tgt] = (outDegree[tgt] || 0) + 1;
              } else {
                adj[src].push(tgt);
                inDegree[tgt] = (inDegree[tgt] || 0) + 1;
                outDegree[src] = (outDegree[src] || 0) + 1;
              }
            }
          }
        }
      }
    }

    // BFS reachability from trigger nodes (or zero-inDegree roots if no trigger)
    var roots = triggerNodes.slice();
    if (roots.length === 0) {
      for (var rIdx = 0; rIdx < operationalNodes.length; rIdx += 1) {
        var candidate = operationalNodes[rIdx];
        if ((inDegree[candidate] || 0) === 0 && !isAiSubNodeType(nodeByName[candidate].type)) {
          roots.push(candidate);
        }
      }
    }

    var visited = {};
    var depthMap = {};
    var queue = [];
    for (var ri = 0; ri < roots.length; ri += 1) {
      var rootName = roots[ri];
      if (!visited[rootName]) {
        visited[rootName] = true;
        depthMap[rootName] = 0;
        queue.push(rootName);
      }
    }

    var maxDepth = 0;
    while (queue.length > 0) {
      var cur = queue.shift();
      var curDepth = depthMap[cur] || 0;
      if (curDepth > maxDepth) {
        maxDepth = curDepth;
      }
      var nexts = adj[cur] || [];
      for (var ni = 0; ni < nexts.length; ni += 1) {
        var nxt = nexts[ni];
        if (!visited[nxt]) {
          visited[nxt] = true;
          depthMap[nxt] = curDepth + 1;
          queue.push(nxt);
        }
      }
    }

    var danglingNodes = [];
    var isolatedNodes = [];
    for (var oi = 0; oi < operationalNodes.length; oi += 1) {
      var oname = operationalNodes[oi];
      var isTrig = isTriggerType(nodeByName[oname].type);
      if (!visited[oname] && !isTrig) {
        danglingNodes.push(oname);
      }
      if ((inDegree[oname] || 0) === 0 && (outDegree[oname] || 0) === 0 && !isTrig && operationalNodes.length > 1) {
        isolatedNodes.push(oname);
      }
    }

    // Cycle detection via 3-color DFS
    var color = {}; // 0=unvisited, 1=visiting, 2=done
    var cycleEdges = [];
    function dfsCycle(u) {
      color[u] = 1;
      var neighbors = adj[u] || [];
      for (var k = 0; k < neighbors.length; k += 1) {
        var v = neighbors[k];
        if (!color[v]) {
          dfsCycle(v);
        } else if (color[v] === 1) {
          cycleEdges.push(u + " -> " + v);
        }
      }
      color[u] = 2;
    }
    for (var ci = 0; ci < operationalNodes.length; ci += 1) {
      var cname = operationalNodes[ci];
      if (!color[cname]) {
        dfsCycle(cname);
      }
    }

    return {
      totalNodes: nodes.length,
      operationalNodeCount: operationalNodes.length,
      stickyNoteCount: stickyNotes.length,
      triggerNodes: triggerNodes,
      disabledNodes: disabledNodes,
      duplicateNames: duplicateNames,
      externalNodes: externalNodes,
      aiNodes: aiNodes,
      uniqueTypesCount: Object.keys(uniqueTypes).length,
      totalEdges: totalEdges,
      errorEdges: errorEdges,
      brokenConnections: brokenConnections,
      danglingNodes: danglingNodes,
      isolatedNodes: isolatedNodes,
      cycleEdges: cycleEdges,
      maxDepth: maxDepth,
      nodeInventory: nodes.map(function (n, idx) {
        var nm = n && n.name ? String(n.name) : "(unnamed-" + idx + ")";
        var tp = n && n.type ? String(n.type) : "unknown";
        return {
          name: nm,
          type: tp,
          isTrigger: isTriggerType(tp),
          isExternal: isExternalCallNode(n),
          isAi: isAiAgentNode(tp),
          disabled: Boolean(n && n.disabled),
          inDegree: inDegree[nm] || 0,
          outDegree: outDegree[nm] || 0,
          retryOnFail: Boolean(n && n.retryOnFail),
          maxTries: n && typeof n.maxTries === "number" ? n.maxTries : null,
          onError: n && n.onError ? String(n.onError) : (n && n.continueOnFail ? "continueOnFail" : "stopWorkflow")
        };
      })
    };
  }

  function gradeFromScore(score) {
    if (score >= 95) { return "A+"; }
    if (score >= 90) { return "A"; }
    if (score >= 80) { return "B"; }
    if (score >= 65) { return "C"; }
    if (score >= 50) { return "D"; }
    return "F";
  }

  function buildHardenedPatch(workflow, graph, resilienceFindings) {
    var patches = [];
    var nodes = Array.isArray(workflow.nodes) ? workflow.nodes : [];
    for (var i = 0; i < nodes.length; i += 1) {
      var n = nodes[i] || {};
      if (!isExternalCallNode(n)) {
        continue;
      }
      var patchNode = {
        name: n.name || ("node-" + i),
        type: n.type,
        retryOnFail: true,
        maxTries: n.maxTries && n.maxTries >= 2 ? n.maxTries : 3,
        waitBetweenTries: n.waitBetweenTries && n.waitBetweenTries >= 500 ? n.waitBetweenTries : 2000,
        onError: "continueErrorOutput"
      };
      if (String(n.type || "").toLowerCase().indexOf("httprequest") >= 0) {
        patchNode.parameters = {
          options: {
            timeout: (n.parameters && n.parameters.options && n.parameters.options.timeout) || 25000
          }
        };
      }
      patches.push(patchNode);
    }

    var settingsPatch = {
      executionOrder: (workflow.settings && workflow.settings.executionOrder) || "v1",
      executionTimeout: (workflow.settings && workflow.settings.executionTimeout) || 300,
      errorWorkflow: (workflow.settings && workflow.settings.errorWorkflow) || "global-ops-error-notifier"
    };

    return JSON.stringify(
      {
        workflowName: workflow.name || "Untitled n8n Workflow",
        recommendedSettings: settingsPatch,
        hardenedExternalNodes: patches,
        auditSummaryCount: resilienceFindings.length
      },
      null,
      2
    );
  }

  function auditWorkflow(rawInput) {
    var workflow = null;
    if (typeof rawInput === "string") {
      var trimmed = rawInput.trim();
      if (!trimmed) {
        return {
          ok: false,
          error: "Paste an n8n workflow JSON object or load one of the 6 starter blueprints."
        };
      }
      try {
        workflow = JSON.parse(trimmed);
      } catch (err) {
        return {
          ok: false,
          error: "Invalid JSON syntax: " + (err && err.message ? err.message : String(err))
        };
      }
    } else if (rawInput && typeof rawInput === "object") {
      workflow = rawInput;
    }

    if (!workflow || typeof workflow !== "object" || !Array.isArray(workflow.nodes)) {
      return {
        ok: false,
        error: "JSON parsed, but required n8n top-level 'nodes' array is missing."
      };
    }

    var graph = analyzeGraph(workflow);
    var secretFindings = scanSecretsAndSsrf(workflow);
    var detectedActors = detectApifyActorsInWorkflow(workflow);

    var graphScore = 20;
    var retryScore = 30;
    var errorRoutingScore = 25;
    var secretScore = 25;

    var lintFindings = [];

    // 1. Graph integrity checks (20 pts)
    if (graph.triggerNodes.length === 0) {
      graphScore -= 6;
      lintFindings.push({
        category: "Graph",
        severity: "warn",
        title: "Missing Trigger Node",
        detail: "No Schedule, Webhook, or Event Trigger node detected; workflow can only run manually or as a sub-workflow."
      });
    } else {
      lintFindings.push({
        category: "Graph",
        severity: "pass",
        title: "Entry Trigger Verified (" + graph.triggerNodes.join(", ") + ")",
        detail: "Graph BFS traversal starts cleanly from " + graph.triggerNodes.length + " trigger node(s)."
      });
    }

    if (graph.brokenConnections.length > 0) {
      graphScore -= Math.min(12, graph.brokenConnections.length * 6);
      for (var b = 0; b < graph.brokenConnections.length; b += 1) {
        lintFindings.push({
          category: "Graph",
          severity: "fail",
          title: "Broken Connection Reference",
          detail: graph.brokenConnections[b].reason
        });
      }
    }

    if (graph.danglingNodes.length > 0) {
      graphScore -= Math.min(10, graph.danglingNodes.length * 5);
      lintFindings.push({
        category: "Graph",
        severity: "fail",
        title: "Dangling / Unreachable Node(s): " + graph.danglingNodes.join(", "),
        detail: "Operational node(s) are unreachable from any workflow trigger. Connect or remove dead branches."
      });
    }

    if (graph.duplicateNames.length > 0) {
      graphScore -= 6;
      lintFindings.push({
        category: "Graph",
        severity: "fail",
        title: "Duplicate Node Names (" + graph.duplicateNames.join(", ") + ")",
        detail: "n8n keys connections by node name; duplicate names cause ambiguous routing."
      });
    }

    if (graph.cycleEdges.length > 0) {
      graphScore -= 4;
      lintFindings.push({
        category: "Graph",
        severity: "warn",
        title: "Cyclic Edge Detected (" + graph.cycleEdges.join("; ") + ")",
        detail: "Verify loop exit conditions or SplitInBatches bounds so executions cannot spin indefinitely."
      });
    }

    if (graph.brokenConnections.length === 0 && graph.danglingNodes.length === 0 && graph.duplicateNames.length === 0) {
      lintFindings.push({
        category: "Graph",
        severity: "pass",
        title: "Zero Broken Connections & Zero Dangling Nodes",
        detail: "All " + graph.operationalNodeCount + " operational nodes are cleanly wired (" + graph.totalEdges + " edges, max depth " + graph.maxDepth + ")."
      });
    }

    // 2. Retry, backoff & timeout hygiene (30 pts)
    var extNodes = graph.externalNodes;
    var retryOkCount = 0;
    var continueErrorOutputCount = 0;
    var continueRegularCount = 0;
    var missingTimeoutNodes = [];
    var missingRetryNodes = [];
    var missingErrorOutputNodes = [];

    for (var e = 0; e < extNodes.length; e += 1) {
      var en = extNodes[e];
      var hasRetry = Boolean(en.retryOnFail) && (!en.maxTries || en.maxTries >= 2);
      if (hasRetry) {
        retryOkCount += 1;
      } else {
        missingRetryNodes.push(en.name);
      }

      if (en.onError === "continueErrorOutput") {
        continueErrorOutputCount += 1;
      } else if (en.onError === "continueRegularOutput" || en.continueOnFail === true) {
        continueRegularCount += 1;
        missingErrorOutputNodes.push(en.name + " (uses " + (en.onError || "continueOnFail") + ")");
      } else {
        missingErrorOutputNodes.push(en.name + " (halts on error)");
      }

      if (String(en.type || "").toLowerCase().indexOf("httprequest") >= 0) {
        var timeoutVal = en.parameters && en.parameters.options && en.parameters.options.timeout;
        if (typeof timeoutVal !== "number" || timeoutVal <= 0) {
          missingTimeoutNodes.push(en.name);
        }
      }
    }

    if (extNodes.length > 0) {
      var retryRatio = retryOkCount / extNodes.length;
      retryScore = Math.round(retryRatio * 24) + (missingTimeoutNodes.length === 0 ? 6 : Math.max(0, 6 - missingTimeoutNodes.length * 3));

      if (missingRetryNodes.length > 0) {
        lintFindings.push({
          category: "Resilience",
          severity: "fail",
          title: "Missing retryOnFail on External/AI Node(s): " + missingRetryNodes.join(", "),
          detail: "Enable retryOnFail: true with maxTries >= 3 and waitBetweenTries >= 1500ms to survive transient 429/502 API spikes."
        });
      } else {
        lintFindings.push({
          category: "Resilience",
          severity: "pass",
          title: "All " + extNodes.length + " External/AI Nodes Enable retryOnFail",
          detail: "Transient HTTP/MCP/AI rate-limit failures will automatically retry with backoff."
        });
      }

      if (missingTimeoutNodes.length > 0) {
        lintFindings.push({
          category: "Resilience",
          severity: "warn",
          title: "Missing Explicit HTTP Timeout: " + missingTimeoutNodes.join(", "),
          detail: "Set parameters.options.timeout (e.g. 25000ms) so hung upstream endpoints do not stall workflow workers."
        });
      }
    }

    // 3. Error output routing & global errorWorkflow (25 pts)
    if (extNodes.length > 0) {
      var errWeighted = (continueErrorOutputCount + continueRegularCount * 0.4) / extNodes.length;
      errorRoutingScore = Math.round(errWeighted * 18);
    } else {
      errorRoutingScore = 18;
    }

    var hasErrorWorkflow = Boolean(workflow.settings && typeof workflow.settings.errorWorkflow === "string" && workflow.settings.errorWorkflow.trim());
    if (hasErrorWorkflow) {
      errorRoutingScore += 7;
      lintFindings.push({
        category: "Resilience",
        severity: "pass",
        title: "Global Error Workflow Linked (" + workflow.settings.errorWorkflow + ")",
        detail: "Unhandled runtime faults route to a centralized error workflow."
      });
    } else {
      lintFindings.push({
        category: "Resilience",
        severity: "warn",
        title: "Missing settings.errorWorkflow",
        detail: "Assign a fallback Error Trigger workflow in Workflow Settings to catch silent scheduled failures."
      });
    }

    if (missingErrorOutputNodes.length > 0) {
      lintFindings.push({
        category: "Resilience",
        severity: continueRegularCount > 0 && continueErrorOutputCount === 0 ? "warn" : "fail",
        title: "Missing continueErrorOutput Routing: " + missingErrorOutputNodes.join(", "),
        detail: "Set onError: 'continueErrorOutput' so failed items branch into dead-letter/Slack alerting instead of crashing or silently dropping."
      });
    } else if (extNodes.length > 0) {
      lintFindings.push({
        category: "Resilience",
        severity: "pass",
        title: "All External/AI Nodes Route via continueErrorOutput",
        detail: "Errors are isolated cleanly onto dedicated error branches (" + graph.errorEdges + " error edge(s) wired)."
      });
    }

    // 4. Secret & SSRF hygiene (25 pts)
    var criticalSecretCount = 0;
    var warnSecretCount = 0;
    for (var sf = 0; sf < secretFindings.length; sf += 1) {
      if (secretFindings[sf].severity === "critical") {
        criticalSecretCount += 1;
        secretScore -= 12;
      } else {
        warnSecretCount += 1;
        secretScore -= 4;
      }
    }

    graphScore = Math.max(0, Math.min(20, graphScore));
    retryScore = Math.max(0, Math.min(30, retryScore));
    errorRoutingScore = Math.max(0, Math.min(25, errorRoutingScore));
    secretScore = Math.max(0, Math.min(25, secretScore));

    var totalScore = Math.max(0, Math.min(100, graphScore + retryScore + errorRoutingScore + secretScore));
    var grade = gradeFromScore(totalScore);

    var hardenedPatchJson = buildHardenedPatch(workflow, graph, lintFindings);

    return {
      ok: true,
      workflowName: workflow.name || "Untitled n8n Workflow",
      active: Boolean(workflow.active),
      score: totalScore,
      grade: grade,
      breakdown: {
        graphIntegrity: graphScore,
        retryAndTimeout: retryScore,
        errorRouting: errorRoutingScore,
        secretHygiene: secretScore
      },
      graph: graph,
      lintFindings: lintFindings,
      secretFindings: secretFindings,
      criticalSecretCount: criticalSecretCount,
      warnSecretCount: warnSecretCount,
      detectedActors: detectedActors,
      hardenedPatchJson: hardenedPatchJson,
      markdownReport: renderMarkdownReport({
        workflowName: workflow.name || "Untitled n8n Workflow",
        score: totalScore,
        grade: grade,
        graph: graph,
        lintFindings: lintFindings,
        secretFindings: secretFindings,
        detectedActors: detectedActors
      })
    };
  }

  function renderMarkdownReport(data) {
    var lines = [
      "# n8n Workflow Audit Report: " + data.workflowName,
      "",
      "- **Resilience Score:** " + data.score + " / 100 (Grade **" + data.grade + "**)",
      "- **Topology:** " + data.graph.operationalNodeCount + " operational nodes, " + data.graph.totalEdges + " edges, " + data.graph.triggerNodes.length + " trigger(s), max depth " + data.graph.maxDepth,
      "- **Broken Connections:** " + data.graph.brokenConnections.length + " | **Dangling Nodes:** " + data.graph.danglingNodes.length,
      "- **Secret / SSRF Findings:** " + data.secretFindings.length,
      ""
    ];
    if (data.detectedActors.length > 0) {
      lines.push("## Detected DevPulse Apify Actors", "");
      for (var a = 0; a < data.detectedActors.length; a += 1) {
        lines.push("- `devpulse_labs/" + data.detectedActors[a] + "`");
      }
      lines.push("");
    }
    lines.push("## Graph & Resilience Findings", "");
    for (var i = 0; i < data.lintFindings.length; i += 1) {
      var lf = data.lintFindings[i];
      lines.push("- **[" + lf.severity.toUpperCase() + "] " + lf.title + "**: " + lf.detail);
    }
    lines.push("", "## Secret & SSRF Scanner Findings", "");
    if (data.secretFindings.length === 0) {
      lines.push("- **[PASS]** Zero hardcoded API keys, Bearer headers, or SSRF targets detected.");
    } else {
      for (var s = 0; s < data.secretFindings.length; s += 1) {
        var sec = data.secretFindings[s];
        lines.push("- **[" + sec.severity.toUpperCase() + "] " + sec.title + "** (`" + sec.path + "`): " + sec.detail);
      }
    }
    return lines.join("\n") + "\n";
  }

  function estimateApifyPpeCost(opts) {
    var cfg = opts || {};
    var actor = APIFY_ACTOR_CATALOG[cfg.actorId] || APIFY_ACTOR_CATALOG["website-tech-stack-headers-mcp"];

    function num(val, fallback) {
      var n = Number(val);
      return isFinite(n) && n >= 0 ? n : fallback;
    }

    var runsPerDay = num(cfg.runsPerDay, 4);
    var daysPerMonth = num(cfg.daysPerMonth, 30);
    var queriesPerRun = num(cfg.queriesPerRun, actor.defaultQueriesPerRun);
    var itemsPerRun = num(cfg.itemsPerRun, actor.defaultItemsPerRun);
    var actorStartUsd = num(cfg.actorStartUsd, actor.actorStartUsd);
    var queryEventUsd = num(cfg.queryEventUsd, actor.queryEventUsd);
    var itemEventUsd = num(cfg.itemEventUsd, actor.itemEventUsd);
    var llmCostPerRunUsd = num(cfg.llmCostPerRunUsd, 0.004);
    var legacyMonthlyUsd = num(cfg.legacyMonthlyUsd, actor.legacySaasMonthlyUsd);

    var apifyPerRunUsd = actorStartUsd + queriesPerRun * queryEventUsd + itemsPerRun * itemEventUsd;
    var totalPerRunUsd = apifyPerRunUsd + llmCostPerRunUsd;
    var monthlyRuns = runsPerDay * daysPerMonth;
    var monthlyApifyUsd = apifyPerRunUsd * monthlyRuns;
    var monthlyLlmUsd = llmCostPerRunUsd * monthlyRuns;
    var monthlyTotalUsd = totalPerRunUsd * monthlyRuns;
    var annualTotalUsd = monthlyTotalUsd * 12;
    var monthlySavingsUsd = Math.max(0, legacyMonthlyUsd - monthlyTotalUsd);
    var savingsPct = legacyMonthlyUsd > 0 ? Math.max(0, ((legacyMonthlyUsd - monthlyTotalUsd) / legacyMonthlyUsd) * 100) : 0;

    var csvLines = [
      "metric,value",
      "actor_slug," + actor.actorSlug,
      "runs_per_day," + runsPerDay,
      "days_per_month," + daysPerMonth,
      "monthly_runs," + monthlyRuns,
      "queries_per_run," + queriesPerRun,
      "items_per_run," + itemsPerRun,
      "apify_cost_per_run_usd," + apifyPerRunUsd.toFixed(4),
      "llm_cost_per_run_usd," + llmCostPerRunUsd.toFixed(4),
      "total_cost_per_run_usd," + totalPerRunUsd.toFixed(4),
      "monthly_apify_ppe_usd," + monthlyApifyUsd.toFixed(2),
      "monthly_llm_usd," + monthlyLlmUsd.toFixed(2),
      "monthly_total_usd," + monthlyTotalUsd.toFixed(2),
      "annual_total_usd," + annualTotalUsd.toFixed(2),
      "legacy_saas_monthly_usd," + legacyMonthlyUsd.toFixed(2),
      "monthly_savings_usd," + monthlySavingsUsd.toFixed(2)
    ];

    return {
      actor: actor,
      runsPerDay: runsPerDay,
      daysPerMonth: daysPerMonth,
      monthlyRuns: monthlyRuns,
      queriesPerRun: queriesPerRun,
      itemsPerRun: itemsPerRun,
      actorStartUsd: actorStartUsd,
      queryEventUsd: queryEventUsd,
      itemEventUsd: itemEventUsd,
      llmCostPerRunUsd: llmCostPerRunUsd,
      apifyPerRunUsd: Number(apifyPerRunUsd.toFixed(4)),
      totalPerRunUsd: Number(totalPerRunUsd.toFixed(4)),
      monthlyApifyUsd: Number(monthlyApifyUsd.toFixed(2)),
      monthlyLlmUsd: Number(monthlyLlmUsd.toFixed(2)),
      monthlyTotalUsd: Number(monthlyTotalUsd.toFixed(2)),
      annualTotalUsd: Number(annualTotalUsd.toFixed(2)),
      legacyMonthlyUsd: Number(legacyMonthlyUsd.toFixed(2)),
      monthlySavingsUsd: Number(monthlySavingsUsd.toFixed(2)),
      savingsPct: Number(savingsPct.toFixed(1)),
      csvBudget: csvLines.join("\n") + "\n"
    };
  }

  function inferPpeInputsFromAudit(auditRes) {
    if (!auditRes || !auditRes.ok) {
      return {
        actorId: "website-tech-stack-headers-mcp",
        runsPerDay: 4,
        llmCostPerRunUsd: 0.004
      };
    }
    var actorId = auditRes.detectedActors.length > 0 ? auditRes.detectedActors[0] : "website-tech-stack-headers-mcp";
    var actor = APIFY_ACTOR_CATALOG[actorId] || APIFY_ACTOR_CATALOG["website-tech-stack-headers-mcp"];
    var hasAi = auditRes.graph.aiNodes.length > 0;
    return {
      actorId: actorId,
      runsPerDay: 4,
      queriesPerRun: actor.defaultQueriesPerRun,
      itemsPerRun: actor.defaultItemsPerRun,
      llmCostPerRunUsd: hasAi ? 0.008 : 0.0
    };
  }

  var api = {
    APIFY_ACTOR_CATALOG: APIFY_ACTOR_CATALOG,
    STARTER_BLUEPRINTS: STARTER_BLUEPRINTS,
    auditWorkflow: auditWorkflow,
    scanSecretsAndSsrf: scanSecretsAndSsrf,
    estimateApifyPpeCost: estimateApifyPpeCost,
    inferPpeInputsFromAudit: inferPpeInputsFromAudit
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.N8nAuditorEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
