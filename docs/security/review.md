# Defensive review · version 2

| Surface | Controls and limits |
| --- | --- |
| Prompt injection and malicious input | The offline scorer treats each line as text. It has no tools, command interpreter, external model or automatic message sender. A bad suggestion can still be convincing. Check every candidate against its excerpt. |
| Upload handling | UTF-8 TXT, MD and LOG input is capped at 48 KiB, 500 lines and 100 candidates. File evidence is allowlisted by extension and capped at 5 MiB. The browser computes a digest without rendering or persisting file contents. Extension checks cannot establish safety. No PDF or binary parser runs. |
| Cross-site scripting and outbound requests | Display imported content using text nodes or form values. The browser test imports markup and checks for an inert excerpt. The offline page pins the executable script by digest. The served page loads local modules. Connections and form submissions are disabled by the page policy. Proof links are recorded as text and never fetched. |
| Secrets and storage | No runtime credentials, database queries or hosted service. A loopback allowlist limits HTTP assets. Versioned browser JSON has validation, a 250-item limit and optimistic stale-write checks. It is unencrypted, mutable and subject to browser quotas. Export is a readable snapshot without a restore UI. |
| Authorization | Owner acceptance and reviewer identity are manually recorded. Distinct normalized names reduce accidental self-review. No authenticated identity, permissions or tamper-proof log exists. A verified badge means that a human decision was recorded and prerequisites are satisfied. It cannot prove the artifact or review is genuine. |
| Supply chain | No runtime third-party dependencies. Pinned developer dependencies and lockfile integrity metadata support reproducible installation. Install with scripts disabled. The browser checks run in disposable profiles on loopback. |
| Error handling | A damaged snapshot opens a warned temporary session. A failed write preserves the previous saved value. Concurrent edits are detected at save time where possible. The only automation is in-browser recalculation and draft generation while open. |

Review scope covers source inspection and synthetic checks. See the [independent review](../../evidence/reviews/independent.md) and the [test record](../../evidence/test-results/README.md).
