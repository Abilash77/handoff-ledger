# Handoff Ledger · Three-minute pitch

## 0:00–0:40 · The handoff

Maya promises to send a pricing sheet before Ravi publishes a launch page. The team also mentions a mobile layout pass, but nobody takes ownership. A meeting summary can capture both lines. The launch coordinator still has to work out what Maya accepted, whether the sheet is ready, and whether Ravi can start. If the date changes after Maya agrees, yesterday's confirmation can make today's plan look more settled than it is.

Handoff Ledger gives a coordinator one place to answer those questions and trace each answer back to the conversation or the review decision.

## 0:40–1:25 · From conversation to commitment

I open Inbox, load the example and select **Extract commitments**. A local classifier and deterministic rules suggest commitments from the notes. I open a suggestion, read its source excerpt and review its terms before approving it into the ledger. The mobile layout pass has no named owner in the notes, so it becomes a follow-up for the coordinator. Approval records what belongs in the ledger. Acceptance records that the current terms were agreed. Revising material terms requires fresh acceptance.

## 1:25–2:15 · From claim to decision

In Dependency graph, I can see that Ravi's launch page depends on Maya's pricing sheet. I open Evidence and record a completion claim with the sheet reference. Ravi's work still shows the prerequisite as blocked. A reviewer opens the referenced sheet, judges whether it meets the commitment and records an explicit decision with a rationale. When the reviewer accepts the evidence, the pricing-sheet dependency can clear. Follow-ups show where someone still needs to act, and Timeline shows how the handoff reached its current state.

## 2:15–3:00 · What can be evaluated

The app runs offline in the browser with no API or accounts. The proposed v2.0.0 build can be reviewed through a standalone HTML file or a local Node server. The Codex Evidence Pack traces decisions and checks across the lifecycle. It includes a historical replay of an earlier bug where changing the deadline left an old acceptance active. The sample launch is synthetic. The next product question is whether coordinators can reach a better-supported handoff decision with less work than their existing notes and tracker.
