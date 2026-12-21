# Rubric to evidence · internal review

The weights come from the entrant's brief. The estimate below is provisional and uses inspectable engineering artifacts and explicit deductions for pending evidence.

| Criterion | Estimate | Strongest inspectable evidence | Remaining weakness |
| --- | --- | --- | --- |
| Lifecycle coverage and depth | 24 / 30 | [Lifecycle record and evidence pack](../evidence/README.md), historical replay, evaluation and release workflow | Confirm official stage labels and complete a second iteration using observed pilot feedback. |
| Codex capability use and fit | 23 / 25 | [Task handoffs](../evidence/codex-sessions/handoffs.md), isolated blind authoring, independent model checks and [keyboard and accessibility results](../evidence/keyboard-ax.txt) | An observed user problem and a verified improvement in response would strengthen capability fit. |
| Model and reasoning-effort discipline | 16 / 20 | [Model ledger](../evidence/model-usage/ledger.md) and [matched restore trial](../evidence/restore-trial.txt) compare models and efforts on the same fixtures. | Each setting had one generation. Per-turn generation time, tokens and longer repository-level comparisons remain open. |
| Working result and engineering craft | 14 / 15 | Evidence-gated workflow, simulator, checksummed restoration and [keyboard checks](../evidence/keyboard-ax.txt). | Independent screen-reader review and accuracy on complex conversational handoffs remain open. Identity and history rely on browser trust. |
| Problem worth solving and originality | 8 / 10 | [Discovery](../docs/product/discovery.md), current-terms acceptance, proof gate and downstream scenario analysis | Usability and operational value remain hypotheses pending the pilot. |

The current internal estimate is **85 / 100**.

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

The two-point increase reflects independently authored negative benchmark evidence, the keyboard and accessibility-tree check, and a matched restore comparison across models and efforts. The allocations below are internal.

| Unclaimed | Evidence needed |
| --- | --- |
| Lifecycle · 6 | 2 for official stage and artifact requirements, 2 for observed pilot outcomes and 2 for a verified iteration responding to those outcomes. |
| Codex fit · 2 | A reproducible diagnosis of an observed user problem and a tested correction. |
| Model discipline · 4 | Repeated repository-scale trials, first-pass and corrected outcomes, and generation timing or recorded usage where available. |
| Engineering · 1 | Screen-reader completion of evidence review and backup restoration, plus evidence on remaining extraction errors. |
| Originality · 2 | Evidence that the combined confirmation, review and simulator workflow improves a real decision compared with the user's current process. |

[Holdouts, controlled trials and lifecycle trace](../evidence/final-review.md). Live and offline v3.1 checks are complete. The [context experiment](https://github.com/Abilash77/handoff-ledger/blob/bdf54e2928435626eff5f1b05ff26cf5faec9184/evidence/context-prospective.md) improved prospective F1 relative to v3.1 but fell below the release target and caught one of seven contradictions on the correct task. The internal score stays at 85. Pilot results, an independent assistive-technology review and signed-in requirements remain open.
