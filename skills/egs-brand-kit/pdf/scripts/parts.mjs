// What the A4 material and the class slides share: links, icons and tables.
const LINE = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
export const QR_URL = 'https://linktr.ee/egsbd';
export const LINKS = [
  ['https://www.egsbd.org', 'egsbd.org', `<g ${LINE}><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c5 5.4 5 13.6 0 19M12 2.5c-5 5.4-5 13.6 0 19"/></g>`],
  ['https://www.facebook.com/esogermanshikhi', 'fb/esogermanshikhi', '<path fill="currentColor" d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.19 2.24.19v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99A10 10 0 0 0 22 12z"/>'],
  ['https://www.instagram.com/esogermanshikhi', 'ig/esogermanshikhi', `<g ${LINE}><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.3"/></g><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/>`],
  ['https://t.me/+MMwH5QZbOEU5ZTVl', 'Telegram group: t.me/+MMwH5QZbOEU5ZTVl', `<g ${LINE}><path d="M21.5 3.5 2.5 11l6.2 2.4L18 6.8l-7 8v5.7l3.3-3.8 4.2 3.1z"/></g>`],
];

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Tables get their rounded frame, a repeating head row and a size that fits their columns.
export function tables(body) {
  return body.replace(/<table([^>]*)>([\s\S]*?)<\/table>/g, (_, attrs, inner) => {
    const rows = inner.match(/<tr[\s\S]*?<\/tr>/g) || [];
    const columns = Math.max(1, ...rows.map((row) => [...row.matchAll(/<t[dh]([^>]*)>/g)].reduce((n, m) => n + Number(/colspan="(\d+)"/.exec(m[1])?.[1] || 1), 0)));
    const first = rows[0] && !/<td/.test(rows[0]) ? rows[0] : '';
    const rest = inner.replace(/<\/?t(head|body)>/g, '').replace(first, '');
    const plain = /class="plain"/.test(attrs) ? ' plain' : '';
    return `<div class="table${plain}${columns >= 7 ? ' c7' : columns >= 4 ? ' c5' : ''}"><table>${/<colgroup[\s\S]*?<\/colgroup>/.exec(rest)?.[0] || ''}${first ? `<thead>${first}</thead>` : ''}<tbody>${rest.replace(/<colgroup[\s\S]*?<\/colgroup>/, '')}</tbody></table></div>`;
  });
}

// Runs in the page. Soft shadows, blur and similar effects become pictures in a PDF, and
// Preview on the Mac draws those as grey squares. So they never get into a PDF.
export function noSoftShadows() {
  let removed = 0;
  const off = (el, name) => { el.style.setProperty(name, 'none', 'important'); removed += 1; };
  for (const el of document.querySelectorAll('body, body *')) {
    const style = getComputedStyle(el);
    // Colour first, then x, y, blur: a shadow without blur is a clean line and stays.
    const soft = (value) => value.split(/,(?![^(]*\))/).some((one) => parseFloat(one.match(/-?[\d.]+px/g)?.[2] || 0) > 0);
    if (soft(style.boxShadow)) off(el, 'box-shadow');
    if (soft(style.textShadow)) off(el, 'text-shadow');
    if (/blur|drop-shadow/.test(style.filter)) off(el, 'filter');
  }
  return removed;
}
