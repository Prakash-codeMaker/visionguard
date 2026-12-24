# Knolo Open-Source Challenge — Lane 3 submission

**Project:** C2PA Provenance Decision Pack  
**Public pack:** https://github.com/Prakash-codeMaker/visionguard/tree/knolo/c2pa-provenance-pack/knowledge-packs/knolo-c2pa-provenance  
**License:** Apache-2.0

## Reproducible artifact pin

- V5 Knowledge Image: `evidence/export/skills.v5`
- SHA-256: `2340013b766148b6875c378fed7409bb8f478f1a959244cbc47522dc3ecd1025`
- stateRoot: `sha256-ef8e9f51a640210853a7fe3023e9a5903f3a8e8a5159abf6f99e783c5ca161f8`
- Policy: default deny; the `box:reader` principal receives query/read access to chunk objects only.

## Receipt verification evidence

The workflow builds the image with `@knolo/box@0.1.4`, exposes it using `@knolo/mcp@0.2.6`, and uses `@knolo/cli@6.2.13` to export, verify, and cite a real query receipt.

- Portable receipt bundle: the `c2pa-search-<receiptId>.receipt.json` file named in `evidence/verification.json`.
- `knolo receipt verify`: `ok: true`, decision `allow`, integrity `record-and-replay`; the verified image SHA-256 and stateRoot match the published pin.
- `knolo receipt cite`: produced `knolo-verified-answer-v1` bound to the same image SHA-256 and stateRoot.
- MCP smoke: `knolo_search`, `knolo_get`, `knolo_verify`, and `knolo_status` all pass; five search hits are returned.
- Export is byte-for-byte checked against the built image. Memory and transcript scopes are excluded.

Machine-readable outputs are committed in `evidence/verification.json`, `evidence/verify.json`, and `evidence/cite.json`.

## Contribution

This pack gives agents a four-axis procedure for interpreting C2PA / Content Credentials evidence: manifest and asset-binding integrity, signer/credential trust, declared edit or AI-generation history, and independent scene-level corroboration. It includes eight original synthetic fixtures and a deterministic regression suite.

The pack deliberately separates cryptographic provenance from the truth of the depicted scene. It does not implement a C2PA validator, label media as real/fake from pixels, or treat absent Content Credentials as evidence of manipulation.

Local regression checks:
- `node scripts/classify-fixtures.mjs`
- `node --test test/*.test.mjs` — 5 tests pass.

## AI assistance disclosure

AI assistance was used in preparing the contribution, scripts, and tests. The human entrant is responsible for reviewing the content, confirming contribution rights under Apache-2.0, and submitting the entry. The Knolo receipt establishes integrity/replay of the retrieval record; it does not establish the real-world truth of the pack's claims or of any media asset.
