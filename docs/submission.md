# Submission brief

## Project
Handoff Ledger

## Problem
When work moves between teams, a task can have an owner without the receiving person having accepted it. Missing acceptance and completion evidence make handoffs difficult to trust.

## Solution
Handoff Ledger provides a local-first workspace that separates assignment, acceptance and completion. It identifies overdue or unassigned work, records changes and exports a JSON snapshot.

## Demo script
1. Open the overview and point to the overdue and unassigned counts.
2. Select Unassigned, then edit the import mapping commitment.
3. Assign an owner and record acceptance after confirmation.
4. Set the status to Done without evidence to show the validation message.
5. Add an evidence reference, save and inspect the activity log.
6. Export the workspace JSON.

## Engineering
The app uses native browser modules and a Node.js server. Business rules have automated tests. Headless Chrome checks cover rendering, filtering, creation, persistence and responsive page width. GitHub Actions is configured to run tests and build checks.

## Submission checklist
- Publish the repository publicly and confirm the commit history and AGENTS.md are visible.
- Attach the runnable release archive or provide a hosted URL.
- Include docs/evidence.md and add the actual session reasoning-effort setting if available.
- Confirm the organizer's eight stage names and the workshop-based deadline.
- Complete the organizer's submission form.
