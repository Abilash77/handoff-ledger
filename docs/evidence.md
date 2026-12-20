# Codex Evidence Pack

## Session details
- Tool: Codex desktop workspace session.
- Model: GPT-6, as identified by the session instructions.
- Reasoning effort: not exposed in the available session metadata. Record the actual setting from the Codex interface if available.
- Scope: one project built in this session. No separate agents were used.
- Dates and changes can be checked against the Git history.

## Lifecycle evidence
The organizer's complete stage taxonomy was not available in the supplied brief. The following eight headings map the work performed to a proposed lifecycle. Confirm the exact labels with the workshop materials.

| Stage | Work performed | Evidence |
| --- | --- | --- |
| Understand | Reviewed the challenge criteria and inspected the workspace. Identified handoff ambiguity as the problem. | README.md, decision-record.md |
| Plan | Chose a single-browser scope and defined acceptance and evidence rules. | decision-record.md |
| Design | Separated the rule engine from the interface and chose local storage. | core.mjs, decision-record.md |
| Build | Implemented the dashboard, editor, filters, activity log and export. | app.mjs, index.html, style.css |
| Verify | Ran eight Node tests, a production build and headless Chrome checks. | core.test.mjs, server.test.mjs, scripts/ |
| Review | Checked risk precedence and completion requirements. Browser testing found and fixed mobile page overflow. | core.mjs, style.css, scripts/interaction-check.mjs |
| Release | Added a local server and dependency-free build. | server.mjs, build.mjs |
| Automate | Added a GitHub Actions verification workflow. | .github/workflows/verify.yml |

## Capability fit
Codex inspected files, edited code and documentation, ran commands and checked the build. The rule engine was tested with the built-in Node test runner. No model calls are required by the application.

## Model and effort discipline
The session used the available Codex model for implementation and verification. Per-stage effort settings were not independently recorded. Avoid claiming model switches or effort levels without session evidence.

## Verification record
On 20 December 2026, eight Node tests passed and the build completed. Headless Chrome rendered the dashboard and verified filtering, creation, activity, persistence and page width at mobile and desktop sizes. The interaction check exposed a mobile overflow issue, which was fixed and retested.

Run `node --test` and `node build.mjs` from the repository root to reproduce the build checks. For browser checks, set BROWSER_PATH to a Chromium executable and run `node scripts/browser-check.mjs` and `node scripts/interaction-check.mjs`. These checks require local loopback access. Public deployment has not been verified.
