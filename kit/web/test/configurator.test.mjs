// The configurator (kit.html) and the catalogue behind it (web/options.js), in headless Chrome: every
// option a configurable part offers as built changes what its stage shows (a dead option fails),
// draws with no page error and passes the alignment check, one option at a time; the address holds
// the state and comes back from it; an option not allowed with the others is greyed and at its
// default; the side's controls move the address and the stage; the stage's width reaches the part.
// Usage: node kit/web/test/configurator.test.mjs. Exit status 1 when any check fails.

import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, wait } from '../../../checks/browser.mjs';
import { alignAudit, report } from '../../../checks/align.mjs';
import { partOf, valuesOf, isBuilt, whyNot, whyNotValue } from '../options.js';

const here = dirname(fileURLToPath(import.meta.url));
const port = 5300 + Math.floor(Math.random() * 400);
const server = spawn(process.execPath, [join(here, '..', 'tools', 'serve.mjs'), String(port)], { stdio: 'ignore' });
await wait(500);
const p = await launch({ width: 1400, height: 1000 });
const base = `http://localhost:${port}`;
let failures = 0;
const ok = (good, what) => { console.log((good ? 'ok    ' : 'FAIL  ') + what); if (!good) failures++; };
const until = async (expr, ms = 4000) => { for (let t = 0; t < ms; t += 100) { if (await p.js(expr)) return true; await wait(100); } return false; };
const resize = width => p.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });

// What the stage shows, as the eye would tell two states apart: each visible element's kind, place
// and size, its corners, ground and edge, and the words of each leaf. Class names are left out, so
// an option that only adds a class changes nothing here.
const seen = `[...document.querySelectorAll('#stage *')].filter(e => e.checkVisibility({ visibilityProperty: true }))
    .map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
        return e.localName + ':' + [r.x, r.y, r.width, r.height].map(Math.round).join(',') + ':' + [s.borderRadius, s.backgroundColor, s.borderColor].join(',')
            + (e.children.length ? '' : ':' + e.textContent.trim().slice(0, 24)); }).join('|')`;
// What an option needs before it shows: the stage acts or narrows first.
const before = { loading: { act: `document.getElementById('load')?.click()` }, drop: { width: 600 }, 'drop-at': { width: 850 } };

async function stage(part, picked, { width = 1400, act } = {}) {
    await resize(width);
    await p.open(`${base}/configurator/stage.html?` + new URLSearchParams({ part, ...picked }), 300);
    await until(`document.documentElement.dataset.ready === 'true'`);
    await wait(150);
    if (act) { await p.js(act); await wait(150); }
    return p.js(seen);
}

// 1. Every built value of every option, one at a time, against the same state at the default.
for (const id of ['list', 'pills', 'search']) {
    const part = partOf(id);
    const defaults = Object.fromEntries(part.options.map(o => [o.id, o.default]));
    for (const o of part.options) {
        for (const v of valuesOf(o).filter(v => v.id !== o.default && isBuilt(o, v) && isBuilt(o))) {
            // The options it needs, at the first value that allows it.
            const from = { ...defaults };
            for (const [other, allowed] of Object.entries(o.needs ?? {})) if (!allowed.includes(from[other])) from[other] = allowed[0];
            // And what the value itself needs, by the first of its sets.
            for (const [other, allowed] of Object.entries([v.needs ?? {}].flat()[0])) if (!allowed.includes(from[other])) from[other] = allowed[0];
            const to = { ...from, [o.id]: v.id };
            if (whyNot(o, to) || whyNotValue(v, to)) { ok(false, `${id}: ${o.id}=${v.id} is not allowed with what it needs`); continue; }
            const errorsBefore = p.errors.length;
            const a = await stage(id, from, before[o.id]);
            const b = await stage(id, to, before[o.id]);
            const audit = await p.js(alignAudit);
            ok(a !== b && p.errors.length === errorsBefore && audit.off.length === 0,
                `${id}: ${o.id}=${v.id} changes what the stage shows (${a === b ? 'nothing changed' : 'changed'}), no page error, ${audit.compared} pairs aligned`
                + (audit.off.length ? '\n' + report(audit.off) : '') + (p.errors.length > errorsBefore ? '\n' + p.errors.slice(errorsBefore).join('\n') : ''));
        }
    }
}
await resize(1400);

