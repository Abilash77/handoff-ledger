# Codex Evidence Pack · Handoff Ledger 3

[Final evidence review, holdout results and model trial instructions](final-review.md)

[Context extraction experiment](https://github.com/Abilash77/handoff-ledger/blob/bdf54e2928435626eff5f1b05ff26cf5faec9184/evidence/context-prospective.md) compares the released parser with a candidate on three independently authored sets. The candidate missed the release target. The submitted app remains v3.1.

[Latest judge checks](final-review.md#independent-judge-checks) compare three restore preflight configurations, record a harder independent extractor benchmark and verify the keyboard review and restore path. The v3.1 code is unchanged.

Start with [the v3 iteration](v3.md), [conversation benchmark](v3bench.md), [pilot protocol](../docs/pilot/README.md) and [current rubric](../submission/rubric.md). The material below preserves the v2 record.

**Can Ravi safely publish the launch page?** A local classifier proposes promises, a person reviews each suggestion, and the dependency graph keeps the launch blocked until the required proof is accepted. Changing the agreement reopens work.

[Download the runnable app](https://github.com/Abilash77/handoff-ledger/releases/download/v2.0.0/Handoff-Ledger.html) · [Rubric matrix](../submission/rubric.md) · [Model decisions](model-usage/ledger.md) · [Automated checks](https://github.com/Abilash77/handoff-ledger/actions/workflows/verify.yml) · [Commit history](https://github.com/Abilash77/handoff-ledger/commits/main/)

## A one-minute review

Follow the [demo](../submission/demo-script.md), inspect the [graph screenshot](graph-1366.png), then compare [the first transfer failure](benchmarks/transfer-before.json) with [the final independent check](../docs/testing/blind.md). The model-assisted detector and rules baseline tied at 96.15% F1 on the final 40 synthetic lines. The evidence demonstrates a workflow and its limits. It does not measure field impact.

## Lifecycle matrix

The [requirements review](../docs/lifecycle/requirements.md) explains the provisional stage names and what the organizer page confirms. [User instructions](codex-sessions/mission.md) and [selected task prompts](codex-sessions/handoffs.md) record the work requested. The last column references the [model ledger](model-usage/ledger.md).

| Stage | Objective, input and Codex action | Validation and correction | Evidence and tasks |
| --- | --- | --- | --- |
| Understand | Recover the working v1 app from a mixed workspace. Use repository inspection and web research to distinguish extraction from evidence-based release. | Remote HEAD and 11 baseline tests confirmed recovery. Seven products challenged the extraction-only idea. Interviews remain pending. | 2d865e6, dd32206 · [Discovery](../docs/product/discovery.md) · C D E |
| Plan | Convert broad requirements into prioritized stories, an acceptance rule and a local schema. | Reject remote dependencies for a single-file demo. Define where user approval is mandatory. Identity remains self-reported. | 0b09a28 · [Plan](../docs/product/plan.md), [architecture](../docs/architecture/design.md) · C |
| Build | Implement a local text classifier, typed state transitions, dependency analysis and eight browser views. | The initial bundler failed when quoting module imports. Corrected it and smoke-tested hosted and offline paths. | bcb4a45, 6f5750e, a15a760, ebf02da · [Build](../build.mjs) · F G M |
| Test | Generate independent examples, compare model and rule output, exercise the browser and graph oracle. | A 40% transfer F1 result forced parser revisions. A frozen set exposed two remaining false suggestions and one field error. | 4f497c6, 3836127, 16ccfe3, 4eb7cc2 · [Scores](benchmarks/README.md), [35 tests](test-results/node.tap) · F I K L |
| Review | Challenge assumptions about writing data, reviewing proof and releasing dependents. | Five review findings led to visible-text checks, stale-link warnings, write-conflict protection and decision checks. Replayed in both viewport sizes. | 72496ea, e6bd6d0 · [Findings](reviews/independent.md) · J M |
| Document | Produce an operator walkthrough, disclosures, screenshots and a pitch from the tested flow. | Compared labels against the implementation and separated synthetic outcomes from unmeasured benefits. | 0aeeeeb · [README](../README.md), [pitch](../submission/pitch.md), [mobile](inbox-390.png) · H M |
| Ship | Build one browser file and package source evidence and runtime separately. | Read-only server health check and offline smoke pass. The packaging script validates both ZIPs and emits checksums. | c863c66 · [Deployment](../docs/architecture/deployment.md), [release](https://github.com/Abilash77/handoff-ledger/releases/tag/v2.0.0) · M |
| Automate | Run repeatable checks on push and calculate alerts locally while open. | Regression replay expects the old defect and verifies the correction. Browser checks ensure missing evidence cannot release Ravi. No auto-send. | 55331c8, c5fc6dc, b277383 · [Workflow](../.github/workflows/verify.yml), [test log](test-results/README.md) · G I M |

## Contribution and capability fit

The entrant supplied the competition brief, delegated product choice and authorized release publication. Codex performed the implementation and research using separate task configurations. No human interviews, external reviewers or other human developers are claimed. The scripted browser pass uses headless Chrome and axe-core. Automated checks and the runtime scorer do not call a hosted model.

File inspection preserved the ten-commit base. Parallel Codex roles isolated research, classifier development, graph analysis and blind examples. Git made the earlier failure reproducible. The independent oracle compared 4,096 states. Browser automation checked both widths and exercised the complete approved handoff. The model ledger links these observable outcomes to actual configurations. No token or labor savings were estimated.

The [original evidence](../docs/evidence.md) describes v1.1.0. This edition starts with a [verified recovery](../STATUS.md). The project owner supplied the challenge brief, set priorities and authorized v1.1.0 publication. Codex authored the implementation and automated checks.

## Milestone assessments

These are internal estimates against the supplied rubric, never official results. Columns follow lifecycle /30, capability /25, model discipline /20, engineering /15 and originality /10.

- Recovery · 17 / 15 / 8 / 10 / 4 = 54. [Historical replay](../docs/replay.txt) and v1.1.0 CI establish a working base. The original model settings were both high. No transcript evaluation or downstream verification. Prioritize supervised extraction, a real review gate and a new benchmark.
- Discovery and plan · 21 / 16 / 11 / 10 / 6 = 64. [Comparison](../docs/product/discovery.md) and [plan](../docs/product/plan.md) explain the product choice. Human validation is absent. Implement the proposed gates.
- Integration · 24 / 20 / 14 / 12 / 7 = 77. Browser and graph checks worked. The independent transfer test exposed a 40% F1 result. Five review findings required correction. Preserve the failures before expanding the parser.
- Review and release candidate · 27 / 22 / 16 / 13 / 7 = 85. See the [rubric matrix](../submission/rubric.md). Address evidence gaps with real pilots, organizer confirmation and identity controls before claiming broader readiness.
