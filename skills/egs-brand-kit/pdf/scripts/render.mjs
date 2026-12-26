#!/usr/bin/env node
// EGS material (A4 PDF) in the EGS website theme.
//
//   node render.mjs <material.html> <out.pdf> [<material.html> <out.pdf> ...]
//
// <material.html> starts with one JSON comment, then plain HTML (see SKILL.md):
//   <!-- {"title":"Konjunktiv II","eyebrow":"Grammatik","level":"A2","sub":"..."} -->
// The frame (background logo, header, footer, QR) is drawn once and shared by
// every page, so the file stays small.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './playwright.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, '..', 'assets');
const args = process.argv.slice(2);
if (!args.length || args.length % 2) { console.error('Usage: node render.mjs <material.html> <out.pdf> [<material.html> <out.pdf> ...]'); process.exit(2); }

const { PDFDocument, PDFName, PDFString } = createRequire(import.meta.url)('pdf-lib');

const LINE = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const QR_URL = 'https://linktr.ee/egsbd';
const LINKS = [
  ['https://www.egsbd.org', 'egsbd.org', `<g ${LINE}><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c5 5.4 5 13.6 0 19M12 2.5c-5 5.4-5 13.6 0 19"/></g>`],
  ['https://www.facebook.com/esogermanshikhi', 'fb/esogermanshikhi', '<path fill="currentColor" d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.19 2.24.19v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99A10 10 0 0 0 22 12z"/>'],
  ['https://www.instagram.com/esogermanshikhi', 'ig/esogermanshikhi', `<g ${LINE}><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.3"/></g><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/>`],
  ['https://t.me/+MMwH5QZbOEU5ZTVl', 'Telegram group: t.me/+MMwH5QZbOEU5ZTVl', `<g ${LINE}><path d="M21.5 3.5 2.5 11l6.2 2.4L18 6.8l-7 8v5.7l3.3-3.8 4.2 3.1z"/></g>`],
];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const browser = await launch();

