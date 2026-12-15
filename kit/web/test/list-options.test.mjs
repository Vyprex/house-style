// The list's options as Manhwara's screens asked for them, in headless Chrome: what the sweep over
// every option (configurator.test.mjs) cannot tell by itself, on the list's stage alone, so a run of
// a planted fault here does not wait for that sweep.
// Usage: node kit/web/test/list-options.test.mjs. Exit status 1 when any check fails.

import { alignAudit, report } from '../../../checks/align.mjs';
import { p, ok, opened, onStage, resize, finish, until, settled, eased, slowed } from './suite.mjs';
import { expectedFit, wordsJs } from './order.mjs';

// 1. From Manhwara's library rebuilt from the kit (2026-11-06).
// The list's top stands 16 above the head row — more than the 12 inside it — on one line or not.
for (const query of ['', 'one-line=on&filters=pills']) {
    await onStage(query);
    const gap = await p.js(`document.querySelector('#stage .hk-list-head').getBoundingClientRect().top - document.querySelector('#stage .hk-list-top').getBoundingClientRect().bottom`);
    ok(Math.abs(gap - 16) < 0.5, `list top: 16 above the head row${query ? ' (' + query + ')' : ''} (${gap})`);
}
// One line (H9, Manhwara): held to a control's height (40) whatever stands beside the heading —
// alone, a count, pills apart, or the view switch — so between screens a click apart the heading's
// capitals stay in one place, and everything beside it shares their vertical middle.
const oneLineTop = [];
for (const query of ['one-line=on&search=none', 'one-line=on&search=none&count=on', 'one-line=on&search=none&filters=pills', 'one-line=on&search=none&filters=pills&views=on', 'one-line=on&search=none&views=on']) {
    await onStage(query);
    oneLineTop.push(JSON.parse(await p.js(`JSON.stringify((() => {
        const top = document.querySelector('#stage .hk-list-top'), t = top.getBoundingClientRect(), h = top.querySelector('.hk-title').getBoundingClientRect();
        const capMid = (h.top + h.bottom) / 2 - t.top;
        const off = [...top.children].filter(e => !e.matches('.hk-list-title')).map(e => { const r = e.getBoundingClientRect(); return Math.round(((r.top + r.bottom) / 2 - t.top - capMid) * 10) / 10; });
        return { q: ${JSON.stringify(query)}, h: Math.round(t.height * 10) / 10, capH: Math.round(h.height * 10) / 10, capTop: Math.round((h.top - t.top) * 10) / 10, capMid: Math.round(capMid * 10) / 10, off };
    })())`)));
}
const sameCapTop = oneLineTop.every(x => Math.abs(x.capTop - oneLineTop[0].capTop) < 0.5);
ok(oneLineTop.every(x => x.h === 40 && x.capH < 22 && Math.abs(x.capMid - 20) < 0.5 && x.off.every(d => Math.abs(d) < 0.5)) && sameCapTop,
    `one-line list top: 40 high whatever stands beside it, the heading's capitals at one height and on the middle of every sibling (${JSON.stringify(oneLineTop)})`);
// Updated at its column's start, as Status: its spare room goes to the row's end, not into the gap
// after Status (2026-11-15); its name where its times start, the sort's sign after it.
await onStage('');
const updatedAt = JSON.parse(await p.js(`JSON.stringify((() => { const l = document.getElementById('list'), s = l.querySelector('.hk-list-head hk-sort[value="updated"]'), b = s.querySelector('button');
    const words = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects()[0]?.left ?? null; };
    return { sorted: s.getAttribute('aria-sort'), name: b.querySelector('span').getBoundingClientRect().left, signAfter: b.querySelector('svg').getBoundingClientRect().left >= b.querySelector('span').getBoundingClientRect().right,
        times: [...l.querySelectorAll('.hk-row')].slice(0, 4).map(r => words(r.lastElementChild)) }; })())`));
ok(updatedAt.sorted === 'descending' && updatedAt.signAfter && updatedAt.times.every(t => Math.abs(t - updatedAt.name) < 0.5), `columns: Updated's name where its times start, the sort's sign after it (${JSON.stringify(updatedAt)})`);
// Under the app's own top bar, the head row sticks below it, its names never covered.
for (const [query, top] of [['head-top=on', 56], ['', 0]]) {
    await onStage(query);
    await p.js(`scrollTo(0, 500)`); await settled();
    const stuck = JSON.parse(await p.js(`JSON.stringify((() => { const h = document.querySelector('#stage .hk-list-head'), r = h.getBoundingClientRect(), hit = document.elementFromPoint(r.left + 60, r.top + r.height / 2);
        return { top: r.top, inHead: h.contains(hit), scrolled: scrollY }; })())`));
    ok(stuck.scrolled === 500 && Math.abs(stuck.top - top) < 0.5 && stuck.inHead, `head row: after a scroll of 500 it sticks at ${top}${query ? ', under the app\'s 56-high bar' : ''}, its names on top (${JSON.stringify(stuck)})`);
}
// As the list narrows, what gives way, in order (INTERFACE.md): the title's room past its longest
// title, the columns to their floors, the gap to 12, the title to its floor (200, or its longest
// title), then the next column hides, in the order picked, and the order starts again on the
// columns left; the title below its floor only with every other column hidden. What should be is
// worked out from the floors (order.mjs: the tick box 20, Read 44 to 64, Status 88, Updated 76,
// as wide as what they hold; the tick box's lead to the title, its cell's margin with the gap), the titles
// measured there apart from columns.js, rounded up there; at widths reaching each stage.
const floors = { chapter: 44, status: 88, updated: 76 }, widthsOf = { chapter: 64, status: 88, updated: 76 };
const ordersOf = { updated: ['updated', 'status', 'chapter'], status: ['status', 'updated', 'chapter'] };
const stagesSeen = new Set();
/** The stage's list as laid out, and what the order says it should be: { good, want, kept, d }. */
async function judged(order, most) {
    const d = JSON.parse(await p.js(`JSON.stringify((() => { const l = document.getElementById('list'), r = l.querySelector('.hk-row'), s = getComputedStyle(r), col = { chapter: 2, status: 3, updated: 4 };
        const shown = v => [...l.querySelectorAll('.hk-list-head [value="' + v + '"]')].concat([...l.querySelectorAll('.hk-row')].map(row => row.children[col[v]])).every(e => e.checkVisibility());
        return { room: r.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), shown: Object.keys(col).filter(shown), gap: parseFloat(s.columnGap), headGap: parseFloat(getComputedStyle(l.querySelector('.hk-list-head')).columnGap),
            tracks: s.gridTemplateColumns.split(' ').map(parseFloat), words: ${wordsJs}(l, 1), lead: parseFloat(getComputedStyle(r.children[1]).marginLeft) + parseFloat(s.columnGap),
            over: [...l.querySelectorAll('.hk-row, .hk-list-head')].some(e => e.scrollWidth > e.clientWidth) }; })())`));
    const rank = c => ordersOf[order].indexOf(c) + 1;
    const want = expectedFit({ room: d.room, columns: [{ floor: 20 }, ...Object.keys(floors).map(c => ({ floor: floors[c], rank: rank(c) }))], words: d.words, lead: d.lead, most });
    const kept = Object.keys(floors).filter(c => !ordersOf[order].slice(0, want.hidden).includes(c)), others = d.tracks.slice(2);
    const at = map => others.every((t, i) => Math.abs(t - map[kept[i]]) < 0.5);
    const good = kept.join() === d.shown.join() && d.tracks.length === 2 + kept.length && !d.over && Math.abs(d.gap - want.gap) < 0.5 && d.headGap === d.gap
        && d.tracks[1] >= want.title - 0.5 && (want.stage === 'widths' ? d.tracks[1] <= want.title + 0.5 || at(widthsOf) : at(floors));
    return { good, want, kept, d };
}
for (const [look, most] of [['gap=12', 12], ['gap=24&picture=cover', 24]]) for (const order of ['updated', 'status']) {
    for (const width of [1000, 700, 640, 600, 560, 520, 480, 440, 400, 340, 280, 220]) {
        await onStage(`hide=${order}&${look}`, width);
        const { good, want, kept, d } = await judged(order, most);
        stagesSeen.add(`${most} ${want.stage}${want.hidden ? ' after a hide' : ''}`);
        ok(good, `narrowing, ${order} first, ${most} apart${look.includes('cover') ? ', covers' : ''}: ${d.room} of room, ${want.stage}: ${kept.join(', ') || 'only the title'} shown, ${Math.round(want.gap * 100) / 100} apart, the title ${Math.round(d.tracks[1])} of at least ${Math.round(want.title)} (${JSON.stringify({ d, want })})`);
    }
}
// Each stage reached, and after a hide the gap and the title back first (12 apart, the titles
// shorter than 200, there is no stage of the title's own). The sample's titles are short, so none
// is cut at the written gap with room above the floor: that stage, *title*, is the next check's, and
// so is *gap* since Status and Updated are as wide as what they hold (no width reaches it by luck).
const everyStage = ['widths', 'floor', 'squeezed', 'widths after a hide'];
ok(everyStage.every(st => [...stagesSeen].some(seen => seen.slice(3).startsWith(st))) && stagesSeen.has('24 widths after a hide'), `narrowing: the widths reach every stage of the order (${[...stagesSeen].join('; ')})`);
// A title no gap brings whole (the longest in Manhwara's queue) keeps the written gap: narrowing
// would only cost the columns their air. A shorter title cut at 24 that a narrower gap brings whole
// narrows it that far and no further, the long one still cut (the review, 2026-11-07, point 3).
const retitle = (i, text) => p.js(`(async () => { document.querySelectorAll('#list .hk-row')[${i}].querySelector('.hk-row-text > :first-child').textContent = ${JSON.stringify(text)};
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); })()`);
await onStage('gap=24&picture=cover', 900);
await retitle(0, 'The Sword Saint Who Read Every Manual Twice Before Breakfast and Still Came Late to the Duel');
const cutOnly = await judged('updated', 24);
await retitle(1, 'The Quiet Archivist of the Northern Tower');
const middle = await judged('updated', 24), w2 = [...middle.d.words].sort((a, b) => b - a)[1];
// The room where that title is whole at a gap of 18: floors 228, four gaps, its margin lead − gap.
await resize(Math.round(228 + w2 + middle.d.lead + 3 * 18 + 900 - middle.d.room)); await settled();
const brought = await judged('updated', 24);
ok(cutOnly.good && cutOnly.want.stage === 'title' && cutOnly.d.gap === 24,
    `narrowing: a title no gap brings whole keeps the written 24 (${JSON.stringify({ stage: cutOnly.want.stage, gap: cutOnly.d.gap, tracks: cutOnly.d.tracks, good: cutOnly.good })})`);
ok(brought.good && brought.want.stage === 'gap' && Math.abs(brought.want.whole - w2) < 0.5 && Math.abs(brought.d.gap - 18) < 0.5,
    `narrowing: a shorter title cut at 24 brings the gap to 18 and no further, the longest still cut (${JSON.stringify({ stage: brought.want.stage, whole: brought.want.whole, w2, gap: brought.d.gap, want: brought.want.gap, tracks: brought.d.tracks, good: brought.good })})`);
// A list measured before its rows are written, as a framework writes them: fitted again when they
// come. Its height set, as a list in a box of its own may have it: rows that change the list's
// height are seen by that change alone (measured: with nothing watching the rows, this passed).
await onStage('gap=12', 420);
const late = JSON.parse(await p.js(`(async () => { const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const from = document.getElementById('list'), l = document.createElement('div');
    l.className = 'hk-list'; l.style.cssText = from.getAttribute('style') + '; height: 300px; overflow: hidden'; from.after(l); await frames();
    const before = l.dataset.hkHiding ?? null;
    // A row with a title of one letter first, then the rows: measured again when they come.
    l.innerHTML = from.querySelector('.hk-list-head').outerHTML + from.querySelector('.hk-row').outerHTML; l.querySelector('.hk-row-text').textContent = 'A'; await frames();
    l.innerHTML = from.querySelector('.hk-list-head').outerHTML + [...from.querySelectorAll('.hk-row')].slice(0, 3).map(r => r.outerHTML).join(''); await frames();
    const r = l.querySelector('.hk-row'), s = getComputedStyle(r);
    const d = { room: r.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), words: ${wordsJs}(l, 1), lead: parseFloat(getComputedStyle(r.children[1]).marginLeft) + parseFloat(s.columnGap),
        before, after: l.dataset.hkHiding ?? null, over: r.scrollWidth > r.clientWidth, tracks: s.gridTemplateColumns.split(' ').length };
    l.remove(); return JSON.stringify(d); })()`));
const lateWant = expectedFit({ room: late.room, columns: [{ floor: 20 }, { floor: 44, rank: 3 }, { floor: 88, rank: 2 }, { floor: 76, rank: 1 }], words: late.words, lead: late.lead });
ok(lateWant.hidden > 0 && late.before === null && late.after === ['1', '2', '3'].slice(0, lateWant.hidden).join(' ') && !late.over && late.tracks === 5 - lateWant.hidden,
    `hide: a list whose rows come after it is measured is fitted, its titles measured, when they come (${JSON.stringify({ late, lateWant })})`);
// Fonts loaded: the titles measured again in the font they are drawn in, longer than the floor and
// cut as they are measured, so their whole words count. Here the titles grow by a style alone,
// which no resize or row written tells; then the fonts say they are done, and the list stands as
// the order says.
await onStage('gap=24&picture=cover', 656);
const fitNow = `JSON.stringify((() => { const l = document.getElementById('list'), s = getComputedStyle(l.querySelector('.hk-row')); return { gap: s.columnGap, tracks: s.gridTemplateColumns, hiding: l.dataset.hkHiding ?? '' }; })())`;
const fontBefore = await p.js(fitNow);
await p.js(`(async () => { const st = document.createElement('style'); st.textContent = '.hk-row-text > :first-child { font-size: 22px }'; document.head.append(st);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); })()`);
const fontStyled = await p.js(fitNow);
await p.js(`(async () => { document.fonts.dispatchEvent(new Event('loadingdone')); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); })()`);
const fontDone = await p.js(fitNow), fontFit = [await judged('updated', 24)];
// Wider again, with no rows written: what was measured holds.
for (const width of [800, 900, 1000]) { await resize(width); await settled(); fontFit.push(await judged('updated', 24)); }
ok(fontStyled === fontBefore && fontDone !== fontStyled && fontFit.every(f => f.good) && Math.max(...fontFit[0].d.words) > 200,
    `fonts loaded: the titles measured again, the columns fitted to them, at 656 and wider again (${fontBefore} → ${fontStyled} → ${fontDone}; ${fontFit.map(f => f.want.stage + (f.good ? '' : ' wrong: ' + JSON.stringify(f))).join(', ')})`);
// Rows written: those alone measured, the rest kept (H9; a list filled in steps paid at each for every
// row before). Kept only while it holds: words changed in place, which no observer hears, are
// measured at the next write, and a row hidden since counts no more. Told by the measures read, each
// row's, and by the track the title is given; the list's own style never tries a gap it does not keep.
await onStage('gap=24&picture=cover&continue=on', 1400);
await p.js(`(() => { const l = window.l = document.getElementById('list'), rows = window.rows = [...l.querySelectorAll('.hk-row')]; window.titleOf = i => rows[i].querySelector('.hk-row-text > :first-child');
    window.goingOf = i => rows[i].querySelector('.hk-progress-button > span:first-child');
    window.read = { titles: new Set(), buttons: new Set() };
    const range = Range.prototype.getBoundingClientRect, box = Element.prototype.getBoundingClientRect;
    Range.prototype.getBoundingClientRect = function () { const r = rows.indexOf(this.startContainer.parentElement?.closest('.hk-row')); if (r >= 0) read.titles.add(r); return range.call(this); };
    Element.prototype.getBoundingClientRect = function () { if (this.matches('.hk-progress-button')) read.buttons.add(rows.indexOf(this.closest('.hk-row'))); return box.call(this); };
    window.gaps = new Set(); new MutationObserver(rs => { for (const r of rs) gaps.add(/--hk-gap-shown: ([^;]*)/.exec(r.oldValue ?? '')?.[1] ?? 'none'); }).observe(l, { attributes: true, attributeOldValue: true, attributeFilter: ['style'] });
    window.does = async act => { read.titles.clear(); read.buttons.clear(); act(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        return { titles: [...read.titles].join(), buttons: [...read.buttons].join(), title: parseFloat(/minmax\\(([\\d.]+)px, 1fr\\)/.exec(l.style.getPropertyValue('--hk-columns-shown'))?.[1]), going: parseFloat(l.style.getPropertyValue('--hk-continue')) }; };
})()`);
const doing = async act => JSON.parse(await p.js(`(async () => JSON.stringify(await does(() => { ${act} })))()`));
const longTitle = 'The Sword Saint Who Read Every Manual Twice Before Breakfast', longGoing = 'Chapter 1042 of 1060';
const keptTo = {
    long: await doing(`titleOf(2).textContent = ${JSON.stringify(longTitle)}; goingOf(2).textContent = ${JSON.stringify(longGoing)};`),
    other: await doing(`titleOf(4).textContent = 'Ash'; goingOf(4).textContent = 'Chapter 2';`),
    inPlace: await doing(`titleOf(5).firstChild.data = ${JSON.stringify(longTitle + ' Again')}; goingOf(5).firstChild.data = ${JSON.stringify(longGoing + ' again')}; titleOf(4).textContent = 'Ashes';`),
    icon: await doing(`for (const e of [titleOf(5), goingOf(5)]) { const i = document.createElement('span'); i.style.cssText = 'display: inline-block; width: 40px'; i.innerHTML = '<svg width="40" height="10" style="display: block"></svg>'; e.append(i); }`),
    iconGone: await doing(`for (const e of [titleOf(5), goingOf(5)]) e.lastElementChild.remove();`),
    hidden: await doing(`rows[5].style.display = 'none'; titleOf(4).textContent = 'Ash';`),
    movedBack: await doing(`rows[5].style.display = ''; rows[5].after(rows[3]);`),
    all: await doing(`import('../web/columns.js').then(m => m.fitColumns(l, true));`),
};
const tried = JSON.parse(await p.js(`JSON.stringify({ gaps: [...gaps], left: [...l.querySelectorAll('.hk-row > *')].some(c => c.style.getPropertyValue('--hk-gap')), rows: rows.length })`));
ok(keptTo.long.titles === '2' && keptTo.other.titles === '4' && keptTo.movedBack.titles === '3' && keptTo.all.titles.split(',').length === tried.rows && keptTo.all.buttons.split(',').length === tried.rows,
    `rows written: their titles alone measured, a row put back too; every one when asked (${JSON.stringify(keptTo)})`);
ok(keptTo.other.title === keptTo.long.title && keptTo.long.title > 300 && keptTo.movedBack.title === keptTo.inPlace.title && keptTo.all.title === keptTo.inPlace.title,
    `rows written: the longest title, kept, still counts (${JSON.stringify(keptTo)})`);
ok(keptTo.inPlace.title > keptTo.long.title && keptTo.inPlace.going > keptTo.long.going,
    `rows written: words changed in place are measured at the next write (${JSON.stringify(keptTo)})`);
ok(keptTo.icon.title === keptTo.inPlace.title + 40 && keptTo.icon.going === keptTo.inPlace.going + 40 && keptTo.iconGone.title === keptTo.inPlace.title && keptTo.iconGone.going === keptTo.inPlace.going,
    `rows written: a picture written into a title and a button, their words the same, measured (${JSON.stringify(keptTo)})`);
ok(keptTo.hidden.title === keptTo.long.title && keptTo.hidden.going === keptTo.long.going,
    `rows written: a row hidden since it was measured counts no more (${JSON.stringify(keptTo)})`);
ok(keptTo.long.buttons === '2' && keptTo.other.buttons === '4' && keptTo.movedBack.buttons === '3' && keptTo.other.going === keptTo.long.going && keptTo.long.going > 144,
    `rows written: their continue buttons alone measured, the widest, kept, still counts (${JSON.stringify(keptTo)})`);
ok(!tried.gaps.includes('12px') && tried.gaps.includes('24px') && !tried.left, `rows written: no gap tried on the list, which would reach every row's style, none left on a cell (${JSON.stringify(tried)})`);
// A row with no cells standing in for one not yet filled, first in the list: the columns as before.
const standIn = JSON.parse(await p.js(`(async () => { const shown = () => l.style.getPropertyValue('--hk-columns-shown'), before = shown(), empty = Object.assign(document.createElement('div'), { className: 'hk-row' });
    await does(() => rows[0].before(empty)); const headed = shown();
    await does(() => l.querySelector('.hk-list-head').remove()); const headless = shown(); empty.remove(); return JSON.stringify({ before, headed, headless }); })()`));
ok(standIn.before && standIn.headed === standIn.before && standIn.headless === standIn.before, `rows written: an empty row first in the list, standing in for one not yet filled, leaves the columns as they were (${JSON.stringify(standIn)})`);
// A row a filter hid, shown again: nothing is written, only its `hidden` goes (H9). One measured
// before costs nothing; one whose words changed while it was hidden is measured then, it alone.
const longer = longTitle + ' and Still Came Late', longerGoing = longGoing + ' and on';
const wrote = (i, title, going) => `titleOf(${i}).textContent = ${JSON.stringify(title)}; goingOf(${i}).textContent = ${JSON.stringify(going)};`;
const back = {
    first: await doing(''),
    hid: await doing('rows[5].hidden = true;'),
    without: await doing(`titleOf(4).textContent = 'Ashen';`),
    shown: await doing('rows[5].hidden = false;'),
    hidLonger: await doing(`rows[5].hidden = true; ${wrote(5, longer, longerGoing)}`),
    shownLonger: await doing('rows[5].hidden = false;'),
    grouped: await doing(`const g = window.hid = document.createElement('div'); g.hidden = true; rows[5].before(g); g.append(rows[5]);`),
    groupShown: await doing('hid.hidden = false;'),
};
ok(back.hid.title === back.first.title && back.hid.going === back.first.going && !back.hid.titles && !back.hid.buttons && back.without.title < back.first.title && back.without.going < back.first.going,
    `row hidden: it moves no column and measures nothing, and counts no more at the next write (${JSON.stringify(back)})`);
