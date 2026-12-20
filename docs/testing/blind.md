# Final synthetic check

The independently authored [release-team set](../../eval/blind.mjs) was committed in 16ccfe3 before scoring. The author had the labeling task and no access to the parser, training text or earlier outcomes. The parser author had no assignment to inspect these examples. This is a small AI-authored check, with no human labels. The evaluation script uses the same reference date and exact field scoring for each arm.

Run `node eval/transfer.mjs --blind`. Inspect the [recorded failures](../../evidence/benchmarks/blind.json). Neither labels nor parser were adjusted in response to these scores.

| Metric | Rules | Rules + classifier |
| --- | ---: | ---: |
| True positives / 25 | 25 | 25 |
| True negatives / 15 | 13 | 13 |
| Precision | 92.59% | 92.59% |
| Recall | 100% | 100% |
| F1 | 96.15% | 96.15% |
| False positive rate | 13.33% | 13.33% |
| Owner exact / 25 | 24 | 24 |
| Deadline exact / 25 | 24 | 24 |

The classifier showed **no incremental detection benefit here**. It improved recall on development cases with short informal tasks, where feedback informed tuning. Compare [development results](../../evidence/benchmarks/README.md).

A statement of belief and a “no need” cancellation were proposed as tasks. A sentence beginning with “Tomorrow” produced a wrong owner and missed the deadline. Review each quote. F1 measures candidate detection, and cannot evaluate whether a person made a promise or actually delivered it.

The next evaluation should use consented, independently annotated conversations and measure correction time against manual entry. No productivity claim follows from these synthetic results.
