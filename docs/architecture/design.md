# Architecture and trust boundaries

```mermaid
flowchart LR
  Input[Untrusted text] --> Classifier[Local classifier and parsing]
  Classifier --> Inbox[Review candidates and source]
  Inbox -->|Human approval| Rules[Validated changes]
  Edit[Evidence and terms] --> Rules
  Rules --> Store[(Browser JSON v2)]
  Rules --> Audit[Local timeline]
  Store --> Graph[Dependency analysis]
  Graph --> UI[Dashboard and impact view]
  Graph --> Draft[Local draft only]
```

## Data model and contracts

A single JSON snapshot holds version, items, audit and settings. IDs link evidence decisions, source excerpts, events and prerequisite edges. One record holds one current evidence reference. A decision requires a reviewer name and reason and binds to the current terms. All transitions use local functions. No remote data API exists. The optional HTTP server exposes allowlisted assets on loopback. A static release inlines scripts and CSS.

1. **Capture.** Local classification scores individual lines. Propose dependencies by matching a named deliverable. Keep unmatched text as a blocker. Discard unselected drafts. Never execute imported text.
2. **Review.** A coordinator compares a source quote with fields and edits them. A confirmed owner and proof reference permit a claim. An explicit human review can approve or reject it. Names are declarations, with no identity assurance.
3. **Inspect.** Analyze the directed graph on changes or clock refresh. A predecessor must have effective approval before a dependent can verify. The timeline explains decisions. The coordinator copies drafts manually.

## Decisions

Use versioned localStorage for a bounded single-person ledger. This permits a double-click release. Migrate the original workspace by copying it into v2 on the same origin. Retain the v1 key. No passwords or private keys are needed. Local users can edit the data. Use a separate browser profile for sensitive work.

Keep runtime dependencies at zero and install TypeScript and axe-core for development only. Use a small local classifier for suggestion recall and deterministic state checks for evidence. Online inference, synchronization and background services are outside the release. Store file name, size and digest for an uploaded proof without retaining its contents. A digest identifies bytes and does not prove their quality.