ok(back.shown.title === back.first.title && back.shown.going === back.first.going && !back.shown.titles && !back.shown.buttons,
    `row shown again: it counts as it was measured, nothing measured again (${JSON.stringify(back)})`);
ok(back.hidLonger.title < back.first.title && back.shownLonger.title > back.first.title && back.shownLonger.going > back.first.going && back.shownLonger.titles === '5' && back.shownLonger.buttons === '5',
    `row shown again: its words changed while it was hidden, its title and its button are measured, they alone (${JSON.stringify(back)})`);
ok(back.grouped.title < back.shownLonger.title && back.groupShown.title === back.shownLonger.title && back.groupShown.going === back.shownLonger.going,
    `row shown again: one in a group shown again counts too (${JSON.stringify(back)})`);
// Rows written into a list not shown, as a screen kept: measured as it is shown.
const away = {
    before: await doing(''),
    gone: await doing(`l.parentElement.style.display = 'none';`),
    wrote: await doing(wrote(2, longer + ' Once More', longerGoing + ' and on')),
    shown: await doing(`l.parentElement.style.display = '';`),
};
ok(away.shown.title > away.before.title && away.shown.going > away.before.going && away.shown.titles === '2' && away.shown.buttons === '2',
    `list shown again: the rows written while it was not are measured, they alone (${JSON.stringify(away)})`);
// Fonts loaded while a row, then the list, is not shown: measured in the new one as it is.
const fonts = size => `document.getElementById('font-now')?.remove(); document.head.append(Object.assign(document.createElement('style'), { id: 'font-now', textContent: '.hk-row-text > :first-child, .hk-progress-button { font-size: ${size}px !important }' })); document.fonts.dispatchEvent(new Event('loadingdone'));`;
const unseen = {
    small: await doing(fonts(10)),
    row: await doing(`rows[2].hidden = true; ${fonts(12)}`),
    rowShown: await doing('rows[2].hidden = false;'),
    list: await doing(`l.parentElement.style.display = 'none'; ${fonts(14)}`),
    listShown: await doing(`l.parentElement.style.display = '';`),
    asked: await doing(`import('../web/columns.js').then(m => m.fitColumns(l, true));`),
};
await p.js(`document.getElementById('font-now').remove()`);
ok(unseen.rowShown.title > unseen.small.title && unseen.rowShown.going > unseen.small.going && unseen.rowShown.titles === '2' && unseen.rowShown.buttons === '2',
    `row shown again: the fonts loaded while it was hidden, it is measured in them (${JSON.stringify(unseen)})`);
ok(unseen.listShown.title > unseen.rowShown.title && unseen.listShown.going > unseen.rowShown.going && unseen.listShown.title === unseen.asked.title && unseen.listShown.going === unseen.asked.going,
    `list shown again: the fonts loaded while it was not, it is measured in them (${JSON.stringify(unseen)})`);
// A list of cards alike, for its continue buttons.
const cardsBack = JSON.parse(await p.js(`(async () => { const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const box = document.createElement('div'), card = words => '<div class="hk-card"><button class="hk-progress-button"><span>' + words + '</span></button></div>';
    box.innerHTML = '<div class="hk-card-list">' + card('Chapter 2') + card('Chapter 3') + '</div>'; l.after(box); await frames();
    const cards = box.firstElementChild, last = cards.lastElementChild, going = () => parseFloat(cards.style.getPropertyValue('--hk-continue')), write = words => { last.querySelector('span').textContent = words; };
    const out = { before: going() };
    last.hidden = true; write(${JSON.stringify(longGoing)}); await frames(); out.hidden = going();
    last.hidden = false; await frames(); out.shown = going();
    box.style.display = 'none'; await frames(); write(${JSON.stringify(longerGoing)}); await frames(); box.style.display = ''; await frames(); out.away = going();
    last.hidden = true; ${fonts(20)} await frames(); last.hidden = false; await frames(); out.fonts = going(); document.getElementById('font-now').remove();
    box.remove(); return JSON.stringify(out); })()`));
ok(cardsBack.before > 0 && cardsBack.hidden <= cardsBack.before && cardsBack.shown > cardsBack.before, `card shown again: its continue button, written while it was hidden, is measured (${JSON.stringify(cardsBack)})`);
ok(cardsBack.away > cardsBack.shown, `cards shown again: a continue button written while their list was not shown is measured (${JSON.stringify(cardsBack)})`);
ok(cardsBack.fonts > cardsBack.away, `card shown again: the fonts loaded while it was hidden, its continue button is measured in them (${JSON.stringify(cardsBack)})`);
// A row that opens its series: the picture and title a link, only as wide as they are; the pointer,
// the title in the accent under it; a click opens, the tick box still only picks; on a cover the
// picture keeps its ground and the title its weight.
await onStage('opens=on&picture=cover');
const opens = JSON.parse(await p.js(`JSON.stringify((() => { const a = document.querySelector('#stage .hk-row a.hk-row-main'), t = a.querySelector('.hk-row-text > :first-child'), cell = a.parentElement.getBoundingClientRect();
    const textRight = t.getBoundingClientRect().right;
    return { cursor: getComputedStyle(a).cursor, width: a.getBoundingClientRect().width, toText: a.getBoundingClientRect().right - textRight, weight: getComputedStyle(t).fontWeight, deco: getComputedStyle(a).textDecorationLine,
        accent: getComputedStyle(document.body).getPropertyValue('--accent') }; })())`));
const titleAt = await p.centre('#stage .hk-row a.hk-row-main .hk-row-text > :first-child');
await p.mouse('mouseMoved', titleAt.x, titleAt.y, 'none'); await eased();
const hovered = await p.js(`(() => { const probe = document.createElement('span'); probe.style.color = 'var(--accent)'; document.body.append(probe); const a = getComputedStyle(probe).color; probe.remove();
    return getComputedStyle(document.querySelector('#stage .hk-row a.hk-row-main .hk-row-text > :first-child')).color === a; })()`);
await p.click('#stage .hk-row a.hk-row-main .hk-row-text > :first-child'); await settled();
const openedSaid = await p.js(`document.getElementById('said').textContent`);
await p.click('#stage .hk-row .hk-check'); await settled();
const tickSaid = await p.js(`JSON.stringify({ said: document.getElementById('said').textContent, picked: document.getElementById('list').value.length })`);
ok(opens.cursor === 'pointer' && Math.abs(opens.toText) < 1 && opens.weight === '600' && opens.deco === 'none' && hovered && /^Opened: /.test(openedSaid) && /"picked":1/.test(tickSaid) && !/Opened/.test(tickSaid),
    `opens: the picture and title a link as wide as they are, the pointer, the title in the accent under it; a click opens (${openedSaid}), the tick box picks alone (${tickSaid}) ${JSON.stringify(opens)}`);
await onStage('opens=on&kind=covers');
const coverOpens = JSON.parse(await p.js(`JSON.stringify((() => { const pic = document.querySelector('#stage a.hk-cover-picture'), t = document.querySelector('#stage a.hk-cover-title'), probe = document.createElement('span');
    probe.style.background = 'var(--surface-high)'; document.body.append(probe); const ground = getComputedStyle(probe).backgroundColor; probe.remove();
    return { ground: getComputedStyle(pic).backgroundColor === ground, picCursor: getComputedStyle(pic).cursor, weight: getComputedStyle(t).fontWeight, line: getComputedStyle(t).lineHeight,
        clamp: getComputedStyle(t).webkitLineClamp, room: t.getBoundingClientRect().height, wide: t.getBoundingClientRect().width < t.closest('.hk-cover-card').getBoundingClientRect().width - 1 || t.scrollWidth >= t.clientWidth }; })())`));
ok(coverOpens.ground && coverOpens.picCursor === 'pointer' && coverOpens.weight === '600' && coverOpens.clamp === '2' && Math.abs(coverOpens.room - 18.2) < 0.2,
    `opens on covers: the picture a link keeping its ground, the title a link keeping its weight, as tall as its one line (${JSON.stringify(coverOpens)})`);
// The pointer on what stands over the picture (a tick box here; Manhwara's status picker): the cover
// is still under it, so its title is in the accent and its picture a little larger. What the point
// finds may be the box's unseen tick (in its middle since H7, B), so the box is the one holding it.
const overAt = await p.centre('#stage .hk-cover-card .hk-check');
await p.mouse('mouseMoved', overAt.x, overAt.y, 'none'); await eased();
const overCover = JSON.parse(await p.js(`JSON.stringify((() => { const on = document.elementFromPoint(${overAt.x}, ${overAt.y}), card = on.closest('.hk-cover-card'), probe = document.createElement('span');
    probe.style.color = 'var(--accent)'; document.body.append(probe); const accent = getComputedStyle(probe).color; probe.remove();
    return { on: on.closest('.hk-check')?.className ?? String(on.className?.baseVal ?? on.className), accent: getComputedStyle(card.querySelector('.hk-cover-title')).color === accent, scale: new DOMMatrix(getComputedStyle(card.querySelector('.hk-cover-picture > img')).transform).a }; })())`));
await p.mouse('mouseMoved', 1, 1, 'none'); await settled();
ok(/hk-check/.test(overCover.on) && overCover.accent && overCover.scale > 1.02,
    `opens on covers: the pointer on a tick box over the picture, the title still in the accent and the picture larger (${JSON.stringify(overCover)})`);
// A title that is a button (no address, as in Manhwara), its words in a span: a one-line title
// starts where a link's does, as tall as its one line, and a long one is still clamped at two.
const buttonTitles = JSON.parse(await p.js(`JSON.stringify((() => { const at = t => { const r = document.createRange(); r.selectNodeContents(document.createTreeWalker(t, NodeFilter.SHOW_TEXT).nextNode()); return r.getClientRects()[0].top - t.getBoundingClientRect().top; };
    const [one, two] = document.querySelectorAll('#stage a.hk-cover-title'); one.textContent = 'Solo'; const link = at(one);
    const button = (a, words) => { const b = document.createElement('button'); b.type = 'button'; b.className = a.className; b.innerHTML = '<span>' + words + '</span>'; a.replaceWith(b); return b; };
    const short = button(one, 'Solo'), long = button(two, 'A title long enough to take far more than the two lines a cover keeps for it, every time');
    const words = long.firstElementChild;
    return { link, short: at(short), room: [short.getBoundingClientRect().height, long.getBoundingClientRect().height], lines: words.getBoundingClientRect().height, clipped: words.scrollHeight > words.clientHeight + 1 }; })())`));
ok(Math.abs(buttonTitles.short - buttonTitles.link) < 0.5 && Math.abs(buttonTitles.room[0] - 18.2) < 0.2 && Math.abs(buttonTitles.room[1] - 36.4) < 0.2 && buttonTitles.lines < 37 && buttonTitles.clipped,
    `opens on covers: a button title, its words in a span, starts where a link's does, as tall as its one line, a long one clamped at two (${JSON.stringify(buttonTitles)})`);
// On a picked cover the tick box and the badge share a middle.
await onStage('kind=covers');
await p.js(`document.getElementById('list').value = ['s1']`); await eased();
const mids = JSON.parse(await p.js(`JSON.stringify((() => { const c = document.querySelector('#stage [data-pick="s1"] .hk-cover'), m = e => { const r = c.querySelector(e).getBoundingClientRect(); return (r.top + r.bottom) / 2; };
    const look = e => { const s = getComputedStyle(e); return s.backgroundColor + ' ' + s.borderTopColor; }, badge = getComputedStyle(c.querySelector('.hk-badge'));
    return { tick: m('.hk-check'), badge: m('.hk-badge'), picked: look(c.querySelector('.hk-check')), accent: badge.backgroundColor + ' ' + badge.backgroundColor, rest: look(document.querySelector('#stage .hk-cover > .hk-check[aria-checked="false"]')) }; })())`));
