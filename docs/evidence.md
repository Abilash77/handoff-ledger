# Archive · Handoff Ledger v1.1.0

The model settings, agent use and results below apply to v1.1.0 only. See the [current Codex Evidence Pack](../evidence/README.md) for v2.

[Repository](https://github.com/Abilash77/handoff-ledger) · [Runnable release](https://github.com/Abilash77/handoff-ledger/releases/tag/v1.1.0) · [Passed GitHub run](https://github.com/Abilash77/handoff-ledger/actions/runs/50625024856) · [Project instructions](../AGENTS.md)

**The question behind this release**

If someone accepts a Friday deadline and another person changes it to Wednesday, what should the ledger show?

The first build kept the original acceptance. The released version shows the new date, asks for confirmation again and records both dates in the history. [Replay output](replay.txt) demonstrates the difference with the same test on two Git snapshots.

## Eight lifecycle stages

The stage names below organize the work for review. They follow the sequence in a [public participant account](https://in.linkedin.com/in/krishna-murari-1093471b4). The submission form required sign-in, so its precise wording could not be checked.

| Stage | What Codex did and why | Inspect the result | Session |
| --- | --- | --- | --- |
| 1 · Understand | Inspected the workspace and isolated a solo project. Defined how assigning someone differs from receiving their agreement. The later review identified the changed-deadline case. | [Problem and limits](decision-record.md), [scenario](acceptance-plan.md) | A, B |
| 2 · Plan | Separated business rules from UI behavior. Before revising the editor, wrote six release criteria covering revocation, privacy, history, recovery and distribution. | [ccbf5ff](https://github.com/Abilash77/handoff-ledger/commit/ccbf5ff) · [Acceptance plan](acceptance-plan.md) | A, B |
| 3 · Build | Implemented a browser ledger with a completion gate. Added revised acceptance, a draft generator and a warning for unreadable browser storage. | [5842f0e](https://github.com/Abilash77/handoff-ledger/commit/5842f0e) · [683bb93](https://github.com/Abilash77/handoff-ledger/commit/683bb93) · [49f18f9](https://github.com/Abilash77/handoff-ledger/commit/49f18f9) | A, B |
| 4 · Test | Used Node for dates, priority, input validation and HTTP routes. Used Chrome for actual editor, storage and layout behavior. | [Rule tests](../core.test.mjs), [server tests](../server.test.mjs), [browser scenario](../scripts/interaction-check.mjs) | A, B |
| 5 · Review | Traced a mobile overflow to the table container. Later found that changed terms reused prior acceptance and that damaged browser data could be overwritten. Tested both corrections. | [6a3e90d](https://github.com/Abilash77/handoff-ledger/commit/6a3e90d) · [Historical replay](../scripts/replay.mjs) · [Output](replay.txt) | A, B |
| 6 · Document | Recorded constraints and run commands in AGENTS.md. Added a reviewer walkthrough and captured the app at desktop and mobile widths using synthetic data. | [Walkthrough](../README.md), [desktop](overview.png), [mobile](mobile.png) | A, B |
| 7 · Ship | Built and launched a standalone browser file alongside the Node server. The file can be opened without installing packages. | [00d36a5](https://github.com/Abilash77/handoff-ledger/commit/00d36a5) · [Build script](../build.mjs) · [Download HTML](https://github.com/Abilash77/handoff-ledger/releases/download/v1.1.0/Handoff-Ledger.html) | A, B |
| 8 · Automate | Configured pushes, pull requests and manual runs to test the checkout, build, launch Chrome, replay the earlier defect and upload the standalone file. | [4d62d24](https://github.com/Abilash77/handoff-ledger/commit/4d62d24) · [Workflow](../.github/workflows/verify.yml) · [Run with replay](https://github.com/Abilash77/handoff-ledger/actions/runs/50625024856) | A, B |

## Model use and reasoning effort

[Redacted session records](session-settings.json) contain the UTC timestamp, model identifier and effort from each recorded turn context on 20 December 2026. The labels A and B group the work by configuration within one conversation. The stage mapping is reconstructed from the observed work and commit order. The metadata has no per-file model attribution.

| Session | Model | Effort | Recorded work |
| --- | --- | --- | --- |
| A · 12:08–12:19 UTC | `gpt-6-luna` | high | Interpreted the brief, selected the project, implemented the first version and diagnosed the mobile and browser-test failures. The first five commits end at [cff1e95](https://github.com/Abilash77/handoff-ledger/commit/cff1e95). |
| B · from 12:19 UTC | `gpt-6.3-astra` | high | Audited the rubric against the repository, reviewed state transitions, planned and implemented the revision, reproduced the earlier failure and verified the public build. |

Both configurations were supplied by the session. High effort was active throughout. No manual change of effort, model benchmark or cost saving is claimed. High effort was useful for tracing dependencies between owner, deadline, proof and status. It was also active for routine edits. Those would be candidates for lower effort in a future run.

Repeatable checks use code. Node evaluates the rules, Chrome exercises the UI and GitHub Actions reruns both without an inference call. No model receives workspace contents at runtime. No separate agents were used.

## A review that changed the product

1. **Observed behavior.** The initial editor only cleared acceptance on an owner input event. Changing the deadline on completed work could leave the old acceptance and evidence attached.
2. **Decision.** Treat title, team route, owner and deadline as material terms. Clear the checkbox and proof when accepted terms are edited. Reopen completed work. Keep the timestamp on a notes-only edit.
3. **Check.** Create a commitment, confirm it, try closing without evidence, add proof and change the due date from 1 to 3 January 2099. Check that the ledger reopens the work, drops stale approval, names both dates and omits private notes from the draft.
4. **Result.** [cff1e95](https://github.com/Abilash77/handoff-ledger/commit/cff1e95) failed at the acceptance assertion. [49f18f9](https://github.com/Abilash77/handoff-ledger/commit/49f18f9) passed. The [replay](replay.txt) is retrospective. The test was written during the revision and then applied to both snapshots.

## Reproduce

Clone the full repository. Use Node.js 20 or later, set `BROWSER_PATH` to Chrome or Chromium and allow local loopback connections.

```sh
node --test
node build.mjs
node scripts/browser-check.mjs
node scripts/interaction-check.mjs
node scripts/replay.mjs
```

The local run used Node 20.11.1 and Chrome 159.0.8154.59. Eleven Node tests passed. Chrome rendered the served and offline versions. The interaction script checked 390 px and 1100 px frames, saving, validation, revision history, draft privacy and preservation of malformed storage. [GitHub Actions](https://github.com/Abilash77/handoff-ledger/actions/runs/50625024856) independently ran the suite with Node 22 on Linux.

## Evidence boundaries

The brief left project selection to Codex. The handoff scenario and demo records are synthetic. The tests demonstrate behavior, with no claims about real customer usage, productivity gains or independently verified acceptance. The repository contains the project and selected evidence only. Private transcripts, browser exports and credentials are excluded.
