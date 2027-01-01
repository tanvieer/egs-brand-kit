#!/usr/bin/env node
// EGS class slides (16:9) in the EGS theme, for teaching on a shared screen: a PDF
// and the same slides as PowerPoint with transitions and click animations.
//
//   node slides.mjs <slides.html> <out.pdf>      also writes <out>.pptx next to it
//
// <slides.html> starts with one JSON comment, then one <section> per slide (see SKILL.md):
//   <!-- {"title":"Perfekt mit sein","eyebrow":"Grammatik","level":"A2","sub":"...","info":["Batch A2-14"]} -->
// The first and the last slide are made from the JSON. A slide with answers
// (li.right or class="answer") becomes two PDF pages, the question, then the solution.
// In PowerPoint it is one slide, and a click shows the solution.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LINKS, QR_URL, esc, noSoftShadows, tables } from './parts.mjs';
import { pptx } from './pptx.mjs';
import { launch } from './playwright.mjs';

const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const [srcArg, outArg, extra] = process.argv.slice(2);
if (!srcArg || extra || !/\.pdf$/i.test(outArg || '')) { console.error('Usage: node slides.mjs <slides.html> <out.pdf>'); process.exit(2); }
const { PDFDocument, PDFHexString, PDFName } = createRequire(import.meta.url)('pdf-lib');

// How much bigger than on A4 paper: normal text is 21 to 35 px of 720.
// The compact theme is for much content on one slide: 17 to 27 px.
const SIZES = { default: [2.9, 2.75, 2.6, 2.45, 2.3, 2.2, 2.1, 2, 1.9, 1.8, 1.72], compact: [2.2, 2.1, 2, 1.9, 1.8, 1.7, 1.6, 1.5, 1.4] };

const stop = (message) => { console.error(`${srcArg}: ${message}`); process.exit(1); };
const source = readFileSync(srcArg, 'utf8').replace(/^\uFEFF/, '');
const head = /^\s*<!--\s*(\{[\s\S]*?\})\s*-->/.exec(source);
if (!head) stop('the file must start with <!-- {"title":"…","level":"…"} -->');
let meta;
try { meta = JSON.parse(head[1]); } catch (error) { stop(`the JSON in the first line is wrong: ${error.message}`); }
if (!meta.title) stop('"title" is missing in the first line');
const theme = meta.theme || 'default';
if (!SIZES[theme]) stop(`unknown theme "${theme}": use "default" or "compact"`);

const body = source.slice(head[0].length).replace(/<!--[\s\S]*?-->/g, '');
const sections = [...body.matchAll(/<section([^>]*)>([\s\S]*?)<\/section>/g)];
if (!sections.length) stop('no slides: write one <section> for each slide');
if (body.replace(/<section[^>]*>[\s\S]*?<\/section>/g, '').trim()) stop('there is text outside of <section>');

