# Handoff Ledger

[![Verify](https://github.com/Abilash77/handoff-ledger/actions/workflows/verify.yml/badge.svg)](https://github.com/Abilash77/handoff-ledger/actions/workflows/verify.yml)

**Leah said yes to Friday. Who said yes to Wednesday?**

When a deadline moves, the original agreement can look current long after the work has changed. Handoff Ledger clears stale confirmations, records the change and drafts a request for the new terms. You decide what to send.

[Download the standalone app](https://github.com/Abilash77/handoff-ledger/releases/download/v1.1.0/Handoff-Ledger.html) · [Codex Evidence Pack](docs/evidence.md) · [Commit history](https://github.com/Abilash77/handoff-ledger/commits/main/) · [AGENTS.md](AGENTS.md)

## Try it in one minute

Open the downloaded HTML in Chrome. The six example commitments are fictional. Dates are relative to your first visit.

1. Edit **Review launch checklist** and move the deadline one day later. The acceptance box clears. Save.
2. Open **Draft follow-ups**, choose the checklist and read the request addressed to Leah. The app sends nothing.
3. Check **Activity log** for both dates. Return to **Overview** and edit the checklist again.
4. Simulate a new confirmation by ticking the box. Choose **Done** and try saving. Add a reference such as *Checklist review #42* to finish.

![Desktop workspace with six sample handoffs](docs/overview.png)

[See the mobile workspace](docs/mobile.png) · [Read the acceptance criteria](docs/acceptance-plan.md) · [See the before and after test](docs/replay.txt)

## Run from source

Node.js 20 or later is sufficient. No install step is required.

```sh
node server.mjs
```

Open [the local app](http://127.0.0.1:3000). Use the same port and browser profile for a consistent local workspace.

## Verify and build

```sh
node --test
node build.mjs
```

The standalone app is `dist/Handoff-Ledger.html`. The same folder includes a local server. For Chrome checks set `BROWSER_PATH` to your Chrome or Chromium executable. Local loopback access is required for the test servers.

```sh
node scripts/browser-check.mjs
node scripts/interaction-check.mjs
node scripts/replay.mjs
```

The replay requires a full Git clone. It runs the same interaction test against two earlier commits, expecting the stale acceptance failure only on the original version. The workflow also tests the current checkout.

## Limits

This is a single-person ledger for confirmations received elsewhere. There is no shared database, identity verification or automatic messaging. The app records a reference for completion and cannot check its truth. The activity log is editable through browser storage.

Storage depends on browser, origin and file location. Export saves a JSON snapshot for inspection. There is no import feature. If existing data cannot be read, the app starts a temporary demo with a warning and preserves the saved data.

[Design decisions](docs/decision-record.md) · [Demo and submission links](docs/submission.md)
