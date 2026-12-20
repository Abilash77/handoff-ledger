# Rubric to evidence · internal review

The weights come from the entrant's brief. Estimates are subjective readiness checks. They do not predict the result or establish a passing threshold.

| Criterion | Internal assessment | What a judge can inspect | What could improve |
| --- | --- | --- | --- |
| Lifecycle coverage and depth | 27 / 30 | [Stage record](../evidence/README.md), [plan](../docs/product/plan.md), [review](../evidence/reviews/independent.md), [deployment](../docs/architecture/deployment.md) | Confirm the invitation's stage labels. Run another iteration with real pilot feedback. |
| Codex capability use and fit | 22 / 25 | [Task prompts](../evidence/codex-sessions/handoffs.md), isolated test authors, graph oracle, historical replay and [browser results](../evidence/test-results/browser.txt) | Independent human review and field observation would make the evidence stronger. |
| Model and effort discipline | 16 / 20 | [Ledger](../evidence/model-usage/ledger.md) with model settings from high-effort integration to low-effort writing | Root effort stayed high. No comparative cost or latency experiment for Codex models. |
| Working result and engineering craft | 13 / 15 | [Tests](../evidence/test-results/README.md), offline file, automated checks and [security limits](../docs/security/review.md) | Local browser storage and declarations of identity limit multi-user assurance. No screen-reader certification. |
| Problem and originality | 7 / 10 | [Comparison of seven alternatives in the market](../docs/product/discovery.md), current agreement and proof gate, [independent cases](../docs/testing/blind.md) | No observed customer adoption or manual time comparison. Rules matched hybrid F1 on the final set. |

Total internal estimate **85 / 100**. The next test with the largest unresolved product value is a consented, timed handoff comparison with coordinators using their existing process. Verify both correct releases and premature unblocks. Interview questions and disconfirmation criteria are in the discovery document.
