# Handoff Ledger · Three-minute pitch

## 0:00–0:40 · The handoff

Maya promises a pricing sheet before Ravi publishes a launch page. The team also mentions a mobile layout pass without naming an owner. A meeting summary can capture both lines. The launch coordinator still has to check who agreed to what, whether the sheet meets the launch requirements and whether Ravi can start. If the due date changes after Maya agrees, the coordinator needs fresh acceptance.

## 0:40–1:25 · Commitments with a source

I load a synthetic launch workspace. Local extraction suggests commitments from the conversation, including references that span messages. I check each suggestion against its source before approving it into the ledger. The mobile layout becomes a follow-up because nobody has accepted ownership. The ledger tracks the terms people agreed to and invalidates acceptance when material terms change.

## 1:25–2:15 · Decisions and contingencies

Ravi's launch page depends on Maya's sheet. Maya can claim completion, but Ravi's prerequisite stays blocked until someone checks the evidence and records an explicit acceptance decision and rationale. The Timeline preserves the decision history. Suppose the sheet falls through tomorrow. I can simulate a failed prerequisite, inspect who would be affected and read corrective actions while the actual ledger keeps its recorded state.

## 2:15–3:00 · Evidence and next test

Handoff Ledger works in the browser with no account or remote inference service. A standalone build works offline, and structured backups support workspace recovery. The evidence pack includes automated checks, a historical replay of the stale-acceptance bug and a preserved synthetic benchmark where rules and the original hybrid both reached 96.15% F1. The next test is a paired pilot using the same handoff tasks in a manual workflow and in Handoff Ledger. It measures speed, missed commitments, ownership errors and premature releases. [Live demo](https://abilash77.github.io/handoff-ledger/) · [Evidence](../evidence/README.md) · [Pilot protocol](../docs/pilot/README.md)
