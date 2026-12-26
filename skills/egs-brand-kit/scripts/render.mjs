#!/usr/bin/env node
// Render one EGS post (announcement, quiz or poster) to PNG.
//
//   node scripts/render.mjs <data.json> [out.png]
//
// Needs Node 18+, `npm install` in the skill folder once (or a global Playwright)
// and Google Chrome, Microsoft Edge or Playwright's own Chromium. Exits non-zero if the text does not fit.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SIZES = {
  square: [1080, 1080], // Facebook / Instagram feed
  portrait: [1080, 1350], // Facebook / Instagram feed, taller
  story: [1080, 1920], // Story, Reels cover, WhatsApp status
  landscape: [1200, 630], // Link preview, Telegram, Facebook event cover
};

const here = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.join(here, '..', 'templates');

const [, , dataPath, outArg] = process.argv;
if (!dataPath) {
  console.error('Usage: node scripts/render.mjs <data.json> [out.png]');
  process.exit(2);
}
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8').replace(/^\uFEFF/, '')); // Windows editors add a BOM
const size = SIZES[data.size] ? data.size : 'square';
data.size = size;
const [width, height] = SIZES[size];
const out = path.resolve(outArg || dataPath.replace(/\.json$/i, '') + '.png');
fs.mkdirSync(path.dirname(out), { recursive: true });

// The page sits next to brand.css so its relative asset paths resolve.
const template = fs.readFileSync(path.join(templateDir, 'post.html'), 'utf8');
const json = JSON.stringify(data).replace(/</g, '\\u003c');
const tmp = path.join(templateDir, `.render-${process.pid}-${Date.now()}.html`);
fs.writeFileSync(tmp, template.replace('/*__DATA__*/null', json));

async function loadPlaywright() {
  // PLAYWRIGHT_PATH: a folder that holds node_modules/playwright, or the package folder itself.
  if (process.env.PLAYWRIGHT_PATH) {
    try { return createRequire(path.join(path.resolve(process.env.PLAYWRIGHT_PATH), 'noop.js'))(fs.existsSync(path.join(process.env.PLAYWRIGHT_PATH, 'package.json')) ? path.resolve(process.env.PLAYWRIGHT_PATH) : 'playwright'); } catch {}
  }
  try { return await import('playwright'); } catch {}
  try { return await import('playwright-core'); } catch {}
  try {
    const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
    return createRequire(path.join(root, 'noop.js'))('playwright');
  } catch {}
  const versions = path.join(os.homedir(), '.nvm/versions/node');
  for (const v of fs.existsSync(versions) ? fs.readdirSync(versions) : []) {
    try { return createRequire(path.join(versions, v, 'lib/node_modules/noop.js'))('playwright'); } catch {}
  }
  return null;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((p) => fs.existsSync(p));
  if (found) return found;
  // Anything else named like Chrome on PATH (cloud sandboxes, Linux distros).
  for (const name of ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'chrome']) {
    try {
      const hit = execFileSync('which', [name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      if (hit) return hit;
    } catch {}
  }
  return null;
}

// Root (as in most cloud and container sandboxes) cannot start Chrome's own sandbox.
const isRoot = typeof process.getuid === 'function' && process.getuid() === 0;

let result = { overflow: false, scale: 1 };
try {
  const pw = await loadPlaywright();
  if (pw) {
    // Playwright's own Chromium first; if its download is missing, the installed Chrome.
    let browser;
    try { browser = await pw.chromium.launch({ args: isRoot ? ['--no-sandbox'] : [] }); } catch (error) {
      const chrome = findChrome();
      if (!chrome) throw error;
      browser = await pw.chromium.launch({ executablePath: chrome, args: isRoot ? ['--no-sandbox'] : [] });
    }
    try {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(tmp).href);
      await page.waitForFunction(() => window.__egsReady === true, null, { timeout: 15000 });
      result = await page.evaluate(() => ({ overflow: window.__egsOverflow, scale: window.__egsScale }));
      await page.screenshot({ path: out });
    } finally {
      // Chrome sometimes hangs on closing; the image is already saved then.
      await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
    }
  } else {
    const chrome = findChrome();
    if (!chrome) throw new Error('No browser found. Install Google Chrome (or set CHROME_PATH) and run "npm install" in the skill folder.');
    execFileSync(chrome, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      ...(isRoot ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
      `--window-size=${width},${height}`, '--virtual-time-budget=4000', `--screenshot=${out}`, pathToFileURL(tmp).href,
    ], { stdio: 'ignore' });
    console.warn('Rendered with Chrome CLI: the fit result is not reported here. A red "TEXT DOES NOT FIT" bar on the image means it overflowed.');
  }
} finally {
  fs.rmSync(tmp, { force: true });
}

console.log(JSON.stringify({ out, size, width, height, scale: result.scale, overflow: result.overflow }));
if (result.overflow) {
  console.error('Text does not fit even at the smallest scale: shorten it or use a taller size (portrait / story).');
  process.exit(3);
}
process.exit(0);