// Pictures are given relative to the HTML file.
const pictures = (html) => html.replace(/(<img[^>]*\ssrc=")([^"]+)"/g, (all, start, src) => (/^(https?|data|file):/.test(src) ? all : `${start}${pathToFileURL(resolve(dirname(srcArg), src)).href}"`));

const anchors = LINKS.map(([url, label, icon]) => `<a href="${url}"><svg viewBox="0 0 24 24">${icon}</svg>${label}</a>`).join('');
const contact = `<div class="contact"><div class="links">${anchors}</div><div class="motto">নিজে শিখি, অন্যকে শেখাই<small>ESTD 2020</small></div><a class="qr" href="${QR_URL}"><img src="qr-linktree.svg" alt="">linktr.ee/egsbd</a></div>`;
// The last slide has the QR code big, for the students' phones, so not again in the footer.
const contactEnd = contact.replace(/<a class="qr"[\s\S]*?<\/a>/, '');
const scan = `<a class="scan" href="${QR_URL}"><img src="qr-linktree.svg" alt=""><strong>QR কোডটি স্ক্যান করুন</strong><span>Scannen Sie den QR-Code</span><small>linktr.ee/egsbd</small></a>`;
const low = `<div class="low">${anchors}<div class="motto">নিজে শিখি, অন্যকে শেখাই</div></div>`;

const pages = [];
const intro = (title, sub, info) => `${meta.eyebrow ? `<div class="eyebrow">${esc(meta.eyebrow)}</div>` : ''}<h1${title.length > 34 ? ' class="long"' : ''}>${esc(title)}</h1>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}${info?.length ? `<div class="info">${info.map((item) => `<span>${esc(item)}</span>`).join('')}</div>` : ''}`;
// Without a name the place stays empty, and the PDF says where it is (EGSAuthor below):
// the EGS staff panel shows the name of the signed-in staff member there.
const author = meta.author === undefined || meta.author === '' ? '<div class="author place"></div>' : meta.author ? `<div class="author"><strong>${esc(meta.author)}</strong>${meta.authorInfo ? `<span>${esc(meta.authorInfo)}</span>` : ''}</div>` : '';
pages.push({ kind: 'cover', main: intro(meta.title, meta.sub, meta.info) + author });
sections.forEach(([, attrs, inner], i) => {
  const part = /class="[^"]*\bpart\b/.test(attrs);
  const title = /<h2[^>]*>[\s\S]*?<\/h2>/.exec(inner)?.[0];
  if (!title) stop(`slide ${i + 1} has no <h2> heading`);
  const rest = pictures(tables(inner.replace(title, ''))).trim();
  const main = `${title}${rest ? `<div class="area"><div class="fit">${rest}</div></div>` : ''}`;
  const answers = !part && /class="[^"]*\b(right|answer)\b/.test(rest);
  const label = title.replace(/<[^>]+>/g, '').trim();
  if (answers) pages.push({ kind: 'ask', main, label });
  pages.push({ kind: part ? 'part' : answers ? 'show' : 'text', main, label, still: /class="[^"]*\bstill\b/.test(attrs) });
});
if (meta.end !== false) pages.push({ kind: 'end', main: `<h1>${esc(meta.end || 'Vielen Dank!')}</h1>${meta.next ? `<div class="sub">${esc(meta.next)}</div>` : ''}${author}` });

const brand = '<div><strong>Eso German Shikhi</strong><span>এসো জার্মান শিখি</span></div>';
// Compact: the heading stands in the header, the EGS name in the footer.
const inHead = (kind) => theme === 'compact' && ['text', 'ask', 'show'].includes(kind);
const heading = /<h2[^>]*>[\s\S]*?<\/h2>/;
const slides = pages.map(({ kind, main }, i) => `<div class="slide ${kind} ${theme}">${kind === 'cover' ? '<img class="big-logo" src="logo.webp" alt="">' : kind === 'end' ? scan : '<img class="bg" src="background-slide.jpg" alt="">'}
<div class="top"><img src="logo-head.jpg" alt="">${inHead(kind) ? heading.exec(main)[0] : brand}<span class="where">${kind === 'cover' ? '' : `${esc(meta.header || meta.title)} · ${i + 1} / ${pages.length}`}</span>${meta.level ? `<div class="level">${esc(meta.level)}</div>` : ''}</div>
<div class="main">${inHead(kind) ? main.replace(heading, '') : main}</div>${kind === 'cover' ? contact : kind === 'end' ? contactEnd : inHead(kind) ? low.replace('<div class="low">', '<div class="low"><strong>Eso German Shikhi</strong>') : low}<div class="strip"><i></i><i></i><i></i></div></div>`).join('\n');

// Photographs every element of every slide and says how it moves.
async function powerpoint(tab) {
  await tab.addStyleTag({ content: '.slide:not(.now) { display: none; } html, body, body.shot .slide { background: transparent !important; } body.shot * { visibility: hidden !important; } body.shot .on, body.shot .on * { visibility: visible !important; }' });
  const list = pages.map((page, i) => ({ ...page, i })).filter(({ kind }) => kind !== 'show');
  const out = [];
  for (const [n, { kind, i, label, still }] of list.entries()) {
    const slide = tab.locator('.slide').nth(i);
    // One slide at a time: a page of all slides is too tall for the browser's camera.
    await slide.evaluate((el) => { document.querySelector('.now')?.classList.remove('now'); el.classList.add('now'); });
    // Mark the elements in reading order. mode: base (always there), auto, click; answers: revealed by a click.
    const units = await slide.evaluate((el, { kind: type, still: quiet, where }) => {
      if (where) el.querySelector('.where').lastChild.textContent = where;
      const found = [];
      const add = (node, mode, effect) => { if (node) { node.dataset.unit = found.length; found.push({ mode, effect, text: node.textContent, join: /^H[34]$/.test(node.tagName) }); } };
      add(el.querySelector('.where'), 'base');
      if (type === 'cover' || type === 'end') [...el.querySelectorAll('.main > *')].forEach((node) => add(node, 'auto', 'rise'));
      else {
        add(el.querySelector('.main > h2, .top > h2'), 'base');
        for (const node of el.querySelectorAll('.fit > *')) {
          if (node.matches('ul:not(.opt), ol')) [...node.children].forEach((li) => add(li, 'click', 'wipe'));
          else if (node.matches('.table')) node.querySelectorAll('tr').forEach((row) => add(row, 'click', 'wipe'));
          else if (node.matches('.two, .cards')) [...node.children].forEach((child) => add(child, 'click', 'rise'));
          else add(node, 'click', 'rise');
        }
        const nodes = [...el.querySelectorAll('[data-unit]')];
        nodes.forEach((node) => {
          const unit = found[node.dataset.unit];
          if (type === 'ask') {
            unit.only = node.matches('div.answer, p.answer');
            unit.answer = unit.only || node.matches('.right') || Boolean(node.querySelector('.right, .answer'));
          }
          if (unit.mode === 'click' && (quiet || type === 'ask' || type === 'part')) unit.mode = 'auto';
        });
        const first = found.findIndex(({ mode }) => mode !== 'base');
        if (first > 0) found[first].mode = 'auto';
        // A small heading comes together with the first thing below it.
        found.forEach((unit, k) => { if (k && found[k - 1].join && unit.mode === 'click') unit.mode = found[k - 1].mode === 'auto' ? 'auto' : 'with'; });
      }
      return found.map((unit) => ({ ...unit, empty: !unit.text.trim() && !el.querySelector(`[data-unit="${found.indexOf(unit)}"] img`) }));
    }, { kind, still, where: kind === 'cover' ? '' : `${meta.header || meta.title} · ${n + 1} / ${list.length}` });

    const shot = async (k) => {
      const area = await slide.evaluate((el, unit) => {
        document.querySelectorAll('.on').forEach((node) => node.classList.remove('on'));
        document.body.classList.add('shot');
        const node = el.querySelector(`[data-unit="${unit}"]`); node.classList.add('on');
        const r = node.getBoundingClientRect(); const s = el.getBoundingClientRect();
        const x = Math.max(0, Math.floor(r.left - s.left) - 4); const y = Math.max(0, Math.floor(r.top - s.top) - 4);
        return { x, y, w: Math.min(1280, Math.ceil(r.right - s.left) + 4) - x, h: Math.min(720, Math.ceil(r.bottom - s.top) + 4) - y };
      }, k);
      const png = await tab.screenshot({ omitBackground: true, clip: { x: area.x, y: area.y, width: area.w, height: area.h } });
      return { ...area, png, text: units[k].text };
    };

    // The empty slide: everything except the elements.
    await slide.evaluate((el) => { document.body.classList.remove('shot'); el.querySelectorAll('[data-unit]').forEach((node) => { node.style.visibility = 'hidden'; }); });
    const background = await tab.screenshot({ type: 'jpeg', quality: 88 });
    await slide.evaluate((el) => el.querySelectorAll('[data-unit]').forEach((node) => { node.style.visibility = ''; }));

    const pictures = []; const steps = []; const asked = [];
    const put = async (k) => pictures.push(await shot(k)) - 1;
    const auto = { auto: true, effects: [] };
    for (const [k, unit] of units.entries()) {
      if (unit.empty) continue;
      const picture = await put(k); asked[k] = picture;
      if (unit.mode === 'auto') auto.effects.push({ picture, effect: unit.effect, delay: 60 * auto.effects.length });
      if (unit.mode === 'click') steps.push({ effects: [{ picture, effect: unit.effect }] });
      if (unit.mode === 'with') steps.at(-1).effects.push({ picture, effect: unit.effect, delay: 60 });
    }
    if (auto.effects.length) steps.unshift(auto);
    if (kind === 'ask') {
      await slide.evaluate((el) => el.classList.replace('ask', 'show'));
      let joined = false;
      for (const [k, unit] of units.entries()) {
        if (!unit.answer) continue;
        const effects = [{ picture: await put(k), effect: 'fade' }, { picture: asked[k], effect: 'out' }];
        // The explanation comes with the answer right above it.
        if (unit.only && joined) steps.at(-1).effects.push(...effects.map((item) => ({ ...item, delay: 150 }))); else steps.push({ effects });
        joined = !unit.only;
      }
    }
    const links = kind !== 'cover' && kind !== 'end' ? [] : await slide.evaluate((el) => [...el.querySelectorAll('.contact a, a.scan')].map((a) => { const r = a.getBoundingClientRect(); const s = el.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, url: a.href }; }));
    out.push({ name: label || meta.title, transition: kind === 'part' ? 'push' : 'fade', background, pictures, links, steps });
  }
  return out;
}

const tmp = join(assets, `.slides-${process.pid}.html`);
writeFileSync(tmp, `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(meta.title)}</title><link rel="stylesheet" href="theme.css"><link rel="stylesheet" href="slides.css"></head><body>${slides}</body></html>`);
const browser = await launch();
try {
  const tab = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  await tab.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  const lost = await tab.evaluate(() => [...document.images].filter((img) => !img.complete || !img.naturalWidth).map((img) => img.getAttribute('src')));
  if (lost.length) throw new Error(`picture missing: ${[...new Set(lost)].join(', ')}`);
  await tab.evaluate(() => Promise.all([...document.fonts].map((face) => face.load())));
  const soft = await tab.evaluate(noSoftShadows);
  if (soft) console.log(`${srcArg}: ${soft} soft shadows left out, Preview on the Mac shows them as grey squares`);
  // The biggest text size that fits, slide by slide, then the space that is left goes between the lines.
  const { full, empty } = await tab.evaluate((sizes) => {
    const empty = [];
    const full = [...document.querySelectorAll('.slide')].flatMap((slide, i) => {
    const main = slide.querySelector('.main');
    const fit = slide.querySelector('.fit');
    const area = slide.querySelector('.area');
    const fits = () => main.scrollHeight <= main.clientHeight + 1 && main.scrollWidth <= main.clientWidth + 1
      && (!fit || slide.classList.contains('part') || fit.getBoundingClientRect().height <= area.getBoundingClientRect().height + 1)
      && [...slide.querySelectorAll('.table, .fit li, .fit td, .cards > div')].every((el) => el.scrollWidth <= el.clientWidth + 2);
    if (!fit) {
      // First, last and part slides: a long title gets smaller.
      const title = slide.querySelector('.main h1, .main h2');
      for (let size = parseFloat(getComputedStyle(title).fontSize); !fits(); size -= 4) { if (size < 38) return [i]; title.style.fontSize = `${size}px`; }
      return [];
    }
    slide.querySelectorAll('ul.cols').forEach((list) => list.style.setProperty('--rows', Math.ceil(list.children.length / 2)));
    // Lines that break: a little smaller text without them reads better.
    const breaks = () => [...fit.querySelectorAll('li, td, th, h4, .answer')].reduce((sum, el) => {
      const style = getComputedStyle(el);
      return sum + Math.max(0, Math.round((el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / parseFloat(style.lineHeight)) - 1);
    }, 0);
    const tries = sizes.filter((size) => { fit.style.zoom = size; return fits(); }).map((size) => { fit.style.zoom = size; return { size, breaks: breaks() }; });
    if (!tries.length) return [i];
    // Long sentences break anyway: then the text stays big.
    fit.style.zoom = (tries.find(({ size, breaks: n }) => n === 0 && size >= tries[0].size * 0.74) || tries[0]).size;
    let low = 0; let high = 2;
    const air = (value) => { fit.style.setProperty('--air', value); return fits(); };
    for (let n = 0; n < 8; n += 1) { const middle = (low + high) / 2; if (air(middle)) low = middle; else high = middle; }
    air(low);
    if (!slide.classList.contains('part') && !slide.classList.contains('ask') && fit.getBoundingClientRect().height < area.getBoundingClientRect().height * 0.7) empty.push(i);
    return [];
    });
    return { full, empty };
  }, SIZES[theme]);
  if (full.length) {
    process.exitCode = 3;
    throw new Error(`TOO MUCH FOR ONE SLIDE, nothing saved: ${full.map((i) => `"${pages[i].label || meta.title}"`).join(', ')}. Shorten it or split it into two slides.`);
  }
  if (empty.length) console.log(`MUCH EMPTY SPACE: ${empty.map((i) => `page ${i + 1} (${pages[i].label})`).join(', ')}. Add examples or join it with the next slide.`);
  const pdf = await PDFDocument.load(await tab.pdf({ preferCSSPageSize: true, printBackground: true, tagged: false }));
  if (pdf.getPageCount() !== pages.length) throw new Error(`${pdf.getPageCount()} pages instead of ${pages.length}`);
  pdf.setTitle(`${meta.title}${meta.level ? ` (${meta.level})` : ''} – Eso German Shikhi`);
  pdf.setAuthor('Eso German Shikhi (EGS)'); pdf.setSubject('www.egsbd.org'); pdf.setCreator('egs-brand-kit'); pdf.setProducer('egs-brand-kit');
  // Parts of the page, from its top left corner. EGS portal: apps/staff_panel/src/pdfAuthor.js.
  const places = await tab.evaluate(() => [...document.querySelectorAll('.slide')].flatMap((slide, i) => [...slide.querySelectorAll('.author.place')].map((el) => {
    const r = el.getBoundingClientRect(); const s = slide.getBoundingClientRect(); const part = (value) => Math.round(value * 1e4) / 1e4;
    return { page: i + 1, x: part((r.left - s.left) / s.width), y: part((r.top - s.top) / s.height), w: part(r.width / s.width), h: part(r.height / s.height) };
  })));
  if (places.length) pdf.getInfoDict().set(PDFName.of('EGSAuthor'), PDFHexString.fromText(JSON.stringify(places)));
  const slidesOut = await powerpoint(tab);
  const pptOut = outArg.replace(/\.pdf$/i, '.pptx');
  mkdirSync(dirname(resolve(outArg)), { recursive: true });
  writeFileSync(outArg, await pdf.save({ useObjectStreams: true }));
  writeFileSync(pptOut, pptx(slidesOut, `${meta.title}${meta.level ? ` (${meta.level})` : ''} – Eso German Shikhi`));
  console.log(`${outArg}: ${pages.length} pages\n${pptOut}: ${slidesOut.length} slides`);
} catch (error) {
  console.error(`${srcArg}: ${error.message}`); process.exitCode ||= 1;
} finally {
  rmSync(tmp, { force: true });
  await browser.close();
}
