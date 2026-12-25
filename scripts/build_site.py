#!/usr/bin/env python3
"""Zero-dependency static site generator for DevPulse n8n Workflow JSON Auditor Studio."""

from __future__ import annotations

import hashlib
import html
import json
import os
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[1]

SYNC_ROOT_FILES = (
    ".nojekyll",
    "index.html",
    "404.html",
    "sitemap.xml",
    "robots.txt",
    "llms.txt",
    "_headers",
    "manifest.webmanifest",
    "build-manifest.json",
)
SYNC_ROOT_DIRS = (
    "assets",
    "tools",
    "privacy",
    "about",
    "contact",
)


def rel_prefix(depth: int) -> str:
    return "./" if depth == 0 else "../" * depth


def rel_target(from_parts: list[str], to_parts: list[str]) -> str:
    from_dir = "/".join(from_parts) if from_parts else "."
    to_dir = "/".join(to_parts) if to_parts else "."
    rel = os.path.relpath(to_dir, from_dir)
    if rel == ".":
        return "./"
    return rel.rstrip("/") + "/"


def canonical_for(base_url: str, parts: list[str]) -> str:
    clean = base_url.rstrip("/")
    if not parts:
        return f"{clean}/"
    return f"{clean}/{'/'.join(parts)}/"


def write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def render_workbench_html(default_tab: str = "linter") -> str:
    return f"""  <section id="n8nWorkbench" class="card" data-default-tab="{html.escape(default_tab)}" aria-label="Interactive n8n Workflow JSON Auditor, Secret Scanner and Apify PPE Cost Calculator">
    <div class="mode-tabs" role="tablist" aria-label="n8n Auditor Studio Modules">
      <button id="modeTabLinter" class="btn active" type="button">1. Graph Linter &amp; Resilience (0–100)</button>
      <button id="modeTabSecrets" class="btn" type="button">2. Hardcoded Secret &amp; SSRF Scanner</button>
      <button id="modeTabPpe" class="btn" type="button">3. Apify PPE Monthly Cost Calculator</button>
    </div>

    <div class="toolbar-row">
      <div class="btn-group" role="group" aria-label="Preloaded Starter Blueprints">
        <span class="muted-small">6 Starter Blueprints:</span>
        <button id="bpTechStackBtn" class="btn btn-sm" type="button">Tech Stack Outbound</button>
        <button id="bpSec8kBtn" class="btn btn-sm" type="button">SEC 8-K/13F Alert</button>
        <button id="bpOfacKybBtn" class="btn btn-sm" type="button">OFAC KYB Screening</button>
        <button id="bpCisaKevBtn" class="btn btn-sm" type="button">CISA KEV SLA</button>
        <button id="bpApiChangelogBtn" class="btn btn-sm" type="button">API Changelog</button>
        <button id="bpFederalGrantsBtn" class="btn btn-sm" type="button">Federal Grants</button>
      </div>
      <div class="btn-group">
        <label class="file-label">Load .json <input id="n8nFileInput" type="file" accept=".json,application/json"></label>
        <button id="n8nClearBtn" class="btn btn-sm" type="button">Clear</button>
        <button id="n8nAuditRunBtn" class="btn btn-primary btn-sm" type="button">Audit Workflow JSON</button>
      </div>
    </div>

    <div id="n8nParseErrorAlert" class="error-alert hidden" role="alert"></div>

    <!-- Panel 1: Graph Linter & Resilience (0-100) -->
    <div id="panelLinter">
      <div class="kpi-grid">
        <div class="kpi-box">
          <div class="kpi-label">Resilience Grade</div>
          <div class="mt-xs"><span id="linterGradeBadge" class="grade-badge grade-B">B</span></div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Resilience Score</div>
          <div id="linterScoreValue" class="kpi-value kpi-info">0 / 100</div>
          <div id="linterBreakdownText" class="kpi-sub">Graph · Retry · Error · Secrets</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Node Graph Topology</div>
          <div id="linterNodesValue" class="kpi-value kpi-accent">0</div>
          <div id="linterNodesSub" class="kpi-sub">0 edges · 0 triggers</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Graph &amp; Secret Risks</div>
          <div id="linterGraphIssuesValue" class="kpi-value kpi-success">0</div>
          <div id="linterGraphIssuesSub" class="kpi-sub">0 broken · 0 dangling</div>
        </div>
      </div>

      <div class="workbench-grid">
        <div class="editor-pane">
          <label class="editor-label" for="n8nJsonInput">Paste Exported n8n Workflow JSON (<code>nodes[]</code> + <code>connections&#123;&#125;</code>)</label>
          <textarea id="n8nJsonInput" class="code-textarea" spellcheck="false" placeholder="Paste your n8n workflow .json export here..."></textarea>
        </div>
        <div class="editor-pane">
          <div class="editor-header">
            <span class="editor-label">Hardened Patch &amp; Audit Deliverable</span>
            <div class="btn-group">
              <button id="linterCopyOutputBtn" class="btn btn-sm" type="button">Copy Output</button>
              <button id="linterDownloadOutputBtn" class="btn btn-primary btn-sm" type="button">Download File</button>
            </div>
          </div>
          <div class="btn-group" role="tablist" aria-label="Audit Deliverable Format">
            <button id="linterOutputModePatchBtn" class="btn btn-sm active" type="button">Hardened JSON Patch</button>
            <button id="linterOutputModeReportBtn" class="btn btn-sm" type="button">Markdown Audit Report</button>
          </div>
          <textarea id="linterOutputArea" class="code-textarea output-area" readonly spellcheck="false" aria-label="Generated Resilience Patch or Audit Report"></textarea>
        </div>
      </div>

      <div class="mt-md">
        <h2 class="pane-title">Graph Topology &amp; Resilience Diagnostics</h2>
        <div id="linterFindingsList" class="findings-list"></div>
      </div>

      <div class="mt-md">
        <h2 class="pane-title">Per-Node Resilience &amp; Connection Inventory</h2>
        <div class="table-wrap mt-xs">
          <table class="data-table">
            <thead>
              <tr>
                <th>Node Name</th>
                <th>Node Type</th>
                <th>Graph Degree</th>
                <th>Retry Policy</th>
                <th>Error Branch (<code>onError</code>)</th>
              </tr>
            </thead>
            <tbody id="nodeInventoryBody"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Panel 2: Hardcoded Secret & SSRF Scanner -->
    <div id="panelSecrets" class="hidden">
      <div class="kpi-grid">
        <div class="kpi-box">
          <div class="kpi-label">Secret Hygiene Score</div>
          <div id="secretScoreValue" class="kpi-value kpi-success">25 / 25</div>
          <div class="kpi-sub">Credentials &amp; transport safety</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Critical Key / Header Leaks</div>
          <div id="secretCriticalValue" class="kpi-value kpi-success">0</div>
          <div class="kpi-sub">API keys, Bearer tokens, IMDS SSRF</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Config / HTTP Warnings</div>
          <div id="secretWarnValue" class="kpi-value kpi-warn">0</div>
          <div class="kpi-sub">Plaintext HTTP, unauth webhooks, pinData</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Detected Apify MCPs</div>
          <div id="secretActorsValue" class="kpi-value kpi-accent">0</div>
          <div class="kpi-sub">Zero-browser DevPulse Actors</div>
        </div>
      </div>

      <div class="toolbar-row">
        <p class="muted-small">Scans node parameters, headers, credentials, webhook authentication, and embedded <code>pinData</code> strictly in browser memory (<code>connect-src 'none'</code>).</p>
        <div class="btn-group">
          <button id="secretCopyReportBtn" class="btn btn-sm" type="button">Copy Markdown Report</button>
          <button id="secretDownloadReportBtn" class="btn btn-primary btn-sm" type="button">Download Audit Report (.md)</button>
        </div>
      </div>

      <div id="secretFindingsList" class="findings-list"></div>
    </div>

    <!-- Panel 3: Apify Pay-Per-Event Monthly Cost Calculator -->
    <div id="panelPpe" class="hidden">
      <div class="toolbar-row">
        <div class="field-group">
          <label for="ppeActorSelect">Select Flagship Apify PPE Actor Preset</label>
          <select id="ppeActorSelect" class="select-input"></select>
        </div>
        <div class="btn-group">
          <span class="pill">Secret Risks Detected: <strong id="linterSecretsCountValue">0</strong> (<span id="linterSecretsCountSub">0 critical</span>)</span>
          <button id="ppeSyncWorkflowBtn" class="btn btn-primary btn-sm" type="button">Sync from Loaded Workflow JSON</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-box">
          <div class="kpi-label">Estimated Monthly Spend</div>
          <div id="ppeMonthlyTotalValue" class="kpi-value kpi-accent">$0.00</div>
          <div id="ppeMonthlyTotalSub" class="kpi-sub">Apify + LLM / month</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Cost Per Execution</div>
          <div id="ppePerRunValue" class="kpi-value kpi-info">$0.0000</div>
          <div id="ppePerRunSub" class="kpi-sub">Pay-Per-Event metered</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Monthly Workflow Runs</div>
          <div id="ppeMonthlyRunsValue" class="kpi-value kpi-accent">120</div>
          <div class="kpi-sub">Scheduled + webhook triggers</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Savings vs Fixed SaaS</div>
          <div id="ppeMonthlySavingsValue" class="kpi-value kpi-success">$0.00</div>
          <div id="ppeMonthlySavingsSub" class="kpi-sub">vs $99/mo fixed scraping tool</div>
        </div>
      </div>

      <div class="workbench-grid">
        <div class="directive-grid">
          <div class="field-group">
            <label for="ppeRunsPerDay">Workflow Runs / Day</label>
            <input id="ppeRunsPerDay" class="text-input mono" type="number" min="0" step="1" value="4">
          </div>
          <div class="field-group">
            <label for="ppeDaysPerMonth">Active Days / Month</label>
            <input id="ppeDaysPerMonth" class="text-input mono" type="number" min="1" max="31" step="1" value="30">
          </div>
          <div class="field-group">
            <label for="ppeQueriesPerRun">API / Query Events per Run</label>
            <input id="ppeQueriesPerRun" class="text-input mono" type="number" min="0" step="1" value="5">
          </div>
          <div class="field-group">
            <label for="ppeItemsPerRun">Emitted Signal Items per Run</label>
            <input id="ppeItemsPerRun" class="text-input mono" type="number" min="0" step="1" value="15">
          </div>
          <div class="field-group">
            <label for="ppeActorStartUsd">Actor Start Event (USD)</label>
            <input id="ppeActorStartUsd" class="text-input mono" type="number" min="0" step="0.001" value="0.005">
          </div>
          <div class="field-group">
            <label for="ppeQueryEventUsd">Query Event Rate (USD)</label>
            <input id="ppeQueryEventUsd" class="text-input mono" type="number" min="0" step="0.001" value="0.004">
          </div>
          <div class="field-group">
            <label for="ppeItemEventUsd">Signal Emitted Rate (USD)</label>
            <input id="ppeItemEventUsd" class="text-input mono" type="number" min="0" step="0.001" value="0.002">
          </div>
          <div class="field-group">
            <label for="ppeLlmCostPerRunUsd">Optional AI Agent / LLM Cost per Run (USD)</label>
            <input id="ppeLlmCostPerRunUsd" class="text-input mono" type="number" min="0" step="0.001" value="0.004">
          </div>
          <div class="field-group">
            <label for="ppeLegacySaasUsd">Legacy Fixed SaaS Baseline (USD/mo)</label>
            <input id="ppeLegacySaasUsd" class="text-input mono" type="number" min="0" step="1" value="99">
          </div>
        </div>

        <div class="editor-pane">
          <div class="editor-header">
            <span class="editor-label">Monthly PPE Cost Breakdown (CSV Export)</span>
            <div class="btn-group">
              <button id="ppeCopyCsvBtn" class="btn btn-sm" type="button">Copy CSV</button>
              <button id="ppeDownloadCsvBtn" class="btn btn-primary btn-sm" type="button">Download CSV</button>
            </div>
          </div>
          <textarea id="ppeCsvOutputArea" class="code-textarea compact output-area" readonly spellcheck="false" aria-label="Apify PPE Budget CSV"></textarea>
        </div>
      </div>
    </div>
  </section>"""


