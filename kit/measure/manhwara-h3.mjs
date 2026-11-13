// Measures, in Manhwara's built app on its prototype data and read-only, the parts batch H3 takes
// from its library, search and Downloads (STATUS § Next, *What waits for a project*, H3): the
// selection bar's buttons, its Set status opening upward and its rating field; the continue button
// with its bar; the status pill and its menu with Remove; the rating box at rest and focused; the
// message with Undo; the sync mark on a cover; the search fields at rest and focused; Downloads'
// state line, the amber badge, the lock beside a grey line, and Log in in running text.
// Prints one JSON object of figures; a part not found prints null.
// Usage: node kit/measure/manhwara-h3.mjs <Manhwara folder> [width] [picture folder]
// (Manhwara's web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400', shots] = process.argv.slice(2);
if (!folder) { console.error('usage: manhwara-h3.mjs <Manhwara folder> [width] [picture folder]'); process.exit(2); }
const page = await launch({ width: Number(w), height: 1000 });
const app = pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href;
const box = `(e => { if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
        font: s.fontSize + ' ' + s.fontWeight + ' / ' + s.lineHeight, color: s.color, bg: s.backgroundColor,
        border: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor, radius: s.borderRadius, pad: s.padding,
        gap: s.columnGap, shadow: s.boxShadow === 'none' ? undefined : s.boxShadow, opacity: s.opacity === '1' ? undefined : s.opacity,
        text: (e.textContent || '').trim().slice(0, 60) || undefined }; })`;
