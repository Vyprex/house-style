// A list of things on the checks' page (fixture.html), in headless Chrome: its rows and tick boxes, picking several (a
// click, Shift, a drag, Ctrl+A, Esc), the selection bar, the search field and filters, the scrolling
// box and the empty list.
// Usage: node kit/web/test/list.test.mjs. Exit status 1 when any check fails.

import { serveKit } from './server.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, wait } from '../../../checks/browser.mjs';
import { alignAudit, report } from '../../../checks/align.mjs';
import { expectedFit, wordsJs } from './order.mjs';
import { readFileSync } from 'node:fs';
import { waits } from './waits.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const { server, port } = await serveKit();
const p = await launch({ width: 1400, height: 1000 });
// Made before the page loads, so the page counts its Backs (waits.mjs).
const { until, settled, eased, slowed, late } = waits(p);
await p.load(`http://localhost:${port}/web/test/fixture.html`);
await p.drawn();
// Which of a list's two order arrows an <svg> draws, by its shape (icons.js, read as text: it defines
// an element, so Node cannot import it): the name, or '?'.
const iconsText = readFileSync(join(here, '..', 'icons.js'), 'utf8');
const shapeOf = name => iconsText.match(new RegExp(`'${name}': '([^']+)'`))?.[1];
await p.js(`window.iconOf = svg => { if (!svg) return null; for (const [n, shape] of Object.entries(${JSON.stringify({ 'highest-first': shapeOf('highest-first'), 'lowest-first': shapeOf('lowest-first') })})) {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); t.innerHTML = shape; if (t.innerHTML === svg.innerHTML) return n; } return '?'; }`);

