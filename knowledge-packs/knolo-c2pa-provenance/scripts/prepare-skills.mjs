import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = process.argv[2];
if (!outputDir) throw new Error('Usage: node scripts/prepare-skills.mjs <output-skills-root>');
const source = await readFile(path.join(root, 'SKILL.md'), 'utf8');
const destination = path.join(outputDir, 'c2pa-provenance');
await mkdir(destination, { recursive: true });
await writeFile(path.join(destination, 'SKILL.md'), source.endsWith('\n') ? source : `${source}\n`);
console.log(JSON.stringify({ ok: true, skill: path.join(destination, 'SKILL.md'), bytes: Buffer.byteLength(source) }, null, 2));
