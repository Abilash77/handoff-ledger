# Ship and operate

Use the release HTML file directly in a modern browser. The local server is optional. Extract the runtime ZIP, run `node server.mjs` with Node 20+ and open http://127.0.0.1:3000. Change PORT if needed. GET /health returns an OK JSON response. The loopback server is a local preview, with no account or data API. For static hosting, the standalone HTML file is the only required asset.

From a clean full Git clone run the README checks with Chrome and then `python scripts/package.py` with Python 3.11+. The script compares each runtime asset against source, checks both archives and records SHA-256 values. The evidence archive contains the source tree at HEAD, including the source for tests and screenshots. Git history is separate. Use a full clone for the two-commit replay.

CI repeats installation, tests, browser automation, build and packaging. It uploads candidate assets. Publishing a GitHub release remains an explicit human-authorized action. Verify the tag commit, CI result, anonymous download hashes and launch the artifact. For rollback use the previous version on its original origin. V1 cannot read v2 changes. Export before moving a workspace.

No remote telemetry is installed. Check the timestamp in Automation to see the last open-tab scan. Export contains a structured event history. The endpoint indicates only that the optional process is responding. Storage availability and review correctness require separate checks.
