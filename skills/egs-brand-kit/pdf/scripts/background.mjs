#!/usr/bin/env node
// Makes assets/background.jpg (the page behind the text: ivory, gold glow, faint
// logo) and assets/logo-head.jpg from assets/logo.svg. One shared picture draws
// about ten times faster on a phone than the transparent vector logo.
// Run it only when the logo or the page colours change: node background.mjs
import { writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './playwright.mjs';

const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const browser = await launch();
async function shot(name, width, height, scale, html) {
  const file = join(assets, `.${name}.html`);
  writeFileSync(file, `<!doctype html><style>*{margin:0;box-sizing:border-box}body{width:${width}mm;height:${height}mm;overflow:hidden;position:relative}</style>${html}`);
  const tab = await browser.newPage({ viewport: { width: Math.round(width / 25.4 * 96), height: Math.round(height / 25.4 * 96) }, deviceScaleFactor: scale });
  await tab.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  await tab.screenshot({ path: join(assets, `${name}.jpg`), type: 'jpeg', quality: 82 });
  rmSync(file);
}
await shot('background', 210, 297, 1.4, '<body style="background:radial-gradient(circle at 100% 0,rgba(242,201,76,.24),rgba(242,201,76,0) 80mm),#fffbf0"><img src="logo.svg" style="position:absolute;left:7mm;top:50.5mm;width:196mm;height:196mm;opacity:.105">');
await shot('logo-head', 12, 12, 5, '<body style="background:#fffbf0"><img src="logo.svg" style="width:12mm;height:12mm">');
await browser.close();
