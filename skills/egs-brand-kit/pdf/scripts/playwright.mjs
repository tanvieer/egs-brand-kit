// Playwright from the skill's own node_modules (npm install in the skill folder),
// or the globally installed one, whichever Node version it belongs to.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

function playwright() {
  if (!process.env.PLAYWRIGHT_PATH) { try { return createRequire(import.meta.url)('playwright-core'); } catch { /* not installed here */ } }
  const versions = join(homedir(), '.nvm/versions/node');
  const roots = [process.env.PLAYWRIGHT_PATH && dirname(process.env.PLAYWRIGHT_PATH)];
  try { roots.push(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim()); } catch { /* no npm */ }
  if (existsSync(versions)) for (const v of readdirSync(versions)) roots.push(join(versions, v, 'lib/node_modules'));
  const found = roots.filter(Boolean).find((root) => existsSync(join(root, 'playwright/package.json')));
  if (!found) throw new Error('Playwright not found. Run "npm install" in the skill folder (or set PLAYWRIGHT_PATH).');
  return createRequire(join(found, 'playwright/package.json'))('playwright');
}

// Playwright's own Chromium, or the installed Google Chrome or Microsoft Edge.
export const launch = async () => {
  const { chromium } = playwright();
  return chromium.launch().catch(() => chromium.launch({ channel: 'chrome' })).catch(() => chromium.launch({ channel: 'msedge' }));
};
