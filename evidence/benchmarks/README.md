# Can the offline extractor improve on rules alone?

**The first transfer test exposed a severe recall problem.** A model that scored 95.74% F1 on the initial development examples found just 6 of 24 positives on a separately authored synthetic set. Its 40% transfer F1 trailed the rules baseline of 43.75%. Both sets informed subsequent changes. Treat the revised scores as regression checks. Real-world accuracy remains unknown.

## Reproduce the measurements

Run `node eval/run.mjs` and `node eval/transfer.mjs` at the repository root. Add `--save` to either command to replace its current report. Historical snapshots are separate. The first command gates hybrid exceptions, F1 below 0.90 or below baseline, and owner or deadline accuracy below 0.85 over all positive lines. The transfer command reports scores without enforcing a threshold.

| Synthetic development set | Rules F1 | Hybrid F1 | Hybrid precision | Hybrid recall | Hybrid false positives |
| --- | ---: | ---: | ---: | ---: | ---: |
| [79 lines before expansion](development-before.json) | 88.17% | 95.74% | 95.74% | 95.74% | 2/32 |
| [36 lines at first transfer](transfer-before.json) | 43.75% | 40% | 100% | 25% | 0/12 |
| [79 lines after expansion](results.json) | 89.36% | 100% | 100% | 100% | 0/32 |
| [36 lines after expansion](transfer.json) | 95.65% | 100% | 100% | 100% | 0/12 |

The first [79 examples](../../eval/cases.mjs) include 47 lines worth reviewing. The [36 transfer examples](../../eval/holdout.mjs) include 24. Each scorer uses Monday, 21 December 2026 as its reference date. Duplicates count separately. A tentative offer or an unowned request is a positive candidate. Acceptance and verification require human action.

Owner and deadline exact matches include expected blanks and count missed candidates as failures. On the first transfer run the hybrid matched 5/24 owners and 6/24 deadlines. After expansion it matched 47/47 on both fields for the original set and 24/24 on both for transfer. Dependency exact match was 47/47 on the original set, including many blanks. Transfer does not score dependencies. Neither runner scores title quality, deliverables, confidence calibration or evidence verification. [Unit tests](../../extract.test.mjs) separately check demo fields and source fidelity.

## Changes and trade-offs

The [prototype](prototype.json) failed the 0.90 F1 gate at 0.8913. Parsing corrections and distinguishing “after Friday” from a due date helped on the initial set. The first transfer then showed that unfamiliar wording and domain nouns could suppress valid promises. Several requests named their recipients directly, some people reported agreements and others used a month name instead of a weekday.

The [extractor](../../extract.mjs) now recognizes those frames, handles leading conditions and revisions, and isolates a self-assignment from earlier context. Its local classifier learns smoothed log likelihood ratios from 43 proposed tasks and 43 examples of chatter. It uses opening words, an article in second position and predicates after modal verbs. This reduces dependence on incidental nouns. A learned negative predicate can still suppress valid work. Scoring can also suggest a short imperative. Passing false as the third argument disables learned decisions while retaining the same field rules. Most transfer improvement came from broader rules. The revised model recovered two additional transfer positives.

The first expansion admitted cancellation and instruction text through the imperative path. Guards now suppress those openings and multi-sentence bare requests. Imported content remains data. No classifier output authorizes any change. Confidence labels summarize wording and missing fields without probability calibration.

## Known failures outside the scored sets

These separate manual probes used the same date. They illustrate why the perfect regression scores cannot support an accuracy claim.

| Probe | Observed behavior |
| --- | --- |
| Read the room. | Suggested a task despite a plausible idiomatic meaning. |
| Casey: I can see this through tomorrow. | Missed the offer because “see” also occurs in casual chatter. |
| Please archive the notes in two days. | Extracted the work with an empty deadline. |

Use one statement per line. Plain weekdays include today. “Next Friday” on Friday adds seven days. A month and day without a year use this year or next if the date has passed. Check ambiguous dates manually. The next meaningful validation needs independently labeled, consented examples kept separate from development.

## Resource measurements

On Windows x64 with Node 20.11.1 the original-set runner processed a 2,711-byte transcript 200 times per arm after 20 warmups. Hybrid median and p95 were 1.4699 and 2.7671 ms per transcript. Rules alone took 1.5879 and 2.9192 ms. This single run does not establish a speed advantage. Timing excludes startup, training, file reads, UI and storage. Peak RSS of 43,516 KiB covers the whole process including both arms. The JSON also records CPU samples. No extraction exceptions occurred in the recorded development run.