const coverAudit = await p.js(alignAudit);
ok(Math.abs(mids.tick - mids.badge) < 0.5 && mids.picked === mids.accent && mids.rest === 'rgba(0, 0, 0, 0.45) rgba(255, 255, 255, 0.7)' && coverAudit.off.length === 0, `covers: a picked cover's tick box and badge share a middle, the box in the accent, an unpicked one on a dark ground with a white edge (${JSON.stringify(mids)}), ${coverAudit.compared} pairs aligned${coverAudit.off.length ? '\n' + report(coverAudit.off) : ''}`);
// The empty line at one distance under the head row, whatever the list's kind.
const emptyAt = [];
for (const kind of ['page', 'cards', 'covers']) {
    await onStage(`kind=${kind}`);
    await p.js(`(() => { const i = document.querySelector('#stage .hk-search input'); i.value = 'no such words'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await settled();
    emptyAt.push(await p.js(`document.querySelector('#stage .hk-empty > p').getBoundingClientRect().top - document.querySelector('#stage .hk-list-head').getBoundingClientRect().bottom`));
}
ok(emptyAt.every(d => Math.abs(d - emptyAt[0]) < 0.5), `empty: the line at one distance under the head row over rows, cards and covers (${emptyAt.map(Math.round)})`);

// 2. From Manhwara's queue (Downloads, round 3's batch 2). The bar and its figures 12 apart; a count
// changing moves no bar; a share's length in proportion.
await onStage('bar=progress&picks=off');
const barLook = JSON.parse(await p.js(`JSON.stringify((() => { const c = document.querySelector('#stage .hk-row-bar'), bar = c.querySelector('.hk-progress'), n = c.querySelector('.hk-figures'), fill = bar.firstElementChild;
    const before = bar.getBoundingClientRect(), nb = n.getBoundingClientRect(); const s = getComputedStyle(n);
    n.textContent = '1 of 2'; const after = bar.getBoundingClientRect();
    return { gap: nb.left - before.right, room: nb.width, height: before.height, same: before.left === after.left && before.width === after.width, end: Math.abs(nb.right - c.getBoundingClientRect().right), size: s.fontSize, align: s.textAlign, nums: s.fontVariantNumeric,
        fill: fill.getBoundingClientRect().width / before.width, value: +getComputedStyle(bar).getPropertyValue('--value') }; })())`));
ok(Math.abs(barLook.gap - 12) < 0.5 && barLook.room === 76 && barLook.height === 4 && barLook.same && barLook.end < 0.5 && barLook.size === '13px' && barLook.align === 'right' && barLook.nums === 'tabular-nums' && Math.abs(barLook.fill - barLook.value) < 0.01,
    `bar: progress 4 high, 12 from its figures in a room 76 wide set right; a count changing moves no bar (${JSON.stringify(barLook)})`);
await onStage('bar=share&picks=off');
const shares = JSON.parse(await p.js(`JSON.stringify([...document.querySelectorAll('#stage .hk-row-bar')].map(c => { const r = c.querySelector('.hk-rank'), b = r.getBoundingClientRect(), n = c.querySelector('.hk-figures').getBoundingClientRect();
    return { value: +r.style.getPropertyValue('--value'), width: b.width, full: c.getBoundingClientRect().width - 76 - 12, gap: n.left - b.right }; }))`));
ok(shares.length === 24 && shares.every(s => Math.abs(s.width - s.value * s.full) < 0.5 && s.gap >= 11.5) && shares.some(s => s.value === 1 && Math.abs(s.gap - 12) < 0.5),
    `bar: a share's length in proportion, the largest 12 from its figures (${JSON.stringify(shares[0])}, of ${shares.length})`);
// A row's toggle: it opens and closes in place.
await onStage('sub-rows=on&picks=off&picture=cover&gap=24');
const rowTop = `document.querySelector('#stage .hk-row-group:has(.hk-row-toggle) > .hk-row').getBoundingClientRect().top`;
const toggleState = `JSON.stringify((() => { const g = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)'), t = g.querySelector('.hk-row-toggle'), box = g.querySelector('.hk-sub-rows'), next = g.nextElementSibling.querySelector('.hk-row'), row = g.querySelector('.hk-row');
    const rb = row.getBoundingClientRect(), b = box.getBoundingClientRect(), area = box.querySelector('.hk-scroll-area'), first = box.querySelector('.hk-row');
    return { expanded: t.getAttribute('aria-expanded'), label: t.getAttribute('aria-label'), other: t.dataset.otherLabel, turned: getComputedStyle(t.firstElementChild).rotate, shown: box.checkVisibility(), controls: t.getAttribute('aria-controls') === box.id,
        size: [t.getBoundingClientRect().width, t.firstElementChild.getBoundingClientRect().width], ground: getComputedStyle(row).backgroundColor, said: document.getElementById('said').textContent, nextTop: next.getBoundingClientRect().top,
        box: { height: b.height, below: b.top - rb.bottom, above: next.getBoundingClientRect().top - b.bottom, scrolls: area.scrollHeight > area.clientHeight, radius: getComputedStyle(box).borderRadius, rowHeight: first?.getBoundingClientRect().height,
            line: getComputedStyle(first).borderTopWidth, weight: getComputedStyle(first.firstElementChild).fontWeight, wordsOff: first.firstElementChild.getBoundingClientRect().left - row.querySelector('.hk-row-main').getBoundingClientRect().left } }; })())`;
const lowGround = `(() => { const probe = document.createElement('span'); probe.style.background = 'var(--surface-low)'; document.body.append(probe); const c = getComputedStyle(probe).backgroundColor; probe.remove(); return c; })()`;
const surfaceLow = await p.js(lowGround);
// The pointer away from the rows: a row under it is on the same ground as an opened one.
const park = () => p.mouse('mouseMoved', 1, 1, 'none');
await park(); await eased();
const closedAt = JSON.parse(await p.js(toggleState)), topAt = await p.js(rowTop);
const unslow = await slowed(`document.querySelector('#stage .hk-row-toggle')`); // the read that needs eased() (waits.mjs)
await p.click('#stage .hk-row-toggle');
await park(); await eased();
const openedAt = JSON.parse(await p.js(toggleState));
await unslow();
ok(closedAt.expanded === 'false' && !closedAt.shown && closedAt.label === 'Show its chapters' && closedAt.controls
    && openedAt.expanded === 'true' && openedAt.shown && openedAt.label === 'Hide its chapters' && openedAt.other === 'Show its chapters' && openedAt.turned === '90deg'
    && openedAt.said === 'The toggle said change: true' && openedAt.size[0] === 32 && openedAt.size[1] === 18,
    `sub-rows: the toggle opens the row: aria-expanded, the label swapped, the sign turned, change said with true (${JSON.stringify(openedAt)})`);
ok(openedAt.ground === surfaceLow && closedAt.ground !== surfaceLow, `sub-rows: the opened row on --surface-low (${openedAt.ground})`);
ok(Math.abs(await p.js(rowTop) - topAt) < 0.5 && openedAt.nextTop > closedAt.nextTop + 300, `sub-rows: the row's top unchanged, the rows below moved (${closedAt.nextTop} → ${openedAt.nextTop})`);
ok(openedAt.box.height === 360 && openedAt.box.scrolls && openedAt.box.below === 4 && Math.abs(openedAt.box.above - 8) < 0.5 && openedAt.box.radius === '12px' && openedAt.box.rowHeight === 44,
    `sub-rows: the box 360 at most and scrolling, 4 below the row, 8 above the next, its rows 44 (${JSON.stringify(openedAt.box)})`);
ok(Math.abs(openedAt.box.wordsOff) < 0.5 && openedAt.box.line === '0px' && openedAt.box.weight === '600', `sub-rows: their words at the title's start, no line over the first, its first cell in 600 (${JSON.stringify(openedAt.box)})`);
// The rows end 24 in, as the sub-rows do for their box's bar, so their last columns end at one line;
// the head row with them.
const ends = JSON.parse(await p.js(`JSON.stringify((() => { const g = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)'), right = e => e.getBoundingClientRect().right, inner = e => right(e) - parseFloat(getComputedStyle(e).paddingRight);
    const row = g.querySelector('.hk-row'), sub = g.querySelector('.hk-sub-rows .hk-row'), head = document.querySelector('#stage .hk-list-head');
    return { row: right(row.lastElementChild), sub: right(sub.lastElementChild), rowEnd: right(row) - inner(row), headEnd: right(head) - inner(head), subEnd: right(sub.closest('.hk-sub-rows')) - inner(sub) }; })())`));
ok(Math.abs(ends.row - ends.sub) < 0.5 && ends.rowEnd === 24 && ends.headEnd === 24 && Math.abs(ends.subEnd - 24) < 0.5,
    `sub-rows: the rows, the head row and the sub-rows end 24 in, their last columns at one line (${JSON.stringify(ends)})`);
const openAudit = await p.js(alignAudit);
// Its rows that open taken away (their toggles), the list's rows end 8 in again (its mark gone, picks.js).
const unmarked = JSON.parse(await p.js(`(async () => { const list = document.querySelector('#stage .hk-row-toggle').closest('hk-picks, .hk-list'), had = list.hasAttribute('data-hk-sub-rows');
    for (const t of list.querySelectorAll('.hk-row-toggle')) t.remove();
    await new Promise(r => requestAnimationFrame(r));
    const row = list.querySelector('.hk-row'); return JSON.stringify({ had, has: list.hasAttribute('data-hk-sub-rows'), end: getComputedStyle(row).paddingRight }); })()`));
ok(unmarked.had && !unmarked.has && unmarked.end === '8px', `sub-rows: a list left with no row that opens ends its rows 8 in again (${JSON.stringify(unmarked)})`);
// With the gap narrowed, the cover and title keep the written 24 after the toggle's column, in the
// rows and the head row (sub-rows are built only without picking); the box still starts where the
// title does.
await onStage('sub-rows=on&picks=off&picture=cover&gap=24', 580);
const after = JSON.parse(await p.js(`JSON.stringify((() => { const g = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)'), row = g.querySelector('.hk-row'), head = document.querySelector('#stage .hk-list-head'), left = e => e.getBoundingClientRect().left;
    const afterColumn = r => left(r.children[1]) - (left(r) + parseFloat(getComputedStyle(r).paddingLeft) + 32);
    return { gap: parseFloat(getComputedStyle(row).columnGap), row: afterColumn(row), head: afterColumn(head) }; })())`));
ok(after.gap > 12 && after.gap < 24 && Math.abs(after.row - 24) < 0.5 && Math.abs(after.head - 24) < 0.5,
    `sub-rows: with the gap narrowed, the cover and title keep 24 after the toggle (${JSON.stringify(after)})`);
await p.click('#stage .hk-row-toggle'); await settled();
const narrowBox = JSON.parse(await p.js(`JSON.stringify((() => { const g = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)');
    return { gap: parseFloat(getComputedStyle(g.querySelector('.hk-row')).columnGap), wordsOff: g.querySelector('.hk-sub-rows .hk-row').firstElementChild.getBoundingClientRect().left - g.querySelector('.hk-row-main').getBoundingClientRect().left }; })())`));
ok(narrowBox.gap > 12 && narrowBox.gap < 24 && Math.abs(narrowBox.wordsOff) < 0.5, `sub-rows: with the gap narrowed, their words still at the title's start (${JSON.stringify(narrowBox)})`);
await onStage('sub-rows=on&picks=off&picture=cover&gap=24');
await p.click('#stage .hk-row-toggle'); await park(); await eased();
ok(openAudit.off.length === 0, `sub-rows opened: ${openAudit.compared} pairs aligned${openAudit.off.length ? '\n' + report(openAudit.off) : ''}`);
await p.click('#stage .hk-row-toggle');
await eased();
const shutAt = JSON.parse(await p.js(toggleState));
ok(shutAt.expanded === 'false' && !shutAt.shown && shutAt.label === 'Show its chapters' && shutAt.turned === 'none', `sub-rows: the toggle closes it again (${JSON.stringify(shutAt)})`);
ok(shutAt.said === 'The toggle said change: false' && Math.abs(shutAt.nextTop - closedAt.nextTop) < 0.5, `sub-rows: change said with false, the rows below back (${shutAt.said})`);
// Opened by the toggle, the sub-rows unfold by FLIP in --motion (H7, C; the owner's word,
// 2026-11-25): the list laid out once, at the press; the rows below slide down from where they stood
// and the box is uncovered top down with them; closed, the box is kept and covered as the rows slide
// up, then it goes with nothing below moving. Its time at Normal, Fast and Off; slowed to 2 s, read
// while they move and where they end. A press while they fold ends the fold first, and so does the
// app turning the toggle. Sub-rows the app writes in only on change unfold too; a group drawn again open shows them
// still. Pressed by a click in the page, the pointer kept away, so the row's ground is its own.
{
const group = `document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)')`;
const press = async () => { await p.js(`${group}.querySelector('.hk-row-toggle').click()`); await p.drawn(); };
// How much of the box its clip shows (1, all), the next row's drawn top and where it is laid out, and
// the room between that row and the box's shown foot. Of the rows below, those in the window at the
// press or after it that do not move (missed), and those moving that are in it at neither (needless).
const unfoldLook = () => p.js(`(() => { const g = ${group}, b = g.querySelector('.hk-sub-rows'), next = g.nextElementSibling, s = b && getComputedStyle(b);
    const yOf = r => { const t = getComputedStyle(r).translate; return t === 'none' ? 0 : parseFloat(t.split(' ')[1] ?? '0'); };
    const v = (s?.clipPath.match(/inset\\(([^)]*)\\)/)?.[1] ?? '0').trim().split(/\\s+/).map(parseFloat), cut = (v[2] ?? v[0]) / 100;
    const y = yOf(next), top = next.getBoundingClientRect().top, bb = b?.getBoundingClientRect(), folding = g.hasAttribute('data-folding');
    const h = bb ? bb.height + parseFloat(s.marginTop) + parseFloat(s.marginBottom) : 0;
    let missed = 0, needless = 0;
    for (let r = next; r; r = r.nextElementSibling) {
        const rb = r.getBoundingClientRect(), laid = rb.top - yOf(r), at = laid + (folding ? h : -h), moving = r.getAnimations().length > 0;
        const seen = [at, laid].some(t => t < innerHeight && t + rb.height > 0);
        if (seen && !moving) missed++; if (!seen && moving) needless++;
    }
    return { shown: !!b?.checkVisibility(), showing: Math.round((1 - cut) * 1000) / 1000, y: Math.round(y * 10) / 10, top: Math.round(top), laid: Math.round(top - y),
        gap: bb?.height ? Math.round(top - (bb.top + (1 - cut) * bb.height)) : null, marked: g.hasAttribute('data-hk-unfolding'), folding, margin: g.style.marginBottom,
        running: !!b?.getAnimations().length || !!next.getAnimations().length, missed, needless,
        ease: (b?.getAnimations()[0]?.effect.getTiming().easing ?? '').replace(/\\s/g, '') === getComputedStyle(document.documentElement).getPropertyValue('--ease').replace(/\\s/g, ''),
        ground: getComputedStyle(g.querySelector('.hk-row')).backgroundColor }; })()`);
const along = () => until(`${group}.querySelector('.hk-sub-rows')?.getAnimations().some(a => a.currentTime > 200)`);
// The time of the box's and the next row's animations, opening and closing, at Normal, Fast and Off.
const timesOf = () => p.js(`(() => { const g = ${group}, d = a => a ? Math.round(a.effect.getTiming().duration) : 'none'; return d(g.querySelector('.hk-sub-rows').getAnimations()[0]) + '/' + d(g.nextElementSibling.getAnimations()[0]); })()`);
const was = await p.js(`JSON.stringify({ scale: document.documentElement.style.getPropertyValue('--motion-scale'), level: document.documentElement.dataset.motion ?? null })`);
await park(); await eased();
const unfoldTime = [], started = [];
// Each animation the presses start counted: under Off none is started at all, not one of 0 ms that
// ends before a frame and so is never seen by getAnimations.
await p.js(`(() => { const a = Element.prototype.animate; window.hkAnimate = a; window.hkStarted = 0;
    Element.prototype.animate = function (...x) { window.hkStarted++; return a.apply(this, x); }; })()`);
for (const set of ['', `document.documentElement.style.setProperty('--motion-scale', '0.5')`, `document.documentElement.dataset.motion = 'off'`]) {
    if (set) await p.js(set);
    await p.js(`window.hkStarted = 0`);
    await press(); const opening = await timesOf(); await press(); unfoldTime.push(opening + ' ' + await timesOf());
    started.push(await p.js(`window.hkStarted`));
}
await p.js(`(() => { const was = ${was}, r = document.documentElement; if (was.scale) r.style.setProperty('--motion-scale', was.scale); else r.style.removeProperty('--motion-scale');
    if (was.level === null) delete r.dataset.motion; else r.dataset.motion = was.level;
    Element.prototype.animate = window.hkAnimate; delete window.hkAnimate; delete window.hkStarted; })()`);
await eased();
ok(unfoldTime.join(', ') === '240/240 240/240, 120/120 120/120, none/none none/none' && started[0] > 0 && started[2] === 0, `sub-rows: they unfold and fold back in 240 ms at Normal, scaled by Animations, none under Off, none started (${unfoldTime.join(', ')}; started ${started.join(', ')})`);
const unslowGroup = await slowed(group);
const shutLook = await unfoldLook();
await press(); await along();
const unfolding = await unfoldLook();
await eased();
const unfolded = await unfoldLook();
await press(); await along();
const folding = await unfoldLook();
await eased();
const folded = await unfoldLook();
ok(unfolding.running && unfolding.showing > 0 && unfolding.showing < 1 && unfolding.top > shutLook.top && unfolding.top < unfolded.top && Math.abs(unfolding.laid - unfolded.top) <= 1
    && unfolding.gap >= -4 && unfolding.gap <= 8 && unfolding.missed === 0 && unfolding.needless === 0 && unfolding.ease && !unfolded.running && unfolded.showing === 1 && unfolded.y === 0 && !unfolded.marked,
    `sub-rows: opened, the list laid out at once, the rows below slide down from where they stood, the box uncovered with them (${JSON.stringify({ shutLook, unfolding, unfolded })})`);
ok(folding.shown && folding.folding && folding.running && folding.showing > 0 && folding.showing < 1 && folding.top > shutLook.top && folding.top < unfolded.top && Math.abs(folding.laid - shutLook.top) <= 1
    && folding.gap >= -4 && folding.gap <= 8 && folding.missed === 0 && folding.needless === 0 && folding.ease,
    `sub-rows: closed, the box kept and covered as the rows below slide up (${JSON.stringify(folding)})`);
ok(!folded.shown && !folded.folding && !folded.marked && !folded.running && folded.margin === '' && folded.y === 0 && Math.abs(folded.top - shutLook.top) <= 1 && folded.ground !== surfaceLow,
    `sub-rows: folded, the box goes with its margin, nothing below moving (${JSON.stringify(folded)})`);
// Opened, closed, and pressed again while it folds.
await press(); await eased(); await press(); await along(); await press();
const again = await unfoldLook();
await eased();
const againEnd = await unfoldLook();
await press(); await eased();
ok(again.shown && !again.folding && again.margin === '' && again.running && againEnd.showing === 1 && Math.abs(againEnd.top - unfolded.top) <= 1 && !againEnd.marked,
    `sub-rows: a press while they fold ends the fold first, then they unfold (${JSON.stringify({ again, againEnd })})`);
// Opened, and pressed again while they unfold: the unfold ends first, so the box and the next row
// each run the fold alone, not the unfold's animation left beside it.
await press(); await along(); await press();
const shutUnfolding = { ...await unfoldLook(), ...JSON.parse(await p.js(`(() => { const g = ${group};
    return JSON.stringify({ box: g.querySelector('.hk-sub-rows').getAnimations().length, next: g.nextElementSibling.getAnimations().length }); })()`)) };
await eased();
const shutUnfolded = await unfoldLook();
ok(shutUnfolding.folding && shutUnfolding.box === 1 && shutUnfolding.next === 1 && !shutUnfolded.shown && !shutUnfolded.running && shutUnfolded.margin === '' && Math.abs(shutUnfolded.top - shutLook.top) <= 1,
    `sub-rows: a press while they unfold ends the unfold first, then they fold (${JSON.stringify({ shutUnfolding, shutUnfolded })})`);
// The app turning the toggle against a fold under way, no press: the fold ends, the group as drawn.
const drawnAs = async v => { await p.js(`${group}.querySelector('.hk-row-toggle').setAttribute('aria-expanded', '${v}')`); await p.drawn(); return unfoldLook(); };
await press(); await along();
const shutMidway = await drawnAs(false);
await eased(); await press(); await eased(); await press(); await along();
const openMidway = await drawnAs(true);
await eased(); await press(); await eased();
ok(!shutMidway.shown && !shutMidway.marked && !shutMidway.running && openMidway.shown && !openMidway.folding && !openMidway.running && openMidway.margin === '' && openMidway.showing === 1,
    `sub-rows: the app turning the toggle while they fold ends the fold, the group as drawn (${JSON.stringify({ shutMidway, openMidway })})`);
// Written in by the app only on change, 100 ms after the press.
await p.js(`(() => { const g = ${group}, b = g.querySelector('.hk-sub-rows'); b.remove();
    g.querySelector('.hk-row-toggle').addEventListener('change', e => { if (e.detail.value) setTimeout(() => g.append(b), 100); }, { once: true }); })()`);
await press(); await along();
const writtenIn = await unfoldLook();
await eased();
// Drawn again, open: the group written anew.
await p.js(`(() => { const g = ${group}; window.hkGroupWas = g; g.replaceWith(g.cloneNode(true)); })()`); await p.drawn();
const drawnAgain = await unfoldLook();
await p.js(`${group}.replaceWith(window.hkGroupWas); delete window.hkGroupWas`); await p.drawn();
await unslowGroup();
await press(); await eased();
ok(writtenIn.shown && writtenIn.running && writtenIn.showing > 0 && writtenIn.showing < 1 && writtenIn.gap >= -4 && writtenIn.gap <= 8, `sub-rows: written in by the app only on change, they unfold too (${JSON.stringify(writtenIn)})`);
ok(drawnAgain.shown && !drawnAgain.running && drawnAgain.showing === 1 && !drawnAgain.marked, `sub-rows: a group drawn again open shows them still (${JSON.stringify(drawnAgain)})`);
}
// A row partly scrolled off the window's top, where the browser's scroll anchoring would hold what is
// below it instead: opening, and closing, still moves that row by 0.
await p.js(`(() => { const groups = [...document.querySelectorAll('#stage .hk-row-group:has(.hk-row-toggle)')]; window.g = groups[4]; scrollTo(0, scrollY + g.getBoundingClientRect().top + 20); })()`); await settled();
const partTop = `g.querySelector('.hk-row').getBoundingClientRect().top`;
const partBefore = await p.js(partTop);
await p.js(`g.querySelector('.hk-row-toggle').click()`); await settled();
const partOpen = await p.js(partTop);
await p.js(`g.querySelector('.hk-row-toggle').click()`); await settled();
const partShut = await p.js(partTop);
ok(partBefore < 0 && Math.abs(partOpen - partBefore) < 0.5 && Math.abs(partShut - partBefore) < 0.5, `sub-rows: a row partly off the top moves by 0, opened and closed (${partBefore} → ${partOpen} → ${partShut})`);
// A row with nothing to open keeps the column: its title stands under the others'.
const noOpen = JSON.parse(await p.js(`JSON.stringify((() => { const main = g => g.querySelector('.hk-row-main').getBoundingClientRect().left, all = [...document.querySelectorAll('#stage .hk-row-group')], bare = all.filter(g => !g.querySelector('.hk-row-toggle')), full = all.filter(g => g.querySelector('.hk-row-toggle'));
    return { bare: bare.length, full: full.length, off: main(bare[0]) - main(full[0]), head: document.querySelector('#stage .hk-list-head').children.length }; })())`));
ok(noOpen.bare > 0 && noOpen.full > 0 && Math.abs(noOpen.off) < 0.5, `sub-rows: a row with nothing to open keeps the column (${JSON.stringify(noOpen)})`);
// Sorting moves a row with its box; both options together stay aligned, opened or not.
await onStage('sub-rows=on&bar=progress&picks=off&picture=cover&gap=24');
await p.click('#stage .hk-row-toggle'); await settled();
await p.click('#stage hk-sort[value="title"] button'); await settled();
const moved2 = JSON.parse(await p.js(`JSON.stringify((() => { const all = [...document.querySelectorAll('#stage [data-rows] > *')]; return { kinds: [...new Set(all.map(e => e.className))], count: all.length, titles: all.slice(0, 2).map(g => g.querySelector('.hk-row-text').textContent), open: all.filter(g => g.querySelector('[aria-expanded="true"]')).map(g => g.querySelector('.hk-sub-rows').checkVisibility()) }; })())`));
const bothAudit = await p.js(alignAudit);
ok(moved2.kinds.length === 1 && moved2.kinds[0] === 'hk-row-group' && moved2.count === 24 && moved2.titles[0] === 'A Crown of Moths' && moved2.open.length === 1 && moved2.open[0], `sub-rows: a sort moves each row with its box, the opened one still open (${JSON.stringify(moved2)})`);
ok(bothAudit.off.length === 0, `bar and sub-rows both on: ${bothAudit.compared} pairs aligned${bothAudit.off.length ? '\n' + report(bothAudit.off) : ''}`);
// Not with picking, nor in a box: greyed on the side, saying why.
await opened('#list?sub-rows=on');
const refusedSub = JSON.parse(await p.js(`JSON.stringify({ greyed: document.getElementById('opt-sub-rows').hasAttribute('disabled'), tip: document.getElementById('opt-sub-rows').dataset.tip ?? '', frame: (d => d.location.pathname.slice(1) + d.location.search)(document.querySelector('.kc-stage iframe').contentDocument) })`));
ok(refusedSub.greyed && /does not pick/.test(refusedSub.tip) && !/sub-rows=on/.test(refusedSub.frame), `sub-rows: with picking on, greyed, saying why, and off on the stage (${JSON.stringify(refusedSub)})`);
// An app's own click listener whose framework renders in a microtask: that runs between the listeners
// of a real click, and writes aria-expanded before a later listener could read it. One turn each click.
await onStage('sub-rows=on&picks=off');
await p.js(`(() => { window.t = document.querySelector('#stage .hk-row-toggle'); let open = false; t.addEventListener('click', () => { open = !open; queueMicrotask(() => t.setAttribute('aria-expanded', String(open))); }); })()`);
const framed = () => p.js(`[t.getAttribute('aria-expanded'), t.getAttribute('aria-label'), document.getElementById('said').textContent].join(' · ')`);
await p.click('#stage .hk-row-toggle'); await settled();
const framedOpen = await framed();
await p.click('#stage .hk-row-toggle'); await settled();
const framedShut = await framed();
ok(framedOpen === 'true · Hide its chapters · The toggle said change: true' && framedShut === 'false · Show its chapters · The toggle said change: false',
    `sub-rows: a framework's render between a real click's listeners, one turn each click (${framedOpen}; ${framedShut})`);
// By the keys: Enter and Space each turn it, the focus staying on it.
await onStage('sub-rows=on&picks=off');
await p.js(`window.t = document.querySelector('#stage .hk-row-toggle'); t.focus()`);
const keyed = () => p.js(`[t.getAttribute('aria-expanded'), document.activeElement === t].join(' ')`);
await p.key('Enter'); await settled();
const byEnter = await keyed();
await p.key(' '); await settled();
const bySpace = await keyed();
ok(byEnter === 'true true' && bySpace === 'false true', `sub-rows: Enter and Space turn the toggle, the focus staying on it (${byEnter}; ${bySpace})`);
// The box started hidden, and its scrollbar still finds its size once it opens. The wheel moves the
// box by whole rows, and from its end goes on to the page.
await onStage('sub-rows=on&picks=off');
await p.js(`window.g = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)'); window.area = g.querySelector('.hk-scroll-area')`);
// Unfolded: while it unfolds, the rows below and its clip are over where the wheel goes.
await p.click('#stage .hk-row-toggle'); await eased();
const scrollbar = JSON.parse(await p.js(`JSON.stringify((() => { const b = g.querySelector('.hk-sub-rows hk-scrollbar'); return { shown: b.checkVisibility() && !b.hidden, handle: b.querySelector('.hk-scroll-handle').getBoundingClientRect().height, track: b.querySelector('.hk-scroll-track').clientHeight, part: area.clientHeight / area.scrollHeight }; })())`));
ok(scrollbar.shown && scrollbar.part < 1 && Math.abs(scrollbar.handle - scrollbar.part * scrollbar.track) < 1, `sub-rows: once opened, the box's scrollbar shows, its handle in proportion (${JSON.stringify(scrollbar)})`);
const inBox = await p.js(`(() => { const r = g.querySelector('.hk-sub-rows').getBoundingClientRect(); return { x: r.left + 200, y: r.top + 150 }; })()`);
// A turn is over when the box's glide has ended; one the box leaves to the page, when the page has moved.
const wheel = async (d, moved = `!g.querySelector('.hk-sub-rows hk-scrollbar').glide`) => { await p.mouse('mouseWheel', inBox.x, inBox.y, 'none', { deltaX: 0, deltaY: d }); await p.drawn(); await until(moved); };
const atEdge = `[...area.querySelectorAll('.hk-row')].some(r => Math.abs(r.getBoundingClientRect().top - area.getBoundingClientRect().top) < 0.5)`;
await wheel(100);
const oneTurn = await p.js(`JSON.stringify({ top: area.scrollTop, edge: ${atEdge} })`);
ok(/"edge":true/.test(oneTurn) && JSON.parse(oneTurn).top === 88, `sub-rows: the wheel moves the box by whole rows (${oneTurn})`);
await wheel(1000);
const boxEnd = await p.js(`JSON.stringify({ top: area.scrollTop, end: area.scrollHeight - area.clientHeight, page: scrollY })`);
await wheel(100, `scrollY > ${JSON.parse(boxEnd).page}`);
const pageOn =await p.js(`JSON.stringify({ top: area.scrollTop, page: scrollY })`);
ok(JSON.parse(boxEnd).top === JSON.parse(boxEnd).end && JSON.parse(pageOn).top === JSON.parse(boxEnd).top && JSON.parse(pageOn).page > JSON.parse(boxEnd).page,
    `sub-rows: from the box's end the wheel goes on to the page (${boxEnd} → ${pageOn})`);
// What the outer list sets for itself stops at the box: the columns it shows and its head row's place.
// The columns shown also for an app's sub-list with no title to fit by, which writes none of its own
// (a titled one always writes its own, so it alone would pass with the box's reset gone).
await onStage('sub-rows=on&picks=off&head-top=on', 460);
await p.click('#stage .hk-row-toggle'); await settled();
const reset = JSON.parse(await p.js(`(async () => { const outer = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle) > .hk-row'), inner = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle) .hk-sub-rows .hk-row'), s = e => getComputedStyle(e);
    const tracks = () => s(inner).gridTemplateColumns.split(' ').length, titled = tracks(), list = inner.closest('.hk-list');
    const { fitColumns } = await import(new URL('../web/columns.js', location));
    list.style.setProperty('--hk-columns', '140px 88px 76px'); fitColumns(list);
    return JSON.stringify({ outer: s(outer).gridTemplateColumns.split(' ').length, inner: titled, untitled: tracks(), margins: parseFloat(s(outer).scrollMarginTop) - parseFloat(s(inner).scrollMarginTop) }); })()`));
ok(reset.outer === 4 && reset.inner === 3 && reset.untitled === 3, `sub-rows: the outer list's columns shown stop at the box (${JSON.stringify(reset)})`);
ok(reset.margins === 56, `sub-rows: the outer list's head row's place stops at the box (${JSON.stringify(reset)})`);
// The sub-rows' own list keeps the gap it writes, whatever gap the outer list has narrowed to (the
// rebuild wrote 24 and 30 there, and it stayed the outer's 12): fitted by its own title, and an app's
// sub-list with no title to fit by (the outer's gap shown never comes down to it).
await onStage('sub-rows=on&picks=off&picture=cover&gap=24', 580);
await p.click('#stage .hk-row-toggle'); await settled();
const ownGap = JSON.parse(await p.js(`(async () => { const g = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)'), inner = g.querySelector('.hk-sub-rows .hk-list');
    const { fitColumns } = await import(new URL('../web/columns.js', location)), gapOf = () => getComputedStyle(inner.querySelector('.hk-row')).columnGap;
    inner.style.setProperty('--hk-column-gap', '30px'); fitColumns(inner); const fitted = gapOf();
    inner.style.setProperty('--hk-columns', '140px 88px 76px'); fitColumns(inner); const untitled = gapOf();
    return JSON.stringify({ outer: getComputedStyle(g.querySelector('.hk-row')).columnGap, fitted, untitled }); })()`));
ok(ownGap.fitted === '30px' && ownGap.untitled === '30px' && parseFloat(ownGap.outer) < 24, `sub-rows: their list keeps its own gap while the outer one is narrowed (${JSON.stringify(ownGap)})`);
// A press on a long list is quick (H7; 500 rows, the CPU slowed 4×, a press drew a frame of 1 to 2 s,
// nearly all of it working out every row's style again): the list fitted again only when its width
// changes, not when a row opening makes it taller (its style written at the press reached every
// row); the sub-rows shown by the group's data-open, which follows its toggle, not by :has; the
// rows off the window not laid out (content-visibility).
const frames2 = 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))';
await onStage('sub-rows=on&picks=off&picture=cover&gap=24');
const refits = JSON.parse(await p.js(`(async () => { const l = document.getElementById('list'), t = document.querySelector('#stage .hk-row-toggle');
    let n = 0; const o = new MutationObserver(rs => { n += rs.length; }); o.observe(l, { attributes: true, attributeFilter: ['style'] });
    t.click(); await ${frames2}; t.click(); await ${frames2}; const pressed = n;
    document.getElementById('stage').style.marginRight = '200px'; await ${frames2}; o.disconnect(); document.getElementById('stage').style.marginRight = '';
    return JSON.stringify({ pressed, narrowed: n - pressed }); })()`));
