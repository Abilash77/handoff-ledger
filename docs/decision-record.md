# Design decisions

## Problem
Team handoffs often record a task and an owner while leaving acceptance implicit. A named owner alone cannot show whether the receiving team has acknowledged the promise.

## Scope
The first release supports a single browser workspace, editable commitments, explicit acceptance, completion evidence, risk classification, search, filtering, activity history and JSON export. It does not claim to provide team identity or real-time collaboration.

## Decisions
- Use native browser modules and Node's standard library to keep setup small and the release runnable without dependencies.
- Keep risk rules separate from rendering so they can be tested directly.
- Prioritize overdue work over missing ownership in the health label. Each item appears in one distribution category.
- Require an owner, acceptance and evidence for completion. Evidence is a reference supplied by the user and is not independently verified.
- Store data locally for an immediate demo. Shared use would require authentication, authorization and a server-side audit trail.

## Alternatives considered
A shared backend could support multiple users but would introduce identity and deployment work. A generic task list would be simpler but would lose the acceptance distinction.

## Risks
Local storage can be cleared or unavailable. Export provides a readable snapshot. The activity log is editable through browser storage and is not a tamper-resistant audit trail.
