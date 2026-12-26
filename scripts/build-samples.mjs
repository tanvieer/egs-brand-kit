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
// The PDF example, first page as a picture. The picture needs pdftoppm (poppler).
const pdf = path.join(os.tmpdir(), `egs-material-${process.pid}.pdf`);
try {
  execFileSync(process.execPath, [path.join(skill, 'pdf', 'scripts', 'render.mjs'), path.join(examples, 'material.html'), pdf], { encoding: 'utf8', stdio: 'pipe' });
  console.log('ok   material.html');
  if (!check) {
    try { execFileSync('pdftoppm', ['-r', '110', '-f', '1', '-singlefile', '-png', pdf, path.join(outDir, 'material')]); }
    catch { console.log('     no pdftoppm: docs/samples/material.png not changed'); }
  }
} catch (error) {
  failed += 1;
  console.error(`FAIL material.html\n${error.stderr || error.message}`);
} finally {
  fs.rmSync(pdf, { force: true });
}
if (check) fs.rmSync(outDir, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
