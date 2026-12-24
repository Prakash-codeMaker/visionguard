import test from 'node:test';
import assert from 'node:assert/strict';
import { cases, classify } from '../scripts/classify-fixtures.mjs';

test('all synthetic fixtures match the deterministic four-axis classifier', () => {
  assert.equal(cases.length, 8);
  assert.equal(new Set(cases.map((item) => item.id)).size, 8);
  for (const item of cases) {
    assert.deepEqual(classify(item.input), item.expected, item.id);
  }
});

test('missing credentials are not treated as proof of manipulation', () => {
  const result = classify(cases.find((entry) => entry.id === 'missing-manifest-not-fake').input);
  assert.equal(result.decision, 'provenance-unavailable');
  assert.equal(result.sceneTruth, 'unverified');
});

test('a valid manifest can coexist with an unverified or contradicted scene', () => {
  const unverified = classify(cases.find((entry) => entry.id === 'valid-manifest-scene-unverified').input);
  const contradicted = classify(cases.find((entry) => entry.id === 'independent-contradiction-does-not-rewrite-provenance').input);
  assert.equal(unverified.manifestStatus, 'valid');
  assert.equal(unverified.sceneTruth, 'unverified');
  assert.equal(contradicted.manifestStatus, 'valid');
  assert.equal(contradicted.sceneTruth, 'contradicted');
});

test('unknown signer trust stays separate from successful signature validation', () => {
  const result = classify(cases.find((entry) => entry.id === 'valid-signature-unknown-credential').input);
  assert.equal(result.signatureStatus, 'valid');
  assert.equal(result.signerTrust, 'unknown');
});

test('declared editing and AI generation have distinct history labels', () => {
  const edited = classify(cases.find((entry) => entry.id === 'declared-crop-not-deception').input);
  const generated = classify(cases.find((entry) => entry.id === 'declared-ai-generation-not-camera-authentic').input);
  assert.equal(edited.history, 'declared-edits');
  assert.equal(generated.history, 'declared-ai-generated');
});