def render_result_compare_strip() -> str:
    return """  <aside class="dp-compare-strip" aria-label="Free n8n Browser Auditor vs Production n8n Compliance Packs">
    <div class="dp-compare-head">
      <span class="dp-compare-kicker">Free Browser Auditor vs. Production-Hardened n8n Compliance Blueprints</span>
      <span class="dp-compare-anchor">One-time purchase · Zero recurring SaaS · All-Access Bundle $99 Solo / $149 Agency</span>
    </div>
    <div class="dp-compare-grid">
      <div class="dp-compare-col">
        <h3>Free Browser Studio ($0 · Right Here)</h3>
        <p>Audit one n8n workflow JSON locally for dangling nodes, missing <code>retryOnFail</code> / <code>continueErrorOutput</code> branches, hardcoded keys, and Apify PPE cost (<code>connect-src 'none'</code>).</p>
      </div>
      <div class="dp-compare-col dp-compare-col-pro">
        <h3>n8n B2B Compliance Pack ($49 Solo / $99 Team) &amp; OpsGuard ($29/$49/$79)</h3>
        <p>6 import-ready B2B compliance workflows (SEC 8-K/13F, OFAC KYB, CISA KEV SLA, Tech Stack, API Changelog, Grants) pre-wired with retry backoffs, dead-letter routing, and PPE budget caps.</p>
      </div>
    </div>
    <div class="dp-compare-actions">
      <a class="dp-compare-btn dp-compare-btn-primary" href="https://allengoldon.github.io/previews/us-regulatory-sec-federal-register-dossier.html" target="_blank" rel="noopener noreferrer">Preview Printable Compliance Dossier</a>
      <a class="dp-compare-btn" href="https://havsoul.gumroad.com/l/n8n-b2b-compliance-automation-pack" target="_blank" rel="sponsored noopener noreferrer">n8n B2B Compliance Pack ($49 / $99)</a>
      <a class="dp-compare-btn" href="https://havsoul.gumroad.com/l/opsguard-automation-pack" target="_blank" rel="sponsored noopener noreferrer">OpsGuard Pack ($29 / $49 / $79)</a>
      <a class="dp-compare-btn" href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="sponsored noopener noreferrer">All-Access Bundle ($99 / $149)</a>
    </div>
    <div class="dp-compare-guides">
      <strong>Interactive Sandboxes &amp; Engineering Playbooks:</strong>
      <a href="https://allengoldon.github.io/demos/devsecops-dockerfile-kev-sandbox.html" target="_blank" rel="noopener noreferrer">Dockerfile &amp; CISA KEV SLA Sandbox</a> ·
      <a href="https://allengoldon.github.io/demos/local-csv-invoice-auditor-sandbox.html" target="_blank" rel="noopener noreferrer">Local CSV Invoice Auditor Sandbox</a> ·
      <a href="https://allengoldon.github.io/guides/mcp-server-ssrf-dns-pinning-production-guide.html" target="_blank" rel="noopener noreferrer">MCP SSRF &amp; DNS Pinning Guide</a> ·
      <a href="https://allengoldon.github.io/guides/cisa-kev-sbom-soc2-compliance-playbook.html" target="_blank" rel="noopener noreferrer">CISA KEV &amp; SOC 2 Playbook</a> ·
      <a href="https://allengoldon.github.io/guides/index.html" target="_blank" rel="noopener noreferrer">All 8 Playbooks →</a>
    </div>
  </aside>"""


