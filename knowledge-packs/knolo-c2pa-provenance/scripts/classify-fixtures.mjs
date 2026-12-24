import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
export const cases = JSON.parse(readFileSync(path.join(root, 'fixtures/cases.json'), 'utf8'));

export function classify(input) {
  if (!input.manifestPresent) {
    return {
      manifestStatus: 'absent', bindingStatus: 'not-present', signatureStatus: 'not-present',
      signerTrust: 'not-applicable', history: 'not-declared', sceneTruth: normalizeScene(input.sceneEvidence),
      decision: 'provenance-unavailable'
    };
  }

  const bindingStatus = input.bindingMatches ? 'match' : 'mismatch';
  const signatureStatus = input.signatureValid ? 'valid' : 'invalid';
  const integrityValid = Boolean(input.manifestWellFormed && input.bindingMatches && input.signatureValid);
  const manifestStatus = integrityValid ? 'valid' : 'invalid';
  const history = normalizeHistory(input.declaredHistory);
  const sceneTruth = normalizeScene(input.sceneEvidence);
  const signerTrust = normalizeTrust(input.credentialTrust);
  const decision = !integrityValid
    ? 'integrity-problem'
    : sceneTruth === 'corroborated'
      ? 'provenance-valid-scene-corroborated'
      : sceneTruth === 'contradicted'
        ? 'provenance-valid-scene-contradicted'
        : 'provenance-valid-scene-unverified';

  return { manifestStatus, bindingStatus, signatureStatus, signerTrust, history, sceneTruth, decision };
}

function normalizeTrust(value) {
  return ['trusted', 'untrusted', 'unknown', 'expired', 'revoked', 'not-assessed'].includes(value)
    ? value : 'not-assessed';
}

function normalizeScene(value) {
  if (value === 'independent-support') return 'corroborated';
  if (value === 'independent-contradiction') return 'contradicted';
  return 'unverified';
}

function normalizeHistory(history = []) {
  if (history.includes('ai-generated')) return 'declared-ai-generated';
  if (history.includes('camera-capture')) return 'declared-camera-capture';
  if (history.length > 0) return 'declared-edits';
  return 'not-declared';
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) {
  for (const fixture of cases) {
    assert.deepEqual(classify(fixture.input), fixture.expected, `fixture failed: ${fixture.id}`);
  }
  console.log(JSON.stringify({ ok: true, fixtureCount: cases.length, cases: cases.map(({ id }) => id) }, null, 2));
}
