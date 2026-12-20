# Contributing

Use Node.js 20 or later. From the repository root, run the following commands.

```sh
npm ci
npm test
npm run check
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) for development or open `dist/Handoff-Ledger.html` in a browser to exercise the standalone build.

For browser checks, set `BROWSER_PATH` to the full path of a Chrome, Chromium or Edge executable. The scripts read the environment variable from the running shell. [.env.example](.env.example) shows a sample value.

```powershell
$env:BROWSER_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node scripts/browser-check.mjs
node scripts/journey.mjs
```

Browser checks use local loopback connections. With the repository history available, `node scripts/replay.mjs` reproduces the earlier stale-acceptance defect and checks the fix.

Follow [AGENTS.md](AGENTS.md) for source organization and review expectations. Keep fixtures and screenshots synthetic. When changing state transitions, exercise a material terms revision and follow a completion claim through human review to its effect on dependent work. Record actual results with the [project evidence](evidence/README.md).
