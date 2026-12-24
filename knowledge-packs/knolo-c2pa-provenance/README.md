# C2PA Provenance Decision Pack

An open-license knowledge pack for agents that need to interpret Content Credentials / C2PA evidence without overstating what it proves.

## What this pack does

It teaches an agent to report four independent questions:

1. **Manifest integrity:** is a C2PA manifest present, well-formed, bound to this asset, and cryptographically valid?
2. **Signer trust:** is the signing credential trusted under the verifier's configured trust policy and validity/revocation checks?
3. **Declared content history:** what ingredients, generation steps, or edits does the manifest declare?
4. **Scene truth:** is the event or claim depicted by the media independently corroborated?

These questions must not be collapsed. A valid, trusted C2PA record can support a provenance statement; it does not by itself prove that a depicted scene happened. Missing credentials do not prove manipulation. A declared edit does not establish deceptive intent.

This pack is an evidence-interpretation guide and a synthetic decision-fixture set. It is **not** a deepfake detector, forensic certification, legal opinion, or substitute for the verifier's own C2PA implementation and trust policy.

## Contents

- `SKILL.md` — agent procedure, evidence notes and response format.
- `fixtures/cases.json` — eight original synthetic cases, including negative controls.
- `scripts/classify-fixtures.mjs` — deterministic guardrail classifier for the synthetic cases.
- `test/classifier.test.mjs` — Node's built-in test suite.
- `scripts/build-pack.sh` — reproducible Knolo image build, MCP query, receipt export, verify and cite.
- `scripts/run-knolo-smoke.mjs` — runs the read-only stdio MCP and receipt workflow.
- `evidence/` — populated by the workflow with the built image, pin and actual CLI outputs. No pin or receipt is claimed until the workflow has run successfully.

## Run the local content checks

Requires Node.js 20 or newer; no third-party dependencies are needed for these checks.

```bash
node scripts/classify-fixtures.mjs
node --test test/*.test.mjs
```

## Build and verify with Knolo

The build script installs these published packages in a temporary directory:

- `@knolo/box@0.1.4`
- `@knolo/mcp@0.2.6`
- `@knolo/cli@6.2.13`

It builds a skills-only image (no memory or transcripts), exports the shareable image under Apache-2.0, starts the read-only stdio MCP server, performs a real search, exports the resulting receipt, and runs both `knolo receipt verify` and `knolo receipt cite` against the exported image. It checks that exported bytes match the built image and records the actual `sha256` and `stateRoot` from `pins.json`.

Run locally:

```bash
bash scripts/build-pack.sh
```

**Important:** until the Knolo build and receipt workflow succeeds, the `evidence/` outputs are not available and this pack is not a complete Knolo Lane 3 submission. Do not invent or manually copy a pin or receipt from another pack.

## License

Apache-2.0. See `LICENSE`.

## Sources and scope

The notes summarize the public C2PA Specification v2.5 and point to the C2PA public test-file corpus for independent conformance examples. This repository does not redistribute C2PA test assets or copy specification text. See the source links and attribution notes in `SKILL.md`.
