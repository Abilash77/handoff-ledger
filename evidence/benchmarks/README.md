# Can the offline extractor improve on rules alone?

Run `node eval/run.mjs` at the repository root. Add `--save` to replace [the recorded run](results.json). The command exits with an error on any hybrid exception, F1 below 0.90 or below the rules baseline, or owner or deadline accuracy below 0.85 over all positive lines. Timing is observational. The benchmark does not send text anywhere.

## Test design

The [79 synthetic English examples](../../eval/cases.mjs) use Monday, 21 December 2026 as the meeting date. Each positive line warrants review, including tentative offers, requests without owners, repeated statements and deadline changes. Negative lines include chatter, negations and attempts to issue instructions to the software. The same author created the training and evaluation data, and development used the failures below. These numbers measure regression performance. Accuracy on real teams, languages and unseen formats remains unknown.

The [extractor](../../extract.mjs) learns log likelihood ratios from 36 proposed tasks and 36 examples of chatter at module load. It uses binary word and adjacent-word features with add-one smoothing, including a start-of-line marker. A score can suppress conversational matches or propose a short imperative. Both arms share identical field rules. The baseline disables learned scores with the third argument to `extract`. High, Medium and Low indicate review priority based on wording and missing terms. They are heuristic confidence labels without probability calibration. No candidate grants acceptance or verifies completion.

## Measurements

| Across 47 positives and 32 negatives | Rules only | Rules + model |
| --- | ---: | ---: |
| True positives / true negatives | 41 / 27 | 45 / 30 |
| False positives / false negatives | 5 / 6 | 2 / 2 |
| Precision | 89.13% | 95.74% |
| Recall | 87.23% | 95.74% |
| F1 | 88.17% | 95.74% |
| False positive rate | 15.63% | 6.25% |
| Exact owner, due date and dependency, each over 47 positives | 41/47 | 45/47 |
| Exceptions | 0 | 0 |
| Median / p95 milliseconds per 79 lines | 1.0925 / 1.8617 | 1.4629 / 2.2397 |

The runner scores candidate detection by physical line. Each field must equal its expected string, including expected blanks. A missed candidate fails every field. Among detected positives both arms matched every scored field, which may partly reflect the many blank dependencies. The score excludes title and deliverable quality, confidence calibration, cross-line reasoning and human verification. [Regression tests](../../extract.test.mjs) check exact demo titles, deliverables and source fidelity separately.

On Windows x64 with Node 20.11.1 the runner timed a 2,711-byte transcript 200 times after 20 warmups per arm. Timing excludes module startup, model training, file reads, UI and storage. Peak RSS was 42,916 KiB for the entire process, including Node and both arms. The JSON records CPU samples too. Compare distributions across repeated runs before drawing performance conclusions.

## What changed

The [first run](prototype.json) failed the 0.90 F1 gate at 0.8913. It missed a corrected promise and treated “after Friday” as a deadline. The parser now handles leading conditional clauses and correction markers, preserves “after Friday” as a prerequisite, and rejects question words as owners. The model also checks the opening word of short requests and scores the action phrase separately. Both arms were rerun on the same labels. The measured gain over the updated baseline is 7.57 F1 percentage points.

All four remaining hybrid detection errors are visible in the JSON.

| Example | Error and likely cause |
| --- | --- |
| Triage the integration queue. | Missed. Unseen opening verb. |
| New deadline for training is Monday. | Missed. Revision without a fresh promise or explicit owner. |
| I can imagine a better future. | Spurious. An ability statement resembles an offer. |
| Send button is blue. | Spurious. A noun phrase begins with an apparent instruction. |

Use one statement per line. Relative dates use the supplied local meeting day. Plain weekdays include today and “next Friday” on Friday adds seven days. Vague dates, invalid ISO dates and multiple dates require clarification. Review dates manually for other conventions. The next meaningful validation is a separately labeled, consented set of real transcripts including multi-sentence turns and independent reviewers.