const q = (sel, root = 'document') => page.js(`${box}(${root}.querySelector(${JSON.stringify(sel)}))`);
const click = sel => page.js(`(e => { if (!e) return false; e.click(); return true; })(document.querySelector(${JSON.stringify(sel)}))`);
const key = k => page.js(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(k)}, bubbles: true }))`);
const shot = async name => { if (shots) await page.shot(join(shots, name + '.png')); };
const out = {};
let visit = 0;
/** Each visit a fresh load: the same address again would keep the screen as it was left. */
const go = async screen => { await page.open(app + '?v=' + ++visit + '#screen=' + screen, 1500); };

// The library, as a table.
await go('library');
const L = out.library = {};
for (const sel of ['.cell-progress .continue', '.cell-progress .continue .continue-text', '.cell-progress .continue svg',
    '.cell-progress .continue-line', '.cell-progress .continue.has-new', '.cell-progress .continue.has-new .continue-line',
    '.cell-progress .continue.has-new .new-count', '.cell-status .popover-button', '.cell-status .status-pill',
    '.cell-status .status-pill .menu-swatch', '.cell-status .status-pill svg', '.cell-rating .score-box', '.library-row:not(.head)'])
    L[sel] = await q(sel);
L.ratingPlaceholder = await page.js(`(e => e && { placeholder: e.placeholder, empty: e.value === '' })([...document.querySelectorAll('.cell-rating .score-box')].find(e => e.value === ''))`);
await page.js(`document.querySelector('.cell-rating .score-box').focus()`);
await wait(200);
L['score-box focused'] = await q('.cell-rating .score-box');
await key('ArrowUp'); await wait(200);
L['score-box after ArrowUp'] = await page.js(`document.querySelector('.cell-rating .score-box').value`);
await page.js(`document.activeElement.blur()`);
await click('.cell-status .popover-button'); await wait(400);
await shot('status-menu');
const menu = `document.querySelector('[role=menu], .menu, .popover')`;
L['status menu'] = await page.js(`${box}(${menu})`);
L['status menu items'] = await page.js(`[...(${menu})?.querySelectorAll('.menu-item') ?? []].map(e => ${box}(e))`);
L['status menu remove'] = await q('.menu-remove');
L['status menu remove svg'] = await q('.menu-remove svg');
await key('Escape'); await page.js(`document.body.click()`); await wait(300);

// The selection bar: one row ticked.
await click('.library-row:not(.head) .cell-check button, .library-row:not(.head) .cell-check [role=checkbox]'); await wait(400);
for (const sel of ['.selection-bar', '.selection-count', '.selection-bar .bar-button', '.selection-bar span.bar-button',
    '.selection-bar .bar-button.danger-text', '.selection-bar .bar-button svg'])
    L[sel] = await q(sel);
L['bar buttons'] = await page.js(`[...document.querySelectorAll('.selection-bar .bar-button')].map(e => ${box}(e))`);
await shot('selection-bar');
await page.js(`[...document.querySelectorAll('.selection-bar .popover-button')].find(b => b.textContent.includes('Set status'))?.click()`); await wait(400);
await shot('selection-set-status');
L['set status menu'] = await page.js(`${box}(${menu})`);
L['set status menu items'] = await page.js(`(${menu})?.querySelectorAll('.menu-item').length`);
await key('Escape'); await page.js(`document.body.click()`); await wait(300);
await page.js(`[...document.querySelectorAll('.selection-bar .bar-button')].find(b => b.textContent.trim() === 'Rate')?.click()`); await wait(400);
await shot('selection-rate');
L['bar rating'] = await q('.bar-rating');
L['bar rating field'] = await q('.bar-rating .score-box');
L['bar rating field placeholder'] = await page.js(`document.querySelector('.bar-rating .score-box')?.placeholder`);
L['bar rating focused'] = await page.js(`document.activeElement?.matches('.bar-rating .score-box')`);
L['bar rating button'] = await q('.bar-rating .bar-button');
await key('Escape'); await wait(300);
L['bar after Esc'] = await page.js(`!!document.querySelector('.bar-rating')`);
await page.js(`[...document.querySelectorAll('.selection-bar .bar-button')].find(b => b.textContent.trim() === 'Remove')?.click()`); await wait(300);
L['bar question'] = await q('.selection-bar .bar-question');
L['bar danger'] = await q('.selection-bar .bar-button.danger');
await shot('selection-remove');
await page.js(`[...document.querySelectorAll('.selection-bar .bar-button')].find(b => b.textContent.trim() === 'Keep')?.click()`); await wait(200);
await page.js(`[...document.querySelectorAll('.selection-bar .bar-button')].find(b => b.textContent.trim() === 'Clear')?.click()`); await wait(300);

// A rating changed leaves a change to sync: its mark, on a banner and on a cover.
await page.js(`(e => { e.focus(); e.value = '7.5'; e.dispatchEvent(new Event('input', { bubbles: true })); e.blur(); })(document.querySelector('.cell-rating .score-box'))`);
await wait(400);
L['sync mark in a row'] = await q('.sync-mark');
for (const view of ['Covers', 'Cover', 'Grid']) if (await page.js(`(b => { if (!b) return false; b.click(); return true; })([...document.querySelectorAll('.view-toggle [role=radio]')].find(b => (b.getAttribute('aria-label') || b.title || b.textContent).includes(${JSON.stringify(view)})))`)) break;
await wait(500);
L['views'] = await page.js(`[...document.querySelectorAll('.view-toggle [role=radio]')].map(b => b.getAttribute('aria-label') || b.title || b.textContent.trim())`);
L['cover frame'] = await q('.cover-frame');
L['sync mark on a cover'] = await q('.cover-frame .sync-mark');
L['sync mark svg on a cover'] = await q('.cover-frame .sync-mark svg');
L['sync mark label'] = await page.js(`(e => e && (e.getAttribute('aria-label') || e.title || e.dataset.tip))(document.querySelector('.cover-frame .sync-mark'))`);
await page.js(`document.querySelector('.cover-frame .sync-mark')?.scrollIntoView({ block: 'center' })`); await wait(300);
await shot('sync-mark');

// The message with Undo: a series removed from its status menu.
await go('library');
await page.js(`[...document.querySelectorAll('.view-toggle [role=radio]')].find(b => (b.getAttribute('aria-label') || b.title || b.textContent).includes('Table'))?.click()`); await wait(400);
await click('.cell-status .popover-button'); await wait(400);
await click('.menu-remove'); await wait(300);
L['toast'] = await q('.toast');
L['toast action'] = await q('.toast-action');
await shot('toast');

// Search: the site search in the shell and the library's filter, at rest and focused.
await go('search');
const S = out.search = {};
S.fields = await page.js(`[...document.querySelectorAll('.search-field')].map(e => ({ where: e.parentElement.className, ...${box}(e) }))`);
S.focused = [];
for (let i = 0; i < S.fields.length; i++) {
    await page.js(`document.querySelectorAll('.search-field')[${i}].querySelector('input').focus()`); await wait(250);
    S.focused.push(await page.js(`${box}(document.querySelectorAll('.search-field')[${i}])`));
    await page.js(`document.activeElement.blur()`); await key('Escape'); await wait(150);
}
await go('library');
S['library filter'] = await q('.library-filter .search-field');
await page.js(`document.querySelector('.library-filter input').focus()`); await wait(250);
S['library filter focused'] = await q('.library-filter .search-field');
S['library filter icon'] = await q('.library-filter .search-field svg');
S['library filter placeholder'] = await page.js(`getComputedStyle(document.querySelector('.library-filter input'), '::placeholder').color`);

// Downloads: its state line in each halt, the amber badge, the lock, Log in.
await go('downloads');
const D = out.downloads = {};
D.halts = await page.js(`[...document.querySelectorAll('.proto [role=radio]')].map(b => b.textContent.trim())`);
const halt = name => page.js(`[...document.querySelectorAll('.proto [role=radio]')].find(b => b.textContent.trim() === ${JSON.stringify(name)})?.click()`);
for (const sel of ['.dl-head', '.dl-head h2', '.dl-state', '.dl-state-text', '.dl-state .text-button', '.dl-state .text-button svg', '.dl-tag', '.dl-sub'])
    D[sel] = await q(sel);
await shot('downloads');
// Logged out while running: Log in under the queue, and the lock on an early-access chapter.
await halt('Logged out'); await wait(400);
for (const sel of ['.dl-foot', '.dl-foot .link-button']) D[sel] = await q(sel);
const lockOf = `[...document.querySelectorAll('.dl-chapter-state')].find(e => e.textContent.includes('Early access') && e.querySelector('svg'))`;
const groups = await page.js(`document.querySelectorAll('.dl-group').length`);
for (let i = 0; i < groups && !(await page.js(`!!${lockOf}`)); i++) {
    await page.js(`document.querySelectorAll('.dl-group')[${i}].querySelector('.dl-row .icon-button')?.click()`); await wait(400);
}
D['lock'] = await page.js(`(e => e && { lock: ${box}(e.querySelector('svg')), words: ${box}(e.querySelector(':scope > span:last-child')),
    chapter: ${box}(e.closest('.dl-chapter').querySelector('.dl-chapter-name')) })(${lockOf})`);
if (D.lock) { await page.js(`${lockOf}.scrollIntoView({ block: 'center' })`); await wait(300); }
await shot('downloads-logged-out');
await halt('Logged in'); await wait(300);
for (const name of D.halts) {
    if (['Running', 'Logged out', 'Logged in', 'As it is'].includes(name)) continue;
    await halt(name); await wait(400);
    D['state: ' + name] = { line: await q('.dl-state'), text: await q('.dl-state-text'), icon: await q('.dl-state > svg'),
        buttons: await page.js(`[...document.querySelectorAll('.dl-state .text-button')].map(e => ${box}(e))`) };
}
await halt('Running');
console.log(JSON.stringify(out, null, 1));
console.log('page errors:', page.errors.length ? page.errors : 'none');
process.exit(0);
