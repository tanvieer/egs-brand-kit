#!/usr/bin/env node
// Build dist/egs-brand-kit-v<version>.zip: the skill folder alone, ready to
// upload to claude.ai (Settings > Capabilities > Skills) or any agent that
// installs skills from a zip.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const version = fs.readFileSync(path.join(root, 'skills', 'egs-brand-kit', 'VERSION'), 'utf8').trim();
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
const zip = path.join(dist, `egs-brand-kit-v${version}.zip`);
fs.rmSync(zip, { force: true });
execFileSync('zip', ['-qr', zip, 'egs-brand-kit', '-x', '*.png', '*/.render-*', '*/.slides-*', '*/.DS_Store', '*/.last-update-check', '*/.venv/*', '*/node_modules/*', '*/__pycache__/*'], { cwd: path.join(root, 'skills'), stdio: 'inherit' });
console.log(zip);
