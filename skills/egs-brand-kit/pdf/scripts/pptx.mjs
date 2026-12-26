// Writes a PowerPoint file from pictures, with slide transitions and click animations.
// Every element of a slide is its own picture, so Bangla and the EGS fonts look
// the same on every computer. No packages: a .pptx is a zip of small XML files.
import { createHash } from 'node:crypto';

const EMU = 9525; // one CSS pixel
const W = 1280 * EMU; const H = 720 * EMU;
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const esc = (s) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\s+/g, ' ').trim();

// ---- zip (stored: the pictures are compressed already) ----
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (data) => { let c = 0xffffffff; for (const byte of data) c = TABLE[(c ^ byte) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
  const parts = []; const index = []; let offset = 0;
  for (const [name, content] of files) {
    const data = Buffer.from(content); const label = Buffer.from(name);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); common.writeUInt16LE(0x5021, 8); // 1 January 2020
    common.writeUInt32LE(crc32(data), 10); common.writeUInt32LE(data.length, 14); common.writeUInt32LE(data.length, 18); common.writeUInt16LE(label.length, 22);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(20, 4); common.copy(entry, 6); entry.writeUInt32LE(offset, 42);
    parts.push(Buffer.from('PK\x03\x04'), common, label, data); index.push(entry, label);
    offset += 30 + label.length + data.length;
  }
  const directory = Buffer.concat(index); const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(directory.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, directory, end]);
}

