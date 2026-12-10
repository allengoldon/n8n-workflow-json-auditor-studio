# DevPulse n8n Workflow JSON Auditor Studio

**Zero-Upload n8n Graph Linter, Hardcoded Secret Scanner, Resilience Scorer (0–100) & Apify Pay-Per-Event Monthly Cost Calculator**

Live Site: [https://allengoldon.github.io/n8n-workflow-json-auditor-studio/](https://allengoldon.github.io/n8n-workflow-json-auditor-studio/)

## Features

- **100% Client-Side & Zero-Upload (`connect-src 'none'`):** Strict CSP (`default-src 'none'; connect-src 'none'`), zero external CDNs, zero analytics trackers, zero `innerHTML`/`eval()`.
- **Node-Graph Inspection & Linter:** Detects broken connection references, dangling/unreachable operational nodes, duplicate node names, missing triggers, and unguarded loops across `main` and `ai_*` branches.
- **Hardcoded Secret & SSRF Scanner:** Flags OpenAI/GitHub/AWS/Apify/Slack/Stripe key patterns, static `Authorization: Bearer` headers, unauthenticated webhooks, plaintext `http://` URLs, and cloud IMDS SSRF targets (`169.254.169.254`).
- **Retry & `continueErrorOutput` Resilience Scorer (0–100):** Scores external HTTP/MCP/AI-agent nodes (`retryOnFail`, `maxTries`, `waitBetweenTries`, `timeout`, `onError: "continueErrorOutput"`, and `settings.errorWorkflow`) and generates copy-ready hardened JSON patches & Markdown audit reports.
- **Apify Pay-Per-Event (PPE) Monthly Cost Calculator:** Models per-run and monthly USD spend for DevPulse Apify Actors + LLM agent steps with workflow auto-sync and CSV budget export.
- **6 Interactive Preloaded Starter Blueprints:** Tech Stack Outbound, SEC 8-K/13F Alert, OFAC KYB Screening, CISA KEV SLA, API Changelog, and Federal Grants.

## Local Build & Automated Verification

```bash
python3 -B scripts/build_site.py
python3 -B -m unittest discover -s tests -v
```
