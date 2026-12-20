# Handoff Ledger

**A local-first workspace for promises that cross team boundaries.**

A handoff can have a named owner and still fall through the cracks. Handoff Ledger distinguishes assignment from acceptance and requires a reference before a commitment can be marked done. The dashboard highlights overdue, unassigned and unaccepted work.

## Run

Install Node.js 20 or newer. No package installation is required.

```sh
node server.mjs
```

Open http://127.0.0.1:3000 . Set the PORT environment variable to use another port.

## Try the demo

1. Start with the six sample commitments on the overview.
2. Select **Unassigned** to find the import mapping handoff.
3. Edit it, assign an owner and record acceptance when confirmed.
4. Mark a commitment **Done** with an evidence reference. The form rejects completion without acceptance and evidence.
5. Open **Activity log** to inspect changes, and use **Export** to download the workspace JSON.

## Verify and package

```sh
node --test
node build.mjs
node dist/server.mjs
```

The dist folder contains the static app and local server. It can also be hosted on a static HTTPS host. Serve the files over HTTP or HTTPS because browser modules require a server.

Optional browser checks require Chrome or Chromium and local loopback access. Set `BROWSER_PATH` to the browser executable, then run `node scripts/browser-check.mjs` and `node scripts/interaction-check.mjs`.

## How it works

The rules in core.mjs classify each item in priority order as complete, overdue, unassigned, missing a due date, awaiting acceptance or on track. Due today counts as on track. The interface stores changes in browser localStorage and exports a JSON snapshot on request.

Acceptance is self-reported. The app has no authentication, shared database, notifications or independent verification of evidence. Browser storage is device-specific and may be cleared. Export is a snapshot for review; the current version has no import or restore interface.

## Repository guide

- app.mjs, index.html and style.css contain the interface.
- core.mjs and core.test.mjs contain rules and automated tests.
- server.mjs and build.mjs provide local execution and packaging.
- AGENTS.md records project conventions.
- docs/evidence.md records the Codex workflow and known limitations.
- docs/decision-record.md explains the design choices.

## Submission

Publish this directory as a public GitHub repository and attach the runnable archive or a hosted URL to the challenge form. Include docs/evidence.md and the commit history. Check the workshop date and the organizer's exact stage and model requirements before submitting.