// ---- animations ----
// steps: [{ auto: true|false, effects: [{ id, effect: 'rise'|'wipe'|'fade'|'out', delay }] }]
function timing(steps) {
  if (!steps.length) return '';
  let n = 2; const id = () => (n += 1);
  const target = (spid) => `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>`;
  const show = (spid, value, delay) => `<p:set><p:cBhvr><p:cTn id="${id()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${delay}"/></p:stCondLst></p:cTn>${target(spid)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="${value}"/></p:to></p:set>`;
  const filter = (spid, way, name, dur) => `<p:animEffect transition="${way}" filter="${name}"><p:cBhvr><p:cTn id="${id()}" dur="${dur}"/>${target(spid)}</p:cBhvr></p:animEffect>`;
  const move = (spid, attr, from, to) => `<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="${id()}" dur="250" fill="hold"/>${target(spid)}<p:attrNameLst><p:attrName>${attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="${from}"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="${to}"/></p:val></p:tav></p:tavLst></p:anim>`;
  const effects = {
    fade: ['10', 'entr', 0, (s) => show(s, 'visible', 0) + filter(s, 'in', 'fade', 250)],
    wipe: ['22', 'entr', 8, (s) => show(s, 'visible', 0) + filter(s, 'in', 'wipe(left)', 250)],
    rise: ['42', 'entr', 0, (s) => show(s, 'visible', 0) + filter(s, 'in', 'fade', 250) + move(s, 'ppt_x', '#ppt_x', '#ppt_x') + move(s, 'ppt_y', '#ppt_y+.04', '#ppt_y')],
    out: ['10', 'exit', 0, (s) => filter(s, 'out', 'fade', 250) + show(s, 'hidden', 249)],
  };
  const groups = steps.map(({ auto, effects: list }, i) => {
    const first = auto && i === 0;
    const outer = id(); const inner = id();
    const items = list.map(({ id: spid, effect, delay = 0 }, k) => {
      const [preset, kind, sub, make] = effects[effect];
      return `<p:par><p:cTn id="${id()}" presetID="${preset}" presetClass="${kind}" presetSubtype="${sub}" fill="hold" nodeType="${k ? 'withEffect' : first ? 'afterEffect' : 'clickEffect'}"><p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>${make(spid)}</p:childTnLst></p:cTn></p:par>`;
    }).join('');
    return `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/>${first ? '<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>' : ''}</p:stCondLst><p:childTnLst><p:par><p:cTn id="${inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${items}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
  }).join('');
  const turn = (name, event) => `<p:${name}><p:cond evt="${event}" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:${name}>`;
  return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${groups}</p:childTnLst></p:cTn>${turn('prevCondLst', 'onPrev')}${turn('nextCondLst', 'onNext')}</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
}

// A quick change of slides, 0.25 s; older programs only know "fast".
const change = (effect) => `<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" Requires="p14"><p:transition spd="fast" p14:dur="250">${effect}</p:transition></mc:Choice><mc:Fallback><p:transition spd="fast">${effect}</p:transition></mc:Fallback></mc:AlternateContent>`;

const TREE = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const rels = (list) => `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target, external]) => `<Relationship Id="${id}" Type="${type.startsWith('http') ? type : `${REL}/${type}`}" Target="${esc(target)}"${external ? ' TargetMode="External"' : ''}/>`).join('')}</Relationships>`;
const xfrm = ({ x, y, w, h }) => `<a:xfrm><a:off x="${Math.round(x * EMU)}" y="${Math.round(y * EMU)}"/><a:ext cx="${Math.round(w * EMU)}" cy="${Math.round(h * EMU)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>`;

// slides: [{ name, transition: 'fade'|'push', background: Buffer (jpg), pictures: [{ x, y, w, h, png, text }],
//            links: [{ x, y, w, h, url }], steps: [{ auto, effects: [{ picture: index, effect, delay }] }] }]
export function pptx(slides, title) {
  const files = new Map(); const media = new Map();
  const picture = (data, type) => {
    const key = createHash('sha1').update(data).digest('hex');
    if (!media.has(key)) { media.set(key, `image${media.size + 1}.${type}`); files.set(`ppt/media/${media.get(key)}`, data); }
    return `../media/${media.get(key)}`;
  };
  slides.forEach((slide, i) => {
    const list = [['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'image', picture(slide.background, 'jpg')]];
    const relation = (...rest) => { list.push([`rId${list.length + 1}`, ...rest]); return `rId${list.length}`; };
    const pics = slide.pictures.map((pic, k) => `<p:pic><p:nvPicPr><p:cNvPr id="${k + 2}" name="${esc(pic.text).slice(0, 40) || `Element ${k + 1}`}" descr="${esc(pic.text)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${relation('image', picture(pic.png, 'png'))}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(pic)}</p:spPr></p:pic>`).join('');
    const links = slide.links.map((link, k) => `<p:sp><p:nvSpPr><p:cNvPr id="${slide.pictures.length + k + 2}" name="Link ${k + 1}" descr="${esc(link.url)}"><a:hlinkClick r:id="${relation('hyperlink', link.url, true)}"/></p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(link)}<a:solidFill><a:srgbClr val="FFFFFF"><a:alpha val="0"/></a:srgbClr></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`).join('');
    const steps = slide.steps.map(({ auto, effects }) => ({ auto, effects: effects.map(({ picture: k, ...rest }) => ({ id: k + 2, ...rest })) }));
    files.set(`ppt/slides/slide${i + 1}.xml`, `${XML}<p:sld ${NS}><p:cSld name="${esc(slide.name)}"><p:bg><p:bgPr><a:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></a:blipFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${TREE}${pics}${links}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>${change(slide.transition === 'push' ? '<p:push dir="l"/>' : '<p:fade/>')}${timing(steps)}</p:sld>`);
    files.set(`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels(list));
  });

  const colours = [['dk1', '33302A'], ['lt1', 'FFFFFF'], ['dk2', '1F3446'], ['lt2', 'FFFBF0'], ['accent1', '30618A'], ['accent2', 'F2C94C'], ['accent3', '8FAE8B'], ['accent4', '1F3446'], ['accent5', '557653'], ['accent6', '665F54'], ['hlink', '30618A'], ['folHlink', '665F54']];
  const font = '<a:latin typeface="Inter"/><a:ea typeface=""/><a:cs typeface="Hind Siliguri"/>';
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'; const line = `<a:ln w="9525">${fill}</a:ln>`; const effect = '<a:effectStyle><a:effectLst/></a:effectStyle>';
  files.set('ppt/theme/theme1.xml', `${XML}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="EGS"><a:themeElements><a:clrScheme name="EGS">${colours.map(([name, value]) => `<a:${name}><a:srgbClr val="${value}"/></a:${name}>`).join('')}</a:clrScheme><a:fontScheme name="EGS"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme><a:fmtScheme name="EGS"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${line.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${effect.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`);
  files.set('ppt/slideMasters/slideMaster1.xml', `${XML}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg2"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${TREE}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`);
  files.set('ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']]));
  files.set('ppt/slideLayouts/slideLayout1.xml', `${XML}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="EGS"><p:spTree>${TREE}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`);
  files.set('ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']]));
  files.set('ppt/presentation.xml', `${XML}<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${W}" cy="${H}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  files.set('ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'theme', 'theme/theme1.xml'], ...slides.map((_, i) => [`rId${i + 3}`, 'slide', `slides/slide${i + 1}.xml`])]));
  files.set('docProps/core.xml', `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(title)}</dc:title><dc:creator>Eso German Shikhi (EGS)</dc:creator></cp:coreProperties>`);
  files.set('_rels/.rels', rels([['rId1', 'officeDocument', 'ppt/presentation.xml'], ['rId2', 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', 'docProps/core.xml']]));
  const part = (name, type) => `<Override PartName="/${name}" ContentType="application/vnd.openxmlformats-${type}+xml"/>`;
  const types = `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/>${part('ppt/presentation.xml', 'officedocument.presentationml.presentation.main')}${part('ppt/slideMasters/slideMaster1.xml', 'officedocument.presentationml.slideMaster')}${part('ppt/slideLayouts/slideLayout1.xml', 'officedocument.presentationml.slideLayout')}${part('ppt/theme/theme1.xml', 'officedocument.theme')}${part('docProps/core.xml', 'package.core-properties')}${slides.map((_, i) => part(`ppt/slides/slide${i + 1}.xml`, 'officedocument.presentationml.slide')).join('')}</Types>`;
  return zip([['[Content_Types].xml', types], ...files]);
}
