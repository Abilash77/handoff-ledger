# Dependency and review checks

On 20 December 2026 all 22 synthetic decisions matched their expected labels. Five prerequisites released their dependent work. Seventeen kept it blocked. There were **zero false unblocks and zero false blocks**. These examples test software rules. They cannot establish reviewer identity, the validity of an artifact or real-world error rates.

## What releases work

[The graph](../../graph.mjs) checks each commitment and every prerequisite reachable from it. A completion claim needs a named owner, recorded acceptance, evidence, an approval, a different reviewer and a reason. An unresolved external dependency, a missing prerequisite or a cycle prevents verification. A pending review on the task itself keeps it unverified even when the task has no blockers.

For example, if both documentation and QA depend on a build, rejecting its proof keeps the release blocked through both branches. The build's impact list counts the release once. It includes all downstream IDs even after approval, so a coordinator can assess the effect of revising the build. Only cycle members carry the cycle flag. Other affected items list unverified ancestors as blockers.

The graph evaluates a snapshot. [Ledger revisions](../../ledger.mjs) must invalidate stale acceptance or approval. If an upstream review changes, eligibility is recomputed from the current decisions. The graph retains no independent record of previous proof or terms.

## Warnings

- Matching nonempty titles or deliverables flag possible duplicates. Different known owners, deadlines or deliverables add conflict warnings. The comparison normalizes Unicode compatibility forms, case and whitespace and strips default-ignorable characters. Similar wording can describe separate jobs. Reviewers should check the source before merging anything.
- An unverified item becomes overdue the day after its deadline. A later deadline on an unverified prerequisite flags a scheduling conflict. Staleness compares the UTC calendar day of the last update with the supplied reporting date, defaulting to seven days. This can differ from a local-calendar comparison near midnight.
- These warnings do not revoke an existing approval. Name comparison catches simple variants of self-review. A different spelling or alias can evade it.

## Reproduce

From the project root on Windows run

```powershell
node --test graph.test.mjs
node_modules/.bin/tsc.cmd --noEmit --strict --allowJs --checkJs --target es2022 graph.mjs
```

All eight [graph tests](../../graph.test.mjs) and the strict type check passed. Each labeled case checks both the prerequisite's verification and the availability of a separate dependent task. Cases include missing and invisible evidence, changed evidence awaiting review, withdrawn acceptance, pending and rejected claims, self-review, unrelated failures, branches, chains and cycles.

A separate comparison enumerated all 512 directed graphs on three labeled vertices, including self-links, with all eight combinations of pending and approved reviews. An independent procedure released eligible vertices in rounds. Verification and blocking agreed for every vertex across all 4,096 configurations. Additional checks exercised repeated edges, edits that repair cycles, reordered input, ambiguous IDs and prototype-like ID strings.

## Local analysis time

Measured in the standalone graph test run on Windows x64, Node 20.11.1, AMD Ryzen 7 5800HS. Each fixture has 250 items with one pending root blocking the other 249. The dense fixture connects each item to every earlier item. The tests use five warm-ups and 30 timed calls per fixture, report nearest-rank percentiles and check the root impact and final blocker count after each call.

| Shape | Edges | p50 | p95 |
| --- | ---: | ---: | ---: |
| Chain | 249 | 13.16 ms | 17.15 ms |
| Dense acyclic graph | 31,125 | 60.62 ms | 75.31 ms |

Timing includes graph analysis and warnings. It excludes fixture construction, browser rendering and storage. Results vary with machine load. The workspace limit matters because each item can require traversing every link and the combined ancestor lists can grow quadratically.
