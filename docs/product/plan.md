# Release plan · one coordinator, one release decision

A launch lead gets a transcript. They need to know whether Ravi can publish yet, who agreed to supply the price sheet and whether anyone checked it. [Discovery](discovery.md) compares alternatives. No human adoption has been measured.

| Priority | Story and acceptance test | Risk and mitigation |
| --- | --- | --- |
| P0 | Paste or choose bounded UTF-8 text, Markdown or logs. Preview source lines, confidence, owner, deliverable, due date and dependencies before saving. Reject, correct or accept suggestions. | Tentative agreement can be mistaken for a promise. Require manual inclusion and separate owner confirmation. |
| P0 | Record a claim, then a distinct named reviewer and reason. A note alone cannot unblock a dependency. Editing approved terms must clear sign-off. | Claims are self-reported. Show exact basis of decisions. Reject invalid URLs and cycles. |
| P0 | Visualize the affected chain and explain stale, missing, blocked or conflicting work. Generate follow-ups with no automatic transmission. | A clock or extractor error can mislead. Use a meeting date, visible source and local calendar rules. |
| P1 | Preserve a personal workspace across reloads. Keep an isolated example. Export a snapshot and replay changes. | Storage quotas and overwrites. Keep legacy storage intact, warn on write failure and avoid competing tab overwrites. |
| P1 | Run the full example without setup. Check extraction against a simple baseline, replay the old regression, automate type and browser checks. | Benchmarks can overfit. Retain examples and report errors. |
| Later | Authenticated reviewer accounts, evidence hosting, shared sync, PDF parsing and external integrations. | These expand the trust boundary and cost. Pilot the offline workflow first. |

Sequence the work around safety. Recover and validate the product, specify contracts, build isolated analysis modules, integrate the review journey, run negative tests, audit accessibility and privacy, then package only the tested artifacts. A release needs a clean CI run and an anonymous download check. See [organizer evidence](../lifecycle/requirements.md).