ok(refits.pressed === 0 && refits.narrowed > 0, `sub-rows: a row opened and closed fits its list again not at all, a new width does (${JSON.stringify(refits)})`);
// The app draws a group open, or shut, by its toggle's aria-expanded alone, no press; and writes one
// anew from its markup, open.
await park(); await settled();
const openByApp = JSON.parse(await p.js(`(async () => { const g = document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)'), t = g.querySelector('.hk-row-toggle');
    // Read once the row's ground has eased.
    const look = async g => { await ${frames2}; await Promise.all(g.querySelector('.hk-row').getAnimations().map(a => a.finished));
        return [g.querySelector('.hk-sub-rows').checkVisibility(), getComputedStyle(g.querySelector('.hk-row')).backgroundColor]; };
    t.setAttribute('aria-expanded', 'true'); const opened = await look(g);
    t.setAttribute('aria-expanded', 'false'); const shut = await look(g);
    g.insertAdjacentHTML('afterend', g.outerHTML.replace('aria-expanded="false"', 'aria-expanded="true"')); const written = g.nextElementSibling;
    const fresh = await look(written); written.remove();
    return JSON.stringify({ opened, shut, fresh }); })()`));
ok(openByApp.opened[0] && openByApp.opened[1] === surfaceLow && !openByApp.shut[0] && openByApp.shut[1] !== surfaceLow && openByApp.fresh[0] && openByApp.fresh[1] === surfaceLow,
    `sub-rows: a group the app draws open or shut by aria-expanded alone, or writes anew open, shows as a press leaves it (${JSON.stringify(openByApp)})`);
// Rows off the window not laid out: kept at a row's height until drawn, so the page is as long before;
// still found by the browser's Find, measured for the title's width, reached by the keys. With no
// picture or a letter a row's 64, with a cover 67, rows alone or each a group with its sub-rows (a
// row's line is outside what is kept, a group has none); the rest on the covers' groups.
const items = `[...document.querySelectorAll('#stage :is(.hk-row-group, .hk-row):not(.hk-sub-rows *, .hk-row-group > .hk-row)')]`;
for (const subRows of ['off', 'on']) for (const picture of ['', 'letter', 'cover']) {
    await onStage(`sub-rows=${subRows}&picks=off&gap=24${picture && '&picture=' + picture}`);
    const drawn = await p.js(`(() => { const all = ${items}, parent = all[0].parentElement;
        for (let i = 0; i < 3; i++) for (const g of all) parent.append(g.cloneNode(true)); scrollTo(0, 0); return all.length; })()`); await settled();
    const skipped = JSON.parse(await p.js(`JSON.stringify((() => { const all = ${items}, first = all[0], last = all.at(-1), h = g => g.getBoundingClientRect().height, row = g => g.matches('.hk-row') ? g : g.querySelector('.hk-row');
        // Drawn: what is inside the row is (a skipped row itself is not hidden, its insides are).
        const drawnOf = g => row(g).firstElementChild.checkVisibility({ contentVisibilityAuto: true });
        return { items: all.length, firstDrawn: drawnOf(first), lastDrawn: drawnOf(last), heights: [h(row(first)), h(first), h(last)] }; })())`));
    ok(skipped.items === drawn * 4 && drawn > 12 && skipped.firstDrawn && !skipped.lastDrawn && skipped.heights[0] === (picture === 'cover' ? 67 : 64) && skipped.heights.every(x => x === skipped.heights[0]),
        `sub-rows: rows off the window not laid out, each kept at a row's height (${subRows === 'on' ? 'groups' : 'rows'}${picture ? ', ' + picture : ''}) (${JSON.stringify(skipped)})`);
}
// The longest title written into the last row, off the window, and then into the first instead: the
// title's column fitted the same both ways.
const titleFit = JSON.parse(await p.js(`(async () => { const all = [...document.querySelectorAll('#stage .hk-row-group')], l = document.getElementById('list'), title = g => g.querySelector('.hk-row-text > :first-child');
    const columns = () => l.style.getPropertyValue('--hk-columns-shown'), before = columns(), was = [title(all[0]).textContent, title(all.at(-1)).textContent], long = 'The Longest Title of Them All by Far';
    title(all.at(-1)).textContent = long; await ${frames2}; const far = columns(), farDrawn = all.at(-1).querySelector('.hk-row').checkVisibility({ contentVisibilityAuto: true });
    title(all.at(-1)).textContent = was[1]; title(all[0]).textContent = long; await ${frames2}; const near = columns();
    title(all[0]).textContent = was[0]; await ${frames2};
    return JSON.stringify({ before, far, near, farDrawn }); })()`));
ok(titleFit.far === titleFit.near && titleFit.far !== titleFit.before && !titleFit.farDrawn, `sub-rows: a title in a row off the window measured as one drawn (${JSON.stringify(titleFit)})`);
const found = await p.js(`(() => { const last = [...document.querySelectorAll('#stage .hk-row-group')].at(-1), title = last.querySelector('.hk-row-text > :first-child'), was = title.textContent;
    title.textContent = 'Words Found Far Down'; getSelection().removeAllRanges(); const hit = window.find('Words Found Far Down'), sel = getSelection();
    const at = sel.rangeCount && last.contains(sel.anchorNode); getSelection().removeAllRanges(); title.textContent = was; scrollTo(0, 0); return hit + ' ' + at; })()`);
await settled();
ok(found === 'true true', `sub-rows: a row off the window found by the browser's Find (${found})`);
// From the row before the last, both far below the window, Tab goes on to the last, now on the window.
await p.js(`(() => { const all = [...document.querySelectorAll('#stage .hk-row-group')], prev = all.at(-2);
    window.lastGroup = all.at(-1); window.lastWas = lastGroup.querySelector('.hk-row').checkVisibility({ contentVisibilityAuto: true });
    [...prev.querySelectorAll('button, a[href], [tabindex]')].filter(e => e.tabIndex >= 0 && e.checkVisibility()).at(-1).focus({ preventScroll: true }); })()`);
await p.key('Tab'); await settled();
const tabbed = JSON.parse(await p.js(`JSON.stringify((() => { const r = document.activeElement.getBoundingClientRect();
    return { was: lastWas, in: lastGroup.contains(document.activeElement), onWindow: r.top >= 0 && r.bottom <= innerHeight, drawn: lastGroup.querySelector('.hk-row').checkVisibility({ contentVisibilityAuto: true }) }; })())`));
ok(!tabbed.was && tabbed.in && tabbed.onWindow && tabbed.drawn, `sub-rows: Tab reaches a row off the window, brought onto it (${JSON.stringify(tabbed)})`);
// Opening a row with rows not laid out above it, its top held where it was (scroll anchoring): from
// the page's end, rows above it skipped.
await p.js(`(() => { scrollTo(0, document.documentElement.scrollHeight); window.g = [...document.querySelectorAll('#stage .hk-row-group:has(.hk-row-toggle)')].at(-3); scrollBy(0, g.getBoundingClientRect().top - 300); })()`); await settled();
const held = JSON.parse(await p.js(`(async () => { const top = () => g.querySelector('.hk-row').getBoundingClientRect().top, above = [...document.querySelectorAll('#stage .hk-row-group')][3];
    const before = top(), skippedAbove = !above.querySelector('.hk-row').checkVisibility({ contentVisibilityAuto: true });
    g.querySelector('.hk-row-toggle').click(); await ${frames2}; const opened = top(); g.querySelector('.hk-row-toggle').click(); await ${frames2};
    return JSON.stringify({ skippedAbove, before, opened, shut: top() }); })()`));
ok(held.skippedAbove && Math.abs(held.opened - held.before) < 0.5 && Math.abs(held.shut - held.before) < 0.5, `sub-rows: a row opened under rows not laid out keeps its top (${JSON.stringify(held)})`);
// A figure in a row may be faint (Manhwara's *when* cell): .hk-faint over the figures' muted.
const faintFigure = await p.js(`(() => { const s = document.createElement('span'), probe = document.createElement('span'); s.className = 'hk-figures hk-faint'; s.textContent = '3 h ago';
    probe.style.color = 'var(--text-faint)'; document.querySelector('#stage .hk-row').lastElementChild.append(s); document.body.append(probe);
    const d = { color: getComputedStyle(s).color, faint: getComputedStyle(probe).color, nums: getComputedStyle(s).fontVariantNumeric }; s.remove(); probe.remove(); return JSON.stringify(d); })()`);
ok(JSON.parse(faintFigure).color === JSON.parse(faintFigure).faint && JSON.parse(faintFigure).nums === 'tabular-nums', `a row's figures may be faint, still of one width (${faintFigure})`);
// ... or in full ink (Manhwara's live chapter among the waiting): .hk-ink over the figures' muted and
// over .hk-secondary's, the secondary size kept.
const inkFigure = JSON.parse(await p.js(`(() => { const s = document.createElement('span'), probe = document.createElement('span'); s.className = 'hk-secondary hk-figures hk-ink'; s.textContent = 'Page 17 of 31';
    probe.style.cssText = 'color: var(--text); font-size: var(--type-secondary)'; document.querySelector('#stage .hk-row').lastElementChild.append(s); document.body.append(probe);
    const a = getComputedStyle(s), b = getComputedStyle(probe), d = { color: a.color, ink: b.color, size: a.fontSize, secondary: b.fontSize }; s.remove(); probe.remove(); return JSON.stringify(d); })()`));
ok(inkFigure.color === inkFigure.ink && inkFigure.size === inkFigure.secondary, `a row's figures may be in full ink, in the secondary size (${JSON.stringify(inkFigure)})`);
// While loading: a row with its box fades as a row does.
await onStage('sub-rows=on&picks=off&loading=faint');
await p.js(`document.getElementById('load').click()`); await p.drawn();
const fading = await p.js(`getComputedStyle(document.querySelector('#stage .hk-row-group')).opacity`);
ok(fading === '0.5', `sub-rows: a row with its box fades while loading (${fading})`);
// Manhwara's queue: no head row and no search, sort or picking; and the search field in the head row.
for (const [what, query, shape] of [
    ['the real queue', 'head=none&search=none&sort=none&bar=progress&gap=24', `!document.querySelector('#stage .hk-list-head, #stage .hk-search, #stage hk-sort, #stage .hk-sort-menu, #stage .hk-check')`],
    ['the search field in the head row', 'search=head&bar=progress', `(() => { const f = document.querySelector('#stage .hk-list-head .hk-search.small > input');
        return !!f && f.getBoundingClientRect().height === 32 && document.querySelector('#stage .hk-list-head').getBoundingClientRect().height === 48; })()`]]) {
    await onStage(`sub-rows=on&picks=off&picture=cover&${query}`);
    const right = await p.js(shape), shut = await p.js(alignAudit);
    await p.click('#stage .hk-row-toggle'); await settled();
    const open = await p.js(alignAudit);
    ok(right && shut.off.length === 0 && open.off.length === 0, `sub-rows, ${what}: as asked, ${shut.compared} pairs aligned closed, ${open.compared} opened${shut.off.length ? '\n' + report(shut.off) : ''}${open.off.length ? '\n' + report(open.off) : ''}`);
    // The audit reads middles, not columns: the rows' columns, and the head row's name over its own.
    const columns = JSON.parse(await p.js(`JSON.stringify((() => { const lefts = s => [...new Set([...document.querySelectorAll('#stage .hk-row-group > .hk-row ' + s)].map(e => Math.round(e.getBoundingClientRect().left)))], head = document.querySelector('#stage .hk-list-head');
        return { titles: lefts('.hk-row-main'), bars: lefts('.hk-row-bar'), head: head ? Math.round(head.querySelector('.hk-head-cell').getBoundingClientRect().left) : null }; })())`));
    ok(columns.titles.length === 1 && columns.bars.length === 1 && (columns.head === null || columns.head === columns.titles[0]), `sub-rows, ${what}: every row's title and bar in their columns, the head row's name over the titles (${JSON.stringify(columns)})`);
}
// A group's heading without picking: no tick box's column to hold its title, its note shown; it
// starts at the list's edge, on the line of the rows' own (Manhwara's queue: the review's point 4),
// 18 px in 600 (the kit's section heading), the facts muted.
await onStage('groups=on&picks=off');
const groupHead = JSON.parse(await p.js(`JSON.stringify((() => { const h = document.querySelector('#stage .hk-group-head'), t = h.querySelector('.hk-group-title'), n = t.querySelector('.hk-note'), row = h.closest('.hk-group').querySelector('.hk-row'); const nr = n.getBoundingClientRect();
    const hs = getComputedStyle(t.querySelector('.hk-heading')), probe = document.createElement('span'); probe.style.color = 'var(--text-muted)'; document.body.append(probe); const muted = getComputedStyle(probe).color; probe.remove();
    return { cell: t.getBoundingClientRect().width, note: nr.width, wants: n.scrollWidth, text: n.textContent, off: t.getBoundingClientRect().left - row.getBoundingClientRect().left,
        heading: hs.fontSize + '/' + hs.fontWeight, muted: getComputedStyle(n).color === muted }; })())`));
ok(groupHead.cell > 100 && groupHead.note > 0 && Math.ceil(groupHead.note) >= groupHead.wants && /series/.test(groupHead.text) && Math.abs(groupHead.off) < 0.5 && groupHead.heading === '18px/600' && groupHead.muted,
    `group heading without picking: its title and note have their room, at the list's edge, 18 px in 600, the facts muted (${JSON.stringify(groupHead)})`);
const groupAudit = await p.js(alignAudit);
ok(groupAudit.off.length === 0, `group heading without picking: ${groupAudit.compared} pairs aligned${groupAudit.off.length ? '\n' + report(groupAudit.off) : ''}`);
// With picking, each heading's pick-all on the heading's letters (the box beside a heading).
await onStage('groups=on');
const pickedGroupAudit = await p.js(alignAudit);
ok(pickedGroupAudit.off.length === 0, `groups with picking: ${pickedGroupAudit.compared} pairs aligned${pickedGroupAudit.off.length ? '\n' + report(pickedGroupAudit.off) : ''}`);

// 3. From Manhwara's search page (round 3's batch 3). A row with a cover is as tall as what it
// holds, the cover 50 and 8 above and below: 66, past its 64.
await onStage('picture=cover&picks=off');
const coverRow = await p.js(`(() => { const r = document.querySelector('#stage [data-rows] > .hk-row'); return r.getBoundingClientRect().height - parseFloat(getComputedStyle(r).borderTopWidth); })()`);
ok(coverRow === 66, `a row with a cover: as tall as what it holds, 66 past its 64 (${coverRow})`);
// Cards with facets and the sort group on the tools' line.
const searchPage = 'kind=cards&filters=facets&sort=menu-tools&picks=off';
await onStage(searchPage);
const searchAudit = await p.js(alignAudit);
ok(searchAudit.off.length === 0, `cards with facets and the sort group: ${searchAudit.compared} pairs aligned${searchAudit.off.length ? '\n' + report(searchAudit.off) : ''}`);
// A filter set by the app: its chip names the value.
await p.js(`(() => { const m = document.getElementById('f-type'); m.values = ['manga']; m.dispatchEvent(new CustomEvent('change', { detail: { value: m.values } })); })()`); await settled();
const bySet = JSON.parse(await p.js(`JSON.stringify({ chip: document.querySelector('#stage hk-filter[menu="f-type"]').textContent, set: document.querySelector('#stage hk-filter[menu="f-type"]').hasAttribute('set'),
    shown: [...document.querySelectorAll('#stage .hk-card-list > .hk-card')].filter(r => !r.hidden).length })`));
ok(bySet.set && bySet.chip === 'Manga' && bySet.shown > 0 && bySet.shown < 24, `facets: a filter the app sets shows on its chip, the cards filtered (${JSON.stringify(bySet)})`);
// The chips' line: every ⌄ 14, the sort's too; the lone chip's words at the chips' inset,
// as a filter chip's; a set chip's × centred where an unset one's ⌄ is, so nothing moves sideways.
const chipLine = JSON.parse(await p.js(`JSON.stringify((() => { const r = e => e.getBoundingClientRect(), tools = document.querySelector('#stage .hk-list-tools');
    const unset = tools.querySelector('hk-filter:not([set])'), set = tools.querySelector('hk-filter[set]'), lone = tools.querySelector('hk-chips.hk-filter-width > button');
    const sign = unset.querySelector('.hk-chip > .hk-icon'), x = set.querySelector('.hk-filter-clear'), sortSign = tools.querySelector('.hk-sort-group > .hk-sort-menu:not(.hk-sort-room) > .hk-icon:last-child');
    const textLeft = el => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect().left; };
    return { signs: [r(sign).width, r(sortSign).width], words: [textLeft(unset.querySelector('.hk-chip-text')) - r(unset).left, textLeft(lone) - r(lone).left],
        cross: (r(set).right - (r(x).left + r(x).right) / 2) - (r(unset).right - (r(sign).left + r(sign).right) / 2) }; })())`));
ok(chipLine.signs.every(w => Math.abs(w - 14) < 0.5), `chips: the ⌄ 14 on a filter chip and on the sort (${chipLine.signs})`);
ok(Math.abs(chipLine.words[0] - 13) < 0.5 && Math.abs(chipLine.words[1] - chipLine.words[0]) < 0.5, `chips: the lone chip's words at the chips' inset, 12 inside the border (${chipLine.words})`);
ok(Math.abs(chipLine.cross) < 0.5, `chips: a set chip's × centred where the ⌄ was (${chipLine.cross} off)`);
// A link among grey words (a card's grey line given a name, as a search result's): in the accent as
// everywhere, no underline at rest, underlined under the pointer.
await p.js(`(() => { document.querySelector('#stage .hk-card:not([hidden]) .hk-row-text > .hk-secondary').insertAdjacentHTML('beforeend', ' · By <a class="hk-link" href="#">Blue Lantern</a>'); })()`);
const resultLink = `JSON.stringify((() => { const a = document.querySelector('#stage .hk-card .hk-secondary > a.hk-link'), s = getComputedStyle(a), probe = document.createElement('span'); probe.style.color = 'var(--accent)'; document.body.append(probe);
    const accent = getComputedStyle(probe).color; probe.remove();
    return { line: s.textDecorationLine, accent: s.color === accent, box: (b => [b.left + b.width / 2, b.top + b.height / 2])(a.getBoundingClientRect()) }; })())`;
