# C2PA Provenance Decision Pack — reviewer overview

## The gap this pack addresses

Content provenance is often reported as one binary badge: “authentic” or “fake.” That collapses several different evidence questions. A manifest can be cryptographically intact while the signer is not trusted by a given trust store; an asset may have a declared crop without deceptive intent; and even a valid capture credential cannot independently prove the event depicted or the caption attached to it.

This pack converts those distinctions into retrievable, reusable agent guidance and a small synthetic regression suite.

## What is original here

- Four-axis evidence model: manifest/binding integrity, signer trust, declared history, and independent scene truth.
- Explicit abstention rules for missing credentials, binding mismatches, unknown signers, declared edits, and AI-generation assertions.
- Eight original synthetic cases covering positive, negative, ambiguous, and contradictory evidence combinations.
- Deterministic fixture checker and Node test suite.
- An executable Knolo workflow that builds the skills image, mounts it through MCP, issues an actual search, and verifies/cites the portable receipt.

## What it does not claim

It does not validate C2PA cryptography itself, inspect pixels, estimate deepfake probability, or establish legal authenticity. The Knolo receipt checks the integrity/replay of the knowledge retrieval record and image pin; it does not prove the real-world truth of the C2PA guidance or of any media asset.

## Reproduce

```bash
node scripts/classify-fixtures.mjs
node --test test/*.test.mjs
```

The workflow at `.github/workflows/knolo-c2pa-provenance.yml` runs the external Knolo CLI/MCP build and writes exact resulting `evidence/` artifacts to the contribution branch. The entry is not submission-ready until the workflow succeeds and `evidence/verification.json` contains the generated pins and successful verify/cite outputs.
