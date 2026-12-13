#!/usr/bin/env node
// Compare the installed EGS brand kit with the newest GitHub release.
// Prints one JSON line and always exits 0, so it never blocks a post.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'tanvieer/egs-brand-kit';
const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const current = fs.readFileSync(path.join(skillDir, 'VERSION'), 'utf8').trim();

const parse = (v) => String(v).replace(/^v/, '').split('.').map((n) => Number.parseInt(n, 10) || 0);
const newer = (a, b) => {
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
};

function howToUpdate() {
  // A git checkout (or a folder inside one) updates with git pull.
  for (let dir = skillDir, i = 0; i < 4; i += 1, dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, '.git'))) return `git -C "${dir}" pull`;
  }
  if (skillDir.includes(`${path.sep}plugins${path.sep}`)) return 'Claude Code: /plugin marketplace update egs-brand-kit';
  return `npx skills add ${REPO}  (or download the newest zip from https://github.com/${REPO}/releases/latest)`;
}

const out = { current, latest: null, updateAvailable: false };
try {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'egs-brand-kit-update-check' },
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const release = await res.json();
  out.latest = String(release.tag_name || '').replace(/^v/, '') || null;
  out.updateAvailable = Boolean(out.latest && newer(out.latest, current));
  if (out.updateAvailable) {
    out.howToUpdate = howToUpdate();
    out.releaseNotes = release.html_url;
  }
} catch (error) {
  out.note = `Could not check for updates (${error.message}); using the installed version.`;
}
console.log(JSON.stringify(out));
