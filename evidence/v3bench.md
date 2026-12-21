# V3 synthetic conversation benchmark

The rules-only baseline scored **68.00% F1**, the existing classifier hybrid scored **66.67%**, and the improved local context extractor scored **69.09%**. Context processing added recall and found all 16 synthetic contradiction threads. Precision fell, and human review remains necessary.

## Reproduce and interpret

Run `node eval/v3.mjs` from the repository root. Add `--check` to enforce the recorded quality floors for improved local extraction, or `--save` to refresh the detailed results. The comparison fixes the reference date to Monday, 21 December 2026. Each arm runs in its own Node process. Latency comes from eight timed passes after a warm-up, with each conversation passed to the extractor separately. Peak RSS includes Node and evaluation overhead. The three arms ran offline with no API calls or API charges. No optional LLM arm ran. [Runner](../eval/v3.mjs) · [Recorded results](v3bench.json)

The evaluator authored the synthetic inputs and labels without reading the extractor implementation. The complete dataset was frozen in commit `2b75053` at 06:48:16 UTC on 21 December 2026, before the first scored run, and its canonical SHA-256 digest is checked in the runner. The context implementer received the evaluation contract without the fixtures or case-level results before scoring. The dataset contains 224 distinct conversations across 28 scenario templates and eight startup domains. The domain variations share wording and structure, so performance on any one template has an outsized effect. These conversations contain no consented participant data. Use a fresh independently labeled holdout for changes informed by these results. [Frozen fixtures](../eval/v3-challenge.mjs)

Gold labels represent active candidates for human review at the end of a thread. An unambiguous replacement supersedes earlier terms. Cancelled candidates leave the active set. An unresolved conflict remains reviewable, with the disputed field blank. Precision and recall count one-to-one candidate matches using the annotated topic phrase in the returned title. A duplicate or superseded row counts as an extra candidate. Owner and deadline accuracy use all gold items, so a miss cannot earn field credit. False positive rate is the share of gold-negative threads with any returned candidate. Conflict metrics score whether each thread has any true conflict flag. The legacy arms expose no conflict flag and score as predicting no conflict. The topic comparison can miss valid paraphrases.

## Results

| Metric | Rules only | Existing local hybrid | Improved local |
| --- | ---: | ---: | ---: |
| Precision | 58.62% | 56.67% | 55.88% |
| Recall | 80.95% | 80.95% | 90.48% |
| F1 | 68.00% | 66.67% | 69.09% |
| Owner accuracy | 66.67% | 66.67% | 71.43% |
| Deadline accuracy | 57.14% | 57.14% | 71.43% |
| Negative-thread false positive rate | 33.33% | 44.44% | 44.44% |
| Contradiction accuracy | 92.86% | 92.86% | 89.29% |
| Contradiction precision | n/a | n/a | 40.00% |
| Contradiction recall | 0% | 0% | 100% |
| Median latency per thread | 0.0391 ms | 0.0516 ms | 0.1361 ms |
| P95 latency per thread | 0.0946 ms | 0.1275 ms | 0.3559 ms |
| CPU time for 1,792 calls | 140 ms | 203 ms | 562 ms |
| Process peak RSS | 44,468 KiB | 45,768 KiB | 47,812 KiB |

The v2 blind benchmark reproduced the 96.15% F1 tie. Both arms already found all 25 positive lines, so adding the classifier could only improve precision on that set. It did not change either false positive. The old benchmark scores the first output per line, while this benchmark counts all outputs across conversations, so percentages across the two sets are not directly comparable. On the new dataset the classifier added eight false positives on status updates such as “Great, the link works” without adding any matched commitments. The measured gains came from local context rules, not incremental classifier performance. [Historical methodology and findings](../docs/testing/blind.md) · [Historical results](benchmarks/blind.json)

The context arm improved all eight numeric relative date cases and all eight two-commitment clauses. It also surfaced informal commitments such as “got the activation funnel covered,” while missing their separately stated due dates. Cross-message references like “I'll do it by Thursday” still lacked the topic. Twenty-four false conflict flags came from retaining cancelled items and corrected dates for review. The product can surface that history, while the benchmark separately evaluates unresolved contradiction and active candidate accuracy. Zero legacy guesses would already reach 92.86% conflict accuracy because only 16 of 224 threads contain gold conflicts. Recall and precision show the tradeoff that raw accuracy conceals. [Per-case outputs](v3bench.json)