// 2. The address holds the state; an option not allowed with the others stays at its default, greyed.
const side = `(() => { const s = id => document.getElementById('opt-' + id);
    return JSON.stringify({ kind: s('kind').getAttribute('value'), views: s('views').hasAttribute('checked'), viewsGreyed: s('views').hasAttribute('disabled'),
        frame: document.querySelector('.kc-stage iframe').getAttribute('src'), tip: s('views').dataset.tip ?? '' }); })()`;
await p.open(`${base}/kit.html#list?kind=cards&views=on&one-line=on`, 1500);
const shown = JSON.parse(await p.js(side));
ok(shown.kind === 'cards' && shown.views && !shown.viewsGreyed && /kind=cards/.test(shown.frame) && /views=on/.test(shown.frame),
    `address: kit.html#list?kind=cards&views=on&one-line=on opens with those picked, on the side and the stage (${JSON.stringify(shown)})`);
await p.open(`${base}/kit.html#list?kind=box&views=on&one-line=on`, 300);
await p.reload(1500);
const boxed = JSON.parse(await p.js(side));
ok(boxed.kind === 'box' && !boxed.views && boxed.viewsGreyed && /views=off/.test(boxed.frame) && /keeps one kind/.test(boxed.tip),
    `address: a view switch on a list in a box is not here — off, greyed, saying why (${JSON.stringify(boxed)})`);

// 3. A control on the side moves the address and the stage; its reset arrow puts the default back.
await p.open(`${base}/kit.html#list`, 300);
await p.reload(1500);
await p.click('#opt-count button');
await until(`/count=on/.test(location.hash) && document.querySelector('.kc-stage iframe').contentDocument?.querySelector('#stage .hk-list-count')?.textContent === '24'`);
const counted = await p.js(`JSON.stringify({ hash: location.hash, count: document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .hk-list-count')?.textContent,
    markup: document.getElementById('kc-code').textContent.includes('hk-list-count'), focus: document.activeElement.closest('[data-option]')?.dataset.option })`);
ok(/"hash":"#list\?count=on".*"count":"24".*"markup":true.*"focus":"count"/.test(counted),
    `side: the count's switch writes count=on in the address, the stage shows 24 beside the heading, the markup has it, focus stays on it (${counted})`);
await p.click('hk-reset[for="opt-count"] button, hk-reset[for="opt-count"]');
await until(`location.hash === '#list'`);
ok(await p.js(`location.hash === '#list' && !document.getElementById('opt-count').hasAttribute('checked')`), 'side: the reset arrow puts the count back to its default, and the address with it');

// 4. The stage's width reaches the part: at 700 the column that drops out has gone.
await p.open(`${base}/kit.html#list?drop=on&w=700`, 300);
await p.reload(1800);
const narrow = await p.js(`(() => { const f = document.querySelector('.kc-stage iframe'), d = f.contentDocument;
    return JSON.stringify({ frame: Math.round(f.getBoundingClientRect().width), label: document.getElementById('kc-width').textContent,
        dropped: [...d.querySelectorAll('#stage .hk-drop')].every(e => !e.checkVisibility()) }); })()`);
ok(/"frame":698.*"label":"700 px wide".*"dropped":true/.test(narrow), `width: #list?drop=on&w=700 draws the stage 700 wide, the Updated column dropped out (${narrow})`);
await p.js(`document.querySelector('.kc-handle').focus()`);
await p.key('ArrowLeft', 8);
await until(`/w=600/.test(location.hash)`);
ok(await p.js(`/w=600/.test(location.hash) && document.getElementById('kc-width').textContent.startsWith('600')`), 'width: Shift+← on the handle narrows the stage by 100, into the address');
await p.key('ArrowRight', 8);
await p.key('ArrowRight', 8);
await until(`!/w=/.test(location.hash)`);
ok(await p.js(`!/w=/.test(location.hash) && document.getElementById('kc-width').textContent.endsWith('the full width')`), 'width: widened past the room it has, the stage is at the full width, and the address names no width');

