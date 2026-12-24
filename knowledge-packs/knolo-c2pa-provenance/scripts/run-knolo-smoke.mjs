import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [configPath, cliBin, mcpBin, exportedImage, evidenceDir] = process.argv.slice(2);
if (!configPath || !cliBin || !mcpBin || !exportedImage || !evidenceDir) {
  throw new Error('Usage: node scripts/run-knolo-smoke.mjs <mcp-config> <knolo-bin> <knolo-mcp-bin> <exported-skills.v5> <evidence-dir>');
}
await mkdir(evidenceDir, { recursive: true });
const config = JSON.parse(await readFile(configPath, 'utf8'));
assert.ok(Array.isArray(config.mounts) && config.mounts.length > 0, 'MCP config must include a mount');
const mount = config.mounts.find((item) => item.id === 'skills') ?? config.mounts[0];
const imagePath = mount.path;
const auditDir = config.auditDir ?? path.join(path.dirname(imagePath), 'audit');

function runCli(args) {
  const result = spawnSync(cliBin, args, { encoding: 'utf8', env: process.env });
  if (result.status !== 0) {
    throw new Error(`knolo ${args.join(' ')} failed (${result.status})\n${result.stdout}\n${result.stderr}`);
  }
  return result.stdout.trim();
}

function startMcp() {
  const child = spawn(mcpBin, ['--config', configPath], {
    env: process.env,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  let buffer = '';
  let stderr = '';
  const pending = new Map();
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  child.stdout.on('data', (chunk) => {
    buffer += chunk;
    for (;;) {
      const newline = buffer.indexOf('\n');
      if (newline < 0) break;
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (!line) continue;
      let message;
      try { message = JSON.parse(line); } catch { continue; }
      if (message.id !== undefined && pending.has(message.id)) {
        const entry = pending.get(message.id);
        pending.delete(message.id);
        clearTimeout(entry.timer);
        if (message.error) entry.reject(new Error(JSON.stringify(message.error)));
        else entry.resolve(message);
      }
    }
  });
  child.on('exit', (code) => {
    for (const [id, entry] of pending) {
      clearTimeout(entry.timer);
      entry.reject(new Error(`MCP exited (${code}). ${stderr}`));
      pending.delete(id);
    }
  });
  let nextId = 1;
  function request(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Timed out waiting for MCP ${method}. ${stderr}`));
      }, 30000);
      pending.set(id, { resolve, reject, timer });
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });
  }
  function notify(method, params = {}) {
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, params })}\n`);
  }
  return { child, request, notify };
}

let server;
try {
  server = startMcp();
  const initialized = await server.request('initialize', {
    protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'c2pa-provenance-pack-smoke', version: '1.0.0' },
  });
  assert.equal(initialized.result.protocolVersion, '2025-11-25');
  server.notify('notifications/initialized');
  const tools = await server.request('tools/list');
  const toolNames = tools.result.tools.map((tool) => tool.name);
  for (const required of ['knolo_search', 'knolo_get', 'knolo_verify', 'knolo_status']) {
    assert.ok(toolNames.includes(required), `MCP server missing ${required}`);
  }

  const searched = await server.request('tools/call', {
    name: 'knolo_search',
    arguments: { query: 'C2PA manifest provenance signature', imageIds: [mount.id], limit: 5 },
  });
  assert.notEqual(searched.result.isError, true, JSON.stringify(searched.result));
  const payload = searched.result.structuredContent;
  assert.ok(payload?.hits?.length, 'C2PA knowledge search returned no hits');
  assert.ok(payload?.receipts?.length, 'Search did not return a receipt');
  const receiptId = payload.receipts[0].receiptId;
  assert.match(receiptId, /^qr_/);

  const hit = payload.hits[0];
  const loaded = await server.request('tools/call', {
    name: 'knolo_get',
    arguments: { imageId: hit.imageId, objectId: hit.objectId, stateRoot: hit.stateRoot },
  });
  assert.notEqual(loaded.result.isError, true, JSON.stringify(loaded.result));
  assert.ok(loaded.result.structuredContent?.content, 'knolo_get returned no content');

  const verified = await server.request('tools/call', { name: 'knolo_verify', arguments: { imageId: mount.id } });
  assert.notEqual(verified.result.isError, true, JSON.stringify(verified.result));
  assert.equal(verified.result.structuredContent?.results?.[0]?.valid, true);

  const status = await server.request('tools/call', { name: 'knolo_status', arguments: {} });
  assert.notEqual(status.result.isError, true, JSON.stringify(status.result));
  assert.equal(status.result.structuredContent?.mounts?.[0]?.stateRoot, hit.stateRoot);

  // A unique output path makes this workflow re-runnable without overwriting a prior receipt.
  const receiptPath = path.join(evidenceDir, `c2pa-search-${receiptId}.receipt.json`);
  const exportStdout = runCli(['receipt', 'export', receiptId, '--config', configPath, '--out', receiptPath]);
  const verifyStdout = runCli(['receipt', 'verify', receiptPath, '--pack', exportedImage]);
  const citeStdout = runCli(['receipt', 'cite', receiptPath, '--pack', exportedImage]);
  const verify = JSON.parse(verifyStdout);
  const cite = JSON.parse(citeStdout);
  assert.equal(verify.ok, true, 'receipt verify did not return ok:true');
  assert.equal(cite.version, 'knolo-verified-answer-v1');

  const pinsPath = path.join(path.dirname(imagePath), 'pins.json');
  const pins = JSON.parse(await readFile(pinsPath, 'utf8'));
  const skillPin = pins.scopes.skills;
  assert.ok(skillPin?.sha256 && skillPin?.stateRoot, 'pins.json missing skills sha256/stateRoot');
  const exported = await readFile(exportedImage);
  const built = await readFile(imagePath);
  assert.deepEqual(exported, built, 'exported image bytes differ from built image');
  const exportedFiles = await readdir(path.dirname(exportedImage));
  assert.ok(exportedFiles.includes('skills.v5'));
  assert.ok(!exportedFiles.some((name) => /memory|transcripts/i.test(name)), 'private scopes found in export');

  const proof = {
    ok: true,
    packages: { box: '0.1.4', mcp: '0.2.6', cli: '6.2.13' },
    pin: { sha256: skillPin.sha256, stateRoot: skillPin.stateRoot },
    receiptId,
    receiptBundle: path.basename(receiptPath),
    verify,
    cite,
    mcpChecks: { tools: toolNames, searchHitCount: payload.hits.length, get: true, verify: true, status: true },
    exportByteMatch: true,
    privateScopesExcluded: true,
    receiptExportStdout: exportStdout,
    auditDir,
  };
  await writeFile(path.join(evidenceDir, 'pin.json'), `${JSON.stringify(proof.pin, null, 2)}\n`);
  await writeFile(path.join(evidenceDir, 'verify.json'), `${JSON.stringify(verify, null, 2)}\n`);
  await writeFile(path.join(evidenceDir, 'cite.json'), `${JSON.stringify(cite, null, 2)}\n`);
  await writeFile(path.join(evidenceDir, 'verification.json'), `${JSON.stringify(proof, null, 2)}\n`);
  console.log(JSON.stringify(proof, null, 2));
} finally {
  if (server?.child && server.child.exitCode === null) server.child.kill('SIGTERM');
}
