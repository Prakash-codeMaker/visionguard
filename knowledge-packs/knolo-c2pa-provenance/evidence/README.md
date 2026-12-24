# Generated Knolo evidence

This directory contains build outputs from the branch-scoped GitHub Actions workflow. These are generated artifacts, not manually entered pins.

## V5 image pin

- Artifact: `export/skills.v5`
- SHA-256: `2340013b766148b6875c378fed7409bb8f478f1a959244cbc47522dc3ecd1025`
- State root: `sha256-ef8e9f51a640210853a7fe3023e9a5903f3a8e8a5159abf6f99e783c5ca161f8`
- Policy: `export/policy.json` (default deny; query/read permitted only for principal `box:reader`).

## Actual receipt outputs

Each workflow run writes a unique `c2pa-search-<receiptId>.receipt.json` bundle so previous receipts are not overwritten. The current file name is recorded in `verification.json` under `receiptBundle`.

- `verify.json` — actual `knolo receipt verify` output. Successful result is `ok: true`, `decision: allow`, and matching byte SHA-256/stateRoot.
- `cite.json` — actual `knolo receipt cite` output. It contains a `knolo-verified-answer-v1` result tied to the same image pin.
- `verification.json` — combined machine-readable run record, including the receipt id and MCP checks.

The MCP smoke calls `knolo_search`, `knolo_get`, `knolo_verify`, and `knolo_status`. The export is checked byte-for-byte against the built image, and memory/transcript scopes are excluded.

## Interpretation boundary

The Knolo receipt establishes integrity/replay of the retrieval record and its binding to the Knowledge Image. It does not prove that C2PA assertions are semantically true or that a depicted real-world event happened. The pack's own content explicitly preserves that distinction.

The workflow source is `.github/workflows/knolo-c2pa-provenance.yml` at the repository root. Re-running it refreshes `verification.json` and may change the time-based receipt identifier while preserving the reproducible image pin.