def render_ctas_section(products: list[dict[str, Any]]) -> str:
    cards: list[str] = []
    for item in products:
        extra = ""
        if item.get("secondary_url"):
            sec_label = item.get("secondary_label") or "Hosted MCP →"
            extra += f'<a class="btn btn-sm" href="{html.escape(item["secondary_url"])}" target="_blank" rel="{html.escape(item["rel"])}">{html.escape(sec_label)}</a>'
        if item.get("github_url"):
            extra += f'<a class="btn btn-sm" href="{html.escape(item["github_url"])}" target="_blank" rel="noopener noreferrer">GitHub Source →</a>'
        cards.append(
            f"""      <article class="cta-card">
        <div>
          <span class="pill">{html.escape(item["badge"])}</span>
          <h3>{html.escape(item["title"])}</h3>
          <p>{html.escape(item["description"])}</p>
        </div>
        <div class="btn-group">
          <a class="btn btn-primary btn-sm" href="{html.escape(item["url"])}" target="_blank" rel="{html.escape(item["rel"])}">{html.escape(item["cta_label"])}</a>
          {extra}
        </div>
      </article>"""
        )
    return (
        '  <section aria-label="Production n8n Automation Packs, Apify Actors and MCP Tools">\n'
        '    <h2 class="section-heading">Ship Production-Hardened n8n Pipelines &amp; Zero-Browser Apify MCPs</h2>\n'
        '    <div class="grid-3">\n'
        + "\n".join(cards)
        + "\n    </div>\n  </section>"
    )


