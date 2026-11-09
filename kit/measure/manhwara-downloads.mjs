// Measures Manhwara's Downloads screen in its built app, read-only, for round 3's batch (2): the
// queue's rows, their toggle, the bar with its count, and a row opened to its chapters.
// On the house-kit branch, whose rows are the kit's, it drives *No folder* instead (batch (4), the
// faint row) and reads what that promises: every row of On this PC faint in the title alone, saying
// so in words, Delete greyed with its reason and no menu, the row still opening its series, no
// other list faint, and all of it undone by Running. One line a step; exits 1 on a failure.
// Usage: node kit/measure/manhwara-downloads.mjs <Manhwara folder> [width] [picture.png]
// (Manhwara's web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400', shot] = process.argv.slice(2);
if (!folder) { console.error('usage: manhwara-downloads.mjs <Manhwara folder> [width] [picture.png]'); process.exit(2); }
const page = await launch({ width: Number(w), height: 1000 });
await page.open(pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href + '#screen=downloads', 1500);
if (await page.js(`!!document.querySelector('.hk-row')`)) {
    let failed = 0;
    const say = (ok, what, got) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + JSON.stringify(got)}`); };
    const disk = `document.querySelector('#dl-disk').closest('section')`;
    const halt = async name => { await page.js(`[...document.querySelectorAll('.proto [role=radio]')].find(b => b.textContent.trim() === ${JSON.stringify(name)}).click()`); await wait(300); };
    /** Each row of On this PC: its title's and grey words' colours, its cover's opacity, its grey line, its Delete. */
    const rows = () => page.js(`[...${disk}.querySelectorAll('.hk-row')].map(r => { const del = r.querySelector('.dl-actions .hk-icon-button'); return {
        faint: r.getAttribute('aria-disabled'), title: getComputedStyle(r.querySelector('.hk-row-text > :first-child')).color,
        grey: getComputedStyle(r.querySelector('.hk-row-text > .hk-secondary')).color, count: getComputedStyle(r.querySelector(':scope > .hk-secondary')).color,
        cover: getComputedStyle(r.querySelector('.hk-picture')).opacity, line: r.querySelector('.hk-row-text > .hk-secondary').textContent.trim(),
        deleteOff: del.getAttribute('aria-disabled'), why: del.dataset.tip ?? null, menu: del.dataset.menu ?? null }; })`);
    const alpha = c => { const m = /\/\s*([\d.]+)\s*\)$/.exec(c); return m ? Number(m[1]) : 1; };
    const running = await rows();
    say(running.length > 0, 'On this PC has rows', running.length);
    say(running.every(r => r.faint === null && alpha(r.title) === 1), 'running: no row faint, the title in full ink', running[0]?.title);
    await halt('No folder');
    const off = await rows();
    say(off.length === running.length && off.every(r => r.faint === 'true'), 'No folder: every row aria-disabled', off.map(r => r.faint));
    say(off.every(r => Math.abs(alpha(r.title) - 0.6) < 0.01), 'its title at 60 %', off[0]?.title);
    say(off.every((r, i) => r.grey === running[i].grey && r.count === running[i].count), 'its grey words as they were', [off[0]?.grey, running[0]?.grey]);
    say(off.every(r => r.cover === '1'), 'its cover untouched', off[0]?.cover);
    say(off.every(r => r.line === 'Unavailable until the folder is back'), 'it says so in words', off[0]?.line);
    say(off.every(r => r.deleteOff === 'true' && r.why === 'Unavailable until the folder is back' && r.menu === null), 'Delete greyed with its reason, no menu', [off[0]?.deleteOff, off[0]?.why, off[0]?.menu]);
    say(await page.js(`document.querySelectorAll('.hk-row[aria-disabled="true"]').length`) === off.length, 'no row outside On this PC faint');
    if (shot) { await page.js(`document.querySelector('#dl-disk').scrollIntoView()`); await wait(300); await page.shot(shot); }
    await halt('Running');
    const back = await rows();
    say(JSON.stringify(back) === JSON.stringify(running), 'Running: every row as it was');
    await halt('No folder');
    await page.js(`${disk}.querySelector('.hk-row-main').click()`);
    await wait(500);
    say(await page.js(`!document.querySelector('main.downloads')`), 'a faint row still opens its series');
    console.log('page errors:', page.errors.length ? page.errors : 'none');
    process.exit(failed || page.errors.length ? 1 : 0);
}
const box =`(e => { if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e);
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
