#!/usr/bin/env node
// Tests the daily update of the skill against a local server, never GitHub.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { update } from '../skills/egs-brand-kit/scripts/update.mjs';

const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'egs-brand-kit');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'egs-update-test-'));
const copy = (to) => fs.cpSync(source, to, { recursive: true, filter: (f) => !/[\\/](node_modules|\.venv|__pycache__)$/.test(f) });
const pack = (cwd, zip) => (process.platform === 'win32'
  ? execFileSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-a', '-cf', zip, 'egs-brand-kit'], { cwd })
  : execFileSync('zip', ['-qr', zip, 'egs-brand-kit'], { cwd }));

const skill = path.join(tmp, 'skills', 'egs-brand-kit');
copy(skill);
const have = fs.readFileSync(path.join(skill, 'VERSION'), 'utf8').trim();
fs.mkdirSync(path.join(skill, '.venv'));
fs.writeFileSync(path.join(skill, 'scripts', 'obsolete.mjs'), '');

const release = (version, change = () => {}) => {
  const dir = path.join(tmp, version);
  const fresh = path.join(dir, 'egs-brand-kit');
  copy(fresh);
  fs.writeFileSync(path.join(fresh, 'VERSION'), `${version}\n`);
  change(fresh);
  pack(dir, path.join(dir, 'new.zip'));
};
release('99.0.0', (d) => fs.appendFileSync(path.join(d, 'SKILL.md'), '\nNEW\n'));
release('99.1.0', (d) => fs.writeFileSync(path.join(d, 'package.json'), 'broken'));

let latest = have;
let hits = 0;
const server = http.createServer((req, res) => {
  hits += 1;
  if (req.url === '/releases/latest') { res.writeHead(302, { location: `/releases/tag/v${latest}` }); res.end(); }
  else if (req.url.startsWith('/releases/tag/')) res.end('ok');
  else fs.createReadStream(path.join(tmp, latest, 'new.zip')).pipe(res);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const repo = `http://127.0.0.1:${server.address().port}`;
const version = () => fs.readFileSync(path.join(skill, 'VERSION'), 'utf8').trim();

try {
  assert.match(await update({ skill, repo }), /^current/);
  hits = 0;
  latest = '99.0.0';
  assert.match(await update({ skill, repo }), /^skipped: already/, 'only once a day');
  assert.equal(hits, 0, 'no request the second time');
  fs.writeFileSync(path.join(skill, '.last-update-check'), '2000-01-01');
  assert.match(await update({ skill, repo }), /^updated/, 'next day');
  assert.equal(version(), '99.0.0');
  assert.match(fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8'), /NEW/);
  assert.ok(fs.existsSync(path.join(skill, '.venv')), '.venv stays');
  assert.ok(fs.existsSync(path.join(skill, 'node_modules', 'playwright-core')), 'packages installed');
  assert.ok(!fs.existsSync(path.join(skill, 'scripts', 'obsolete.mjs')), 'old files go');
  latest = '99.1.0';
  assert.match(await update({ skill, repo, force: true }), /^failed/, 'broken release');
  assert.equal(version(), '99.0.0', 'old version is back');
  JSON.parse(fs.readFileSync(path.join(skill, 'package.json'), 'utf8'));
  assert.match(await update({ skill, repo: 'http://127.0.0.1:1', force: true }), /^failed/, 'no internet');
  assert.match(await update({ skill: source, repo }), /^skipped: this copy is a git clone/);
  console.log('ok: daily update');
} finally {
  server.close();
  server.closeAllConnections?.();
  fs.rmSync(tmp, { recursive: true, force: true });
}
