# Handoff Ledger

## Purpose
Maintain a dependency-free, local-first commitment workspace. Preserve the distinction between owner assignment, acceptance and completion evidence.

## Working agreement
- Read core.mjs and its tests before changing risk rules.
- Keep business rules in core.mjs and DOM behavior in app.mjs.
- Render user-provided text through textContent.
- Keep the app usable with keyboard navigation and on narrow screens.
- Do not introduce network requests or third-party dependencies without a clear need.
- Run `node --test` and `node build.mjs` after changes.
- Record actual verification results and model information in docs/evidence.md. Mark unknowns explicitly.

## Commands
- `node server.mjs` starts the local app on port 3000.
- `node --test` runs the rule tests.
- `node build.mjs` creates the runnable dist directory.
