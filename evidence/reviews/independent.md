# Review log

A read-only Codex review on 20 December 2026 examined the integration in ebf02da. The implementation pass then reconciled each finding. This review was performed by another model invocation, with no human security certification.

| Observation | Correction | Reproduction |
| --- | --- | --- |
| Empty-looking notes could count as evidence after a prefix was added. | Validate visible content before formatting and on load. | Invisible-note assertions in ledger.test.mjs |
| Reviewer names and reasons were normalized differently in the editor and graph. | Normalize compatibility variants, reject invisible reasons and recheck graph verification before logging a positive decision. | Full-width and same-owner cases in ledger.test.mjs and scripts/flow.js |
| Saving after another tab updated the record could lose work. | Compare the prior snapshot before writing, keep the form on conflict, warn before abandoning temporary edits. | Simulated concurrent update and corrupt reload in scripts/flow.js |
| Changes to inferred deliverables could keep a stale link. | Recheck inferred edges, restore the unresolved blocker and require a fresh decision. | Browser test edits the first suggested deliverable before approval. |
| Review omitted the route and prerequisites. | Display all operative terms and log changed edges and external blockers. | Evidence panel and history rendering in app.mjs |

Other corrections included a failed bundler regular expression at first integration, mobile navigation that hid the last destinations horizontally, and stale decisions after reopening completed terms. The release checks exercise both app formats and the revised workflow. Quota pressure, identity spoofing and concurrent writers remain limits. Local storage has no atomic compare-and-swap.
