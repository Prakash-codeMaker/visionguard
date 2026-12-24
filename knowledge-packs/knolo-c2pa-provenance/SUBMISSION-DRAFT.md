# Challenge submission note (draft — do not post until evidence exists)

Lane 3 — C2PA Provenance Decision Pack

Repository: https://github.com/Prakash-codeMaker/visionguard/tree/knolo/c2pa-provenance-pack/knowledge-packs/knolo-c2pa-provenance

This Apache-2.0 pack gives agents a four-axis procedure for interpreting C2PA / Content Credentials evidence: manifest and asset-binding integrity, signer/credential trust, declared edit or AI-generation history, and independent scene-level corroboration. It includes original synthetic fixtures and a deterministic regression checker.

The pack deliberately separates cryptographic provenance from the truth of the depicted scene. It does not implement a C2PA validator, label media as real/fake from pixels, or treat absent Content Credentials as evidence of manipulation.

Build/test instructions: `node scripts/classify-fixtures.mjs` and `node --test test/*.test.mjs`. The Knolo evidence folder must contain a successfully built V5 image, its SHA-256 and stateRoot, plus actual `knolo receipt verify` and `knolo receipt cite` outputs before this note is posted.

AI assistance disclosure: this contribution was prepared with AI assistance and reviewed for accuracy by the entrant. The entrant is the human submitting the work and confirms the right to contribute these original materials under Apache-2.0.
