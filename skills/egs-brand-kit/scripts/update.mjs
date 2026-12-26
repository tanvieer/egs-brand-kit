#!/usr/bin/env node
// Once a day: is there a newer release? If so, put it in place of this copy.
//
//   node scripts/update.mjs           the automatic check, does nothing the second time on one day
//   node scripts/update.mjs --force   check now
//
// The last line starts with "updated", "current", "skipped" or "failed". It always
// exits 0: without internet the installed version simply keeps working.
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = 'https://github.com/tanvieer/egs-brand-kit';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8').trim();
const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
};

function unzip(zip, dir) {
  // Windows 10+ and macOS have a tar that reads zip files; elsewhere use unzip.
  if (process.platform === 'win32') execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', zip, '-C', dir]);
  else if (process.platform === 'darwin') execFileSync('/usr/bin/tar', ['-xf', zip, '-C', dir]);
  else execFileSync('unzip', ['-q', zip, '-d', dir]);
}

export async function update({ skill = SKILL, repo = REPO, force = false } = {}) {
  // A git clone or a Claude Code plugin has its own way to update.
  const real = fs.realpathSync(skill);
  for (let d = real; d !== path.dirname(d); d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, '.git'))) return 'skipped: this copy is a git clone, use git pull';
  }
  if (/[\\/]\.claude[\\/]plugins[\\/]/.test(real)) return 'skipped: Claude Code updates its plugins';

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const stamp = path.join(skill, '.last-update-check');
  if (!force && fs.existsSync(stamp) && read(stamp) === today) return 'skipped: already checked today';

  const have = read(skill, 'VERSION');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'egs-brand-kit-'));
  try {
    fs.writeFileSync(stamp, today);
    const page = await fetch(`${repo}/releases/latest`, { signal: AbortSignal.timeout(15000) });
    const latest = (page.url.match(/\/releases\/tag\/v(\d+\.\d+\.\d+)$/) || [])[1];
    if (!page.ok || !latest) throw new Error(`no release found (HTTP ${page.status})`);
    if (!newer(latest, have)) return `current: ${have} is the latest version`;

    const file = await fetch(`${repo}/releases/download/v${latest}/egs-brand-kit-v${latest}.zip`, { signal: AbortSignal.timeout(120000) });
    if (!file.ok) throw new Error(`download failed (HTTP ${file.status})`);
    const zip = path.join(tmp, 'new.zip');
    fs.writeFileSync(zip, Buffer.from(await file.arrayBuffer()));
    unzip(zip, tmp);
    const fresh = path.join(tmp, 'egs-brand-kit');
    if (read(fresh, 'VERSION') !== latest || !fs.existsSync(path.join(fresh, 'SKILL.md'))) throw new Error('the download is not complete');

    // Replace what the release brings; node_modules and .venv stay. Any error puts the old files back.
    const old = path.join(tmp, 'old');
    fs.mkdirSync(old);
    const names = fs.readdirSync(fresh);
    for (const n of names) if (fs.existsSync(path.join(skill, n))) fs.cpSync(path.join(skill, n), path.join(old, n), { recursive: true });
    const put = (from, n) => {
      fs.rmSync(path.join(skill, n), { recursive: true, force: true });
      if (fs.existsSync(path.join(from, n))) fs.cpSync(path.join(from, n), path.join(skill, n), { recursive: true });
    };
    try {
      for (const n of names) put(fresh, n);
      execSync('npm install --no-audit --no-fund --ignore-scripts', { cwd: skill, stdio: 'pipe' });
    } catch (error) {
      for (const n of names) put(old, n);
      throw error;
    }
    return `updated: ${have} to ${latest}. Read SKILL.md again before you go on`;
  } catch (error) {
    return `failed: ${String(error.message).split('\n')[0]}. Go on with version ${have}`;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  console.log(await update({ force: process.argv.includes('--force') }));
}
