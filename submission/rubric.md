# Rubric to evidence · internal review

The weights come from the entrant's brief. The estimate below is provisional and uses inspectable engineering artifacts and explicit deductions for pending evidence.

| Criterion | Estimate | Strongest inspectable evidence | Remaining weakness |
| --- | --- | --- | --- |
| Lifecycle coverage and depth | 24 / 30 | [Lifecycle record and evidence pack](../evidence/README.md), historical replay, evaluation and release workflow | Confirm official stage labels and complete a second iteration using observed pilot feedback. |
| Codex capability use and fit | 22 / 25 | [Task handoffs](../evidence/codex-sessions/handoffs.md), isolated test authors, graph oracle and [browser evidence](../evidence/test-results/browser.txt) | Attach directly reproducible v3 evidence to each relevant capability. |
| Model and reasoning-effort discipline | 15 / 20 | [Model ledger](../evidence/model-usage/ledger.md) records configurations and assignment rationale | The controlled graph comparison passed at both efforts. More representative tasks and generation telemetry remain open. |
| Working result and engineering craft | 14 / 15 | Evidence-gated workflow, dependency graph, simulator and structured backups, [test evidence](../evidence/test-results/README.md) | Local identities and history rely on browser trust. Hosted v3 parity and assistive-technology coverage need documented verification. |
| Problem worth solving and originality | 8 / 10 | [Discovery](../docs/product/discovery.md), current-terms acceptance, proof gate and downstream scenario analysis | Usability and operational value remain hypotheses pending the pilot. |

The provisional internal estimate is **83 / 100**.

## Prioritized improvement matrix

| Priority | Gap | Rubric | Required evidence and next action |
| --- | --- | --- | --- |
| P0 | Hosted v3 parity, standalone operation and recovery | Craft, lifecycle | Run clean-browser sample, scenario, import and restore flows against release artifacts and capture results. |
| P0 | Rules and hybrid tied on prior benchmark | Craft, originality, lifecycle | Preserve baseline, freeze a harder synthetic conversation set and compare extraction strategies with per-field errors and resource measurements. |
| P0 | Local incident recovery and reviewer trust | Craft | Check invalid imports, corruption, rollback behavior and evidence tolerances. Explain local identity and history limits in security review. |
| P1 | Real-world value and second iteration | Originality, lifecycle | Run the [paired pilot](../docs/pilot/README.md), reproduce observed blockers, publish fixes and retest. |
| P1 | Reasoning configuration evidence | Model discipline, Codex fit | Run equivalent isolated tasks with exposed settings, compare verified correctness and correction counts, and record available timing and usage. |
| P1 | Official stage and capability traceability | Lifecycle, Codex fit | Confirm signed-in stage labels, map real artifacts and commits, and record failure, correction and human contribution where available. |
| P2 | Keyboard, mobile and assistive technology | Craft | Verify keyboard focus and mobile overflow, then document boundaries of actual accessibility testing. |

## Final evidence review

The estimate stays **82/100**. These deductions are internal allocations, with no claim about organizer scoring granularity.

| Unclaimed | Evidence needed |
| --- | --- |
| Lifecycle · 6 | 2 for official stage and artifact requirements, 2 for observed pilot outcomes and 2 for a verified iteration responding to those outcomes. |
| Codex fit · 3 | 2 for a reproducible Codex diagnosis of an observed user problem followed by verified improvement, 1 for a controlled capability comparison with measurable benefit. |
| Model discipline · 6 | 4 for two representative matched trials and 2 for recorded effort decisions, corrections and actual timing or available usage. |
| Engineering · 1 | Observed keyboard and assistive-technology completion of the review and restore workflows. |
| Originality · 2 | Evidence that the combined confirmation, review and simulator workflow improves a real decision compared with the user's current process. |

[Final holdout, execution instructions and lifecycle trace](../evidence/final-review.md). The existing live and offline release checks are complete. The pilot, official confirmation and paired trials remain open.
