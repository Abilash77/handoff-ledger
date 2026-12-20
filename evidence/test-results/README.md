# Verification record · version 2.0.0

Local run on Windows x64 with Node 20.11.1 and Chrome 159.0.8154.59. A clean npm ci with lifecycle scripts disabled installed three development packages. No runtime packages are needed. Run [the same gates](../../.github/workflows/verify.yml) from a full Git clone.

| Gate | Result and limits |
| --- | --- |
| Static and format checks | Strict TypeScript checking for ledger, graph and extraction modules. Node syntax checks for the UI and server. Prettier checked the configured modules and stylesheet. |
| [Node TAP](node.tap) | 35 passed, including time boundaries, guarded evidence decisions, malformed storage, file server allowlist, extraction, graph states and performance checks. |
| [Browser output](browser.txt) | Chrome rendered the localhost and standalone releases. The v2 journey passed on eight pages in 390 px and 1366 px frames. It checks for page overflow and serious or critical axe-core findings under the configured WCAG tags. This is a partial automated screen, with no manual screen reader certification. |
| End to end | Reject a stale suggestion link, accept a corrected batch, see Ravi blocked, record missing proof, submit a note, reject self-review, verify with a distinct reviewer, unblock Ravi, inspect a follow-up and reload history. Revise the date, check that Ravi blocks again, import inert markup, simulate a competing edit and preserve unreadable data. |
| Replay | The failure printed for cff1e95 is the expected control. The same historical harness passed on 49f18f9. |
| Classification | [Blind results](../../docs/testing/blind.md) and [development runs](../benchmarks/README.md). |
| [Dependency decisions](../../docs/testing/dependencies.md) | All 22 labeled decisions and 4,096 enumerated configurations matched the expected release policy. |
| [npm audit](npm-audit.json) | Zero reported package vulnerabilities at the time of this check. This does not audit the browser, OS or all application code. |

The original sandbox blocked loopback. Running the isolated tests with local networking permitted resolved that environment issue. The screen captures contain demo records only. The build and UI do not require the development tools after packaging.
