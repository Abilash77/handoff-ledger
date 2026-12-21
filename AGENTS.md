# Handoff Ledger

## Purpose
Maintain a local-first commitment workspace with no runtime packages. Keep ownership, acceptance, claims and review decisions distinct. Read STATUS.md for the last checkpoint.

## Working agreement
- Read core.mjs and its tests before changing risk rules.
- Keep legacy rules in core.mjs, state validation in ledger.mjs, extraction in extract.mjs, dependency logic in graph.mjs and DOM behavior in app.mjs.
- Render user-provided text through textContent.
- Keep the app usable with keyboard navigation and on narrow screens.
- Do not introduce network requests or third-party dependencies without a clear need.
- Run `node --test` and `node build.mjs` after changes.
- Record actual verification results and model information under evidence/. Mark unknowns explicitly. Keep the v1 archive separate.
- Never tune against eval/blind.mjs. Add a fresh independent set for future model revisions.
- Preserve human review on every imported batch and every decision. Never auto-send a draft.
- Changes to title, handoff route, owner or deadline require fresh acceptance. Keep internal notes and evidence out of draft messages.
- Exercise the browser workflow after updating the editor. Test an incomplete handoff, a proof-backed completion and a deadline revision.
- Keep the single-file build independent of remote assets. Never publish browser exports, private session transcripts or credentials.

## Commands
- V3 adds context.mjs and integrity.mjs. Keep scenarios read-only and restored approvals pending. Run `node eval/v3.mjs --check` without modifying the frozen challenge. After Pages deployment run `node scripts/live.mjs` with BROWSER_PATH set.
- `npm ci --ignore-scripts` installs developer tooling only.
- `npm run check`, `npm run lint` and `npm run evaluate` check contracts, style and extraction.
- Set BROWSER_PATH before `npm run browser`. Build first. Use a full Git clone for the historical replay.
- `node server.mjs` starts the local app on port 3000.
- `node --test` runs the rule tests.
- `node build.mjs` creates the runnable dist directory.
- With BROWSER_PATH set, `node scripts/replay.mjs` compares the original and fixed flows in temporary workspaces with a fresh Chrome profile each time.

Run node eval/v31-probe.mjs for exact context checks. Preserve historical benchmark files.
