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
- Changes to title, handoff route, owner or deadline require fresh acceptance. Keep internal notes and evidence out of draft messages.
- Exercise the browser workflow after updating the editor. Test an incomplete handoff, a proof-backed completion and a deadline revision.
- Keep the single-file build independent of remote assets. Never publish browser exports, private session transcripts or credentials.

## Commands
- `node server.mjs` starts the local app on port 3000.
- `node --test` runs the rule tests.
- `node build.mjs` creates the runnable dist directory.
- With BROWSER_PATH set, `node scripts/replay.mjs` compares the original and fixed flows in temporary workspaces with a fresh Chrome profile each time.
