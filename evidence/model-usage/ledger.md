# Model and effort decision ledger

The original session's [four context records](../../docs/session-settings.json) correspond to v1. The v2 root context started on 20 December 2026 at 12:32:08 UTC with `gpt-6.3-astra`, high, as recorded by Codex. The desktop host controlled the root configuration. The available model selector applied to delegated runs. Its list included GPT-6.3 Astra, GPT-6.2 Astra and Sol, GPT-6.1 Terra and Sol, GPT-6 Astra, Sol and Luna, and GPT-5.6 Luna. The ledger below uses the actual requested model identifiers and efforts for those runs. No independent billing or token telemetry was available.

| ID and stage | Model · effort | Task and selection rationale | Evidence of outcome and escalation |
| --- | --- | --- | --- |
| A · original build | gpt-6-luna · high | Inherited early implementation and diagnosis | [Five initial commits and dated evidence](../../docs/evidence.md). High was also active for simple edits. |
| B · original review | gpt-6.3-astra · high | Inherited historical review and release | [v1 replay](../../docs/replay.txt). No manual effort change claimed. |
| C · Understand, Plan | gpt-6.3-astra · high | Root recovery, contract design, scope and risk decisions | 2d865e6 and 0b09a28. Verified old release and 11 tests before changing code. |
| D · Understand | gpt-6.2-sol · medium | Parallel bounded competitor comparison and interview design | dd32206. Seven products and six concept forecasts. No escalation. |
| E · Understand | gpt-6.3-astra · medium | Reconcile conflicting public eligibility and stage descriptions | [Requirements](../../docs/lifecycle/requirements.md). Organizer page found. Form details remain unverified. |
| F · Build, Test | gpt-6.3-astra · high | Design extraction, safeguards and reproducible ablation | 6f5750e. Reopened the same task after a 40% transfer F1 result. 4eb7cc2 expanded language handling. No increase in effort setting. |
| G · Build, Test | gpt-6.3-astra · high | Analyze transitive blockers and compare against a separate release oracle | a15a760. 4,096 graph states matched. |
| H · Document | gpt-6.2-sol · low | Isolated contribution guide, environment example and presentation drafts | [Pitch](../../submission/pitch.md) and [script](../../submission/demo-script.md). Root reconciled terminology and commands against the actual UI. |
| I · Test | gpt-6.2-astra · medium | Write a scoped browser harness using the existing Chrome pattern | 4f497c6. Missing Inbox initially detected before integration. Expanded and passed on two widths. |
| J · Review | gpt-6.3-astra · high | Independent read-only review of evidence integrity, races and cross-module decisions | [Five findings](../reviews/independent.md). Corrected and regression tested in 72496ea. |
| K · Test | gpt-6.2-sol · medium | Independently author varied English examples with no access to classifier internals | 3836127. 36 examples exposed weak transfer. Reassigned model work to F. |
| L · Test | gpt-6.2-astra · medium | Create a separate frozen release-team check without inspecting the code or prior datasets | 16ccfe3. 40 rows. [Final check](../../docs/testing/blind.md) retained the errors. |
| M · Build through Automate | gpt-6.3-astra · high | Root integration, defensive corrections, end-to-end testing, packaging and evidence reconciliation | [Verification record](../test-results/README.md). Formatter, tests, release checks and monitoring use deterministic tools. |

All delegated runs were Codex model calls within one entrant's workspace. They did not add human collaborators. The capacity to set lower effort on separate tasks differs from switching the parent model. The project has no inference charges at runtime. There is no controlled evidence of money or time saved.

V3.1 integration ran under gpt-6.2-sol. No new controlled paired runs were measured. The prior low/medium predicate trial is narrow evidence. A representative next comparison should start two fresh isolated Codex sessions with GPT-6.2 Sol medium and GPT-6.3 Astra high, use the same frozen context repair prompt and starting revision, and compare unseen assertions, correction count and elapsed time. Token and cost figures require recorded telemetry.

[Final evidence review](../final-review.md) records the exact procedure for representative paired trials. The results remain pending.

The subsequent [graph trial and keyboard check](../final-review.md#isolated-graph-trial-and-native-keyboard-check) used two isolated GPT-6.2 Sol agents at low and high effort. Both passed all 12,293 checks without logic corrections. This supports using low effort for that bounded task.

The [restore preflight comparison](../final-review.md#model-and-effort) added one fixed-model effort comparison and one fixed-effort model comparison. GPT-6.2 Sol Medium, GPT-6.2 Sol High and GPT-6.3 Astra Medium each passed 544 fixtures on the first answer. Generation telemetry was unavailable. The independently authored judge holdout used GPT-6.2 Sol Medium and was frozen before scoring.
