// Measures Manhwara's Downloads screen in its built app, read-only, for round 3's batch (2): the
// queue's rows, their toggle, the bar with its count, and a row opened to its chapters.
// Usage: node kit/measure/manhwara-downloads.mjs <Manhwara folder> [width] [picture.png]
// (Manhwara's web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400', shot] = process.argv.slice(2);
if (!folder) { console.error('usage: manhwara-downloads.mjs <Manhwara folder> [width] [picture.png]'); process.exit(2); }
const page = await launch({ width: Number(w), height: 1000 });
await page.open(pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href + '#screen=downloads', 1500);
const box = `(e => { if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), font: s.fontSize + ' ' + s.fontWeight,
        color: s.color, bg: s.backgroundColor, radius: s.borderRadius, pad: s.padding, cols: s.gridTemplateColumns, gap: s.columnGap }; })`;
const q = sel => page.js(`${box}(document.querySelector(${JSON.stringify(sel)}))`);
const out = {};
for (const sel of ['.dl-group .dl-row', '.dl-row .icon-button', '.dl-row .icon-button svg', '.dl-row .dl-title', '.dl-row .dl-title img',
    '.dl-row .dl-series', '.dl-row .dl-sub', '.dl-row .dl-progress', '.dl-row .progress-bar', '.dl-row .dl-count', '.dl-row .dl-size', '.dl-row .dl-actions'])
    out[sel] = await q(sel);
const before = await page.js(`document.querySelector('.dl-group .dl-row').getBoundingClientRect().top`);
await page.js(`document.querySelector('.dl-group .dl-row .icon-button').click()`);
await wait(500);
out.rowTopMoved = (await page.js(`document.querySelector('.dl-group .dl-row').getBoundingClientRect().top`)) - before;
for (const sel of ['.dl-group.open > .dl-row', '.dl-chapters', '.dl-chapter', '.dl-chapter-name', '.dl-chapter-state', '.dl-chapter .progress-bar',
    '.dl-chapter .dl-size', '.dl-chapter .icon-button', '.dl-group.open + .dl-group .dl-row'])
    out[sel] = await q(sel);
console.log(JSON.stringify(out, null, 1));
if (shot) await page.shot(shot);
console.log('page errors:', page.errors.length ? page.errors : 'none');
process.exit(0);
