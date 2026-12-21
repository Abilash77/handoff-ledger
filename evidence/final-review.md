# Final evidence review · v3.1.0

Product code remains at `0071ddc`. Evidence additions sit above the release tag.

## Frozen holdout

[18 new synthetic threads](../eval/final-holdout.mjs) with 15 labeled commitments and two contradiction threads were frozen at `6e7d202` before scoring. The evaluator knew the product behavior. These are fresh cases for the unchanged extractor, with no label or implementation changes after scoring. The sample is small and manually authored. [Raw cases and metrics](final-holdout.json)

| Metric | Rules | Original hybrid | v3.1 |
| --- | ---: | ---: | ---: |
| Precision | 66.67% | 63.16% | 93.75% |
| Recall | 80.00% | 80.00% | 100% |
| F1 | 72.73% | 70.59% | 96.77% |
| Owner exact | 73.33% | 73.33% | 100% |
| Deadline exact | 53.33% | 53.33% | 93.33% |
| Contradiction precision / recall | — / 0% | — / 0% | 66.67% / 100% |
| p95 local time per thread | 0.083 ms | 0.089 ms | 0.390 ms |

Reproduce with `node eval/v3.mjs --final`. One explicit correction cleared a valid deadline and triggered a false contradiction. One coordination request returned an extra candidate. This does not supersede the harder [224-thread development result](v3.md).

## Eight-stage trace

