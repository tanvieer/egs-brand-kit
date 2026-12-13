#!/usr/bin/env node
// Render every example into docs/samples (the README gallery).
//   node scripts/build-samples.mjs          render all
//   node scripts/build-samples.mjs --check  render to a temp folder; fail on any overflow
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'egs-brand-kit');
const examples = path.join(skill, 'examples');
const check = process.argv.includes('--check');
const outDir = check ? fs.mkdtempSync(path.join(os.tmpdir(), 'egs-samples-')) : path.join(root, 'docs', 'samples');
fs.mkdirSync(outDir, { recursive: true });

let failed = 0;
for (const file of fs.readdirSync(examples).filter((f) => f.endsWith('.json')).sort()) {
  const out = path.join(outDir, file.replace(/\.json$/, '.png'));
  try {
    const line = execFileSync(process.execPath, [path.join(skill, 'scripts', 'render.mjs'), path.join(examples, file), out], { encoding: 'utf8' });
    const result = JSON.parse(line.trim().split('\n').pop());
    console.log(`ok   ${file}  ${result.width}x${result.height}  scale ${result.scale}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${file}\n${error.stderr || error.message}`);
  }
}
if (check) fs.rmSync(outDir, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
