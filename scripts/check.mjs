#!/usr/bin/env node
// Repository checks: one version everywhere, a valid SKILL.md, valid examples,
// and a CHANGELOG entry for the current version.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'egs-brand-kit');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const errors = [];
const fail = (msg) => errors.push(msg);

const version = read('skills/egs-brand-kit/VERSION').trim();
if (!/^\d+\.\d+\.\d+$/.test(version)) fail(`VERSION "${version}" is not MAJOR.MINOR.PATCH`);

const others = {
  'package.json': JSON.parse(read('package.json')).version,
  'skills/egs-brand-kit/package.json': JSON.parse(read('skills/egs-brand-kit/package.json')).version,
  '.claude-plugin/plugin.json': JSON.parse(read('.claude-plugin/plugin.json')).version,
  '.claude-plugin/marketplace.json': JSON.parse(read('.claude-plugin/marketplace.json')).plugins[0].version,
};
const skillMd = read('skills/egs-brand-kit/SKILL.md');
others['SKILL.md metadata.version'] = (skillMd.match(/^\s+version:\s*"?([^"\n]+)"?/m) || [])[1];
for (const [where, v] of Object.entries(others)) if (v !== version) fail(`${where} has version ${v}, VERSION has ${version}`);

// Agent Skills frontmatter: name matches the folder, a description that says when to use it.
const front = skillMd.match(/^---\n([\s\S]*?)\n---/);
if (!front) fail('SKILL.md has no frontmatter');
else {
  const name = (front[1].match(/^name:\s*(.+)$/m) || [])[1]?.trim();
  const description = (front[1].match(/^description:\s*(.+)$/m) || [])[1]?.trim() || '';
  if (name !== path.basename(skill)) fail(`SKILL.md name "${name}" must equal the folder name "${path.basename(skill)}"`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name || '')) fail('SKILL.md name must be lowercase-kebab-case');
  if (description.length < 40 || description.length > 1024) fail('SKILL.md description must be 40-1024 characters');
}

const changelog = read('CHANGELOG.md');
if (!changelog.includes(`## [${version}]`)) fail(`CHANGELOG.md has no "## [${version}]" section`);

for (const file of ['templates/post.html', 'templates/brand.css', 'assets/logo.webp', 'assets/qr-linktree.svg', 'scripts/render.mjs', 'scripts/update.mjs', 'package.json', 'pdf/scripts/render.mjs', 'pdf/scripts/extract/extract.py', 'pdf/assets/theme.css', 'pdf/assets/background.jpg', 'pdf/scripts/slides.mjs', 'pdf/scripts/pptx.mjs', 'pdf/assets/slides.css', 'pdf/assets/background-slide.jpg']) {
  if (!fs.existsSync(path.join(skill, file))) fail(`missing ${file}`);
}

// Soft shadows become grey squares in Preview on the Mac: none in the PDF themes.
for (const file of ['theme.css', 'slides.css']) {
  const css = fs.readFileSync(path.join(skill, 'pdf', 'assets', file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, name, value] of css.matchAll(/(box-shadow|text-shadow|filter)\s*:\s*([^;}]+)/g)) {
    const soft = name === 'filter' ? /blur|drop-shadow/.test(value) : value.split(/,(?![^(]*\))/).some((one) => parseFloat(one.trim().replace(/^inset\s+/, '').split(/\s+/)[2]) > 0);
    if (soft) fail(`pdf/assets/${file}: soft ${name} "${value.trim()}"`);
  }
}

const types = new Set(['announcement', 'quiz', 'poster']);
const sizes = new Set(['square', 'portrait', 'story', 'landscape']);
const emoji = /\p{Extended_Pictographic}/u;
for (const file of fs.readdirSync(path.join(skill, 'examples')).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(fs.readFileSync(path.join(skill, 'examples', file), 'utf8'));
  if (!types.has(data.type)) fail(`${file}: unknown type ${data.type}`);
  if (data.size && !sizes.has(data.size)) fail(`${file}: unknown size ${data.size}`);
  if (emoji.test(JSON.stringify(data))) fail(`${file}: no emoji on EGS graphics`);
  if (!fs.existsSync(path.join(root, 'docs', 'samples', file.replace(/\.json$/, '.png')))) fail(`${file}: no docs/samples image (run npm run samples)`);
}

// CI runs this block on Windows, and AI agents look for the heading.
const readme = read('README.md').replace(/\r/g, '');
if (!/```powershell\n\$skills[\s\S]*?\n```/.test(readme) || !readme.includes('\n## Instructions for AI agents\n')) fail('README.md: "Instructions for AI agents" with the Windows install block is missing');

if (errors.length) {
  console.error(errors.map((e) => `- ${e}`).join('\n'));
  process.exit(1);
}
console.log(`ok: version ${version}, SKILL.md, CHANGELOG and examples`);