| Stage (provisional label) | Inspectable work and outcome |
| --- | --- |
| Understand | `dd32206` compared six concepts. [Discovery](../docs/product/discovery.md) records the originality hypothesis and interview plan. |
| Plan | `0b09a28` defined acceptance and trust boundaries. [Release decisions](../docs/decisions/release.md) explain offline operation. |
| Build | `ebf02da` integrated the review flow. `53ad83e` added five read-only scenarios and recovery. |
| Test | `4f497c6` exercised the complete browser journey. `3836127` preserved early transfer failure. `6e7d202` froze the new holdout. |
| Review | `72496ea` corrected invisible proof and stale links. `0071ddc` reduced false contradictions and preserved contested fields for review. |
| Document | `8f4c530` supplied paired pilot material. [Model ledger](model-usage/ledger.md) attributes actual settings and capabilities. |
| Ship | [Tagged v3.1.0 release](https://github.com/Abilash77/handoff-ledger/releases/tag/v3.1.0) and [live Pages](https://abilash77.github.io/handoff-ledger/?v=3.1.0) share the tested HTML. |
| Automate | [Final CI](https://github.com/Abilash77/handoff-ledger/actions/runs/50749023232) ran historical replay, evaluation, tests, browser checks and packaging. |

The entrant supplied objectives and release authorization. Codex performed analysis, implementation, review and verification as documented in the [model ledger](model-usage/ledger.md). Rechecking the [organizer page](https://www.geeksforgeeks.org/build-with-codex) and [form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform) left exact stage labels, signed-in prompts and the personal deadline unverified.

## Controlled trial instructions

Create four fresh Codex chats from a clean checkout of v3.1.0. Select GPT-6.2 Sol in each. For each task run one chat at medium and one at high. Give each chat exactly the task text below plus the shared instruction. Use separate worktrees or ask for a patch in chat. Run each arm once and retain the entire first answer before providing feedback.

Shared instruction: “Use the named files from tag v3.1.0. Return a minimal patch plus one regression test. Keep the app offline and preserve existing behavior. Do not publish. Report elapsed turn time and token counts only if exposed.”

- Extraction trial: “In context.mjs, handle explicit corrections such as ‘Changed plan: I will export the receipts Friday’ after the same owner promised Tuesday. Preserve unresolved disagreements between different speakers and preserve the exact source quote.”
- State trial: “In integrity.mjs, validate the simulator delay only for the deadline scenario. Keep what-if analysis immutable, preserve all transitively impacted commitments, and reject invalid dates for a deadline slip.”

Score first attempts against original unit tests and three additional checks per task. Extraction checks named correction, contested ownership and quote fidelity. State checks ignored delay for owner loss, invalid slip date message and no mutation of input. Record task, model, effort, initial checks passed, final checks passed, edits after feedback, actual turn wall time and tokens if shown. Use identical checks for both arms. The existing [low/medium trial](v3.md) covered a small predicate. No new paired model results are claimed. This turn used GPT-6.2 Sol. Its exact effort was unavailable here.

## Originality and pilot

Use one demonstration chain. Change the date of a reviewed prerequisite and show its acceptance and proof reset. Preview the same disruption without writing to the workspace. Compare the dependent's blocked status after a claim and after valid review. The distinctive evidence is how these safeguards work together across a chain of commitments. [Competitive discovery](../docs/product/discovery.md) · [Integrity tests](../integrity.test.mjs)

Use the existing [paired pilot](../docs/pilot/README.md) and [CSV](../docs/pilot/results.csv). Enter two rows per participant code, one per workflow. Include timeouts and assistance. Share de-identified results only. Participant data is pending.

## Backup recovery checked in Chrome

At both 390 px and 1366 px the browser journey reached the damaged-storage state, rejected a bad checksum, preserved the stored value until explicit confirmation, moved focus into the restore dialog and restored a valid snapshot. It checked the resulting storage and recovery notice. [Browser output](backup-browser.txt) · [Assertions](../scripts/flow.js). This verifies the recovery path on the v3.1 application. Full keyboard-only and assistive-technology checks remain open.

## Isolated graph trial and native keyboard check

Two fresh Codex agents received the identical prompt below. Neither saw the harness or the other answer. Both used GPT-6.2 Sol, one at low effort and one at high.

> Controlled trial, no tools, no discussion. Return only a standalone JavaScript function scope(items, root, proposed) that takes records {id,deps:string[]} and returns sorted downstream IDs of root after replacing root's deps with proposed, or throws on any cycle or missing dependency anywhere. Exclude root, do not mutate inputs. Duplicate IDs must throw. Put function in final.

The [replay](../scripts/graph-trial.mjs) normalizes answer formatting and uses a separate recursive oracle. Each arm passed 12,293 cases on its first attempt with zero logic corrections. These include every directed three-vertex graph with all root dependency replacements, plus duplicate IDs and dangling references. Timings were 576.7 ms for low and 518.1 ms for high for one harness run each. This includes assertions and serialization. It does not measure generation speed. Turn time and token usage were unavailable. [Raw replay results](graph-trial.txt)

The lower effort sufficed for this bounded graph task. Both approaches use topological ordering followed by reachability. A second independent task and repeated samples would be needed for a broader model claim.

[Native Chrome keyboard check](../scripts/keyboard.py) on the offline v3.1 HTML exercised Tab and Enter through Evidence and Backups, verified visible focus, and checked that Escape closed the restore dialog and returned focus. The test assigned a synthetic backup programmatically. The first harness attempt did not activate Enter and was corrected to issue a native keydown with carriage-return text. [Result](keyboard.txt). A full keyboard-only upload and screen-reader assessment remain open.

Internal assessment **83/100**. Lifecycle 24, Codex 22, model 15, craft 14, originality 8. The additional point reflects a first-attempt controlled engineering trial. The pilot and official eligibility and rules are still pending.

## Independent judge checks

The [follow-up context experiment](https://github.com/Abilash77/handoff-ledger/blob/bdf54e2928435626eff5f1b05ff26cf5faec9184/evidence/context-prospective.md) traced the first judge result to literal title matching and missed context. It tested three separately frozen sets and retained the two early failures. The last candidate reached 70.77% F1 on the fresh prospective set but only 14.29% task-aligned contradiction recall. The candidate was withheld from the runnable release. This follow-up covers the build, test, review, documentation and release-decision stages without changing production.

Evidence checkpoint after v3.1.0. The released application and Pages artifact are unchanged.

### Extraction

A separate Codex agent using GPT-6.2 Sol Medium authored 28 synthetic conversations before seeing the extractor or prior score reports. Fixtures and annotations were frozen at `62ee7b1` before the first scoring run. They contain 25 active commitments, three contradiction threads and five threads with no active commitments. Reproduce with `node eval/v3.mjs --judge`. [Frozen cases](../eval/judge-holdout.mjs) · [Raw and per-case results](judge-holdout.json)

| Metric | Rules only | Original hybrid | v3.1 |
| --- | ---: | ---: | ---: |
| F1, original literal matcher | 29.79% | 29.17% | 30.77% |
| F1, determiner sensitivity pass | 68.09% | 66.67% | 69.23% |
| Precision / recall, literal | 31.82% / 28% | 30.43% / 28% | 29.63% / 32% |
| Exact owner / deadline, literal | 28% / 24% | 28% / 24% | 28% / 24% |
| Negative threads with an extra proposal | 2 / 5 | 2 / 5 | 2 / 5 |
| Contradictions detected | 0 / 3 | 0 / 3 | 0 / 3 |
| p95 per thread, local Node run | 0.0929 ms | 0.0905 ms | 0.3170 ms |

The original matcher counts a title containing “check the payout totals” as a miss when the label says “check payout totals”. The post-hoc sensitivity pass ignores five determiners for all arms and keeps every other rule fixed. It leaves the frozen cases and original report intact. Reproduce with `node eval/v3.mjs --judge --ignore-determiners`. The remaining errors include indirect requests with no suggestion, rejected assignments that remain proposed, and corrected dates that are lost. All three contradictions were missed. The earlier 18-thread holdout and 224-thread development set are separate results and were retained. Review source notes and resolve omissions and disputed terms manually.

### Model and effort

Three isolated Codex runs received the same instruction. They received neither the test harness nor the other responses. The first answers were formatting-normalized for replay. The task is a preflight design exercise and its code does not ship in the app.

> Controlled engineering trial. No tools, no discussion. Return only JavaScript function prepareRestore(snapshot, json) implementing safe restore preflight for a browser ledger. snapshot is {raw:string|null,currentMode:'demo'|'personal'}. json is untrusted text. Parse JSON, demand exactly keys schema,mode,items, schema numeric 1, mode matches currentMode, items an array at most 250, each entry exactly keys id and deps where id is a string 1..64 characters matching [A-Za-z0-9_-] and deps is array of unique existing IDs with no self-links or cycles. Reject duplicate IDs. On any invalid input throw Error. On success output {expectedRaw:snapshot.raw, encoded:JSON.stringify(parsed)}, with no writes, mutations or external dependencies. Preserve the original ordering of valid arrays. Return the function in your final response.

| Model and effort | First-answer correctness | Corrections | Run median / p95 |
| --- | ---: | ---: | ---: |
| GPT-6.2 Sol Medium | 544 / 544 | 0 | 0.0264 / 0.0355 ms |
| GPT-6.2 Sol High | 544 / 544 | 0 | 0.0245 / 0.0329 ms |
| GPT-6.3 Astra Medium | 544 / 544 | 0 | 0.0254 / 0.0298 ms |

The fixtures include all 512 directed three-node graphs, a 250-node boundary and malformed input. A graph-peeling oracle checks cycle handling independently of the candidates' DFS solutions. Timings summarize 20 batch means for accepted inputs, excluding four warm-up rounds, with model order rotated. They measure function execution and do not establish a generation speed or cost advantage. Generation latency and tokens were unavailable. Sol Medium sufficed here. The earlier low/high graph comparison remains separate evidence. [Harness](../scripts/restore-trial.mjs) · [Captured results](restore-trial.txt)

### Keyboard, review and restore

Chrome DevTools sent native Tab, Enter, Space and Escape to a disposable profile at 390 and 1366 px. The offline release passed source evidence entry, separate reviewer approval, restore cancel and confirm, and focus return. The accessibility tree exposed names and roles for eight checked controls and the confirmation dialog. Cancel preserved approval. The successful checksum-verified restore reset all prior approvals. The synthetic file was attached programmatically, and no screen-reader speech or native file picker was assessed. [Test script](../scripts/keyboard.py) · [Captured checks](keyboard-ax.txt)

### Lifecycle and differentiation

Understand and Test used a blind synthetic author to prevent iteration on the final fixture. Plan and Review used executable acceptance rules and two fixed model comparisons to assess cost-of-effort fit and surface actual extraction limits. Document corrected v3.1 claims to describe the deterministic extractor and included both holdout failures and the new reproduction commands. Ship keeps the unchanged [v3.1.0 release](https://github.com/Abilash77/handoff-ledger/releases/tag/v3.1.0) and the [Pages demo](https://abilash77.github.io/handoff-ledger/?v=3.1.0). Automate adds read-only holdout replay and model-trial assertions to CI. The underlying implementation and the eight-stage trace remain inspectable above.

For a judge walkthrough, compare three decisions on the same chain. Enter a claim and observe the prerequisite remains blocked. Record a separate evidence review and observe the release. Simulate proof loss to see the downstream impact without writing to the workspace. The distinctive value is protection against stale acceptance and premature release at the same time. The paired pilot remains the next test of real-world utility. [Demo](../submission/demo-script.md) · [Pilot](../docs/pilot/README.md)

The updated internal assessment is **85/100**. [Rubric and remaining deductions](../submission/rubric.md)