async function render(srcArg, outArg) {
  const source = readFileSync(srcArg, 'utf8').replace(/^\uFEFF/, '');
  const head = /^\s*<!--\s*(\{[\s\S]*?\})\s*-->/.exec(source);
  if (!head) throw new Error(srcArg + ': the file must start with <!-- {"title":"…","level":"…"} -->');
  const meta = JSON.parse(head[1]);
  let body = source.slice(head[0].length);
  // Tables get their rounded frame, a repeating head row and a size that fits their columns.
  body = body.replace(/<table([^>]*)>([\s\S]*?)<\/table>/g, (_, attrs, inner) => {
    const rows = inner.match(/<tr[\s\S]*?<\/tr>/g) || [];
    const columns = Math.max(1, ...rows.map((row) => [...row.matchAll(/<t[dh]([^>]*)>/g)].reduce((n, m) => n + Number(/colspan="(\d+)"/.exec(m[1])?.[1] || 1), 0)));
    const first = rows[0] && !/<td/.test(rows[0]) ? rows[0] : '';
    const rest = inner.replace(/<\/?t(head|body)>/g, '').replace(first, '');
    const plain = /class="plain"/.test(attrs) ? ' plain' : '';
    return `<div class="table${plain}${columns >= 7 ? ' c7' : columns >= 4 ? ' c5' : ''}"><table>${/<colgroup[\s\S]*?<\/colgroup>/.exec(rest)?.[0] || ''}${first ? `<thead>${first}</thead>` : ''}<tbody>${rest.replace(/<colgroup[\s\S]*?<\/colgroup>/, '')}</tbody></table></div>`;
  });
  const page = (css, html) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(meta.title)}</title><link rel="stylesheet" href="theme.css"><style>${css}</style></head><body>${html}</body></html>`;
  const cssText = (s) => String(s).replace(/["\\]/g, '\\$&').replace(/\n/g, ' ');
  const textHtml = page(
    `@page { size: A4; margin: 27mm 15mm 28mm; @top-right { content: "${cssText(meta.header || meta.title)} · Seite " counter(page) " / " counter(pages); padding: 0 ${meta.level ? Math.max(17, 12 + 2.6 * meta.level.length) : 0}mm 3.6mm 0; color: #665f54; font: 500 8pt Inter, 'Hind Siliguri'; vertical-align: middle; white-space: nowrap; } }`,
    `${meta.eyebrow ? `<div class="eyebrow">${esc(meta.eyebrow)}</div>` : ''}<h1>${esc(meta.title)}</h1>${meta.sub ? `<div class="sub">${esc(meta.sub)}</div>` : ''}${body}`);
  const frameHtml = page('@page { size: A4; margin: 0; }', `<section class="frame"><img class="mark" src="background.jpg" alt=""><header class="head"><img src="logo-head.jpg" alt=""><div><strong>Eso German Shikhi</strong><span>এসো জার্মান শিখি</span></div>${meta.level ? `<div class="level">${esc(meta.level)}</div>` : ''}</header><footer class="foot"><div class="links">${LINKS.map(([url, text, icon]) => `<a href="${url}"><svg viewBox="0 0 24 24">${icon}</svg>${text}</a>`).join('')}</div><div class="motto">নিজে শিখি, অন্যকে শেখাই<small>ESTD 2019</small></div><a class="qr" href="${QR_URL}"><img src="qr-linktree.svg" alt="">linktr.ee/egsbd</a></footer><div class="strip"><i></i><i></i><i></i></div></section>`);

  const tmp = ['text', 'frame'].map((name) => join(assets, `.${name}-${process.pid}-${basename(srcArg)}.html`));
  writeFileSync(tmp[0], textHtml); writeFileSync(tmp[1], frameHtml);
  let pdfs; let frameLinks;
  try {
    pdfs = await Promise.all(tmp.map(async (path, i) => {
      const tab = await browser.newPage();
      await tab.goto(pathToFileURL(path).href, { waitUntil: 'load' });
      // A page without its logo, background or QR code must never be saved.
      const lost = await tab.evaluate(() => [...document.images].filter((img) => !img.complete || !img.naturalWidth).map((img) => img.getAttribute('src')));
      if (lost.length) throw new Error(`picture missing: ${lost.join(', ')}`);
      // All faces, also for the page number in the margin, which does not load them itself.
      await tab.evaluate(() => Promise.all([...document.fonts].map((face) => face.load())));
      if (i) frameLinks = await tab.evaluate(() => [...document.querySelectorAll('a')].map((a) => { const r = a.getBoundingClientRect(); return [a.href, r.left, r.top, r.right, r.bottom].map((v) => (typeof v === 'number' ? v * 0.75 : v)); }));
      else {
        const wide = await tab.evaluate(() => [...document.querySelectorAll('.table')].filter((t) => t.scrollWidth > t.clientWidth + 2).map((t) => t.textContent.slice(0, 60)));
        if (wide.length) { console.error(`${srcArg}: TOO WIDE: ${wide.join(' | ')}`); process.exitCode = 3; }
      }
      const file = await tab.pdf({ preferCSSPageSize: true, printBackground: true, tagged: false });
      await tab.close();
      return file;
    }));
  } finally { tmp.forEach((file) => rmSync(file, { force: true })); }

  // The shared frame goes behind the text of every page, with its links.
  const pdf = await PDFDocument.load(pdfs[0]);
  const [frame] = await pdf.embedPdf(pdfs[1]);
  await frame.embed();
  const under = pdf.context.register(pdf.context.stream('q 1 0 0 1 0 0 cm /EgsFrame Do Q\n'));
  const annots = frameLinks.map(([url, x0, y0, x1, y1]) => pdf.context.register(pdf.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x0, 841.89 - y1, x1, 841.89 - y0], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) } })));
  for (const sheet of pdf.getPages()) {
    sheet.node.normalize();
    sheet.node.setXObject(PDFName.of('EgsFrame'), frame.ref);
    sheet.node.Contents().insert(0, under);
    sheet.node.set(PDFName.of('Annots'), pdf.context.obj(annots));
  }
  // Copying the pages leaves everything unused behind.
  const clean = await PDFDocument.create();
  for (const sheet of await clean.copyPages(pdf, pdf.getPageIndices())) clean.addPage(sheet);
  clean.setTitle(`${meta.title}${meta.level ? ` (${meta.level})` : ''} – Eso German Shikhi`);
  clean.setAuthor('Eso German Shikhi (EGS)'); clean.setSubject('www.egsbd.org'); clean.setCreator('egs-brand-kit'); clean.setProducer('egs-brand-kit');
  mkdirSync(dirname(outArg), { recursive: true });
  writeFileSync(outArg, await clean.save({ useObjectStreams: true }));
  console.log(`${outArg}: ${clean.getPageCount()} pages`);
}

const jobs = [];
for (let i = 0; i < args.length; i += 2) jobs.push([args[i], args[i + 1]]);
// Three at a time keeps the computer usable.
await Promise.all([0, 1, 2].map(async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    try { await render(...job); } catch (error) { console.error(`${job[0]}: ${error.message}`); process.exitCode = 1; }
  }
}));
await browser.close();
