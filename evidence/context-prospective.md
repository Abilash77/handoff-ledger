# Context extraction experiment and release decision

The candidate stays on the [experimental branch](https://github.com/Abilash77/handoff-ledger/tree/codex/context-evidence). Keep v3.1 as the submitted runtime. Its tag and Pages build remain unchanged.

## Root cause and changes

The original judge check scored v3.1 at 30.77% literal F1. Ignoring common determiners in the same scorer raised it to 69.23%, while contradiction recall stayed zero. Equivalent titles explained part of the detection loss. Case review also showed real failures. Single-line frames missed attributed and indirect commitments. The merger compared titles too narrowly to connect a quoted owner and deadline update to one task. Some explicit revisions and genuine conflicting claims looked the same to that merger.

The candidate records competing owners and dates per task. It uses normalized task phrases and unambiguous references, preserves separate actions on the same artifact, distinguishes corrections from disagreements and clears disputed fields. Explicit scoped dispute phrases can send a candidate to review even if a competing value was omitted. Imports still require human review. The runtime uses offline rules with no new dependencies. These changes did not establish reliable detection on unfamiliar conversations.

## All independently authored runs

Each author saw only the fixture contract and repository instructions. Fixtures were committed and hashed before scoring. Parser revisions were sealed before each run. Rows inspected after the first two runs became development data and informed the next revision. The prospective set received no post-score changes. The same determiner-normalized one-to-one topic scorer was applied to both versions. The literal reports are retained as well.

| First scored result on each set | Frozen fixture / sealed parser | v3.1 F1 | Candidate F1 | Candidate conflict precision / recall |
| --- | --- | ---: | ---: | ---: |
| [First blind, 36 threads](context-blind.json) | `81544b0` / `40a48ec` | 61.54% | 69.70% | No predictions / 0 of 8 |
| [Confirmation, 40 threads](context-confirmation.json) | `e0f2757` / `b592da5` | 68.97% | 70.00% | No predictions / 0 of 10 |
| [Prospective, 36 threads](context-prospective.json) | `3d323fe` / `5f39d3f` | 62.69% | 70.77% | 66.67% / 28.57% |

The prospective set contains 33 active commitments and seven contradiction threads. Both rule-only and original hybrid baselines were also measured, at 62.07% and 60.00% F1 respectively. The candidate made 23 correct matches with nine extras and ten misses, compared with 21 matches, 13 extras and 12 misses in v3.1. Owner accuracy rose from 51.52% to 60.61%. Deadline accuracy rose from 54.55% to 57.58%. False-positive negative threads remained 2 of 7. Recorded p95 local processing was 0.85 ms versus 0.42 ms per thread. These short synthetic runs do not measure user time savings.

The headline contradiction metric counts any prediction in the same thread. The [task-aligned check](../eval/v3.mjs) is stricter. The candidate reported three conflicts, two in contradiction threads, with only **one matching the disputed task**. Task-aligned precision was **33.33%** and recall **14.29%**. A coordination question was wrongly flagged in one conflict thread. Another prediction treated a settled date revision as a disagreement. This is why the 8.08-point prospective F1 gain does not justify replacing the stable release.

## Verification and model use

The experimental candidate passed [48 Node tests](context-candidate-tests.tap), the 224-case regression gates, six exact v3.1 scenarios, type checking, and both [Chrome journeys](context-candidate-browser.txt). The tests covered offline render, dependency gating, backup recovery and escaped imported text. These verify existing behavior and specific edge cases. Independent extraction coverage remains below the release target.

GPT-6.2 Sol Medium authored the first and prospective datasets. GPT-6.3 Astra Medium authored the confirmation dataset. Agent access was scoped to instructions and fixture definitions. Root Codex implemented, scored and validated the changes. This was an isolation workflow, with no new paired model-performance claim. The prior controlled model trials remain available in the main ledger.

From this branch, run `node eval/v3.mjs --prospective` to replay the sealed parser and v3.1 on the same fixtures. The scorer loads v3.1 from its stable Git tag. Use `--literal` for the original matching rule. The `alignedConflicts` output counts task-matched flags instead of thread-only flags. The first-pass JSON files are preserved.
