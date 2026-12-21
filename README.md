# Handoff Ledger

**[Open the live demo](https://abilash77.github.io/handoff-ledger/) · [V3 evidence](evidence/v3.md) · [Offline release](https://github.com/Abilash77/handoff-ledger/releases/tag/v3.0.0)**

Meeting notes can tell you who promised what. A claim alone cannot tell you whether a dependent launch is safe. In **What-if simulator**, choose a prerequisite and preview an owner absence, slipped date, rejection, withdrawn proof or failed dependency. Compare downstream status before and after without changing a record.

On [224 synthetic conversation cases](evidence/v3bench.md), context rules lifted recall to 90.48% but precision was only 55.88%. F1 was 69.09% versus 68% for rules alone and 66.67% for the earlier hybrid. Always review proposals. Run `node eval/v3.mjs --check` to reproduce. The original comparison below covers a different, easier dataset.

[![Verify](https://github.com/Abilash77/handoff-ledger/actions/workflows/verify.yml/badge.svg)](https://github.com/Abilash77/handoff-ledger/actions/workflows/verify.yml)

**Maya says the pricing sheet is done. Can Ravi publish?**

Handoff Ledger turns a messy conversation into commitments a coordinator can check. Each suggestion keeps its source line. A completion claim needs a recorded evidence review before it can clear a dependency. Move the deadline and the original acceptance expires.

[Download the offline app](https://github.com/Abilash77/handoff-ledger/releases/download/v3.0.0/Handoff-Ledger.html) · [Release files](https://github.com/Abilash77/handoff-ledger/releases/tag/v3.0.0) · [Codex Evidence Pack](evidence/README.md) · [Rubric matrix](submission/rubric.md) · [AGENTS.md](AGENTS.md)

![Ravi's launch page depends on Maya's unverified pricing sheet](evidence/graph-1366.png)

## Try it in one minute

Open **Handoff-Ledger.html** in Chrome. Select **Demo workspace**. Choose **Reset demo** for a fresh run if you have used it before. Demo data is synthetic.

1. **Try the demo → Extract commitments**. Compare the original lines with the suggestions. Notice the mobile layout task has no owner. Choose **Approve selected**.
2. Open **Dependency graph**. Ravi is blocked by Maya’s pricing sheet. Select Maya’s node, then **Review evidence**.
3. Simulate Maya’s confirmation by selecting **Owner accepted these terms**. Choose **Use sample pricing note** and **Record claim**. The launch still depends on a review.
4. In this fictional example, record reviewer *Priya* and reason *Both prices match revision 3*. Choose **Verify evidence**, then **Inspect downstream impact**. Ravi’s pricing prerequisite is clear. His own acceptance is still pending.
5. **Automation** drafts the missing-owner question. **Timeline** shows the original quote, extraction, confirmation, claim and decision. No message was sent.

[Dashboard](docs/overview.png) · [Mobile Inbox](evidence/inbox-390.png) · [Demo script](submission/demo-script.md) · [Three-minute pitch](submission/pitch.md)

## Evidence and accuracy

On a [frozen set of 40 synthetic messages](docs/testing/blind.md), both the local hybrid and rules alone detected all 25 positive lines and made two false suggestions. Precision was **92.59%**, recall **100%** and F1 **96.15%**. One detected item had the wrong owner and date. Human review remains essential.

The [development log](evidence/benchmarks/README.md) preserves a 40% F1 transfer failure, corrections and remaining limitations. The [dependency analysis](docs/testing/dependencies.md) matched 22 labeled decisions and 4,096 enumerated states. These checks measure software behavior. No field adoption or time savings are claimed.

## How it works

```mermaid
flowchart LR
  A[Text and notes] --> B[Local classifier and rules]
  B --> C[Editable source review]
  C --> D[Accepted terms]
  D --> E[Evidence claim]
  E --> F[Human review]
  F --> G[Dependency status]
  G --> H[Local follow-up drafts]
  D -->|Revised terms| C
```

The browser handles all data processing. Import UTF-8 TXT, MD or LOG notes with one message per line. The workflow records links, notes and file fingerprints. The event history records local decisions. [Architecture](docs/architecture/design.md) · [Decisions](docs/decisions/release.md) · [Security](SECURITY.md)

## Run from source

Use Node 20 or newer. Start with `node server.mjs` and visit [127.0.0.1:3000](http://127.0.0.1:3000). The health endpoint is [/health](http://127.0.0.1:3000/health). To create the offline file, run `node build.mjs`.

For the full suite, use a complete Git clone and set `BROWSER_PATH` to a local Chrome or Chromium executable. [Contributor setup](CONTRIBUTING.md) includes a PowerShell example.

```sh
npm ci --ignore-scripts
npm run check
npm run lint
npm test
npm run evaluate
npm run build
npm run browser
```

## Limits and data handling

- A single coordinator records confirmations received elsewhere. Reviewer names are unauthenticated. Verification is a recorded human judgment. Links are never fetched. File proof retains a name, size and SHA-256 digest only.
- Browser storage is local, unencrypted and editable. Keep a consistent origin and profile. The app copies an existing valid v1 workspace on the same origin and leaves the prior key intact. Old completions need review. Backups accepts checksummed exports and legacy v2 JSON. Restore replaces the current workspace and resets approvals. Export first.
- Monitoring runs while open. Use **Run now** to refresh. No calendar integration, automatic sending or server-side scheduler is involved.
- The English extractor supports 48 KiB, 500 lines and 100 suggestions per batch. The ledger holds 250 commitments. Select **My workspace** for personal use. Redact sensitive material first.

[Product research](docs/product/discovery.md) · [Test results](evidence/test-results/README.md) · [Release history](CHANGELOG.md) · [Submission answers](submission/answers.md)