def render_resilience_rubric() -> str:
    return """  <section class="card" aria-label="n8n Workflow Resilience Scoring Rubric">
    <h2 class="pane-title">n8n Workflow Resilience &amp; Security Scoring Rubric (100-Point Scale)</h2>
    <p class="muted-small">Every graph traversal, secret scan, and Apify Pay-Per-Event calculation executes strictly in browser memory with zero uploads.</p>
    <div class="table-wrap mt-sm">
      <table class="data-table">
        <thead>
          <tr>
            <th>Audit Dimension</th>
            <th>Weight</th>
            <th>Grade A+ Baseline</th>
            <th>Common Production Failures Caught</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Graph Integrity</strong></td>
            <td>20 pts</td>
            <td>Entry trigger present, zero broken connections, zero dangling unreachable nodes, unique node names</td>
            <td>Orphan legacy nodes, deleted target references, duplicate names, unguarded loops</td>
          </tr>
          <tr>
            <td><strong>Retry &amp; Timeouts</strong></td>
            <td>30 pts</td>
            <td><code>retryOnFail: true</code>, <code>maxTries &gt;= 3</code>, backoff &ge; 1500ms, explicit HTTP timeout</td>
            <td>Silent 429/502 drops on Apify/LLM/CRM calls or hung HTTP workers</td>
          </tr>
          <tr>
            <td><strong>Error Routing (<code>continueErrorOutput</code>)</strong></td>
            <td>25 pts</td>
            <td><code>onError: "continueErrorOutput"</code> wired to dead-letter/Slack + <code>settings.errorWorkflow</code></td>
            <td>Uncaught workflow halts or silent data loss via <code>continueRegularOutput</code></td>
          </tr>
          <tr>
            <td><strong>Secret &amp; SSRF Hygiene</strong></td>
            <td>25 pts</td>
            <td>Predefined n8n Credentials or <code>=&#123;&#123; $env.* &#125;&#125;</code>, authenticated webhooks, HTTPS only</td>
            <td>Hardcoded API keys/Bearer headers, plaintext <code>http://</code>, IMDS SSRF, sensitive <code>pinData</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>"""


def render_sister_sites_section(sisters: list[dict[str, Any]]) -> str:
    cards: list[str] = []
    for site in sisters:
        cards.append(
            f"""      <article class="card">
        <span class="pill">Zero-Upload Suite</span>
        <h3>{html.escape(site["name"])}</h3>
        <p>{html.escape(site["summary"])}</p>
        <a class="btn btn-sm" href="{html.escape(site["url"])}" target="_blank" rel="noopener noreferrer">Open Suite →</a>
      </article>"""
        )
    return (
        '  <section aria-label="DevPulse Zero-Upload Web Suites">\n'
        '    <h2 class="section-heading">Sister Zero-Upload Developer &amp; AI Suites by DevPulse Labs</h2>\n'
        '    <div class="grid-3">\n'
        + "\n".join(cards)
        + "\n    </div>\n  </section>"
    )