await p.mouse('mouseMoved', 5, 5); await eased();
const atRest = JSON.parse(await p.js(resultLink));
await p.mouse('mouseMoved', atRest.box[0], atRest.box[1]); await eased();
const pointed = JSON.parse(await p.js(resultLink));
await p.mouse('mouseMoved', 5, 5); await settled();
ok(atRest.line === 'none' && atRest.accent && pointed.line === 'underline' && pointed.accent,
    `link among grey words: in the accent, underlined under the pointer alone (${JSON.stringify({ atRest, pointed })})`);

// The typed words marked: every place a word stands, any case; the title keeps its width, the
// marks in the accent on no ground.
const marks = await p.js(`(async () => (await import('/web/controls.js')).markWords('The Other <Theme>', 'the r'))()`);
ok(marks === '<mark>The</mark> O<mark>ther</mark> &lt;<mark>The</mark>me&gt;',
    `marked: every place a typed word stands, in any case, the rest escaped (${marks})`);
await onStage('kind=cards&marked=on&picks=off');
const titleOf = `[...document.querySelectorAll('#stage .hk-card-list .hk-row-text > :first-child')].find(e => e.textContent === 'Under the Ninth Moon')`;
const plainWidth = await p.js(`${titleOf}.getBoundingClientRect().width`);
await p.js(`(() => { const i = document.querySelector('#stage .hk-list-tools .hk-search input'); i.value = 'THE'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await settled();
const marked = JSON.parse(await p.js(`JSON.stringify((() => { const t = ${titleOf}, m = t.querySelector('mark'), probe = document.createElement('span'); probe.style.color = 'var(--accent)'; document.body.append(probe);
    const accent = getComputedStyle(probe).color; probe.remove();
    return { html: t.innerHTML, width: t.getBoundingClientRect().width, accent: getComputedStyle(m).color === accent, ground: getComputedStyle(m).backgroundColor, weight: getComputedStyle(m).fontWeight + ' of ' + getComputedStyle(t).fontWeight }; })())`));
ok(Math.abs(marked.width - plainWidth) < 0.5 && marked.accent && marked.ground === 'rgba(0, 0, 0, 0)' && /^(\d+) of \1$/.test(marked.weight) && marked.html === 'Under <mark>the</mark> Ninth Moon',
    `marked: the title keeps its width (${plainWidth} → ${marked.width}), the marks in the accent on no ground, in the title's weight (${JSON.stringify(marked)})`);

// The sort group: at the end of its line at 1400, on the second line and at its end at 1100, its
// signs where they always are (nothing mirrored, INTERFACE.md): the order's arrow, the sort's name,
// ⌄. Its room the longest name's (.hk-sort-room, a copy unseen and out of reach), the button as wide
// as its words against the group's end, so the line wraps on the room and only the button's inner
// edge moves as the name changes. Title, picked first, is shorter than the widest name.
const sortButtonSel = '#stage .hk-sort-group > .hk-sort-menu:not(.hk-sort-room)';
const groupAt = `JSON.stringify((() => { const tools = document.querySelector('#stage .hk-list-tools'), g = tools.querySelector('.hk-sort-group'), r = e => e.getBoundingClientRect(), first = tools.firstElementChild;
    const menu = g.querySelector('.hk-sort-menu:not(.hk-sort-room)'), room = g.querySelector('.hk-sort-room'), value = menu.querySelector('[data-menu-value]');
    const parts = [menu.querySelector('.hk-sort-sign'), value, menu.querySelector(':scope > svg')].map(e => Math.round(r(e).left));
    return { end: r(tools).right - r(g).right, start: r(g).left - r(tools).left, line: Math.round((r(g).top + r(g).bottom) / 2 - (r(first).top + r(first).bottom) / 2),
        inOrder: parts[0] < parts[1] && parts[1] < parts[2], buttonEnd: r(g).right - r(menu).right, buttonStart: r(menu).left - r(g).left,
        group: r(g).width, room: room ? r(room).width : 0, button: r(menu).width, under: room ? Math.round(r(room).top - r(menu).top) : null,
        unseen: room ? [getComputedStyle(room).visibility, room.getAttribute('aria-hidden'), room.inert, room.hasAttribute('data-menu')].join() : '' }; })())`;
const sortTo = v => p.js(`(() => { document.getElementById('list-sort').value = '${v}'; })()`);
const groupAtWidth = async width => { await onStage(searchPage, width); await sortTo('title'); await settled(); return JSON.parse(await p.js(groupAt)); };
const at1400 = await groupAtWidth(1400), at1100 = await groupAtWidth(1100);
const atEnd = a => a.end < 0.5 && a.inOrder && Math.abs(a.buttonEnd) < 0.5;
ok(atEnd(at1400) && Math.abs(at1400.line) < 0.5 && atEnd(at1100) && at1100.line > 30,
    `sort group: at the end of its line at 1400 and on the second line at 1100, the button against its end; the arrow, the name, ⌄, nothing mirrored (${JSON.stringify({ at1400, at1100 })})`);
ok(at1400.unseen === 'hidden,true,true,false' && Math.abs(at1400.group - at1400.room) < 0.5 && at1400.button < at1400.room - 1 && at1400.under === 0,
    `sort group: its room a copy of the button at the longest name, under it on its line, unseen, out of reach, opening nothing; Title's button narrower than it (${JSON.stringify(at1400)})`);
// Stillness: every sort chosen, the group keeps its width and the button its end; the menu opens
// from the group's end, so it stays put as the name changes. The list is 1400 in a window 600
// wider (an app's panel beside it): in a list as wide as the window, a menu opening from the
// button's start would have no room to the right and end on the group's end all the same.
const menuEnd = async () => { await p.click(sortButtonSel); await eased(); const x = await p.js(`(() => { const m = document.getElementById('list-sort').getBoundingClientRect(), g = document.querySelector('#stage .hk-sort-group').getBoundingClientRect(); return [Math.round(m.right - g.right), document.getElementById('list-sort').matches(':popover-open')]; })()`); await p.click(sortButtonSel); await settled(); return x; };
await onStage(searchPage, 1400);
await resize(2000); await p.js(`(() => { document.getElementById('stage').style.marginRight = '600px'; })()`); await settled();
const still = [];
for (const v of ['title', 'chapter', 'status', 'updated']) { await sortTo(v); await settled(); const a = JSON.parse(await p.js(groupAt)); still.push([v, Math.round(a.group * 10) / 10, Math.round(a.buttonEnd * 10) / 10, ...(await menuEnd())]); }
ok(new Set(still.map(s => s[1])).size === 1 && still.every(s => Math.abs(s[2]) < 0.5 && s[3] === 0 && s[4]),
    `sort group: whichever sort is chosen, one width, the button at its end, the menu's end on the group's end (${JSON.stringify(still)})`);
// Where an app stands the group first on its line, before the search field: against the line's
// start, the button against the group's start, its menu opening from there. The window's 600 to
// spare now on the list's left, so a menu opening from the group's end would have room there.
await p.js(`(() => { const s = document.getElementById('stage'); s.style.marginRight = '0'; s.style.marginLeft = '600px'; })()`); await settled();
await p.js(`(() => { const g = document.querySelector('#stage .hk-sort-group'); g.classList.add('hk-start'); g.parentElement.prepend(g); document.getElementById('list-sort').value = 'title'; })()`); await settled();
const started = JSON.parse(await p.js(groupAt.replace('first = tools.firstElementChild', 'first = tools.querySelector(".hk-search")')));
await p.click(sortButtonSel); await eased();
const startMenu = await p.js(`Math.round(document.getElementById('list-sort').getBoundingClientRect().left - document.querySelector('#stage .hk-sort-group').getBoundingClientRect().left)`);
await p.click(sortButtonSel); await settled();
ok(started.start < 0.5 && started.inOrder && Math.abs(started.buttonStart) < 0.5 && Math.abs(started.line) < 0.5 && startMenu === 0,
    `sort group: .hk-start stands it at the line's start, the button against its start, its menu opening from there, nothing mirrored (${JSON.stringify({ started, startMenu })})`);
// Beside chips, the menu's button its own look, unoutlined, at their height, its room too; with no
// chips on its line, the same.
const outline = sel => `JSON.stringify((() => { const b = document.querySelector('${sortButtonSel}'), room = document.querySelector('#stage .hk-sort-room'), chip = document.querySelector('${sel}'), s = getComputedStyle(b), c = chip && getComputedStyle(chip);
    return { border: s.borderTopWidth, radius: c ? s.borderRadius === c.borderRadius : null, line: c ? s.borderTopColor === c.borderTopColor : null, height: b.getBoundingClientRect().height, chip: chip?.getBoundingClientRect().height,
        room: room ? getComputedStyle(room).borderTopWidth + ' ' + room.getBoundingClientRect().height : '' }; })())`;
await onStage(searchPage);
const outlined = JSON.parse(await p.js(outline('#stage hk-filter .hk-chip')));
await onStage('sort=menu-tools');
const alone = JSON.parse(await p.js(outline('#stage hk-chips .hk-chip')));
ok(outlined.border === '0px' && outlined.height === outlined.chip && outlined.room === `0px ${outlined.height}` && alone.border === '0px',
    `sort group: the menu's button its own look beside chips, unoutlined, at their height, its room alike; the same with none (${JSON.stringify({ outlined, alone })})`);
// Outlined, the project's pick (.hk-outlined on the group): beside chips, bordered as they are and
// at their height, its room alike, so the line wraps on its true width.
await onStage(`${searchPage}&sort-outlined=on`);
const picked = JSON.parse(await p.js(outline('#stage hk-filter .hk-chip')));
ok(picked.border === '1px' && picked.radius && picked.line && picked.height === picked.chip && picked.room === `1px ${picked.height}`,
    `sort group: .hk-outlined, the menu's button outlined as a chip beside chips, at their height, its room alike (${JSON.stringify(picked)})`);

// The orders in the menu: a sort with one order shows it, greyed, saying so; picked again, the sort
// stays in it. The menu says sort only for a pick that changes something.
await onStage(searchPage);
await p.js(`window.sorts = []; document.addEventListener('sort', e => sorts.push(e.detail))`);
const orderState = `JSON.stringify((() => { const menu = document.getElementById('list-sort'), rows = [...document.querySelectorAll('#stage .hk-card-list > .hk-card')].filter(r => !r.hidden);
    return { orders: [...menu.querySelectorAll('.hk-sort-orders > button')].map(b => [b.textContent, b.getAttribute('aria-checked'), b.getAttribute('aria-disabled'), b.dataset.tip ?? '']),
        first: rows[0].querySelector('.hk-row-text > :first-child').textContent, order: menu.order, value: menu.value, sorts }; })())`;
const pickStatus = async () => { await p.click(sortButtonSel); await eased(); await p.click('#list-sort button[data-value="status"]'); await settled(); };
await pickStatus();
const one = JSON.parse(await p.js(orderState));
await pickStatus();
const again = JSON.parse(await p.js(orderState));
ok(one.value === 'status' && one.orders.length === 1 && one.orders[0][0] === 'Status' && one.orders[0][2] === 'true' && one.orders[0][3] === 'Status has one order'
    && again.order === one.order && again.first === one.first && again.sorts.length === 1,
    `sort menu: a sort with one order shows it greyed, saying so; picked again it stays, saying nothing (${JSON.stringify({ one, again })})`);
// The direction button alone: the rows by when they updated, turned round by a press.
await onStage('sort=direction');
await p.js(`window.sorts = []; document.addEventListener('sort', e => sorts.push(e.detail))`);
const aloneOrder = `JSON.stringify({ label: document.querySelector('#stage hk-sort-direction button').getAttribute('aria-label'), first: document.querySelector('#stage [data-rows] > [data-pick]:not([hidden]) .hk-row-text').textContent, sorts })`;
const aloneBefore = JSON.parse(await p.js(aloneOrder));
await p.click('#stage hk-sort-direction button'); await settled();
const aloneAfter = JSON.parse(await p.js(aloneOrder));
ok(aloneBefore.label === 'Newest first: press for oldest first' && aloneAfter.label === 'Oldest first: press for newest first' && aloneBefore.first !== aloneAfter.first
    && JSON.stringify(aloneAfter.sorts) === '[{"order":"ascending"}]', `direction button alone: a press turns the rows round, sort said with the order (${JSON.stringify({ aloneBefore, aloneAfter })})`);

// Facets: Clear filters greyed while nothing is set, saying so; a facet set, it acts and clears all;
// a count of 0 greyed with the app's reason.
await onStage(searchPage);
const clearState = `JSON.stringify((() => { const c = document.querySelector('#stage .hk-list-tools [data-clear-filters]'), novel = document.querySelector('#f-type [data-value="novel"]');
    return { greyed: c.getAttribute('aria-disabled'), tip: c.dataset.tip ?? '', type: document.getElementById('f-type').values, novel: [novel.getAttribute('aria-disabled'), novel.dataset.tip, novel.querySelector('.hk-count').textContent] }; })())`;
const nothingSet = JSON.parse(await p.js(clearState));
await p.click('#stage hk-filter[menu="f-type"] .hk-chip'); await eased();
await p.click('#f-type [data-value="manhwa"]'); await settled();
const typeSet = JSON.parse(await p.js(clearState));
await p.click('#stage .hk-list-tools [data-clear-filters]'); await settled();
const cleared = JSON.parse(await p.js(clearState));
ok(nothingSet.greyed === 'true' && nothingSet.tip === 'No filter is on' && typeSet.greyed === 'false' && typeSet.type.join() === 'manhwa' && cleared.greyed === 'true' && !cleared.type.length,
    `facets: Clear filters greyed while nothing is set, saying so; a facet set, it clears it (${JSON.stringify({ nothingSet, typeSet, cleared })})`);
ok(nothingSet.novel[0] === 'true' && nothingSet.novel[1] && nothingSet.novel[2] === '0', `facets: a count of 0 greyed, saying why (${JSON.stringify(nothingSet.novel)})`);

// 4. The search's second pass (the owner's word, 2026-11-08): the field first, filling the line the
// filters leave, as high as they are; More last, its icon alone, opening a panel of the rarer filters; Clear filters and
// the sort on a second line 8 below; the view switch at the end of the heading's line; banners and
// covers, the rows faint while the typed words run.
const second = 'kind=cards&views=on&search=fill&filters=facets&more=on&sort=menu-tools&picks=off&head=none&count=on&loading=faint';
const linesOf = `JSON.stringify((() => { const r = e => e.getBoundingClientRect(), [one, two] = [...document.querySelectorAll('#stage .hk-list-tools')], field = one.querySelector('.hk-search.hk-fill');
    const chips = [...one.querySelectorAll(':scope > hk-filter:not([panel])')], more = one.querySelector('hk-filter[menu="f-more"]'), middle = e => (r(e).top + r(e).bottom) / 2;
    const title = document.querySelector('#stage .hk-list-title'), views = document.querySelector('#stage .hk-segmented.hk-icons'), sortMenu = two?.querySelector('.hk-sort-group > .hk-sort-menu:not(.hk-sort-room)');
    return { first: one.firstElementChild === field, last: one.lastElementChild === more, fieldToChip: r(chips[0]).left - r(field).right, moreEnd: r(one).right - r(more).right, field: r(field).width,
        fieldHigh: r(field.querySelector('input')).height, more: [r(more).width, r(more).height],
        widths: chips.map(c => r(c).width), oneLine: new Set([field, ...chips, more].map(e => Math.round(middle(e)))).size, apart: r(two).top - r(one).bottom,
        clearStart: r(two.querySelector('[data-clear-filters]')).left - r(two).left, clearHigh: r(two.querySelector('[data-clear-filters]')).height, sortEnd: r(two).right - r(two.querySelector('.hk-sort-group')).right,
        sortLook: [getComputedStyle(sortMenu).borderTopWidth, r(sortMenu).height === r(chips[0]).height],
        switchEnd: r(title).right - r(views).right, switchMiddle: Math.abs(middle(views) - middle(title)), views: [...views.querySelectorAll('button')].map(b => b.dataset.value).join() }; })())`;
const lines = {};
for (const w of [1400, 1100, 752]) { await onStage(second, w); lines[w] = JSON.parse(await p.js(linesOf)); }
const linesGood = l => l.first && l.last && Math.abs(l.fieldToChip - 8) < 0.5 && Math.abs(l.moreEnd) < 0.5 && l.widths.every(x => Math.abs(x - 148) < 0.5)
    && l.oneLine === 1 && l.field >= 200 && l.fieldHigh === 32 && l.more.join() === '32,32';
ok([1400, 1100, 752].every(w => linesGood(lines[w])) && Math.abs(lines[1400].field - lines[1100].field - 300) < 0.5,
    `second pass: the field first, 32 high, filling what the filters leave (8 before them), Genres, Type and Status one width, More its icon 32 square at the line's end, one line at 1400, 1100 and 752 (${JSON.stringify(lines)})`);
ok([1400, 1100].every(w => Math.abs(lines[w].apart - 8) < 0.5 && Math.abs(lines[w].clearStart) < 0.5 && Math.abs(lines[w].sortEnd) < 0.5 && lines[w].clearHigh === 32 && lines[w].sortLook.join() === '0px,true'),
    `second pass: Clear filters and the sort a line of their own 8 below, at its start and its end, Clear filters small (32), the sort unoutlined at the chips' height (${JSON.stringify(lines)})`);
ok([1400, 1100].every(w => Math.abs(lines[w].switchEnd) < 0.5 && lines[w].switchMiddle < 1 && lines[w].views === 'cards,covers'),
    `second pass: the view switch at the end of the heading's line, on its middle, banners and covers (${JSON.stringify(lines)})`);
// Banners with nothing to pick: the picture at the card's start, the title its room.
const banner = JSON.parse(await p.js(`JSON.stringify((() => { const c = document.querySelector('#stage .hk-card'), pic = c.querySelector('.hk-picture').getBoundingClientRect(), t = c.querySelector('.hk-row-text > :first-child').getBoundingClientRect();
    return { inset: pic.left - c.getBoundingClientRect().left, title: t.width }; })())`));
ok(Math.abs(banner.inset - 17) < 0.5 && banner.title > 100, `second pass: a banner with no tick box, its picture at the card's inset and its title whole (${JSON.stringify(banner)})`);

// More: its panel opens with its end on More's, its chips at their width two to a line; a filter's
// menu opens over the panel, a press in the panel closes the menu alone; the badge counts what is
// set there, by a press or by the app, and its coming moves nothing in More.
const moreChip = '#stage hk-filter[menu="f-more"] .hk-chip';
const moreState = `JSON.stringify((() => { const r = e => e.getBoundingClientRect(), m = document.querySelector('${moreChip}'), b = m.querySelector('.hk-badge'), panel = document.getElementById('f-more');
    const chips = [...panel.querySelectorAll(':scope > hk-filter, :scope > hk-chips > button')].map(e => [Math.round(r(e).left - r(panel).left), Math.round(r(e).top - r(panel).top), Math.round(r(e).width)]);
    return { open: panel.matches(':popover-open'), creator: document.getElementById('f-creator').matches(':popover-open'), end: Math.round(r(panel).right - r(m).right), chips,
        badge: b.hidden ? '' : b.textContent, tip: m.dataset.tip ?? '', name: m.getAttribute('aria-label'), set: m.parentElement.hasAttribute('set'),
        corner: b.hidden ? null : [Math.round(r(b).top - r(m).top), Math.round(r(b).right - r(m).right)],
        icon: [Math.round(r(m.querySelector('svg')).left - r(m).left), Math.round(r(m.querySelector('svg')).top - r(m).top)], box: [r(m).width, r(m).height] }; })())`;
// The list 1400 in a window 600 wider, so a panel opening from More's start would have room to.
await onStage(second, 1400);
await resize(2000); await p.js(`(() => { document.getElementById('stage').style.marginRight = '600px'; })()`); await settled();
await p.click(moreChip); await eased();
const panelOpen = JSON.parse(await p.js(moreState));
ok(panelOpen.open && panelOpen.end === 0 && panelOpen.chips.length === 2 && panelOpen.chips.every(c => c[2] === 148) && panelOpen.chips[0][1] === panelOpen.chips[1][1] && panelOpen.chips[1][0] - panelOpen.chips[0][0] === 156,
    `More: its panel ends on its end, the rarer filters' chips at 148, two to a line 8 apart (${JSON.stringify(panelOpen)})`);
await p.click('#f-more hk-filter[menu="f-creator"] .hk-chip'); await eased();
const overPanel = JSON.parse(await p.js(moreState));
await p.clickAt(...JSON.parse(await p.js(`JSON.stringify((b => [b.left + 6, b.bottom - 6])(document.getElementById('f-more').getBoundingClientRect()))`))); await settled();
const pressedInPanel = JSON.parse(await p.js(moreState));
ok(overPanel.open && overPanel.creator && pressedInPanel.open && !pressedInPanel.creator,
    `More: a filter's menu opens over the panel, and a press in the panel closes the menu alone (${JSON.stringify({ overPanel, pressedInPanel })})`);
await p.click('#f-more hk-chips > button'); await settled();
const pressed = JSON.parse(await p.js(moreState));
await p.js(`(() => { const c = document.getElementById('f-creator'); c.values = ['Blue Lantern']; c.dispatchEvent(new CustomEvent('change', { detail: { value: c.values } })); })()`); await settled();
const byApp = JSON.parse(await p.js(moreState));
ok(panelOpen.badge === '' && panelOpen.tip === 'More filters' && panelOpen.name === 'More filters' && pressed.badge === '1' && pressed.tip === 'New chapters'
    && byApp.badge === '2' && byApp.tip === 'Creator: Blue Lantern · New chapters' && byApp.name === 'More filters, 2 set' && !byApp.set,
    `More: named and tipped "More filters"; a badge counting the filters set in its panel, pressed or set by the app, their values its tooltip, More itself never set (${JSON.stringify({ panelOpen, pressed, byApp })})`);
ok(byApp.icon.join() === panelOpen.icon.join() && byApp.box.join() === panelOpen.box.join() && panelOpen.icon.join() === '8,8' && byApp.corner?.join() === '-6,6',
    `More: the badge on its corner, 6 out, its coming moving neither the icon nor the chip (${JSON.stringify({ panelOpen, byApp })})`);

// The rows faint while the typed words run, then the answer: the rows refined, faint no longer.
await onStage(second, 1400);
const busy = `JSON.stringify([document.querySelector('#stage [data-rows]').getAttribute('aria-busy'), document.querySelector('#stage .hk-list-count').textContent])`;
await p.js(`(() => { const i = document.querySelector('#stage .hk-search.hk-fill input'); i.value = 'the'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await p.drawn();
const running = JSON.parse(await p.js(busy));
await until(`!document.querySelector('#stage [data-rows]').hasAttribute('aria-busy')`); await settled();
const answered = JSON.parse(await p.js(busy));
ok(running[0] === 'true' && running[1] === '24' && answered[0] === null && Number(answered[1]) < 24,
    `second pass: the rows faint while the typed words run, then refined (${JSON.stringify({ running, answered })})`);

// Folded in: in a narrow stage a sub-row's words stay on one line. Downloads' options, the bar and the
// gap of 24 taking the room. Its columns give way by the main row's rule (the owner's, 2026-11-22: at
// 400 its state stood 10 px, "…" alone): at 400 all three whole, the gap narrowed for them; at 360
// one hides, Updated first or its state first as the list's order says, the outer list's hiding
// none of them; nothing cut either way.
const subColumns = `JSON.stringify((() => { const box = document.querySelector('#stage .hk-sub-rows:has(.hk-row)'), list = box.querySelector('.hk-list'), rows = [...list.querySelectorAll('.hk-row')].slice(0, 4);
    return { hiding: list.dataset.hkHiding ?? '', outer: document.querySelector('#stage .hk-list:not(.hk-sub-rows *), #stage hk-picks').dataset.hkHiding ?? '',
        shown: [...rows[0].children].filter(c => c.checkVisibility()).map(c => c.textContent.replace(/[0-9]+/g, '#')).join('|'),
        lines: rows.flatMap(r => [...r.children].filter(c => c.checkVisibility()).map(c => Math.round(c.getBoundingClientRect().height) <= Math.ceil(parseFloat(getComputedStyle(c).lineHeight)))).every(Boolean),
        cut: rows.flatMap(r => [...r.children].filter(c => c.scrollWidth > c.clientWidth).map(c => c.textContent)) }; })())`;
const subAt = [];
for (const [query, w] of [['', 400], ['', 360], ['&hide=status', 360]]) {
    await onStage('bar=progress&gap=24&sub-rows=on&picks=off' + query, w);
    await p.click('#stage .hk-row-toggle'); await settled();
    subAt.push(JSON.parse(await p.js(subColumns)));
}
// Past every column it can hide (a box made narrower than any stage leaves it): the title alone, cut, still on one line.
await p.js(`document.querySelector('#stage .hk-sub-rows:has(.hk-row)').style.width = '90px'`); await settled();
const subSqueezed = JSON.parse(await p.js(subColumns));
ok(subSqueezed.hiding === '1 2' && /^Chapter #$/.test(subSqueezed.shown) && subSqueezed.lines && subSqueezed.cut.length > 0,
    `sub-rows: past their columns, the title alone, cut on one line (${JSON.stringify(subSqueezed)})`);
ok(subAt.every(s => s.lines && !s.cut.length) && subAt[0].hiding === '' && subAt[0].shown.split('|').length === 3 && subAt[0].outer !== ''
    && subAt[1].hiding === '1' && /^Chapter #\|(Read|New|Not read)$/.test(subAt[1].shown) && subAt[2].hiding === '1' && /^Chapter #\|# [hd] ago$/.test(subAt[2].shown),
    `sub-rows: their columns give way by the row's rule, none cut, each word on one line (${JSON.stringify(subAt)})`);

// Batch (4), point 1. The faint row: off (its switch) or unavailable (aria-disabled on it).
await onStage('switch=on&unavailable=on&secondary=on&picture=cover&opens=on');
const rowOf = `const rows = [...document.querySelectorAll('#stage .hk-row')], plainRow = r => !r.hasAttribute('aria-disabled');
    const on = rows.find(r => plainRow(r) && r.querySelector('hk-switch').checked),
        off = rows.find(r => plainRow(r) && !r.querySelector('hk-switch').checked && !r.querySelector('hk-switch').hasAttribute('disabled')),
        held = rows.find(r => plainRow(r) && r.querySelector('hk-switch').hasAttribute('disabled')),
        away = rows.find(r => r.hasAttribute('aria-disabled') && r.querySelector('hk-switch').checked);`;
const lookOf = `r => { const s = e => getComputedStyle(e); return { title: s(r.querySelector('.hk-row-text > :first-child')).color, grey: s(r.querySelector('.hk-row-text > .hk-secondary')).color,
    figure: s(r.querySelector('.hk-figures')).color, state: s(r.querySelector('.app-status')).color, picture: s(r.querySelector('.hk-picture')).opacity, knob: s(r.querySelector('.hk-switch')).opacity, row: s(r).opacity }; }`;
const faintLooks = JSON.parse(await p.js(`JSON.stringify((() => { ${rowOf}
    const probe = document.createElement('span'); probe.style.color = 'color-mix(in srgb, var(--text) 60%, transparent)'; document.body.append(probe); const faint = getComputedStyle(probe).color; probe.style.color = 'var(--text)'; const full = getComputedStyle(probe).color; probe.remove();
    const look = ${lookOf}; return { faint, full, on: look(on), off: look(off), held: look(held), away: look(away) }; })())`));
const { faint: faintInk, full: fullInk, on: onLook } = faintLooks;
ok(onLook.title === fullInk && onLook.row === '1', `faint: a row switched on, its words in full ink (${JSON.stringify(onLook)})`);
for (const name of ['off', 'held', 'away']) {
    const l = faintLooks[name];
    const what = { off: 'a switched-off row', held: 'a row held off', away: 'an unavailable row' }[name];
    ok(l.title === faintInk, `faint: ${what}: its words at 60 % of full ink (${l.title}, ${faintInk})`);
    ok(l.grey === onLook.grey && l.figure === onLook.figure && l.state === onLook.state, `faint: ${what}: grey words stay as they are (${JSON.stringify(l)})`);
    ok(l.picture === '1' && l.row === '1' && l.knob === (name === 'held' ? '0.38' : '1'), `faint: ${what}: the picture, the row and the switch not faded (${JSON.stringify(l)})`);
}
// Full ink set on a cell of its own fades with the row.
const inkFaded = await p.js(`(() => { ${rowOf} const f = off.querySelector('.hk-figures'); f.classList.add('hk-ink'); const c = getComputedStyle(f).color; f.classList.remove('hk-ink'); return c; })()`);
ok(inkFaded === faintInk, `faint: full ink set on a cell fades with its row (${inkFaded}, ${faintInk})`);
// Under the pointer as any row. Read once the row is hovered and its background done changing, not
// a fixed time after: the background eases in, and a busy machine read it still clear at 250 ms
// (once in 10 runs, 2026-11-10).
const hoverOf = async which => { const at = JSON.parse(await p.js(`JSON.stringify((() => { ${rowOf} const r = ${which}.getBoundingClientRect(); ${which}.scrollIntoView({ block: 'center' }); const b = ${which}.getBoundingClientRect(); return [b.left + b.width * 0.55, b.top + b.height / 2]; })())`));
    await p.mouse('mouseMoved', at[0], at[1], 'none');
    await until(`(() => { ${rowOf} getComputedStyle(${which}).backgroundColor; return ${which}.matches(':hover') && !${which}.getAnimations().length; })()`);
    return p.js(`(() => { ${rowOf} return getComputedStyle(${which}).backgroundColor; })()`); };
const hoverOn = await hoverOf('on'), hoverOff = await hoverOf('off'), hoverAway = await hoverOf('away');
ok(hoverOn !== 'rgba(0, 0, 0, 0)' && hoverOff === hoverOn && hoverAway === hoverOn, `faint: hover as any row (${hoverOn}, ${hoverOff}, ${hoverAway})`);
// The switch fades its row with no app code, and back.
const titleAfter = async () => { await eased(); return p.js(`(() => { const r = document.querySelector('#stage .hk-row[data-flip]'); return getComputedStyle(r.querySelector('.hk-row-text > :first-child')).color; })()`); };
await p.js(`(() => { ${rowOf} on.dataset.flip = ''; on.scrollIntoView({ block: 'center' }); })()`); await settled();
await p.click('#stage .hk-row[data-flip] .hk-switch');
const wentFaint = await titleAfter();
await p.click('#stage .hk-row[data-flip] .hk-switch');
const cameBack = await titleAfter();
ok(wentFaint === faintInk && cameBack === fullInk, `faint: a switched-off row: the switch alone turns the words faint and back (${wentFaint}, ${cameBack})`);
// What an unavailable row holds works as ever: its link and its tick box. Only a greyed control does nothing.
await onStage('switch=on&unavailable=on&opens=on&picks=on');
await p.js(`(() => { const r = document.querySelector('#stage .hk-row[aria-disabled="true"]'); r.dataset.away = ''; r.scrollIntoView({ block: 'center' }); })()`); await settled();
await p.click('#stage .hk-row[data-away] .hk-row-main'); await settled();
const opensAway = await p.js(`document.getElementById('said').textContent`);
await p.click('#stage .hk-row[data-away] .hk-check'); await settled();
const pickedAway = await p.js(`document.querySelector('#stage .hk-row[data-away] .hk-check').getAttribute('aria-checked')`);
ok(/Opened: /.test(opensAway) && pickedAway === 'true', `faint: what an unavailable row holds still works, its link and tick box (${pickedAway})`);
// Held off: a click changes nothing, its reason shown from the pointer and from the keys.
await onStage('switch=on&picks=off&opens=off');
const heldKeyed = JSON.parse(await p.js(`JSON.stringify((() => { const all = [...document.querySelectorAll('#stage .hk-switch')], held = all.findIndex(b => b.getAttribute('aria-disabled') === 'true'); all[held].closest('.hk-row').dataset.held = ''; all[held].scrollIntoView({ block: 'center' }); all[held - 1].focus({ preventScroll: true }); return held; })())`));
await settled(); await p.key('Tab'); await settled();
const heldTip = JSON.parse(await p.js(`JSON.stringify({ on: document.activeElement.matches('.hk-row[data-held] .hk-switch'), tip: document.querySelector('.hk-tooltip.shown')?.textContent ?? null })`));
ok(heldKeyed > 0 && heldTip.on && heldTip.tip === 'A completed series has nothing new to follow', `faint: a held-off switch says why from the keys (${JSON.stringify(heldTip)})`);
await p.click('#stage .hk-row[data-held] .hk-switch'); await settled();
ok(await p.js(`document.querySelector('#stage .hk-row[data-held] .hk-switch').getAttribute('aria-checked')`) === 'false', 'faint: a held-off switch: a click changes nothing');
// H7: the marks standing in for a :has() over aria-checked follow what the app writes, not only a
// press. A picked row written again with its box ticked, as a framework draws the state it holds:
// tinted, the list marked as holding one (the app's to read, H8). Its box taken away (a whole row
// removed would not tell: the pick-all box changing reads the list again): its tint goes, the
// list's mark with it.
await onStage('picks=on');
await p.mouse('mouseMoved', 1, 1, 'none');
const pickLooks = `(() => { const l = document.querySelector('#stage hk-picks'), r = l.querySelector('.hk-row[data-redrawn]') ?? l.querySelector('.hk-row[data-pick]:not([aria-disabled])');
    const probe = document.createElement('span'); probe.style.backgroundColor = 'var(--accent-soft)'; document.body.append(probe); const tint = getComputedStyle(probe).backgroundColor; probe.remove();
    return JSON.stringify({ tinted: getComputedStyle(r).backgroundColor === tint, listMarked: l.hasAttribute('data-hk-any-picked') }); })()`;
await p.js(`(() => { const l = document.querySelector('#stage hk-picks'), r = l.querySelector('.hk-row[data-pick]:not([aria-disabled])'); l.value = [r.dataset.pick]; })()`); await settled();
await p.js(`(() => { const r = document.querySelector('#stage hk-picks .hk-row[data-pick]:not([aria-disabled])'); r.dataset.redrawn = ''; r.outerHTML = r.outerHTML.replace(' data-hk-picked=""', ''); })()`); await settled(); await eased();
const redrawn = JSON.parse(await p.js(pickLooks));
ok(redrawn.tinted && redrawn.listMarked, `pick: a row the app writes again with its box ticked stays tinted, its list marked (${JSON.stringify(redrawn)})`);
await p.js(`document.querySelector('#stage .hk-row[data-redrawn] .hk-check').remove()`); await settled(); await eased();
const boxGone = JSON.parse(await p.js(pickLooks));
ok(!boxGone.tinted && !boxGone.listMarked, `pick: a picked row's box taken away: its tint goes, its list's mark with it (${JSON.stringify(boxGone)})`);
// A switched-off switch moved to another row: the faint leaves the row it left and comes onto the one it joins.
await onStage('switch=on&unavailable=on&secondary=on&picture=cover&opens=on');
const moved = JSON.parse(await p.js(`JSON.stringify((() => { ${rowOf} const sw = off.querySelector('hk-switch'); off.dataset.left = ''; on.dataset.joined = ''; on.querySelector('hk-switch').after(sw); return true; })())`));
await settled(); await eased();
const faintMoved = JSON.parse(await p.js(`JSON.stringify((() => { const t = r => getComputedStyle(r.querySelector('.hk-row-text > :first-child')).color;
    return { left: t(document.querySelector('#stage .hk-row[data-left]')), joined: t(document.querySelector('#stage .hk-row[data-joined]')) }; })())`));
ok(moved && faintMoved.left === fullInk && faintMoved.joined === faintInk, `faint: the faint follows a switched-off switch, off the row it leaves, onto the row it joins (${JSON.stringify(faintMoved)})`);

// H3, step 5: the continue button and the rating on each item, as Manhwara's library has them. In rows each
// a column: continue in place of the figures, as wide as its cell, its figures whole; the rating 56 after
// the status. On a card's end: continue, the status, the rating, 12 apart on one line. Under a cover's
// title: continue across the card, without the badge its corner has; the status and the rating on one line.
const box = `const box = el => { const r = el.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), mid: Math.round(r.top + r.height / 2) }; };`;
await onStage('continue=on&rating=on&status=on');
const inRows = JSON.parse(await p.js(`JSON.stringify((() => { ${box}
    const head = n => [...document.querySelectorAll('#stage .hk-list-head > *')].find(c => c.textContent.trim() === n);
    const rows = [...document.querySelectorAll('#stage .hk-row')], first = rows[0], go = first.querySelector('.hk-progress-button'), rate = first.querySelector('hk-number');
    return { go: box(go), read: box(head('Read')), whole: rows.every(r => { const s = r.querySelector('.hk-progress-button > span'); return s.scrollWidth <= s.clientWidth; }),
        rate: box(rate), rating: box(head('Rating')), afterStatus: rate.previousElementSibling?.localName }; })())`));
ok(inRows.go.l === inRows.read.l && inRows.go.w === inRows.read.w && inRows.go.h === 32 && inRows.whole && inRows.rate.l === inRows.rating.l && inRows.rate.w === 56 && inRows.rating.w === 56 && inRows.rate.h === 32 && inRows.afterStatus === 'hk-status',
    `continue and rating: in rows, continue as wide as the Read column, its figures whole on every row, 32 high; the rating 56 × 32 in a column of 56 after the status (${JSON.stringify(inRows)})`);
await p.click('#stage .hk-row .hk-progress-button'); await settled();
const went = await p.js(`document.getElementById('said').textContent`);
await p.click('#stage .hk-row hk-number input'); await p.key('7'); await p.key('Enter'); await settled();
const rated = await p.js(`document.getElementById('said').textContent`);
ok(/^Continue: .+, chapter \d+$/.test(went) && /^The rating said change: .+, 7$/.test(rated), `continue and rating: each says what the owner did (${went}; ${rated})`);
await onStage('continue=on&rating=on&status=on&kind=cards');
const onCard = JSON.parse(await p.js(`JSON.stringify((() => { ${box}
    const end = document.querySelector('#stage .hk-card .app-card-end'), [a, b, c] = [...end.children];
    return { order: [...end.children].map(x => x.localName + (x.classList.contains('hk-progress-button') ? '.continue' : '')).join(), gaps: [box(b).l - box(a).r, box(c).l - box(b).r],
        mids: new Set([a, b, c].map(x => box(x).mid)).size, h: [a, b, c].map(x => box(x).h).join(), rate: box(c).w }; })())`));
ok(onCard.order === 'button.continue,hk-status,hk-number' && onCard.gaps.join() === '12,12' && onCard.mids === 1 && onCard.h === '32,32,32' && onCard.rate === 56,
    `continue and rating: on a card, continue, the status and the rating 12 apart on one line, 32 high (${JSON.stringify(onCard)})`);
await onStage('continue=on&rating=on&status=on&kind=covers');
const onCover = JSON.parse(await p.js(`JSON.stringify((() => { ${box}
    const card = [...document.querySelectorAll('#stage .hk-cover-card')].find(c => c.querySelector('.hk-cover > .hk-badge')), go = card.querySelector('.hk-progress-button');
    const title = card.querySelector('.hk-cover-title'), status = card.querySelector('hk-status'), rate = card.querySelector('hk-number');
    return { across: box(go).l === box(card).l && box(go).r === box(card).r, under: go.getBoundingClientRect().top >= title.getBoundingClientRect().bottom, badge: !!go.querySelector('.hk-badge'), isNew: go.classList.contains('new'),
        line: box(status).mid === box(rate).mid && box(status).l === box(card).l && box(rate).r === box(card).r, below: status.getBoundingClientRect().top >= go.getBoundingClientRect().bottom, rate: box(rate).w }; })())`));
ok(onCover.across && onCover.under && !onCover.badge && onCover.isNew && onCover.line && onCover.below && onCover.rate === 56,
    `continue and rating: on a cover, continue across the card under its title, its line the accent but no badge; the status, the rating 56 at its end, on one line under it (${JSON.stringify(onCover)})`);
// What follows a cover's title stands at the card's foot: 8 under a title of one line where none on its
// line takes two; where one does, its own 8 under it and the line's others level with it.
const footOf = () => p.js(`(() => { const cards = [...document.querySelectorAll('#stage .hk-cover-card')], top = cards[0].getBoundingClientRect().top;
    return cards.filter(c => c.getBoundingClientRect().top === top).map(c => { const t = c.querySelector('.hk-cover-title').getBoundingClientRect(), go = c.querySelector('.hk-progress-button').getBoundingClientRect();
        return [Math.round(go.top - t.bottom), Math.round(go.top)]; }); })()`);
const footOne = await footOf();
await p.js(`document.querySelectorAll('#stage .hk-cover-card .hk-cover-title')[1].textContent = 'A title long enough to take the two lines a cover gives it'`); await settled();
const footTwo = await footOf();
ok(footOne.length > 2 && footOne.every(([gap]) => gap === 8) && footTwo[1][0] === 8 && footTwo.every(([, top]) => top === footTwo[1][1]) && footTwo[0][0] > 20,
    `covers: what follows the title at the card's foot, 8 under it with no title of two lines beside it; with one, level across the line (${JSON.stringify({ footOne, footTwo })})`);

// A list in a layer (H5, item 20; the walk-through's item 4, the owner's (a)): one list for the
// bell's and the search's, at one set of figures, the page list's parts set in the layer. Its rows
// rounded, a hairline over each, one surface up under the pointer; 66 high with one grey line, a
// cover or none, 78 with two, the grey lines 12 px muted; the cover 36 × 50 at radius 6, 12 from
// the row's start, the title 14 px 600; what stands at a row's end 8 from it, a status in a column
// 132 wide, its starts level. Its heading 18 px 600 in ink, the count after it 18 px muted, figures
// of one width. A panel holding it on --surface; holding anything else, the menus' ground still.
const inkOf = `const inkOf = n => { const d = document.createElement('i'); d.style.color = 'var(' + n + ')'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
    const groundOf = n => { const d = document.createElement('i'); d.style.background = 'var(' + n + ')'; document.body.append(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; };
    const R = e => e.getBoundingClientRect(), S = e => getComputedStyle(e), type = e => S(e).fontSize + ' ' + S(e).fontWeight;`;
await onStage('kind=layer&picture=cover&secondary=on&count=on&row-end=status&opens=on', 900);
const layerRows = JSON.parse(await p.js(`JSON.stringify((() => { ${inkOf} const l = document.getElementById('list'), rows = [...l.querySelectorAll('.hk-row')];
    const one = rows.find(r => r.querySelector('.hk-row-text').children.length === 2), two = rows.find(r => r.querySelector('.hk-row-text').children.length === 3);
    const pic = one.querySelector('.hk-picture'), [title, line, second] = two.querySelectorAll('.hk-row-text > span'), end = one.querySelector('.hk-row-end');
    const h = l.querySelector('.hk-list-title > h2'), count = l.querySelector('.hk-list-count'), words = document.createRange(); words.selectNodeContents(h);
    const at = pic.nextSibling; pic.remove(); const bare = Math.round(R(one).height); at.before(pic);
    const pop = document.createElement('hk-popover'); pop.setAttribute('label', 'Updated lately'); document.body.append(pop);
    const menuGround = S(pop).backgroundColor; pop.append(l.cloneNode(false)); const listGround = S(pop).backgroundColor; pop.remove();
    return { one: Math.round(R(one).height), bare, two: Math.round(R(two).height), lines: rows.filter(r => S(r).borderTopWidth === '1px' && S(r).borderTopColor === inkOf('--hairline')).length === rows.length, radius: S(one).borderRadius, ground: rows.filter(r => S(r).backgroundColor !== 'rgba(0, 0, 0, 0)').length,
        pic: [R(pic).width, R(pic).height, S(pic).borderRadius, Math.round(R(pic).left - R(one).left)].join(), title: type(title) + (S(title).color === inkOf('--text')), grey: [line, second].every(g => type(g) === '12px 400' && S(g).color === inkOf('--text-muted')),
        end: Math.round(R(one).right - R(end).right), column: [Math.round(R(end).width), new Set(rows.map(r => Math.round(R(r.querySelector('hk-status')).left))).size].join(),
        heading: type(h) + (S(h).color === inkOf('--text')), count: type(count) + (S(count).color === inkOf('--text-muted')) + S(count).fontVariantNumeric + Math.round(R(count).left - R(words).right),
        panel: [menuGround === groundOf('--surface-high'), listGround === groundOf('--surface')].join() }; })())`));
ok(layerRows.one === 66 && layerRows.bare === 66 && layerRows.two === 78 && layerRows.lines && layerRows.radius === '8px' && layerRows.ground === 0 && layerRows.pic === '36,50,6px,12' && layerRows.title === '14px 600true'
    && layerRows.grey && layerRows.end === 8 && layerRows.column === '132,1' && layerRows.heading === '18px 600true' && layerRows.count === '18px 400truetabular-nums8' && layerRows.panel === 'true,true',
    `list in a layer: rows 66 with one grey line, a cover or none, and 78 with two, rounded, a hairline over each, no ground at rest; the cover 36 × 50 at radius 6, 12 in, the title 14 px 600, the grey lines 12 px muted, the row's end 8 in, a status in a column 132 wide, its starts level; the heading 18 px 600, the count 8 after it, 18 px muted, figures of one width; a panel holding it on --surface, holding else the menus' ground (${JSON.stringify(layerRows)})`);
const layerRowAt = JSON.parse(await p.js(`JSON.stringify((r => ({ x: r.left + 200, y: r.top + 20 }))(document.querySelector('#list .hk-row').getBoundingClientRect()))`));
await p.mouse('mouseMoved', layerRowAt.x, layerRowAt.y, 'none'); await eased();
const layerShade = await p.js(`(() => { ${inkOf} return getComputedStyle(document.querySelector('#list .hk-row')).backgroundColor === groundOf('--surface-high'); })()`);
await p.mouse('mouseMoved', 1, 1, 'none'); await settled();
ok(layerShade, `list in a layer: under the pointer a row one surface up (${layerShade})`);
// What stands on that surface at rest, a letter's circle and a button on its own ground, one further
// up on the row under the pointer, so it does not sink into it; the button's own hover a touch of
// ink over that; the rows at rest as they were (the owner's word, 11-23).
await onStage('kind=layer&picture=letter&row-end=action', 900);
const raisedOf = `(() => { ${inkOf} const rows = [...document.querySelectorAll('#list .hk-row')], g = e => S(e).backgroundColor;
    const on = rows[0], rest = rows[1], b = on.querySelector('.hk-row-end > .hk-button');
    return [g(on.querySelector('.hk-letter')) === groundOf('--surface-variant'), g(b) === groundOf('--surface-variant'), g(b) === groundOf('--surface-high'),
        g(rest.querySelector('.hk-letter')) === groundOf('--surface-high'), g(rest.querySelector('.hk-row-end > .hk-button')) === groundOf('--surface-high')].join(); })()`;
const raisedRowAt = JSON.parse(await p.js(`JSON.stringify((r => ({ x: r.left + 200, y: r.top + r.height / 2 }))(document.querySelector('#list .hk-row').getBoundingClientRect()))`));
await p.mouse('mouseMoved', raisedRowAt.x, raisedRowAt.y, 'none'); await eased();
const raisedRow = await p.js(raisedOf);
const raisedButtonAt = JSON.parse(await p.js(`JSON.stringify((r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))(document.querySelector('#list .hk-row .hk-row-end > .hk-button').getBoundingClientRect()))`));
await p.mouse('mouseMoved', raisedButtonAt.x, raisedButtonAt.y, 'none'); await eased();
const raisedButton = await p.js(raisedOf);
await p.mouse('mouseMoved', 1, 1, 'none'); await settled();
ok(raisedRow === 'true,true,false,true,true' && raisedButton === 'true,false,false,true,true',
    `list in a layer: on the row under the pointer the letter's circle and the button on --surface-variant, the button under the pointer a touch over it; the rows at rest on --surface-high (${raisedRow}; ${raisedButton})`);
// Its groups 12 apart: each heading line 44 high, the heading 14 px 600 in full ink at the rows'
// inset, its one action at the end at its own size, 32 high, 14 px 400 muted, 4 from the end, under
// the pointer the strong hairline and full ink; a quiet button acting here and See all going alike.
await onStage('kind=layer&groups=on&picture=cover', 900);
const groupHeads = JSON.parse(await p.js(`JSON.stringify((() => { ${inkOf} const heads = [...document.querySelectorAll('#list .hk-group-head')];
    return heads.map(g => { const a = g.children[1], next = g.closest('.hk-group').nextElementSibling, first = g.nextElementSibling.querySelector('.hk-picture');
        return [Math.round(R(g).height), type(g.firstElementChild), S(g.firstElementChild).color === inkOf('--text'), Math.round(R(g.firstElementChild).left - R(first).left), next ? Math.round(R(next).top - R(g.closest('.hk-group')).bottom) : '',
        a ? [Math.round(R(a).height), type(a), S(a).color === inkOf('--text-muted'), Math.round(R(g).right - R(a).right)].join() : ''].join(); }); })())`));
ok(groupHeads.length === 3 && groupHeads.every(g => g.startsWith('44,14px 600,true,0,')) && groupHeads[0].endsWith(',12,32,14px 400,true,4') && groupHeads[2].endsWith(',,32,14px 400,true,4') && groupHeads[1].endsWith(',12,'),
    `list in a layer: groups 12 apart, each heading line 44 high, the heading 14 px 600 in full ink at the rows' inset, one action at its own size, 32 high, 14 px muted, 4 from the end, a quiet button and See all alike (${JSON.stringify(groupHeads)})`);
const groupActs = [];
for (const at of ['.hk-group-head > button', '.hk-group-head > a']) {
    const c = JSON.parse(await p.js(`JSON.stringify((r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))(document.querySelector('#list ${at}').getBoundingClientRect()))`));
    await p.mouse('mouseMoved', c.x, c.y, 'none'); await eased();
    groupActs.push(await p.js(`(() => { ${inkOf} const a = document.querySelector('#list ${at}'); return S(a).backgroundColor === groundOf('--hairline-strong') && S(a).color === inkOf('--text'); })()`));
}
await p.mouse('mouseMoved', 1, 1, 'none'); await settled();
ok(groupActs.join() === 'true,true', `list in a layer: a group's action under the pointer on the strong hairline in full ink, the quiet button and See all alike (${groupActs})`);
// Its foot: the layer's whole width under a hairline, a link 40 high, 13 px: See all in its quiet
// look, 600, muted; another in the accent, its count before it muted; the setting under it at 13
// px muted, a hairline of its own above.
const layerFootOf = `(() => { ${inkOf} const l = document.getElementById('list'), f = l.querySelector('.hk-list-foot'), layer = R(l.parentElement), border = parseFloat(S(l.parentElement).borderLeftWidth), a = f.querySelector('a'), set = f.querySelector('.hk-setting-row');
    return JSON.stringify({ whole: Math.round(R(f).left - layer.left) === border && Math.round(layer.right - R(f).right) === border && Math.round(layer.bottom - R(f).bottom) === border,
        line: S(f).borderTopWidth + ' ' + (S(f).borderTopColor === inkOf('--hairline')), link: a && [Math.round(R(a).height), Math.round(R(a).width) === Math.round(R(f).width), type(a), S(a).color === inkOf(a.matches('.hk-see-all') ? '--text-muted' : '--accent'),
            a.matches('.hk-see-all') || S(a.firstElementChild).color === inkOf('--text-muted')].join(),
        set: set && [S(set).fontSize, S(set).color === inkOf('--text-muted'), a ? S(set).borderTopWidth : 'alone'].join() }); })()`;
await onStage('kind=layer&foot=see-all&foot-setting=on', 900);
const footSee = JSON.parse(await p.js(layerFootOf));
await onStage('kind=layer&foot=count', 900);
const footCount = JSON.parse(await p.js(layerFootOf));
ok(footSee.whole && footSee.line === '1px true' && footSee.link === '40,true,13px 600,true,true' && footSee.set === '13px,true,1px' && footCount.whole && footCount.link === '40,true,13px 400,true,true' && footCount.set === null,
    `list in a layer: its foot the layer's whole width under a hairline, a link 40 high: See all 13 px 600 muted, a count's link 13 px in the accent, its count muted; the setting 13 px muted under a hairline (${JSON.stringify({ footSee, footCount })})`);
// Empty: one centred line in the faint grey.
await onStage('kind=layer&items=none&count=on', 900);
const layerEmpty = JSON.parse(await p.js(`JSON.stringify((() => { ${inkOf} const l = document.getElementById('list'), e = l.querySelector('.hk-empty'), t = e.querySelector('p');
    return { rows: l.querySelectorAll('.hk-row').length, centred: S(t).textAlign, faint: S(t).color === inkOf('--text-faint'), count: l.querySelector('.hk-list-count').textContent,
        pad: [S(e).paddingTop, S(e).paddingRight, S(e).paddingBottom, S(e).paddingLeft].join(' ') }; })())`));
ok(layerEmpty.rows === 0 && layerEmpty.centred === 'center' && layerEmpty.faint && layerEmpty.count === '0' && layerEmpty.pad === '22px 8px 26px 8px', `list in a layer: with nothing in it, one centred line in the faint grey, 22 above, 26 below, 8 at the sides (${JSON.stringify(layerEmpty)})`);
// Its rows in their own scroll: 396 shown at most, six rows of 66 whole, the last ending at the
// scroll's foot (the owner's word, 11-23), then the kit's bar, 12 kept for it (rows 388 in the
// layer's 400). A row's end giving way: at rest the badge, then 10 on the time 12 px faint, on
// one line, the time 8 from the row's end, the badge 36 wide at least, so on every row the times'
// ends and the badges' starts are level, a row with no badge its time level with the others' (the
// owner's word, 11-23, the time first before); the end a column 104 wide on every row; Mark read unseen; under
// the pointer the words gone and Mark read in
// their place, 32, round, 8 from the end, saying what it does; by the keys alike, Tab on it shown.
await onStage('kind=layer&picture=cover&secondary=on&row-end=swap&scroll=on&opens=on', 900);
const swapOf = `(() => { ${inkOf} const l = document.getElementById('list'), area = l.querySelector('.hk-scroll-area'), row = [...l.querySelectorAll('.hk-row')].find(r => r.querySelector('.hk-badge'));
    const words = row.querySelector('.hk-row-end-words'), timeOf = w => w.querySelector(':scope > :not(.hk-badge)'), time = timeOf(words), badge = words.querySelector('.hk-badge'), act = row.querySelector('.hk-row-end-swap > button');
    const all = [...l.querySelectorAll('.hk-row-end-words')], badged = all.filter(w => w.querySelector('.hk-badge'));
    const ends = e => { const r = document.createRange(); r.selectNodeContents(e); return R(r).right; };   // where the words end, not their box
    return JSON.stringify({ area: Math.round(R(area).height), rowH: Math.round(R(row).height), bar:!l.querySelector('hk-scrollbar').hidden, rowW: Math.round(R(row).width),
        end: [S(time).fontSize, S(time).color === inkOf('--text-faint'), Math.round(R(time).left - R(badge).right), Math.abs((R(badge).top + R(badge).bottom) - (R(time).top + R(time).bottom)) < 2, Math.round(R(row).right - ends(time)), R(badge).width >= 36].join(),
        level: [new Set(badged.map(w => Math.round(ends(timeOf(w))))).size, new Set(badged.map(w => Math.round(R(w.querySelector('.hk-badge')).left))).size, badged.length].join(),
        bare: [new Set(all.map(w => Math.round(ends(timeOf(w))))).size, all.length - badged.length].join(),
        column: [...new Set([...l.querySelectorAll('.hk-row-end-swap')].map(e => Math.round(R(e).width) + '@' + Math.round(R(e).left)))].join(),
        words: S(words).opacity, act: [S(act).opacity, Math.round(R(act).width), Math.round(R(act).height), S(act).borderRadius, Math.round(R(row).right - R(act).right), act.dataset.tip].join(),
        focus: document.activeElement.getAttribute('aria-label') ?? document.activeElement.className }); })()`;
await p.js(`[...document.querySelectorAll('#list .hk-row')].find(r => r.querySelector('.hk-badge')).scrollIntoView({ block: 'nearest' })`);
await p.mouse('mouseMoved', 1, 1, 'none'); await eased();
const swapRest = JSON.parse(await p.js(swapOf));
ok(swapRest.area === 390 && swapRest.rowH === 78 && swapRest.bar && swapRest.rowW === 388,
    `list in a layer, in their own scroll: rows with two grey lines 390 shown, five of 78 whole, then the kit's bar, 12 kept for it (${JSON.stringify(swapRest)})`);
// The same rows with one grey line: 66 high, six of them whole, 396; the second lines put back after.
const oneLine = JSON.parse(await p.js(`(() => { const kept = [...document.querySelectorAll('#list .hk-row-text > :nth-child(3)')].map(e => [e, e.parentNode, e.nextSibling]);
    kept.forEach(([e]) => e.remove()); const r = ${swapOf}; kept.forEach(([e, parent, next]) => parent.insertBefore(e, next)); return r; })()`));
ok(oneLine.area === 396 && oneLine.rowH === 66 && oneLine.bar,
    `list in a layer, in their own scroll: rows with one grey line 396 shown, six of 66 whole (${JSON.stringify(oneLine)})`);
ok(swapRest.end === '12px,true,10,true,8,true' && /^1,1,([2-9]|\d\d)$/.test(swapRest.level) && /^1,([2-9]|\d\d)$/.test(swapRest.bare) && /^104@\d+$/.test(swapRest.column) && swapRest.words === '1' && swapRest.act.startsWith('0,32,32,'),
    `list in a layer, its end giving way: at rest the badge, then 10 on the time 12 px faint at the end, on one line, the time 8 from the end, the badge 36 at least; the times' ends and the badges' starts level on every row, a row with no badge its time level too; the end a column 104 wide; Mark read unseen (${JSON.stringify(swapRest)})`);
const swapAt = JSON.parse(await p.js(`JSON.stringify((r => ({ x: r.left + 100, y: r.top + r.height / 2 }))([...document.querySelectorAll('#list .hk-row')].find(r => r.querySelector('.hk-badge')).getBoundingClientRect()))`));
await p.mouse('mouseMoved', swapAt.x, swapAt.y, 'none'); await eased();
const swapOver = JSON.parse(await p.js(swapOf));
ok(swapOver.words === '0' && swapOver.act === '1,32,32,999px,8,Mark read: the chapters stay unread',
    `list in a layer, its end giving way: under the pointer the words gone, Mark read in their place, round, 32, 8 from the end, saying what it does (${JSON.stringify(swapOver)})`);
// A real press at its centre reaches it: the faded words over it never take it (Manhwara's Mark
// read did nothing, H7's carry). The press is caught before the stage acts on it.
const actAt = JSON.parse(await p.js(`(() => { const act = [...document.querySelectorAll('#list .hk-row')].find(r => r.querySelector('.hk-badge')).querySelector('.hk-row-end-swap > button'), r = act.getBoundingClientRect();
    window.pressedAct = null; addEventListener('click', e => { window.pressedAct = act.contains(e.target); e.stopPropagation(); e.preventDefault(); }, { capture: true, once: true });
    return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); })()`));
await p.mouse('mouseMoved', actAt.x, actAt.y, 'none'); await eased();
await p.mouse('mousePressed', actAt.x, actAt.y, 'left'); await p.mouse('mouseReleased', actAt.x, actAt.y, 'left');
const pressedAct = await p.js('window.pressedAct');
ok(pressedAct === true, `list in a layer, its end giving way: a press at Mark read's centre reaches it, not the faded words over it (${pressedAct})`);
await p.mouse('mouseMoved', 1, 1, 'none'); await eased();
await p.js(`[...document.querySelectorAll('#list .hk-row')].find(r => r.querySelector('.hk-badge')).querySelector('.hk-row-main').focus()`);
await p.key('Tab'); await eased();
const swapKeys = JSON.parse(await p.js(swapOf));
ok(swapKeys.focus === 'Mark read' && swapKeys.words === '0' && swapKeys.act.startsWith('1,'),
    `list in a layer, its end giving way: by the keys, Tab on Mark read shows it in the words' place (${JSON.stringify(swapKeys)})`);

// 6. One row of covers (H5, item 8; Manhwara's shelves). One row: the grid's first line alone, as many
// covers as its tracks, each at the grid's width; those past it not drawn and not reached by Tab;
// as the window narrows, fewer, and back as it widens.
const oneRowOf = `JSON.stringify([...document.querySelectorAll('#stage .hk-cover-grid.hk-one-row')].map(g => { const shown = [...g.children].filter(c => c.checkVisibility({ visibilityProperty: true, opacityProperty: true }));
    const tops = new Set(shown.map(c => Math.round(c.getBoundingClientRect().top)));
    const tabbed = [...g.children].filter(c => !shown.includes(c)).every(c => !c.checkVisibility());
    return { tracks: getComputedStyle(g).gridTemplateColumns.split(' ').length, shown: shown.length, all: g.children.length, lines: tops.size, tabbed,
        width: Math.round(shown[0]?.getBoundingClientRect().width ?? 0), right: Math.round(shown.at(-1)?.getBoundingClientRect().right ?? 0), gridRight: Math.round(g.getBoundingClientRect().right) }; }))`;
const rowAt = {};
for (const width of [1400, 900, 1400]) {
    await onStage('kind=covers&one-row=on&picks=off', width); await settled();
    rowAt[width] = JSON.parse(await p.js(oneRowOf))[0];
}
ok([1400, 900].every(w => rowAt[w].shown === rowAt[w].tracks && rowAt[w].lines === 1 && rowAt[w].shown < rowAt[w].all && rowAt[w].tabbed) && rowAt[900].shown < rowAt[1400].shown,
    `one row: as many covers as the grid's tracks, one line, the rest not drawn nor reached by Tab, fewer at 900 (${JSON.stringify(rowAt)})`);
await onStage('kind=covers&one-row=on&picks=off', 1400); await resize(900); await settled();
const narrowed = JSON.parse(await p.js(oneRowOf))[0];
await resize(1400); await settled();
const widened = JSON.parse(await p.js(oneRowOf))[0];
ok(narrowed.shown === narrowed.tracks && narrowed.lines === 1 && widened.shown === widened.tracks && widened.shown > narrowed.shown,
    `one row: fitted again as the window narrows and widens (${JSON.stringify({ narrowed, widened })})`);
// Several one rows (Manhwara's Home, a shelf a row): every grid's tracks read before any grid's
// covers are marked, so a resize, or covers written into them all at once, lays the page out once,
// not once a grid (~70 ms a Home reload). The reads and the marks logged as columns.js makes them.
await onStage('kind=covers&one-row=on&picks=off', 1400); await settled();
await p.js(`(() => { const g = document.querySelector('#stage .hk-cover-grid.hk-one-row'); for (let i = 0; i < 3; i++) g.after(g.cloneNode(true)); })()`); await settled();
await p.js(`(() => { window.fitLog = []; const read = getComputedStyle, toggle = Element.prototype.toggleAttribute;
    window.getComputedStyle = (e, ...r) => { if (e?.matches?.('.hk-cover-grid.hk-one-row')) fitLog.push('read'); return read(e, ...r); };
    Element.prototype.toggleAttribute = function (name, ...r) { if (name === 'data-hk-past') fitLog.push('mark'); return toggle.call(this, name, ...r); }; })()`);
await resize(900); await settled();
const onResize = JSON.parse(await p.js(`JSON.stringify(fitLog.splice(0))`));
await p.js(`document.querySelectorAll('#stage .hk-cover-grid.hk-one-row').forEach(g => g.lastElementChild.remove())`); await settled();
const onWrite = JSON.parse(await p.js(`JSON.stringify(fitLog.splice(0))`));
// Each fit (a resize may bring more than one): the four reads, then the marks.
const readFirst = log => log.length > 0 && log.join(' ').split(/(?<=mark) (?=read)/).every(fit => /^(read ){4}mark( mark)*$/.test(fit));
ok(readFirst(onResize) && readFirst(onWrite),
    `one rows: four grids' tracks all read before any is marked, as the window narrows and as covers are written (${JSON.stringify({ onResize: onResize.join(' '), onWrite: onWrite.join(' ') })})`);
// Fewer than fit, covers or cards (cards in one row, 8) keep the width they have when the line is
// full: two left of the stage's, the first as wide as before.
const fewOf = sel => `JSON.stringify((() => { const g = document.querySelector('#stage ${sel}'), w = () => Math.round(g.firstElementChild.getBoundingClientRect().width * 10) / 10;
    const many = w(); [...g.children].slice(2).forEach(c => c.remove()); return { many, few: w(), left: g.children.length }; })())`;
const few = {};
for (const [kind, query, sel] of [['covers', 'kind=covers&one-row=on&picks=off', '.hk-cover-grid.hk-one-row'], ['cards', 'kind=cards&one-row=on&continue=on&picks=off', '.hk-card-list.hk-one-row']]) {
    await onStage(query, 1400); await settled(); few[kind] = JSON.parse(await p.js(fewOf(sel)));
}
ok(Object.values(few).every(f => f.left === 2 && f.many > 0 && f.few === f.many),
    `one row: fewer covers or cards than fit keep the width they have in a full line (${JSON.stringify(few)})`);

// 7. A status picker on a cover (H5, item 10). On the corner: a chip at the top left drawn as a
// badge on a cover is, 22 high, 12 px 700, 8 in, its middle the badge's; solid in the status's hue,
// the dark words on a colour, no dot; none under the title. With no status (one series in three on
// the stage, as on a page of covers): the
// sign's black at 60 %, white words after a +, seen only under the pointer, on the card's focus or
// while its menu is open; that menu headed Bookmark as, with no Remove and no hairline over it, its
// keys never reaching what is hidden; a picker with a status opens it as written.
const chipOf = sel => `JSON.stringify((() => { ${inkOf} const s = document.querySelector(${JSON.stringify(sel)}), b = s.firstElementChild, c = s.closest('.hk-cover').getBoundingClientRect(), r = b.getBoundingClientRect(), g = getComputedStyle(b);
    const badge = s.closest('.hk-cover').querySelector('.hk-badge'), add = b.querySelector('.hk-status-add');
    // Its words' capitals against its middle (H8): by the letters, a 12 px line's own middle is 1 off theirs.
    const n = b.querySelector('.hk-status-name'), q = document.createRange(), m = document.createElement('canvas').getContext('2d'); q.selectNodeContents(n); m.font = g.fontWeight + ' ' + g.fontSize + ' ' + g.fontFamily;
    const cap = m.measureText('H'), capitals = q.getBoundingClientRect().top + cap.fontBoundingBoxAscent - cap.actualBoundingBoxAscent / 2 - (r.top + r.bottom) / 2;
    return { capitals: Math.round(capitals * 100) / 100, h: r.height, top: r.top - c.top, left: r.left - c.left, mid: (r.top + r.bottom) / 2 - c.top, badgeMid: badge && (badge.getBoundingClientRect().top + badge.getBoundingClientRect().bottom) / 2 - c.top,
        type: g.fontSize + ' ' + g.fontWeight, ground: g.backgroundColor, words: g.color, onAccent: g.color === inkOf('--on-accent'), hue: getComputedStyle(s).getPropertyValue('--hk-swatch').trim(),
        dot: b.querySelector('.hk-swatch').checkVisibility(), add: Boolean(add?.checkVisibility()), seen: getComputedStyle(s).opacity, name: b.querySelector('.hk-status-name').textContent, label: b.getAttribute('aria-label'),
        under: [...s.closest('.hk-cover-card').querySelectorAll('hk-status')].filter(x => !x.closest('.hk-cover')).length }; })())`;
// The picture opening the series, as on a page of covers, so the card takes the focus.
await onStage('kind=covers&status=on&status-place=corner&picks=off&opens=on', 1100); await settled();
// The first series, in the library, with new chapters: its badge beside the chip.
const onCorner = JSON.parse(await p.js(chipOf('#stage .hk-cover-card[data-id="s1"]:has(.hk-badge) .hk-cover > hk-status')));
const hexOf = rgb => '#' + rgb.match(/\d+/g).slice(0, 3).map(n => Number(n).toString(16).padStart(2, '0')).join('');
ok(onCorner.h === 22 && onCorner.top === 8 && onCorner.left === 8 && onCorner.mid === 19 && onCorner.badgeMid === 19 && onCorner.type === '12px 700'
    && hexOf(onCorner.ground) === onCorner.hue && onCorner.onAccent && !onCorner.dot && !onCorner.add && onCorner.seen === '1' && onCorner.under === 0 && Math.abs(onCorner.capitals) <= 0.5,
    `status on the cover: a chip at the top left, 22 high, 8 in, its middle 19 down as the badge's, 12 px 700, its words on its middle, solid in its hue, the words on a colour, no dot, none under the title (${JSON.stringify(onCorner)})`);
await eased();
const bare = '#stage .hk-cover-card[data-id="s3"]', kept = '#stage .hk-cover-card[data-id="s1"]';
const chipAtRest = JSON.parse(await p.js(chipOf(`${bare} hk-status`)));
await p.mouse('mouseMoved', 1, 1, 'none');
const coverAt = await p.centre(`${bare} .hk-cover-picture`);
await p.mouse('mouseMoved', coverAt.x, coverAt.y + 40, 'none'); await eased();
const chipPointed = JSON.parse(await p.js(chipOf(`${bare} hk-status`)));
await p.mouse('mouseMoved', 1, 1, 'none'); await eased();
await p.js(`document.querySelector('${bare} .hk-cover-picture').focus({ focusVisible: true })`); await p.key('Tab'); await eased();
const focused = JSON.parse(await p.js(`JSON.stringify({ on: document.activeElement.matches('${bare} .hk-status-pill'), seen: getComputedStyle(document.querySelector('${bare} hk-status')).opacity })`));
ok(chipAtRest.seen === '0' && chipPointed.seen === '1' && focused.on && focused.seen === '1' && chipPointed.add && chipPointed.ground === 'rgba(0, 0, 0, 0.6)' && chipPointed.words === 'rgb(255, 255, 255)'
    && chipPointed.name === 'Bookmark' && chipPointed.label === 'Bookmark' && chipPointed.h === 22 && chipPointed.mid === 19,
    `status on the cover, none yet: + Bookmark on the sign's black at 60 %, white, unseen at rest, seen under the pointer and on the card's focus (${JSON.stringify({ atRest: chipAtRest.seen, chipPointed, focused })})`);
// Its menu, opened by Enter on it: Bookmark as first, the statuses, nothing hidden reached by the keys.
const menuOf = `JSON.stringify({ open: document.getElementById('list-status').matches(':popover-open'), shown: [...document.querySelectorAll('#list-status > *')].filter(e => e.checkVisibility()).map(e => e.localName === 'hr' ? '—' : e.textContent.trim()),
    focus: document.activeElement.textContent.trim(), seen: getComputedStyle(document.querySelector('${bare} hk-status')).opacity })`;
await p.key('Enter'); await eased();
const bareMenu = JSON.parse(await p.js(menuOf));
// Its heading's room its padding alone, 6 above and 2 below: its box at the menu's padding, the first status at its end (a <p>'s own 12 around it was the owner's "way too much space", 11-23).
// No heading is said so, never thrown: a throw here would end the suite before the menu's check is read.
const headRoom = JSON.parse(await p.js(`(() => { const m = document.getElementById('list-status'), h = m.querySelector(':scope > .hk-menu-head'), s = getComputedStyle(m);
    if (!h) return JSON.stringify({ head: 'none' });
    const first = [...m.children].find(e => e !== h && e.checkVisibility()), mr = m.getBoundingClientRect(), hr = h.getBoundingClientRect();
    return JSON.stringify({ margin: getComputedStyle(h).margin, padding: getComputedStyle(h).padding, above: Math.round(hr.top - mr.top - m.clientTop - parseFloat(s.paddingTop)), below: Math.round(first.getBoundingClientRect().top - hr.bottom) }); })()`));
await p.key('ArrowUp'); await settled();
const upFrom = JSON.parse(await p.js(menuOf)).focus;
// From Dropped, the last shown: r wraps to Reading, past Remove hidden after it (from Reading itself, a hidden Remove found would fail to take focus, and look the same).
await p.key('r'); await settled();
const letter = JSON.parse(await p.js(menuOf)).focus;
await p.key('Escape'); await settled();
await p.click(`${kept} .hk-status-pill`); await settled();
const keptMenu = JSON.parse(await p.js(menuOf));
await p.key('Escape'); await settled();
ok(bareMenu.open && bareMenu.shown.join('|') === 'Bookmark as|Reading|Plan to read|On hold|Completed|Dropped' && bareMenu.focus === 'Reading' && bareMenu.seen === '1'
    && upFrom === 'Dropped' && letter === 'Reading' && keptMenu.shown.join('|') === 'Reading|Plan to read|On hold|Completed|Dropped|—|Remove from library',
    `status on the cover, none yet: its menu Bookmark as over the statuses, no Remove and no hairline, ↑ and a letter never reaching them; with a status, as written (${JSON.stringify({ bareMenu, upFrom, letter, keptMenu })})`);
ok(headRoom.margin === '0px' && headRoom.padding === '6px 10px 2px' && headRoom.above === 0 && headRoom.below === 0,
    `status on the cover, none yet: Bookmark as no margin, its padding 6 above and 2 below its room (${JSON.stringify(headRoom)})`);
// A status picked from it bookmarks: the chip takes the status, its hue, and stays seen.
await p.click(`${bare} .hk-status-pill`); await settled();
await p.click('#list-status [data-value="paused"]'); await p.mouse('mouseMoved', 1, 1, 'none'); await eased();
const chipPicked = JSON.parse(await p.js(chipOf(`${bare} hk-status`)));
ok(chipPicked.name === 'On hold' && chipPicked.seen === '1' && !chipPicked.add && hexOf(chipPicked.ground) === chipPicked.hue && chipPicked.label === 'Status: On hold',
    `status on the cover: a status picked from + Bookmark, the chip in its hue, seen at rest (${JSON.stringify(chipPicked)})`);

// 8. Cards in one row, and the continue buttons' one width (H5, item 11). One row: as for covers, as
// many cards as the grid's tracks, 340 at least, one line, the rest not drawn nor reached by Tab.
const cardRowOf = `JSON.stringify((() => { const g = document.querySelector('#stage .hk-card-list.hk-one-row'), R = e => e.getBoundingClientRect(), shown = [...g.children].filter(c => c.checkVisibility());
    const c = shown[0], cs = getComputedStyle(c), text = c.querySelector(':scope > .hk-row-text'), title = text.firstElementChild, line = text.querySelector('.hk-secondary'), ctl = line.nextElementSibling;
    return { tracks: getComputedStyle(g).gridTemplateColumns.split(' ').length, shown: shown.length, all: g.children.length, lines: new Set(shown.map(x => Math.round(R(x).top))).size,
        tabbed: [...g.children].filter(x => !shown.includes(x)).every(x => !x.checkVisibility()), width: Math.round(R(c).width * 10) / 10, gap: shown[1] ? Math.round((R(shown[1]).left - R(c).right) * 10) / 10 : null,
        pictureToText: Math.round((R(text).left - R(c.querySelector(':scope > .hk-picture')).right) * 10) / 10, titleFull: Math.abs(R(title).width - R(text).width) < 0.5,
        textEnd: Math.round((R(c).right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight) - R(text).right) * 10) / 10,
        underLine: Math.round((R(ctl).top - R(line).bottom) * 10) / 10, title: getComputedStyle(title).fontSize + ' ' + getComputedStyle(title).fontWeight, height: R(c).height }; })())`;
const cardRow = {};
for (const width of [1400, 900]) { await onStage('kind=cards&one-row=on&continue=on&picks=off', width); await settled(); cardRow[width] = JSON.parse(await p.js(cardRowOf)); }
ok([1400, 900].every(w => { const r = cardRow[w]; return r.shown === r.tracks && r.lines === 1 && r.shown < r.all && r.tabbed && r.width >= 340 && r.gap === 20; }) && cardRow[900].shown < cardRow[1400].shown,
    `one row of cards: as many as the grid's tracks, 340 at least, 20 apart, one line, the rest not drawn nor reached by Tab, fewer at 900 (${JSON.stringify(cardRow)})`);
const card = cardRow[1400];
ok(card.pictureToText === 18 && card.titleFull && card.textEnd === 0 && card.underLine === 6 && card.title === '16px 650' && card.height >= 116,
    `one row of cards: the text 18 after the picture to the card's inset, its title the text's width, 16 px 650, the controls 6 under the grey line, the card 116 high at least (${JSON.stringify(card)})`);
// A card whose text holds links of its own (H8; Manhwara's search results): the picture and the title
// each a link, standing where a card's a.hk-row-main puts them, picked or not; its end where a card's
// is, at one place down the list. Under the pointer on the picture, the title in the accent; a link
// of its own goes where it leads, not to the series.
const linkedOf = `JSON.stringify((() => { const cards = [...document.querySelectorAll('#stage .hk-card-list > .hk-card')].filter(c => c.checkVisibility()), c = cards[0], R = e => e.getBoundingClientRect(), at = (e, x = R(c).left) => Math.round((R(e).left - x) * 10) / 10;
    const pic = c.querySelector('.hk-picture'), text = c.querySelector('.hk-row-text'), title = text.firstElementChild, end = c.querySelector('.app-card-end');
    return { picture: at(pic), size: Math.round(R(pic).width) + 'x' + Math.round(R(pic).height), title: at(title), end: Math.round((R(c).right - R(end).right) * 10) / 10,
        ends: new Set(cards.map(x => Math.round(R(x.querySelector('.app-card-end')).left * 10))).size, opener: pic.tagName + '/' + title.tagName,
        links: text.querySelectorAll(':scope > .hk-secondary a').length, height: Math.round(R(c).height) }; })())`;
const linkedCards = {};
for (const picks of ['on', 'off']) {
    await onStage(`kind=cards&opens=on&picks=${picks}`); await settled();
    const plain = JSON.parse(await p.js(linkedOf));
    await onStage(`kind=cards&opens=on&links=on&picks=${picks}`); await settled();
    linkedCards[picks] = { plain, linked: JSON.parse(await p.js(linkedOf)) };
}
ok(Object.values(linkedCards).every(({ plain, linked }) => linked.picture === plain.picture && linked.title === plain.title && linked.end === plain.end && linked.size === '64x90'
    && linked.ends === 1 && linked.opener === 'A/A' && linked.links >= 1 && linked.height >= 116),
    `cards with links of their own: the picture and the title each a link, where a card's stand, picked or not; the end where a card's is, one place down the list (${JSON.stringify(linkedCards)})`);
const linkedPicture = await p.centre('#stage .hk-card > a.hk-picture');
await p.mouse('mouseMoved', linkedPicture.x, linkedPicture.y, 'none'); await eased();
const linkedHover = await p.js(`(() => { const probe = document.createElement('span'); probe.style.color = 'var(--accent)'; document.body.append(probe); const a = getComputedStyle(probe).color; probe.remove();
    return getComputedStyle(document.querySelector('#stage .hk-card > .hk-row-text > a:first-child')).color === a; })()`);
await p.mouse('mouseMoved', 1, 1, 'none'); await settled();
// A link inside the grey line (H9, rule 9's second exception): full ink among the muted words; under
// the pointer the accent and its underline.
const greyLink = '#stage .hk-card > .hk-row-text > .hk-secondary a';
const greyLinkLook = `(() => { const a = document.querySelector(${JSON.stringify(greyLink)}), s = getComputedStyle(a);
    const of = v => { const probe = document.createElement('span'); probe.style.color = 'var(' + v + ')'; a.parentElement.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; };
    return { colour: s.color === of('--text') ? 'ink' : s.color === of('--accent') ? 'accent' : s.color, line: s.textDecorationLine,
        around: getComputedStyle(a.parentElement).color === of('--text-muted') ? 'muted' : 'other' }; })()`;
const greyRest = await p.js(greyLinkLook);
const greyAt = await p.centre(greyLink);
await p.mouse('mouseMoved', greyAt.x, greyAt.y, 'none'); await settled();
const greyHover = await p.js(greyLinkLook);
await p.mouse('mouseMoved', 1, 1, 'none'); await settled();
ok(JSON.stringify([greyRest, greyHover]) === JSON.stringify([{ colour: 'ink', line: 'none', around: 'muted' }, { colour: 'accent', line: 'underline', around: 'muted' }]),
    `cards with links of their own: a link in the grey line in ink among the muted words, under the pointer the accent and underlined (${JSON.stringify([greyRest, greyHover])})`);
await p.click(greyLink); await settled();
const linkSaid = await p.js(`document.getElementById('said').textContent`);
await p.click('#stage .hk-card > .hk-row-text > a:first-child'); await settled();
const titleSaid = await p.js(`document.getElementById('said').textContent`);
ok(linkedHover && /^Went to: /.test(linkSaid) && /^Opened: /.test(titleSaid),
    `cards with links of their own: the title in the accent under the pointer on the picture; a link of its own goes where it leads (${linkSaid}), the title opens (${titleSaid})`);
// The continue buttons of a list: one width, what the widest needs, never under the app's 144; a
// button's words made longer widen all of them, none cut, in rows (the column, floor and width, at
// 1400 and at 520, where the columns stand at their floors once the words are longer), at a card's
// end and in a row of cards.
const goingOf = `JSON.stringify((() => { const b = [...document.querySelectorAll('#stage .hk-progress-button')].filter(x => x.checkVisibility());
    return { widths: [...new Set(b.map(x => Math.round(x.getBoundingClientRect().width * 10) / 10))], cut: b.filter(x => x.firstElementChild.scrollWidth > x.firstElementChild.clientWidth).length, n: b.length }; })())`;
const lengthen = `(() => { const s = document.querySelectorAll('#stage .hk-progress-button > span:first-child')[1]; s.textContent = 'Chapter 1042 of 1060'; })()`;
const going = {};
for (const [name, query, width] of [['rows', 'continue=on', 1400], ['narrow rows', 'continue=on', 520], ['cards', 'kind=cards&continue=on', 1400], ['one row', 'kind=cards&one-row=on&continue=on', 1400]]) {
    await onStage(query, width); await settled();
    const before = JSON.parse(await p.js(goingOf));
    await p.js(lengthen); await settled();
    going[name] = { before, after: JSON.parse(await p.js(goingOf)) };
}
ok(Object.values(going).every(({ before, after }) => before.n > 1 && before.widths.join() === '144' && after.n === before.n && after.widths.length === 1 && after.widths[0] > 144 && after.cut === 0 && before.cut === 0),
    `continue: a list's buttons one width, 144 as the app gives; one's words longer, all as wide as it needs, none cut, in rows, at their floors, at a card's end and in one row (${JSON.stringify(going)})`);
// A row of cards: every button as wide as the widest of the row needs, a card's past its line too
// (the cards drawn at 1400 need 144, one past them made longer more), none cut.
await onStage('kind=cards&one-row=on&continue=on&picks=off', 1400); await settled();
const rowGoingBefore = JSON.parse(await p.js(goingOf));
await p.js(`document.querySelector('#stage .hk-card-list > [data-hk-past] .hk-progress-button > span:first-child').textContent = 'Chapter 1042 of 1060'`); await settled();
const rowGoing = JSON.parse(await p.js(goingOf));
ok(rowGoingBefore.widths.join() === '144' && rowGoing.n === rowGoingBefore.n && rowGoing.n > 1 && rowGoing.widths.length === 1 && rowGoing.widths[0] > 144 && rowGoing.cut === 0,
    `continue: a card past a row's line made longer, the row's buttons as wide as it needs, one width past 144, none cut (${JSON.stringify({ before: rowGoingBefore, after: rowGoing })})`);
// A write into a card drawn measures the row again, and the cards past its line still count: the
// width stays the widest of them all, not the widest drawn (which a card coming into the line cut).
await p.js(`document.querySelector('#stage .hk-card-list .hk-card .hk-secondary').textContent = 'Read just now'`); await settled();
const rewritten = JSON.parse(await p.js(goingOf));
ok(rewritten.widths.join() === rowGoing.widths.join() && rewritten.widths[0] > 144 && rewritten.cut === 0,
    `continue: a write into a row of cards measures it again, the cards past its line counted, the width as before (${JSON.stringify({ before: rowGoing, after: rewritten })})`);
// The cards past the line drawn for the measure alone: as it returns they are past it again, before
// the grid's resize marks them (which would hide the fault from any later read).
const pastKept = JSON.parse(await p.js(`(async () => { const list = document.querySelector('#stage .hk-card-list'), count = () => list.querySelectorAll(':scope > [data-hk-past]').length;
    const { fitContinue } = await import(new URL('../web/columns.js', location)); const before = count(); fitContinue(list); return JSON.stringify({ before, after: count() }); })()`));
ok(pastKept.before > 0 && pastKept.after === pastKept.before, `continue: measuring a row of cards leaves those past its line undrawn (${JSON.stringify(pastKept)})`);
// A row of cards first seen before it is drawn (in a part not shown) is measured once it is: a copy
// of the row's, nothing written on it, put in hidden, then shown, so neither its cards being
// written nor the fonts measure it.
await p.js(`(() => { const list = document.querySelector('#stage .hk-card-list'), copy = list.cloneNode(true), wrap = document.createElement('div');
    copy.style.removeProperty('--hk-continue'); wrap.id = 'shown-later'; wrap.style.display = 'none'; wrap.append(copy); list.after(wrap); })()`);
await settled();
await p.js(`document.getElementById('shown-later').style.display = ''`); await settled();
const laterGoing = JSON.parse(await p.js(`JSON.stringify((() => { const b = [...document.querySelectorAll('#shown-later .hk-progress-button')].filter(x => x.checkVisibility());
    return { widths: [...new Set(b.map(x => Math.round(x.getBoundingClientRect().width * 10) / 10))], cut: b.filter(x => x.firstElementChild.scrollWidth > x.firstElementChild.clientWidth).length, n: b.length }; })())`));
ok(laterGoing.n === rowGoing.n && laterGoing.widths.join() === rowGoing.widths.join() && laterGoing.cut === 0,
    `continue: a row of cards first drawn after it is written, measured once drawn, as wide as the row's, none cut (${JSON.stringify(laterGoing)})`);

await finish();