// 5. The top bar and the frame around a stage.
const inStage = expr => p.js(`(() => { const d = document.querySelector('.kc-stage iframe').contentDocument; return ${expr}; })()`);
const opened = async hash => { await p.open(`${base}/kit.html${hash}`, 300); await p.reload(1500); await until(`document.querySelector('.kc-stage iframe')?.contentDocument?.readyState === 'complete'`); await wait(300); };
await opened('#themes');
ok(await p.js(`document.querySelector('[data-menu="kc-theme"] svg.hk-icon')?.childElementCount > 0`), 'top bar: the theme\'s button shows the opens-here sign');
await p.click('[data-menu="kc-theme"]'); await wait(300);
await p.js(`document.querySelector('#kc-theme [data-value]:nth-of-type(3)').click()`);
ok(await until(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('.kp-theme[aria-checked="true"] b')?.textContent === 'Deep Purple'`),
    'top bar: a theme chosen there is the one chosen on the Themes stage');
await p.js(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('.kp-theme').click()`);
ok(await until(`document.getElementById('kc-theme').getAttribute('value') === 'midnight'`), 'top bar: a theme chosen on the stage is the top bar\'s');
await opened('#motion');
await p.js(`document.querySelector('#kc-motion [data-value="slow"]').click()`);
ok(await until(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('#motion-levels [aria-checked="true"]')?.textContent === 'Slow'`),
    'top bar: the animations picked there are the Motion stage\'s');
await p.js(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('#motion-levels button').click()`);
ok(await until(`document.getElementById('kc-motion').getAttribute('value') === 'off'`), 'top bar: the animations picked on the stage are the top bar\'s');
await p.js(`document.querySelector('#kc-motion [data-value="normal"]').click()`);
const track = JSON.parse(await inStage(`JSON.stringify([d.getElementById('motion-track'), d.querySelector('.kp-motion-dot'), d.getElementById('motion-levels')].map(e => e.getBoundingClientRect()))`));
ok(Math.abs((track[0].top + track[0].bottom) - (track[1].top + track[1].bottom)) < 1 && track[0].top >= track[2].bottom,
    `motion stage: the moving box in the middle of its track, the track under the pills (${track.map(r => Math.round(r.top) + '–' + Math.round(r.bottom)).join(', ')})`);
await inStage(`d.getElementById('motion-track').click()`); await wait(1200);
const moved = JSON.parse(await inStage(`JSON.stringify([d.getElementById('motion-track'), d.querySelector('.kp-motion-dot')].map(e => e.getBoundingClientRect()))`));
ok(moved[0].width > 200 && moved[1].left > moved[0].left + moved[0].width / 2 && moved[1].right <= moved[0].right,
    `motion stage: the box moves to the track's far end, inside it (track ${Math.round(moved[0].left)}–${Math.round(moved[0].right)}, box ${Math.round(moved[1].left)}–${Math.round(moved[1].right)})`);
await opened('#chips');
const card = JSON.parse(await inStage(`JSON.stringify([d.querySelector('.kp-control:not([hidden])').getBoundingClientRect().width, d.querySelector('.kp').clientWidth])`));
ok(card[0] > card[1] - 40, `chips stage: the part's card as wide as the stage, not one column of the checks' page's grid (${card.map(Math.round)})`);
await opened('#panel');
await inStage(`d.querySelector('[data-menu="p-filter"]').click()`); await wait(400);
const room = JSON.parse(await inStage(`JSON.stringify({ frame: document.querySelector('.kc-stage iframe').offsetHeight, bottom: d.getElementById('p-filter').getBoundingClientRect().bottom, wanted: d.getElementById('p-filter').scrollHeight })`));
ok(room.frame >= 560 && room.bottom <= room.frame, `panel stage: tall enough for the panel it opens, which stands whole inside it (${JSON.stringify(room)})`);
await opened('#list');
// The page's scroll never moves the options: at the top, part way and at the end alike they stand
// one gap under the top bar and end inside the window.
const held = [];
for (const y of [0, 150, 99999]) {
    await p.js(`scrollTo(0, ${y})`); await wait(200);
    held.push(JSON.parse(await p.js(`JSON.stringify((() => { const b = document.querySelector('.kc-side-box').getBoundingClientRect(), s = document.getElementById('kc-side');
        return { y: scrollY, top: Math.round(b.top - document.querySelector('.kc-top').offsetHeight), bottom: Math.round(innerHeight - b.bottom), own: s.scrollHeight > s.clientHeight }; })())`)));
}
ok(held.every(h => h.top === 24 && h.bottom >= 0 && h.own) && held.at(-1).y > 0,
    `side: the options stay one gap under the top bar however far the page is scrolled, and scroll on their own (${JSON.stringify(held)})`);

// 6. A list with no head row, and the reset arrow on its control's open side.
await opened('#list?groups=on&head=none');
const headless = JSON.parse(await inStage(`JSON.stringify({ head: !!d.querySelector('#stage .hk-list-head'), groupAlls: d.querySelectorAll('#stage .hk-group-head [data-pick-all]').length,
    menu: !!d.querySelector('#stage .hk-list-tools .hk-sort-menu') })`));
ok(!headless.head && headless.groupAlls === 3 && headless.menu,
    `head row none: no head row, each group's heading line holds its pick-all, the sort by a menu over the list (${JSON.stringify(headless)})`);
await opened('#list?head=none');
const refused = JSON.parse(await p.js(`JSON.stringify({ head: !!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .hk-list-head'),
    greyed: document.querySelector('#opt-head [data-value="none"]')?.getAttribute('aria-disabled'), tip: document.querySelector('#opt-head [data-value="none"]')?.dataset.tip ?? '' })`));
ok(refused.head && refused.greyed === 'true' && /needs groups/.test(refused.tip),
    `head row none: in a list of one run with picking, it is not here — the head row kept, the value greyed saying why (${JSON.stringify(refused)})`);
await opened('#list?gap=24');
const arrow = JSON.parse(await p.js(`JSON.stringify((() => { const o = document.querySelector('[data-option="gap"]'), r = s => o.querySelector(s).getBoundingClientRect();
    return { name: r('.kc-option-name').left, pills: r('hk-segmented').left, pillsEnd: r('hk-segmented').right, arrow: r('hk-reset').left }; })())`));
ok(Math.abs(arrow.pills - arrow.name) < 1 && arrow.arrow >= arrow.pillsEnd,
    `side: pills set left under their name start at its edge, their reset arrow after them, on the open side (${JSON.stringify(arrow)})`);
const clear = JSON.parse(await p.js(`JSON.stringify((() => { const bar = document.querySelector('.kc-side-box hk-scrollbar').getBoundingClientRect().left;
    const over = [...document.querySelectorAll('#kc-side [data-option] *')].filter(e => e.checkVisibility() && e.getBoundingClientRect().right > bar + 0.5);
    return { bar, over: over.map(e => e.closest('[data-option]').dataset.option + ' ' + e.localName).slice(0, 5) }; })())`));
ok(clear.over.length === 0, `side: no option reaches under the side's own scrollbar (${JSON.stringify(clear)})`);

// 7. The badge, in its two places: on a row in the accent's tint, in the middle of the row; on a
// cover's corner in the accent itself, 8 in from its top right.
await opened('#badge');
const badges = JSON.parse(await inStage(`JSON.stringify((() => {
    const one = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { top: r.top, bottom: r.bottom, right: r.right, height: r.height, bg: s.backgroundColor, color: s.color }; };
    const row = d.querySelector('#stage .hk-row .hk-badge'), cover = d.querySelector('#stage .hk-cover .hk-badge');
    if (!row?.checkVisibility() || !cover?.checkVisibility()) return { shown: false };
    const r = row.closest('.hk-row').getBoundingClientRect(), c = cover.closest('.hk-cover').getBoundingClientRect();
    return { shown: true, row: one(row), cover: one(cover), rowMiddle: (r.top + r.bottom) / 2, coverTop: c.top, coverRight: c.right };
})())`));
ok(badges.shown && badges.row.height === 22 && badges.cover.height === 22
    && Math.abs((badges.row.top + badges.row.bottom) / 2 - badges.rowMiddle) < 1 && badges.row.bg !== badges.row.color && badges.cover.bg === badges.row.color
    && Math.abs(badges.cover.top - badges.coverTop - 8) < 1 && Math.abs(badges.coverRight - badges.cover.right - 8) < 1,
    `badge stage: on a row in the accent's tint, in its middle; on a cover the accent itself, 8 in from its corner (${JSON.stringify(badges)})`);
// Once seen, grey: the hairline's colour under the faint text's; in a button, 18 high and 11 px, in
// the button's middle, the button as high as one with none.
const more = JSON.parse(await inStage(`JSON.stringify((() => {
    const probe = d.createElement('span'); probe.style.cssText = 'background: var(--hairline); color: var(--text-faint)'; d.body.append(probe);
    const grey = getComputedStyle(probe), seen = d.querySelector('#stage .hk-badge.seen'), inButton = d.querySelector('#stage .hk-button .hk-badge');
    const plain = d.createElement('button'); plain.className = 'hk-button'; plain.textContent = 'Continue'; d.body.append(plain);
    if (!seen?.checkVisibility() || !inButton?.checkVisibility()) return { shown: false };
    const s = getComputedStyle(seen), b = inButton.getBoundingClientRect(), btn = inButton.closest('.hk-button').getBoundingClientRect();
    const out = { shown: true, seen: s.backgroundColor === grey.backgroundColor && s.color === grey.color, height: b.height, size: getComputedStyle(inButton).fontSize,
        off: Math.abs((b.top + b.bottom) / 2 - (btn.top + btn.bottom) / 2), button: btn.height, plain: plain.getBoundingClientRect().height };
    probe.remove(); plain.remove(); return out;
})())`));
ok(more.shown && more.seen && more.height === 18 && more.size === '11px' && more.off < 1 && more.button === more.plain,
    `badge stage: once seen, grey; in a button 18 high and 11 px, in its middle, the button as high as one without (${JSON.stringify(more)})`);
await p.open(`${base}/configurator/stage.html?part=badge`, 300); await until(`document.documentElement.dataset.ready === 'true'`);
const badgeAudit = await p.js(alignAudit);
ok(badgeAudit.off.length === 0, `badge stage: ${badgeAudit.compared} pairs aligned${badgeAudit.off.length ? '\n' + report(badgeAudit.off) : ''}`);

// 8. The pills: one row at a time, as picked; an option not allowed with the look is greyed and at
// its default; choosing another pill moves nothing and is said.
await opened('#pills?look=apart&widths=own');
const apart = JSON.parse(await p.js(`JSON.stringify({ row: document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage hk-segmented').className,
    rows: document.querySelector('.kc-stage iframe').contentDocument.querySelectorAll('#stage hk-segmented').length, hash: location.hash,
    value: document.getElementById('opt-widths').getAttribute('value'), greyed: document.querySelector('#opt-widths [data-value="own"]').getAttribute('aria-disabled'),
    tip: document.querySelector('#opt-widths [data-value="own"]').dataset.tip ?? '' })`));
ok(apart.rows === 1 && /\bhk-apart\b/.test(apart.row) && !/hk-own-widths/.test(apart.row) && apart.value === 'one' && apart.greyed === 'true' && /own word's width/.test(apart.tip),
    `pills: apart, one row on the stage; their widths are not here — at the default, greyed, saying why (${JSON.stringify(apart)})`);
for (const query of ['', 'look=apart&count=on&swatch=on', 'widths=own&count=on']) {
    await p.open(`${base}/configurator/stage.html?part=pills&${query}`, 300); await until(`document.documentElement.dataset.ready === 'true'`);
    const places = `JSON.stringify([...document.querySelectorAll('#stage hk-segmented > button')].map(b => { const r = b.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(n => Math.round(n * 10)); }))`;
    const was = await p.js(places);
    await p.click('#stage [data-value="planning"]'); await wait(200);
    const now = await p.js(places);
    const told = await p.js(`[document.querySelector('#stage [data-value="planning"]').getAttribute('aria-checked'), document.getElementById('said').textContent].join(' · ')`);
    ok(was === now && told === 'true · The row said change: planning', `pills ${query || 'at the defaults'}: Plan to read chosen, no pill moves, the change said (${told})`);
}

// 9. The search field: what the app does with the words is said under it; its × empties it.
await p.open(`${base}/configurator/stage.html?part=search&shape=pill`, 300); await until(`document.documentElement.dataset.ready === 'true'`);
await p.click('#stage input');
for (const k of 'moon') await p.key(k);
const typed = await p.js(`document.getElementById('said').textContent`);
await p.click('#stage .hk-search-clear'); await wait(150);
const cleared = await p.js(`JSON.stringify({ value: document.querySelector('#stage input').value, said: document.getElementById('said').textContent, focused: document.activeElement === document.querySelector('#stage input') })`);
ok(/^2 of 24 titles have “moon”$/.test(typed) && cleared === '{"value":"","said":"The whole library: 24 titles","focused":true}',
    `search stage: typing "moon" is said (${typed}); the × empties the field, the focus kept, the whole library said (${cleared})`);

// 10. From Manhwara's library rebuilt from the kit (2026-11-06).
const onStage = async (query, width = 1400) => { await resize(width); await p.open(`${base}/configurator/stage.html?part=list&${query}`, 300); await until(`document.documentElement.dataset.ready === 'true'`); await wait(150); };
// The list's top stands 16 above the head row — more than the 12 inside it — on one line or not.
for (const query of ['', 'one-line=on&filters=pills']) {
    await onStage(query);
    const gap = await p.js(`document.querySelector('#stage .hk-list-head').getBoundingClientRect().top - document.querySelector('#stage .hk-list-top').getBoundingClientRect().bottom`);
    ok(Math.abs(gap - 16) < 0.5, `list top: 16 above the head row${query ? ' (' + query + ')' : ''} (${gap})`);
}
// Under the app's own top bar, the head row sticks below it, its names never covered.
for (const [query, top] of [['head-top=on', 56], ['', 0]]) {
    await onStage(query);
    await p.js(`scrollTo(0, 500)`); await wait(200);
    const stuck = JSON.parse(await p.js(`JSON.stringify((() => { const h = document.querySelector('#stage .hk-list-head'), r = h.getBoundingClientRect(), hit = document.elementFromPoint(r.left + 60, r.top + r.height / 2);
        return { top: r.top, inHead: h.contains(hit), scrolled: scrollY }; })())`));
    ok(stuck.scrolled === 500 && Math.abs(stuck.top - top) < 0.5 && stuck.inHead, `head row: after a scroll of 500 it sticks at ${top}${query ? ', under the app\'s 56-high bar' : ''}, its names on top (${JSON.stringify(stuck)})`);
}
// Where the column drops out: under the list's own drop width, never above it.
for (const width of [850, 1050, 1300]) {
    for (const at of ['700', '900', '1100']) {
        await onStage(`drop=on&drop-at=${at}`, width);
        const d = JSON.parse(await p.js(`JSON.stringify({ w: document.getElementById('list').getBoundingClientRect().width, gone: [...document.querySelectorAll('#stage .hk-drop')].every(e => !e.checkVisibility()),
            tracks: getComputedStyle(document.querySelector('#stage .hk-row')).gridTemplateColumns.split(' ').length })`));
        ok(d.gone === d.w < +at && d.tracks === (d.gone ? 4 : 5), `drop at ${at}: a list ${Math.round(d.w)} wide ${d.gone ? 'drops' : 'keeps'} Updated, its track with it (${JSON.stringify(d)})`);
    }
}
// A row that opens its series: the picture and title a link, only as wide as they are; the pointer,
// the title in the accent under it; a click opens, the tick box still only picks; on a cover the
// picture keeps its ground and the title its weight.
await onStage('opens=on&picture=cover');
const opens = JSON.parse(await p.js(`JSON.stringify((() => { const a = document.querySelector('#stage .hk-row a.hk-row-main'), t = a.querySelector('.hk-row-text > :first-child'), cell = a.parentElement.getBoundingClientRect();
    const textRight = t.getBoundingClientRect().right;
    return { cursor: getComputedStyle(a).cursor, width: a.getBoundingClientRect().width, toText: a.getBoundingClientRect().right - textRight, weight: getComputedStyle(t).fontWeight, deco: getComputedStyle(a).textDecorationLine,
        accent: getComputedStyle(document.body).getPropertyValue('--accent') }; })())`));
const titleAt = await p.centre('#stage .hk-row a.hk-row-main .hk-row-text > :first-child');
await p.mouse('mouseMoved', titleAt.x, titleAt.y, 'none'); await wait(250);
const hovered = await p.js(`(() => { const probe = document.createElement('span'); probe.style.color = 'var(--accent)'; document.body.append(probe); const a = getComputedStyle(probe).color; probe.remove();
    return getComputedStyle(document.querySelector('#stage .hk-row a.hk-row-main .hk-row-text > :first-child')).color === a; })()`);
await p.click('#stage .hk-row a.hk-row-main .hk-row-text > :first-child'); await wait(150);
const openedSaid = await p.js(`document.getElementById('said').textContent`);
await p.click('#stage .hk-row .hk-check'); await wait(150);
const tickSaid = await p.js(`JSON.stringify({ said: document.getElementById('said').textContent, picked: document.getElementById('list').value.length })`);
ok(opens.cursor === 'pointer' && Math.abs(opens.toText) < 1 && opens.weight === '600' && opens.deco === 'none' && hovered && /^Opened: /.test(openedSaid) && /"picked":1/.test(tickSaid) && !/Opened/.test(tickSaid),
    `opens: the picture and title a link as wide as they are, the pointer, the title in the accent under it; a click opens (${openedSaid}), the tick box picks alone (${tickSaid}) ${JSON.stringify(opens)}`);
await onStage('opens=on&kind=covers');
const coverOpens = JSON.parse(await p.js(`JSON.stringify((() => { const pic = document.querySelector('#stage a.hk-cover-picture'), t = document.querySelector('#stage a.hk-cover-title'), probe = document.createElement('span');
    probe.style.background = 'var(--surface-high)'; document.body.append(probe); const ground = getComputedStyle(probe).backgroundColor; probe.remove();
    return { ground: getComputedStyle(pic).backgroundColor === ground, picCursor: getComputedStyle(pic).cursor, weight: getComputedStyle(t).fontWeight, line: getComputedStyle(t).lineHeight,
        clamp: getComputedStyle(t).webkitLineClamp, room: t.getBoundingClientRect().height, wide: t.getBoundingClientRect().width < t.closest('.hk-cover-card').getBoundingClientRect().width - 1 || t.scrollWidth >= t.clientWidth }; })())`));
ok(coverOpens.ground && coverOpens.picCursor === 'pointer' && coverOpens.weight === '600' && coverOpens.clamp === '2' && Math.abs(coverOpens.room - 36.4) < 0.2,
    `opens on covers: the picture a link keeping its ground, the title a link keeping its weight, two lines' room (${JSON.stringify(coverOpens)})`);
// On a picked cover the tick box and the badge share a middle.
await onStage('kind=covers');
await p.js(`document.getElementById('list').value = ['s1']`); await wait(200);
const mids = JSON.parse(await p.js(`JSON.stringify((() => { const c = document.querySelector('#stage [data-pick="s1"] .hk-cover'), m = e => { const r = c.querySelector(e).getBoundingClientRect(); return (r.top + r.bottom) / 2; };
    return { tick: m('.hk-check'), badge: m('.hk-badge') }; })())`));
const coverAudit = await p.js(alignAudit);
ok(Math.abs(mids.tick - mids.badge) < 0.5 && coverAudit.off.length === 0, `covers: a picked cover's tick box and badge share a middle (${JSON.stringify(mids)}), ${coverAudit.compared} pairs aligned${coverAudit.off.length ? '\n' + report(coverAudit.off) : ''}`);
// The empty line at one distance under the head row, whatever the list's kind.
const emptyAt = [];
for (const kind of ['page', 'cards', 'covers']) {
    await onStage(`kind=${kind}`);
    await p.js(`(() => { const i = document.querySelector('#stage .hk-search input'); i.value = 'no such words'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await wait(150);
    emptyAt.push(await p.js(`document.querySelector('#stage .hk-empty > p').getBoundingClientRect().top - document.querySelector('#stage .hk-list-head').getBoundingClientRect().bottom`));
}
ok(emptyAt.every(d => Math.abs(d - emptyAt[0]) < 0.5), `empty: the line at one distance under the head row over rows, cards and covers (${emptyAt.map(Math.round)})`);
await resize(1400);

ok(p.errors.length === 0, `no page errors${p.errors.length ? ':\n' + p.errors.join('\n') : ''}`);
await p.close();
server.kill();
console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