def render_shell(
    *,
    cfg: dict[str, Any],
    current_parts: list[str],
    body_attr: str,
    title: str,
    description: str,
    canonical_url: str,
    json_ld_blocks: list[dict[str, Any]],
    body_html: str,
) -> str:
    site = cfg["site"]
    depth = len(current_parts)
    root_rel = rel_prefix(depth)

    home_href = rel_target(current_parts, [])
    linter_href = rel_target(current_parts, ["tools", "n8n-graph-linter"])
    secrets_href = rel_target(current_parts, ["tools", "n8n-secret-scanner"])
    ppe_href = rel_target(current_parts, ["tools", "apify-ppe-cost-calculator"])
    about_href = rel_target(current_parts, ["about"])
    privacy_href = rel_target(current_parts, ["privacy"])
    contact_href = rel_target(current_parts, ["contact"])

    def active_cls(target: list[str]) -> str:
        return ' class="active"' if current_parts == target else ""

    ld_tags = "\n".join(
        f'  <script type="application/ld+json">{json.dumps(block, ensure_ascii=False)}</script>'
        for block in json_ld_blocks
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="{html.escape(site['csp'])}">
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="{html.escape(canonical_url)}">
  <link rel="icon" type="image/svg+xml" href="{root_rel}assets/icon.svg">
  <link rel="manifest" href="{root_rel}manifest.webmanifest">
  <link rel="stylesheet" href="{root_rel}assets/styles.css">
{ld_tags}
</head>
<body data-tool-page="{html.escape(body_attr)}">
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="{html.escape(home_href)}" class="brand">
        <img src="{root_rel}assets/icon.svg" alt="DevPulse n8n Workflow JSON Auditor Studio icon">
        <span>{html.escape(site['short_name'])}</span>
        <span class="brand-badge">connect-src 'none'</span>
      </a>
      <nav class="nav-links" aria-label="Primary Navigation">
        <a href="{html.escape(home_href)}"{active_cls([])}>Auditor Studio</a>
        <a href="{html.escape(linter_href)}"{active_cls(["tools", "n8n-graph-linter"])}>Graph Linter</a>
        <a href="{html.escape(secrets_href)}"{active_cls(["tools", "n8n-secret-scanner"])}>Secret Scanner</a>
        <a href="{html.escape(ppe_href)}"{active_cls(["tools", "apify-ppe-cost-calculator"])}>Apify PPE Cost</a>
        <a href="{html.escape(about_href)}"{active_cls(["about"])}>About</a>
        <a href="{html.escape(privacy_href)}"{active_cls(["privacy"])}>Privacy</a>
        <a href="{html.escape(contact_href)}"{active_cls(["contact"])}>Contact</a>
        <button id="themeToggleBtn" class="btn btn-sm" type="button">Dark Theme</button>
      </nav>
    </div>
  </header>

  <main class="container">
{body_html}
    <section class="dp-wl-banner" aria-label="White-Label Deliverable Preview and Upgrade">
      <span class="dp-wl-kicker">Live Printable B2B Compliance Previews</span>
      <h2 class="dp-wl-title">Run Audit-Ready n8n Compliance Pipelines + White-Label Client Reports</h2>
      <p class="dp-wl-desc">Preview a real white-label DevSecOps &amp; KYB compliance dossier (Cmd/Ctrl+P ready), or grab our ready-to-import n8n B2B compliance automation workflows with zero monthly fees.</p>
      <div class="dp-wl-actions">
        <a class="dp-wl-btn dp-wl-btn-primary" href="https://allengoldon.github.io/previews/devsecops-compliance-dossier.html" target="_blank" rel="noopener noreferrer">Preview Live DevSecOps Dossier</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/n8n-b2b-compliance-automation-pack" target="_blank" rel="noopener noreferrer">n8n B2B Compliance Pack ($49 / $99)</a>
        <a class="dp-wl-btn" href="https://allengoldon.github.io/demos/devsecops-dockerfile-kev-sandbox.html" target="_blank" rel="noopener noreferrer">Dockerfile &amp; KEV Sandbox</a>
        <a class="dp-wl-btn" href="https://allengoldon.github.io/guides/mcp-server-ssrf-dns-pinning-production-guide.html" target="_blank" rel="noopener noreferrer">MCP SSRF Production Guide</a>
        <a class="dp-wl-btn" href="https://github.com/marketplace/actions/devpulse-ai-ready-pr-gate" target="_blank" rel="noopener noreferrer">GitHub Marketplace PR Gate (Free)</a>
        <a class="dp-wl-btn" href="https://allengoldon.github.io/guides/index.html" target="_blank" rel="noopener noreferrer">All 8 Playbooks</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="noopener noreferrer">All-Access Bundle ($99 / $149)</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <span>Built by <strong>{html.escape(site['author'])}</strong> · Strict CSP <code>default-src 'none'; connect-src 'none'</code> · Zero uploads, zero tracking.</span>
      <div class="btn-group">
        <a href="{html.escape(privacy_href)}">Zero-Upload Privacy</a>
        <a href="https://havsoul.gumroad.com/l/n8n-b2b-compliance-automation-pack" target="_blank" rel="sponsored noopener noreferrer">n8n B2B Pack ($49/$99)</a>
        <a href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="sponsored noopener noreferrer">All-Access Bundle ($99/$149)</a>
        <a href="https://allengoldon.github.io/mcp-config-studio/" target="_blank" rel="noopener noreferrer">MCP Config Studio</a>
        <a href="https://apify.com/devpulse_labs" target="_blank" rel="sponsored noopener noreferrer">Apify Actors</a>
      </div>
    </div>
  </footer>

  <div id="toastMsg" class="toast hidden" role="status" aria-live="polite"></div>
  <script src="{root_rel}assets/n8n-engine.js" defer></script>
  <script src="{root_rel}assets/app.js" defer></script>
</body>
</html>
"""


def build_home_body(cfg: dict[str, Any]) -> str:
    return "\n".join(
        [
            """  <section class="hero">
    <h1>n8n Workflow JSON Auditor Studio — Graph Linter, Secret Scanner &amp; Apify PPE Cost Calculator</h1>
    <p>Paste or load any exported n8n automation or AI-Agent workflow JSON to run instant node-graph inspection, dangling-node &amp; broken-connection checks, hardcoded API key scanning, <code>retryOnFail</code> + <code>continueErrorOutput</code> resilience scoring (0–100), and Apify Pay-Per-Event monthly cost estimation — 100% locally in browser memory.</p>
    <div class="privacy-banner">
      <span><strong>Zero-Upload Security Guarantee:</strong> Enforced by <code>default-src 'none'; connect-src 'none'</code>. Proprietary workflow JSONs, webhook endpoints, and credential checks never leave your browser tab.</span>
      <div class="btn-group">
        <a class="btn btn-sm" href="https://allengoldon.github.io/mcp-config-studio/" target="_blank" rel="noopener noreferrer">Configure MCP Clients →</a>
        <a class="btn btn-primary btn-sm" href="https://havsoul.gumroad.com/l/n8n-b2b-compliance-automation-pack" target="_blank" rel="sponsored noopener noreferrer">Get Hardened n8n B2B Pack ($49/$99) →</a>
      </div>
    </div>
  </section>""",
            render_workbench_html("linter"),
            render_result_compare_strip(),
            render_ctas_section(cfg["featured_products"]),
            render_resilience_rubric(),
            render_sister_sites_section(cfg["sister_sites"]),
        ]
    )


def build_tool_page_body(cfg: dict[str, Any], tool: dict[str, Any]) -> str:
    return "\n".join(
        [
            f"""  <section class="hero">
    <h1>{html.escape(tool['h1'])}</h1>
    <p>{html.escape(tool['intro'])}</p>
  </section>""",
            render_workbench_html(tool["default_tab"]),
            render_result_compare_strip(),
            render_ctas_section(cfg["featured_products"]),
            render_resilience_rubric(),
        ]
    )


def build_info_pages(cfg: dict[str, Any]) -> dict[str, dict[str, str]]:
    site = cfg["site"]
    return {
        "about": {
            "title": f"About — {site['name']}",
            "description": "Architecture of DevPulse n8n Workflow JSON Auditor Studio: client-side graph linting, hardcoded secret scanning, retryOnFail/continueErrorOutput scoring, and Apify PPE budgeting.",
            "body": "\n".join(
                [
                    """  <section class="hero">
    <h1>About DevPulse n8n Workflow JSON Auditor Studio</h1>
    <p>Built by DevPulse Labs for automation engineers, RevOps teams, SecOps leads, and AI agent builders who audit sensitive n8n workflow blueprints before shipping to production.</p>
  </section>
  <section class="grid-3">
    <article class="card">
      <h2 class="pane-title">1. Topology &amp; Error-Branch Linting</h2>
      <p class="muted-small">Parses <code>nodes[]</code> and <code>connections{}</code> across <code>main</code> and <code>ai_*</code> edges to surface missing triggers, broken target references, dangling orphan nodes, and missing <code>retryOnFail</code> / <code>continueErrorOutput</code> guards.</p>
    </article>
    <article class="card">
      <h2 class="pane-title">2. Zero-Upload Secret &amp; SSRF Hygiene</h2>
      <p class="muted-small">Flags static Bearer/Basic headers, hardcoded OpenAI/GitHub/AWS/Apify/Slack/Stripe tokens, unauthenticated webhooks, plaintext <code>http://</code> endpoints, and cloud IMDS SSRF targets without sending a single byte over the network.</p>
    </article>
    <article class="card">
      <h2 class="pane-title">3. Apify PPE Cost &amp; B2B Packs</h2>
      <p class="muted-small">Auto-detects DevPulse Apify Actors inside workflows to model monthly Pay-Per-Event spend alongside our <a href="https://havsoul.gumroad.com/l/n8n-b2b-compliance-automation-pack" target="_blank" rel="sponsored noopener noreferrer">n8n B2B Compliance Pack ($49/$99)</a> and <a href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="sponsored noopener noreferrer">All-Access Bundle ($99/$149)</a>.</p>
    </article>
  </section>""",
                    render_ctas_section(cfg["featured_products"]),
                ]
            ),
        },
        "privacy": {
            "title": f"Zero-Upload Privacy Policy — {site['name']}",
            "description": "Strict zero-upload, zero-telemetry privacy policy enforced by CSP default-src 'none' and connect-src 'none' on DevPulse n8n Workflow JSON Auditor Studio.",
            "body": """  <section class="hero">
    <h1>Zero-Upload Privacy Policy</h1>
    <p>Every pasted n8n workflow JSON, credential scan, and Apify PPE cost projection stays 100% inside your browser tab.</p>
  </section>
  <section class="card">
    <h2 class="pane-title">Technical Guarantees</h2>
    <ul>
      <li><strong>Strict Content Security Policy:</strong> <code>default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; manifest-src 'self'; connect-src 'none'; base-uri 'self'; form-action 'self'</code>.</li>
      <li><strong>Zero Outbound Network Calls:</strong> No <code>fetch()</code>, <code>XMLHttpRequest</code>, <code>navigator.sendBeacon()</code>, or WebSocket calls exist anywhere in the codebase.</li>
      <li><strong>Zero Unsafe DOM Injection:</strong> Built with pure <code>document.createElement</code> and <code>textContent</code> bindings with zero <code>innerHTML</code> or <code>eval()</code>.</li>
      <li><strong>Theme-Only Local Storage:</strong> Only your Light/Dark theme preference is saved in <code>localStorage</code>; pasted workflow JSON files are never persisted or transmitted.</li>
      <li><strong>Auditable Open Source:</strong> Inspect the complete source code on <a href="https://github.com/allengoldon/n8n-workflow-json-auditor-studio" target="_blank" rel="noopener noreferrer">GitHub</a>.</li>
    </ul>
  </section>""",
        },
        "contact": {
            "title": f"Contact & Automation Kits — {site['name']}",
            "description": "Report issues on GitHub, license the n8n B2B Compliance Automation Pack ($49/$99) or DevPulse All-Access Bundle ($99/$149), and run flagship Apify MCP Actors.",
            "body": "\n".join(
                [
                    """  <section class="hero">
    <h1>Contact, Support &amp; Production n8n Packs</h1>
    <p>Need ready-to-import hardened n8n B2B compliance workflows, multi-client MCP configurations, or hosted Pay-Per-Event intelligence Actors?</p>
  </section>
  <section class="card">
    <h2 class="pane-title">Direct Channels</h2>
    <ul>
      <li><strong>GitHub Issues &amp; PRs:</strong> <a href="https://github.com/allengoldon/n8n-workflow-json-auditor-studio/issues" target="_blank" rel="noopener noreferrer">allengoldon/n8n-workflow-json-auditor-studio Issues</a></li>
      <li><strong>Gumroad #13 — n8n B2B Compliance Automation Pack ($49/$99):</strong> <a href="https://havsoul.gumroad.com/l/n8n-b2b-compliance-automation-pack" target="_blank" rel="sponsored noopener noreferrer">havsoul.gumroad.com/l/n8n-b2b-compliance-automation-pack</a></li>
      <li><strong>DevPulse All-Access B2B &amp; MCP Bundle ($99/$149):</strong> <a href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="sponsored noopener noreferrer">havsoul.gumroad.com/l/devpulse-all-access-bundle</a></li>
      <li><strong>DevPulse MCP Config Studio:</strong> <a href="https://allengoldon.github.io/mcp-config-studio/" target="_blank" rel="noopener noreferrer">allengoldon.github.io/mcp-config-studio/</a></li>
      <li><strong>Flagship Apify MCP Actors:</strong> <a href="https://apify.com/devpulse_labs/us-startup-funding-radar-mcp" target="_blank" rel="sponsored noopener noreferrer">SEC Funding Radar</a> · <a href="https://apify.com/devpulse_labs/ofac-sanctions-kyb-radar-mcp" target="_blank" rel="sponsored noopener noreferrer">OFAC KYB Radar</a> · <a href="https://apify.com/devpulse_labs/cisa-kev-nvd-radar-mcp" target="_blank" rel="sponsored noopener noreferrer">CISA KEV Radar</a> · <a href="https://apify.com/devpulse_labs/api-changelog-breaking-monitor" target="_blank" rel="sponsored noopener noreferrer">API Changelog Monitor</a></li>
    </ul>
  </section>""",
                    render_ctas_section(cfg["featured_products"]),
                ]
            ),
        },
    }


def build_site(project_root: Path = PROJECT_ROOT) -> dict[str, Any]:
    cfg = json.loads((project_root / "config" / "site_config.json").read_text(encoding="utf-8"))
    site = cfg["site"]
    base_url = site["base_url"].rstrip("/")

    dist = project_root / "dist"
    if dist.exists():
        shutil.rmtree(dist)
    dist.mkdir(parents=True, exist_ok=True)

    (dist / "assets").mkdir(parents=True, exist_ok=True)
    write_text(dist / ".nojekyll", "")
    shutil.copy2(project_root / "src" / "css" / "styles.css", dist / "assets" / "styles.css")
    shutil.copy2(project_root / "src" / "js" / "n8n-engine.js", dist / "assets" / "n8n-engine.js")
    shutil.copy2(project_root / "src" / "js" / "app.js", dist / "assets" / "app.js")
    shutil.copy2(project_root / "src" / "assets" / "icon.svg", dist / "assets" / "icon.svg")

    headers_txt = (
        "/*\n"
        f"  Content-Security-Policy: {site['csp']}\n"
        "  X-Content-Type-Options: nosniff\n"
        "  X-Frame-Options: DENY\n"
        "  Referrer-Policy: no-referrer\n"
        "  Permissions-Policy: camera=(), microphone=(), geolocation=()\n"
    )
    write_text(dist / "_headers", headers_txt)

    manifest_obj = {
        "name": site["name"],
        "short_name": site["short_name"],
        "description": site["tagline"],
        "start_url": "./",
        "display": "standalone",
        "background_color": "#f8fafc",
        "theme_color": "#0f766e",
        "icons": [
            {
                "src": "assets/icon.svg",
                "sizes": "any",
                "type": "image/svg+xml",
                "purpose": "any",
            }
        ],
    }
    write_text(dist / "manifest.webmanifest", json.dumps(manifest_obj, indent=2) + "\n")

    sitemap_urls: list[str] = []

    home_canonical = canonical_for(base_url, [])
    home_ld = [
        {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": site["name"],
            "url": home_canonical,
            "applicationCategory": "DeveloperApplication",
            "operatingSystem": "Any",
            "description": site["tagline"],
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
            "publisher": {"@type": "Organization", "name": site["author"]},
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": "Does pasting an n8n workflow JSON leak API keys or webhook URLs to a remote server?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "No. Strict Content-Security-Policy default-src 'none'; connect-src 'none' ensures every graph lint, hardcoded secret scan, and Apify PPE cost calculation runs 100% locally in browser memory.",
                    },
                },
                {
                    "@type": "Question",
                    "name": "What resilience patterns does the 0–100 n8n scorer check?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "It checks graph integrity (triggers, broken connections, dangling nodes), retryOnFail/maxTries/timeout settings, continueErrorOutput error branches, and hardcoded secrets or IMDS SSRF targets.",
                    },
                },
            ],
        },
    ]
    write_text(
        dist / "index.html",
        render_shell(
            cfg=cfg,
            current_parts=[],
            body_attr="home",
            title=f"{site['name']} — Graph Linter, Secret Scanner & Apify PPE Cost",
            description=site["tagline"],
            canonical_url=home_canonical,
            json_ld_blocks=home_ld,
            body_html=build_home_body(cfg),
        ),
    )
    sitemap_urls.append(home_canonical)

    for tool in cfg["tools"]:
        parts = ["tools", tool["slug"]]
        canon = canonical_for(base_url, parts)
        tool_ld = [
            {
                "@context": "https://schema.org",
                "@type": "SoftwareApplication",
                "name": tool["seo_title"],
                "url": canon,
                "applicationCategory": "DeveloperApplication",
                "operatingSystem": "Any",
                "description": tool["description"],
                "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
            },
            {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": f"Does {tool['nav_label']} upload my exported n8n workflow JSON?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "Never. Browser-enforced connect-src 'none' prevents all outbound network transfers while linting nodes, scanning secrets, and calculating Pay-Per-Event spend locally.",
                        },
                    },
                    {
                        "@type": "Question",
                        "name": "Where can I download pre-hardened B2B compliance n8n workflow templates?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "The n8n B2B Compliance & Intelligence Automation Pack ($49 Solo / $99 Team) ships 6 hardened blueprints (SEC 8-K/13F, OFAC KYB, CISA KEV SLA, Tech Stack, API Changelog, Grants).",
                        },
                    },
                ],
            },
        ]
        write_text(
            dist / "tools" / tool["slug"] / "index.html",
            render_shell(
                cfg=cfg,
                current_parts=parts,
                body_attr=tool["tab_id"],
                title=f"{tool['seo_title']} — {site['short_name']}",
                description=tool["description"],
                canonical_url=canon,
                json_ld_blocks=tool_ld,
                body_html=build_tool_page_body(cfg, tool),
            ),
        )
        sitemap_urls.append(canon)

    info_pages = build_info_pages(cfg)
    for slug, pdata in info_pages.items():
        parts = [slug]
        canon = canonical_for(base_url, parts)
        info_ld = [
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "name": pdata["title"],
                "url": canon,
                "description": pdata["description"],
            }
        ]
        write_text(
            dist / slug / "index.html",
            render_shell(
                cfg=cfg,
                current_parts=parts,
                body_attr="info",
                title=pdata["title"],
                description=pdata["description"],
                canonical_url=canon,
                json_ld_blocks=info_ld,
                body_html=pdata["body"],
            ),
        )
        sitemap_urls.append(canon)

    not_found_body = """  <section class="hero">
    <h1>404 — Page Not Found</h1>
    <p>The requested n8n Workflow JSON Auditor Studio route does not exist. Jump back to one of our zero-upload n8n auditing tools below.</p>
    <div class="btn-group">
      <a class="btn btn-primary" href="./">Return to n8n Auditor Studio</a>
      <a class="btn" href="tools/n8n-graph-linter/">Graph Linter &amp; Resilience</a>
      <a class="btn" href="tools/n8n-secret-scanner/">Secret &amp; SSRF Scanner</a>
      <a class="btn" href="tools/apify-ppe-cost-calculator/">Apify PPE Cost Calculator</a>
    </div>
  </section>"""
    write_text(
        dist / "404.html",
        render_shell(
            cfg=cfg,
            current_parts=[],
            body_attr="404",
            title=f"Page Not Found — {site['name']}",
            description="Page not found on DevPulse n8n Workflow JSON Auditor Studio. Return to our zero-upload n8n graph linter and secret scanner.",
            canonical_url=home_canonical,
            json_ld_blocks=[],
            body_html=not_found_body,
        ),
    )

    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    sitemap_entries = "\n".join(
        f"  <url><loc>{html.escape(u)}</loc><lastmod>{today}</lastmod></url>" for u in sitemap_urls
    )
    write_text(
        dist / "sitemap.xml",
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{sitemap_entries}\n"
        "</urlset>\n",
    )

    robots_content = (
        f"# {site['name']} — AI Search & Crawler Policy\n"
        f"# LLMs index: {base_url}/llms.txt\n\n"
        "User-agent: *\nAllow: /\n\n"
        "User-agent: OAI-SearchBot\nAllow: /\n\n"
        "User-agent: ChatGPT-User\nAllow: /\n\n"
        "User-agent: PerplexityBot\nAllow: /\n\n"
        "User-agent: Claude-SearchBot\nAllow: /\n\n"
        "User-agent: Claude-Web\nAllow: /\n\n"
        "User-agent: Google-Extended\nAllow: /\n\n"
        "User-agent: GPTBot\nAllow: /\n\n"
        "User-agent: ClaudeBot\nAllow: /\n\n"
        f"Sitemap: {base_url}/sitemap.xml\n"
    )
    write_text(dist / "robots.txt", robots_content)

    llms_content = (
        f"# {site['name']}\n\n"
        f"> {site['tagline']}. 100% browser-local execution with strict default-src 'none'; connect-src 'none' CSP.\n\n"
        "## Interactive Zero-Upload n8n Audit Tools\n\n"
        f"- [n8n Workflow JSON Graph Linter & Resilience Scorer]({base_url}/tools/n8n-graph-linter/): Inspect node graphs, catch dangling nodes and broken connections, and score retryOnFail + continueErrorOutput resilience (0-100).\n"
        f"- [n8n Workflow Hardcoded Secret & SSRF Scanner]({base_url}/tools/n8n-secret-scanner/): Detect hardcoded API keys, Bearer headers, unauthenticated webhooks, and IMDS SSRF targets locally.\n"
        f"- [Apify Pay-Per-Event (PPE) Monthly Cost Calculator]({base_url}/tools/apify-ppe-cost-calculator/): Estimate monthly USD costs for DevPulse Apify PPE Actors and LLM steps in n8n workflows.\n\n"
        "## Interactive Sandboxes, Playbooks & White-Label Previews\n\n"
        "- [Live White-Label US Regulatory SEC/Federal Register/OFAC Dossier Preview](https://allengoldon.github.io/previews/us-regulatory-sec-federal-register-dossier.html): Interactive Print-to-PDF compliance brief.\n"
        "- [Live White-Label DevSecOps Compliance Dossier Preview](https://allengoldon.github.io/previews/devsecops-compliance-dossier.html): Interactive Print-to-PDF SOC 2 & KEV report.\n"
        "- [DevSecOps Dockerfile & CISA KEV 4-Tier SLA Sandbox](https://allengoldon.github.io/demos/devsecops-dockerfile-kev-sandbox.html): Zero-upload Dockerfile supply-chain linter with SARIF 2.1.0 export.\n"
        "- [Local CSV & Invoice Auditor Sandbox](https://allengoldon.github.io/demos/local-csv-invoice-auditor-sandbox.html): Zero-upload browser CSV duplicate and formula-injection auditor.\n"
        "- [MCP Server SSRF & DNS Pinning Production Guide](https://allengoldon.github.io/guides/mcp-server-ssrf-dns-pinning-production-guide.html): SSRF defense architecture for AI agents and automation nodes.\n"
        "- [DevPulse Technical Playbooks Directory (8 Guides)](https://allengoldon.github.io/guides/index.html): Complete index of DevSecOps, FinOps, GEO, MCP, and E-Invoice engineering playbooks.\n\n"
        "## Production n8n Packs, MCP Config Studio & 23 Live Apify Actors\n\n"
        "- [n8n B2B Compliance & Intelligence Automation Pack ($49 Solo / $99 Team)](https://havsoul.gumroad.com/l/n8n-b2b-compliance-automation-pack): Hardened n8n blueprints for SEC 8-K/13F, OFAC KYB, CISA KEV SLA, Tech Stack Outbound, API Changelog, and Federal Grants.\n"
        "- [OpsGuard Automation Pack ($29/$49/$79)](https://havsoul.gumroad.com/l/opsguard-automation-pack): 8 production n8n & Make operational guardrail workflows.\n"
        "- [DevPulse All-Access B2B & MCP Bundle ($99 Solo / $149 Agency)](https://havsoul.gumroad.com/l/devpulse-all-access-bundle): Complete source code across flagship B2B kits + Unified Audit Runner + All-23 Apify MCP bridges.\n"
        "- [DevPulse MCP Config Studio](https://allengoldon.github.io/mcp-config-studio/): Free zero-upload MCP Config Generator & JSON Validator for Claude Desktop, Cursor, Windsurf, VS Code, and Cline.\n"
        "- [US Startup Funding (Form D / 8-K) Radar MCP](https://apify.com/devpulse_labs/us-startup-funding-radar-mcp): SEC EDGAR Form D & 8-K radar Apify Actor & MCP server.\n"
        "- [OFAC Sanctions & Trade KYB Radar MCP](https://apify.com/devpulse_labs/ofac-sanctions-kyb-radar-mcp): US Treasury OFAC SDN & Trade.gov CSL KYB screening Apify Actor.\n"
        "- [CISA KEV & NIST NVD CVE Radar MCP](https://apify.com/devpulse_labs/cisa-kev-nvd-radar-mcp): CISA KEV & NIST NVD CVE 2.0 priority advisory Apify Actor.\n"
        "- [API Changelog & Breaking Monitor MCP](https://apify.com/devpulse_labs/api-changelog-breaking-monitor): OpenAPI AST diff & release changelog monitor Apify Actor.\n"
    )
    write_text(dist / "llms.txt", llms_content)

    file_hashes: dict[str, str] = {}
    for file_path in sorted(dist.rglob("*")):
        if file_path.is_file():
            rel = str(file_path.relative_to(dist)).replace("\\", "/")
            file_hashes[rel] = hashlib.sha256(file_path.read_bytes()).hexdigest()

    html_count = len(list(dist.rglob("*.html")))
    build_manifest = {
        "name": site["name"],
        "base_url": base_url,
        "built_at": datetime.now(timezone.utc).isoformat(),
        "page_count": html_count,
        "file_count": len(file_hashes),
        "files": file_hashes,
    }
    write_text(dist / "build-manifest.json", json.dumps(build_manifest, indent=2) + "\n")
    return build_manifest


def sync_dist_to_root(project_root: Path = PROJECT_ROOT) -> list[str]:
    dist = project_root / "dist"
    synced: list[str] = []
    for fname in SYNC_ROOT_FILES:
        src = dist / fname
        if src.is_file():
            shutil.copy2(src, project_root / fname)
            synced.append(fname)
    for dname in SYNC_ROOT_DIRS:
        src_dir = dist / dname
        dst_dir = project_root / dname
        if dst_dir.exists():
            shutil.rmtree(dst_dir)
        if src_dir.is_dir():
            shutil.copytree(src_dir, dst_dir)
            synced.append(dname)
    return synced


def main() -> int:
    info = build_site(PROJECT_ROOT)
    synced = sync_dist_to_root(PROJECT_ROOT)
    print(f"Built {info['page_count']} HTML pages ({info['file_count']} files); synced {len(synced)} entries to root.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