let failures = 0;
const ok = (c, what) => { if (!c) failures++; console.log((c ? 'ok    ' : 'FAIL  ') + what); };
const q = s => JSON.stringify(s);
const CTRL = 2, SHIFT = 8;
const picked = () => p.js(`document.getElementById('lib').value`);
const said = () => p.js(`document.getElementById('list-said').textContent`);
/** Nothing selected at all — a selection over an icon holds no text, yet the browser paints it. */
const nothingSelected = () => p.js(`(() => { const s = getSelection(); return s.rangeCount === 0 || s.isCollapsed; })()`);
const shownKeys = () => p.js(`document.getElementById('lib').keys`);
const rect = sel => p.js(`(() => { const r = document.querySelector(${q(sel)}).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; })()`);
const visible = sel => p.js(`(() => { const e = document.querySelector(${q(sel)}); return Boolean(e) && e.checkVisibility() && getComputedStyle(e).opacity !== '0'; })()`);
const opacity = sel => p.js(`Number(getComputedStyle(document.querySelector(${q(sel)})).opacity)`);
/** A row's tick box at rest: in sight, but faint. */
const faint = async sel => Math.abs(await opacity(sel) - 0.35) < 0.01;
const full = async sel => await opacity(sel) === 1;
/** A colour as the page computes it, for comparing with what an element shows. */
const colourOf = value => p.js(`(() => { const s = document.createElement('span'); s.style.color = ${q(value)}; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; })()`);
const barText = (id, sel) => p.js(`document.querySelector('#${id} ${sel} .hk-fit-shown').textContent`);
/** The middle of the tick box of the n-th row shown (from 0), without scrolling. */
const chapterBoxAt = n => p.js(`(() => { const r = document.getElementById('chapters').rows()[${n}].querySelector('.hk-check').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
const boxAt = n => p.js(`(() => { const r = document.getElementById('lib').rows()[${n}].querySelector('.hk-check').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
const press = async (at, modifiers = 0) => {
    await p.mouse('mouseMoved', at.x, at.y, 'none', { modifiers });
    await p.mouse('mousePressed', at.x, at.y, 'left', { modifiers });
    await p.mouse('mouseReleased', at.x, at.y, 'left', { modifiers });
};
const tick = async n => { await press(await boxAt(n)); await settled(); };
/**
 * Presses at `from`, moves through `path` with the button held, and lets go there (unless `hold`).
 * The moves come 40 ms apart, as a hand's do: a pace, not a wait for the page.
 */
const drag = async (from, path, hold = false) => {
    await p.mouse('mouseMoved', from.x, from.y, 'none');
    await p.mouse('mousePressed', from.x, from.y, 'left', { buttons: 1 });
    for (const at of path) { await p.mouse('mouseMoved', at.x, at.y, 'left', { buttons: 1 }); await wait(40); }
    const end = path.at(-1) ?? from;
    if (!hold) { await p.mouse('mouseReleased', end.x, end.y, 'left'); await settled(); }
};
/** The window at a new width, once the page has it and the lists have fitted their columns to it. */
const resize = async width => {
    await p.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
    await until(`innerWidth === ${width}`); await settled();
};
const area = '#lists .hk-scroll-area';
const top = async () => {
    await p.js(`document.querySelector(${q(area)}).scrollTop = 0; document.getElementById('lists').scrollIntoView(); scrollBy(0, 160)`);
    await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
};
const reset = async () => { await p.js(`document.getElementById('lib').value = []`); await top(); };

await top();
const keys = await shownKeys();
ok(keys.length === 24, `list: 24 rows shown (${keys.length})`);

// --- The rows ----------------------------------------------------------------------------------
const heightsOf = sel => p.js(`[...new Set([...document.querySelectorAll(${q(sel)})].map(r => r.getBoundingClientRect().height))]`);
const boxRows = await heightsOf('#chapters .hk-row'), pageRows = await heightsOf('#pic-letters .hk-row'), heads = await heightsOf('#chapters .hk-list-head, .kp-downloads .hk-list-head');
const searchHead = await heightsOf('#lib .hk-list-head'), searchField = await heightsOf('#lib .hk-list-head .hk-search > input');
ok(boxRows.join() === '44' && pageRows.join() === '64' && heads.join() === '40', `rows: one height in a list, 44 px in a box and 64 on the page by default; the head row 40 (${boxRows} / ${pageRows} / ${heads})`);
ok(searchHead.join() === '48' && searchField.join() === '32', `head: with the search field in it, the head row 48 and the field small, 32 (${searchHead} / ${searchField})`);
const besideName = await p.js(`(() => { const name = document.querySelector('#lib hk-sort[value="title"]').getBoundingClientRect(), field = document.querySelector('#lib .hk-list-head .hk-search').getBoundingClientRect();
    const c = getComputedStyle(document.querySelector('#lib-search'));
    return { after: field.left - name.right, caps: c.textTransform, size: c.fontSize, pill: c.borderTopLeftRadius }; })()`);
ok(besideName.after >= 12 && besideName.after <= 20 && besideName.caps === 'none' && besideName.size === '14px' && parseFloat(besideName.pill) >= 18,
    `head: the search field right after the first column's name, in the body's type, a pill (${JSON.stringify(besideName)})`);
// A line between two rows, at the lower one's top, none under the last row nor under the head row.
const lines = await p.js(`[...document.querySelectorAll('#lists .hk-row, #lists .hk-list-head')].map(r => { const c = getComputedStyle(r);
    return (r.matches('.hk-row') ? 'row' : 'head') + ':' + c.borderTopWidth + '/' + c.borderBottomWidth + '/' + c.borderLeftWidth; })`);
ok(new Set(lines.filter(l => l.startsWith('row'))).size === 1 && lines.includes('row:1px/0px/0px') && new Set(lines.filter(l => l.startsWith('head'))).size === 1 && lines.includes('head:0px/0px/0px'),
    `rows: each row's line at its top alone, the head row none (${[...new Set(lines)].join(', ')})`);
// The head row's names: small, in capitals, faint; the one sorted by in full, with its sign after it
// (before it in a column set to the right).
const headLook = await p.js(`(() => { const c = getComputedStyle(document.querySelector('#lib hk-sort[value="title"] > button'));
    return { size: c.fontSize, caps: c.textTransform, spacing: c.letterSpacing, colour: c.color }; })()`);
const faintText = await colourOf('var(--text-faint)'), fullText = await colourOf('var(--text)');
ok(headLook.size === '12px' && headLook.caps === 'uppercase' && headLook.spacing !== 'normal' && headLook.colour === faintText, `head: names small, in capitals, spaced, faint (${JSON.stringify(headLook)})`);
const sortedBy = await p.js(`(() => { const s = document.querySelector('#lib hk-sort[aria-sort="descending"]'), b = s.querySelector('button');
    const icon = b.querySelector('svg').getBoundingClientRect(), name = b.querySelector('span').getBoundingClientRect(), words = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects()[0].left; };
    const times = [...document.querySelectorAll('#lib .hk-row > .hk-secondary[data-hk-hide]')].slice(0, 4).map(words);
    return { value: s.value, colour: getComputedStyle(b).color, signAfter: icon.left >= name.right, name: name.left, times, others: s.parentElement.querySelectorAll('hk-sort svg').length }; })()`);
ok(sortedBy.value === 'updated' && sortedBy.colour === fullText && sortedBy.signAfter && sortedBy.times.length === 4 && sortedBy.times.every(t => Math.abs(t - sortedBy.name) < 0.5) && sortedBy.others === 1,
    `head: the column sorted by in full, Updated's name where its times start, its sign after it, no other sign (${JSON.stringify(sortedBy)})`);
const insets = await p.js(`[...document.querySelectorAll('.hk-row .hk-check, .hk-list-head .hk-check')].map(c => {
    const list = c.closest('hk-picks, .hk-list').getBoundingClientRect(); return Math.round((c.getBoundingClientRect().left - list.left) * 10) / 10; })`);
ok(new Set(insets).size === 1 && insets[0] === 12, `rows: every tick box 12 px in from its list's edge (${[...new Set(insets)].join(', ')})`);
const titleStarts = await p.js(`[...document.querySelectorAll('#lists :is(hk-picks, .hk-list)')].filter(l => l.checkVisibility()).map(l =>
    [...new Set([...l.querySelectorAll(':scope > .hk-row > :nth-child(2), :scope > .hk-list-head > :nth-child(2), .hk-group-title, :scope > div > .hk-row > :nth-child(2), .hk-group > div > .hk-row > :nth-child(2)')]
        .filter(e => e.checkVisibility() && !l.matches('.kp-plain')).map(e => Math.round(e.getBoundingClientRect().left - l.getBoundingClientRect().left)))].join('/')).filter(Boolean)`);
ok(titleStarts.every(t => !t.includes('/')), `rows: in each list, the first column, its name in the head row and a group's heading start at one edge (${titleStarts.join(', ')})`);
const emptyLine = await p.js(`(() => { const e = document.querySelector('.kp-downloads .hk-empty > p'), r = document.createRange(); r.selectNodeContents(e);
    const t = r.getBoundingClientRect(), list = e.closest('.hk-list').getBoundingClientRect();
    return { off: Math.abs((t.left + t.right) / 2 - (list.left + list.right) / 2), lines: Math.round(t.height / parseFloat(getComputedStyle(e).lineHeight)) }; })()`);
ok(emptyLine.off < 1 && emptyLine.lines === 1, `empty: one line, centred in its list (${JSON.stringify(emptyLine)})`);
ok(await faint('#lib .hk-row:nth-child(3) .hk-check') && await full('#lib [data-pick-all]'), 'ticks: a row\'s box faint at rest, the head\'s in full');
const third = await rect('#lib .hk-row:nth-child(3)');
const unslow = await slowed(`document.querySelector('#lib .hk-row:nth-child(3)')`); // the read that needs eased() (waits.mjs)
await p.mouse('mouseMoved', third.l + 300, third.t + third.h / 2, 'none'); await eased();
ok(await full('#lib .hk-row:nth-child(3) .hk-check') && await faint('#lib .hk-row:nth-child(4) .hk-check'), 'ticks: hovering a row shows its box in full, it alone');
await unslow();
// The two kinds of list: on the page (the library, its third row hovered), and in its own scrolling box (the chapters).
const surfaceLow = await colourOf('var(--surface-low)'), hoverInk = await colourOf('var(--hover)');
const pageRow = await p.js(`(() => { const r = getComputedStyle(document.querySelector('#lib .hk-row:nth-child(3)')); return { radius: r.borderTopLeftRadius, bg: r.backgroundColor, line: r.borderTopWidth }; })()`);
ok(pageRow.radius === '8px' && pageRow.bg === surfaceLow && pageRow.line === '1px', `page list: rows rounded, their line curving down at its ends, the hover a surface, rounded (${JSON.stringify(pageRow)})`);
ok(!await p.js(`Boolean(document.querySelector('#lib').closest('.hk-scroll'))`), 'page list: in no scrolling box of its own');
await p.js(`document.querySelector('#chapters').closest('.hk-scroll').scrollIntoView({ block: 'center' })`); await settled();
const boxThird = await rect('#chapters .hk-row:nth-child(3)');
await p.mouse('mouseMoved', boxThird.l + 300, boxThird.t + boxThird.h / 2, 'none'); await eased();
const boxRow = await p.js(`(() => { const r = getComputedStyle(document.querySelector('#chapters .hk-row:nth-child(3)')); return { radius: r.borderTopLeftRadius, bg: r.backgroundColor }; })()`);
const ground = await p.js(`(() => { const b = getComputedStyle(document.querySelector('#chapters').closest('.hk-scroll')), h = getComputedStyle(document.querySelector('#chapters .hk-list-head')); return { bg: b.backgroundColor, radius: b.borderTopLeftRadius, head: h.backgroundColor }; })()`);
ok(ground.bg === surfaceLow && ground.radius === '12px' && ground.head === surfaceLow, `box list: on a ground of its own, the head row on it (${JSON.stringify(ground)})`);
ok(boxRow.radius === '0px' && boxRow.bg === hoverInk, `box list: rows square, the hover the faint ink (${JSON.stringify(boxRow)})`);
await top();
// A tick box scrolled into sight (Tab to it) stops below the head row: in the box, and on the page,
// where the head row stays at the window's top.
const underHead = await p.js(`(() => { const a = document.querySelector(${q(area)}); a.scrollTop = 6 * 44;
    const box = document.querySelector('#chapters .hk-row:nth-child(5) .hk-check'); box.scrollIntoView({ block: 'nearest' });
    return box.getBoundingClientRect().top - document.querySelector('#chapters .hk-list-head').getBoundingClientRect().bottom; })()`);
const underPageHead = await p.js(`(() => { const row = document.querySelector('#lib .hk-row:nth-child(5)'); scrollBy(0, row.getBoundingClientRect().top + 10);
    const box = row.querySelector('.hk-check'); box.scrollIntoView({ block: 'nearest' });
    return box.getBoundingClientRect().top - document.querySelector('#lib .hk-list-head').getBoundingClientRect().bottom; })()`);
ok(underHead >= 0 && underPageHead >= 0, `rows: a tick box scrolled into sight stops below the head row, never under it (box ${Math.round(underHead)} px, page ${Math.round(underPageHead)} px)`);
await top();

// --- Sorting by a column's name --------------------------------------------------------------------
const titlesShown = () => p.js(`document.getElementById('lib').rows().map(r => r.querySelector('.hk-row-text > span').textContent)`);
const sorts = () => p.js(`[...document.querySelectorAll('#lib hk-sort')].map(s => s.value + ':' + s.getAttribute('aria-sort')).join(' ')`);
await p.js(`window.sortSaid = []; document.getElementById('lib').addEventListener('sort', e => sortSaid.push(e.detail.value + ':' + e.detail.order))`);
await tick(0); await settled();
const pickedBefore = await picked();
await p.click('#lib hk-sort[value="title"] > button'); await settled();
const az = await titlesShown();
ok(JSON.stringify(az) === JSON.stringify([...az].sort((a, b) => a.localeCompare(b))) && await sorts() === 'title:ascending chapter:none status:none updated:none',
    `sort: a click on a name sorts by it, in its own order, and that column alone (${await sorts()})`);
ok(JSON.stringify(await picked()) === JSON.stringify(pickedBefore) && (await p.js(`[...document.querySelectorAll('#lib hk-sort svg')].map(s => s.innerHTML)`)).length === 1, 'sort: the picks kept; one sign, on the column sorted by');
const signOf = n => p.js(`iconOf(document.querySelector('#lib hk-sort[value="${n}"] svg'))`);
const ascending = await signOf('title');
await p.click('#lib hk-sort[value="title"] > button'); await settled();
ok(JSON.stringify(await titlesShown()) === JSON.stringify([...az].reverse()) && await sorts() === 'title:descending chapter:none status:none updated:none', 'sort: a second click turns it round');
const descending = await signOf('title');
await p.click('#lib hk-sort[value="chapter"] > button'); await settled();
const chapterSign = await signOf('chapter');
ok(await sorts() === 'title:none chapter:descending status:none updated:none' && ascending === 'lowest-first' && descending === 'highest-first' && chapterSign === 'highest-first',
    `sort: another column sorts in its own order (most read first); the sign the order's arrow, not the column's own: A to Z lowest first, then highest first as Read's (${await sorts()}; ${ascending}, ${descending}, ${chapterSign})`);
ok(JSON.stringify(await p.js('sortSaid')) === JSON.stringify(['title:ascending', 'title:descending', 'chapter:descending']), `sort: says sort for each click (${await p.js('sortSaid')})`);
await p.js(`document.querySelector('#lib hk-sort[value="updated"]').order = 'descending'`); await settled();
ok(await sorts() === 'title:none chapter:none status:none updated:descending' && (await p.js('sortSaid')).length === 3, 'sort: set by a script, quietly, the others cleared');
// The page sorts its rows again, as an app does after setting the order itself.
await p.js(`document.getElementById('lib').dispatchEvent(new CustomEvent('sort', { detail: {} }))`); await settled();
await reset();

// --- One, then a run ------------------------------------------------------------------------------
const rowTop0 = (await rect('#lib .hk-row')).t;
// The row's mark, the boxes' opacity and the bar, which fades in from 8 px lower, are read where they end.
await tick(1); await eased();
ok(JSON.stringify(await picked()) === JSON.stringify([keys[1]]), 'pick: a click on a box picks its row');
// The pointer still on the row from its click: the tint, not the hover, is what marks it (a check by
// another row's ground alone was passed by the hover with no tint at all, H7).
const pickedGround = await p.js(`getComputedStyle(document.querySelector('#lib .hk-row:nth-child(2)')).backgroundColor`), softTint = await colourOf('var(--accent-soft)');
ok(pickedGround === softTint, `pick: a picked row is marked, in the accent's tint under the pointer too (${pickedGround}, ${softTint})`);
ok(await faint('#lib .hk-row:nth-child(9) .hk-check'), 'ticks: once one is ticked, the other rows\' boxes stay faint');
// The pointer gone from its row, the ticked box stays in full, the others faint (H8, Manhwara's request).
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
ok(await full('#lib .hk-row:nth-child(2) .hk-check') && await faint('#lib .hk-row:nth-child(3) .hk-check'), 'ticks: a ticked box stays in full with the pointer gone, the others faint');
ok(await p.js(`document.querySelector('#lib [data-pick-all]').getAttribute('aria-checked')`) === 'mixed', 'pick: the head\'s box shows some');
ok((await said()) === 'lib said change: 1 picked', 'pick: the list says change');
const deleteText = () => p.js(`document.querySelector('#bar-foot [value="delete"]').textContent.trim()`);
ok(await visible('#bar-foot') && await barText('bar-foot', '.hk-selection-count') === 'Selected 1 / 24' && await deleteText() === 'Delete', 'bar: shown, "Selected 1 / 24"; its Delete names no count');
ok((await rect('#lib .hk-row')).t === rowTop0, 'bar: nothing in the list moves as it comes');
const bar1 = await rect('#bar-foot'), x1 = await rect('#bar-foot [data-pick-none]');
await press(await boxAt(5), SHIFT); await settled();
ok(JSON.stringify(await picked()) === JSON.stringify(keys.slice(1, 6)), 'pick: Shift-click picks the run from the last one ticked');
ok(await barText('bar-foot', '.hk-selection-count') === 'Selected 5 / 24' && await deleteText() === 'Delete', 'bar: "Selected 5 / 24", the count once: Delete still names none');
const bar5 = await rect('#bar-foot'), x5 = await rect('#bar-foot [data-pick-none]');
ok(bar1.w === bar5.w && bar1.l === bar5.l && x1.l === x5.l, `bar: its width and its Clear kept as the count changes (${bar1.w} → ${bar5.w})`);
// The count of all, the owner's third look (H6, D6): Selected and / 24 muted at the regular weight,
// only the figure bold in ink, of one width; Clear next, filled in, the accent, 8 after the count and
// 16 before the first action; no × anywhere; Delete last.
const barLook = await p.js(`(() => { const bar = document.getElementById('bar-foot'), c = bar.querySelector('.hk-selection-count'), b = c.querySelector('.hk-fit-shown b'), clear = bar.querySelector('[data-pick-none]');
    const probe = v => { const s = document.createElement('span'); s.style.color = v; s.style.fontWeight = v; bar.append(s); const cs = getComputedStyle(s); const r = [cs.color, cs.fontWeight]; s.remove(); return r; };
    const cs = getComputedStyle(c), bs = b && getComputedStyle(b), ks = getComputedStyle(clear), r = e => e.getBoundingClientRect(), kids = [...bar.children];
    return { words: cs.color === probe('var(--text-muted)')[0] && cs.fontWeight === '400', figure: b ? b.textContent + ' ' + (bs.color === probe('var(--text)')[0]) + ' ' + bs.fontWeight + ' ' + bs.fontVariantNumeric : 'no figure apart',
        strong: getComputedStyle(document.documentElement).getPropertyValue('--weight-strong').trim(),
        clear: [clear.textContent, clear.getAttribute('aria-keyshortcuts'), ks.color === probe('var(--accent)')[0]].join(' '),
        gaps: [r(clear).left - r(c).right, r(kids[2]).left - r(clear).right].map(Math.round).join(),
        order: kids.map(k => k.matches('.hk-selection-count') ? 'count' : k.matches('[data-pick-none]') ? 'clear' : k.getAttribute('value') ?? k.localName).join(),
        x: bar.querySelectorAll('.hk-icon-button').length }; })()`);
ok(barLook.words && barLook.figure === `5 true ${barLook.strong} tabular-nums` && barLook.clear === 'Clear Escape true' && barLook.gaps === '8,16'
    && barLook.order === 'count,clear,button,button,button,hk-number,delete' && barLook.x === 0,
    `bar: Selected and / 24 muted, only the count bold in ink, then Clear in the accent, 8 and 16 apart, Delete last, no × ${JSON.stringify(barLook)}`);
// Its buttons .small.flat, each 32 high at radius 8 with no ground of its own; its field small by
// the bar; the bar 50 high round them (H3, item 1; the patterns' step 3).
const barSizes = await p.js(`(() => { const bar = document.getElementById('bar-foot');
    const size = b => { const r = b.getBoundingClientRect(); return [r.width, r.height, getComputedStyle(b).borderTopLeftRadius]; };
    return { bar: bar.getBoundingClientRect().height, marked: bar.querySelectorAll('.small').length,
        buttons: [...bar.querySelectorAll('.hk-button.small')].map(b => size(b).slice(1).join(' ')),
        grounds: [...new Set([...bar.querySelectorAll('.hk-button')].map(b => getComputedStyle(b).backgroundColor))] }; })()`);
ok(barSizes.bar === 50 && barSizes.marked === 5 && barSizes.buttons.length === 4 && barSizes.buttons.every(b => b === '32 8px')
    && barSizes.grounds.join() === 'rgba(0, 0, 0, 0)',
    `bar: its buttons small, 32 at radius 8, no ground of their own, its field small, the bar 50 high ${JSON.stringify(barSizes)}`);
await press(await boxAt(3), SHIFT); await settled();
ok(JSON.stringify(await picked()) === JSON.stringify([keys[1], keys[2], keys[4], keys[5]]), 'pick: a Shift-click straight after a Shift-click is a plain click: its row alone');
await press(await boxAt(7), SHIFT); await settled();
ok(JSON.stringify(await picked()) === JSON.stringify([keys[1], keys[2]]), 'pick: after an untick, Shift-click gives the run back, over rows picked or not');
await press(await boxAt(0), SHIFT); await settled();
ok(JSON.stringify(await picked()) === JSON.stringify(keys.slice(0, 3)), 'pick: and the Shift-click after it is a plain click again');
ok(await p.js(`document.querySelector('#lib .hk-row:nth-child(1)').contains(document.activeElement)`) && await nothingSelected(), 'pick: Shift-click selects no text');
await p.key('Shift', SHIFT); await settled();
ok(await p.js(`getComputedStyle(document.activeElement).outlineStyle`) === 'none', 'pick: Shift pressed and let go on the box clicked draws no focus ring');
await p.key('Tab'); await p.key('Tab', SHIFT); await settled();
ok(await p.js(`getComputedStyle(document.activeElement).outlineStyle`) !== 'none', 'pick: Tab back to it, the ring shows');
await reset();
const twice = await boxAt(2);
await press(twice);
await p.mouse('mousePressed', twice.x, twice.y, 'left', { clickCount: 2 });
await p.mouse('mouseReleased', twice.x, twice.y, 'left', { clickCount: 2 }); await settled();
ok((await picked()).length === 0 && await nothingSelected(), 'pick: a tick and an untick in quick succession select no text');
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
ok(await faint('#lib .hk-row:nth-child(3) .hk-check'), 'ticks: a box ticked and unticked by the pointer goes faint again once the pointer leaves its row');
await p.key('Tab', SHIFT); await p.key('Tab'); await eased();
ok(await full('#lib .hk-row:nth-child(3) .hk-check'), 'ticks: reached by the keys, the box shows in full');

// --- All and none -------------------------------------------------------------------------------
await p.click('#lib [data-pick-all]'); await settled();
ok((await picked()).length === 24 && await p.js(`document.querySelector('#lib [data-pick-all]').getAttribute('aria-checked')`) === 'true', 'all: the head\'s box picks every row shown');
ok(!await p.js(`Boolean(document.querySelector('hk-selection-bar [data-pick-all], hk-selection-bar[place]'))`), 'bar: no Pick all in it (the head\'s box does that), and one place for it');
await p.click('#lib [data-pick-all]'); await settled();
ok((await picked()).length === 0 && !await visible('#bar-foot'), 'all: the head\'s box again picks none, and the bar goes');
// Many rows in one press start no row's fade, the box pressed keeping its own; one tick fades (H8).
// Read in the frame after the press, before it is drawn: the fades started by it, on the rows alone.
const fadesOf = act => p.js(`new Promise(done => { ${act}; requestAnimationFrame(() => {
    const t = document.getAnimations().filter(a => a instanceof CSSTransition && a.effect.target.closest?.('#lib [data-pick]'));
    done({ rows: t.length, pressed: t.filter(a => a.effect.target.closest('.hk-check') === document.activeElement).length }); }); })`);
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
const allFades = await fadesOf(`document.querySelector('#lib [data-pick-all]').click()`); await eased();
const noneFades = await fadesOf(`document.querySelector('#lib [data-pick-all]').click()`); await eased();
const oneFades = await fadesOf(`document.querySelector('#lib .hk-row:nth-child(2) .hk-check').click()`); await eased();
const runFades = await fadesOf(`(() => { const b = document.querySelector('#lib .hk-row:nth-child(6) .hk-check'); b.focus(); b.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })); })()`); await eased();
ok(allFades.rows === 0 && noneFades.rows === 0, `at once: all and none start no row's fade (${allFades.rows}, ${noneFades.rows})`);
ok(oneFades.rows > 0, `at once: one row ticked fades as ever (${oneFades.rows})`);
ok((await picked()).length === 5 && runFades.pressed > 0 && runFades.rows === runFades.pressed, `at once: a Shift run starts no row's fade, the box pressed keeping its own (${runFades.rows}, ${runFades.pressed})`);
ok(!await p.js(`document.getElementById('lib').hasAttribute('data-hk-at-once')`), 'at once: let go once drawn');
await p.js(`document.getElementById('lib').value = []`); await eased();
await p.js(`document.activeElement.blur()`);
await p.key('A', CTRL); await settled();
ok((await picked()).length === 24, 'keys: Ctrl+A under Caps Lock, its key an "A", picks every row shown');
await p.js(`document.getElementById('lib').value = []`); await eased();
await p.key('a', CTRL); await settled();
ok((await picked()).length === 24, 'keys: Ctrl+A picks every row shown');
await p.click('#bar-foot [data-act="Marked read"]'); await settled();
ok((await said()) === 'Marked read: 24 series', 'bar: an action acts on the rows picked');
await p.click('[data-menu="m-sort"]'); await settled();
await p.key('Escape'); await settled();
ok(!await p.js(`document.getElementById('m-sort').matches(':popover-open')`) && (await picked()).length === 24, 'keys: Esc closes an open menu first, the picks kept');
await p.key('Escape'); await settled();
ok((await picked()).length === 0, 'keys: Esc then picks none');
await p.click('#lib-search');
await p.key('a', CTRL); await settled();
ok((await picked()).length === 0, 'keys: Ctrl+A in the search field picks nothing');
await p.js(`document.activeElement.blur()`);

// --- A drag ------------------------------------------------------------------------------------
await reset();
const b2 = await boxAt(2), b5 = await boxAt(5), b4 = await boxAt(4);
await drag(b2, [{ x: b2.x, y: b2.y + 30 }, { x: b2.x + 40, y: b5.y }], true);
ok(JSON.stringify(await picked()) === JSON.stringify(keys.slice(2, 6)), 'drag: down over four boxes picks those four');
await p.mouse('mouseMoved', b4.x, b4.y, 'left', { buttons: 1 }); await settled();
ok(JSON.stringify(await picked()) === JSON.stringify(keys.slice(2, 5)), 'drag: moving back gives the last row up');
await p.mouse('mouseReleased', b4.x, b4.y, 'left'); await settled();
ok(JSON.stringify(await picked()) === JSON.stringify(keys.slice(2, 5)), 'drag: letting go over a box ticks nothing more');
await reset();
const c2 = await boxAt(2), c4 = await boxAt(4);
await drag(c2, [{ x: c2.x, y: c4.y }, { x: c2.x, y: c2.y }]); await settled();
ok((await picked()).length === 0, 'drag: back to the box it began on and let go there, every row is as it was — that one too');
ok(await nothingSelected(), 'drag: selects no text');
await p.js(`document.getElementById('lib').value = ${q(keys.slice(2, 5))}`); await settled();
const b3 = await boxAt(3), b8 = await boxAt(8);
// An untick and a tick in quick succession, then a press held on the same box and dragged: the browser's triple click.
await press(b3);
await p.mouse('mousePressed', b3.x, b3.y, 'left', { clickCount: 2 });
await p.mouse('mouseReleased', b3.x, b3.y, 'left', { clickCount: 2 });
await p.mouse('mousePressed', b3.x, b3.y, 'left', { buttons: 1, clickCount: 3 });
await p.mouse('mouseMoved', b3.x, b8.y, 'left', { buttons: 1 }); await settled();
const midDrag = await nothingSelected();
await p.mouse('mouseReleased', b3.x, b8.y, 'left', { clickCount: 3 }); await settled();
ok(JSON.stringify(await picked()) === JSON.stringify([keys[2]]), 'drag: from a picked box gives up the run');
ok(midDrag && await nothingSelected(), 'drag: giving up a run straight after a tick and an untick selects no text');
await reset();
await p.js(`document.querySelector('#chapters').closest('.hk-scroll').scrollIntoView({ block: 'center' })`); await settled();
const box = await rect('#lists .hk-scroll');
const ch6 = await chapterBoxAt(6);
await drag(ch6, [{ x: ch6.x, y: box.b - 10 }, { x: ch6.x, y: box.b + 30 }], true);
// The list rolls on frame by frame while the button is held: waited for until it has picked on.
await until(`document.querySelector(${q(area)}).scrollTop > 0 && document.getElementById('chapters').value.length > 8`);
const scrolled = await p.js(`document.querySelector(${q(area)}).scrollTop`);
const during = (await p.js(`document.getElementById('chapters').value`)).length;
await p.mouse('mouseReleased', ch6.x, box.b + 30, 'left'); await settled();
ok(scrolled > 0 && during > 8, `drag: held past the list's foot, the list scrolls and picks on (${Math.round(scrolled)} px, ${during} picked)`);
await p.js(`document.getElementById('chapters').value = []`);
// The scrolling box inside the list, the head above it (H9): that box scrolls, the page still.
await p.js(`(() => { const list = document.getElementById('chapters'), area = document.querySelector(${q(area)}), box = area.parentElement;
    box.before(list); list.append(box); area.append(document.getElementById('chapter-rows')); area.scrollTop = 0; box.scrollIntoView({ block: 'center' }); })()`); await settled();
const inner = await rect('#chapters .hk-scroll'), in6 = await chapterBoxAt(6), pageAt = await p.js('scrollY');
await drag(in6, [{ x: in6.x, y: inner.b - 10 }, { x: in6.x, y: inner.b + 30 }], true);
await until(`document.querySelector(${q(area)}).scrollTop > 0 && document.getElementById('chapters').value.length > 8`);
const within = JSON.parse(await p.js(`JSON.stringify({ scrolled: document.querySelector(${q(area)}).scrollTop, picked: document.getElementById('chapters').value.length, page: scrollY })`));
await p.mouse('mouseReleased', in6.x, inner.b + 30, 'left'); await settled();
ok(within.scrolled > 0 && within.picked > 8 && within.page === pageAt, `drag: the scrolling box inside the list, it scrolls and picks on, the page still (${JSON.stringify(within)}, the page at ${pageAt})`);
await p.js(`(() => { const list = document.getElementById('chapters'), area = document.querySelector(${q(area)}), box = area.parentElement;
    list.value = []; list.before(box); list.append(document.getElementById('chapter-rows')); area.append(list); area.scrollTop = 0; })()`); await settled();

// --- Leaving, and quiet sets ----------------------------------------------------------------------
await reset();
await tick(2); await tick(4); await settled();
await p.click('#bar-foot [data-pick-none]'); await settled();
ok((await picked()).length === 0 && await p.js(`document.activeElement?.matches('.hk-check') && document.activeElement.closest('.hk-row')?.dataset.pick === document.getElementById('lib').rows()[4].dataset.pick`),
    'leave: × picks none, focus kept on the list, on the last box ticked');
const before = await said();
await p.js(`document.getElementById('lib').value = ['s1', 's2']`); await eased();
ok((await said()) === before && (await picked()).length === 2 && await visible('#bar-foot'), 'quiet: a value set by a script says nothing, and shows the bar');

// --- Filters, and the empty list ----------------------------------------------------------------
await reset();
/** Each status pill's count, by its value. */
const counts = () => p.js(`Object.fromEntries([...document.querySelectorAll('#lib-status button')].map(b => [b.dataset.value, Number(b.querySelector('.hk-count').textContent)]))`);
const pillsWidth = () => p.js(`document.getElementById('lib-status').getBoundingClientRect().width`);
const atRest = await counts();
const statusSum = Object.entries(atRest).filter(([v]) => v !== 'all').reduce((n, [, c]) => n + c, 0);
ok(await p.js(`document.getElementById('lib-status').value`) === 'all' && atRest.all === 24 && statusSum === 24 && !await p.js(`document.getElementById('lib-status').closest('.hk-list-top').querySelector('.hk-list-count, .hk-button')`),
    `filters: no count beside the heading and no Clear filters; All first and chosen, each pill with its count (${JSON.stringify(atRest)})`);
const libHeading = await p.js(`(() => { const h = document.querySelector('#lists .hk-list-title .hk-title'), s = getComputedStyle(h);
    return { font: s.fontSize + '/' + s.fontWeight, toPills: document.getElementById('lib-status').getBoundingClientRect().left - h.getBoundingClientRect().right }; })()`);
ok(libHeading.font === '26px/650' && Math.abs(libHeading.toPills - 24) < 0.5,
    `heading: the screen's title as Manhwara's (Library, Downloads, Settings …), 26 px weight 650, the pills 24 after it (${JSON.stringify(libHeading)})`);
const apart = await p.js(`(() => { const row = document.getElementById('lib-status'), r = getComputedStyle(row);
    const look = v => { const s = document.createElement('span'); s.style.backgroundColor = v; s.style.borderColor = v; document.body.append(s); const c = getComputedStyle(s).backgroundColor; s.remove(); return c; };
    const pills = [...row.querySelectorAll('button')], chosen = getComputedStyle(row.querySelector('[aria-checked="true"]')), other = getComputedStyle(row.querySelector('[aria-checked="false"]'));
    const gaps = pills.slice(1).map((b, i) => b.getBoundingClientRect().left - pills[i].getBoundingClientRect().right);
    return { noGround: r.backgroundColor === 'rgba(0, 0, 0, 0)' && parseFloat(r.borderTopWidth) === 0, apart: gaps.every(g => g >= 4),
        chosen: chosen.backgroundColor === look('var(--surface-high)') && chosen.borderTopColor === look('var(--hairline-strong)'), other: other.backgroundColor === 'rgba(0, 0, 0, 0)' }; })()`);
ok(apart.noGround && apart.apart && apart.chosen && apart.other, `pills apart: no ground under the row, each pill on its own, only the chosen one with a ground and an edge (${JSON.stringify(apart)})`);
const widthAtRest = await pillsWidth();
await tick(0); await tick(1); await settled();
const gone = (await picked())[0];
const goneTitle = await p.js(`document.querySelector('[data-pick="${gone}"] .hk-row-text > span').textContent`);
await p.click('#lib-search'); for (const k of 'or') await p.key(k); await settled();
const left = await shownKeys();
const searched = await counts();
ok(left.length < 24 && searched.all === left.length && Object.entries(searched).filter(([v]) => v !== 'all').reduce((n, [, c]) => n + c, 0) === left.length,
    `filters: the pills count only the rows the search leaves (All ${searched.all} of 24)`);
ok(Math.abs(await pillsWidth() - widthAtRest) < 0.5, 'filters: the pills keep their widths while their counts change');
const saidBefore = await said();
ok(!left.includes(gone) && !(await picked()).includes(gone) && (await picked()).every(k => left.includes(k)), `filters: a picked row the filter hides is no longer picked (${goneTitle})`);
ok((await said()) === saidBefore, 'filters: rows leaving the pick that way say nothing: the app hid them');
for (const k of 'zzq') await p.key(k); await settled();
ok((await shownKeys()).length === 0 && await visible('#lib-empty') && await visible('#lib .hk-list-head') && await visible('#lists .hk-list-title'), 'empty: no rows, the empty line, the heading and head row kept');
ok((await picked()).length === 0 && !await visible('#bar-foot'), 'empty: nothing picked, no bar');
ok(await p.js(`(() => { const b = document.querySelector('#lib [data-pick-all]'); return b.getAttribute('aria-disabled') === 'true' && b.dataset.tip === 'Nothing here to pick'; })()`), 'empty: the head row\'s tick box greyed, saying why');
await p.click('#lib-empty-clear'); await settled();
ok((await shownKeys()).length === 24 && await p.js(`document.getElementById('lib-search').value`) === '' && !await visible('#lib-empty'), 'empty: its Clear filters brings every row back');
await p.click('#lib-status button[data-value="paused"]'); await settled();
const paused = (await shownKeys()).length;
await p.click('#lib-status button[data-value="reading"]'); await settled();
const reading = (await shownKeys()).length;
const rowsOf = status => p.js(`document.getElementById('lib').rows().filter(r => !r.hidden).every(r => r.dataset.status === ${q(status)})`);
ok(paused > 0 && paused === atRest.paused && reading === atRest.reading && await rowsOf('reading') && await p.js(`document.querySelector('#lib-status [aria-checked="true"]').dataset.value`) === 'reading',
    `filters: a pill shows its status alone, one at a time (${paused} on hold, then ${reading} reading)`);
await p.click('#lib-status button[data-value="all"]'); await settled();
ok((await shownKeys()).length === 24, 'filters: All shows every row again');

// --- The search field ------------------------------------------------------------------------------
await reset();
const clearShown = () => visible('#lists .hk-search-clear');
ok(!await clearShown(), 'search: no × while it is empty');
await p.click('#lib-search'); for (const k of 'salt') await p.key(k); await settled();
ok(await clearShown() && (await shownKeys()).length === 1, 'search: with text, its × at the right');
await p.key('Escape'); await settled();
ok(await p.js(`document.getElementById('lib-search').value`) === 'salt' && await p.js(`document.activeElement !== document.getElementById('lib-search')`), 'search: Esc leaves the field, its text kept');
await p.click('#lists .hk-search-clear'); await settled();
ok(await p.js(`document.getElementById('lib-search').value`) === '' && (await shownKeys()).length === 24 && await p.js(`document.activeElement !== document.getElementById('lib-search')`) && !await clearShown(),
    'search: its × on the field left empties it, every row back, the field still without focus, the × gone');
await p.click('#lib-search'); for (const k of 'salt') await p.key(k); await settled();
await p.click('#lists .hk-search-clear'); await settled();
ok(await p.js(`document.getElementById('lib-search').value`) === '' && (await shownKeys()).length === 24 && await p.js(`document.activeElement === document.getElementById('lib-search')`),
    'search: its × on the field being typed in empties it, the field still focused');

// --- The scrolling box -------------------------------------------------------------------------------
await top();
await p.js(`document.querySelector('#chapters').closest('.hk-scroll').scrollIntoView({ block: 'center' })`); await settled();
const barBox = await rect('#lists hk-scrollbar'), headBox = await rect('#chapters .hk-list-head');
ok(barBox.t >= headBox.b - 0.5, `scrollbar: starts below the head row (bar ${Math.round(barBox.t)}, head's foot ${Math.round(headBox.b)})`);
// The bar seen at its widest (hovered): 8 px, 3 px from the box's edge.
const lastColumn = await p.js(`Math.max(...[...document.querySelectorAll('#chapters .hk-row .hk-end:last-child, #chapters .hk-list-head .hk-end:last-of-type')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; }))`);
const barSeen = barBox.r - 3 - 8;
ok(barSeen - lastColumn >= 12, `scrollbar: at least 12 px between the last column and the bar (${Math.round(barSeen - lastColumn)} px)`);

// --- The wheel in a box, by whole rows ----------------------------------------------------------
// A turn of the wheel moves the box on to a row's edge, as many edges on as the browser's own turn
// is long (one at least), gliding there. The bar leaves the box wherever it lets go; from there the
// wheel's first edge is the next one. The owner's wheel sends 80 px a turn, six or seven turns
// within 70 ms on a quick spin (measured in Chrome on Windows).
const scrollTop = () => p.js(`document.querySelector(${q(area)}).scrollTop`);
const setTop = async t => { await p.js(`document.querySelector(${q(area)}).scrollTop = ${t}`); await settled(); };
const cleanTop = () => p.js(`(() => { const head = document.querySelector('#chapters .hk-list-head').getBoundingClientRect().bottom;
    return [...document.querySelectorAll('#chapters .hk-row')].some(r => Math.abs(r.getBoundingClientRect().top - head) < 0.5); })()`);
const inBox = { x: barBox.l - 300, y: barBox.t + 150 };
const noGlide = `!document.querySelector('#lists hk-scrollbar').glide`;
/**
 * A turn of the wheel, and where the box is once it is `over`: when the box's glide has ended, or,
 * for a turn the box leaves to the browser, when what is given holds; null where the next act
 * follows at once. No pause is owed between turns: measured in this Chrome, a turn is one the page
 * may stop however soon it follows another, whoever took that one (0 to 800 ms apart), and the
 * browser's own scroll of the page is there in one step, not eased.
 */
const turn = async (d, over = noGlide, at = inBox) => {
    await p.mouse('mouseWheel', at.x, at.y, 'none', { deltaX: 0, deltaY: d });
    if (over) { await p.drawn(); await until(over); }
    return scrollTop();
};
// The glide watched from inside the page, so a check reads what happened, not where the box is at
// a moment a busy machine may reach late: each glide's end (where the box is, and its goal), each
// position it passes on the way, each turn of the wheel (whether it could be stopped, and whether it
// came to the box), and wherever the box moves with no glide running and is off a row's edge (the
// browser's own scroll).
await p.js(`(() => {
    const el = document.querySelector(${q(area)}), bar = document.querySelector('#lists hk-scrollbar');
    const w = window.glides = { ends: [], path: [], steps: [], strays: [], turns: [] };
    let glide = bar.glide ?? null;
    // A glide's own position, read each frame before its step (asked for first): the box's rounds
    // away a step back of under a pixel.
    const follow = g => requestAnimationFrame(() => { if (glide !== g) return; w.steps.push(g.pos); follow(g); });
    Object.defineProperty(bar, 'glide', { configurable: true, get: () => glide, set: g => {
        if (glide && !g) w.ends.push({ top: el.scrollTop, goal: glide.goal });
        if (g && !glide) follow(g);
        glide = g;
    } });
    const onEdge = t => Math.abs(t / 44 - Math.round(t / 44)) < 0.02 || t >= el.scrollHeight - el.clientHeight - 0.5;
    el.addEventListener('scroll', () => { if (glide) w.path.push(el.scrollTop); else if (!onEdge(el.scrollTop)) w.strays.push(el.scrollTop); });
    addEventListener('wheel', e => { w.turns.push({ stoppable: e.cancelable, toBox: el.contains(e.target) }); }, { passive: true });
})()`);
const glides = () => p.js('window.glides');
const freshGlides = () => p.js(`(() => { for (const k of ['ends', 'path', 'steps', 'strays', 'turns']) window.glides[k] = []; })()`);
await setTop(0);
const stops = [await turn(100), await turn(53), await turn(400)];
ok(stops.join() === '88,132,528' && await cleanTop(), `wheel: a turn moves whole rows, 2 for 100 px, 1 for 53, 9 for 400, each ending on a row's edge (${stops.join(', ')} px)`);
// From a row's edge mid-box, as the first frame's time can be before the turn's.
await setTop(88); await freshGlides();
await turn(100);
const glided = await glides(), between = glided.steps.filter(t => t > 88 && t < 176);
ok(between.length >= 3 && glided.steps.every((t, i) => t >= 88 && t < 176 && (i === 0 || t >= glided.steps[i - 1])) && glided.ends.length === 1 && glided.ends[0].top === 176 && await scrollTop() === 176,
    `wheel: it glides there, never a step back (from 88 by ${glided.steps.map(t => Math.round(t * 10) / 10).join(' ')} to ${glided.ends.map(e => e.top).join()})`);
await setTop(0);
await turn(100, null);
ok(await turn(100) === 176, 'wheel: two turns in quick succession add up');
await setTop(20);
ok(await turn(100) === 88, 'wheel: from between two rows, the next edge counts as the first (20 → 88 px)');
// At the box's top a turn up goes on to the page, which carries the box 100 px down: from under a
// pointer less than 100 px into it. Chrome then sends the turn down straight after as one that
// cannot be stopped, scrolling the page back with it, and that turn still comes to the box while
// the page's script has not heard of the page's move: the box must not move as well. Once it has
// heard, the turn goes to what is under the pointer and says nothing of the box (1 pair in 10
// beside three other suites, none in 72 alone), so the pair is tried again, six times at most.
// (Measured: with the pointer 150 px into the box, which stays under it, the turn down can be
// stopped every time and the box takes it, whichever pair on the page it is.)
const pageWas = await p.js('scrollY'), nearTop = { x: inBox.x, y: (await rect(area)).t + 60 };
let pair, pairs = 0;
do {
    await p.js(`scrollTo(0, ${pageWas})`); await setTop(0); await freshGlides();
    await turn(-100, null, nearTop);
    // Over: both turns seen, no glide, and the page back where it was, or 100 px up when the box took the turn down.
    await turn(100, `window.glides.turns.length === 2 && ${noGlide} && scrollY === ${pageWas} - (window.glides.turns[1].stoppable && window.glides.turns[1].toBox ? 100 : 0)`, nearTop);
    const seen = await glides(), down = seen.turns[1];
    pair = { sentSo: seen.turns.length === 2 && down.toBox && !down.stoppable, box: await scrollTop(), glides: seen.ends.length };
} while (++pairs < 6 && !pair.sentSo);
await p.js(`scrollTo(0, ${pageWas})`); await settled();
ok(pair.sentSo && pair.box === 0 && pair.glides === 0,
    `wheel: a turn the browser will not let be stopped is the browser's, the box still (${pair.sentSo ? 'sent so' : `never sent so to the box in ${pairs} pairs`}; box ${pair.box} px, ${pair.glides} glides)`);
// The owner's wheel as recorded in Chrome on Windows over this box: [ms since the last turn, px].
// Replayed with its timing, every glide must end on its goal, a row's edge, none giving way; the
// box must never move off a row's edge without one; and it must rest on an edge at the end. (The
// owner turned on past the box's end, so the page moves too, as it should.) (The wheel before
// fdfc445's fix rested 20 to 40 px between rows here: the end let turns through to the browser,
// and its goal was lost between turns.) Read from inside the page, not at the pauses' ends: on a
// busy machine a glide was read still moving (2026-11-08).
const recorded = [[0,80],[21,80],[7,80],[13,80],[14,80],[14,80],[542,80],[21,80],[14,80],[14,80],[13,80],[21,80],[49,80],[500,80],[35,80],[41,80],[28,80],[37,80],[63,80],[268,-80],[24,-80],[18,-80],[24,-80],[28,-80],[41,-80],[324,-80],[69,-80],[28,-80],[28,-80],[35,-80],[819,-80],[347,-80],[591,-80],[20,-80],[21,-80],[21,-80],[28,-80],[31,-80],[275,-80],[13,-80],[14,-80],[15,-80],[20,-80],[30,-80],[42,-80],[428,80],[674,80],[333,80],[21,80],[28,80],[14,80],[21,80],[34,80],[855,80],[14,80],[7,80],[13,80],[7,80],[7,80],[7,80],[799,80],[14,80],[10,80],[15,80],[3,80],[16,80],[4,80],[591,-80],[42,-80],[514,-80],[13,-80],[8,-80],[13,-80],[14,-80],[14,-80],[14,-80],[42,-80],[514,-80],[21,-80],[27,-80],[21,-80],[42,-80],[646,80],[14,80],[7,80],[7,80],[6,80],[14,80],[7,80]];
await setTop(0); await freshGlides();
for (const [gap, d] of recorded) {
    await wait(gap);
    await p.mouse('mouseWheel', inBox.x, inBox.y, 'none', { deltaX: 0, deltaY: d });
}
await p.drawn();
const replayRested = await until(noGlide);
const replay = await glides(), replayEnd = await scrollTop();
const offGoal = replay.ends.filter(e => Math.abs(e.top - e.goal) > 0.5 || Math.abs(e.top / 44 - Math.round(e.top / 44)) > 0.02);
ok(replayRested && replay.ends.length > 10 && offGoal.length === 0 && replay.strays.length === 0 && replayEnd % 44 === 0,
    `wheel: the owner's recorded turns, replayed, glide on to rows' edges (${replay.ends.length} glides, ${offGoal.length} off their goal ${offGoal.map(e => `${e.top}/${e.goal}`).join(' ')}; ${replay.strays.length} stops off an edge without one ${replay.strays.slice(0, 8).join(' ')}; at the end ${replayEnd} px)`);
await setTop(0); await freshGlides();
await turn(100, null);
await setTop(300); await until(noGlide);
const yielded = await glides();
ok(await scrollTop() === 300 && yielded.ends.length === 1 && yielded.ends[0].top === 300 && yielded.ends[0].goal === 88,
    `wheel: its glide gives way when the bar or a key moves the box (${yielded.ends.map(e => `ended at ${e.top} on its way to ${e.goal}`).join()}; box ${await scrollTop()} px)`);
await setTop(0);
ok(await turn(10, `${noGlide} && document.querySelector(${q(area)}).scrollTop > 0`) === 10, 'wheel: a touchpad\'s glide (10 px) is the browser\'s own');
await p.js(`document.documentElement.dataset.motion = 'off'`);
await setTop(0);
const noMotion = await turn(100, null);
await p.js(`document.documentElement.dataset.motion = 'normal'`);
ok(noMotion === 88, `wheel: with motion off, it is there at once (${noMotion} px)`);
await setTop(0);
const handle = await rect('#lists hk-scrollbar .hk-scroll-handle');
const grab = { x: handle.l + handle.w / 2, y: handle.t + 10 };
await drag(grab, [{ x: grab.x, y: grab.y + 7 }, { x: grab.x, y: grab.y + 13 }], true); await settled();
const held = await scrollTop();
// Let go, the box at rest with no glide running: a glide begun on letting go would be waited out, and seen.
await p.mouse('mouseReleased', grab.x, grab.y + 13, 'left'); await settled(noGlide);
ok(held % 44 !== 0 && await scrollTop() === held, `bar: its handle lets go between two rows, and the box stays there (${Math.round(held)} px)`);
const endTop = await turn(20000);
const pageBefore = await p.js('scrollY');
const stillEnd = await turn(100, `scrollY > ${pageBefore}`);
const pageAfter = await p.js('scrollY');
ok(endTop === await p.js(`(() => { const a = document.querySelector(${q(area)}); return a.scrollHeight - a.clientHeight; })()`) && stillEnd === endTop && pageAfter > pageBefore,
    `wheel: at its end, a turn goes on to the page (${endTop} px; page ${Math.round(pageBefore)} → ${Math.round(pageAfter)})`);
await setTop(0);
await top();
const libRow = await rect('#lib .hk-row:nth-child(4)');
const pageFrom = await p.js('scrollY');
await turn(100, `scrollY !== ${pageFrom}`, { x: libRow.l + 300, y: libRow.t + 10 });
const pageMoved = await p.js('scrollY') - pageFrom;
ok(pageMoved === 100, `wheel: on a page list, the browser's own turn (${Math.round(pageMoved)} px)`);

// --- A list in groups ------------------------------------------------------------------------------------
await reset();
const ups = () => p.js(`document.getElementById('updates').value`);
const groupKeys = id => p.js(`[...document.querySelectorAll('#${id} [data-pick]')].map(r => r.dataset.pick)`);
const allBox = n => `#updates .hk-group:nth-of-type(${n}) [data-pick-all]`;
const boxState = sel => p.js(`document.querySelector(${q(sel)}).getAttribute('aria-checked')`);
const upRowBox = key => `#updates [data-pick="${key}"] .hk-check`;
const newKeys = await groupKeys('up-new'), seenKeys = await groupKeys('up-seen');
await p.js(`document.getElementById('updates').scrollIntoView({ block: 'center' })`); await settled();
const headX = (await rect(allBox(1))).l, rowX = (await rect(upRowBox(newKeys[0]))).l, seenHeadX = (await rect(allBox(2))).l;
ok(Math.abs(headX - rowX) < 0.5 && Math.abs(seenHeadX - rowX) < 0.5, `groups: each heading's tick box in the rows' box column (${headX}, ${seenHeadX}, rows ${rowX})`);
// Waited for, not read a fixed time after: the bar fades in from opacity 0, which a busy machine
// can still be at 200 ms on (once in 60 runs, 2026-11-10).
await p.click(allBox(1));
const groupPicked = { value: `JSON.stringify(document.getElementById('updates').value) === ${q(JSON.stringify(newKeys))}`,
    own: `document.querySelector(${q(allBox(1))}).getAttribute('aria-checked') === 'true'`,
    other: `document.querySelector(${q(allBox(2))}).getAttribute('aria-checked') === 'false'`,
    bar: `(() => { const e = document.getElementById('bar-updates'); return e.checkVisibility() && getComputedStyle(e).opacity !== '0'; })()` };
await until(Object.values(groupPicked).join(' && '));
const groupUps = await ups(), groupBar = await p.js(groupPicked.bar);
ok(await p.js(groupPicked.value) && await p.js(groupPicked.own) && await p.js(groupPicked.other) && groupBar,
    `groups: a group's pick-all picks its rows alone (${newKeys.length} of ${newKeys.length + seenKeys.length}), the bar comes (picked ${groupUps.length}, ${JSON.stringify(groupUps) === JSON.stringify(newKeys) ? 'its group\'s' : 'not its group\'s'}; boxes ${await boxState(allBox(1))}, ${await boxState(allBox(2))}; the bar ${groupBar ? 'shown' : 'not shown'})`);
await p.click(upRowBox(seenKeys[1])); await settled();
ok(await boxState(allBox(2)) === 'mixed' && await boxState(allBox(1)) === 'true', 'groups: one row picked in a group marks that group alone as partly picked');
await p.click(allBox(1)); await settled();
ok(JSON.stringify(await ups()) === JSON.stringify([seenKeys[1]]) && await boxState(allBox(1)) === 'false', 'groups: pressed again, it gives back its group\'s rows, the other group\'s picks kept');
await p.js(`document.getElementById('updates').value = []`); await settled();
await p.click(upRowBox(newKeys[3])); await settled();
await press(await p.centre(upRowBox(seenKeys[1])), SHIFT); await settled();
ok(JSON.stringify(await ups()) === JSON.stringify([newKeys[3], newKeys[4], seenKeys[0], seenKeys[1]]), `groups: Shift-click runs over the groups' line (${JSON.stringify(await ups())})`);
await p.click('#up-read'); await settled();
ok((await groupKeys('up-new')).length === newKeys.length - 2 && (await groupKeys('up-seen')).length === seenKeys.length + 2, 'groups: Mark read moves the picked new rows to Seen');
await p.click('#up-clear'); await settled();
const seenEmpty = await p.js(`(() => { const b = document.querySelector(${q(allBox(2))}); return { rows: document.querySelectorAll('#up-seen [data-pick]').length, empty: Boolean(document.querySelector('#up-seen .hk-empty')), pad: (s => s.paddingTop + ' ' + s.paddingBottom)(getComputedStyle(document.querySelector('#up-seen .hk-empty'))), greyed: b.getAttribute('aria-disabled'), tip: b.dataset.tip ?? null }; })()`);
ok(seenEmpty.rows === 0 && seenEmpty.empty && seenEmpty.pad === '24px 24px' && seenEmpty.greyed === 'true' && seenEmpty.tip === 'Nothing here to pick' && await p.js(`document.querySelector(${q(allBox(1))}).getAttribute('aria-disabled')`) === 'false',
    `groups: a group with nothing to pick keeps its heading, its empty line small (24 above and below), its box greyed, saying why (${JSON.stringify(seenEmpty)})`);
await p.js(`document.getElementById('updates').value = []`); await settled();

// --- A picture at a row's start ------------------------------------------------------------------------
// Each figure as measured in Manhwara's own app (its built web app, the library and New chapters,
// 2026-11-05), and the letter as Prospera's entries (EntriesScreen.kt).
await top();
/** Each picture of a kind on the page, against its row, its tick box, its title and the name over it. */
const pictures = sel => p.js(`[...document.querySelectorAll(${q(sel)})].filter(e => e.checkVisibility()).map(e => {
    const r = e.getBoundingClientRect(), row = e.closest('.hk-row'), rr = row.getBoundingClientRect(), box = row.querySelector('.hk-check')?.getBoundingClientRect();
    const title = row.querySelector('.hk-row-text > :first-child'), tr = title.getBoundingClientRect(), tc = getComputedStyle(title), sub = row.querySelector('.hk-row-text > :nth-child(2)');
    const head = row.closest('.hk-group')?.querySelector('.hk-group-head') ?? row.closest('hk-picks, .hk-list').querySelector('.hk-list-head');
    const name = head.children[[...row.children].indexOf(e.closest('.hk-row > *'))];
    const nameX = (name.querySelector('hk-sort > button') ?? name).getBoundingClientRect().left, c = getComputedStyle(e), line = parseFloat(getComputedStyle(row).borderTopWidth);
    return { w: r.width, h: r.height, radius: c.borderTopLeftRadius, ground: c.backgroundColor, shadow: c.boxShadow, row: rr.height, above: r.top - rr.top - line, below: rr.bottom - r.bottom,
        fromTick: box ? r.left - box.right : null, toTitle: tr.left - r.right, title: tc.fontSize + '/' + tc.fontWeight, sub: sub ? getComputedStyle(sub).fontSize + '/' + getComputedStyle(sub).fontWeight + '/' + getComputedStyle(sub).color : null,
        overName: r.left - nameX, alt: e.getAttribute('alt'), hidden: e.getAttribute('aria-hidden') }; })`);
const same = (list, f) => list.length > 0 && list.every(f);
const firstOff = (list, f) => JSON.stringify(list.find(c => !f(c)) ?? 'all');
const libCovers = await pictures('#lib .hk-picture'), upCovers = await pictures('#updates .hk-picture'), letters = await pictures('.hk-picture.hk-letter');
const covers = [...libCovers, ...upCovers];
const coverRows = await p.js(`[...document.querySelectorAll('#lib .hk-row, #updates .hk-row')].filter(r => r.checkVisibility()).length`);
const coverLook = c => c.w === 36 && c.h === 50 && c.radius === '6px' && c.ground === 'rgba(0, 0, 0, 0)' && c.shadow === 'none';
ok(covers.length === coverRows && same(covers, coverLook), `picture: a cover in every row of the library and New chapters, 36 × 50, 6 px corners, no ground, no shadow (${covers.length} of ${coverRows}; ${firstOff(covers, coverLook)})`);
const coverRow = c => c.row === 67 && c.above === 8 && c.below === 8;
ok(same(covers, coverRow), `picture: 8 px above and below the cover, the row 67 with its line (${firstOff(covers, coverRow)})`);
ok(same(libCovers, c => c.fromTick === 28) && same(upCovers, c => c.fromTick === 20), `picture: the tick box 28 before the cover in the library, 20 in New chapters (${libCovers[0]?.fromTick} / ${upCovers[0]?.fromTick})`);
const muted = await colourOf('var(--text-muted)');
const besideCover = c => Math.abs(c.toTitle - 14) < 0.5 && c.title === '14px/600';
ok(same(covers, besideCover) && same(libCovers, c => c.sub === null) && same(upCovers, c => c.sub === `13px/400/${muted}`),
    `picture: the title 14 after the cover in 14 px, weight 600; alone in the library, a grey line of 13 px in New chapters (${firstOff(covers, besideCover)}; ${upCovers[0]?.sub})`);
const all = [...covers, ...letters];
ok(same(all, c => Math.abs(c.overName) < 0.5), `picture: the column's name in the head row, or the group's heading, starts where the picture does (${firstOff(all, c => Math.abs(c.overName) < 0.5)})`);
const raised = await colourOf('var(--surface-high)');
const letterLook = c => c.w === 38 && c.h === 38 && c.radius === '50%' && c.ground === raised && Math.abs(c.toTitle - 12) < 0.5;
ok(same(letters, letterLook), `picture: a letter in a circle 38 across on the raised surface, 12 before the title (${firstOff(letters, letterLook)})`);
const letter = await p.js(`(() => { const e = document.querySelector('.hk-letter'), s = e.firstElementChild.getBoundingClientRect(), r = e.getBoundingClientRect();
    const c = getComputedStyle(e); return { off: (s.top + s.bottom) / 2 - (r.top + r.bottom) / 2, caps: s.height / parseFloat(c.fontSize), colour: c.color, type: c.fontSize + '/' + c.fontWeight }; })()`);
ok(Math.abs(letter.off) < 0.5 && letter.caps > 0.6 && letter.caps < 0.8 && letter.colour === muted && letter.type === '14px/500',
    `picture: the letter grey, 14 px, weight 500, its capitals in the circle's middle (${JSON.stringify(letter)})`);
ok(same(covers, c => c.alt === '') && same(letters, c => c.hidden === 'true'), 'picture: says nothing to a screen reader, the title beside it names the thing');
const failing = await p.js(`(async () => { const img = document.querySelector('#lib .hk-picture'), src = img.src;
    img.src = 'data:image/png;base64,AAAA'; await new Promise(go => { img.onerror = go; setTimeout(go, 2000); });
    const r = img.getBoundingClientRect(), row = img.closest('.hk-row').getBoundingClientRect().height; img.onerror = null; img.src = src; return { w: r.width, h: r.height, row }; })()`);
ok(failing.w === 36 && failing.h === 50 && failing.row === 67, `picture: a cover that fails to load keeps its box, the row its height (${JSON.stringify(failing)})`);

// --- Columns 24 apart, hiding when too narrow ------------------------------------------------------
// As Manhwara's library (its built web app, 2026-11-06): its columns 24 apart; when narrow it
// leaves its last column out, and the columns left take its room. The order in which things give
// way as the list narrows, and hiding by importance, are the owner's (2026-11-07).
await reset();
const tracks = () => p.js(`(() => { const r = document.querySelector('#lib .hk-row'), h = document.querySelector('#lib .hk-list-head'), c = getComputedStyle(r);
    return { gap: c.columnGap, headGap: getComputedStyle(h).columnGap, n: c.gridTemplateColumns.split(' ').length, title: Math.round(parseFloat(c.gridTemplateColumns.split(' ')[1])), boxGap: getComputedStyle(document.querySelector('#chapters .hk-row')).columnGap,
        name: document.querySelector('#lib hk-sort[value="updated"]').checkVisibility(), cells: [...document.querySelectorAll('#lib .hk-row [data-hk-hide]')].filter(e => e.checkVisibility()).length }; })()`);
const wide = await tracks();
ok(wide.gap === '24px' && wide.headGap === '24px' && wide.boxGap === '12px', `columns: 24 apart in the library, head row and rows alike; 12 in a list that says nothing (${JSON.stringify(wide)})`);
const lineX = await p.js(`(() => { const r = document.querySelector('#lib .hk-row'); return [r.querySelector('.hk-check'), r.querySelector('.hk-row-main')].map(e => { const r = e.getBoundingClientRect(); return { x: r.x, width: r.width }; }); })()`);
ok(Math.abs(lineX[1].x - lineX[0].x - lineX[0].width - 28) < 0.5, `columns: the tick box keeps its own distance to the cover however far apart the columns stand (${lineX[1].x - lineX[0].x - lineX[0].width})`);
ok(wide.n === 5 && wide.name && wide.cells === 24, `columns: Updated stands where the list is wide (${JSON.stringify(wide)})`);
// As the list narrows, what gives way, in INTERFACE.md's order (worked out in order.mjs from the
// floors, Read 44 to 64, Status 100 to 120, Updated 84 to 88, the titles measured apart from
// columns.js): at each window width, the stage the list should be in, and the list as it is.
const libWidth = () => p.js(`document.getElementById('lib').clientWidth`);
const laidOut = () => p.js(`(() => { const l = document.getElementById('lib'), r = l.querySelector('.hk-row'), s = getComputedStyle(r);
    return { list: l.clientWidth, room: r.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), gap: parseFloat(s.columnGap), tracks: s.gridTemplateColumns.split(' ').map(parseFloat),
        words: ${wordsJs}(l, 1), lead: parseFloat(getComputedStyle(r.children[1]).marginLeft) + parseFloat(s.columnGap), name: l.querySelector('hk-sort[value="updated"]').checkVisibility(),
        cells: [...l.querySelectorAll('.hk-row [data-hk-hide]')].filter(e => e.checkVisibility()).length, over: [...l.querySelectorAll('.hk-row, .hk-list-head')].some(e => e.scrollWidth > e.clientWidth) }; })()`);
const libFloors = [44, 100, 84], libWidths = [64, 120, 88];
for (const [width, stage, what] of [
    [900, 'widths', 'the title\'s room past its longest title gives way first, the columns at their widths'],
    [700, 'widths', 'the columns narrower, toward their floors, the title at its longest title'],
    [580, 'gap', 'the columns at their floors, the gap narrower than 24'],
    [570, 'floor', 'the title at its floor (its titles all shorter), the gap narrowed to keep it there'],
    [545, 'widths after a hide', 'Updated hidden, its name and cells and its track, the gap and the title back first'],
    [440, 'squeezed after a hide', 'nothing left to hide, the title alone below its floor']]) {
    await resize(width);
    const d = await laidOut();
    const want = expectedFit({ room: d.room, columns: [{ floor: 20 }, { floor: 44 }, { floor: 100 }, { floor: 84, rank: 1 }], words: d.words, lead: d.lead, most: 24 });
    const others = d.tracks.slice(2), at = list => others.every((t, i) => Math.abs(t - list[i]) < 0.5);
    const shape = want.hidden ? !d.name && d.cells === 0 && d.tracks.length === 4 : d.name && d.cells === 24 && d.tracks.length === 5;
    const good = `${want.stage}${want.hidden ? ' after a hide' : ''}` === stage && shape && !d.over && Math.abs(d.gap - want.gap) < 0.5 && d.tracks[1] >= want.title - 0.5
        && (want.stage === 'widths' ? d.tracks[1] <= want.title + 0.5 || at(libWidths) : at(libFloors));
    ok(good, `columns: at ${d.list}, ${what} (${JSON.stringify({ d, want })})`);
    if (stage === 'gap') {
        const tickTo = await p.js(`(() => { const r = document.querySelector('#lib .hk-row'); return r.querySelector('.hk-row-main').getBoundingClientRect().x - r.querySelector('.hk-check').getBoundingClientRect().right; })()`);
        ok(Math.abs(tickTo - 28) < 0.5, `columns: with the gap narrowed to ${d.gap}, the tick box keeps its distance to the cover (${tickTo})`);
    }
    if (width === 545) {
        const narrowAudit = await p.js(alignAudit.replace(`'body *'`, `'#lib *'`));
        ok(narrowAudit.off.length === 0, `columns: narrow, the rows still line up (${narrowAudit.off.length} off${narrowAudit.off.length ? '\n' + report(narrowAudit.off) : ''})`);
    }
}
await resize(1400);
ok((await tracks()).n === 5, 'columns: wide again, Updated is back');

// --- Other views: cards and a grid of covers -----------------------------------------------------------
// Each figure as measured in Manhwara's library, its Banners and Covers views (2026-11-06).
// A view's look is read where it ends: a card's edge and art and the tick boxes ease.
const view = async v => { await p.click(`#lib-view button[data-value="${v}"]`); await settled(); await top(); await eased(); };
const switchLook = await p.js(`[...document.querySelectorAll('#lib-view button')].map(b => { const r = b.getBoundingClientRect(), i = b.querySelector('svg').getBoundingClientRect();
    return r.width + 'x' + r.height + ' ' + i.width + ' ' + b.getAttribute('role') + ' ' + b.getAttribute('aria-checked'); })`);
ok(switchLook.join() === '34x30 18 radio true,34x30 18 radio false,34x30 18 radio false', `view: the switch, three icons 34 × 30, the icon 18, one of them chosen (${switchLook})`);
const atCards = await p.centre('#lib-view button[data-value="cards"]');
await p.mouse('mouseMoved', atCards.x, atCards.y, 'none'); await until(`document.querySelector('.hk-tooltip.shown') !== null`);
ok(await p.js(`document.querySelector('.hk-tooltip.shown')?.textContent`) === 'As cards', 'view: each icon names its view in a tooltip');
await p.js(`document.getElementById('lib').value = ['s2']`);
await view('cards');
/** The first two things shown in the library, and what is in the first. */
const cardLook = () => p.js(`(() => { const shown = [...document.getElementById('lib-rows').children].filter(c => c.checkVisibility()), a = shown[0], b = shown[1];
    const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect(), head = document.querySelector('#lib .hk-list-head').getBoundingClientRect(), c = getComputedStyle(a);
    const box = a.querySelector('.hk-check'), bx = box.getBoundingClientRect(), pic = a.querySelector('.hk-picture'), pr = pic.getBoundingClientRect(), pc = getComputedStyle(pic);
    const t = a.querySelector('.hk-row-text > :first-child'), tr = t.getBoundingClientRect(), tc = getComputedStyle(t), s = a.querySelector('.hk-row-text > :nth-child(2)'), sr = s.getBoundingClientRect();
    const art = getComputedStyle(a.querySelector('.hk-card-art'));
    return { h: ar.height, apart: br.top - ar.bottom, underHead: ar.top - head.bottom, radius: c.borderTopLeftRadius, edge: c.borderTopWidth + ' ' + c.borderTopColor, ground: c.backgroundColor,
        tickIn: bx.left - ar.left, tickToPicture: pr.left - bx.right, picture: pr.width + 'x' + pr.height + ' ' + pc.borderTopLeftRadius + ' ' + pc.boxShadow, toTitle: tr.left - pr.right,
        title: tc.fontSize + '/' + tc.fontWeight + '/' + tc.lineHeight + '/' + tc.webkitLineClamp, under: sr.top - tr.bottom, sub: getComputedStyle(s).fontSize + '/' + getComputedStyle(s).color,
        tick: +getComputedStyle(box).opacity, art: art.filter + ' ' + art.opacity }; })()`);
const card = await cardLook();
const hairline = await colourOf('var(--hairline)');
ok(card.h === 116 && card.apart === 10 && card.underHead === 8 && card.radius === '18px' && card.edge === `1px ${hairline}` && card.ground === surfaceLow,
    `cards: 116 high, 10 apart, 8 under the head row, on the low surface with a faint edge, 18 px corners (${JSON.stringify(card)})`);
ok(card.tickIn === 17 && card.tickToPicture === 16 && card.picture === '64x90 9px rgba(0, 0, 0, 0.45) 0px 6px 16px 0px' && card.toTitle === 18,
    `cards: the tick box 16 inside the edge, the picture 16 after it, 64 × 90 with 9 px corners and a shadow, the title 18 after it (${JSON.stringify(card)})`);
ok(card.title === '16px/650/20px/2' && Math.abs(card.under - 6) < 0.5 && card.sub === `13px/${muted}`,
    `cards: the title 16 px, weight 650, up to two lines; a grey line of 13 px 6 under it (${JSON.stringify(card)})`);
ok(card.art === 'blur(28px) saturate(1.4) brightness(0.5) 0.85', `cards: the cover blurred behind, dimmed (${card.art})`);
const lightArt = await p.js(`(async () => { const { paletteOf, paint } = await import(new URL('../theme.js', location.href).href), root = document.documentElement, was = root.getAttribute('style');
    paint(paletteOf('#f4f1ea', '#6e9be8')); const art = document.querySelector('#lib-rows .hk-card-art'); art.style.transition = 'none'; const c = getComputedStyle(art), got = c.filter + ' ' + c.opacity; art.style.transition = '';
    root.setAttribute('style', was ?? ''); return got; })()`);
ok(lightArt === 'blur(28px) saturate(1.4) brightness(1.05) 0.34', `cards: on a light theme the cover kept bright and faded, so dark words read over it (${lightArt})`);
const pickedCard = await p.js(`(() => { const a = document.querySelector('#lib-rows [data-pick="s2"]'), c = getComputedStyle(a); return { edge: c.borderTopColor, ground: c.backgroundColor, box: a.querySelector('.hk-check').getAttribute('aria-checked') }; })()`);
const accent = await colourOf('var(--accent)');
ok(pickedCard.edge === accent && pickedCard.ground === surfaceLow && pickedCard.box === 'true' && JSON.stringify(await picked()) === '["s2"]',
    `cards: the pick kept from the rows; a picked card's edge the accent, its ground as it was (${JSON.stringify(pickedCard)})`);
const cardHead = await p.js(`(() => { const h = document.querySelector('#lib .hk-list-head'), m = h.querySelector('.hk-sort-menu'), hr = h.getBoundingClientRect(), mr = m.getBoundingClientRect();
    return { names: [...h.querySelectorAll('hk-sort')].filter(s => s.checkVisibility()).map(s => s.value).join(), menu: m.checkVisibility(), end: hr.right - 8 - mr.right,
        says: m.querySelector('[data-menu-value]')?.textContent, sign: m.querySelector('.hk-sort-sign').dataset.sign,
        parts: [...m.children].map(c => c.matches('.hk-sort-sign') ? 'sign' : c.matches('[data-menu-value]') ? 'value' : c.localName).join() }; })()`);
ok(cardHead.names === 'title' && cardHead.menu && Math.abs(cardHead.end) < 0.5 && cardHead.says === 'Updated' && cardHead.sign === 'highest-first' && cardHead.parts === 'sign,value,svg',
    `cards: the head row keeps Title and the search, the column names give way to a sort menu at its end: the order's arrow, the sort, ⌄ (${JSON.stringify(cardHead)})`);

// The sort menu: its sorts, then under a hairline the chosen one's two orders. A sort picked comes in
// its own order; the current one picked again stays; an order picked turns the list.
await p.js(`window.sortSaid = []; document.getElementById('lib-sort').addEventListener('sort', e => sortSaid.push(e.detail.value + ':' + e.detail.order))`);
const openSort = async () => { await p.click('#lib .hk-sort-menu'); await settled(); };
const sortTo = async v => { await openSort(); await p.click(`#lib-sort button[data-value="${v}"]`); await settled(); };
// An order not drawn is closed on and left for the checks to find, not thrown on.
const orderTo = async o => { await openSort(); const item = `#lib-sort button[data-order="${o}"]`; if (await p.js(`Boolean(document.querySelector('${item}'))`)) await p.click(item); else await openSort(); await settled(); };
const menuState = () => p.js(`(() => { const m = document.querySelector('#lib .hk-sort-menu'), menu = document.getElementById('lib-sort');
    return { says: m.querySelector('[data-menu-value]')?.textContent, sign: m.querySelector('.hk-sort-sign').dataset.sign, label: m.getAttribute('aria-label'),
        end: (() => { const h = m.parentElement, at = () => Math.round((h.getBoundingClientRect().right - 8 - m.getBoundingClientRect().right) * 10) / 10;
            // The fixture's last track is auto, as wide as the button; an app's may be wider, where
            // the button still stands against the row's end, as wide as its words (not stretched).
            const own = at(), w = m.getBoundingClientRect().width; h.style.gridTemplateColumns = '20px minmax(0, 1fr) 160px';
            const wide = at(), stretched = m.getBoundingClientRect().width - w; h.style.gridTemplateColumns = ''; return Math.max(Math.abs(own), Math.abs(wide), Math.abs(stretched)); })(),
        title: document.querySelector('#lib hk-sort[value="title"]').getAttribute('aria-sort'), current: menu.querySelector('[data-value][aria-checked="true"]')?.dataset.value,
        orders: [...menu.querySelectorAll('.hk-sort-orders > button')].map(b => b.textContent + (b.getAttribute('aria-checked') === 'true' ? '*' : '') + (b.getAttribute('aria-disabled') === 'true' ? '-' : '')).join('|'),
        last: menu.lastElementChild.matches('.hk-sort-orders') && menu.lastElementChild.previousElementSibling.matches('hr') }; })()`);
const cardTitles = () => p.js(`document.getElementById('lib').rows().map(r => r.querySelector('.hk-row-text > span').textContent)`);
await sortTo('title');
const byTitle = await cardTitles(), m1 = await menuState();
ok(JSON.stringify(byTitle) === JSON.stringify([...byTitle].sort((a, b) => a.localeCompare(b))) && m1.says === 'Title' && m1.sign === 'lowest-first' && m1.title === 'ascending' && m1.current === 'title' && Math.abs(m1.end) < 0.5,
    `sort menu: a pick sorts by it in its own order, the button names it with the order's arrow, still against the head row's end and as wide as its words, a wider track or not, the column name agrees (${JSON.stringify(m1)})`);
ok(m1.orders === 'A to Z*|Z to A' && m1.last, `sort menu: under a hairline, last, the chosen sort's two orders, its own first, the current one shaded (${JSON.stringify(m1)})`);
await sortTo('title');
const m2 = await menuState();
ok(JSON.stringify(await cardTitles()) === JSON.stringify(byTitle) && m2.sign === 'lowest-first' && m2.title === 'ascending' && (await p.js('sortSaid')).length === 1,
    `sort menu: the current sort picked again stays as it is, saying nothing (${JSON.stringify(m2)} ${await p.js('sortSaid')})`);
await orderTo('descending');
const m3 = await menuState();
ok(JSON.stringify(await cardTitles()) === JSON.stringify([...byTitle].reverse()) && m3.sign === 'highest-first' && m3.title === 'descending' && m3.current === 'title' && m3.orders === 'A to Z|Z to A*',
    `sort menu: an order picked turns the list to it, the sort kept, its arrow highest first (${JSON.stringify(m3)})`);
await sortTo('updated');
const m4 = await menuState();
ok(m4.sign === 'highest-first' && m4.says === 'Updated' && m4.title === 'none' && m4.orders === 'Newest first*|Oldest first' && m4.label === 'Sort: Updated, newest first'
    && JSON.stringify(await p.js('sortSaid')) === JSON.stringify(['title:ascending', 'title:descending', 'updated:descending']),
    `sort menu: another sort in its own order (newest first), its orders in the group; says sort for every pick that changes either (${JSON.stringify(m4)} ${await p.js('sortSaid')})`);
await sortTo('status');
const m5 = await menuState();
ok(m5.orders === 'Ascending*|Descending' && m5.sign === 'lowest-first', `sort menu: a sort with no names for its orders, Ascending and Descending (${JSON.stringify(m5)})`);
// The audit reads places: the sort's button, just pressed, stood 1.5 px off its line in 2 runs of 12 at 4 at once.
await sortTo('updated'); await eased();
const cardsAudit = await p.js(alignAudit.replace(`'body *'`, `'#lists *'`));
ok(cardsAudit.off.length === 0, `cards: aligned (${cardsAudit.compared} pairs, ${cardsAudit.off.length} off${cardsAudit.off.length ? '\n' + report(cardsAudit.off) : ''})`);

await p.js(`document.getElementById('lib').value = []`); await settled();
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
ok(await opacity('#lib-rows > :first-child .hk-check') === 0.5, 'cards: with nothing picked, the tick boxes half seen at rest');
await view('covers');
const coverLook2 = () => p.js(`(() => { const grid = document.getElementById('lib-rows'), g = getComputedStyle(grid), shown = [...grid.children].filter(c => c.checkVisibility());
    const cols = g.gridTemplateColumns.split(' ').map(parseFloat), a = shown[0], ar = a.getBoundingClientRect();
    const next = shown.find(c => c.getBoundingClientRect().top > ar.bottom), nr = next.getBoundingClientRect(), side = shown[1].getBoundingClientRect();
    const pic = a.querySelector('.hk-cover-picture'), pr = pic.getBoundingClientRect(), pc = getComputedStyle(pic), box = a.querySelector('.hk-check'), bx = box.getBoundingClientRect();
    const t = a.querySelector('.hk-cover-title'), tr = t.getBoundingClientRect(), tc = getComputedStyle(t);
    const badge = grid.querySelector('.hk-badge'), b = badge.getBoundingClientRect(), bc = getComputedStyle(badge), bp = badge.closest('.hk-cover').getBoundingClientRect();
    return { cols: cols.length, narrowest: Math.min(...cols), fits: Math.floor((grid.clientWidth + 20) / 196), down: nr.top - ar.bottom, across: side.left - ar.right,
        ratio: Math.round(pr.height / pr.width * 1000) / 1000, radius: pc.borderTopLeftRadius, shadow: pc.boxShadow, tick: [bx.left - pr.left, bx.top - pr.top], tickSeen: +getComputedStyle(box).opacity, tickLook: getComputedStyle(box).backgroundColor + ' ' + getComputedStyle(box).borderTopColor,
        toTitle: tr.top - pr.bottom, title: tc.fontWeight + '/' + tc.lineHeight + '/' + tc.webkitLineClamp + '/' + tr.height,
        badge: [Math.round(bp.right - b.right), Math.round(b.top - bp.top), b.height, bc.backgroundColor, bc.color, bc.fontSize + '/' + bc.fontWeight] }; })()`);
const cv = await coverLook2();
ok(cv.cols === cv.fits && cv.narrowest >= 176 && cv.down === 26 && cv.across === 20,
    `covers: as many a line as fit at 176 px or more, 26 apart down, 20 across (${JSON.stringify(cv)})`);
ok(cv.ratio === 1.4 && cv.radius === '12px' && cv.shadow === 'rgba(0, 0, 0, 0.35) 0px 6px 18px 0px' && cv.toTitle === 8 && cv.title.startsWith('600/18.2px/2/') && Math.abs(parseFloat(cv.title.split('/')[3]) - 18.2) < 0.1,
    `covers: each 5 : 7 with 12 px corners and a shadow; the title 8 under it, weight 600, up to two lines, as tall as its one (${JSON.stringify(cv)})`);
const onAccent = await colourOf('var(--on-accent)');
ok(cv.tick.join() === '8,9' && cv.tickSeen === 0 && cv.tickLook === 'rgba(0, 0, 0, 0.45) rgba(255, 255, 255, 0.7)' && cv.badge.join() === `8,8,22,${accent},${onAccent},12px/700`,
    `covers: the tick box on the cover 8 in from its left, 9 down (its middle a badge's), unseen at rest, on a dark ground with a white edge; a badge 8 in from its top right, 22 high, in the accent (${JSON.stringify(cv)})`);
// The sign on a picture (H3, item 7; Manhwara's sync mark): 7 in from the cover's bottom right, 26 round,
// black at 60 %, a white icon 15; an image to a screen reader, its words its label and, under the pointer, its tooltip.
const sign = await p.js(`(() => { const s = document.querySelector('#lib-rows .hk-sign'), r = s.getBoundingClientRect(), c = getComputedStyle(s), pr = s.closest('.hk-cover').querySelector('.hk-cover-picture').getBoundingClientRect();
    const i = s.querySelector('.hk-icon').getBoundingClientRect();
    return { at: [Math.round(pr.right - r.right), Math.round(pr.bottom - r.bottom)], size: [r.width, r.height], round: c.borderRadius, ground: c.backgroundColor, ink: c.color,
        icon: [i.width, i.height, Math.round((i.left + i.width / 2 - r.left - r.width / 2) * 10) / 10, Math.round((i.top + i.height / 2 - r.top - r.height / 2) * 10) / 10], role: s.getAttribute('role'), label: s.getAttribute('aria-label') }; })()`);
ok(sign.at.join() === '7,7' && sign.size.join() === '26,26' && sign.round === '50%' && sign.ground === 'rgba(0, 0, 0, 0.6)' && sign.ink === 'rgb(255, 255, 255)'
    && sign.icon.join() === '15,15,0,0' && sign.role === 'img' && sign.label === 'Waits to sync with AniList',
    `covers: a sign 7 in from the cover's bottom right, 26 round, black at 60 %, a white icon 15 in its middle, an image named by its label (${JSON.stringify(sign)})`);
// Brought into view first: the scroll, landing after the pointer, would take the tooltip away.
const signAt = await p.centre('#lib-rows .hk-sign'); await settled();
await p.mouse('mouseMoved', signAt.x, signAt.y, 'none');
ok(await until(`document.querySelector('#lib-rows .hk-sign').getAttribute('aria-describedby') === document.querySelector('.hk-tooltip.shown')?.id && document.querySelector('.hk-tooltip.shown').textContent === 'Waits to sync with AniList'`),
    'covers: the sign\'s words in a tooltip under the pointer');
await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
const firstCover = await p.centre('#lib-rows > :first-child .hk-cover-picture');
await p.mouse('mouseMoved', firstCover.x, firstCover.y, 'none'); await eased();
ok(await opacity('#lib-rows > :first-child .hk-check') === 1 && await opacity('#lib-rows > :nth-child(2) .hk-check') === 0, 'covers: the pointer over a cover shows its tick box alone');
await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
await p.js(`document.getElementById('lib').value = ['s2']`); await eased();
const picked1 = await p.js(`(() => { const a = document.querySelector('#lib-rows [data-pick="s2"]'), c = getComputedStyle(a.querySelector('.hk-cover-picture'));
    return { ring: c.outlineWidth + ' ' + c.outlineStyle + ' ' + c.outlineColor + ' ' + c.outlineOffset, seen: [...document.querySelectorAll('#lib-rows .hk-check')].map(b => (b.closest('[data-pick="s2"]') ? 'picked ' : 'other ') + getComputedStyle(b).opacity).filter((s, i, all) => all.indexOf(s) === i).sort().join() }; })()`);
ok(picked1.ring === `2px solid ${accent} 2px` && picked1.seen === 'other 0,picked 1', `covers: a picked cover ringed in the accent 2 outside it; its tick box seen, the others' unseen (${JSON.stringify(picked1)})`);
await p.js(`document.getElementById('lib').value = []`); await settled();
const coverBox = n => p.js(`(() => { const r = document.getElementById('lib').rows()[${n}].querySelector('.hk-check').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
const firstBox = await coverBox(0), thirdBox = await coverBox(2), coverKeys = await shownKeys();
await p.mouse('mouseMoved', firstBox.x, firstBox.y, 'none'); await settled();
await drag(firstBox, [{ x: (firstBox.x + thirdBox.x) / 2, y: firstBox.y }, thirdBox]);
ok(JSON.stringify(await picked()) === JSON.stringify(coverKeys.slice(0, 3)), `covers: a drag along a line of covers picks the run (${await picked()})`);
await p.js(`document.getElementById('lib').value = []`); await settled();
const coversAudit = await p.js(alignAudit.replace(`'body *'`, `'#lists *'`));
ok(coversAudit.off.length === 0, `covers: aligned (${coversAudit.compared} pairs, ${coversAudit.off.length} off${coversAudit.off.length ? '\n' + report(coversAudit.off) : ''})`);
await view('rows');
ok(await p.js(`document.querySelector('#lib-rows > .hk-row') !== null && document.querySelector('#lib hk-sort[value="updated"]').checkVisibility()`), 'view: back to rows, the column names back');

// --- While loading --------------------------------------------------------------------------------------
// Placeholders stand where the covers will, each the size of the cover card it stands for, so nothing
// below moves when they come; asked again, the covers shown stay, faint, until the answer.
await p.js(`document.getElementById('loading').scrollIntoView()`);
const noteTop = () => p.js(`document.querySelector('#loading > .hk-note').getBoundingClientRect().top`);
await p.click('#load-anew'); await settled();
const waiting = await p.js(`(() => { const w = [...document.querySelectorAll('#popular > .hk-waiting')]; return { n: w.length, hidden: w.every(e => e.getAttribute('aria-hidden') === 'true'),
    h: w[0]?.getBoundingClientRect().height, ground: getComputedStyle(w[0]).backgroundColor, inside: [...w[0].children].every(c => getComputedStyle(c).visibility === 'hidden') }; })()`);
const noteBefore = await noteTop();
// The page's answer comes on its timer: waited for by what it brings, the busy mark gone.
const answeredYet = `!document.getElementById('popular').hasAttribute('aria-busy')`;
await until(answeredYet); await settled();
const came = await p.js(`(() => { const c = document.querySelector('#popular > .hk-cover-card:not(.hk-waiting)'); return { n: document.querySelectorAll('#popular > .hk-waiting').length, h: c?.getBoundingClientRect().height }; })()`);
ok(waiting.n === 6 && waiting.hidden && waiting.inside && waiting.ground === surfaceLow, `loading: a placeholder in each place, one block on the low surface, saying nothing (${JSON.stringify(waiting)})`);
ok(came.n === 0 && Math.abs(came.h - waiting.h) < 0.5 && Math.abs(await noteTop() - noteBefore) < 0.5, `loading: each placeholder the size of the cover that replaces it: nothing below moves (${waiting.h} → ${came.h})`);
// A placeholder row is laid out off screen too, where a row is not: its light, in a row the browser
// skips or is about to, cost the main thread a whole pass each frame (kit/measure/waiting-light.mjs).
const placedRow = await p.js(`(() => { const r = document.querySelector('#lib-rows > .hk-row'), cv = () => getComputedStyle(r).contentVisibility;
    const row = cv(); r.classList.add('hk-waiting'); const waits = cv(); r.classList.remove('hk-waiting'); return row + ' → ' + waits; })()`);
ok(placedRow === 'auto → visible', `loading: a placeholder row laid out off screen too, a row not (${placedRow})`);
await p.click('#load-again'); await eased();
const busy = await p.js(`(() => { const g = document.getElementById('popular'); return { busy: g.getAttribute('aria-busy'), n: g.children.length, faint: [...g.children].every(c => getComputedStyle(c).opacity === '0.5') }; })()`);
await until(answeredYet); await eased();
const answered = await p.js(`(() => { const g = document.getElementById('popular'); return { busy: g.getAttribute('aria-busy'), faint: [...g.children].some(c => getComputedStyle(c).opacity !== '1') }; })()`);
ok(busy.busy === 'true' && busy.n === 6 && busy.faint && answered.busy === null && !answered.faint, `loading: asked again, the covers shown stay, faint, until the answer comes (${JSON.stringify(busy)} → ${JSON.stringify(answered)})`);
// A placeholder shows at once, fading in (120), and a faint light passes over it every 1.6 s while
// it stands (H7, D; at once, the owner's word, 11-25). Read by seeking its animations, so a late
// read on a busy device neither passes nor fails it: at 0 ms not yet seen, at 60 part-way, after
// the fade whole, the busy list's faint leaving it be; the light, at its middle, across the
// block's middle. Only opacity and translate move. No wait before the fade or the light at any
// level; both scaled, none under Off. Read in one go, while the load (1200 ms) still runs.
const atTime = `((el, name, ms, read) => { const a = el.getAnimations({ subtree: true }).find(x => x.animationName === name); if (!a) return null;
    const was = a.currentTime; a.pause(); a.currentTime = ms; const v = read(); a.currentTime = was; a.play(); return v; })`;
await p.click('#load-anew'); await settled();
const waitRead = await p.js(`(() => { const all = document.querySelectorAll('#popular > .hk-waiting'), w = all[0]; if (all.length !== 6) return null; const at = ${atTime};
    // The fade (120) is over before a read can come, so it is read on a copy set beside it now, in the same busy list.
    const c = w.cloneNode(true); w.after(c);
    const op = ms => at(c, 'hk-waiting-in', ms, () => Number(getComputedStyle(c).opacity));
    const light = at(w, 'hk-shimmer', 800, () => Math.round(parseFloat(getComputedStyle(w, '::after').translate)));
    const keys = (name, e = w) => { const a = e.getAnimations({ subtree: true }).find(x => x.animationName === name); return a ? [...new Set(a.effect.getKeyframes().flatMap(k => Object.keys(k).filter(x => !['offset', 'computedOffset', 'easing', 'composite'].includes(x))))].join() : null; };
    const r = document.documentElement, times = [], wasScale = r.style.getPropertyValue('--motion-scale'), wasLevel = r.dataset.motion;
    for (const [scale, level] of [['1', 'normal'], ['0.5', 'fast'], ['0', 'off']]) {
        r.style.setProperty('--motion-scale', scale); r.dataset.motion = level;
        const s = getComputedStyle(w), a = getComputedStyle(w, '::after');
        times.push([s.animationDelay, s.animationDuration, a.animationDelay, a.animationDuration, a.animationIterationCount].join(' '));
    }
    if (wasScale) r.style.setProperty('--motion-scale', wasScale); else r.style.removeProperty('--motion-scale');
    if (wasLevel === undefined) delete r.dataset.motion; else r.dataset.motion = wasLevel;
    const s = getComputedStyle(w), fade = [op(0), op(60), op(200)], moves = keys('hk-waiting-in', c) + ' / ' + keys('hk-shimmer');
    c.remove();
    return { before: fade[0], mid: fade[1], after: fade[2], light, held: s.position !== 'static' && s.overflow === 'hidden', h: w.getBoundingClientRect().height,
        moves, times: times.join(' | ') }; })()`);
await until(answeredYet); await eased();
ok(waitRead && waitRead.before === 0 && waitRead.mid > 0 && waitRead.mid < waitRead.after && waitRead.after === 1 && Math.abs(waitRead.h - waiting.h) < 0.5,
    `loading: a placeholder shows at once, fading in, its room kept, whole in the busy list (${JSON.stringify(waitRead)})`);
ok(waitRead && waitRead.light !== null && Math.abs(waitRead.light) <= 1 && waitRead.held && waitRead.moves === 'opacity / translate',
    `loading: a faint light passes over it, held inside it, only its opacity and the light's translate moving (${waitRead?.light}%, ${waitRead?.held}, ${waitRead?.moves})`);
ok(waitRead?.times === '0s 0.12s 0s 1.6s infinite | 0s 0.06s 0s 0.8s infinite | 0s 0s 0s 0s 1',
    `loading: no wait at any level, the fade and the light on the Animations scale, none under Off (${waitRead?.times})`);
// A page waiting (H7, D, Manhwara's reader): where the reader's pages will stand, its width and a
// page's height (0.7), on the low surface; the chapter's title, strong, and Loading… on it, centred
// and seen, a status; as every placeholder, seen at once (part-way in its fade at 60 ms, read on a
// copy, the fade over by the read) and its light passing.
await p.js(`document.getElementById('page-waiting-card').scrollIntoView()`);
await p.click('#open-chapter'); await settled();
const pageWaiting = await p.js(`(() => { const r = document.getElementById('reader'), w = r.querySelector('.hk-page-waiting'); if (!w) return null; const at = ${atTime}, b = w.getBoundingClientRect(), t = w.querySelector('strong'), l = w.querySelector('.hk-note');
    // Where the words themselves stand (a range's box: the grid stretches its items, so their own boxes say nothing of it).
    const box = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
    const tb = box(t), lb = box(l), across = c => Math.round(c.left + c.width / 2 - (b.left + b.width / 2));
    return { w: Math.round(b.width), reader: r.clientWidth, h: Math.round(b.height), role: w.getAttribute('role'), seen: [t, l].every(e => getComputedStyle(e).visibility === 'visible'),
        words: t.textContent + ' | ' + l.textContent, weight: getComputedStyle(t).fontWeight, strong: getComputedStyle(w).getPropertyValue('--weight-strong').trim(),
        centred: [across(tb), across(lb), Math.round((tb.top + lb.bottom) / 2 - (b.top + b.height / 2))].join(),
        ground: getComputedStyle(w).backgroundColor, early: (() => { const c = w.cloneNode(true); w.after(c); const v = at(c, 'hk-waiting-in', 60, () => Number(getComputedStyle(c).opacity)); c.remove(); return v; })(), light: w.getAnimations({ subtree: true }).some(a => a.animationName === 'hk-shimmer') }; })()`);
await until(`document.querySelector('#reader > img') !== null`);
ok(pageWaiting && pageWaiting.w === pageWaiting.reader && pageWaiting.h === Math.round(pageWaiting.reader / 0.7) && pageWaiting.ground === surfaceLow && pageWaiting.early > 0 && pageWaiting.early < 1 && pageWaiting.light,
    `page waiting: the reader's width and a page's height, on the low surface, seen at once, its light passing (${JSON.stringify(pageWaiting)})`);
ok(pageWaiting && pageWaiting.role === 'status' && pageWaiting.seen && /^.+ · Chapter 180 \| Loading…$/.test(pageWaiting.words) && pageWaiting.weight === pageWaiting.strong && pageWaiting.centred.split(',').every(v => Math.abs(v) <= 1),
    `page waiting: the chapter's title, strong, and Loading… on it, centred and seen, a status (${pageWaiting?.words}, ${pageWaiting?.weight}, ${pageWaiting?.centred})`);

// --- The bar's actions, and the alignment ------------------------------------------------------------
await reset();
await tick(1); await tick(2); await settled();
// Delete asks first, inside the bar: the question, Cancel, then Delete again; the bar no narrower.
const asking = () => p.js(`(() => { const b = document.getElementById('bar-foot'), q = b.querySelector('.hk-bar-question');
    return q && q.checkVisibility() ? { ask: q.querySelector('.hk-bar-ask').textContent, buttons: [...q.querySelectorAll('button')].map(x => x.textContent.trim()),
        own: [...b.children].filter(c => c !== q && c.checkVisibility()).length, focus: document.activeElement?.textContent.trim() } : null; })()`);
const barWide = (await rect('#bar-foot')).w, deleteAt = await rect('#bar-foot [value="delete"]');
// Delete under the pointer: the danger red's tint, not the grey.
{ const at = { x: deleteAt.l + deleteAt.w / 2, y: deleteAt.t + deleteAt.h / 2 };
  await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
  const tint = await p.js(`(() => { const b = document.querySelector('#bar-foot [value="delete"]'), s = document.createElement('span'); s.style.background = 'color-mix(in srgb, var(--danger) 12%, transparent)'; document.getElementById('bar-foot').append(s);
      const want = getComputedStyle(s).backgroundColor; s.remove(); return [getComputedStyle(b).backgroundColor, want]; })()`);
  ok(tint[0] === tint[1], `bar: Delete under the pointer takes the danger red's tint (${tint.join(' want ')})`);
  await p.mouse('mouseMoved', 5, 5, 'none'); await eased(); }
await p.click('#bar-foot [value="delete"]'); await settled();
const q1 = await asking();
ok(q1?.ask === 'Delete 2 series?' && q1.buttons.join() === 'Cancel,Delete' && q1.own === 0 && q1.focus === 'Cancel' && (await shownKeys()).length === 24,
    `ask: Delete asks inside the bar, the bar's own content away, focus on Cancel, nothing deleted (${JSON.stringify(q1)})`);
ok((await rect('#bar-foot')).w >= barWide, `ask: the bar no narrower while it asks (${barWide} → ${(await rect('#bar-foot')).w})`);
// The confirm where Delete stood (the owner's word, 11-24): a second press needs no aim. The
// question as the count: muted, its figure bold in ink.
const yesAt = await rect('#bar-foot [data-hk-answer]');
const askLook = await p.js(`(() => { const a = document.querySelector('#bar-foot .hk-bar-ask'), b = a.querySelector('b'), s = document.createElement('span'); s.style.color = 'var(--text-muted)'; a.append(s);
    const muted = getComputedStyle(s).color; s.remove(); return [getComputedStyle(a).color === muted, getComputedStyle(a).fontWeight, b?.textContent, b && getComputedStyle(b).fontWeight].join(' '); })()`);
// Its right edge Delete's, and it covers all Delete covered (its weight may make it a pixel wider).
ok(Math.abs(yesAt.r - deleteAt.r) < 0.5 && yesAt.l <= deleteAt.l + 0.5 && yesAt.w - deleteAt.w < 4 && askLook === `true 400 2 ${await p.js(`getComputedStyle(document.documentElement).getPropertyValue('--weight-strong').trim()`)}`,
    `ask: the confirming Delete where Delete stood, the question muted with its figure bold (${JSON.stringify({ deleteAt, yesAt, askLook })})`);
const askedHeights = await p.js(`[...document.querySelectorAll('#bar-foot .hk-bar-question button')].map(b => b.getBoundingClientRect().height).join() + ' in ' + document.getElementById('bar-foot').getBoundingClientRect().height`);
ok(askedHeights === '32,32 in 50', `ask: Cancel and the action again small as the bar's own, the bar still 50 high (${askedHeights})`);
await p.key('Escape'); await settled();
ok(!await asking() && (await picked()).length === 2 && await p.js(`document.activeElement?.getAttribute('value')`) === 'delete', 'ask: Esc leaves the question, the picks kept, focus back on Delete');
ok(await p.js(`getComputedStyle(document.activeElement).outlineStyle`) === 'none', 'ask: focus put back on Delete without the ring');
await p.click('#bar-foot [value="delete"]'); await settled();
await p.click('#bar-foot [data-hk-cancel]'); await settled();
ok(!await asking() && (await picked()).length === 2 && (await shownKeys()).length === 24, 'ask: Cancel leaves it unanswered');
await p.click('#bar-foot [value="delete"]'); await settled();
await tick(3); await settled();
ok(!await asking() && (await picked()).length === 3, 'ask: the picks changing leave the question unanswered');
await tick(3); await settled();
await p.click('#bar-foot [value="delete"]'); await settled();
await p.click('#bar-foot [data-hk-answer]'); await settled();
const afterAnswer = { rows: (await shownKeys()).length, picked: (await picked()).length, bar: await visible('#bar-foot'), said: await said(),
    focus: await p.js(`document.activeElement?.matches('#lib .hk-check') || document.activeElement?.outerHTML.slice(0, 50)`) };
ok(afterAnswer.rows === 22 && afterAnswer.picked === 0 && !afterAnswer.bar && afterAnswer.said === 'Deleted: 2 series (said confirm: "delete")' && afterAnswer.focus === true,
    `ask: its answer acts — the rows gone, the picks with them, focus kept on the list's tick boxes (${JSON.stringify(afterAnswer)})`);
// Esc with focus in the bar: the bar goes, focus back on the list without the ring.
await tick(1); await settled();
// {all}, the rows the list holds, shown or not: two fewer once two are deleted, none fewer for one hidden.
const allNow = await barText('bar-foot', '.hk-selection-count');
await p.js(`[...document.querySelectorAll('#lib [data-pick]')].at(-1).hidden = true`); await settled();
const allHidden = await barText('bar-foot', '.hk-selection-count');
await p.js(`[...document.querySelectorAll('#lib [data-pick]')].at(-1).hidden = false`); await settled();
ok(allNow === 'Selected 1 / 22' && allHidden === 'Selected 1 / 22', `bar: {all} the rows the list holds, shown or not (${allNow}; one hidden, ${allHidden})`);
await p.js(`document.querySelector('#bar-foot [data-act="Marked read"]').focus()`);
await p.key('Escape'); await settled();
const barGone = await p.js(`JSON.stringify({ box: document.activeElement?.matches('#lib .hk-check') ?? false, ring: getComputedStyle(document.activeElement).outlineStyle })`);
ok(barGone === '{"box":true,"ring":"none"}' && (await picked()).length === 0, `keys: Esc in the bar picks none, focus put back on the list's tick boxes without the ring (${barGone})`);

// A bar action opening a menu (H3, item 2): the kit's menu, above the bar, its ⌄ turned up.
await tick(1); await tick(2); await settled();
await p.click('#bar-foot [data-menu="lib-set-status"]'); await eased();
const statusMenu = await p.js(`(() => { const m = document.getElementById('lib-set-status'), b = document.querySelector('#bar-foot [data-menu="lib-set-status"]');
    return { open: m.matches(':popover-open'), side: m.dataset.side, above: m.getBoundingClientRect().bottom <= b.getBoundingClientRect().top,
        turned: getComputedStyle(b.querySelector('.hk-icon')).rotate, h: b.getBoundingClientRect().height }; })()`);
ok(statusMenu.open && statusMenu.side === 'up' && statusMenu.above && statusMenu.turned === '180deg' && statusMenu.h === 32,
    `bar menu: Set status opens the kit's menu above the bar, its ⌄ turned up, the button small (${JSON.stringify(statusMenu)})`);
await p.click('#lib-set-status [data-status="On hold"]'); await settled();
ok(await said() === 'Set to On hold: 2 series' && (await picked()).length === 2 && !await p.js(`document.getElementById('lib-set-status').matches(':popover-open')`),
    `bar menu: an item acts on the picked, the menu closed, the picks kept (${await said()})`);

// The rating standing in the bar (H6, D6): a small number field, its star at its start, faint, gold
// once something is typed; Enter rates every row picked, the field emptied and focus kept in it.
const rating = () => p.js(`(() => { const f = document.querySelector('#bar-foot-rate'), i = f.querySelector('input'), star = f.querySelector(':scope > .hk-icon'), r = i.getBoundingClientRect(), s = star?.getBoundingClientRect(), cs = getComputedStyle(i);
    const probe = v => { const e = document.createElement('span'); e.style.color = v; f.append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
    const star_ = star && getComputedStyle(star).color;
    return { w: r.width, h: r.height, size: cs.fontSize, round: cs.borderTopLeftRadius, pad: cs.paddingLeft, holder: i.placeholder, label: i.getAttribute('aria-label'), value: i.value,
        star: s ? [Math.round(s.left - r.left), s.width, Math.round(s.top + s.height / 2 - r.top - r.height / 2)].join() : 'none', colour: !star ? 'none' : star_ === probe('var(--text-faint)') ? 'faint' : star_ === probe('var(--score)') ? 'score' : star_,
        focus: document.activeElement === i }; })()`);
const r1 = await rating();
ok(r1.w === 76 && r1.h === 32 && r1.size === '13px' && r1.round === '8px' && r1.pad === '28px' && r1.holder === '1–10' && r1.label === 'Rate the picked series, 1 to 10' && r1.star === '9,14,0' && r1.colour === 'faint',
    `bar field: a small number field 76 × 32, its star 14 at its start 9 in, faint, its figures after it, 1–10 (${JSON.stringify(r1)})`);
await p.click('#bar-foot-rate input'); await settled();
await p.key('Enter'); await settled();
ok((await rating()).focus === true && await said() === 'Set to On hold: 2 series', 'bar field: Enter on nothing does nothing, focus kept in the field');
await p.key('8'); await settled();
ok((await rating()).colour === 'score', 'bar field: the star gold once something is typed');
await p.key('ArrowUp'); await p.key('Enter'); await settled();
const r2 = await rating();
ok(await said() === 'Rated 8.5: 2 series' && (await picked()).length === 2 && r2.value === '' && r2.focus && r2.colour === 'faint',
    `bar field: Enter rates every row picked, the field emptied, focus kept in it, the star faint again (${await said()}, ${JSON.stringify(r2)})`);
await p.key('7'); await p.key('Escape'); await settled();
const r3 = await rating();
ok(await said() === 'Rated 8.5: 2 series' && (await picked()).length === 2 && r3.value === '' && r3.focus, `bar field: Esc empties it unrated, the picks kept, focus kept (${JSON.stringify(r3)})`);
await p.key('Escape'); await settled();
ok((await picked()).length === 0 && !await visible('#bar-foot') && await p.js(`document.activeElement?.matches('#lib .hk-check')`), 'bar field: Esc on an empty field picks none, focus back on the list');
await tick(1); await settled();
await p.click('#bar-foot-rate input'); await p.key('6'); await settled();
await p.js(`document.getElementById('lib').value = []`); await settled();
await tick(1); await settled();
ok((await rating()).value === '' && await said() !== 'Rated 6: 1 series', 'bar field: what was typed goes with the bar, not kept for the next picks');
await p.js(`document.getElementById('lib').value = []`); await settled();

// --- A state line on a heading's line (H3, item 8; Manhwara's Downloads queue) -------------------
// At the line's end (H8), at least 12 after the heading, its words on the heading's baseline: 40 high whatever it says, padding 4 4 4 12,
// radius 12, gap 12; grey words 13 px, an icon 18 before them, small buttons (32, 14 px) at its end, in the same place whatever it says.
// .warn: the amber's tint, ink, the icon amber.
{
const stateOf = sel => p.js(`(() => { const s = document.querySelector(${q(sel)}), r = s.getBoundingClientRect(), c = getComputedStyle(s), h = s.parentElement.querySelector('.hk-heading').getBoundingClientRect();
    const w = s.querySelector('.hk-state-text'), wc = getComputedStyle(w), i = s.querySelector(':scope > .hk-icon'), b = [...s.querySelectorAll(':scope > .hk-button')];
    // A baseline read where it lies: an empty inline block on it, in the heading and in the words; the words' line centred in the state's.
    const base = el => { const m = document.createElement('span'); m.style.cssText = 'display: inline-block; width: 0; height: 0'; el.append(m); const y = m.getBoundingClientRect().top; m.remove(); return y; };
    const wr = w.getBoundingClientRect();
    return { h: r.height, after: Math.round(r.left - h.right), baselines: Math.round((base(w) - base(s.parentElement.querySelector('.hk-heading'))) * 10) / 10,
        centred: Math.round((wr.top + wr.bottom - r.top - r.bottom) / 2 * 10) / 10, headingOnMiddle: Math.round((h.top + h.bottom - r.top - r.bottom) / 2 * 10) / 10, end: Math.round(s.parentElement.getBoundingClientRect().right - r.right),
        whole: w.scrollWidth <= w.clientWidth && w.scrollHeight <= w.clientHeight, toButton: b.length ? Math.round(b[0].getBoundingClientRect().left - wr.right) : null, snug: b.length ? Math.round(r.right - b.at(-1).getBoundingClientRect().right) : null,
        pad: c.padding, round: c.borderRadius, gap: c.columnGap, ground: c.backgroundColor, words: [wc.fontSize, wc.color, w.textContent, w.getAttribute('role')],
        icon: i && [i.getBoundingClientRect().width, i.getBoundingClientRect().height, getComputedStyle(i).color, Math.round(w.getBoundingClientRect().left - i.getBoundingClientRect().right)],
        buttons: b.map(x => { const br = x.getBoundingClientRect(); return [br.height, getComputedStyle(x).fontSize, Math.round(br.width), Math.round(r.bottom - br.bottom)]; }),
        at: b.map(x => { const br = x.getBoundingClientRect(); return [Math.round(br.left * 10) / 10, Math.round(br.right * 10) / 10]; }) }; })()`);
const [ink, warn] = [await colourOf('var(--text)'), await colourOf('var(--warn)')];
const warnTint = await p.js(`(() => { const s = document.createElement('span'); s.style.background = 'color-mix(in srgb, var(--warn) 14%, var(--surface-low))'; document.body.append(s); const c = getComputedStyle(s).backgroundColor; s.remove(); return c; })()`);
const below = () => p.js(`Math.round(document.querySelector('#states .hk-note').getBoundingClientRect().top + scrollY)`);
const run = await stateOf('#state-run .hk-state'), stopWide = await stateOf('#state-stop .hk-state'), belowBefore = await below();
ok(run.h === 40 && run.end === 0 && run.baselines === 0 && run.centred === 0 && run.pad === '4px 4px 4px 12px' && run.round === '12px' && run.gap === '12px' && run.ground === 'rgba(0, 0, 0, 0)'
    && run.words.join() === `13px,${muted},173 chapters · 3.3 GB to go,status` && run.icon === null && run.buttons.join() === '32,14px,99,4',
    `state line: at the heading's line's end, its words on the heading's baseline and in the line's middle; 40 high, padding 4 4 4 12, radius 12, no ground; grey words 13 px said as a status; a small button at its end (${JSON.stringify(run)})`);
ok(run.after > 12 && run.whole && run.toButton === 12 && run.snug === 4 && stopWide.after > 12 && stopWide.end === 0 && stopWide.whole && stopWide.toButton === 12 && stopWide.snug === 4,
    `state line: as wide as what it holds, grey and amber alike, at the line's end: its words whole, its buttons 12 after them, room before it (${JSON.stringify([run, stopWide].map(s => [s.after, s.end, s.whole, s.toButton, s.snug]))})`);
// In a group's heading too (Manhwara's queue), at the heading's end.
const inGroup = await stateOf('#state-group .hk-state');
ok(inGroup.end === 0 && inGroup.after > 12 && inGroup.h === 40 && inGroup.baselines === 0, `state line: in a group's heading, at its line's end on the heading's baseline (${JSON.stringify(inGroup)})`);
const pauseWordsAt = () => p.js(`(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#state-pause .hk-fit-shown')); return Math.round(r.getBoundingClientRect().left * 10) / 10; })()`);
const pauseWordsBefore = await pauseWordsAt();
await p.click('#state-pause'); await settled();
const held = await stateOf('#state-run .hk-state');
// Its words at their start as they change: words ending in a count (Download 12) moved half a figure
// as the count gained one, centred in their button (H9, Manhwara).
const pauseWordsAfter = await pauseWordsAt();
ok(pauseWordsAfter === pauseWordsBefore, `state line: its button's words start where they started as they change (${pauseWordsBefore}, ${pauseWordsAfter})`);
ok(held.h === 40 && held.baselines === 0 && held.icon?.join() === `18,18,${muted},12` && held.words[2] === 'Paused · 173 chapters · 3.3 GB to go' && held.buttons.join() === run.buttons.join() && await below() === belowBefore,
    `state line: paused, its sign 18 in the words' grey 12 before them, the words still on the heading's baseline, the line and its button the same size, nothing below moved (${JSON.stringify(held)})`);
// Its words longer and a sign before them, its button where it was: only the line's start moved (stillness, H8).
ok(held.at.join() === run.at.join() && held.end === 0, `state line: its buttons stay put as its words change (${JSON.stringify([run.at, held.at])})`);
await p.click('#state-pause'); await settled();
// The pointer off the button it pressed, which stays under it now (H8): its hover is no page ground.
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
const stop = await stateOf('#state-stop .hk-state');
ok(stop.h === 40 && Math.abs(stop.headingOnMiddle) < 0.5 && stop.centred === 0 && stop.ground === warnTint && stop.words[1] === ink && stop.icon?.join() === `18,18,${warn},12` && stop.buttons.length === 2 && stop.buttons.every(b => b[0] === 32 && b[1] === '14px'),
    `state line .warn: the heading on its middle, as beside a box; the amber's tint under it (${warnTint}), the words in ink, the icon amber, its buttons small (${JSON.stringify(stop)})`);
// Its buttons stand from the amber as a button stands from the page: lighter or darker the same way,
// at least as far (the grey alone stood darker than the line, at 1.04:1).
const standing = JSON.parse(await p.js(`JSON.stringify((() => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const lum = css => { c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1); const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ground = e => { for (let x = e.parentElement; x; x = x.parentElement) { const bg = getComputedStyle(x).backgroundColor; if (bg !== 'rgba(0, 0, 0, 0)') return bg; } return getComputedStyle(document.body).backgroundColor; };
    const from = b => { const [a, g] = [lum(getComputedStyle(b).backgroundColor), lum(ground(b))]; return Math.round((a + 0.05) / (g + 0.05) * 100) / 100; };
    return { page: from(document.querySelector('#state-run .hk-state > .hk-button')), amber: [...document.querySelectorAll('#state-stop .hk-state > .hk-button')].map(from) }; })())`));
ok(standing.page > 1 && standing.amber.every(r => r >= standing.page - 0.02),
    `state line .warn: its buttons stand from the amber as a button from the page, the same way and as far (${JSON.stringify(standing)})`);
// Narrowed in a grid, the words are cut short: their length never widens the column the line stands in.
await p.js(`document.getElementById('states').style.maxWidth = '420px'`); await settled();
const narrow = await p.js(`(() => { const c = document.getElementById('states').getBoundingClientRect(), s = document.querySelector('#state-stop .hk-state'), w = s.querySelector('.hk-state-text');
    const h = s.parentElement.querySelector('.hk-heading').getBoundingClientRect();
    return { inside: Math.round(c.right - s.getBoundingClientRect().right), cut: w.scrollWidth > w.clientWidth || w.scrollHeight > w.clientHeight, h: s.getBoundingClientRect().height,
        after: Math.round(s.getBoundingClientRect().left - h.right) }; })()`);
await p.js(`document.getElementById('states').style.maxWidth = '760px'`); await settled();
ok(narrow.inside === 17 && narrow.cut && narrow.h === 40 && narrow.after === 12, `state line: in a narrow grid its words cut short, the line inside its card and 12 after the heading (${JSON.stringify(narrow)})`);
}

// --- A notice bar (H4, item 9; Manhwara's Sync has 17 questions, a login run out) ----------------
// The state line at full width: 40 high, padding 4 4 4 12, radius 12, gap 12, on the accent's tint; its icon 18 in the accent,
// its words 14 px in ink said as a status, small buttons (32) at its end, 4 from it. .warn the state line's amber, .danger its red; a running
// job's progress between the words and the buttons; stacked 8 apart; answered, it says so in place and nothing below moves.
{
const noticeOf = sel => p.js(`(() => { const s = document.querySelector(${q(sel)}), r = s.getBoundingClientRect(), c = getComputedStyle(s), box = document.getElementById('notice-stack').getBoundingClientRect();
    const w = s.querySelector('.hk-notice-text'), wr = w.getBoundingClientRect(), wc = getComputedStyle(w), i = s.querySelector(':scope > .hk-icon'), b = [...s.querySelectorAll(':scope > .hk-button')], g = s.querySelector(':scope > .hk-progress');
    return { h: r.height, full: Math.round(r.left - box.left) === 0 && Math.round(box.right - r.right) === 0, pad: c.padding, round: c.borderRadius, gap: c.columnGap, ground: c.backgroundColor,
        words: [wc.fontSize, wc.color, w.textContent, w.getAttribute('role')], whole: w.scrollWidth <= w.clientWidth && w.scrollHeight <= w.clientHeight, centred: Math.round((wr.top + wr.bottom - r.top - r.bottom) / 2 * 10) / 10,
        icon: i && [i.getBoundingClientRect().width, i.getBoundingClientRect().height, getComputedStyle(i).color, Math.round(wr.left - i.getBoundingClientRect().right), i.querySelector('path')?.getAttribute('d').slice(0, 8)],
        buttons: b.map(x => { const br = x.getBoundingClientRect(); return [br.height, getComputedStyle(x).fontSize, Math.round(r.right - br.right)]; }), buttonGround: b[0] && getComputedStyle(b[0]).backgroundColor,
        progress: g && (gr => [Math.round(gr.width), gr.height, Math.round(gr.left - wr.right), b.length ? Math.round(b[0].getBoundingClientRect().left - gr.right) : null])(g.getBoundingClientRect()) }; })()`);
const [ink, accent, warn, danger] = [await colourOf('var(--text)'), await colourOf('var(--accent)'), await colourOf('var(--warn)'), await colourOf('var(--danger)')];
const tint = css => p.js(`(() => { const s = document.createElement('span'); s.style.background = ${q(css)}; document.body.append(s); const c = getComputedStyle(s).backgroundColor; s.remove(); return c; })()`);
const [soft, warnTint, dangerTint] = [await tint('var(--accent-soft)'), await tint('color-mix(in srgb, var(--warn) 14%, var(--surface-low))'),
    await tint('color-mix(in srgb, var(--danger) 14%, var(--surface-low))')];
const below = () => p.js(`Math.round(document.getElementById('notice-below').getBoundingClientRect().top + scrollY)`);
const plain = await noticeOf('#notice-plain'), amber = await noticeOf('#notice-warn'), red = await noticeOf('#notice-danger'), running = await noticeOf('#notice-run'), belowBefore = await below();
ok(plain.h === 40 && plain.full && plain.pad === '4px 4px 4px 12px' && plain.round === '12px' && plain.gap === '12px' && plain.ground === soft
    && plain.words.join() === `14px,${ink},Sync has 17 questions about your library.,status` && plain.centred === 0 && plain.icon?.join() === `18,18,${accent},12,M3 12a9 ` && plain.buttons.join() === '32,14px,4',
    `notice bar: the whole width, 40 high, padding 4 4 4 12, radius 12, gap 12, on the accent's tint (${soft}); its words 14 px in ink said as a status, in its middle; its icon 18 in the accent 12 before them; a small button 4 from its end (${JSON.stringify(plain)})`);
const warnButton = await tint('color-mix(in srgb, var(--warn) 14%, var(--surface-high))');
ok(amber.h === 40 && amber.full && amber.ground === warnTint && amber.words[1] === ink && amber.icon?.[2] === warn && amber.buttons.join() === '32,14px,4' && amber.buttonGround === warnButton,
    `notice bar .warn: the state line's amber (${warnTint}), the words in ink, the icon amber, its button small on the amber's own tint (${JSON.stringify(amber)})`);
// .danger (H9): the same in red, for what does not work until the owner acts (a login run out).
const dangerButton = await tint('color-mix(in srgb, var(--danger) 14%, var(--surface-high))');
ok(red.h === 40 && red.full && red.ground === dangerTint && dangerTint !== warnTint && red.words[1] === ink && red.icon?.[2] === danger && red.buttons.join() === '32,14px,4'
    && red.buttonGround === dangerButton,
    `notice bar .danger: the red's tint (${dangerTint}), the words in ink, the icon red, its button small on the red's own tint (${JSON.stringify(red)})`);
ok(running.h === 40 && running.progress?.join() === '160,4,12,12' && running.buttons.join() === '32,14px,4',
    `notice bar with progress: the line 160 wide and 4 high, 12 after the words and 12 before the buttons (${JSON.stringify(running)})`);
const apart = await p.js(`[...document.querySelectorAll('#notice-stack > .hk-notice')].map(n => n.getBoundingClientRect()).slice(1).map((r, i, a) => Math.round(r.top - document.querySelectorAll('#notice-stack > .hk-notice')[i].getBoundingClientRect().bottom)).join()`);
ok(apart === '8,8,8', `notice bar: several stack 8 apart (${apart})`);
// Its buttons stand from the accent's tint as a button stands from the page: lighter or darker the same way, at least as far.
const standing = JSON.parse(await p.js(`JSON.stringify((() => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const lum = css => { c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1); const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    // The bar's tint is see-through: its ground is the accent's 12 % over the card's --surface-low.
    const css = v => { const s = document.createElement('span'); s.style.background = v; document.body.append(s); const c = getComputedStyle(s).backgroundColor; s.remove(); return c; };
    const from = (b, ground) => { const [a, g] = [lum(getComputedStyle(b).backgroundColor), lum(css(ground))]; return Math.round((a + 0.05) / (g + 0.05) * 100) / 100; };
    return { page: from(document.querySelector('#state-run .hk-state > .hk-button'), 'var(--surface-low)'),
        notice: from(document.querySelector('#notice-plain > .hk-button'), 'color-mix(in srgb, var(--accent) 12%, var(--surface-low))') }; })())`));
ok(standing.page > 1 && standing.notice >= standing.page - 0.02,
    `notice bar: its buttons stand from the accent's tint as a button from the page, the same way and as far (${JSON.stringify(standing)})`);
await p.click('#notice-answer'); await settled();
const answered = await noticeOf('#notice-plain');
ok(answered.h === 40 && answered.ground === soft && answered.words[2] === 'Every sync question is answered.' && answered.icon?.join() === `18,18,${accent},12,M20 6 9 ` && answered.buttons.length === 0
    && answered.pad === '4px 12px' && await below() === belowBefore,
    `notice bar: answered, it says so in place with the done sign, its button gone, 12 at its end now, the same height: nothing below moved (${JSON.stringify(answered)})`);
// Narrowed, its words wrap rather than cut: a notice is read. The bar grows, its button still at its end.
await p.js(`document.getElementById('notices').style.maxWidth = '420px'`); await settled();
const narrowed = await noticeOf('#notice-danger');
await p.js(`document.getElementById('notices').style.maxWidth = '760px'`); await settled();
ok(narrowed.full && narrowed.whole && narrowed.h > 40 && narrowed.centred === 0 && narrowed.buttons.join() === '32,14px,4',
    `notice bar: narrowed, its words wrap whole and the bar grows, its button still 4 from its end (${JSON.stringify(narrowed)})`);
// Drawn, or shown again, it fades in and comes down 4 in --motion-quick (H7, B), its room taken at
// once: its ease at Normal, Fast and Off; then one drawn at the stack's end and shown again, slowed
// to 2 s, read while it moves and where it ends, and what is below it where it will stand.
const noticeEase = () => p.js(`(() => { const s = getComputedStyle(document.getElementById('notice-plain')); return s.transitionProperty + ' / ' + s.transitionDuration; })()`);
const motionWas = await p.js(`JSON.stringify({ scale: document.documentElement.style.getPropertyValue('--motion-scale'), level: document.documentElement.dataset.motion ?? null })`);
const noticeEases = [await noticeEase()];
await p.js(`document.documentElement.style.setProperty('--motion-scale', '0.5')`); noticeEases.push(await noticeEase());
await p.js(`document.documentElement.dataset.motion = 'off'`); noticeEases.push(await noticeEase());
await p.js(`(() => { const was = ${motionWas}, r = document.documentElement;
    if (was.scale) r.style.setProperty('--motion-scale', was.scale); else r.style.removeProperty('--motion-scale');
    if (was.level === null) delete r.dataset.motion; else r.dataset.motion = was.level; })()`);
ok(noticeEases.join(' | ') === 'opacity, translate / 0.12s, 0.12s | opacity, translate / 0.06s, 0.06s | opacity, translate / 0s',
    `notice bar: its fade in 120 ms at Normal, scaled by Animations, none under Off (${noticeEases.join(' | ')})`);
const unslow = await slowed(`document.getElementById('notice-stack')`);
const arriving = async how => {
    await p.js(how); await p.drawn();
    await until(`document.getElementById('notice-new').getAnimations().some(a => a.currentTime > 200)`);
    const look = `(() => { const n = document.getElementById('notice-new'), s = getComputedStyle(n), [, y = '0px'] = s.translate === 'none' ? [] : s.translate.split(' ');
        return { opacity: Number(s.opacity), y: parseFloat(y), below: Math.round(document.getElementById('notice-below').getBoundingClientRect().top + scrollY) }; })()`;
    const mid = await p.js(look); await eased(); return { mid, end: await p.js(look) };
};
const drawn = await arriving(`(() => { const n = document.getElementById('notice-plain').cloneNode(true); n.id = 'notice-new'; n.querySelector('[id]')?.removeAttribute('id'); document.getElementById('notice-stack').append(n); })()`);
const again = await arriving(`(() => { const n = document.getElementById('notice-new'); n.hidden = true; n.offsetWidth; n.hidden = false; })()`);
await p.js(`document.getElementById('notice-new').remove()`); await unslow(); await settled();
const comes = ({ mid, end }) => mid.opacity > 0 && mid.opacity < 1 && mid.y > -4 && mid.y < 0 && end.opacity === 1 && end.y === 0 && mid.below === end.below;
ok(comes(drawn) && comes(again), `notice bar: drawn, it fades in and comes down 4, what is below it in place at once; shown again, the same (${JSON.stringify({ drawn, again })})`);
}
await p.js(`document.getElementById('lib').value = ['s1', 's3']`); await eased();
const aA = await p.js(alignAudit.replace(`'body *'`, `'#lists *, #bar-foot *'`));
ok(aA.compared > 0 && aA.off.length === 0, `alignment with the bar: ${aA.compared} pairs, ${aA.off.length} off${aA.off.length ? '\n' + report(aA.off) : ''}`);
const page = await p.js(alignAudit);
ok(page.off.length === 0, `alignment on the page: ${page.compared} pairs, ${page.off.length} off${page.off.length ? '\n' + report(page.off) : ''}`);
ok(p.errors.length === 0, 'no errors in the page ' + (p.errors.length ? JSON.stringify(p.errors) : ''));
ok(!late(), `no wait ran out${late()}`);

await p.close();
server.kill();
console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
