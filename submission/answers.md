# Handoff Ledger · Draft submission answers

These answer blocks are organized by topic for the signed-in form. The form's exact questions remain unverified. [Requirements record](../docs/lifecycle/requirements.md)

## Project and repository

Handoff Ledger helps launch, incident follow-up and client delivery coordinators track commitments from their source conversation through acceptance and reviewed completion. The submission candidate is v3.1. [GitHub repository](https://github.com/Abilash77/handoff-ledger)

## Problem

When the owner, deliverable or due date changes, agreement to the earlier terms can be mistaken for current acceptance. Downstream work can also begin when someone claims completion before a reviewer has checked the evidence. Coordinators often reconstruct these decisions from notes, a tracker and the deliverable itself. [Product discovery](../docs/product/discovery.md)

## Solution and differentiation

The v3.1 Inbox proposes commitments using offline context rules. A coordinator checks the source and approves the suggestions. The ledger records acceptance of current terms and requires fresh acceptance after material changes. A dependency can clear after a human reviews the claimed evidence and records a reason for approval. The What-If Simulator previews downstream risk without editing the ledger. Follow-ups surface missing decisions and the Timeline records the sequence. The pilot will test whether this workflow reduces coordination work. [Product discovery](../docs/product/discovery.md)

## How Codex was used

Codex helped define acceptance criteria, implement the workflow, diagnose stale acceptance and replay it across historical revisions. Separate Codex runs authored independent synthetic examples and reviewed the implementation. The earlier v2 check tied rules at 96.15% F1 on 40 synthetic lines. On 224 harder synthetic conversations v3.1 scored 75% F1 on the development set, versus 68% for rules and 66.67% for the old hybrid. V3 detects more candidates but also requires more filtering. [Benchmark](../evidence/v3bench.md) The running application extracts locally with no remote inference API or account. [Codex Evidence Pack](../evidence/README.md) · [Project instructions](../AGENTS.md)

## Runnable artifact

The v3.1 checkout uses Node.js 20 or later. Run `npm ci`, `npm test`, `npm run check` and `npm run build`. Open the [live demo](https://abilash77.github.io/handoff-ledger/) or open `dist/Handoff-Ledger.html` for the offline demo, or run `npm start` for the local server. Set `BROWSER_PATH` to a Chromium-family browser for browser checks. [Contribution guide](../CONTRIBUTING.md)

## Demo and evidence limits

The synthetic demo follows Maya's pricing sheet, Ravi's dependent launch page and a mobile layout task awaiting an owner. Check the demo script for the review sequence. The workflow and regression checks provide engineering evidence. User adoption, coordination time savings and real-world extraction reliability remain to be evaluated. A timed, counterbalanced paired pilot is prepared for 5–10 consenting participants. [Pilot protocol](../docs/pilot/README.md) [One-minute demo](demo-script.md) · [Product discovery](../docs/product/discovery.md)

A separate frozen 18-thread synthetic holdout measured 96.77% F1 and 66.67% contradiction precision with v3.1. The sample is small. Read the [final evidence review](../evidence/final-review.md) for the observed errors and the separate development benchmark.

A later blind 28-thread synthetic check measured 30.77% F1 under literal topic matching and 69.23% when disregarding common determiners. It missed all three contradictions. Use suggestions as a review aid. No participant outcomes are available. The Codex restore preflight trial passed 544 fixtures per configuration across two models and two effort settings. [Latest evidence](../evidence/final-review.md#independent-judge-checks)

The follow-up candidate reached 70.77% F1 versus v3.1's 62.69% on a new 36-thread synthetic set. It caught only one of seven contradictions on the correct task. We kept v3.1 as the runnable submission. [Candidate results and release decision](https://github.com/Abilash77/handoff-ledger/blob/bdf54e2928435626eff5f1b05ff26cf5faec9184/evidence/context-prospective.md)
