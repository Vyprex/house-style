// The configurator (kit.html) and the catalogue behind it (web/options.js), in headless Chrome: every
// option a configurable part offers as built changes what its stage shows (a dead option fails),
// draws with no page error and passes the alignment check, one option at a time; the address holds
// the state and comes back from it; an option not allowed with the others is greyed and at its
// default; the side's controls move the address and the stage; the stage's width reaches the part;
// every part's page of kit.html itself passes the alignment check.
// Usage: node kit/web/test/configurator.test.mjs. Exit status 1 when any check fails.

import { existsSync, readFileSync } from 'node:fs';
import { alignAudit, report } from '../../../checks/align.mjs';
import { parts, partOf, valuesOf, orderOf, isBuilt, whyNot, whyNotValue, pickedOf } from '../options.js';
import { p, ok, base, until, settled, eased, slowed, resize, opened, onStage, finish } from './suite.mjs';
import { placedReader } from './placed.mjs';

// 0. Every built part drawn by a recipe (back the last, 11-26): kit.html loads one for each built
// part of the catalogue, none framed from the checks' page. First, as kit.html loads none without it.
const unrecipied = parts.filter(x => x.state === 'built' && !existsSync(new URL(`../../configurator/recipes/${x.id}.js`, import.meta.url))).map(x => x.id);
ok(unrecipied.length === 0, `configurator: every built part drawn by a recipe (${unrecipied.join(', ') || 'none without'})`);

// What the stage shows, as the eye would tell two states apart: each visible element's kind, place
// and size, its corners, ground (a drawn one too, as the slider's mark) and edge, and the words of
// each leaf. Class names are left out, so an option that only adds a class changes nothing here.
const seen = `[...document.querySelectorAll('#stage *')].filter(e => e.checkVisibility({ visibilityProperty: true }))
    .map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
        return e.localName + ':' + [r.x, r.y, r.width, r.height].map(Math.round).join(',') + ':' + [s.borderRadius, s.backgroundColor, s.backgroundImage, s.borderColor].join(',')
            + (e.children.length ? '' : ':' + e.textContent.trim().slice(0, 24)); }).join('|')`;
// What an option needs before it shows: the stage acts or narrows first.
const before = { loading: { act: `document.getElementById('load')?.click()` }, hide: { width: 440 }, gives: { width: 600 }, fold: { width: 600 }, lean: { width: 1000 },
    // A row picked with no ease on the stage: the bar coming and the picked row's tint would otherwise
    // be read at two points of their eases, and two states that are the same would differ.
    'bar-menu': { act: `(() => { document.head.insertAdjacentHTML('beforeend', '<style>#stage *, #stage *::before, #stage *::after { transition: none !important; }</style>');
        document.querySelector('#stage hk-picks').value = [document.querySelector('#stage [data-pick]').dataset.pick]; })()` },
    // The dialog opened by its button, with no ease, so both states are read at rest; the search's
    // popup too, where what it finds is drawn.
    ...Object.fromEntries(['close', 'width', 'top', 'empty', 'end', 'recent'].map(o => [o, { act: `(() => { document.head.insertAdjacentHTML('beforeend', '<style>#stage *, ::backdrop { transition: none !important; }</style>');
        document.querySelector('#stage [data-dialog]').click(); })()` }])),
    marked: { act: `(() => { const i = document.querySelector('#stage .hk-list-tools .hk-search input'); i.value = 'the'; i.dispatchEvent(new Event('input', { bubbles: true })); })()` } };

async function stage(part, picked, { width = 1400, act } = {}) {
    await onStage(String(new URLSearchParams(picked)), width, part);
    if (act) { await p.js(act); await settled(); }
    return p.js(seen);
}

// 1. Every built value of every option, one at a time, against the same state at the default. An
//    order of the app's own has a value for every choice of its items in every order, many alike at
//    one width: each item matters, switched off where it is on, put first where it is off (the
//    order itself is checked with its part).
const triedOf = o => (!o.order ? valuesOf(o) : orderOf(o, o.default).map(i => {
    const on = orderOf(o, o.default).filter(x => x.on).map(x => x.id);
    const id = i.on ? on.filter(x => x !== i.id).join('-') || 'none' : [i.id, ...on].join('-');
    return valuesOf(o).find(v => v.id === id);
}));
// 1b. What a part places (placed.mjs), read on every stage this loop draws, the stages of the parts
//     with no options, kit.html and the fixture.
const placed = placedReader(p);
for (const id of ['list', 'pills', 'search', 'button', 'field', 'answers', 'chips', 'setting', 'slider', 'dialog', 'topbar', 'rail', 'shell', 'icon-button', 'scrollbar']) {
    const part = partOf(id);
    const defaults = Object.fromEntries(part.options.map(o => [o.id, o.default]));
    for (const o of part.options) {
        for (const v of triedOf(o).filter(v => v.id !== o.default && isBuilt(o, v) && isBuilt(o))) {
            // The options it needs, at the first value that allows it.
            const from = { ...defaults };
            for (const [other, allowed] of Object.entries(o.needs ?? {})) if (!allowed.includes(from[other])) from[other] = allowed[0];
            // And what the value itself needs, by the first of its sets.
            for (const [other, allowed] of Object.entries([v.needs ?? {}].flat()[0])) if (!allowed.includes(from[other])) from[other] = allowed[0];
            const to = { ...from, [o.id]: v.id };
            if (whyNot(o, to) || whyNotValue(v, to)) { ok(false, `${id}: ${o.id}=${v.id} is not allowed with what it needs`); continue; }
            const errorsBefore = p.errors.length;
            const a = await stage(id, from, before[o.id]);
            await placed.take(`${id}:${new URLSearchParams(Object.entries(from).filter(([k, x]) => x !== defaults[k]))}`, id, pickedOf(part, k => from[k]));
            const b = await stage(id, to, before[o.id]);
            await placed.take(`${id}:${o.id}=${v.id}`, id, pickedOf(part, k => to[k]));
            const audit = await p.js(alignAudit);
            ok(a !== b && p.errors.length === errorsBefore && audit.off.length === 0,
                `${id}: ${o.id}=${v.id} changes what the stage shows (${a === b ? 'nothing changed' : 'changed'}), no page error, ${audit.compared} pairs aligned`
                + (audit.off.length ? '\n' + report(audit.off) : '') + (p.errors.length > errorsBefore ? '\n' + p.errors.slice(errorsBefore).join('\n') : ''));
        }
    }
}
for (const id of ['badge', 'notice', 'tick-boxes', 'switch', 'cycle', 'link', 'progress', 'stepper', 'colour', 'place-picker', 'setting-group', 'settings', 'panel', 'message', 'key-editor']) { await onStage('', 1400, id); await placed.take(`${id}:`, id, pickedOf(partOf(id), () => undefined)); }
await resize(1400);
await opened(''); await placed.take('kit.html');
await opened('#themes'); await placed.take('kit.html#themes');
await p.load(`${base}/web/test/fixture.html`); await p.drawn(); await placed.take('the fixture');
placed.verdict(ok);

// 2. The address holds the state; an option not allowed with the others stays at its default, greyed.
const side = `(() => { const s = id => document.getElementById('opt-' + id);
    return JSON.stringify({ kind: s('kind').getAttribute('value'), views: s('views').hasAttribute('checked'), viewsGreyed: s('views').hasAttribute('disabled'),
        frame: (d => d.location.pathname.slice(1) + d.location.search)(document.querySelector('.kc-stage iframe').contentDocument), tip: s('views').dataset.tip ?? '' }); })()`;
await opened('#list?kind=cards&views=on&one-line=on');
const shown = JSON.parse(await p.js(side));
ok(shown.kind === 'cards' && shown.views && !shown.viewsGreyed && /kind=cards/.test(shown.frame) && /views=on/.test(shown.frame),
    `address: kit.html#list?kind=cards&views=on&one-line=on opens with those picked, on the side and the stage (${JSON.stringify(shown)})`);
await opened('#list?kind=box&views=on&one-line=on');
const boxed = JSON.parse(await p.js(side));
ok(boxed.kind === 'box' && !boxed.views && boxed.viewsGreyed && /views=off/.test(boxed.frame) && /keeps one kind/.test(boxed.tip),
    `address: a view switch on a list in a box is not here — off, greyed, saying why (${JSON.stringify(boxed)})`);

// 3. A control on the side moves the address and the stage; its reset arrow puts the default back.
await opened('#list');
await p.click('#opt-count button');
await until(`/count=on/.test(location.hash) && document.querySelector('.kc-stage iframe').contentDocument?.querySelector('#stage .hk-list-count')?.textContent === '24'`);
const counted = await p.js(`JSON.stringify({ hash: location.hash, count: document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .hk-list-count')?.textContent,
    markup: document.getElementById('kc-code').textContent.includes('hk-list-count'), focus: document.activeElement.closest('[data-option]')?.dataset.option })`);
ok(/"hash":"#list\?count=on".*"count":"24".*"markup":true.*"focus":"count"/.test(counted),
    `side: the count's switch writes count=on in the address, the stage shows 24 beside the heading, the markup has it, focus stays on it (${counted})`);
await p.click('hk-reset[for="opt-count"] button, hk-reset[for="opt-count"]');
await until(`location.hash === '#list'`);
ok(await p.js(`location.hash === '#list' && !document.getElementById('opt-count').hasAttribute('checked')`), 'side: the reset arrow puts the count back to its default, and the address with it');

// 4. The stage's width reaches the part: at 440 the list is too narrow for every column at its
// floor, 12 apart, beside its longest title, and the first to hide, Updated, has gone, Status not.
await opened('#list?w=440');
const narrow = await p.js(`(() => { const f = document.querySelector('.kc-stage iframe'), d = f.contentDocument, shown = r => [...d.querySelectorAll('#stage [data-hk-hide="' + r + '"]')].map(e => e.checkVisibility());
    return JSON.stringify({ frame: Math.round(f.getBoundingClientRect().width), label: document.getElementById('kc-width').textContent,
        hidden: shown(1).length > 0 && shown(1).every(v => !v), kept: shown(2).length > 0 && shown(2).every(v => v) }); })()`);
ok(/"frame":440.*"label":"Custom · 440 px".*"hidden":true,"kept":true/.test(narrow), `width: #list?w=440 draws the stage 440 wide, Updated hidden and Status kept (${narrow})`);
// The handle, from 500.
await opened('#list?w=500');
await p.js(`document.querySelector('.kc-handle').focus()`);
await p.key('ArrowLeft', 8);
await until(`/w=400/.test(location.hash)`);
ok(await p.js(`/w=400/.test(location.hash) && document.getElementById('kc-width').textContent === 'Custom · 400 px'`), 'width: Shift+← on the handle narrows the stage by 100, into the address');
for (let i = 0; i < 4; i++) await p.key('ArrowRight', 8);
await until(`!/w=/.test(location.hash)`);
ok(await p.js(`!/w=/.test(location.hash) && document.getElementById('kc-width').textContent.startsWith('Full width · ')`), 'width: widened past the room it has, the stage is at the full width, and the address names no width');

// 5. The top bar and the frame around a stage.
const inStage = expr => p.js(`(() => { const d = document.querySelector('.kc-stage iframe').contentDocument; return ${expr}; })()`);
// The stage is a document of its own, with its own transitions: after an act in it, what a check
// reads of a place that eases (the moving box, a panel just opened) is where it ends.
const stageEased = async () => { await p.drawn(); await until(`document.querySelector('.kc-stage iframe').contentDocument.getAnimations().every(a => a.playState !== 'running' || a.effect?.getComputedTiming().endTime === Infinity)`); };
await opened('#themes');
ok(await p.js(`document.querySelector('[data-menu="kc-theme"] svg.hk-icon')?.childElementCount > 0`), 'top bar: the theme\'s button shows the opens-here sign');
await p.click('[data-menu="kc-theme"]'); await settled();
await p.js(`document.querySelector('#kc-theme [data-value]:nth-of-type(3)').click()`);
ok(await until(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('hk-themes [role="radio"][aria-checked="true"] .hk-themes-name')?.textContent === 'Deep Purple'`),
    'top bar: a theme chosen there is the one chosen on the Themes stage');
await p.js(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('hk-themes [role="radio"]').click()`);
ok(await until(`document.getElementById('kc-theme').getAttribute('value') === 'midnight'`), 'top bar: a theme chosen on the stage is the top bar\'s');
await opened('#motion');
await p.js(`document.querySelector('#kc-motion [data-value="slow"]').click()`);
ok(await until(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('#app-motion-levels [aria-checked="true"]')?.textContent === 'Slow'`),
    'top bar: the animations picked there are the Motion stage\'s');
await p.js(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('#app-motion-levels button').click()`);
ok(await until(`document.getElementById('kc-motion').getAttribute('value') === 'off'`), 'top bar: the animations picked on the stage are the top bar\'s');
ok(await p.js(`JSON.parse(localStorage.getItem('house-kit.motion') ?? 'null')?.level === 'off'`), 'motion stage: the animations picked there kept');
await p.js(`document.querySelector('#kc-motion [data-value="normal"]').click()`);
const track = JSON.parse(await inStage(`JSON.stringify([d.getElementById('app-motion-track'), d.querySelector('.app-motion-dot'), d.getElementById('app-motion-levels')].map(e => e.getBoundingClientRect()))`));
ok(Math.abs((track[0].top + track[0].bottom) - (track[1].top + track[1].bottom)) < 1 && track[0].top >= track[2].bottom,
    `motion stage: the moving box in the middle of its track, the track under the pills (${track.map(r => Math.round(r.top) + '–' + Math.round(r.bottom)).join(', ')})`);
// At its end, 8 from the track's edge as at its start: past the middle alone was true a fifth of the
// way into the ease, so a read that did not wait for the stage could still pass.
const unslow = await slowed(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('.app-motion-dot')`); // the read that needs stageEased() (waits.mjs)
await inStage(`d.getElementById('app-motion-track').click()`); await stageEased();
const moved = JSON.parse(await inStage(`JSON.stringify([d.getElementById('app-motion-track'), d.querySelector('.app-motion-dot')].map(e => e.getBoundingClientRect()))`));
await unslow();
ok(moved[0].width > 200 && Math.abs(moved[0].right - 8 - moved[1].right) < 0.5,
    `motion stage: the box moves to the track's far end, 8 from it (track ${Math.round(moved[0].left)}–${Math.round(moved[0].right)}, box ${Math.round(moved[1].left)}–${Math.round(moved[1].right)})`);
// The speed one row as any setting (H9, item 16): the group's first, its name at the row's start, the
// pills at its end with the reset arrow before them, the kinds' four rows under it in the group; at
// Normal the arrow away, off it shown, and pressed it puts Normal back on the stage and the top bar.
const speed = JSON.parse(await inStage(`(() => { const s = d.getElementById('app-motion-levels'), row = s.closest('.hk-setting-row'), g = s.closest('.hk-setting-group'), r = e => e?.getBoundingClientRect() ?? {};
    return JSON.stringify({ row: r(row), pills: r(s), arrow: r(row.querySelector('hk-reset')), label: r(row.querySelector('.hk-setting-label')), away: !!row.querySelector('hk-reset button')?.classList.contains('away'),
        first: g?.querySelector('.hk-setting-row') === row, kinds: g?.querySelectorAll('.hk-setting-row hk-switch[data-kind]').length }); })()`));
ok(speed.first && speed.kinds === 4 && Math.abs(speed.pills.right - speed.row.right) < 0.5 && speed.arrow.right <= speed.pills.left + 0.5
    && Math.abs(speed.label.left - speed.row.left) < 0.5 && speed.label.right <= speed.arrow.left + 0.5 && speed.away,
    `motion stage: the speed one row, name at its start, the arrow and pills at its end, the kinds under it (${JSON.stringify({ ...speed, row: Math.round(speed.row.left) + '–' + Math.round(speed.row.right), pills: Math.round(speed.pills.left) + '–' + Math.round(speed.pills.right), arrow: Math.round(speed.arrow.left) + '–' + Math.round(speed.arrow.right), label: Math.round(speed.label.left) + '–' + Math.round(speed.label.right) })})`);
await p.js(`document.querySelector('#kc-motion [data-value="slow"]').click()`);
ok(await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('hk-reset[for="app-motion-levels"] button:not(.away)')`), 'motion stage: off Normal, the speed\'s reset arrow shown');
await inStage(`d.querySelector('hk-reset[for="app-motion-levels"] button')?.click()`);
ok(await until(`document.getElementById('kc-motion').getAttribute('value') === 'normal' && document.querySelector('.kc-stage iframe').contentDocument.getElementById('app-motion-levels').value === 'normal'`),
    'motion stage: the speed\'s reset arrow puts Normal back, there and on the top bar');
// The kinds (H7): one switched off on the stage is the stage's and the top bar's, and stays so as a
// level is picked on the top bar; under Off the switches are held off.
const roots = `JSON.stringify([document, document.querySelector('.kc-stage iframe').contentDocument].map(d => d.documentElement.dataset.motion + ':' + d.documentElement.dataset.motionOff))`;
const fadesSwitch = `d.querySelector('hk-switch[data-kind="fades"]')`;
await inStage(`${fadesSwitch}.querySelector('button').click()`);
ok(await until(`${roots} === '["normal:fades","normal:fades"]'`), `motion stage: fades switched off there, off on the stage and the top bar (${await p.js(roots)})`);
await p.js(`document.querySelector('#kc-motion [data-value="slow"]').click()`);
ok(await until(`${roots} === '["slow:fades","slow:fades"]'`) && await inStage(`!${fadesSwitch}.checked`),
    `motion stage: a level picked on the top bar, fades stay off (${await p.js(roots)})`);
await p.js(`document.querySelector('#kc-motion [data-value="off"]').click()`);
ok(await until(`[...document.querySelector('.kc-stage iframe').contentDocument.querySelectorAll('hk-switch[data-kind]')].every(s => s.hasAttribute('disabled'))`),
    'motion stage: under Off every kind\'s switch is held off');
await p.js(`document.querySelector('#kc-motion [data-value="normal"]').click()`);
await inStage(`${fadesSwitch}.querySelector('button').click()`);
ok(await until(`${roots} === '["normal:","normal:"]'`), `motion stage: fades switched on again (${await p.js(roots)})`);
// The system's reduced motion starts the animations at Off until one is chosen; a choice is kept over it.
const levels = `JSON.stringify([document.getElementById('kc-motion').getAttribute('value'), ...[document, document.querySelector('.kc-stage iframe').contentDocument].map(d => d.documentElement.dataset.motion)])`;
await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
const resetTo = `d.getElementById('app-motion-levels').getAttribute('default')`, plainResetTo = await inStage(resetTo);
await p.js(`localStorage.removeItem('house-kit.motion')`);
await opened('#motion');
const reduced = await p.js(levels), reducedResetTo = await inStage(resetTo);
await p.js(`document.querySelector('#kc-motion [data-value="normal"]').click()`);
await opened('#motion');
const chosen = await p.js(levels);
await p.send('Emulation.setEmulatedMedia', { features: [] });
ok(reduced === '["off","off","off"]' && chosen === '["normal","normal","normal"]',
    `motion: the system asking for reduced motion, the animations start at Off; Normal chosen, kept over it (${reduced} ${chosen})`);
ok(plainResetTo === 'normal' && reducedResetTo === 'off', `motion stage: Speed's reset arrow puts back the starting level, Off under reduced motion (H9; ${plainResetTo}, ${reducedResetTo})`);
await opened('#panel');
await inStage(`d.querySelector('[data-menu="app-filters"]')?.click()`); await stageEased();
const room = JSON.parse(await inStage(`JSON.stringify({ frame: document.querySelector('.kc-stage iframe').offsetHeight, bottom: d.getElementById('app-filters')?.getBoundingClientRect().bottom ?? Infinity, wanted: d.getElementById('app-filters')?.scrollHeight })`));
ok(room.frame >= 560 && room.bottom <= room.frame, `panel stage: tall enough for the panel it opens, which stands whole inside it (${JSON.stringify(room)})`);
await opened('#list');
// The page never scrolls; each column scrolls on its own: the parts, the stage's, the options. The
// side's column stands from the bar to the window's foot.
await p.js(`scrollTo(0, 99999)`); await settled();
const held = JSON.parse(await p.js(`JSON.stringify((() => { const b = document.querySelector('.kc-side-box').getBoundingClientRect(), own = e => e.scrollHeight > e.clientHeight;
    return { y: scrollY, page: document.scrollingElement.scrollHeight - innerHeight, top: Math.round(b.top - document.querySelector('.kc-top').offsetHeight), bottom: Math.round(innerHeight - b.bottom),
        side: own(document.getElementById('kc-side')), nav: own(document.getElementById('kc-nav')), work: getComputedStyle(document.querySelector('.kc-work')).overflowY }; })())`));
ok(held.y === 0 && held.page <= 0 && held.top === 0 && held.bottom === 0 && held.side && held.nav && held.work === 'auto',
    `frame: the page never scrolls, each column scrolls on its own, the side from the bar to the window's foot (${JSON.stringify(held)})`);
// The stage is the app's window: no taller than the window shows it, a long list scrolling inside
// it, so the selection bar, at a window's foot, stands in sight with the page at its top.
await p.js(`scrollTo(0, 0)`); await settled();
await inStage(`d.querySelector('#stage [data-pick] .hk-check').click()`); await stageEased();
const pinned = JSON.parse(await p.js(`JSON.stringify((() => { const f = document.querySelector('.kc-stage iframe'), r = f.getBoundingClientRect(), d = f.contentDocument,
    b = d.querySelector('hk-selection-bar:not([hidden])')?.getBoundingClientRect();
    return { frame: Math.round(r.bottom), window: innerHeight, scrolls: d.scrollingElement.scrollHeight > d.scrollingElement.clientHeight, bar: b ? Math.round(r.top + b.bottom) : null }; })())`));
await inStage(`d.querySelector('#stage [data-pick] .hk-check').click()`); await stageEased();
ok(pinned.frame <= pinned.window && pinned.scrolls && pinned.bar !== null && pinned.bar <= pinned.window,
    `list stage: no taller than the window, the list scrolling inside it, the selection bar in sight once a row is picked (${JSON.stringify(pinned)})`);

// 6. A list with no head row, and the reset arrow on its control's open side.
await opened('#list?groups=on&head=none&sort=menu-tools');
const headless = JSON.parse(await inStage(`JSON.stringify({ head: !!d.querySelector('#stage .hk-list-head'), groupAlls: d.querySelectorAll('#stage .hk-group-head [data-pick-all]').length,
    menu: !!d.querySelector('#stage .hk-list-tools .hk-sort-menu') })`));
ok(!headless.head && headless.groupAlls === 3 && headless.menu,
    `head row none: no head row, each group's heading line holds its pick-all, the sort by a menu over the list (${JSON.stringify(headless)})`);
const blank = await p.js(`document.getElementById('kc-code').textContent.split('\\n').findIndex(l => !l.trim())`);
ok(blank === -1, `head row none: the printed markup leaves no empty line where the head row would be (${blank === -1 ? 'none' : 'line ' + (blank + 1)})`);
await opened('#list?head=none');
const refused = JSON.parse(await p.js(`JSON.stringify({ head: !!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .hk-list-head'),
    greyed: document.querySelector('#opt-head [data-value="none"]')?.getAttribute('aria-disabled'), tip: document.querySelector('#opt-head [data-value="none"]')?.dataset.tip ?? '' })`));
ok(refused.head && refused.greyed === 'true' && /needs groups/.test(refused.tip),
    `head row none: in a list of one run with picking, it is not here — the head row kept, the value greyed saying why (${JSON.stringify(refused)})`);
await opened('#list?gap=12');
const arrow = JSON.parse(await p.js(`JSON.stringify((() => { const o = document.querySelector('[data-option="gap"]'), r = s => o.querySelector(s).getBoundingClientRect();
    return { name: r('.kc-option-name').left, pills: r('hk-segmented').left, pillsEnd: r('hk-segmented').right, arrow: r('hk-reset').left }; })())`));
ok(Math.abs(arrow.pills - arrow.name) < 1 && arrow.arrow >= arrow.pillsEnd,
    `side: pills set left under their name start at its edge, their reset arrow after them, on the open side (${JSON.stringify(arrow)})`);
const clear = JSON.parse(await p.js(`JSON.stringify((() => { const bar = document.querySelector('.kc-side-box hk-scrollbar').getBoundingClientRect().left;
    const over = [...document.querySelectorAll('#kc-side [data-option] *')].filter(e => e.checkVisibility() && e.getBoundingClientRect().right > bar + 0.5);
    return { bar, over: over.map(e => e.closest('[data-option]').dataset.option + ' ' + e.localName).slice(0, 5) }; })())`));
ok(clear.over.length === 0, `side: no option reaches under the side's own scrollbar (${JSON.stringify(clear)})`);
// The page's own regions by the house rule (H9): the parts column's bar and each tab's beside the
// stage are a side region's, shown while in use; the work column's, the main view, always.
const ownBars = await p.js(`['#kc-nav-col', '.kc-side-box .kc-pane', '.kc-work-col'].map(s => { const bars = [...document.querySelectorAll(s + ' > hk-scrollbar')];
    return bars.length + ':' + bars.filter(b => b.hasAttribute('side')).length; }).join(' ')`);
ok(/^1:1 ([2-9]):\1 1:0$/.test(ownBars), `side: the parts column's and the tabs' bars show only while in use, the work column's always (${ownBars})`);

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
// Amber (.warn): the amber on its tint; in a row's grey line 18 high and 11 px, the line as high as
// a grey line without one.
const amber = JSON.parse(await inStage(`JSON.stringify((() => {
    const probe = d.createElement('span'); probe.style.cssText = 'background: color-mix(in srgb, var(--warn) 12%, transparent); color: var(--warn)'; d.body.append(probe);
    const want = getComputedStyle(probe), warn = d.querySelector('#stage .hk-secondary .hk-badge.warn'), plain = d.querySelector('#stage .hk-secondary:not(:has(.hk-badge))');
    if (!warn?.checkVisibility() || !plain) return { shown: false };
    const s = getComputedStyle(warn), out = { shown: true, tint: s.backgroundColor === want.backgroundColor, ink: s.color === want.color,
        height: warn.getBoundingClientRect().height, size: s.fontSize, line: warn.parentElement.getBoundingClientRect().height, plain: plain.getBoundingClientRect().height };
    probe.remove(); return out;
})())`));
ok(amber.shown && amber.tint && amber.ink && amber.height === 18 && amber.size === '11px' && amber.line === amber.plain,
    `badge stage: amber on its tint; in a grey line 18 high and 11 px, the line as high as one without (${JSON.stringify(amber)})`);
// Green (.good) and red (.danger, H9): each on its own tint in its own colour. Outlined (.outlined):
// no ground, the strong hairline inside its height, the muted words at 600; 22 high, and small in a
// grey line 18, the line as high as one without.
const marked = JSON.parse(await inStage(`JSON.stringify((() => {
    const look = css => { const e = d.createElement('span'); e.style.cssText = css; d.body.append(e); const s = getComputedStyle(e), r = [s.backgroundColor, s.color, s.borderTopColor]; e.remove(); return r; };
    const [good, red] = ['good', 'danger'].map(k => look('background: color-mix(in srgb, var(--' + k + ') 12%, transparent); color: var(--' + k + ')'));
    const line = look('border-top: 1px solid var(--hairline-strong)')[2], muted = look('color: var(--text-muted)')[1];
    const one = e => { if (!e?.checkVisibility()) return null; const s = getComputedStyle(e); return { ground: s.backgroundColor, ink: s.color, edge: s.borderTopWidth + ' ' + s.borderTopColor, weight: s.fontWeight, height: e.getBoundingClientRect().height }; };
    const g = one(d.querySelector('#stage .hk-badge.good')), r = one(d.querySelector('#stage .hk-badge.danger')), small = d.querySelector('#stage .hk-secondary .hk-badge.small.outlined');
    const big = d.createElement('span'); big.className = 'hk-badge outlined'; big.textContent = 'from Asura'; d.getElementById('stage').append(big); const b = one(big); big.remove();
    const plain = d.querySelector('#stage .hk-secondary:not(:has(.hk-badge))');
    return { good: !!g && g.ground === good[0] && g.ink === good[1], danger: !!r && r.ground === red[0] && r.ink === red[1] && r.ground !== g.ground,
        outlined: [one(small), b].map(x => x && [x.ground, x.ink === muted, x.edge === '1px ' + line, x.weight, x.height].join()).join('|'),
        line: small?.parentElement.getBoundingClientRect().height, plain: plain?.getBoundingClientRect().height };
})())`));
ok(marked.good && marked.danger && marked.outlined === 'rgba(0, 0, 0, 0),true,true,600,18|rgba(0, 0, 0, 0),true,true,600,22' && marked.line === marked.plain,
    `badge stage: green and red each on its own tint; outlined with no ground, the strong hairline, the muted words at 600, 22 high and 18 small, its grey line as high as one without (${JSON.stringify(marked)})`);
await onStage('', 1400, 'badge');
const badgeAudit = await p.js(alignAudit);
ok(badgeAudit.off.length === 0, `badge stage: ${badgeAudit.compared} pairs aligned${badgeAudit.off.length ? '\n' + report(badgeAudit.off) : ''}`);

// 7b. The notice bar: four stacked at the stage's whole width, plain on the accent's tint, one
// amber and one red (H9); Answer says it is answered in place, the heading under them unmoved; the
// red one's Log in is said.
// Heights are read to a tenth: a bar still easing in is moved by a fraction, its box 40.0000038 high.
await opened('#notice');
const notices = () => inStage(`JSON.stringify((() => { const stage = d.querySelector('#stage .hk-heading').getBoundingClientRect(), bars = [...d.querySelectorAll('#stage .hk-notice')];
    const probe = d.createElement('span'); probe.style.background = 'var(--accent-soft)'; d.body.append(probe); const soft = getComputedStyle(probe).backgroundColor; probe.remove();
    return { n: bars.length, full: bars.every(b => Math.round(b.getBoundingClientRect().width) === Math.round(stage.width)), heights: bars.map(b => Math.round(b.getBoundingClientRect().height * 10) / 10).join(),
        soft: getComputedStyle(bars[0]).backgroundColor === soft, warn: bars[1]?.classList.contains('warn') && getComputedStyle(bars[1]).backgroundColor !== soft,
        danger: bars[2]?.classList.contains('danger') && ![soft, getComputedStyle(bars[1]).backgroundColor].includes(getComputedStyle(bars[2]).backgroundColor),
        words: bars[0]?.querySelector('.hk-notice-text').textContent, buttons: bars[0]?.querySelectorAll('.hk-button').length,
        heading: Math.round(d.querySelector('#stage .hk-heading').getBoundingClientRect().top), said: d.getElementById('said').textContent }; })())`).then(JSON.parse);
const noticed = await notices();
ok(noticed.n === 4 && noticed.full && noticed.heights === '40,40,40,40' && noticed.soft && noticed.warn && noticed.danger && noticed.buttons === 1,
    `notice stage: four bars, 40 high at the stage's whole width, plain on the accent's tint, one amber and one red (${JSON.stringify(noticed)})`);
await inStage(`d.getElementById('answer').click()`); await stageEased();
await inStage(`d.querySelector('#stage .hk-notice.danger .hk-button').click()`); await stageEased();
const answeredNotice = await notices();
ok(answeredNotice.words === 'Every sync question is answered.' && answeredNotice.buttons === 0 && answeredNotice.heights === noticed.heights && answeredNotice.heading === noticed.heading
    && answeredNotice.said === "The notice's Log in pressed",
    `notice stage: answered in place, its button gone, the heading under the bars unmoved; Log in said (${JSON.stringify(answeredNotice)})`);
await onStage('', 1400, 'notice');
const noticeAudit = await p.js(alignAudit);
ok(noticeAudit.off.length === 0, `notice stage: ${noticeAudit.compared} pairs aligned${noticeAudit.off.length ? '\n' + report(noticeAudit.off) : ''}`);

// 7c. A setting: beside, the gap's arrow before its pills on the name's line; stacked, the pills 8
// under the name at the row's width, the arrow at the name line's end and the value in words after
// the name on the slider's row (H8); the arrow puts the default back, said, in either.
const settingAt = () => inStage(`JSON.stringify((() => { const r = s => d.querySelector('#stage ' + s).getBoundingClientRect();
    const row = d.getElementById('app-gap').parentElement.getBoundingClientRect(), name = r('#app-gap-name'), pills = r('#app-gap'), arrow = r('hk-reset[for="app-gap"] button');
    return { arrowBefore: Math.round(pills.left - arrow.right), sameLine: Math.round(Math.abs(arrow.top + arrow.bottom - pills.top - pills.bottom) / 2), under: Math.round(pills.top - name.bottom),
        full: Math.round(row.width - pills.width), arrowEnd: Math.round(row.right - arrow.right), value: d.querySelector('#stage .hk-setting-value')?.textContent ?? '',
        shown: !d.querySelector('#stage hk-reset[for="app-gap"] button').classList.contains('away'), said: d.getElementById('said').textContent }; })())`).then(JSON.parse);
await opened('#setting');
const beside = await settingAt();
ok(beside.shown && beside.arrowBefore === 8 && beside.sameLine === 0 && beside.value === '', `setting stage: beside, the arrow 8 before the pills on their line (${JSON.stringify(beside)})`);
await opened('#setting?stacked=on');
const stackedStage = await settingAt();
ok(stackedStage.shown && stackedStage.under === 8 && stackedStage.full === 0 && stackedStage.arrowEnd === 0 && stackedStage.value === '1.2 GB kept now',
    `setting stage: stacked, the pills 8 under the name at the row's width, the arrow at the name line's end, the value in words (${JSON.stringify(stackedStage)})`);
await inStage(`d.querySelector('#stage hk-reset[for="app-gap"] button').click()`); await stageEased();
const stackedReset = await settingAt();
ok(!stackedReset.shown && stackedReset.said === 'Gap between pages said change: 8', `setting stage: the arrow puts the gap back and goes, said (${JSON.stringify(stackedReset)})`);
await onStage('stacked=on', 1400, 'setting');
const settingAudit = await p.js(alignAudit);
ok(settingAudit.off.length === 0, `setting stage: ${settingAudit.compared} pairs aligned${settingAudit.off.length ? '\n' + report(settingAudit.off) : ''}`);

// 7d. A slider: without words its figures and the cache typed in GB; with them, The end at 100 and
// the cache's stops, its value shown, not typed.
const sliderAt = () => inStage(`JSON.stringify((() => { const v = id => d.querySelector('#' + id + ' .hk-slider-value');
    return { read: v('app-read').value ?? v('app-read').textContent, cache: v('app-cache').localName === 'input' ? 'typed ' + v('app-cache').value : 'shown ' + v('app-cache').textContent }; })())`).then(JSON.parse);
await opened('#slider');
const figures = await sliderAt();
ok(figures.read === '100%' && figures.cache === 'typed 2 GB', `slider stage: without words, figures, the cache typed (${JSON.stringify(figures)})`);
await opened('#slider?word=on');
const worded = await sliderAt();
ok(worded.read === 'The end' && worded.cache === 'shown 2 GB', `slider stage: in words, The end, the cache a stop shown (${JSON.stringify(worded)})`);
// The mark: on both sliders with it, its place the default's (the cache's 1 at 1 GB of 1 to 10).
const marksAt = () => inStage(`JSON.stringify([...d.querySelectorAll('hk-slider')].map(s => s.hasAttribute('mark') ? s.querySelector('input[type="range"]').style.getPropertyValue('--hk-mark') : 'none'))`).then(JSON.parse);
const unmarkedStage = await marksAt();
await opened('#slider?mark=on');
const markedStage = await marksAt();
ok(unmarkedStage.join() === 'none,none' && markedStage.join() === '1,0', `slider stage: the mark on each track at its default with it, none without (${JSON.stringify({ unmarkedStage, markedStage })})`);

// 7h. H9's group B on their stages. Answers described (item 8): the words 600 over their detail, 2
// under them at their start, 12 px, nothing cut; padding 9 16 10.
const r6 = x => Math.round(x * 10) / 10;
await onStage('detail=under', 1400, 'answers');
const described = JSON.parse(await p.js(`(() => { const a = document.querySelector('#answer-now > .hk-answer'), w = a.querySelector(':scope > span:not(.hk-note)'), n = a.querySelector(':scope > .hk-note'), r = e => e.getBoundingClientRect(), s = getComputedStyle;
    const cut = [...document.querySelectorAll('#stage .hk-described > .hk-answer:not(.hk-own) > *')].filter(x => x.scrollWidth > x.clientWidth + 1).length;
    if (!w || !n) return JSON.stringify({ words: !!w, note: !!n }); // not described: the check fails, never throws
    return JSON.stringify({ weight: s(w).fontWeight, size: s(n).fontSize, under: r(n).top - r(w).bottom, start: r(n).left - r(w).left, cut, padding: s(a).padding }); })()`));
ok(described.weight === '600' && described.size === '12px' && Math.abs(described.under - 2) < 0.5 && Math.abs(described.start) < 0.5 && described.cut === 0 && described.padding === '9px 16px 10px',
    `answers stage: described, the words 600 over their detail, 2 under at their start, 12 px, none cut, padding 9 16 10 (${JSON.stringify({ ...described, under: r6(described.under), start: r6(described.start) })})`);
// Several at once (item 8): a group of checkboxes, the box 12 before the words and centred on the
// answer, on a line or described; the detail beside, 12 after the words; a press ticks one, its box
// then filled as a ticked one's, the answer picked in the accent's edge; Send says what is ticked.
const r6In = 'const r6 = x => Math.round(x * 10) / 10;';
const severalAt = `(() => { ${r6In} const b = [...document.querySelectorAll('#answer-several > [role="checkbox"]')], r = e => e.getBoundingClientRect();
    return JSON.stringify({ role: document.getElementById('answer-several')?.getAttribute('role'), checked: b.map(x => x.getAttribute('aria-checked')).join(),
        lines: b.map(x => { const box = r(x.querySelector(':scope > .hk-check')), words = r(x.querySelector('.hk-check + span')), n = x.querySelector(':scope > .hk-note'), note = n && r(n), under = !!x.closest('.hk-described');
            // Described, centred on its two lines (the padding 9 over 10 under); else on the answer.
            const [top, bottom] = note && under ? [words.top, note.bottom] : [r(x).top, r(x).bottom];
            // Beside, from where the words' text ends: their box stretches with its column.
            const text = document.createRange(); text.selectNodeContents(x.querySelector('.hk-check + span'));
            return [r6(words.left - box.right), r6((box.top + box.bottom) / 2 - (top + bottom) / 2), note && !under ? r6(note.left - text.getBoundingClientRect().right) : null]; }),
        grounds: b.map(x => getComputedStyle(x.querySelector('.hk-check')).backgroundColor), edges: b.map(x => getComputedStyle(x).borderColor),
        ticks: b.map(x => getComputedStyle(x.querySelector('.hk-tick')).opacity), said: document.getElementById('said').textContent }); })()`;
for (const q of ['several=on', 'several=on&detail=on', 'several=on&detail=under']) {
    await onStage(q, 1400, 'answers');
    const was = JSON.parse(await p.js(severalAt));
    await p.click('#answer-several > [role="checkbox"]:nth-child(2)'); await eased();
    await p.click('#answer-send'); await settled();
    const now = JSON.parse(await p.js(severalAt));
    ok(was.role === 'group' && was.checked === 'true,false,true' && now.checked === 'true,true,true' && was.lines.every(([gap, mid, beside]) => gap === 12 && Math.abs(mid) < 0.5 && (q === 'several=on&detail=on' ? beside === 12 : beside === null))
        && was.grounds[1] !== was.grounds[0] && now.grounds[1] === was.grounds[0] && was.ticks.join() === '1,0,1' && now.ticks[1] === '1' && now.edges[1] === was.edges[0] && was.edges[1] !== was.edges[0]
        && now.said === 'Sent: Chapters read, Score, Status',
        `answers stage (${q}): a group of checkboxes, the box 12 before the words, centred${q === 'several=on&detail=on' ? ', the detail 12 after them' : ''}; a press ticks Score as the ticked are drawn; Send says the three (${JSON.stringify({ was, now })})`);
}
// A setting doing nothing now (item 12): the gap's pills and arrow at 0.38, a press on them doing
// nothing; beside, its reason under the name, 12 px in the faint grey; stacked, at the name line's
// end, and no value in words; the row no higher than when it does something.
const offAt = `(() => { ${r6In} const row = document.getElementById('app-gap').closest('.hk-setting-row'), why = row.querySelector('.hk-setting-off'), name = document.getElementById('app-gap-name'), r = e => e?.getBoundingClientRect(), s = getComputedStyle;
    return JSON.stringify({ height: r(row).height, why: why?.textContent ?? '', inLabel: !!why?.closest('.hk-setting-label'), size: why && s(why).fontSize, faint: why && s(why).color,
        dim: [s(document.getElementById('app-gap')).opacity, s(row.querySelector('hk-reset')).opacity], value: document.getElementById('app-gap').value,
        under: why && r6(r(why).top - r(name).bottom), end: why && r6(r(row).right - r(why).right), sameLine: why && r6(Math.abs(r(why).top + r(why).bottom - r(name).top - r(name).bottom) / 2) }); })()`;
for (const stacked of ['off', 'on']) {
    await onStage(`stacked=${stacked}`, 1400, 'setting');
    const on = JSON.parse(await p.js(offAt));
    await onStage(`stacked=${stacked}&off=on`, 1400, 'setting');
    const off = JSON.parse(await p.js(offAt));
    const faint = await p.js(`(() => { const t = document.createElement('span'); t.style.color = 'var(--text-faint)'; document.body.append(t); const c = getComputedStyle(t).color; t.remove(); return c; })()`);
    await p.click('#app-gap button[data-value="0"]'); await settled();
    const pressed = JSON.parse(await p.js(offAt));
    const placed = stacked === 'on' ? off.end === 0 && off.sameLine === 0 && !off.inLabel
        : off.inLabel && off.size === '12px' && off.under >= 0 && off.under < 4;
    ok(off.why === 'Only in the strip' && off.dim.join() === '0.38,0.38' && pressed.value === '24' && off.faint === faint && Math.abs(off.height - on.height) < 0.5 && on.dim.join() === '1,1' && placed,
        `setting stage (stacked=${stacked}): doing nothing now, the pills and arrow at 0.38, a press doing nothing, the reason faint ${stacked === 'on' ? 'at the name line\'s end' : 'under the name, 12 px'}, the row's height kept (${JSON.stringify({ on, off, pressed: pressed.value, faint })})`);
}
// A tick box with words of its own (item 13): the box 12 before the words, centred on their line; a
// press on the line ticks and unticks it, said, the box filled while ticked; greyed, the box and
// words at 0.38, the grey line saying why at 1 under the words at their start, a press doing nothing.
await onStage('', 1400, 'tick-boxes');
const lineAt = `(() => { ${r6In} const r = e => e.getBoundingClientRect(), s = getComputedStyle, [a, b] = ['app-send-first', 'app-downloads-too'].map(id => document.getElementById(id));
    const look = l => { const box = l.querySelector('.hk-check'), words = l.querySelector('.hk-check + span'), note = l.querySelector('.hk-note');
        return { pressed: l.getAttribute('aria-pressed'), gap: r6(r(words).left - r(box).right), mid: r6(Math.abs(r(box).top + r(box).bottom - r(words).top - r(words).bottom) / 2), ground: s(box).backgroundColor,
            dim: [s(box).opacity, s(words).opacity, note ? s(note).opacity : ''], note: note ? [r6(r(note).top - r(words).bottom), r6(r(note).left - r(words).left)] : null }; };
    return JSON.stringify({ a: look(a), b: look(b), said: document.getElementById('said').textContent }); })()`;
const lineWas = JSON.parse(await p.js(lineAt));
await p.click('#app-send-first'); await eased();
const lineUn = JSON.parse(await p.js(lineAt));
await p.click('#app-downloads-too'); await settled();
const lineGreyed = JSON.parse(await p.js(lineAt));
ok(lineWas.a.pressed === 'true' && lineWas.a.gap === 12 && lineWas.a.mid === 0 && lineWas.a.dim.join() === '1,1,' && lineUn.a.pressed === 'false' && lineUn.a.ground !== lineWas.a.ground
    && lineUn.said === 'Send the 12 changes waiting first: unticked',
    `tick-boxes stage: a line of its own, the box 12 before the words on their line; a press unticks it, said (${JSON.stringify({ was: lineWas.a, now: lineUn.a, said: lineUn.said })})`);
ok(lineWas.b.dim.join() === '0.38,0.38,1' && lineWas.b.note?.[1] === 0 && lineWas.b.note?.[0] >= 0 && lineWas.b.note?.[0] < 4 && lineGreyed.b.pressed === 'false' && lineGreyed.said === lineUn.said,
    `tick-boxes stage: a line greyed, its box and words at 0.38, its grey line at 1 under the words saying why; a press does nothing (${JSON.stringify({ b: lineWas.b, pressed: lineGreyed.b.pressed, said: lineGreyed.said })})`);

// 7g. The controls drawn by a recipe as the checks' page drew them (11-25): the tick boxes one of
// each state, a press ticking one and saying so; the switch on, off its default with its arrow, a
// press saying it; the cycle button at Hold with no arrow, a press moving it to Toggle, its arrow
// showing, said, the second cycle with no arrow at all.
{
    await opened('#tick-boxes');
    const ticks = JSON.parse(await inStage(`(() => { const b = [...d.querySelectorAll('#stage .hk-check:not(.hk-in-control)')], was = b.map(x => x.getAttribute('aria-checked')).join();
        b[0]?.click(); return JSON.stringify({ was, now: b[0]?.getAttribute('aria-checked'), drawn: b.length === 3 && b.every(x => x.querySelector('svg.hk-tick path, svg.hk-tick polyline')), said: d.getElementById('said').textContent }); })()`));
    ok(ticks.was === 'false,true,mixed' && ticks.now === 'true' && ticks.drawn && /ticked/.test(ticks.said), `tick-boxes stage: off, on and some, a press ticks one, said (${JSON.stringify(ticks)})`);
    await opened('#switch');
    const sw = JSON.parse(await inStage(`(() => { const s = d.querySelector('#stage hk-switch'), arrow = () => !d.querySelector('#stage hk-reset > .hk-reset').classList.contains('away');
        const was = [s.checked, arrow()]; s.querySelector('button').click(); return JSON.stringify({ was, now: [s.checked, arrow()], said: d.getElementById('said').textContent }); })()`));
    ok(sw.was.join() === 'true,true' && sw.now.join() === 'false,false' && /switch said change: false/.test(sw.said), `switch stage: on, off its default with its arrow; a press turns it off at its default, said (${JSON.stringify(sw)})`);
    await opened('#cycle');
    const cy = JSON.parse(await inStage(`(() => { const [c, other] = d.querySelectorAll('#stage hk-cycle'), arrow = () => !d.querySelector('#stage hk-reset > .hk-reset').classList.contains('away');
        const was = [c.value, arrow()]; c.querySelector('button').click();
        return JSON.stringify({ was, now: [c.value, arrow()], said: d.getElementById('said').textContent, otherArrow: !!other.closest('.hk-setting-row').querySelector('hk-reset') }); })()`));
    ok(cy.was.join() === 'Hold,false' && cy.now.join() === 'Toggle,true' && /Push to talk said change: Toggle/.test(cy.said) && !cy.otherArrow,
        `cycle stage: at Hold with no arrow, a press moves to Toggle, its arrow shown, said; the second with none (${JSON.stringify(cy)})`);
    // The next five (11-26): links, a press on one within the app said, the page kept where it is;
    // progress at the share each says; the colour at its default, off it the arrow bringing it
    // back, said; the place picker at Bottom right, a press on Bottom centre at its default, the
    // row's value and the arrow following, said; the steppers, the chapters stepped, the week's.
    const drawn = `x => !!x?.querySelector('svg.hk-icon > *')`;
    await opened('#link');
    const ln = JSON.parse(await inStage(`(() => { const a = [...d.querySelectorAll('#stage a.hk-link')], all = d.querySelector('#stage a.hk-see-all'), out = a.find(x => x.target === '_blank'), hash = d.location.hash;
        a[0]?.click(); return JSON.stringify({ links: a.length, all: (${drawn})(all), out: (${drawn})(out), kept: d.location.hash === hash, said: d.getElementById('said').textContent }); })()`));
    ok(ln.links === 4 && ln.all && ln.out && ln.kept && /would open: Settings › Accounts$/.test(ln.said),
        `link stage: four links and See all, the one leaving with its ↗; a press within the app said, the page kept (${JSON.stringify(ln)})`);
    await opened('#progress');
    const pr = JSON.parse(await inStage(`(() => { const bars = [...d.querySelectorAll('#stage .hk-progress')], fill = b => getComputedStyle(b.firstElementChild).backgroundColor;
        const rings = [...d.querySelectorAll('#stage hk-ring')], rank = d.querySelector('#stage .hk-rank');
        return JSON.stringify({ shares: bars.map(b => Math.round(100 * b.firstElementChild.getBoundingClientRect().width / b.getBoundingClientRect().width)), halted: bars.length === 2 && fill(bars[0]) !== fill(bars[1]),
            rings: rings.map(r => (r.hasAttribute('halted') ? 'halted ' : '') + !!r.querySelector('.hk-ring-fill')?.getAttribute('stroke-dasharray')), rank: Math.round(rank?.getBoundingClientRect().width ?? 0),
            small: rings.filter(r => r.matches('.small')).map(r => { const f = r.querySelector('.hk-ring-fill'), w = getComputedStyle(r.parentElement).color;
                return [Math.round(r.getBoundingClientRect().width), Math.round(r.getBoundingClientRect().height), f && getComputedStyle(f).stroke === w].join(); }),
            words: rings.filter(r => r.matches('.small')).map(r => getComputedStyle(r.parentElement).color) }); })()`));
    // The small rings (H9): 16 in their line of words, filled in its colour, grey and amber apart.
    ok(pr.shares.join() === '42,70' && pr.halted && pr.rings.join() === 'true,halted true,true,halted true' && pr.rank === 60
        && pr.small.join('|') === '16,16,true|16,16,true' && pr.words.length === 2 && pr.words[0] !== pr.words[1],
        `progress stage: the bars at 42 and 70, the halted one in its own colour; a ring and a ring halted; the ranked bar at half; two small rings 16 filled in their words' colour (${JSON.stringify(pr)})`);
    await opened('#colour');
    const co = JSON.parse(await inStage(`new Promise(done => { const c = d.querySelector('#stage hk-color'), r = d.querySelector('#stage hk-reset'), arrow = () => !!r && !r.querySelector('.hk-reset')?.classList.contains('away');
        const was = [c?.value, arrow(), !!c?.square]; c?.setAttribute('value', '#e86e6e');
        requestAnimationFrame(() => { const off = arrow(); r?.querySelector('button')?.click();
            done(JSON.stringify({ was, off, now: [c?.value, arrow()], said: d.getElementById('said').textContent })); }); })`));
    ok(co.was.join() === '#6e9be8,false,true' && co.off && co.now.join() === '#6e9be8,false' && /accent said change: #6e9be8/.test(co.said),
        `colour stage: the accent at its default with no arrow; off it the arrow brings it back, said (${JSON.stringify(co)})`);
    await opened('#place-picker');
    const pp = JSON.parse(await inStage(`(() => { const p = d.querySelector('#stage hk-place'), row = p?.closest('.hk-setting-row'), arrow = () => !row?.querySelector('hk-reset > .hk-reset')?.classList.contains('away');
        const at = () => [p?.value, row?.querySelector('.hk-setting-value')?.textContent, arrow()];
        const was = at(), six = p?.querySelectorAll('button[data-value]').length; p?.querySelector('button[data-value="bc"]')?.click();
        return JSON.stringify({ was, six, now: at(), said: d.getElementById('said').textContent }); })()`));
    ok(pp.was.join() === 'br,Bottom right,true' && pp.six === 6 && pp.now.join() === 'bc,Bottom centre,false' && /Label position said change: bc/.test(pp.said),
        `place-picker stage: six places, at Bottom right off its default; a press on Bottom centre, at its default, the row's value following, said (${JSON.stringify(pp)})`);
    await opened('#stepper');
    const stp = JSON.parse(await inStage(`(() => { const [c, w] = d.querySelectorAll('#stage hk-stepper'), raised = [c, w].every(s => s?.parentElement.classList.contains('app-raised'));
        const heading = s => s?.querySelector('.hk-stepper-heading')?.textContent, back = s => s?.querySelector('.hk-stepper-previous')?.getAttribute('aria-disabled') === 'true';
        const was = [heading(c), c?.items?.length, heading(w), back(w)]; c?.querySelector('.hk-stepper-next')?.click(); const chapter = [c?.value, d.getElementById('said').textContent];
        w?.querySelector('.hk-stepper-next')?.click();
        return JSON.stringify({ raised, was, chapter, week: [heading(w), back(w), d.getElementById('said').textContent] }); })()`));
    ok(stp.raised && stp.was.join() === 'Chapter 56,300,This week,true' && stp.chapter.join() === '57,The chapters said change: 57'
        && stp.week.join() === 'Next week,false,The weeks said step: 1',
        `stepper stage: on raised cards, chapter 56 of 300 stepped to 57, said; the week's with none before it, stepped to next week, said (${JSON.stringify(stp)})`);
    // And three more (11-26): icon buttons, Filter lit, Delete red, More small, Sync greyed, a press
    // said and a greyed one not, with the option all small; the group of settings on a page and in
    // a panel, each on a ground not its own, the shelves rewritten in a move's order, a switch said;
    // Settings, the section beside the side, its heading level with the title, a tab's press said
    // and not followed, a setting said.
    await opened('#icon-button');
    const ib = JSON.parse(await inStage(`(() => { const b = [...d.querySelectorAll('#stage .hk-icon-button')], by = l => b.find(x => x.getAttribute('aria-label') === l), hash = d.location.hash;
        const was = { drawn: b.every(x => (${drawn})(x)), lit: by('Filter')?.getAttribute('aria-pressed'), red: by('Delete')?.classList.contains('danger'), small: b.filter(x => x.classList.contains('small')).map(x => x.getAttribute('aria-label')) };
        by('Edit')?.click(); const edit = d.getElementById('said').textContent; by('Sync')?.click();
        return JSON.stringify({ n: b.length, was, edit, sync: d.getElementById('said').textContent, kept: d.location.hash === hash }); })()`));
    await onStage('small=on', 1400, 'icon-button');
    const ibSmall = await p.js(`[...document.querySelectorAll('#stage .hk-icon-button')].filter(x => !x.classList.contains('small')).length`);
    ok(ib.n === 6 && ib.was.drawn && ib.was.lit === 'true' && ib.was.red && ib.was.small.join() === 'More actions' && ib.edit === 'Pressed: Edit' && ib.sync === 'Pressed: Edit' && ibSmall === 0,
        `icon-button stage: six, Filter lit, Delete red, More actions small; Edit's press said, greyed Sync's not; with Smaller size all small (${JSON.stringify(ib)} ${ibSmall})`);
    await opened('#setting-group');
    const sg = JSON.parse(await inStage(`(() => { const bg = x => x && getComputedStyle(x).backgroundColor, [page, panel, shelves] = d.querySelectorAll('#stage .hk-setting-group');
        const grounds = [bg(page) !== bg(d.body), panel?.classList.contains('hk-in-layer') && bg(panel) !== bg(panel.parentElement) && bg(panel) !== bg(page)];
        const keys = () => [...(shelves?.querySelectorAll('.hk-row[data-key]') ?? [])].map(r => r.dataset.key).join();
        const was = keys(), order = ['new', 'continue', 'popular', 'added'];
        const restore = d.getElementById('app-restore'), shown = () => !!restore?.getBoundingClientRect().height, first = shown();
        shelves?.querySelector('hk-handle')?.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: order } })); const moved = [keys(), d.getElementById('said').textContent];
        const then = shown(); restore?.click(); const back = [keys(), shown()];
        d.getElementById('app-covers')?.querySelector('button')?.click();
        return JSON.stringify({ groups: d.querySelectorAll('#stage .hk-setting-group').length, grounds, was, moved, restore: [first, then, ...back], covers: d.getElementById('said').textContent }); })()`));
    ok(sg.groups === 3 && sg.grounds.every(Boolean) && sg.was === 'continue,new,popular,added' && sg.moved.join() === 'new,continue,popular,added,Shelves: new, continue, popular, added'
        && /^Larger covers said change: true$/.test(sg.covers),
        `setting-group stage: on a page and in a panel, each on a ground not its own; the shelves rewritten in a move's order, said; a switch said (${JSON.stringify(sg)})`);
    ok(sg.restore.join() === 'false,true,continue,new,popular,added,false',
        `setting-group stage: Restore at the heading's end only once the shelves are moved, a press putting them back (${JSON.stringify(sg.restore)})`);
    await opened('#settings');
    const st = JSON.parse(await inStage(`(() => { const r = s => d.querySelector('#stage ' + s)?.getBoundingClientRect(), side = r('.hk-settings-side'), section = r('.hk-settings-section'), hash = d.location.hash;
        const level = Math.abs((r('.hk-settings-side > .hk-title')?.top ?? -99) - (r('.hk-settings-section > .hk-heading')?.top ?? 99));
        const tabs = [...d.querySelectorAll('#stage .hk-tab')], current = tabs.filter(a => a.getAttribute('aria-current') === 'page').map(a => a.textContent);
        tabs[0]?.click(); const tab = [d.getElementById('said').textContent, d.location.hash === hash];
        d.getElementById('app-sg-cursor')?.querySelector('button')?.click();
        return JSON.stringify({ beside: !!side && !!section && section.left >= side.right, level: Math.round(level), tabs: tabs.length, current, groups: d.querySelectorAll('#stage .hk-settings-section > .hk-setting-group').length, tab, cursor: d.getElementById('said').textContent }); })()`));
    ok(st.beside && st.level === 0 && st.tabs === 3 && st.current.join() === 'Reader' && st.groups === 2 && st.tab.join() === 'The tab would open: Themes,true'
        && st.cursor === 'Hide the cursor said change: false',
        `settings stage: the section beside the side, its heading level with the title, Reader picked of three, two groups; a tab's press said, not followed; a setting said (${JSON.stringify(st)})`);
    // An action at the section heading's end (H9, item 11): its words ending with the groups' edge,
    // centred on the heading's line of 40, the first group where it stands without it; a press said.
    const oh = JSON.parse(await inStage(`(() => { const b = d.getElementById('app-reader-reset'), h = d.querySelector('#stage .hk-settings-section > .hk-heading'), g = d.querySelector('#stage .hk-settings-section > .hk-setting-group'), r = e => e.getBoundingClientRect();
        if (!b || !h || !g) return JSON.stringify({ missing: true });
        const words = d.createRange(); words.selectNodeContents(b.lastChild);
        const at = { end: Math.round((words.getBoundingClientRect().right - r(g).right) * 10) / 10, mid: Math.round(((r(b).top + r(b).bottom) - (r(h).top + r(h).bottom)) * 5) / 10, line: r(h).height, group: r(g).top };
        b.hidden = true; const without = r(g).top; b.hidden = false; b.click();
        return JSON.stringify({ ...at, moved: Math.round((at.group - without) * 10) / 10, said: d.getElementById('said').textContent }); })()`));
    ok(Math.abs(oh.end) <= 0.5 && Math.abs(oh.mid) <= 0.5 && oh.line === 40 && oh.moved === 0 && oh.said === 'Reset the reader pressed',
        `settings stage: an action at the heading's end, its words on the groups' edge, centred on its line of 40, moving nothing under it; a press said (${JSON.stringify(oh)})`);
    // The layers (11-26): the panel opened by Filters, Reading pressed, a press inside it said and
    // leaving it open, Esc closing it, said; the messages at the window's top, one at a time, Undo
    // said, a fault with its ×, gone with its part when the next is drawn in place; the key
    // editor's dialog 560 wide, five actions, Fullscreen with no key, a key removed and Reset all
    // to default said, a key it holds heard by the app, Done closing it, said.
    await opened('#panel');
    await inStage(`d.querySelector('#stage [data-menu="app-filters"]')?.click()`); await stageEased();
    const pn = JSON.parse(await inStage(`(() => { const panel = d.getElementById('app-filters'), chips = [...(panel?.querySelectorAll('hk-chips button') ?? [])];
        if (!panel) return JSON.stringify({ panel: null });
        const was = [panel.matches(':popover-open'), chips.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.textContent).join()];
        chips[1]?.click(); const chip = [panel.matches(':popover-open'), d.getElementById('said').textContent];
        d.body.dispatchEvent(new d.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        return JSON.stringify({ was, chip, closed: !panel.matches(':popover-open'), leave: d.getElementById('said').textContent }); })()`));
    ok(pn.was?.join() === 'true,Reading' && pn.chip?.join() === 'true,The chips said change: reading, planning' && pn.closed && /^The panel said leave: /.test(pn.leave),
        `panel stage: Filters opens it, Reading pressed; a press inside said, the panel left open; Esc closes it, said (${JSON.stringify(pn)})`);
    await opened('#message');
    const ms = JSON.parse(await inStage(`(() => { const m = () => [...d.querySelectorAll('.hk-message')], words = () => m().map(x => x.querySelector('.hk-message-text')?.textContent).join('|');
        d.getElementById('app-say-plain')?.click(); const plain = [words(), !!m()[0]?.querySelector('.hk-message-undo')];
        d.getElementById('app-say-undo')?.click(); const undo = [words(), !!m()[0]?.querySelector('.hk-message-undo')];
        m()[0]?.querySelector('.hk-message-undo')?.click(); const undone = [m().length, d.getElementById('said').textContent];
        d.getElementById('app-say-fault')?.click(); const fault = [m().length, m()[0]?.classList.contains('fault'), !!m()[0]?.querySelector('.hk-message-close')];
        return JSON.stringify({ plain, undo, undone, fault }); })()`));
    await p.js(`document.querySelector('#kc-nav a[href="#key-editor"]').click()`);
    await until(`document.documentElement.dataset.ready === 'true' && document.querySelector('#kc-nav a[aria-current]')?.hash === '#key-editor'`);
    ms.left = Number(await inStage(`d.querySelectorAll('.hk-message').length`));
    ok(ms.plain.join() === 'Link copied,false' && ms.undo.join() === 'Marked read: Solo Leveling, chapter 56,true' && ms.undone.join() === '0,Undone: Solo Leveling, chapter 56'
        && ms.fault.join() === '1,true,true' && ms.left === 0,
        `message stage: one at a time, Undo said; a fault with its ×, gone with its part when the next is drawn in place (${JSON.stringify(ms)})`);
    await inStage(`d.querySelector('#stage [data-dialog="app-keys"]')?.click()`); await stageEased();
    const ke = JSON.parse(await inStage(`(() => { const g = d.getElementById('app-keys'), said = () => d.getElementById('said').textContent, row = a => g.querySelector('.hk-keys-row[data-action="' + a + '"]');
        if (!g) return JSON.stringify({ was: {}, removed: [], reset: [], done: [] });
        const rows = [...g.querySelectorAll('.hk-keys-row')].map(r => r.dataset.action + ':' + r.querySelectorAll('.hk-key').length).join();
        const was = { open: g.open, width: g.offsetWidth, rows };
        d.body.dispatchEvent(new d.defaultView.KeyboardEvent('keydown', { key: 'h', code: 'KeyH', bubbles: true, cancelable: true })); const acted = said();
        row('controls')?.querySelector('.hk-key-remove')?.click(); const removed = [row('controls')?.querySelectorAll('.hk-key').length, /"controls":\\[\\]/.test(said())];
        d.getElementById('app-reset')?.click(); const reset = [row('controls')?.querySelectorAll('.hk-key').length, said()];
        d.getElementById('app-done')?.click();
        return JSON.stringify({ was, acted, removed, reset, done: [g.open, said()] }); })()`));
    ok(ke.was.open && ke.was.width === 560 && ke.was.rows === 'next:2,previous:2,controls:1,settings:1,fullscreen:0' && ke.acted === 'Acted on H'
        && ke.removed.join() === '0,true' && ke.reset.join() === '1,Shortcuts reset to default' && ke.done.join() === 'false,Shortcuts done',
        `key-editor stage: 560 wide, five actions, Fullscreen with no key; a key it holds heard by the app; one removed, then Reset all to default, said; Done closes it, said (${JSON.stringify(ke)})`);
    // The menu (11-26), its options on the side. As Choices: Sort's menu one of many, a pick said
    // and shown on its button; the row's actions, Sync greyed, Edit's press said; the status pickers,
    // one menu each kind, no counts. As Sorts, the sorts and their orders, a sort said with its
    // own order; Count greyed, as only a filter has one, and no status counted. A filter: Genres in three states and in columns
    // under no grey line, a second press leaving one out, said; Creator's names found as typed;
    // Length's slider writing its count, said; Type picking one, Novel greyed with its count of 0.
    const pickIn = (menu, value) => `d.querySelector('#${menu} [data-value="${value}"]')?.click()`;
    const saidNow = `d.getElementById('said').textContent`;
    await opened('#menu');
    const mn = JSON.parse(await inStage(`(() => { const r = [];
        r.push(d.querySelectorAll('#stage .app-place').length, d.getElementById('app-sort')?.hasAttribute('order'));
        ${pickIn('app-sort', 'title')}; r.push(${saidNow}, d.querySelector('[data-menu="app-sort"] [data-menu-value]')?.getAttribute('value'));
        const row = [...(d.getElementById('app-row')?.querySelectorAll('button') ?? [])];
        r.push(row.length, row.filter(b => b.getAttribute('aria-disabled') === 'true').map(b => b.textContent).join(), !!d.querySelector('[data-context-menu="app-row"]'));
        row[0]?.click(); r.push(${saidNow});
        r.push(d.querySelectorAll('#stage hk-status').length, d.querySelectorAll('#app-status .hk-count').length);
        return JSON.stringify(r); })()`));
    ok(mn.join('|') === '3|false|Sort said change: title|Title|5|Sync now|true|Pressed: Edit|4|0',
        `menu stage: as Choices, Sort's menu one of many, a pick said and on its button; the row's actions, Sync greyed, Edit said; four status pickers, no counts (${JSON.stringify(mn)})`);
    await opened('#menu?facets=sort&detail=on');
    const ms2 = JSON.parse(await inStage(`(() => { const m = d.getElementById('app-sort'), r = [m?.getAttribute('order'), m?.querySelectorAll(':scope > [data-orders]').length, !!d.querySelector('[data-menu="app-sort"] .hk-sort-sign')];
        ${pickIn('app-sort', 'title')}; r.push(${saidNow});
        r.push(d.querySelectorAll('#stage .hk-count').length);
        return JSON.stringify(r); })()`));
    ms2.push(await p.js(`document.getElementById('opt-detail')?.hasAttribute('disabled')`));
    ok(ms2.join('|') === 'descending|4|true|Sort said sort: title, ascending|0|true',
        `menu stage: as Sorts, four sorts with their orders, its button's sign; Title said in its own order; Count greyed, no status counted (${JSON.stringify(ms2)})`);
    await opened('#menu?facets=three&columns=on&field=on&own=on&detail=on');
    const mf = JSON.parse(await inStage(`(() => { const r = [[...d.querySelectorAll('#stage hk-filter')].map(f => f.getAttribute('label')).join()];
        const g = d.getElementById('app-genres');
        r.push(g?.getAttribute('facets'), g?.querySelectorAll('.hk-menu-columns > [data-value]').length, !g?.querySelector('.hk-menu-head'));
        ${pickIn('app-genres', 'action')}; r.push(${saidNow}); ${pickIn('app-genres', 'action')}; r.push(${saidNow});
        const i = d.querySelector('#app-creator input'); if (i) { i.value = 'kang'; i.dispatchEvent(new Event('input', { bubbles: true })); }
        r.push([...d.querySelectorAll('#app-creator .hk-menu-list [data-value]')].map(b => b.dataset.value).join());
        const s = d.querySelector('#app-length hk-slider'); s?.setAttribute('value', '120'); s?.dispatchEvent(new Event('input', { bubbles: true }));
        r.push(d.querySelector('#app-length [data-own] .hk-count')?.textContent, ${saidNow});
        return JSON.stringify(r); })()`));
    ok(mf.join('|') === 'Genres,Creator,Length|three|6|true|Genres said change: in action, out none|Genres said change: in none, out action|Kang Bo-ra,Kang Ji-hoon|94|Length said slide: 120',
        `menu stage: a filter, Genres in three states in columns under no grey line, a second press leaving one out, said; Creator's names found as typed; Length's slider writing its count, said (${JSON.stringify(mf)})`);
    await opened('#menu?facets=one&detail=on');
    const mo = JSON.parse(await inStage(`(() => { const t = d.getElementById('app-type'), novel = t?.querySelector('[data-value="novel"]');
        const r = [[...d.querySelectorAll('#stage hk-filter')].map(f => f.getAttribute('label')).join(), t?.getAttribute('facets'), novel?.getAttribute('aria-disabled'), novel?.querySelector('.hk-count')?.textContent];
        ${pickIn('app-type', 'manga')}; r.push(${saidNow});
        return JSON.stringify(r); })()`));
    ok(mo.join('|') === 'Type|one|true|0|Type said change: manga',
        `menu stage: Type picks one, Novel greyed with its count of 0, a pick said (${JSON.stringify(mo)})`);
    // The themes (11-26): the eight shipped presets, the one the top bar chose on; a card chosen said,
    // painting the stage, and through the browser's storage the page and its top bar; the top bar's
    // choice then the one on, on the stage.
    await opened('#themes');
    const accentOf = `getComputedStyle(d.documentElement).getPropertyValue('--accent').trim()`;
    const th = JSON.parse(await inStage(`(() => { const t = d.querySelector('#stage hk-themes'), cards = [...(t?.querySelectorAll('[role="radio"]') ?? [])];
        const r = [cards.length, cards.filter(c => c.getAttribute('aria-checked') === 'true').map(c => c.dataset.value).join(), ${accentOf}];
        t?.querySelector('[data-value="purple"]')?.click(); r.push(${saidNow}, ${accentOf});
        return JSON.stringify(r); })()`));
    th.push(await until(`document.getElementById('kc-theme').getAttribute('value') === 'purple'`));
    th.push(await p.js(`getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()`));
    await p.click('[data-menu="kc-theme"]'); await settled();
    await p.js(`document.querySelector('#kc-theme [data-value="midnight"]').click()`);
    th.push(await until(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage hk-themes [role="radio"][aria-checked="true"]')?.dataset.value === 'midnight'`));
    ok(th[0] === 8 && th[1] === 'midnight' && th[3] === 'Theme said change: purple' && th[4] !== th[2] && th[5] && th[6] === th[4] && th[7],
        `themes stage: eight presets, Midnight Blue on; Deep Purple chosen, said, painting the stage, the page and its top bar; the top bar's Midnight Blue then on, on the stage (${JSON.stringify(th)})`);
    // The colours (11-26): the fourteen tokens of the theme on, nine with a floor, each clearing it,
    // the accent's swatch the stage's accent; Deep Purple chosen on the top bar drawing them anew,
    // then Midnight Blue again.
    await opened('#colours');
    const swatchesNow = `(() => { const s = [...d.querySelectorAll('#stage .app-swatch')], a = d.querySelector('#stage [data-token="--accent"] code')?.textContent;
        return JSON.stringify([s.length, d.querySelectorAll('#stage .app-clears').length, d.querySelectorAll('#stage .app-short').length, a === '--accent ' + ${accentOf}, a]); })()`;
    const tk = [JSON.parse(await inStage(swatchesNow))];
    const themeOnTop = async id => { await p.click('[data-menu="kc-theme"]'); await settled(); await p.js(`document.querySelector('#kc-theme [data-value="${id}"]').click()`); };
    await themeOnTop('purple');
    tk.push(await until(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage [data-token="--accent"] code')?.textContent !== ${JSON.stringify(tk[0][4])}`));
    tk.push(JSON.parse(await inStage(swatchesNow)));
    await themeOnTop('midnight');
    ok(tk[0].slice(0, 4).join() === '14,9,0,true' && tk[1] && tk[2].slice(0, 4).join() === '14,9,0,true',
        `colours stage: fourteen tokens of the theme on, nine clearing their floors, the accent's the stage's; Deep Purple on the top bar drawing them anew (${JSON.stringify(tk)})`);
    // The type (11-26): ten steps, the eight named with a size and weight each set in them; the
    // counts in figures of one width, the one with .hk-figures alone, changing as the stage stands.
    await opened('#type');
    const ty = JSON.parse(await inStage(`(() => { const rows = [...d.querySelectorAll('#stage .app-scale > div')];
        const named = rows.map(r => [r.querySelector(':scope > code')?.textContent.match(/(\\d+) \\/ (\\d+)/), r.querySelector(':scope > span')]).filter(([m]) => m);
        const wrong = named.filter(([m, s]) => getComputedStyle(s).fontSize !== m[1] + 'px' || getComputedStyle(s).fontWeight !== m[2]).map(([m]) => m[0]);
        const even = d.getElementById('app-count-even'), plain = d.getElementById('app-count-plain');
        return JSON.stringify([rows.length, named.length, wrong.join(), even && getComputedStyle(even).fontVariantNumeric, plain && getComputedStyle(plain).fontVariantNumeric, even?.textContent]); })()`));
    ty.push(await until(`document.querySelector('.kc-stage iframe').contentDocument.getElementById('app-count-even')?.textContent !== ${JSON.stringify(ty[5])}`));
    ok(ty.slice(0, 5).join('|') === '10|8||tabular-nums|normal' && ty[6],
        `type stage: ten steps, the eight named set in their size and weight; the counts changing, in figures of one width with .hk-figures alone (${JSON.stringify(ty)})`);
    // Space and radii (11-26): seven bars, each as wide as its name, in the accent; three squares,
    // each rounded as its name; the radii under the steps.
    await opened('#space');
    const sp = JSON.parse(await inStage(`(() => { const [steps, radii] = d.querySelectorAll('#stage .app-measure');
        const px = el => parseFloat(el.querySelector('code').textContent.match(/(\\d+)(px)?$/)?.[1]);
        const bars = [...steps?.children ?? []].map(r => [r.querySelector('.app-space').getBoundingClientRect().width, px(r)]);
        const corners = [...radii?.children ?? []].map(r => [parseFloat(getComputedStyle(r.querySelector('.app-radius')).borderTopLeftRadius), px(r)]);
        const probe = d.body.appendChild(d.createElement('span')); probe.style.color = 'var(--accent)';
        const accent = getComputedStyle(probe).color; probe.remove();
        const filled = bars.length > 0 && [...steps.querySelectorAll('.app-space')].every(s => getComputedStyle(s).backgroundColor === accent);
        return JSON.stringify([bars.map(b => b[1]).join(), bars.filter(([w, n]) => Math.abs(w - n) > 0.5).length, corners.map(c => c[1]).join(), corners.filter(([r, n]) => r !== n).length,
            filled, radii && steps && radii.getBoundingClientRect().top - steps.getBoundingClientRect().bottom]); })()`));
    ok(sp.slice(0, 6).join('|') === '4,8,12,16,24,32,48|0|18,12,8|0|true|24',
        `space stage: seven steps 4 to 48, each bar as wide as its name, in the accent; three radii 18, 12, 8, each square rounded as its name; 24 under the steps (${JSON.stringify(sp)})`);
    // Icons and signs (11-26): every house icon drawn, in the order and with the names icons.js gives,
    // Lucide's under each, in columns 150 wide at least; an icon in a line of words 15 beside 13 px,
    // 14 beside 12, in their colour, 6 before them, the line no higher than one without.
    await opened('#icons');
    // icons.js defines an element as it loads, so its table is read as text: its names in its order.
    const lucideNames = JSON.parse(readFileSync(new URL('../icons.js', import.meta.url), 'utf8').match(/^export const lucideNames = (\{.*\});$/m)[1]), iconNames = Object.keys(lucideNames);
    const ic = JSON.parse(await inStage(`(() => { const tiles = [...d.querySelectorAll('#stage .app-icons > div')];
        const drawn = tiles.filter(t => t.querySelector(':scope > svg.hk-icon:not([data-icon]) :is(path, circle, rect)')).length;
        const names = tiles.map(t => t.querySelector('b')?.textContent + ':' + t.querySelector('code')?.textContent).join();
        const columns = new Set(tiles.map(t => Math.round(t.getBoundingClientRect().left))).size, narrowest = Math.min(...tiles.map(t => t.getBoundingClientRect().width));
        const inWords = id => { const l = d.getElementById(id), i = l?.querySelector(':scope > .hk-icon'); if (!i) return null; const ir = i.getBoundingClientRect(), s = getComputedStyle(l);
            const rg = d.createRange(); rg.selectNodeContents(i.nextSibling); const w = rg.getBoundingClientRect();
            return [s.fontSize, ir.width + 'x' + ir.height, getComputedStyle(i).color === s.color, Math.round((w.left - ir.right) * 10) / 10, l.getBoundingClientRect().height === d.getElementById(id + '-plain').getBoundingClientRect().height].join(); };
        return JSON.stringify([tiles.length, drawn, names, columns, Math.floor(narrowest), inWords('app-words-secondary'), inWords('app-words-note')]); })()`));
    ok(ic[0] === iconNames.length && ic[1] === ic[0] && ic[2] === iconNames.map(n => n + ':' + lucideNames[n]).join() && ic[3] > 1 && ic[4] >= 150
        && ic[5] === '13px,15x15,true,6,true' && ic[6] === '12px,14x14,true,6,true',
        `icons stage: every icon drawn with its meaning and Lucide's name, in columns 150 wide at least; in words 15 beside 13 px, 14 beside 12, in their colour, 6 before them, the line no higher (${JSON.stringify(ic.filter((_, i) => i !== 2))})`);
    // An icon with no element of its own (H9): each part with data-mask drawn as the same part with its
    // svg. A pseudo-element has no box to ask for, so the two are read from the pixels: the same but for
    // the rounding of a mask's edge (1 of 255 measured, 12-13), and something drawn in each.
    await onStage('', 1400, 'icons');
    await p.js(`document.getElementById('app-masks')?.scrollIntoView({ block: 'center' })`); await p.drawn();
    const maskShot = await p.send('Page.captureScreenshot', { format: 'png' });
    const mk = JSON.parse(await p.js(`new Promise(done => { const i = new Image(); i.onload = () => {
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
        const masks = [...document.querySelectorAll('#app-masks > [data-mask]')];
        const pixels = e => { const r = e.getBoundingClientRect(); return [r.width, r.height, g.getImageData(Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)).data]; };
        done(JSON.stringify(masks.map(m => { const [w, h, a] = pixels(m), [tw, th, b] = pixels(m.previousElementSibling), ground = a.slice(0, 4);
            let off = 0; b.forEach((v, n) => { off = Math.max(off, Math.abs(v - (a[n] ?? 255))); });
            return [m.dataset.mask, w === tw && h === th, off, new Set(Array.from({ length: a.length / 4 }, (_, k) => a[k * 4])).size > 4, !m.querySelector('svg'), !!m.previousElementSibling.querySelector(':scope > svg.hk-icon')]; })));
    }; i.src = 'data:image/png;base64,${maskShot.result.data}'; })`));
    ok(mk.map(m => m[0]).join() === 'download,edit,close,locked,syncing' && mk.every(([, size, off, drawn, bare, twin]) => size && off <= 3 && drawn && bare && twin),
        `icon as a mask: in an icon button, a small, a round, a grey line and a small line, pixel for pixel as with its svg (${JSON.stringify(mk)})`);
    const again = JSON.parse(await p.js(`import('/web/icons.js').then(({ maskIcons, iconSvg }) => {
        const rules = () => document.adoptedStyleSheets.flatMap(s => [...s.cssRules]).filter(r => r.selectorText?.startsWith('[data-mask=')).map(r => r.selectorText);
        const before = rules().length; maskIcons('done', 'download', 'done'); const after = rules(); let said = ''; try { maskIcons('no-such'); } catch (e) { said = e.message; }
        return JSON.stringify([before, after.length, new Set(after).size, said, rules().length]); })`));
    ok(again.join('|') === '5|6|6|no house icon no-such|6', `icon as a mask: a name asked for again makes no second rule, one the kit has not throws (${JSON.stringify(again)})`);
    // The scrollbar (11-26): two boxes 220 high on --surface, forty chapters and two; the first's bar
    // shown over its edge, the box keeping its whole width, the handle as long as the part in sight
    // (36 at least); the second's bar not there.
    await opened('#scrollbar');
    await until(`document.querySelector('.kc-stage iframe').contentDocument.querySelector('#app-scroll-area + hk-scrollbar .hk-scroll-handle')?.getBoundingClientRect().height > 0`);
    const sb = JSON.parse(await inStage(`(() => { const boxes = [...d.querySelectorAll('#stage .app-scroll')], a = d.getElementById('app-scroll-area'), bar = a?.nextElementSibling;
        const probe = d.createElement('span'); probe.style.background = 'var(--surface)'; d.body.append(probe); const surface = getComputedStyle(probe).backgroundColor; probe.remove();
        const t = bar?.querySelector('.hk-scroll-track')?.getBoundingClientRect().height, h = bar?.querySelector('.hk-scroll-handle')?.getBoundingClientRect().height;
        return JSON.stringify([boxes.map(b => b.getBoundingClientRect().height + ':' + (getComputedStyle(b).backgroundColor === surface) + ':' + b.querySelectorAll('.app-line').length).join(),
            !!bar && !bar.hidden, d.querySelector('#app-scroll-short + hk-scrollbar')?.hidden, a?.clientWidth === a?.parentElement.clientWidth,
            a && Math.abs(h - Math.max(36, a.clientHeight / a.scrollHeight * t)) < 1]); })()`));
    ok(sb.join() === '220:true:40,220:true:2,true,true,true,true',
        `scrollbar stage: two boxes 220 high on --surface, forty chapters and two; the first's bar over its edge, the box its whole width, the handle as long as the part in sight; none on the second (${JSON.stringify(sb)})`);
    // The empty list (11-26): Downloads over its count, 0 at the grey line's size, 12 over the list,
    // 520 at most; the head row kept, 40 high, Chapter and Size; one line in muted ink, centred in
    // the list, 48 above and below it.
    await opened('#empty');
    await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .hk-empty > p')`);
    const em = JSON.parse(await inStage(`(() => { const t = d.querySelector('#stage .hk-list-title'), l = d.querySelector('#stage .hk-list'), h = l?.querySelector('.hk-list-head'), e = l?.querySelector('.hk-empty'), q = e?.querySelector('p');
        const probe = d.createElement('span'); probe.style.color = 'var(--text-muted)'; d.body.append(probe); const muted = getComputedStyle(probe).color; probe.remove();
        const r = x => x.getBoundingClientRect(), mid = x => r(x).left + r(x).width / 2, c = t?.querySelector('.hk-list-count');
        return JSON.stringify([t?.querySelector('.hk-heading')?.textContent + ':' + c?.textContent + ':' + (c && getComputedStyle(c).fontSize),
            l && Math.round(r(l).top - r(t).bottom), l && r(l).width <= 520, h && r(h).height + ':' + [...h.children].map(s => s.textContent).join('|'),
            q && getComputedStyle(q).color === muted, q && Math.abs(mid(q) - mid(l)) < 1 && getComputedStyle(q).textAlign, e && getComputedStyle(e).paddingTop + ':' + getComputedStyle(e).paddingBottom]); })()`));
    ok(em.join() === 'Downloads:0:13px,12,true,40:|Chapter|Size,true,center,48px:48px',
        `empty stage: Downloads over its count, 0 at 13, 12 over a list 520 at most; the head row kept, 40 high; one line in muted ink centred in the list, 48 above and below (${JSON.stringify(em)})`);
    // A page waiting (11-26): the reader's column 300 wide, its first page in it at 0.7; Open a
    // chapter, the stage's own button, sets the page waiting there at once, the column's width and a
    // page's height, a status with the chapter's title and Loading…, its light passing; the first
    // page back after it.
    await opened('#page-waiting');
    await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .app-reader > img')`);
    const pw = JSON.parse(await inStage(`(() => { const r = d.querySelector('#stage .app-reader'), img = r?.querySelector('img'), b = d.querySelector('#demo #open-chapter');
        const before = [r && r.clientWidth, img && Math.round(img.getBoundingClientRect().height), b?.textContent];
        b?.click(); const w = r?.querySelector('.hk-page-waiting'), wb = w?.getBoundingClientRect();
        return JSON.stringify([...before, w && Math.round(wb.width) + ':' + Math.round(wb.height), w?.getAttribute('role'),
            w && [...w.children].map(c => c.localName + ':' + c.textContent).join('|'), !!w?.getAnimations({ subtree: true }).some(a => a.animationName === 'hk-shimmer')]); })()`));
    pw.push(await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .app-reader > img')`));
    ok(pw.join() === '300,429,Open a chapter,300:429,status,strong:The Lantern Keeper · Chapter 180|span:Loading…,true,true',
        `page waiting stage: the reader 300 wide, its page at 0.7; Open a chapter sets the page waiting there, its width and a page's height, a status with the title and Loading…, its light passing; the page back after (${JSON.stringify(pw)})`);
    // The art across a screen's top (11-26): a box 300 high, 520 at most, that isolates it; the art
    // first in it, 420 high from its top, blurred 40, fading down, behind, taking no pointer; the
    // title over it, 120 from the box's top, 16 in.
    await opened('#backdrop');
    await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .app-detail > .hk-backdrop')`);
    const bd = JSON.parse(await inStage(`(() => { const box = d.querySelector('#stage .app-detail'), b = box?.firstElementChild, h = box?.querySelector('.hk-heading');
        const bs = b && getComputedStyle(b), R = box?.getBoundingClientRect(), r = b?.getBoundingClientRect(), hs = h && getComputedStyle(h), hr = h?.getBoundingClientRect();
        return JSON.stringify([box && Math.round(R.height) + ':' + Math.round(R.width) + ':' + getComputedStyle(box).isolation, b?.className, b && Math.round(r.height) + ':' + Math.round(r.top - R.top),
            bs && [bs.filter.includes('blur(40px)'), bs.maskImage.includes('linear-gradient'), bs.zIndex, bs.pointerEvents, bs.backgroundImage.startsWith('url(')].join(':'),
            h?.textContent, hr && Math.round(hr.top + parseFloat(hs.paddingTop) - R.top) + ':' + Math.round(hr.left + parseFloat(hs.paddingLeft) - R.left)]); })()`));
    ok(bd.join() === '300:520:isolate,hk-backdrop,420:0,true:true:-1:none:true,The Lantern Keeper,120:16',
        `backdrop stage: a box 300 high, 520 at most, that isolates it; the art first, 420 high from its top, blurred 40, fading down, behind, no pointer; the title 120 from the top, 16 in (${JSON.stringify(bd)})`);
    // The facts (11-26): a column 260 wide holding the box, padding 14 16; four names, every value at
    // its end edge; Your rating a small number field; AniList's opener, ⌄ then Linked, opening its
    // menu of two; Open on AniList pressed, said, the menu closed.
    await opened('#facts');
    await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .app-facts > .hk-facts')`);
    const fc = JSON.parse(await inStage(`(() => { const c = d.querySelector('#stage .app-facts'), f = c?.querySelector('.hk-facts'), R = f?.getBoundingClientRect(), b = f?.querySelector('dd > button[data-menu]');
        const end = f && [...f.querySelectorAll('dd')].every(e => { const rg = d.createRange(); rg.selectNodeContents(e); return Math.abs(rg.getBoundingClientRect().right - (R.right - 16)) < 1; });
        const r = [c && c.getBoundingClientRect().width, f && getComputedStyle(f).padding, f && [...f.querySelectorAll('dt')].map(t => t.textContent).join('|'), end,
            !!f?.querySelector('dd > hk-number.small'), b && b.firstElementChild?.matches('svg.hk-icon') + ':' + b.textContent];
        b?.click(); return JSON.stringify(r); })()`));
    fc.push(await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#app-anilist:popover-open')`));
    fc.push(...JSON.parse(await inStage(`(() => { const items = [...d.querySelectorAll('#app-anilist > button')];
        const r = [items.map(i => i.textContent).join('|')]; items[0]?.click();
        return JSON.stringify([...r, d.getElementById('said').textContent, d.getElementById('app-anilist')?.matches(':popover-open')]); })()`)));
    ok(fc.join() === '260,14px 16px,Your rating|Progress|Latest|AniList,true,true,true:Linked,true,Open on AniList|Unlink,Pressed: Open on AniList,false',
        `facts stage: a column 260 wide, the box 14 16; four names, every value at its end; the rating a small number field; AniList's opener, ⌄ then Linked, opening its menu of two; Open on AniList said, the menu closed (${JSON.stringify(fc)})`);
    // A line of figures (11-26): the title over it, 420 at most, on two lines split evenly; the line
    // 12 under it; the lead figure first, its star and its votes, then bookmarks, views, the type a
    // link, the rank; the link pressed, where it would go said.
    await opened('#stats');
    await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .app-stats > .hk-stats')`);
    const fg = JSON.parse(await inStage(`(() => { const c = d.querySelector('#stage .app-stats'), t = c?.querySelector(':scope > .hk-title'), s = c?.querySelector(':scope > .hk-stats'), rg = d.createRange();
        t && rg.selectNodeContents(t);
        const lines = t ? [...rg.getClientRects()].reduce((a, r) => { const l = a.find(x => Math.abs(x.top - r.top) < 4); if (l) l.w += r.width; else a.push({ top: r.top, w: r.width }); return a; }, []) : [];
        const lead = s?.firstElementChild, a = s?.querySelector('a.hk-link');
        const r = [c && getComputedStyle(c).maxWidth, lines.length, lines.length === 2 && lines[1].w / lines[0].w >= 0.6, t && s && Math.round(s.getBoundingClientRect().top - t.getBoundingClientRect().bottom),
            s && [...s.children].map(e => e.localName + (e.className ? '.' + e.className : '')).join('|'), lead?.firstElementChild?.matches('svg.hk-icon') + ':' + lead?.querySelector('small')?.textContent];
        a?.click(); return JSON.stringify([...r, d.getElementById('said').textContent]); })()`));
    ok(fg.join() === '420px,2,true,12,span.hk-stat-lead|span|span|a.hk-link|strong,true:12K votes,The link would open: Manhwa',
        `stats stage: the title over it, 420 at most, on two lines split evenly; the line 12 under it; the lead figure, two figures, the type a link, the rank; where the link would go said (${JSON.stringify(fg)})`);
    // A rating in a grey line (H9): the figure 600 in the score's gold, its star filled 15 beside 13 px
    // and 14 beside 12, 4 before the figure, on its capitals' middle; the line as high as one without.
    const rt = JSON.parse(await inStage(`(() => { const probe = d.createElement('span'); probe.style.color = 'var(--score)'; d.body.append(probe); const score = getComputedStyle(probe).color; probe.remove();
        return JSON.stringify([...d.querySelectorAll('#stage .app-ratings .hk-rating')].map(r => { const l = r.parentElement, s = getComputedStyle(r), i = r.querySelector(':scope > .hk-icon'), ir = i.getBoundingClientRect();
            const rg = d.createRange(); rg.selectNodeContents(i.nextSibling); const w = rg.getBoundingClientRect();
            const c = d.createElement('canvas').getContext('2d'); c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; const m = c.measureText('H');
            const plain = d.createElement('p'); plain.className = l.className; plain.textContent = 'Manhwa · 142 chapters'; l.after(plain); const high = plain.getBoundingClientRect().height; plain.remove();
            return [s.fontSize, s.color === score, s.fontWeight, ir.width + 'x' + ir.height, getComputedStyle(i).fill === score, Math.round((w.left - ir.right) * 10) / 10,
                Math.abs((ir.top + ir.bottom) / 2 - (w.top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent / 2)) < 0.5, l.getBoundingClientRect().height === high].join(); })); })()`));
    ok(rt.join('|') === '13px,true,600,15x15,true,4,true,true|12px,true,600,14x14,true,4,true,true',
        `stats stage: a rating in a grey line, 600 in the score's gold, its star filled 15 beside 13 px and 14 beside 12, 4 before the figure, on its capitals' middle, the line no higher (${JSON.stringify(rt)})`);
    // Tags (11-26): a series' type, a divider (H9), then its four genres, each a link drawn as a pill,
    // 24 high, 6 apart; the divider 1 × 14 in the strong hairline on their middle, 10 from the tag at
    // each side; one pressed, the search it would open said.
    await opened('#tags');
    await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .hk-tags > .hk-tag')`);
    const tg = JSON.parse(await inStage(`(() => { const t = [...d.querySelectorAll('#stage .hk-tags > *')], r = t.map(e => e.getBoundingClientRect());
        const probe = d.createElement('span'); probe.style.background = 'var(--hairline-strong)'; d.body.append(probe); const line = getComputedStyle(probe).backgroundColor; probe.remove();
        const div = t.findIndex(e => e.matches('.hk-divider')), dr = r[div];
        const s = [t.map(e => (e.matches('a.hk-tag[href]') ? '' : e.localName + ':') + e.textContent).join('|'), [...new Set(r.filter((b, i) => i !== div).map(b => Math.round(b.height)))].join('/'),
            r[3] && Math.round(r[3].left - r[2].right), dr && [dr.width, dr.height, getComputedStyle(t[div]).backgroundColor === line, t[div].getAttribute('role'),
                Math.round(dr.left - r[div - 1].right), Math.round(r[div + 1].left - dr.right), Math.abs((dr.top + dr.bottom) / 2 - (r[div - 1].top + r[div - 1].bottom) / 2) < 0.5].join()];
        t[4]?.click(); return JSON.stringify([...s, d.getElementById('said').textContent]); })()`));
    ok(tg.join() === 'Manhwa|span:|Action|Fantasy|Martial arts|Regression,24,6,1,14,true,separator,10,10,true,The link would open: a search by Martial arts',
        `tags stage: the type, a divider, four genres, each a link drawn as a pill 24 high, 6 apart; the divider 1 × 14 in the strong hairline, 10 from each tag, on their middle; one pressed, the search it would open said (${JSON.stringify(tg)})`);
    // A long text, folded (11-26): the card's column, 420 at most; the long text cut at three, More
    // under it; the short one, four lines, whole, no button; 28 apart; More pressed, the long whole
    // and the button Less.
    await opened('#more');
    await until(`!!document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .app-more > hk-more[cut]')`);
    const looks = `[...d.querySelectorAll('#stage .app-more > hk-more')].map(m => { const t = m.querySelector(':scope > p'), b = m.querySelector(':scope > .hk-button.inline'), lh = parseFloat(getComputedStyle(t).lineHeight);
        const h = t.getBoundingClientRect().height;
        return [h >= t.scrollHeight - 1 ? 'whole' : Math.round(h / lh), Math.round(t.scrollHeight / lh) >= 6 ? 'long' : Math.round(t.scrollHeight / lh), b && getComputedStyle(b).display !== 'none' ? b.textContent : 'none'].join(' '); }).join('|')`;
    const mr = JSON.parse(await inStage(`(() => { const c = d.querySelector('#stage .app-more'), m = c ? [...c.children] : [];
        return JSON.stringify([c && getComputedStyle(c).maxWidth, ${looks}, m[1] && Math.round(m[1].getBoundingClientRect().top - m[0].getBoundingClientRect().bottom)]); })()`));
    await inStage(`d.querySelector('#stage .app-more > hk-more > .hk-button.inline')?.click()`);
    await until(`(() => { const m = document.querySelector('.kc-stage iframe').contentDocument.querySelector('#stage .app-more > hk-more'); return !!m?.hasAttribute('open') && !m.hasAttribute('data-hk-unfolding'); })()`);
    mr.push(await inStage(looks));
    ok(mr.join() === '420px,3 long More|whole 4 none,28,whole long Less|whole 4 none',
        `more stage: 420 at most; the long text cut at three, More under it; the short, four lines, whole and no button; 28 apart; More pressed, the long whole, Less (${JSON.stringify(mr)})`);
    // The theme picker (11-26), the Themes section as its card: eight cards 168 at least, 117 high,
    // 12 apart; Midnight Blue on, ringed in the accent, its tick alone shown; → on it chooses
    // Slate, said, ← Midnight Blue again, said.
    await opened('#theme-picker');
    await until(`document.querySelector('.kc-stage iframe').contentDocument.querySelectorAll('#stage hk-themes [role="radio"]').length > 0`);
    const tp = JSON.parse(await inStage(`(() => { const t = d.querySelector('#stage hk-themes'), cards = [...(t?.querySelectorAll('[role="radio"]') ?? [])], r = cards.map(c => c.getBoundingClientRect());
        const on = cards.find(c => c.getAttribute('aria-checked') === 'true'), arrow = key => d.activeElement?.dispatchEvent(new d.defaultView.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        const probe = d.body.appendChild(d.createElement('i')); probe.style.color = 'var(--accent)'; const accent = getComputedStyle(probe).color; probe.remove();
        const s = [cards.length, Math.min(...r.map(b => Math.round(b.width))) >= 168, [...new Set(r.map(b => Math.round(b.height)))].join('/'), r[1] && Math.round(r[1].left - r[0].right),
            on?.dataset.value, on && getComputedStyle(on).borderTopColor === accent ? 'ringed' : on && getComputedStyle(on).borderTopColor,
            cards.filter(c => getComputedStyle(c.querySelector('.hk-themes-pills > .hk-icon')).visibility === 'visible').map(c => c.dataset.value).join()];
        on?.focus(); arrow('ArrowRight'); s.push(t?.themes.chosen, d.activeElement?.dataset.value, ${saidNow});
        arrow('ArrowLeft'); s.push(t?.themes.chosen, ${saidNow});
        return JSON.stringify(s); })()`));
    ok(tp.join() === '8,true,117,12,midnight,ringed,midnight,slate,slate,Theme said change: slate,midnight,Theme said change: midnight',
        `theme-picker stage: eight cards 168 at least, 117 high, 12 apart; Midnight Blue on, ringed, its tick alone; → Slate chosen and said, ← Midnight Blue again (${JSON.stringify(tp)})`);
    // Upright tabs (11-26), as their card: four, 230 wide, each 40 high and 2 apart, Themes shown
    // and marked; a plain click on About shows it and says so, the stage's address kept; a click
    // with Ctrl left to the browser, the tab shown unchanged.
    await opened('#tabs');
    const tb = JSON.parse(await inStage(`(() => { const nav = d.querySelector('#stage > .hk-tabs.hk-upright'), tabs = [...(nav?.querySelectorAll(':scope > .hk-tab') ?? [])], r = tabs.map(a => a.getBoundingClientRect()), hash = d.location.hash;
        const shown = () => tabs.filter(a => a.getAttribute('aria-current') === 'page').map(a => a.textContent).join();
        const s = [tabs.length, nav && Math.round(nav.getBoundingClientRect().width), [...new Set(r.map(b => Math.round(b.height)))].join('/'), r[1] && Math.round(r[1].top - r[0].bottom), shown(), !!nav?.hasAttribute('data-hk-marked')];
        tabs[3]?.click(); s.push(shown(), ${saidNow}, d.location.hash === hash);
        let left = null; const look = e => { left = !e.defaultPrevented; e.preventDefault(); };
        d.addEventListener('click', look); tabs[1]?.dispatchEvent(new d.defaultView.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })); d.removeEventListener('click', look);
        s.push(left, shown());
        return JSON.stringify(s); })()`));
    ok(tb.join() === '4,230,40,2,Themes,true,About,The tab shown: About,true,true,About',
        `tabs stage: four, 230 wide, 40 high, 2 apart, Themes shown and marked; About clicked shown and said, the address kept; a Ctrl click the browser's (${JSON.stringify(tb)})`);
    // Back, Forward and a reload (11-26), as its card: no look, so its two lines, 12 apart, 520 at
    // most on a wider stage, the markup shown the same; its link opens places.html in the stage
    // itself, Home drawn there, and the next part pressed draws its own stage again.
    await opened('#back?w=900');
    const bk = JSON.parse(await inStage(`(() => { const w = d.querySelector('#stage > .app-words'), ps = [...(w?.querySelectorAll(':scope > p') ?? [])], r = ps.map(x => x.getBoundingClientRect()), a = w?.querySelector('a.hk-link');
        return JSON.stringify([ps.length, w && Math.round(w.getBoundingClientRect().width), r[1] && Math.round(r[1].top - r[0].bottom), a?.textContent, a && new URL(a.href).pathname,
            document.getElementById('kc-code').textContent.includes('Open it here</a>')]); })()`));
    await inStage(`d.querySelector('#stage a.hk-link')?.click()`);
    const placesShown = await until(`(d => d?.location.pathname.endsWith('/web/test/places.html') && d.documentElement?.dataset.ready === 'true' && d.querySelector('.hk-title')?.textContent === 'Home')(document.querySelector('.kc-stage iframe').contentDocument)`);
    await p.js(`document.querySelector('#kc-nav a[href="#badge"]').click()`);
    const backAfter = await until(`document.documentElement.dataset.ready === 'true' && !!document.querySelector('.kc-stage iframe').contentDocument?.querySelector('#stage .hk-badge')`);
    bk.push(placesShown, backAfter);
    ok(bk.join() === '2,520,12,Open it here,/web/test/places.html,true,true,true',
        `back stage: two lines, 520 wide, 12 apart, the markup the same; Open it here opens places.html in the stage, Home drawn; the next part's stage drawn again (${JSON.stringify(bk)})`);
}

// 7e. A dialog, opened by its button: without its options 440 wide, the title alone; with them 560,
// the × at the title line's end closing it as Cancel does, said, and focus past it on opening.
const dialogAt = () => inStage(`JSON.stringify((() => { const g = d.getElementById('app-keys'), x = g.querySelector('[data-close]'), r = g.getBoundingClientRect(), t = g.querySelector('.hk-dialog-title').getBoundingClientRect();
    return { open: g.open, width: Math.round(r.width), x: x ? Math.round(r.right - x.getBoundingClientRect().right - (t.left - r.left)) : null, focus: d.activeElement.textContent.trim(), said: d.getElementById('said').textContent }; })())`).then(JSON.parse);
const openStageDialog = async () => { await inStage(`d.querySelector('#stage [data-dialog]').click()`); await until(`document.querySelector('.kc-stage iframe').contentDocument.getElementById('app-keys').getAnimations({ subtree: true }).length === 0`); };
await opened('#dialog');
await openStageDialog();
const plainDialog = await dialogAt();
ok(plainDialog.open && plainDialog.width === 440 && plainDialog.x === null, `dialog stage: 440 wide, the title alone (${JSON.stringify(plainDialog)})`);
await opened('#dialog?close=on&width=on');
await openStageDialog();
const headDialog = await dialogAt();
ok(headDialog.open && headDialog.width === 560 && headDialog.x === 0 && headDialog.focus === '→', `dialog stage: 560 wide, the × at the title line's end, focus past it (${JSON.stringify(headDialog)})`);
await inStage(`d.querySelector('#app-keys [data-close]').click()`); await settled();
const closedDialog = await dialogAt();
ok(!closedDialog.open && closedDialog.said === 'The dialog said leave: cancel', `dialog stage: its × closes it, said (${JSON.stringify(closedDialog)})`);
// For code (H9; Agora's changed files): 920 wide, in a window with room for it (at 1400 the stage is 724).
await resize(1800);
await opened('#dialog?width=extra');
await openStageDialog();
const codeDialog = await dialogAt();
await resize(1400);
ok(codeDialog.open && codeDialog.width === 920, `dialog stage: for code 920 wide (${JSON.stringify(codeDialog)})`);

// 7f. The top bar and the rail, the parts the shell places, the window their stage (H5). The top bar: 60 high at the top and staying there, its
// field 480 at the window's middle (640 for an address), the name 16 px 700 in ink, the places' switch
// 40 high with the place shown 32 on the raised grey, the icons 40 wide, 4 apart, 20 from the end. The
// rail: 80 wide, the window's height, staying; the places 64 × 56, 4 apart, 8 in, the place shown on
// the high surface in ink with its icon 22 in the accent, a word 12 px 600; the pointer's shade on
// another; the foot 12 above the window's end; the search's top line beside it. Each place a link,
// pressing one shows it alone and says so.
const shellAt = () => p.js(`JSON.stringify((() => {
    const tok = (v, prop = 'backgroundColor') => { const e = document.createElement('i'); e.style.background = v; e.style.color = v; document.body.append(e); const c = getComputedStyle(e)[prop]; e.remove(); return c; };
    const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(innerWidth - b.right), bottom: Math.round(innerHeight - b.bottom) }; };
    const cs = s => document.querySelector(s) && getComputedStyle(document.querySelector(s));
    const ends = [...document.querySelectorAll('.hk-topbar-end > *')].map(e => e.getBoundingClientRect());
    const places = [...document.querySelectorAll('.hk-rail-places > .hk-place')].map(e => e.getBoundingClientRect());
    const cur = document.querySelector('.hk-rail [aria-current="page"], .hk-place-switch [aria-current="page"]');
    // The ground under it: the marker's (H7, marker.js), standing on it, the place itself clear.
    const under = e => { const g = e.parentElement, m = getComputedStyle(g, '::before'), [x, y = '0px'] = m.translate.split(' '), at = [parseFloat(x), parseFloat(y), parseFloat(m.width), parseFloat(m.height)];
        return g.hasAttribute('data-hk-marked') && getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)'
            && [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight].every((v, i) => Math.abs(v - at[i]) < 1) ? m.backgroundColor : 'no marker on it'; };
    return { bar: r('.hk-topbar'), field: r('.hk-topbar-field'), mid: Math.round(innerWidth / 2), barMid: (() => { const b = document.querySelector('.hk-topbar').getBoundingClientRect(); return Math.round(b.x + b.width / 2); })(),
        fieldMid: (() => { const b = document.querySelector('.hk-topbar-field').getBoundingClientRect(); return Math.round(b.x + b.width / 2); })(),
        name: cs('.hk-app-name') && [cs('.hk-app-name').fontSize, cs('.hk-app-name').fontWeight, cs('.hk-app-name').color === tok('var(--text)', 'color')].join(),
        sw: r('.hk-place-switch'), cur: cur && { h: Math.round(cur.getBoundingClientRect().height), w: Math.round(cur.getBoundingClientRect().width), ground: under(cur),
            raised: under(cur) === tok('var(--surface-variant)'), high: under(cur) === tok('var(--surface-high)'),
            ink: getComputedStyle(cur).color === tok('var(--text)', 'color'), icon: getComputedStyle(cur.querySelector('.hk-icon')).color === tok('var(--accent)', 'color'),
            iconSize: Math.round(cur.querySelector('.hk-icon').getBoundingClientRect().width), word: [getComputedStyle(cur).fontSize, getComputedStyle(cur).fontWeight].join(), text: cur.textContent.trim() },
        ends: ends.map(b => Math.round(b.width)).join(), gaps: ends.slice(1).map((b, i) => Math.round(b.left - ends[i].right)).join(), endRight: ends.length ? Math.round(innerWidth - ends.at(-1).right) : null,
        rail: r('.hk-rail'), height: innerHeight, places: places.map(b => Math.round(b.width) + 'x' + Math.round(b.height) + '@' + Math.round(b.x)).join(), placeGaps: places.slice(1).map((b, i) => Math.round(b.top - places[i].bottom)).join(),
        hover: (() => { const e = document.querySelector('.hk-rail-places > .hk-place:not([aria-current])'); return e && { shade: getComputedStyle(e).backgroundColor === tok('var(--hover)'), ink: getComputedStyle(e).color === tok('var(--text)', 'color') }; })(),
        foot: r('.hk-rail-foot'), links: [...document.querySelectorAll('.hk-rail-places > .hk-place, .hk-place-switch > *')].every(e => e.localName === 'a' && e.getAttribute('href')),
        said: document.getElementById('said').textContent }; })())`).then(JSON.parse);
await onStage('', 1400, 'topbar');
const topShell = await shellAt();
ok(topShell.bar.h === 60 && topShell.bar.y === 0 && topShell.bar.w === 1400 && topShell.field.w === 480 && topShell.fieldMid === topShell.mid && topShell.name === '16px,700,true',
    `top bar stage: 60 high at the top, its field 480 at the middle, the name 16 px 700 in ink (${JSON.stringify(topShell)})`);
ok(topShell.sw.h === 40 && topShell.cur.h === 32 && topShell.cur.raised && topShell.cur.ink && topShell.links && topShell.ends === '40,40,40' && topShell.gaps === '4,4' && topShell.endRight === 20,
    `top bar stage: the places a switch 40 high of links, the place shown 32 on the raised grey; the icons 40, 4 apart, 20 from the end (${JSON.stringify(topShell)})`);
await p.js(`scrollTo(0, 400)`); await settled();
const topScrolled = await shellAt();
ok(topScrolled.bar.y === 0, `top bar stage: stays at the top as the page scrolls (${JSON.stringify(topScrolled.bar)})`);
await p.js(`scrollTo(0, 0)`); await p.click('.hk-place-switch > a:not([aria-current])'); await settled();
const topPressed = await shellAt();
ok(topPressed.cur.text === 'Library' && topPressed.said === 'Library shown',
    `top bar stage: pressing the Library shows it alone, said (${JSON.stringify([topPressed.cur?.text, topPressed.said])})`);
await onStage('field=on', 1400, 'topbar');
const wideShell = await shellAt();
ok(wideShell.field.w === 640 && wideShell.fieldMid === wideShell.mid, `top bar stage, an address: its field 640 at the middle (${JSON.stringify(wideShell.field)})`);
// The window narrowing, centred (the kit's, H8): the field on the bar's middle at every width, 24
// from the wider side's content (the start here) and never over either side; it narrows to 240 at
// its least (the bar's 20 at each end, the wider side's content twice, the two gaps of 24, the
// field's 240); below that the words give way and the field stays on the middle.
const narrowAt = () => p.js(`JSON.stringify((() => { const r = s => document.querySelector(s).getBoundingClientRect();
    const st = r('.hk-topbar-start > :last-child'), f = r('.hk-topbar-field'), en = r('.hk-topbar-end > :first-child'), s0 = r('.hk-topbar-start > :first-child'), e1 = r('.hk-topbar-end > :last-child');
    const start = st.right - s0.left, end = e1.right - en.left;
    return { field: Math.round(f.width), before: Math.round(f.left - st.right), after: Math.round(en.left - f.right), off: Math.round(f.left + f.width / 2 - innerWidth / 2),
        gave: document.querySelector('.hk-topbar').dataset.hkGave ?? '', least: Math.round(20 + start + 24 + 240 + 24 + end + 20),
        centred: Math.ceil(20 + 2 * Math.max(start, end) + 24 + 240 + 24 + 20) }; })())`).then(JSON.parse);
const centred = {};
for (const w of [1250, 1000]) { await onStage('', w, 'topbar'); centred[w] = await narrowAt(); }
await onStage('', centred[1250].centred, 'topbar'); centred.least = await narrowAt();
await onStage('', centred[1250].centred - 10, 'topbar'); centred.below = await narrowAt();
ok(Object.values(centred).every(n => n.before >= 24 && n.after >= 24 && n.field >= 240 && n.field <= 480 && n.off === 0)
    && centred[1250].field === 480 && centred[1000].field < 480 && centred[1000].before === 24 && centred[1000].after > 24
    && centred.least.field === 240 && centred.least.before === 24 && centred.least.gave === '' && centred.below.gave === 'words',
    `top bar stage, narrowing: the field on the middle at every width, 24 from the wider side, narrowing to 240 at its least, then the words giving way (${JSON.stringify(centred)})`);
// Leaning (.hk-lean, the app's pick): 24 from the switch and from the first icon at every width; it
// leaves the middle before it narrows, then narrows to 240 at the window's least (each side's own
// content in place of the wider's twice).
const narrowed = {};
for (const w of [1250, 900, 850]) { await onStage('lean=on', w, 'topbar'); narrowed[w] = await narrowAt(); }
await onStage('lean=on', narrowed[850].least, 'topbar'); narrowed.least = await narrowAt();
ok(Object.values(narrowed).every(n => n.before >= 24 && n.after >= 24 && n.field >= 240 && n.field <= 480)
    && narrowed[1250].field === 480 && narrowed[1250].off === 0 && narrowed[900].before === 24 && narrowed[900].after === 24 && narrowed[900].field < 480
    && narrowed.least.field === 240 && narrowed.least.before === 24 && narrowed.least.after === 24 && narrowed.least.gave === '',
    `top bar stage, leaning: the field 24 from each side, centred while there is room, then narrowing to 240 at the window's least (${JSON.stringify(narrowed)})`);
await onStage('', 1400, 'rail');
const railShell = await shellAt();
ok(railShell.rail?.w === 80 && railShell.rail.x === 0 && railShell.rail.h === railShell.height && railShell.places === '64x56@8,64x56@8' && railShell.placeGaps === '4' && railShell.links,
    `rail stage: 80 wide, the window's height; its places links, 64 × 56, 4 apart, 8 in (${JSON.stringify(railShell)})`);
ok(railShell.cur.high && railShell.cur.ink && railShell.cur.icon && railShell.cur.iconSize === 22 && railShell.cur.word === '12px,600' && railShell.foot?.bottom === 12,
    `rail stage: the place shown on the high surface in ink, its icon 22 in the accent, its word 12 px 600; the foot 12 above the end (${JSON.stringify(railShell)})`);
ok(railShell.bar.x === 80 && railShell.bar.h === 60 && railShell.field.w === 480 && railShell.fieldMid === railShell.barMid && railShell.ends === '',
    `rail stage: beside it the top line, the search alone at its middle (${JSON.stringify([railShell.bar, railShell.field, railShell.barMid])})`);
const other = await p.centre('.hk-rail-places > .hk-place:not([aria-current])');
await p.mouse('mouseMoved', other.x, other.y, 'none'); await eased();
const railHover = await shellAt();
ok(railHover.hover.shade && railHover.hover.ink, `rail stage: the pointer's shade and ink on another place (${JSON.stringify(railHover.hover)})`);
await p.mouse('mouseMoved', 700, 400, 'none');
await p.js(`scrollTo(0, 300)`); await settled();
const railScrolled = await shellAt();
ok(railScrolled.rail?.y === 0 && railScrolled.bar?.y === 0, `rail stage: it and the top line stay as the page scrolls (${JSON.stringify([railScrolled.rail, railScrolled.bar])})`);
await p.js(`scrollTo(0, 0)`); await p.click('.hk-rail-places > .hk-place:not([aria-current])'); await eased();
const railPressed = await shellAt();
ok(railPressed.cur.text === 'Library' && railPressed.said === 'Library shown', `rail stage: pressing the Library shows it alone, said (${JSON.stringify([railPressed.cur?.text, railPressed.said])})`);
// The rail's places and its foot each a group (the owner, 11-24: only what stands next to each
// other slides). Slowed and read a frame after each press: from the Library to Settings the block
// leaves the places and stands under Settings at once; from Settings to Downloads it slides.
const railGroups = () => p.js(`(() => { const sliding = g => g.getAnimations({ subtree: true }).filter(a => a.effect?.target === g && a.effect.pseudoElement === '::before' && a.playState === 'running').length;
    const places = document.querySelector('.hk-rail-places'), foot = document.querySelector('.hk-rail-foot');
    return { places: places.hasAttribute('data-hk-marked'), foot: foot.hasAttribute('data-hk-marked'), sliding: sliding(places) + sliding(foot) }; })()`);
const unslowRail = await slowed(`document.querySelector('.hk-rail')`);
await p.click('.hk-rail-foot > a[data-place="settings"]'); await p.drawn();
const crossed = await railGroups(); await eased();
const footPressed = await shellAt();
await p.click('.hk-rail-foot > a[data-place="downloads"]'); await p.drawn();
const within = await railGroups(); await eased();
// The pointer's shade on a place still eases in where its group has none chosen (the places, while
// the foot's is shown).
const home = await p.centre('.hk-rail-places > .hk-place:first-child');
await p.mouse('mouseMoved', home.x, home.y, 'none'); await p.drawn();
within.hoverEases = await p.js(`document.querySelector('.hk-rail-places > .hk-place:first-child').getAnimations().filter(a => a.playState === 'running').map(a => a.transitionProperty).includes('background-color')`);
await p.mouse('mouseMoved', 700, 400, 'none'); await eased();
await unslowRail();
ok(railPressed.cur.high && footPressed.cur.high && footPressed.cur.text === 'Settings' && !crossed.places && crossed.foot && crossed.sliding === 0 && within.sliding > 0 && within.hoverEases,
    `rail stage: its places and its foot each a group, the block from the Library under Settings at once, from there sliding to Downloads; the shade on Home easing in (${JSON.stringify({ library: railPressed.cur?.ground, settings: [footPressed.cur?.text, footPressed.cur?.ground], crossed, within })})`);
await p.click('.hk-rail-places > .hk-place:first-child'); await eased();
// The places in the middle: centred in the window's height, as much room above the first as under
// the last to the window's end, the foot staying 12 above the end; without the option the first
// place is 12 from the top. As the window grows shorter they rise once 24 is all that is left to
// the foot, down to the rail's least: 12, the places, the 24, the foot, 12.
const middleAt = () => p.js(`JSON.stringify((() => { const pl = [...document.querySelectorAll('.hk-rail-places > .hk-place')].map(e => e.getBoundingClientRect()), ft = document.querySelector('.hk-rail-foot').getBoundingClientRect();
    return { above: Math.round(pl[0].top), below: Math.round(innerHeight - pl.at(-1).bottom), toFoot: Math.round(ft.top - pl.at(-1).bottom), foot: Math.round(innerHeight - ft.bottom),
        least: Math.round(12 + (pl.at(-1).bottom - pl[0].top) + 24 + ft.height + 12),
        centred: Math.round(12 + (pl.at(-1).bottom - pl[0].top) + 2 * (24 + ft.height) + 12) }; })())`).then(JSON.parse);
const topPlaces = await middleAt();
await onStage('middle=on', 1400, 'rail');
const middlePlaces = await middleAt();
ok(topPlaces.above === 12 && middlePlaces.above > 100 && Math.abs(middlePlaces.above - middlePlaces.below) <= 1 && middlePlaces.toFoot > 24 && middlePlaces.foot === 12,
    `rail stage: the places in the middle, centred in the window's height (${JSON.stringify({ topPlaces, middlePlaces })})`);
const shellAudit = await p.js(alignAudit);
ok(shellAudit.off.length === 0, `rail stage: ${shellAudit.compared} pairs aligned${shellAudit.off.length ? '\n' + report(shellAudit.off) : ''}`);
/** The window at this height, its width as it is. */
const tall = async height => { await p.send('Emulation.setDeviceMetricsOverride', { width: 1400, height, deviceScaleFactor: 1, mobile: false }); await until(`innerHeight === ${height}`); await settled(); };
const shortened = {};
for (const h of [middlePlaces.least + 100, middlePlaces.least]) { await tall(h); shortened[h] = await middleAt(); }
const [risen, least] = [shortened[middlePlaces.least + 100], shortened[middlePlaces.least]];
ok(risen.toFoot === 24 && risen.above > least.above && risen.foot === 12 && least.above === 12 && least.toFoot === 24 && least.foot === 12,
    `rail stage: the places rise as the window shortens, 24 kept to the foot, down to its least, ${middlePlaces.least} (${JSON.stringify(shortened)})`);
// Truly centred down to the window's least height in an app (H8): the 24 and the foot twice; a
// little shorter, a browser's window, they rise.
const atCentred = {};
for (const h of [middlePlaces.centred, middlePlaces.centred - 4]) { await tall(h); atCentred[h] = await middleAt(); }
const [centredLeast, underIt] = [atCentred[middlePlaces.centred], atCentred[middlePlaces.centred - 4]];
ok(Math.abs(centredLeast.above - centredLeast.below) <= 1 && centredLeast.toFoot === 24 && centredLeast.foot === 12 && underIt.above < underIt.below && underIt.toFoot === 24,
    `rail stage: the places truly centred down to the app's least height, ${middlePlaces.centred}, rising under it (${JSON.stringify(atCentred)})`);
await tall(1000);

// The bell's count (H5, item 4), the badge's .hk-on-icon: on its icon's top right corner, the
// accent itself with its own ink and no shadow, 16 high and at least as wide, 11 px 700, figures of
// one width; 6 above the icon and its end 8 past the icon's, so top 4 and right 2 in the bar's
// button of 40 (from 18: the owner's word, 11-23). A longer count held at that end, growing over the icon and never past the button's
// start; none while nothing is new, the bell named alone; its name says the count. At the rail's
// foot the same from the block's icon. The bell lit while its list is open, the count as it was,
// unthickened in the rail's lit block; read once its ground has eased in (0.24 s).
const countAt = () => p.js(`JSON.stringify((() => {
    const tok = (v, prop = 'backgroundColor') => { const e = document.createElement('i'); e.style.background = v; e.style.color = v; document.body.append(e); const c = getComputedStyle(e)[prop]; e.remove(); return c; };
    const bell = document.querySelector('[data-menu="bell-list"]'), badge = bell.querySelector('.hk-on-icon'), name = bell.getAttribute('aria-label') ?? bell.textContent.trim();
    if (!badge) return { name, none: true };
    const b = bell.getBoundingClientRect(), i = bell.querySelector('.hk-icon').getBoundingClientRect(), c = badge.getBoundingClientRect(), s = getComputedStyle(badge);
    return { name, text: badge.textContent, h: Math.round(c.height), w: Math.round(c.width), above: Math.round(i.top - c.top), past: Math.round(c.right - i.right),
        top: Math.round(c.top - b.top), right: Math.round(b.right - c.right), inside: c.left >= b.left - 0.5,
        look: [s.backgroundColor === tok('var(--accent)'), s.color === tok('var(--on-accent)', 'color'), s.fontSize, s.fontWeight, s.fontVariantNumeric, s.boxShadow, s.textShadow].join(),
        lit: getComputedStyle(bell).backgroundColor === tok(bell.matches('.hk-place') ? 'var(--surface-high)' : 'var(--hover)') }; })())`).then(JSON.parse);
const counts = {};
for (const n of ['19', '3', '128', 'none']) { await onStage(`count=${n}`, 1400, 'topbar'); counts[n] = await countAt(); }
const look = 'true,true,11px,700,tabular-nums,none,none';
ok(counts[19].name === 'New chapters, 19' && counts[19].text === '19' && counts[19].h === 16 && counts[19].w > 16 && counts[19].look === look
    && counts[19].above === 6 && counts[19].past === 8 && counts[19].top === 4 && counts[19].right === 2 && !counts[19].lit,
    `top bar stage: the bell's count on its icon's corner, the accent, 16 high, 11 px 700, 6 above the icon and 8 past its end (${JSON.stringify(counts[19])})`);
ok(counts[3].w === 16 && counts[3].right === 2 && counts[128].w > counts[19].w && counts[128].right === 2 && counts[128].top === 4 && counts[128].inside
    && counts.none.none && counts.none.name === 'New chapters',
    `top bar stage: the bell's count 16 wide at least, a longer one growing over the icon from its end; none with nothing new (${JSON.stringify([counts[3], counts[128], counts.none])})`);
await onStage('kind=top', 1400, 'shell');
await p.click('[data-menu="bell-list"]'); await p.mouse('mouseMoved', 700, 600, 'none'); await eased();
const countLit = await countAt();
await onStage('kind=rail', 1400, 'shell');
const railCount = await countAt();
await p.click('[data-menu="bell-list"]'); await p.mouse('mouseMoved', 700, 600, 'none'); await eased();
const railLit = await countAt();
ok(countLit.lit && countLit.look === look && countLit.top === 4 && countLit.right === 2
    && railCount.name === 'New chapters, 19' && railCount.h === 16 && railCount.look === look && railCount.above === 6 && railCount.past === 8 && railLit.lit && railLit.look === look,
    `shell stage: the bell lit while its list is open, its count as it was; at the rail's foot the count the same from the block's icon (${JSON.stringify({ countLit, railCount, railLit })})`);
// The bell opens a panel, the app's list in it (here a stand-in of a list's size): in a top bar under
// the bell, its end at the bell's, 6 below; beside the rail 6 past it, its foot at the bell's where
// there is no room below its top.
const panelAt = () => p.js(`JSON.stringify((() => { const R = e => e.getBoundingClientRect(), n = Math.round, bell = document.querySelector('[data-menu="bell-list"]'), l = document.getElementById('bell-list'), b = R(bell), r = R(l);
    return { open: l.matches(':popover-open'), right: n(b.right) - n(r.right), below: n(r.top) - n(b.bottom), past: n(r.left) - n(R(document.querySelector('.hk-rail') ?? bell).right), foot: n(b.bottom) - n(r.bottom) }; })())`).then(JSON.parse);
await onStage('kind=top', 1400, 'shell');
await p.click('[data-menu="bell-list"]'); await p.mouse('mouseMoved', 5, 990, 'none'); await eased();
const panelTop = await panelAt();
await onStage('kind=rail', 1400, 'shell');
await p.click('[data-menu="bell-list"]'); await p.mouse('mouseMoved', 700, 600, 'none'); await eased();
const panelRail = await panelAt();
ok(panelTop.open && panelTop.right === 0 && panelTop.below === 6, `shell stage: the bell's panel under the bell, its end at the bell's, 6 below (${JSON.stringify(panelTop)})`);
ok(panelRail.open && panelRail.past === 6 && panelRail.foot === 0, `shell stage, rail: the bell's panel 6 past the rail, its foot at the bell's, no room below its top (${JSON.stringify(panelRail)})`);
// Opened by a key, focus on the panel's first control, a link before a button (layers.js): an app's
// list leads to its rows before their acts.
await onStage('kind=top', 1400, 'shell');
await p.js(`document.querySelector('[data-menu="bell-list"]').focus()`);
await p.key('Enter'); await eased();
const panelByKey = await p.js(`(a => (a.closest('#bell-list:popover-open') ? 'in:' : 'out:') + a.localName)(document.activeElement)`);
ok(panelByKey === 'in:a', `shell stage, by the keys: Enter on the bell puts focus on the panel's first control, a link before a button (${panelByKey})`);

// The top bar below its least: what the app names gives way, in its order, each way whole. At 600,
// for every order, the bar fits and nothing in it is cut or overlaps, the ways in force the first
// of the order, each as it should look (two icons to fold, so more is one step here): the
// switch's icons alone, 40 × 32, each word its tooltip; the folded icons gone and More last at the
// end, the bell staying; the field gone and its icon first at the end.
const gaveAt = () => p.js(`JSON.stringify((() => { const bar = document.querySelector('.hk-topbar'), b = bar.getBoundingClientRect();
    const shown = [...bar.querySelectorAll('.hk-topbar-start > *, .hk-place-switch > a, .hk-topbar-field, .hk-topbar-end > *')].filter(e => e.checkVisibility({ visibilityProperty: true }))
        .filter(e => !e.matches('.hk-topbar-start > .hk-place-switch')).map(e => [e, e.getBoundingClientRect()]);
    const inside = shown.every(([, r]) => r.left >= b.left + 20 - 0.5 && r.right <= b.right - 20 + 0.5);
    const apart = shown.every(([e, r], i) => shown.every(([f, s], j) => j <= i || e.contains(f) || f.contains(e) || r.right <= s.left + 0.5 || s.right <= r.left + 0.5));
    const sw = [...bar.querySelectorAll('.hk-place-switch > a')];
    const end = [...bar.querySelectorAll('.hk-topbar-end > *')].filter(e => e.checkVisibility());
    const cut = shown.some(([e]) => e.scrollWidth > e.clientWidth + 0.5 || e.scrollHeight > e.clientHeight + 0.5);
    return { gave: bar.dataset.hkGave ?? '', inside, apart, cut, overflow: document.documentElement.scrollWidth > innerWidth,
        switch: sw.map(a => Math.round(a.getBoundingClientRect().width) + 'x' + Math.round(a.getBoundingClientRect().height) + (a.dataset.tip ? ':' + a.dataset.tip : '')).join(),
        end: end.map(e => e.getAttribute('aria-label')).join(), field: bar.querySelector('.hk-topbar-field').checkVisibility() }; })())`).then(JSON.parse);
const orders = valuesOf(partOf('topbar').options.find(o => o.id === 'gives')).map(v => v.id).filter(v => v.split('-').length === 3);
const given = {};
for (const order of orders) {
    await onStage(`gives=${order}`, 600, 'topbar');
    const g = given[order] = await gaveAt(), ways = order.split('-'), gave = g.gave.split(' ').filter(Boolean);
    const looks = { words: g.switch === '40x32:Home,40x32:Library', more: g.end.endsWith('New chapters, 19,More') && !g.end.includes('Settings'), search: !g.field && g.end.startsWith('Search Asura,') };
    // No more of them than it needs: the order cut before the last way taken, the bar no longer fits
    // (More is one step here, so one way left out is one step). The bar refitted as an app does on
    // changing what it holds: a resize there and back can fall between frames, unseen.
    await p.js(`(async () => { const bar = document.querySelector('.hk-topbar'); bar.dataset.hkGiveWay = ${JSON.stringify(ways.slice(0, Math.max(0, gave.length - 1)).join(' '))};
        (await import(new URL('../web/topbar.js', location.href).href)).fitTopBar(bar); })()`);
    await settled();
    const fewer = await gaveAt();
    ok(g.inside && g.apart && !g.cut && !g.overflow && gave.length > 0 && gave.every(w => ways.slice(0, gave.length).includes(w)) && ways.every(w => looks[w] === gave.includes(w))
        && fewer.gave.split(' ').filter(Boolean).length === gave.length - 1 && !fewer.inside,
        `top bar stage at 600, ${ways.join(', ')}: the first of them taken, as many as it needs, each whole, nothing cut (${JSON.stringify({ ...g, fewer: [fewer.gave, fewer.inside] })})`);
}
await onStage('gives=none', 600, 'topbar');
const notGiven = await gaveAt();
ok(notGiven.gave === '' && notGiven.overflow, `top bar stage at 600 giving nothing: the window past the bar's least scrolls (${JSON.stringify(notGiven)})`);
// Each way at work, all three taken at 400: the search's icon opens the field across the bar,
// focused, the start and the end unseen under it; Esc closes it, focus back on the icon; More
// lists the folded icons as links, the bell not among them, and an item picked acts as its icon;
// the window wide again, every way undone.
await onStage('gives=words-more-search', 400, 'topbar');
const all = await gaveAt();
ok(all.gave === 'words more search' && all.inside && all.apart && all.end === 'Search Asura,New chapters, 19,More', `top bar stage at 400: all three ways taken (${JSON.stringify(all)})`);
const acrossAt = () => p.js(`JSON.stringify((() => { const bar = document.querySelector('.hk-topbar'), b = bar.getBoundingClientRect(), f = bar.querySelector('.hk-topbar-field').getBoundingClientRect();
    return { open: bar.hasAttribute('data-hk-searching'), field: bar.querySelector('.hk-topbar-field').checkVisibility() && [Math.round(f.left - b.left), Math.round(b.right - f.right)].join(),
        hidden: [...bar.querySelectorAll('.hk-topbar-start, .hk-topbar-end')].every(e => !e.checkVisibility({ visibilityProperty: true })),
        focus: document.activeElement.localName + ':' + document.activeElement.getAttribute('aria-label') }; })())`).then(JSON.parse);
// The search button's icon opens the search popup, as the button does; nothing unfolds across the bar.
const popupAt = () => p.js(`JSON.stringify({ open: document.querySelector('.hk-search-popup').matches(':modal'), across: document.querySelector('.hk-topbar').hasAttribute('data-hk-searching'),
    focus: document.activeElement.localName + ':' + document.activeElement.getAttribute('aria-label'), popup: document.querySelector('.hk-topbar-search').getAttribute('aria-haspopup') })`).then(JSON.parse);
await p.click('.hk-topbar-search'); await settled();
const popped = await popupAt();
await p.key('Escape'); await settled();
const unpopped = await popupAt();
ok(popped.open && !popped.across && popped.focus === 'input:Search Asura' && popped.popup === 'dialog' && !unpopped.open && !unpopped.across && unpopped.focus === 'button:Search Asura',
    `top bar stage at 400: the search's icon opens the search popup, its field focused, nothing across the bar; Esc closes it, focus on the icon (${JSON.stringify({ popped, unpopped })})`);
// An address's icon opens the field across the bar, focused; Esc closes it, focus on the icon.
await onStage('field=on&gives=words-more-search', 400, 'topbar');
await p.click('.hk-topbar-search'); await settled();
const across = await acrossAt();
await p.key('Escape'); await settled();
const closed = await acrossAt();
ok(across.open && across.field === '20,20' && across.hidden && across.focus === 'input:A series\' address' && !closed.open && !closed.field && !closed.hidden && closed.focus === 'button:A series\' address',
    `top bar stage at 400 with an address: its icon opens the field across the bar, focused; Esc closes it, focus on the icon (${JSON.stringify({ across, closed })})`);
await onStage('gives=words-more-search', 400, 'topbar');
await p.click('.hk-topbar-more'); await settled();
const moreItems = await p.js(`JSON.stringify([...document.querySelectorAll('.hk-topbar > hk-menu > *')].map(i => i.localName + ':' + i.textContent.trim()))`).then(JSON.parse);
// Each a menu's item, looking as one: a row 34 high, its icon 16 beside its word in the text's colour.
const moreLook = await p.js(`JSON.stringify([...document.querySelectorAll('.hk-topbar > hk-menu > *')].map(i => { const r = i.getBoundingClientRect(), s = getComputedStyle(i), c = i.querySelector('svg').getBoundingClientRect();
    return [i.className, i.getAttribute('role'), i.tabIndex, Math.round(r.height), Math.round(c.width), c.right < r.left + 40 && Math.abs(c.top + c.height / 2 - (r.top + r.height / 2)) < 1, s.color === getComputedStyle(document.body).color, s.textDecorationLine].join(); }))`).then(JSON.parse);
ok(moreLook.every(l => l === 'hk-menu-item,menuitem,-1,34,16,true,true,none'), `top bar stage at 400: More's items look as a menu's, a row 34 high, the icon 16 beside the word (${JSON.stringify(moreLook)})`);
await p.click('.hk-topbar > hk-menu > :last-child'); await settled();
const picked = await p.js(`JSON.stringify({ said: document.getElementById('said').textContent, current: document.querySelector('.hk-topbar-end [aria-current="page"]')?.getAttribute('aria-label'), menu: document.querySelector('.hk-topbar > hk-menu').matches(':popover-open') })`).then(JSON.parse);
ok(moreItems.join() === 'a:Downloads,a:Settings' && picked.said === 'Settings shown' && picked.current === 'Settings' && !picked.menu,
    `top bar stage at 400: More lists the folded icons as links, the bell staying; one picked acts as its icon (${JSON.stringify({ moreItems, picked })})`);
// Past every way, the bell marked to stay is not folded: the window's least holds instead.
await resize(360); await settled();
const past = await gaveAt();
ok(past.gave === 'words more search' && past.end === 'Search Asura,New chapters, 19,More', `top bar stage at 360: the bell stays past every way (${JSON.stringify(past)})`);
await resize(1400); await settled();
const wideAgain = await gaveAt();
ok(wideAgain.gave === '' && !wideAgain.switch.includes(':') && wideAgain.end === 'New chapters, 19,Downloads,Settings' && wideAgain.field,
    `top bar stage wide again: every way undone (${JSON.stringify(wideAgain)})`);
// The icons fold in the turns the app writes, not the kit's last first: the bell first, then
// Settings, Downloads staying in sight; More names them in the bar's order all the same.
{
// (The search giving way before More, two fold at 400 and the third is left.)
await onStage('gives=words-search-more&fold=bell-settings-downloads', 400, 'topbar');
const turns = await gaveAt();
const turned = await p.js(`[...document.querySelectorAll('.hk-topbar-end > [data-hk-fold]')].map(i => i.getAttribute('aria-label') + '=' + i.dataset.hkFold).join()`);
await p.click('.hk-topbar-more'); await settled();
const turnItems = await p.js(`[...document.querySelectorAll('.hk-topbar > hk-menu > *')].map(i => i.textContent.trim()).join()`);
await p.key('Escape'); await settled();
ok(turned === 'New chapters, 19=1,Downloads=3,Settings=2' && turns.end === 'Search Asura,Downloads,More, something new' && turnItems === 'New chapters19,Settings',
    `top bar stage at 400, the bell to fold first: it and Settings fold, Downloads stays; More in the bar's order (${turned} · end ${turns.end} · More ${turnItems})`);
}

// An icon's mark folded into More (H9 item 10): the bell's count and Settings' dot each at their
// item's end, the item showing the name before the label's comma and labelled whole; More with a
// dot, amber as Settings' is, 7 across, 7 in from its top right; a mark taken away while folded, More's
// dot follows with no fitting asked; nothing folded with a mark, none.
{
const marksAt = () => p.js(`JSON.stringify((() => { const more = document.querySelector('.hk-topbar-more'), d = more.querySelector('.hk-dot'), b = more.getBoundingClientRect(), r = d?.getBoundingClientRect();
    const colour = v => { const t = document.createElement('i'); t.style.background = 'var(' + v + ')'; document.body.append(t); const c = getComputedStyle(t).backgroundColor; t.remove(); return c; };
    const ground = d && getComputedStyle(d).backgroundColor, said = ground === colour('--warn') ? 'amber' : ground === colour('--accent') ? 'accent' : ground;
    return { label: more.getAttribute('aria-label'), dot: d ? [d.className, Math.round(r.width), Math.round(b.right - r.right), Math.round(r.top - b.top), said].join() : 'none' }; })())`).then(JSON.parse);
const itemsAt = () => p.js(`JSON.stringify([...document.querySelectorAll('.hk-topbar > hk-menu > *')].map(i => { const m = i.lastElementChild, r = i.getBoundingClientRect(), mr = m.getBoundingClientRect();
    return [i.childNodes[1]?.textContent ?? '', i.getAttribute('aria-label') ?? '', m.matches('svg') ? 'no mark' : m.className + ':' + m.textContent + ':' + Math.round(r.right - mr.right)].join('|'); }))`).then(JSON.parse);
await onStage('gives=words-search-more&fold=bell-settings-downloads&dot=warn', 400, 'topbar');
const warned = await marksAt();
await p.click('.hk-topbar-more'); await settled();
const marked = await itemsAt();
// A mark changed while More is open: its menu drawn again, still a menu's items, focus on the item it was on.
const openItems = () => p.js(`JSON.stringify((() => { const m = document.querySelector('.hk-topbar > hk-menu');
    return { open: m.matches(':popover-open'), at: [...m.children].indexOf(document.activeElement), items: [...m.children].map(i => [i.classList.contains('hk-menu-item') ? 'item' : 'not', i.getAttribute('role'), i.tabIndex, i.lastElementChild.matches('svg') ? 'no mark' : i.lastElementChild.className].join()) }; })())`).then(JSON.parse);
await p.key('ArrowDown'); await settled();
await p.key('ArrowDown'); await settled();
const openBefore = await openItems();
await p.js(`document.querySelector('.hk-topbar-end > [data-place="settings"] > .hk-dot').hidden = true`); await settled();
const openAfter = await openItems();
ok(openBefore.open && openBefore.at === 1 && openBefore.items.join('|') === 'item,menuitem,-1,hk-badge small|item,menuitem,-1,hk-dot warn'
    && openAfter.open && openAfter.at === 1 && openAfter.items.join('|') === 'item,menuitem,-1,hk-badge small|item,menuitem,-1,no mark',
    `top bar stage at 400, More open, a mark changed: its items drawn again, a menu's still, focus kept (${JSON.stringify({ openBefore, openAfter })})`);
await p.key('Escape'); await settled();
const unwarned = await marksAt();
await p.js(`document.querySelector('.hk-topbar-end > [data-menu="bell-list"] > .hk-badge').remove()`); await settled();
const unmarked = await marksAt();
await onStage('dot=new', 400, 'topbar');
const fresh = await marksAt();
ok(warned.label === 'More, something needs a look' && warned.dot === 'hk-dot warn,7,7,7,amber' && marked.join() === 'New chapters|New chapters, 19|hk-badge small:19:10,Settings|Settings, a backup failed|hk-dot warn::16'
    && unwarned.label === 'More, something new' && unwarned.dot === 'hk-dot,7,7,7,accent' && unmarked.label === 'More' && unmarked.dot === 'none' && fresh.label === 'More, something new' && fresh.dot === 'hk-dot,7,7,7,accent',
    `top bar stage at 400, marks folded: each at its item's end, More's dot amber where one is, following the marks (${JSON.stringify({ warned, marked, unwarned, unmarked, fresh })})`);
}

// The configurator's order rows: a row moved by its handle's key, a way switched off, each a new
// value in the address and the stage, focus kept on what was pressed; the reset arrow puts it back.
{
await resize(1400);
await opened('#topbar');
const orderNow = id => p.js(`JSON.stringify({ rows: [...document.querySelectorAll('#opt-${id} > .hk-row')].map(r => r.dataset.key + (r.querySelector('hk-switch').value === 'on' ? '' : ':off')).join(),
    hash: decodeURIComponent(location.hash), focus: document.activeElement.closest('.hk-row')?.dataset.key + ':' + document.activeElement.closest('hk-handle, hk-switch')?.localName,
    reset: document.querySelector('[data-option="${id}"] hk-reset button').getAttribute('aria-label') + (document.querySelector('[data-option="${id}"] hk-reset button').classList.contains('away') ? ':away' : ''),
    stage: document.querySelector('.kc-stage iframe').contentDocument.querySelector('.hk-topbar')?.getAttribute('data-hk-give-way') ?? '' })`).then(JSON.parse);
const atFirst = await orderNow('gives');
await p.js(`document.querySelector('#opt-gives [data-key="search"] hk-handle button').focus()`);
await p.key('ArrowUp'); await until(`document.documentElement.dataset.ready === 'true'`); await settled();
const moved = await orderNow('gives');
await p.click('#opt-gives [data-key="words"] hk-switch'); await until(`document.documentElement.dataset.ready === 'true'`); await settled();
const switched = await orderNow('gives');
await p.click('[data-option="gives"] hk-reset button'); await until(`document.documentElement.dataset.ready === 'true'`); await settled();
const reset = await orderNow('gives');
ok(atFirst.rows === 'words,more,search' && atFirst.hash === '#topbar' && atFirst.reset.endsWith(':away') && atFirst.stage === ''
    && moved.rows === 'words,search,more' && moved.hash === '#topbar?gives=words-search-more' && moved.focus === 'search:hk-handle' && moved.stage === 'words search more'
    && switched.rows === 'search,more,words:off' && switched.hash === '#topbar?gives=search-more' && switched.focus === 'words:hk-switch' && switched.stage === 'search more'
    && switched.reset === 'Reset to The places\' words, Icons into More, The search into an icon' && reset.rows === 'words,more,search' && reset.hash === '#topbar' && reset.stage === '',
    `configurator, an order: a row moved by ↑, a way switched off, each in the address and on the stage, focus kept; reset puts it back (${JSON.stringify({ atFirst, moved, switched, reset })})`);
}

// The stage opened as a window of its own: as wide as the stage, showing the part as picked, painted
// as the frame is (the theme and the animations); a pick on the side reaches it; a part with no
// recipe offers none. The window is found by its name, once it is open. Headless Chrome opens every
// window at one size whatever is asked, so its width is read from what the page asks for.
{
await resize(1400);
await opened('#topbar?gives=search-more');
await p.js(`(() => { const o = window.open; window.open = (...a) => { if (a[0]) window.kcAsked = a[2]; return o.apply(window, a); }; })()`);
await p.click('#kc-window');
// Its document has no root for a moment, between the click and its first page.
const inWindow = `(w => w.document.documentElement?.dataset.ready === 'true' ? w : null)(open('', 'house-kit-stage'))`;
const windowNow = () => p.js(`(() => { const w = ${inWindow}; if (!w) return null;
    const frame = document.querySelector('.kc-stage iframe').contentDocument.documentElement;
    return JSON.stringify({ width: Number(/\\bwidth=(\\d+)/.exec(window.kcAsked)?.[1]), stage: document.querySelector('.kc-stage iframe').offsetWidth, part: new URLSearchParams(w.location.search).get('part'),
        gives: w.document.querySelector('.hk-topbar')?.getAttribute('data-hk-give-way') ?? '', painted: w.document.documentElement.style.cssText === frame.style.cssText,
        motion: w.document.documentElement.dataset.motion ?? '' }); })()`).then(s => (s ? JSON.parse(s) : null));
await until(`(${inWindow})?.document.documentElement.dataset.motion === 'normal'`);
const shown = await windowNow();
await p.click('#opt-gives [data-key="words"] hk-switch'); await until(`document.documentElement.dataset.ready === 'true'`); await settled();
await until(`(${inWindow})?.document.querySelector('.hk-topbar')?.getAttribute('data-hk-give-way') === 'search more words'`);
const followed = await windowNow();
ok(shown && shown.width === shown.stage && shown.part === 'topbar' && shown.gives === 'search more' && shown.painted && shown.motion === 'normal'
    && followed?.gives === 'search more words' && followed.painted,
    `configurator, Open as a window: the stage in its own window, as wide, as picked and painted; a pick follows it (${JSON.stringify({ shown, followed })})`);
await p.js(`open('', 'house-kit-stage').close()`);
}

// The search popup, the shell's (H5, items 2 and 20): in the bar a button drawn as the pill search
// field (a box where picked, read first), 40 high and the field's width, its icon 16, its words faint, its key sign at its end (20
// high, 11 px faint, radius 6, the strong hairline). A press opens the popup: modal, 560 wide, 12 %
// of the window from its top, its field 48 high and 8 in, focused, its border the muted grey, its
// list gone while nothing is written in it; what is typed reaches the app; Esc closes it, the words
// kept, focus quiet on the button. Ctrl K and / open it, / not where a field takes the keys; Ctrl K
// again closes it as its button's press would; held, it opens or closes once, and no repeat reaches
// the browser (its address bar); a press outside closes it; with no bar shown (the reader) neither
// key opens it.
{
// Picked a box (the shell's shape, the search field's Shape): the same button with a field's
// rounded corners, not round ends; the same 40 and the field's 480.
await onStage('shape=field', 1400, 'shell');
const boxButton = await p.js(`JSON.stringify((() => { const b = document.querySelector('.hk-opens'), r = b.getBoundingClientRect(), d = document.createElement('i');
    d.style.cssText = 'display: block; border-radius: var(--radius)'; b.parentElement.append(d); const field = getComputedStyle(d).borderTopLeftRadius; d.remove();
    return { h: Math.round(r.height), w: Math.round(r.width), radius: getComputedStyle(b).borderTopLeftRadius, field, pill: b.classList.contains('hk-pill') }; })())`).then(JSON.parse);
ok(boxButton.h === 40 && boxButton.w === 480 && boxButton.radius === boxButton.field && parseFloat(boxButton.radius) < 20 && !boxButton.pill,
    `shell stage, search, a box: the button 40 high, the field's 480, its corners a field's, no pill (${JSON.stringify(boxButton)})`);
await onStage('', 1400, 'shell');
await p.js(`document.head.insertAdjacentHTML('beforeend', '<style>#stage *, ::backdrop { transition: none !important; }</style>')`);
const inkOf = `const inkOf = n => { const d = document.createElement('i'); d.style.color = 'var(' + n + ')'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };`;
const searchButton = await p.js(`JSON.stringify((() => { ${inkOf} const b = document.querySelector('.hk-opens'), r = b.getBoundingClientRect(), f = b.parentElement.getBoundingClientRect(), s = getComputedStyle(b);
    const k = b.querySelector('.hk-key-sign'), kr = k.getBoundingClientRect(), ks = getComputedStyle(k);
    return { h: Math.round(r.height), full: Math.round(r.width) === Math.round(f.width) && Math.round(r.width) === 480, round: parseFloat(s.borderTopLeftRadius) >= r.height / 2,
        icon: Math.round(b.querySelector('svg').getBoundingClientRect().width), words: getComputedStyle(b.querySelector('span')).color === inkOf('--text-faint'),
        key: [Math.round(kr.height), ks.fontSize, ks.borderTopLeftRadius, ks.borderTopColor === inkOf('--hairline-strong'), ks.color === inkOf('--text-faint')].join(),
        keyEnd: Math.round(r.right - kr.right), mid: Math.abs((kr.top + kr.bottom) / 2 - (r.top + r.bottom) / 2) < 1 }; })())`).then(JSON.parse);
const barAudit = await p.js(alignAudit);
ok(barAudit.off.length === 0, `shell stage, search: ${barAudit.compared} pairs aligned${barAudit.off.length ? '\n' + report(barAudit.off) : ''}`);
ok(searchButton.h === 40 && searchButton.full && searchButton.round && searchButton.icon === 16 && searchButton.words && searchButton.key === '20,11px,6px,true,true' && searchButton.keyEnd === 11 && searchButton.mid,
    `shell stage, search: the button a pill 40 high, the field's 480, its icon 16, its words faint, its key sign 20 high, 11 px faint, radius 6, on the strong hairline, 10 from its end (${JSON.stringify(searchButton)})`);
const popupNow = () => p.js(`JSON.stringify((() => { ${inkOf} const d = document.querySelector('.hk-search-popup'), r = d.getBoundingClientRect(), i = d.querySelector('.hk-search > input'), ir = i.getBoundingClientRect(), a = document.activeElement;
    return { open: d.matches(':modal'), w: Math.round(r.width), top: Math.round(r.top - innerHeight * 0.12), field: Math.round(ir.height), inset: Math.round(ir.left - r.left - parseFloat(getComputedStyle(d).borderLeftWidth)),
        focus: a === i ? 'field' : a.className + ':' + (a.getAttribute('aria-label') ?? ''), quiet: a.hasAttribute('data-hk-quiet'), grey: getComputedStyle(i).borderTopColor === inkOf('--text-muted'),
        body: d.querySelector(':scope > .hk-in-layer').checkVisibility(), words: i.value, said: document.getElementById('said').textContent }; })())`).then(JSON.parse);
await p.click('.hk-opens'); await settled();
const pressed = await popupNow();
for (const k of 'moon') await p.key(k);
const popupAudit = await p.js(alignAudit);
ok(popupAudit.off.length === 0, `shell stage, search, the popup open: ${popupAudit.compared} pairs aligned${popupAudit.off.length ? '\n' + report(popupAudit.off) : ''}`);
await settled();
const typed = await popupNow();
await p.key('Escape'); await settled();
const left = await popupNow();
ok(pressed.open && pressed.w === 560 && pressed.top === 0 && pressed.field === 48 && pressed.inset === 8 && pressed.focus === 'field' && pressed.grey && !pressed.body
    && typed.said === 'Searching: moon' && !left.open && left.words === 'moon' && left.said === 'The search said leave: escape' && left.focus === 'hk-search hk-pill hk-opens:Search Asura' && left.quiet,
    `shell stage, search: pressed, the popup over the screen, 560 wide (the wide dialog's), 12 % from the top, its field 48 high and 8 in, focused in the grey, its list gone with nothing in it; the words typed said; Esc closes it, the words kept, focus quiet on the button (${JSON.stringify({ pressed, typed, left })})`);
// Each Ctrl K's fate, read after the kit's own listeners: whether it was kept from the browser.
await p.js(`window.kept = []; addEventListener('keydown', e => { if (e.key === 'k') kept.push(e.defaultPrevented); })`);
const heldOn = async () => { await p.js(`for (let i = 0; i < 3; i++) document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, repeat: true, bubbles: true, cancelable: true }))`); await settled(); };
await p.key('k', 2); await settled();
const chord = await popupNow();
await heldOn();
const chordHeld = await popupNow();
await p.key('k', 2); await settled();
const chordAgain = await popupNow();
await heldOn();
const againHeld = await popupNow();
const chordsKept = await p.js(`kept.join()`);
if (againHeld.open) { await p.key('Escape'); await settled(); }
await p.key('/'); await settled();
const slash = await popupNow();
await p.key('Escape'); await settled();
await p.js(`document.querySelector('.app-page').insertAdjacentHTML('afterbegin', '<input id="app-typed" aria-label="Typed">'); document.getElementById('app-typed').focus()`);
await p.key('/'); await settled();
const inField = { ...(await popupNow()), typed: await p.js(`document.getElementById('app-typed').value`) };
await p.js(`document.getElementById('app-typed').remove(); document.querySelector('.hk-opens').focus()`);
await p.click('.hk-opens'); await settled();
await p.clickAt(4, (await p.js('innerHeight')) - 4); await settled();
const outside = await popupNow();
await p.js(`document.querySelector('.hk-topbar').style.display = 'none'; document.body.focus()`);
await p.key('k', 2); await settled();
await p.key('/'); await settled();
const noBar = await popupNow();
ok(chord.open && chord.focus === 'field' && slash.open && slash.focus === 'field' && !inField.open && inField.typed === '/'
    && !outside.open && !noBar.open,
    `shell stage, search: Ctrl K and / open it, / in a field types; a press outside closes it; with no bar shown neither key opens it (${JSON.stringify({ chord, slash, inField, outside, noBar })})`);
const onButton = s => !s.open && s.focus === 'hk-search hk-pill hk-opens:Search Asura' && s.quiet;
ok(chordHeld.open && chordHeld.focus === 'field' && onButton(chordAgain) && chordAgain.said === 'The search said leave: cancel' && onButton(againHeld) && chordsKept === Array(8).fill(true).join(),
    `shell stage, search: Ctrl K again closes it, focus quiet on the button; held, it opens or closes once, no repeat reaching the browser (${JSON.stringify({ chordHeld, chordAgain, againHeld, chordsKept })})`);
}

// What the popup finds is the app's, here the shell's stand-in, rows chosen from the field, with one
// key model over them (choosing.js, through topbar.js; H5, item 21). ↓ ↑ choose, never wrapping (↓
// stays on the last, ↑ from the first back to the field), focus kept in the field, the chosen row
// shaded and its ↵ shown as a key sign with nothing moving; the pointer chooses too, one row shaded.
// The rows 6 in from the dialog's edges, shortened inside it where it is short, the dialog itself
// unscrolled. Typing starts over with none chosen, the field naming none; Enter with none chosen
// opens no row (the owner, 2026-11-23, item 13a) but the search page its foot links to, with the
// words. With no such page, or nothing found (the field no longer expanded), Enter leaves the field
// for the popup, open, with no ring: typing types nowhere, ↓ ↑ still choose (the popup naming the
// row), Enter opens the chosen one, ↑ from the first back into the field. A row's own action
// ([data-hk-act]) is what Enter presses on it.
{
await onStage('', 1400, 'shell');
await p.js(`document.head.insertAdjacentHTML('beforeend', '<style>#stage *, #stage *::before, #stage *::after, ::backdrop { transition: none !important; }</style>')`);
const inkOf = `const inkOf = n => { const d = document.createElement('i'); d.style.color = 'var(' + n + ')'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };`;
const foundNow = () => p.js(`JSON.stringify((() => { ${inkOf} const d = document.querySelector('.hk-search-popup'), i = d.querySelector('.hk-search > input'), rows = [...d.querySelectorAll('.hk-in-layer .hk-row')];
    const at = rows.findIndex(r => r.getAttribute('aria-selected') === 'true'), chosen = rows[at];
    return { open: d.matches(':modal'), field: document.activeElement === i, at, n: rows.length, shaded: rows.filter(r => getComputedStyle(r).backgroundColor !== 'rgba(0, 0, 0, 0)').length,
        hover: chosen ? getComputedStyle(chosen).backgroundColor === inkOf('--surface-high') : false, sign: rows.map(r => getComputedStyle(r, '::after').visibility === 'visible' ? 1 : 0).join(''),
        signLook: chosen ? (s => [s.height, s.borderTopWidth, s.fontSize, s.color === inkOf('--text-faint')].join())(getComputedStyle(chosen, '::after')) : '',
        named: chosen ? i.getAttribute('aria-activedescendant') === chosen.id : !i.hasAttribute('aria-activedescendant'), role: i.getAttribute('role'), expanded: i.getAttribute('aria-expanded'),
        ends: rows.map(r => Math.round(r.querySelector('.hk-row-main').getBoundingClientRect().right)).join(), said: document.getElementById('said').textContent }; })())`).then(JSON.parse);
await p.click('.hk-opens'); await settled();
await p.key('e'); await settled();
const rest = await foundNow();
await p.key('ArrowDown'); await settled();
const down = await foundNow();
await p.key('ArrowUp'); await settled();
const back = await foundNow();
await p.key('ArrowUp'); await settled();
const backAgain = await foundNow();
await p.key('ArrowDown'); await settled();
await p.key('ArrowDown'); await settled();
const second = await foundNow();
await p.js(`document.querySelector('.hk-search-popup').style.maxHeight = '320px'`);
for (let i = 2; i < second.n; i++) await p.key('ArrowDown');
await settled();
const last = await foundNow();
await p.key('ArrowDown'); await settled();
const pastLast = { ...(await foundNow()), seen: await p.js(`(() => { const b = document.querySelector('.hk-search-popup .hk-scroll-area').getBoundingClientRect(), r = document.querySelector('.hk-search-popup .hk-row[aria-selected="true"]')?.getBoundingClientRect(); return !!r && r.top >= b.top - 1 && r.bottom <= b.bottom + 1; })()`),
    scrolls: await p.js(`(() => { const b = document.querySelector('.hk-search-popup .hk-scroll-area'); return b.scrollHeight > b.clientHeight; })()`),
    inside: await p.js(`(() => { const d = document.querySelector('.hk-search-popup'); return d.querySelector('.hk-scroll-area').getBoundingClientRect().bottom <= d.getBoundingClientRect().bottom - 6 && d.scrollTop === 0; })()`) };
await p.js(`document.querySelector('.hk-search-popup').style.maxHeight = ''`);
const rowAt = await p.js(`JSON.stringify((() => { const row = document.querySelectorAll('.hk-search-popup .hk-in-layer .hk-row')[3]; row.scrollIntoView({ block: 'nearest' }); const r = row.getBoundingClientRect(); return { x: r.left + 200, y: r.top + r.height / 2 }; })())`).then(JSON.parse);
await p.mouse('mouseMoved', rowAt.x, rowAt.y, 'none'); await settled();
const pointed = await foundNow();
ok(rest.n > 6 && rest.at === -1 && rest.sign === '0'.repeat(rest.n) && rest.role === 'combobox' && rest.expanded === 'true' && rest.named
    && down.at === 0 && down.field && down.hover && down.shaded === 1 && down.sign === '1' + '0'.repeat(down.n - 1) && down.signLook === '20px,1px,11px,true' && down.named && down.ends === rest.ends
    && back.at === -1 && back.field && back.named && back.shaded === 0 && back.sign === '0'.repeat(back.n) && backAgain.at === -1 && backAgain.field
    && second.at === 1 && second.shaded === 1 && last.at === last.n - 1 && pastLast.at === pastLast.n - 1 && pastLast.shaded === 1 && pastLast.scrolls && pastLast.seen && pastLast.inside
    && pointed.at === 3 && pointed.shaded === 1 && pointed.field,
    `shell stage, search, ↓ ↑: none chosen at rest, the field a combobox; ↓ the first, shaded alone, its ↵ shown as a key sign (20 high, 11 px faint on a hairline), named by the field, focus kept, nothing moved; ↑ from the first back to the field, none chosen, and ↑ again stays there; ↓ from the last stays on it, scrolled into sight in a popup too short for all, the rows shortened inside it and the popup itself unscrolled; the pointer chooses, one shaded (${JSON.stringify({ rest, down, back, backAgain, second, last, pastLast, pointed })})`);
await p.js(`document.querySelector('.hk-search-popup .hk-search > input').value = ''`);
for (const k of 'moon') await p.key(k);
await settled();
const typed = { ...(await foundNow()), inset: await p.js(`(() => { const d = document.querySelector('.hk-search-popup'), r = d.getBoundingClientRect(), s = getComputedStyle(d), b = parseFloat(s.borderLeftWidth);
    const foot = d.querySelector('.hk-in-layer > .hk-list-foot').getBoundingClientRect();
    return [Math.round(d.querySelector('.hk-in-layer .hk-row').getBoundingClientRect().left - r.left - b), Math.round(foot.top - d.querySelector('.hk-in-layer > .hk-scroll').getBoundingClientRect().bottom),
        Math.round(r.bottom - b - foot.bottom), Math.round(foot.left - r.left - b), Math.round(r.right - b - foot.right)].join(); })()`) };
const typedAudit = await p.js(alignAudit);
ok(typedAudit.off.length === 0, `shell stage, search, typed: ${typedAudit.compared} pairs aligned${typedAudit.off.length ? '\n' + report(typedAudit.off) : ''}`);
await p.key('Enter'); await settled();
const entered = await foundNow();
ok(typed.at === -1 && typed.named && typed.n === 2 && typed.inset === '6,6,0,0,0' && !entered.open && entered.said === 'The search page: moon',
    `shell stage, search, typed: none chosen again, the field naming none (the rows redrawn, its old one gone); the rows 6 in from the dialog's side and 6 above the foot, the foot the dialog's whole width at its foot; Enter with none chosen goes to the search page with the words, no row opened (${JSON.stringify({ typed, entered })})`);
const leftNow = () => p.js(`JSON.stringify((() => { const d = document.querySelector('.hk-search-popup'), i = d.querySelector('.hk-search > input'), c = d.querySelector('.hk-row[aria-selected="true"]');
    return { open: d.matches(':modal'), on: document.activeElement === d, typed: i.value, ring: getComputedStyle(d).outlineStyle, chosen: [...d.querySelectorAll('.hk-in-layer .hk-row')].indexOf(c),
        named: c ? d.getAttribute('aria-activedescendant') === c.id : !d.hasAttribute('aria-activedescendant'), said: document.getElementById('said').textContent }; })())`).then(JSON.parse);
await p.click('.hk-opens'); await settled();
await p.js(`document.querySelector('.hk-search-popup .hk-search > input').value = ''`);
for (const k of 'moon') await p.key(k);
await settled();
await p.js(`document.querySelector('.hk-search-popup .hk-list-foot').remove()`);
await p.key('Enter'); await settled();
const leftFor = await leftNow();
await p.key('x'); await settled();
const leftTyped = await leftNow();
await p.key('ArrowDown'); await p.key('ArrowDown'); await settled();
const leftDown = await leftNow();
// The window left for another tab or app and come back to: the page's focus kept, the browser's blur and focus alone.
await p.js(`(() => { const a = document.activeElement; for (const [t, b] of [['blur', false], ['focusout', true], ['focus', false], ['focusin', true]]) a.dispatchEvent(new FocusEvent(t, { bubbles: b })); })()`); await settled();
const leftAway = await leftNow();
await p.key('ArrowUp'); await p.key('ArrowUp'); await settled();
const leftBack = { ...(await leftNow()), field: await p.js(`document.activeElement === document.querySelector('.hk-search-popup .hk-search > input')`) };
await p.key('Enter'); await settled();
const leftAgain = await leftNow();
await p.key('ArrowDown'); await p.key('Enter'); await settled();
const leftOpened = await leftNow();
ok(leftFor.open && leftFor.on && leftFor.typed === 'moon' && leftFor.ring === 'none' && leftFor.chosen === -1 && leftTyped.typed === 'moon' && leftTyped.on
    && leftDown.on && leftDown.chosen === 1 && leftDown.named && leftDown.ring === 'none' && JSON.stringify(leftAway) === JSON.stringify(leftDown) && leftBack.field && leftBack.chosen === -1 && leftBack.named
    && leftAgain.on && !leftOpened.open && leftOpened.said === 'Opened: Under the Ninth Moon',
    `shell stage, search, no search page: Enter with none chosen leaves the field for the popup, open, no ring, typing typing nowhere; ↓ ↑ still choose, the popup naming the row, so still once the window is left and come back to; ↑ from the first back into the field; Enter there opens the chosen (${JSON.stringify({ leftFor, leftTyped, leftDown, leftAway, leftBack, leftAgain, leftOpened })})`);
await p.click('.hk-opens'); await settled();
await p.js(`document.querySelector('.hk-search-popup .hk-search > input').value = ''`);
await p.key('z'); await p.key('z'); await settled();
const nothing = await foundNow();
await p.key('Enter'); await settled();
const enterNothing = await leftNow();
ok(nothing.n === 0 && nothing.expanded === 'false' && enterNothing.open && enterNothing.on && enterNothing.typed === 'zz',
    `shell stage, search: nothing found, the field no longer expanded; Enter leaves the field, the popup open (${JSON.stringify({ nothing, enterNothing })})`);
await p.click('.hk-search-popup .hk-search > input'); await settled();
await p.js(`document.querySelector('.hk-search-popup .hk-search > input').value = ''`);
for (const k of 'moon') await p.key(k);
await settled();
await p.js(`(() => { const row = document.querySelectorAll('.hk-search-popup .hk-in-layer .hk-row')[1];
    row.insertAdjacentHTML('beforeend', '<div class="hk-row-end"><button class="hk-button small" data-hk-act>Download</button></div>');
    row.querySelector('[data-hk-act]').addEventListener('click', () => { document.getElementById('said').textContent = 'Its own action'; }); })()`);
await p.key('ArrowDown'); await p.key('ArrowDown'); await p.key('Enter'); await settled();
const acted = await foundNow();
ok(acted.said === 'Its own action' && acted.open,
    `shell stage, search, a row's own action: Enter on a row with one presses it, not its link (${JSON.stringify(acted)})`);
}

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
    await onStage(query, 1400, 'pills');
    const places = `JSON.stringify([...document.querySelectorAll('#stage hk-segmented > button')].map(b => { const r = b.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(n => Math.round(n * 10)); }))`;
    const was = await p.js(places);
    await p.click('#stage [data-value="planning"]'); await settled();
    const now = await p.js(places);
    const told = await p.js(`[document.querySelector('#stage [data-value="planning"]').getAttribute('aria-checked'), document.getElementById('said').textContent].join(' · ')`);
    ok(was === now && told === 'true · The row said change: planning', `pills ${query || 'at the defaults'}: Plan to read chosen, no pill moves, the change said (${told})`);
}

// 9. The search field: what the app does with the words is said under it; its × empties it.
await onStage('shape=pill', 1400, 'search');
await p.click('#stage input');
for (const k of 'moon') await p.key(k);
const typed = await p.js(`document.getElementById('said').textContent`);
await p.click('#stage .hk-search-clear'); await settled();
const cleared = await p.js(`JSON.stringify({ value: document.querySelector('#stage input').value, said: document.getElementById('said').textContent, focused: document.activeElement === document.querySelector('#stage input') })`);
ok(/^2 of 24 titles have “moon”$/.test(typed) && cleared === '{"value":"","said":"The whole library: 24 titles","focused":true}',
    `search stage: typing "moon" is said (${typed}); the × empties the field, the focus kept, the whole library said (${cleared})`);

// 9b. H3's state line and sign, where the owner sees them: the list's heading with its line, amber
// when stopped, its sign, words and button; as covers, the sign on the covers that wait to sync alone.
await onStage('state-line=warn&kind=covers', 1400, 'list');
const h3Seen = await p.js(`JSON.stringify((() => { const s = document.querySelector('#stage .hk-list-title > .hk-state');
    const waits = ['s2', 's8', 's14', 's20']; // the library's series that wait to sync (common.js: i % 6 === 1)
    const signed = [...document.querySelectorAll('#stage .hk-cover-card')].filter(c => c.querySelector('.hk-cover > .hk-sign.hk-bottom[aria-label]')).map(c => c.dataset.pick ?? c.dataset.id);
    return { warn: s?.classList.contains('warn'), high: s?.getBoundingClientRect().height, sign: !!s?.querySelector(':scope > .hk-icon'), words: s?.querySelector('.hk-state-text')?.textContent,
        button: s?.querySelector(':scope > .hk-button')?.textContent, signs: signed.join(' ') === waits.join(' ') && waits.length > 0 }; })())`);
ok(h3Seen === JSON.stringify({ warn: true, high: 40, sign: true, words: 'No connection: the sync tries again in 5 min.', button: 'Retry', signs: true }),
    `list stage: the state line by the heading, amber, 40 high, its sign, words and button; the sync sign on the waiting covers alone (${h3Seen})`);
// Red (.danger, H9) where it does not work until the owner acts: on the red's tint, its sign red, the words in ink.
await onStage('state-line=danger', 1400, 'list');
const redLine = await p.js(`JSON.stringify((() => { const s = document.querySelector('#stage .hk-list-title > .hk-state'), i = s?.querySelector(':scope > .hk-icon');
    const look = css => { const e = document.createElement('span'); e.style.cssText = css; document.body.append(e); const c = getComputedStyle(e), r = [c.backgroundColor, c.color]; e.remove(); return r; };
    const [tint] = look('background: color-mix(in srgb, var(--danger) 14%, var(--surface-low))'), [, red] = look('color: var(--danger)'), [, ink] = look('color: var(--text)');
    return { danger: s?.classList.contains('danger'), high: s?.getBoundingClientRect().height, ground: s && getComputedStyle(s).backgroundColor === tint, sign: i && getComputedStyle(i).color === red,
        ink: s && getComputedStyle(s.querySelector('.hk-state-text')).color === ink, words: s?.querySelector('.hk-state-text')?.textContent, button: s?.querySelector(':scope > .hk-button.tint')?.textContent }; })())`);
ok(redLine === JSON.stringify({ danger: true, high: 40, ground: true, sign: true, ink: true, words: 'AniList refused the sync: its login has run out.', button: 'Log in' }),
    `list stage: the red state line, 40 high, on the red's tint, its sign red, the words in ink, Log in tinted (${redLine})`);
// The state line at its heading's line's end (H8), sharing it: 12 before the view switch, 24 before the filters on one line.
const stateBefore = [];
for (const [query, next] of [['state-line=on&views=on', '.hk-list-top > .hk-segmented.hk-end'], ['state-line=on&one-line=on&filters=pills', '.hk-list-top > .hk-list-title + *']]) {
    await onStage(query, 1400, 'list');
    // Its words shortened as the app would rewrite them: its button where it was.
    stateBefore.push(await p.js(`(() => { const line = document.querySelector('#stage .hk-list-title > .hk-state'), s = line?.getBoundingClientRect(), n = document.querySelector('#stage ${next}')?.getBoundingClientRect();
        if (!s || !n) return null;
        const at = () => Math.round(line.querySelector(':scope > .hk-button').getBoundingClientRect().left * 10) / 10, was = at();
        line.querySelector('.hk-state-text').textContent = 'Synced'; const now = at();
        return [Math.round(n.left - s.right), Math.abs((s.top + s.bottom) / 2 - (n.top + n.bottom) / 2) < 8, now === was]; })()`));
}
ok(JSON.stringify(stateBefore) === '[[12,true,true],[24,true,true]]', `list stage: the state line at its line's end, 12 before the view switch, 24 before the filters on one line, its button still as its words change (${JSON.stringify(stateBefore)})`);

// 9c. While loading, placeholders (H7, D), where the owner sees them: Load again (1200 ms) shows
// them at once, whole, until the rows come back. The placeholders' opacity read each frame from
// the press until they are gone: seen in the first frames, whole before they go.
await onStage('loading=placeholders', 1400, 'list');
const loadSeen = await p.js(`new Promise(done => { document.getElementById('load').click(); const began = performance.now(); let most = 0, first = null;
    const look = () => { const w = [...document.querySelectorAll('#stage .hk-waiting')]; if (!w.length) return done({ most, first });
        const now = Math.max(...w.map(e => Number(getComputedStyle(e).opacity))); if (first === null && now > 0) first = Math.round(performance.now() - began);
        most = Math.max(most, now); requestAnimationFrame(look); }; look(); })`);
ok(loadSeen.most === 1 && loadSeen.first !== null && loadSeen.first < 250,
    `list stage: Load again shows its placeholders at once, whole (${JSON.stringify(loadSeen)})`);

// 10. Opening a part: the bar one line 56 high at every width; the part's heading under it; the
// parts column showing the part's own link whole, its group's heading with it (from 1200), or folded
// into the Parts button at the bar's start (under it, the button opening them with the link in
// sight). The width menu at Full width while the stage has its whole room.
const frame = `JSON.stringify((() => { const nav = document.getElementById('kc-nav'), n = nav.getBoundingClientRect(), bottom = Math.min(n.bottom, innerHeight);
    const a = nav.querySelector('a[aria-current]').getBoundingClientRect(), h = nav.querySelector('a[aria-current]').closest('ul').previousElementSibling?.getBoundingClientRect() ?? { top: -1, bottom: -1 };
    return { y: Math.round(scrollY), bar: document.querySelector('.kc-top').offsetHeight, head: Math.round(document.querySelector('.kc-work h1').getBoundingClientRect().top - document.querySelector('.kc-top').getBoundingClientRect().bottom),
        folded: document.getElementById('kc-parts-button').checkVisibility() && !nav.checkVisibility(),
        link: a.top >= n.top && a.bottom <= bottom, group: h.top >= n.top && h.bottom <= bottom, width: document.getElementById('kc-width-menu').getAttribute('value') }; })())`;
for (const [width, hash] of [[1000, '#badge'], [1000, '#list'], [1400, '#scrollbar'], [1400, '#back']]) {
    await resize(width);
    await opened(hash);
    const folded = JSON.parse(await p.js(frame)).folded;
    if (width < 1200) { await p.click('#kc-parts-button'); await settled(); }
    const seen = { ...JSON.parse(await p.js(frame)), folded };
    if (width < 1200) await p.click('#kc-parts-button');
    ok(seen.y === 0 && seen.bar === 56 && seen.head > 0 && seen.link && seen.group && seen.width === 'full' && seen.folded === width < 1200,
        `frame at ${width}, ${hash} opened: the bar one line, the heading under it, the parts ${width < 1200 ? 'folded into their button, opened by it' : 'beside'} with the part's link and its group's heading in sight, the stage at its full width (${JSON.stringify(seen)})`);
}
// A link clicked in the navigation stays under the pointer, the navigation scrolled part way first.
await opened('#themes');
const target = await p.js(`(() => { const nav = document.getElementById('kc-nav'); nav.scrollTop = 150; const n = nav.getBoundingClientRect(), middle = (n.top + Math.min(n.bottom, innerHeight)) / 2;
    return [...nav.querySelectorAll('a')].find(a => a.getBoundingClientRect().top > middle).getAttribute('href'); })()`);
const under = `Math.round(document.querySelector('#kc-nav a[href="${target}"]').getBoundingClientRect().top)`;
const was = await p.js(under);
// The link's page is whole once the page says so of that part, not of the one before; then drawn.
await p.click(`#kc-nav a[href="${target}"]`);
await until(`document.documentElement.dataset.ready === 'true' && document.querySelector('#kc-nav a[aria-current]')?.getAttribute('href') === '${target}'`); await settled();
ok(await p.js(under) === was, `frame: a link clicked in the navigation, ${target}, stays where it was (${was} → ${await p.js(under)})`);
await resize(1400);
await opened('#list?w=500');
ok(await p.js(`document.getElementById('kc-width-menu').getAttribute('value') === 'custom'`), 'frame: at 500 wide the width menu says Custom');
await p.click('#kc-width'); await settled();
await p.click('#kc-width-menu [data-value="full"]');
ok(await until(`document.getElementById('kc-width-menu').getAttribute('value') === 'full' && !/w=/.test(location.hash)`), 'frame: Full width from the menu widens the stage, the address naming no width');
// The printed markup breaks its lines between words where it can, never inside class or aria-label.
await p.click('#kc-tab [data-value="markup"]'); await settled();
const broken = await p.js(`(() => { const code = document.getElementById('kc-code');
    const texts = [], walk = document.createTreeWalker(code, NodeFilter.SHOW_TEXT); let at = 0, cut = 0;
    while (walk.nextNode()) { texts.push({ node: walk.currentNode, at }); at += walk.currentNode.length; }
    const point = i => { const t = texts.findLast(t => t.at <= i); return [t.node, i - t.at]; };
    for (const m of code.textContent.matchAll(/[\\w-]{6,}/g)) { const r = document.createRange();
        r.setStart(...point(m.index)); r.setEnd(...point(m.index + m[0].length - 1)); r.setEnd(r.endContainer, r.endOffset + 1);
        if (new Set([...r.getClientRects()].filter(q => q.width).map(q => Math.round(q.top))).size > 1) cut++; }
    return cut; })()`);
ok(broken === 0, `markup: no word of six letters or more is broken across two lines (${broken} broken)`);

// 11. Finding one's way: the parts with options marked in the navigation; the state a word beside
// the heading; over the options, what is changed, Reset all and Copy link; the reviews' windows one
// click each, as wide as the stage really is in such a window.
// The parts column: Using the kit, then the catalogue's groups by what a part is for, each heading its
// icon and name over its built parts, every group open at first (the owner, 11-27); what is not built
// under Not built yet at the foot, folded at first. A heading folds its group, kept for the viewer;
// the group of the part shown too, its heading then marked as holding it; going to a part opens its group.
await p.js(`localStorage.removeItem('house-kit.folded')`);
await opened('#list');
const navOf = `JSON.stringify((() => { const nav = document.getElementById('kc-nav');
    return { using: nav.querySelector('.kc-using a')?.hash, groups: [...nav.querySelectorAll('.kc-group')].map(s => { const b = s.querySelector('.kc-group-head > button');
        return [s.dataset.group, b.textContent.trim(), !!b.querySelector('svg.hk-icon:not(.kc-chevron)')?.childElementCount, b.getAttribute('aria-expanded'), b.hasAttribute('data-holds-shown'), s.querySelector('ul').checkVisibility(),
            [...s.querySelectorAll('a')].map(a => a.hash.slice(1)).join(' ')]; }) }; })())`;
const first = JSON.parse(await p.js(navOf));
const builtIn = g => parts.filter(x => x.group === g && x.state === 'built').map(x => x.id).join(' ');
const notBuilt = parts.filter(x => x.state !== 'built').map(x => x.id).join(' ');
ok(first.using === '#using' && first.groups.map(g => g[0]).join(' ') === 'look controls layers lists messages content settings moving patterns later'
    && first.groups.every(g => g[2]) && first.groups.slice(0, -1).every(g => g[3] === 'true' && g[5] && g[6] === builtIn(g[0]))
    && first.groups.at(-1)[1] === `Not built yet · ${notBuilt.split(' ').length}` && first.groups.at(-1)[3] === 'false' && !first.groups.at(-1)[5] && first.groups.at(-1)[6] === notBuilt
    && first.groups.every(g => !g[4]),
    `nav: Using the kit, the nine groups each with its icon over its built parts, all open, none marked; Not built yet folded at the foot (${JSON.stringify(first)})`);
// The three kinds (the look, the seven groups of parts, the patterns) and Not built yet each start under a rule, no words added.
const ruled = await p.js(`[...document.querySelectorAll('#kc-nav .kc-group')].filter(s => parseFloat(getComputedStyle(s).borderTopWidth) > 0 && parseFloat(getComputedStyle(s).marginTop) > 16).map(s => s.dataset.group).join(' ')`);
ok(ruled === 'controls patterns later', `nav: the kinds set apart by a rule over Controls, Patterns and Not built yet (${ruled})`);
await p.click('.kc-group[data-group="controls"] .kc-group-head > button');
// Controls folding slides Lists up: pressed before it rests, the press met where Lists had been (11-28).
await eased();
await p.click('.kc-group[data-group="lists"] .kc-group-head > button');
await eased();
const foldedHere = JSON.parse(await p.js(navOf));
await opened('#list');
const foldKept = JSON.parse(await p.js(navOf));
await p.js(`location.hash = '#button'`);
await until(`document.querySelector('#kc-nav a[aria-current]')?.hash === '#button'`);
const wentTo = JSON.parse(await p.js(navOf));
await p.js(`localStorage.removeItem('house-kit.folded')`);
const groupIn = (n, g) => n.groups.find(x => x[0] === g);
const foldedWith = (n, g, holds) => groupIn(n, g)[3] === 'false' && !groupIn(n, g)[5] && groupIn(n, g)[4] === holds;
ok(foldedWith(foldedHere, 'controls', false) && foldedWith(foldedHere, 'lists', true) && foldedWith(foldKept, 'controls', false) && groupIn(foldKept, 'lists')[3] === 'true'
    && groupIn(wentTo, 'controls')[3] === 'true' && groupIn(wentTo, 'controls')[5] && !groupIn(wentTo, 'controls')[4] && groupIn(wentTo, 'lists')[3] === 'true',
    `nav: a heading folds its group, the shown part's too, marked as holding it; kept as the page loads anew, but for the group of the part it opens; going to a part of a folded group opens it (${JSON.stringify([groupIn(foldedHere, 'lists'), groupIn(foldKept, 'lists'), groupIn(wentTo, 'controls'), groupIn(wentTo, 'lists')])})`);
// A group folds and opens as a list's sub-rows do (folding.js, whose motion list-options reads
// whole), in the same time: its parts kept shown and covered while it folds, the groups below
// sliding up from where they stood, and gone at the end with its margin; opened, they slide down.
// At Fast in half the time; under Off, and with Unfolds switched off, at once, nothing started. Going to a part of a group
// still folding ends the fold, the group drawn open. Each press and its read in one step, so the
// read is of the fold just started, whatever the device's load.
{
const g = `document.querySelector('#kc-nav .kc-group[data-group="controls"]')`;
const look = `(() => { const s = ${g}, ul = s.querySelector(':scope > ul'), next = s.nextElementSibling, t = e => e.getAnimations()[0], d = a => a ? Math.round(a.effect.getTiming().duration) : 'none';
    return { open: s.querySelector('.kc-group-head > button').getAttribute('aria-expanded'), shown: ul.checkVisibility(), folding: s.hasAttribute('data-folding'), margin: s.style.marginBottom,
        times: d(t(ul)) + '/' + d(t(next)), clip: t(ul)?.effect.getKeyframes().map(k => k.clipPath).join(' > ') ?? '', top: Math.round(next.getBoundingClientRect().top) }; })()`;
const press = () => p.js(`JSON.stringify((() => { ${g}.querySelector('.kc-group-head > button').click(); return ${look}; })())`).then(JSON.parse);
const rest = async () => { await eased(); return JSON.parse(await p.js(`JSON.stringify(${look})`)); };
// On a part of the first group, the column at its top: Controls and the groups below in the window.
await opened('#themes'); await p.js(`document.getElementById('kc-nav').scrollTop = 0`); await eased();
const before = await rest();
const folding = await press(), folded = await rest(), opening = await press(), opened2 = await rest();
const root = `document.documentElement`, was = await p.js(`JSON.stringify({ motion: ${root}.dataset.motion ?? null, off: ${root}.dataset.motionOff ?? null, scale: ${root}.style.getPropertyValue('--motion-scale') })`);
// At Fast, its time halved with every other's (--motion, not a time of its own); under Off and with
// Unfolds off, none (both stop it however its time is written, so only a scaled level shows that).
const scaled = [];
for (const set of [`${root}.dataset.motion = 'off'`, `(${root}.dataset.motion = 'normal', ${root}.dataset.motionOff = 'unfolds')`,
    `(${root}.dataset.motion = 'fast', ${root}.dataset.motionOff = '', ${root}.style.setProperty('--motion-scale', '0.5'))`]) {
    await p.js(set);
    const shut = await press(), open = await press();
    scaled.push([shut.shown, shut.times, open.shown, open.times].join(' '));
}
await eased();
await p.js(`(() => { const was = ${was}, r = ${root}; for (const [k, v] of [['motion', was.motion], ['motionOff', was.off]]) { if (v === null) delete r.dataset[k]; else r.dataset[k] = v; } r.style.setProperty('--motion-scale', was.scale); })()`);
const other = parts.find(x => x.group === 'controls' && x.state === 'built' && x.id !== 'themes').id;
// Its fold slowed to 2 s, so the part is gone to while it runs, however long the going takes.
const unslow = await slowed(g);
await press();
await p.js(`location.hash = '#${other}'`);
await until(`document.querySelector('#kc-nav a[aria-current]')?.hash === '#${other}'`);
const wentWhileFolding = JSON.parse(await p.js(`JSON.stringify(${look})`));
await unslow(); await eased();
await p.js(`localStorage.removeItem('house-kit.folded')`);
ok(before.open === 'true' && folding.open === 'false' && folding.shown && folding.folding && parseFloat(folding.margin) < 0 && folding.times === '240/240' && folding.top === before.top
    && folding.clip === 'inset(0px 0px 0%) > inset(0px 0px 100%)'
    && !folded.shown && !folded.folding && folded.margin === '' && folded.times === 'none/none' && folded.top < before.top
    && opening.open === 'true' && opening.shown && opening.times === '240/240' && opening.top === folded.top && opening.clip === 'inset(0px 0px 100%) > inset(0px 0px 0%)'
    && opened2.shown && opened2.times === 'none/none' && opened2.top === before.top,
    `nav: a group folds as the sub-rows do, in 240 ms at Normal: kept shown and covered as the groups below slide up from where they stood, then gone with its margin; opened, uncovered as they slide down (${JSON.stringify({ before, folding, folded, opening, opened2 })})`);
ok(scaled.join(', ') === 'false none/none true none/none, false none/none true none/none, true 120/120 true 120/120',
    `nav: a group's fold scaled by Animations: at once under Off and with Unfolds off, in 120 ms at Fast (${scaled.join(', ')})`);
ok(wentWhileFolding.open === 'true' && wentWhileFolding.shown && !wentWhileFolding.folding && wentWhileFolding.margin === '' && wentWhileFolding.times === 'none/none',
    `nav: going to a part of a group still folding ends the fold, the group drawn open (${JSON.stringify(wentWhileFolding)})`);
}
// A part not built: its link under Not built yet, its page saying what builds it, a part left until
// a project wants it naming which project.
// A part agreed but not built says what builds it, without a project's name.
await opened('#tile');
const waits = JSON.parse(await p.js(`JSON.stringify({ open: document.querySelector('.kc-group[data-group="later"] ul').checkVisibility(), current: document.querySelector('#kc-nav a[aria-current]')?.hash,
    says: document.querySelector('.kc-unbuilt').textContent, tabs: [...document.querySelectorAll('#kc-tab button')].map(b => b.dataset.value).join(' ') })`));
await opened('#picker');
const agreedSays = await p.js(`document.querySelector('.kc-unbuilt').textContent`);
ok(waits.open && waits.current === '#tile' && /^Not built: waiting until a project wants it \(Sonora and Ventura/.test(waits.says) && waits.tabs === 'options about'
    && /^Not built yet: built when a project needs it\./.test(agreedSays),
    `waiting: the tile under Not built yet, opened for it, its page saying it waits for its project; Options and About alone; the picker, agreed, saying what builds it (${JSON.stringify(waits)} ; ${agreedSays})`);
await opened('#using');
const using = JSON.parse(await p.js(`JSON.stringify({ current: document.querySelector('#kc-nav a[aria-current]')?.hash, items: document.querySelectorAll('.kc-loading li').length, side: !!document.querySelector('.kc-side-box') })`));
ok(using.current === '#using' && using.items > 0 && !using.side, `Using the kit: a page of its own, how a project loads the kit, no tabs beside (${JSON.stringify(using)})`);
const firstPage = async hash => { await opened(hash); return p.js(`document.querySelector('#kc-nav a[aria-current]')?.hash + ' ' + document.querySelector('#kc-page h1')?.textContent`); };
const bare = await firstPage(''), gone = await firstPage('#no-such-part');
ok(bare === '#using Using the kit' && gone === '#using Using the kit', `Using the kit: a bare kit.html opens it, and so does a part no longer in the catalogue (${bare} ; ${gone})`);

const line = `JSON.stringify({ said: document.getElementById('kc-changed').textContent, reset: document.getElementById('kc-reset-all').getAttribute('aria-disabled'), hash: location.hash,
    frame: (d => d.location.pathname.slice(1) + d.location.search)(document.querySelector('.kc-stage iframe').contentDocument) })`;
await opened('#list');
const clean = JSON.parse(await p.js(line));
await opened('#list?count=on&gap=12&w=500');
const two = JSON.parse(await p.js(line));
await p.click('#kc-reset-all');
await until(`location.hash === '#list?w=500'`);
const reset = JSON.parse(await p.js(line));
ok(clean.said === 'Nothing changed' && clean.reset === 'true' && two.said === '2 changed' && two.reset === null
    && reset.said === 'Nothing changed' && reset.hash === '#list?w=500' && !/count=on|gap=12/.test(reset.frame)
    && await p.js(`document.activeElement?.id === 'kc-reset-all'`),
    `side: the changed line counts what is off its default; Reset all, greyed with none, puts each back, the width kept and the focus on it (${JSON.stringify([clean.said, two.said, reset])})`);
await p.js(`navigator.clipboard.writeText = t => { window.copied = t; return Promise.resolve(); }`);
await p.click('#kc-copy-link'); await settled();
ok(await p.js(`window.copied === location.href && /#list\\?w=500$/.test(window.copied) && document.getElementById('kc-link-copied').textContent === 'Copied'`),
    `side: Copy link copies the address, which holds the state (${await p.js(`String(window.copied)`)})`);

await resize(1100);
await opened('#list');
const real = await p.js(`Math.round(document.querySelector('.kc-stage iframe').getBoundingClientRect().width)`);
const wider = await p.js(`document.querySelector('#kc-width-menu [data-value="1400"]').getAttribute('aria-disabled')`);
/** A width picked from the stage's width menu. */
const widthTo = async v => { await p.click('#kc-width'); await settled(); await p.click(`#kc-width-menu [data-value="${v}"]`); await settled(); };
// In a 1000 window, the parts folded, the stage is narrower than in a 1100 one: that window greyed, saying why.
await resize(1000);
await opened('#list');
const from1000 = await p.js(`(b => b.getAttribute('aria-disabled') + ' | ' + b.dataset.tip)(document.querySelector('#kc-width-menu [data-value="1100"]'))`);
ok(/^true \| Wider than the stage's room here \(\d+ px\): the window is narrower than 1100$/.test(from1000), `width: in a 1000 window "As in a 1100 × 700 window" greyed, saying why (${from1000})`);
await resize(1400);
await opened('#list');
await widthTo(1100);
await until(`/w=/.test(location.hash)`);
const as1100 = await p.js(`location.hash + ' | ' + Math.round(document.querySelector('.kc-stage iframe').getBoundingClientRect().width) + ' | ' + document.getElementById('kc-width').textContent`);
await widthTo(1400);
await until(`!/w=/.test(location.hash)`);
const as1400 = await p.js(`location.hash + ' | ' + document.getElementById('kc-width').textContent + ' | ' + document.querySelector('#kc-width-menu [data-value="1400"]').textContent`);
ok(as1100 === `#list?w=${real}&h=700 | ${real} | As in a 1100 × 700 window · ${real} px` && /^#list\?h=900 \| As in a 1400 × 900 window · (\d+) px \| As in a 1400 × 900 window · \1 × \d+ px$/.test(as1400) && wider === 'true',
    `width: "As in a 1100 × 700 window" sets the stage as wide as it is in a 1100 window (${real}); at 1400 "As in a 1400 × 900 window" is the full width; in a 1100 window it is greyed (${as1100} ; ${as1400} ; ${wider})`);
// The windows' heights (11-28), where a part scrolls or flips: a window picked sets the stage as wide
// and as tall as this page gives it there, measured in such a window; the height in the address and
// kept by the grip; a stage holding a layer that whole room, not grown for the layer as it is
// otherwise (560); Full width this window's room again.
const windowed = async (width, height) => { await p.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }); await until(`innerWidth === ${width} && innerHeight === ${height}`); };
const sized = () => p.js(`(r => Math.round(r.width) + ' × ' + Math.round(r.height))(document.querySelector('.kc-stage iframe').getBoundingClientRect())`);
const sizedIn = {};
for (const [w, h] of [[1100, 700], [1400, 900]]) { await windowed(w, h); await opened('#list'); sizedIn[w] = await sized(); }
await resize(1400);
await opened('#list');
const own = await sized();
await widthTo(1100);
await until(`/h=700/.test(location.hash)`);
const short = `${await p.js(`location.hash + ' | ' + document.getElementById('kc-width').textContent`)} | ${await sized()}`;
await p.js(`document.querySelector('.kc-handle').focus()`);
await p.key('ArrowLeft', 8);
await until(`/w=\\d+&h=700$/.test(location.hash) && !/w=${sizedIn[1100].split(' ')[0]}/.test(location.hash)`);
const dragged = `${await p.js(`document.getElementById('kc-width').textContent`)} | ${(await sized()).split(' × ')[1]}`;
await widthTo(1400);
await until(`/h=900/.test(location.hash)`);
const tallish = `${await p.js(`location.hash + ' | ' + document.getElementById('kc-width').textContent`)} | ${await sized()}`;
await widthTo('full');
await until(`!/h=/.test(location.hash)`);
const ownAgain = await sized();
await opened('#dialog?w=' + sizedIn[1100].split(' ')[0] + '&h=700');
const layered = await sized();
const [w1100, h1100] = sizedIn[1100].split(' × '), [w1400] = sizedIn[1400].split(' × ');
ok(short === `#list?w=${w1100}&h=700 | As in a 1100 × 700 window · ${w1100} px | ${sizedIn[1100]}`
    && dragged === `Custom · ${w1100 - 100} px · 700 high | ${h1100}`
    && tallish === `#list?h=900 | As in a 1400 × 900 window · ${w1400} px | ${sizedIn[1400]}`
    && ownAgain === own && own !== sizedIn[1400] && layered === sizedIn[1100] && h1100 < 560,
    `size: "As in a 1100 × 700 window" sets the stage as in that window, the grip keeping its height; "1400 × 900" too; Full width this window's; a dialog's stage that room, not grown (${JSON.stringify({ sizedIn, own, short, dragged, tallish, ownAgain, layered })})`);

// 12. The options, compact (the owner's pick C, 11-27): each its name, what it does and the markup
// that switches it on in the name's tooltip, no code in the tab; grouped as the list reads, top to
// bottom, the ones not built yet last, folded under Not built yet. The stage's own content (On the
// stage only) on the stage's line, never among them. The list has none unbuilt now, so the last is
// seen on the setting, whose unbuilt rows are those isBuilt says.
const sideOf = `JSON.stringify((() => { const side = document.getElementById('kc-side'), rows = [...side.querySelectorAll('[data-option]')];
    const name = r => r.querySelector('.kc-option-name, .hk-setting-label');
    return { rows: rows.length, silent: rows.filter(r => !name(r)?.dataset.tip?.trim()).map(r => r.dataset.option),
        tip: name(side.querySelector('[data-option="count"]') ?? side)?.dataset.tip ?? '', code: side.querySelectorAll('code').length,
        heads: [...side.querySelectorAll('h3')].map(h => h.textContent).join(' | '), order: rows.map(r => r.dataset.option).join(' '),
        later: rows.filter(r => r.closest('details.kc-not-built:not([open])')).map(r => r.dataset.option).join(' '),
        stage: [...document.querySelectorAll('#kc-on-stage [data-option]')].map(r => r.dataset.option).join(' ') }; })())`;
await opened('#setting');
const setting = JSON.parse(await p.js(sideOf));
await opened('#list');
const told = JSON.parse(await p.js(sideOf)), unbuilt = partOf('setting').options.filter(o => !isBuilt(o)).map(o => o.id).join(' ');
const ownStage = partOf('list').options.filter(o => o.group === 'On the stage only').map(o => o.id).join(' ');
ok(told.rows === partOf('list').options.length - ownStage.split(' ').length && told.silent.length === 0 && /^.+ In the markup: .*hk-list-count/.test(told.tip) && told.code === 0
    && told.heads === 'Layout | Above the list | Header row | Selecting rows | Rows | Columns | Groups and loading | In a layer' && told.later === '' && told.stage === ownStage
    && unbuilt !== '' && setting.later === unbuilt && setting.order.endsWith(` ${unbuilt}`) && setting.silent.length === 0,
    `side: each option says what it does in its name's tooltip, the markup there too; grouped as the list reads, the unbuilt last and folded, the stage's own on its line (${JSON.stringify(told)} ; setting ${JSON.stringify(setting)}, unbuilt "${unbuilt}")`);

// 12b. A part's page lists its parts (options.js `places`): those its picks allow, each a link to the
//      part's page with its picks, the marks in the link's tooltip, what it holds last; on a part
//      with no recipe every entry, saying what it needs; a part placing nothing has no section.
const partsOn = `JSON.stringify([...document.querySelectorAll('#kc-parts li')].map(l => [l.querySelector('a')?.getAttribute('href') ?? '', l.querySelector('a')?.dataset.tip ?? '', l.textContent]))`;
await opened('#dialog');
const dialogParts = JSON.parse(await p.js(partsOn));
await opened('#dialog?close=on');
const closeParts = JSON.parse(await p.js(partsOn));
await opened('#menu');
const menuParts = JSON.parse(await p.js(partsOn));
await opened('#menu?facets=one&field=on');
const fieldParts = JSON.parse(await p.js(partsOn));
await opened('#pills');
const noParts = await p.js(`document.getElementById('kc-parts') === null`);
await opened('#list');   // where the next checks start
ok(dialogParts.length === 2 && closeParts.length === 3 && closeParts[0][0] === '#icon-button?small=on' && closeParts[0][1] === 'In the markup: [data-close]'
    && closeParts[2][0] === '' && closeParts[2][2] === partOf('dialog').holds.says
    && menuParts.length === 2 && fieldParts.length === 3 && fieldParts[2][0] === '#search' && fieldParts[2][1] === 'In the markup: .hk-head' && noParts,
    `parts: a page lists its parts as its picks allow, each a link with its picks (dialog ${JSON.stringify(dialogParts.map(l => l[0]))}, with × ${JSON.stringify(closeParts.map(l => l[0] + ' ' + l[1]))}; menu ${menuParts.length} of ${partOf('menu').places.length}, with its field ${JSON.stringify(fieldParts.map(l => l[0]))}; pills none ${noParts})`);

// A greyed option says every condition it needs, one line each with the house's reason in its
// tooltip and a button setting it; the focus comes back to the option.
const needsOn = `JSON.stringify({ hash: location.hash, focus: document.activeElement.closest('[data-option]')?.dataset.option ?? document.activeElement.localName,
    greyed: document.getElementById('opt-sort-outlined').hasAttribute('disabled'),
    lines: [...document.querySelectorAll('[data-option="sort-outlined"] .kc-needs')].map(l => [l.querySelector('span').textContent, l.querySelector('span').dataset.tip, l.querySelector('[data-fix]')?.dataset.tip ?? '']) })`;
const both = JSON.parse(await p.js(needsOn));
await p.click('[data-option="sort-outlined"] [data-fix="sort"]');
await until(`/sort=menu-tools/.test(location.hash)`);
const one = JSON.parse(await p.js(needsOn));
await p.click('[data-option="sort-outlined"] [data-fix="filters"]');
await until(`/filters=chips/.test(location.hash)`);
const met = JSON.parse(await p.js(needsOn));
ok(both.greyed && both.lines.length === 2 && both.lines[0].join(' | ') === "Needs Sorting: After the filters | It is the menu's button among the tools that is outlined | Set Sorting to After the filters"
    && both.lines[1].join(' | ') === 'Needs Filters: Chips, pick several or Chips that open a menu | It is outlined as the chips beside it | Set Filters to Chips, pick several'
    && one.hash === '#list?sort=menu-tools' && one.focus === 'sort-outlined' && one.greyed && one.lines.length === 1
    && /^#list\?(?=.*filters=chips)(?=.*sort=menu-tools)/.test(met.hash) && met.focus === 'sort-outlined' && !met.greyed && met.lines.length === 0,
    `needs: Sort button outlined says both its needs, each set by its button, the focus back on it, then it is free (${JSON.stringify([both, one, met])})`);
// A greyed value says every set of conditions it could have in its tooltip.
await opened('#list');
const value = await p.js(`document.querySelector('#opt-head [data-value="none"]').dataset.tip`);
ok(/^Needs Groups under headings on and Sorting: None, After the filters or A direction button alone, or Tick boxes off and Sorting: None, After the filters or A direction button alone: with no head row/.test(value), `needs: a greyed value's tooltip says each way to have it (${value})`);

// A pick that puts others back to their default says which and why; Undo restores the state before.
// The line comes in over the options, and the switch stays under the pointer.
await opened('#list?picks=off&sub-rows=on');
const switchAt = `Math.round(document.querySelector('#opt-picks button').getBoundingClientRect().top)`;
await p.js(`document.querySelector('#opt-picks button').scrollIntoView({ block: 'center' })`);
const atFirst = await p.js(switchAt);
await p.click('#opt-picks button');
await until(`location.hash === '#list'`);
const turned = JSON.parse(await p.js(`JSON.stringify({ hash: location.hash, said: document.querySelector('.hk-message')?.textContent ?? '', moved: ${switchAt} - ${atFirst} })`));
if (await p.js(`!!document.querySelector('.hk-message-undo')`)) { await p.click('.hk-message-undo'); await until(`/sub-rows=on/.test(location.hash)`); }
await settled();
const undone = JSON.parse(await p.js(`JSON.stringify({ q: [...new URLSearchParams(location.hash.split('?')[1] ?? '')].sort().join(' '), said: !!document.querySelector('.hk-message .hk-message-undo')?.checkVisibility(),
    focus: document.activeElement.closest('[data-option]')?.dataset.option, picks: document.getElementById('opt-picks').hasAttribute('checked'),
    frame: (d => d.location.pathname.slice(1) + d.location.search)(document.querySelector('.kc-stage iframe').contentDocument) })`));
// Lines coming above it: Set under Rows that open turns tick boxes off, and the two options over it
// that need them each gain a needs line (44 each); the option stays where it was all the same.
await opened('#list');
const rowsAt = `Math.round(document.querySelector('[data-option="sub-rows"]').getBoundingClientRect().top)`;
await p.js(`document.querySelector('[data-option="sub-rows"]').scrollIntoView({ block: 'center' })`);
const rowsFirst = await p.js(rowsAt);
await p.click('[data-option="sub-rows"] [data-fix="picks"]');
await until(`/picks=off/.test(location.hash)`); await settled();
const rowsMoved = (await p.js(rowsAt)) - rowsFirst;
ok(/^Rows that open turned off: it needs Tick boxes offUndo/.test(turned.said) && turned.moved === 0 && undone.q === 'picks,off sub-rows,on' && !undone.said && undone.focus === 'picks' && !undone.picks
    && /picks=off/.test(undone.frame) && /sub-rows=on/.test(undone.frame) && rowsMoved === 0,
    `turned off: tick boxes on turn off Rows that open, said with why; Undo puts both back, the stage too, the focus on the switch (${JSON.stringify([turned, undone])}); Rows that open stays put as lines come above it (moved ${rowsMoved})`);

// A link naming a value its needs rule out (the rework's fault 18): the notice over the options says
// what it asked for and what that needs; its Set sets both; gone at the pick.
await opened('#list?sub-rows=on');
const askedFor = JSON.parse(await p.js(`JSON.stringify({ said: document.querySelector('#kc-side .hk-notice')?.textContent ?? '', hash: location.hash })`));
// Set clicked only where it is: with no notice the check still says what was missing.
if (await p.js(`!!document.querySelector('#kc-side [data-asked-set]')`)) { await p.click('#kc-side [data-asked-set]'); await until(`/sub-rows=on/.test(location.hash)`); }
const askedSet = JSON.parse(await p.js(`JSON.stringify({ hash: location.hash, notice: !!document.querySelector('#kc-side .hk-notice'), sub: document.getElementById('opt-sub-rows').hasAttribute('checked') })`));
ok(askedFor.said.replace(/\s+/g, ' ').trim() === 'The link asked for Rows that open: it needs Tick boxes off. Set' && askedFor.hash === '#list?sub-rows=on'
    && /picks=off/.test(askedSet.hash) && /sub-rows=on/.test(askedSet.hash) && askedSet.sub && !askedSet.notice,
    `asked: a link asking for Rows that open with Tick boxes on says so over the options; Set turns tick boxes off and the rows on (${JSON.stringify([askedFor, askedSet])})`);

// A part opened from the page (a link, Back): its own page drawn whole. The address and "ready" do
// not say it alone: until the page's hashchange runs, the part before still stands whole under the
// new address, and a press then lands on the page going (a device under load, 12-05: About pressed
// there, the part opened on Options). Its hashchange marks the nav and unsets "ready" at once.
const partOpen = id => until(`location.hash === '#${id}' && document.querySelector('#kc-nav [aria-current]')?.hash === '#${id}' && document.documentElement.dataset.ready === 'true'`);

// Find a part: Ctrl K opens the kit's search popup over every part; typed words narrow it, ↓ and
// Enter open the part chosen, the popup closed.
await opened('#list');
await p.key('k', 2);
await until(`document.getElementById('kc-find-popup').open && document.activeElement === document.querySelector('#kc-find-popup input')`);
const everyPart = await p.js(`document.querySelectorAll('#kc-found .hk-row').length`);
await p.js(`(f => { f.value = 'badg'; f.dispatchEvent(new Event('input', { bubbles: true })); })(document.querySelector('#kc-find-popup input'))`);
const foundRows = await p.js(`[...document.querySelectorAll('#kc-found .hk-row')].map(r => r.querySelector('a').hash).join(' ')`);
await p.key('ArrowDown'); await p.key('Enter');
await partOpen('badge'); await settled();
const foundOpen = await p.js(`location.hash + ' ' + document.getElementById('kc-find-popup').open`);
// A row clicked with the pointer opens its part too, the popup closed (Enter closes it another way);
// Back returns to the part before, the link's step the only one made. Each step only where the one
// before held: the popup left open keeps "badg" (no list row), a click gone nowhere has no Back.
let clickedOpen = '', backTo = '';
if (foundOpen === '#badge false') {
    await p.key('k', 2);
    await until(`document.getElementById('kc-find-popup').open`); await eased();
    await p.click('#kc-found a[href="#list"]');
    await partOpen('list'); await settled();
    // Closed by the popup's own close, focus back on its button: the link's step would close it too
    // (a step arrived at closes every layer), and leave focus nowhere.
    clickedOpen = await p.js(`location.hash + ' ' + document.getElementById('kc-find-popup').open + ' ' + document.activeElement?.id`);
}
if (clickedOpen === '#list false kc-find') {
    await p.js(`history.back()`);
    await partOpen('badge'); await settled();
    backTo = await p.js(`location.hash + ' ' + document.querySelector('#kc-nav [aria-current]')?.hash`);
}
ok(everyPart === parts.length + 1 && foundRows === '#badge' && foundOpen === '#badge false' && clickedOpen === '#list false kc-find' && backTo === '#badge #badge',
    `find: Ctrl K opens every part and Using the kit (${everyPart}); "badg" finds the badge (${foundRows}); ↓ Enter opens it, the popup closed (${foundOpen}); a row clicked too, focus back on Find (${clickedOpen}); Back returns to the badge (${backTo})`);

// Ctrl K again closes it (topbar.js), and held on, it neither opens it again nor reaches the browser.
await opened('#list');
await p.js(`window.kept = []; addEventListener('keydown', e => { if (e.key === 'k') kept.push(e.defaultPrevented); })`);
const findHeld = () => p.js(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, repeat: true, bubbles: true, cancelable: true }))`);
const findNow = () => p.js(`document.getElementById('kc-find-popup').open + ' ' + document.activeElement?.id`);
await p.key('k', 2); await until(`document.getElementById('kc-find-popup').open`);
await findHeld(); await settled();
const findOpen = await findNow();
await p.key('k', 2); await settled();
const findShut = await findNow();
await findHeld(); await settled();
const findStill = await findNow(), findKept = await p.js(`kept.join()`);
ok(findOpen.startsWith('true') && findShut === 'false kc-find' && findStill === findShut && findKept === 'true,true,true,true',
    `find: Ctrl K again closes it, focus back on Find; held, it opens or closes once, no repeat reaching the browser (${[findOpen, findShut, findStill, findKept].join('; ')})`);

// The tabs beside the stage: a new part opens on Options; Its parts only where it places something;
// the Options tab's scroll kept for each part.
await opened('#list');
await p.js(`document.getElementById('kc-side').scrollTop = 300`);
await p.click('#kc-nav a[href="#button"]');
await partOpen('button');
await p.click('#kc-tab [data-value="about"]'); await settled();
const onAbout = await p.js(`[...document.querySelectorAll('.kc-pane')].filter(p => p.checkVisibility()).map(p => p.dataset.pane).join(' ')`);
await p.click('#kc-nav a[href="#list"]');
await partOpen('list'); await settled();
const back =JSON.parse(await p.js(`JSON.stringify({ tab: document.getElementById('kc-tab').value, scroll: document.getElementById('kc-side').scrollTop })`));
ok(onAbout === 'about' && back.tab === 'options' && back.scroll === 300,
    `tabs: About shows its pane alone; a part opened again opens on Options where its scroll was left (${onAbout} ; ${JSON.stringify(back)})`);

// 12b. The button as wide as its column (H5, item 12; Manhwara's series page, its first column), on
// the button's stage: a column that does not stretch what it holds, so .hk-fill alone makes each
// button its width, its words centred. The art and the facts are checked in controls; the screen
// that places them is Manhwara's own (reviews/h5-2026-11-18/manhwara/).
await onStage('fill=on', 1400, 'button'); await p.drawn();
const columnOf = `JSON.stringify((() => { const k = document.querySelector('.app-column'), R = e => e.getBoundingClientRect(), S = e => getComputedStyle(e), pill = k.querySelector('hk-status > .hk-status-pill');
    const buttons = [...k.querySelectorAll(':scope > .hk-button')].map(b => { const r = R(b), rg = document.createRange(); rg.selectNodeContents(b); const w = rg.getBoundingClientRect();
        return { w: Math.round(r.width), column: Math.round(R(k).width), centred: Math.abs((w.left + w.right) / 2 - (r.left + r.right) / 2) < 1 }; });
    const cover = k.querySelector('.hk-cover-picture'), last = k.lastElementChild;
    return { buttons, bottom: Math.round(R(last).bottom - R(k).top), cover: cover && { w: Math.round(R(cover).width), radius: S(cover).borderTopLeftRadius },
        pill: pill && { w: Math.round(R(pill).width), h: Math.round(R(pill).height), radius: S(pill).borderTopLeftRadius, size: S(pill).fontSize,
            name: pill.querySelector('.hk-status-name').textContent, dot: S(pill.querySelector('.hk-swatch')).display !== 'none',
            add: (a => a && S(a).display !== 'none' && R(a).width > 0 ? Number(S(a).opacity) : 0)(pill.querySelector('.hk-status-add')) } }; })())`;
const filled = JSON.parse(await p.js(columnOf));
ok(filled.buttons.length === 1 && filled.buttons.every(b => b.w === b.column && b.column === 260 && b.centred),
    `button stage: fill=on, the main action as wide as its column of 260, its words centred, no Bookmark button (${JSON.stringify(filled.buttons)})`);
// Not yet in the library (19b, the owner, 2026-11-23): the status picker empty under it, the one way
// in, a button's 260 × 40 at 12 corners: + Bookmark, the + as strong as the words, no grey dot.
ok(filled.pill?.w === 260 && filled.pill.h === 40 && filled.pill.radius === '12px' && filled.pill.name === 'Bookmark' && filled.pill.add === 1 && !filled.pill.dot,
    `button stage: fill=on, not in the library, the status picker empty, + Bookmark, 260 × 40 at 12 corners, no dot (${JSON.stringify(filled.pill)})`);
// Cover above (H5, item 12; the owner, 2026-11-21): the cover large, the column's width at 18
// corners; opening nothing, it does not grow under the pointer.
await onStage('fill=on&cover=on', 1400, 'button'); await p.drawn();
const covered = JSON.parse(await p.js(columnOf));
ok(covered.cover?.w === 260 && covered.cover.radius === '18px',
    `button stage: cover=on, the cover large, its column's 260 wide at 18 corners (${JSON.stringify(covered.cover)})`);
{
    const c = await p.centre('.app-column .hk-cover');
    await p.mouse('mouseMoved', c.x, c.y, 'none'); await eased();
    const scale = await p.js(`new DOMMatrix(getComputedStyle(document.querySelector('.app-column .hk-cover-picture > img')).transform).a`);
    await p.mouse('mouseMoved', 1, 1, 'none');
    ok(Number(scale) === 1, `button stage: cover=on, the large cover, opening nothing, keeps its size under the pointer (scale ${scale})`);
}
// In the library: the same picker with its status, a button's 260 × 40 at 12 corners, 14 px, its
// dot and no +, so the column ends where it did.
await onStage('fill=on&library=on', 1400, 'button'); await p.drawn();
const kept = JSON.parse(await p.js(columnOf));
ok(kept.pill?.w === 260 && kept.pill.h === 40 && kept.pill.radius === '12px' && kept.pill.size === '14px' && kept.pill.dot && !kept.pill.add && kept.pill.name !== 'Bookmark' && kept.bottom === filled.bottom,
    `button stage: library=on, the status picker with its status, 260 × 40 at 12 corners, 14 px, its dot, the column ending where it did (${JSON.stringify({ pill: kept.pill, bottom: [kept.bottom, filled.bottom] })})`);

// 13. kit.html itself aligned (the stages are checked in 1): every part's page, its navigation, side
// and markup. The Turned off line is not: its words take two lines, and the check judges one-line things.
await opened('#themes');
const off = [];
let pairs = 0;
for (const { id } of parts) {
    // Reached within the page, as by its link: whole once the page says so of this part, not of the one before.
    await p.js(`location.hash = '#${id}'`);
    await until(`document.documentElement.dataset.ready === 'true' && document.querySelector('#kc-nav a[aria-current]')?.hash === '#${id}'`);
    await p.drawn();
    const a = await p.js(alignAudit);
    pairs += a.compared;
    off.push(...a.off.map(f => ({ ...f, parent: id + ': ' + f.parent })));
}
ok(off.length === 0 && pairs > 1000, `alignment on kit.html: every part's page, ${parts.length} pages, ${pairs} pairs` + (off.length ? '\n' + report(off) : ''));

// 14. A part's first frames (H7, the two flashes the owner saw, 11-25; kit/measure/first-frames.mjs):
// from the first frame of kit.html and of each stage, no menu or panel drawn while not open (drawn in
// the flow before its script, then faded as a closing one). Read each frame by a watcher put into
// every page before its own scripts; kit.html opened anew, then four parts pressed (the facts
// holding a menu). The checks' page frames none since back's recipe (11-26).
{
    const watcher = `(() => { const seen = top.__flashes ??= [];
        const look = () => {
            for (const l of document.querySelectorAll('hk-menu, hk-popover')) {
                const r = l.getBoundingClientRect();
                if (!l.matches(':popover-open') && r.width && r.height && l.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
                    seen.push(location.pathname + ' ' + (l.id || l.localName) + ' drawn, not open');
            }
            requestAnimationFrame(look);
        };
        look(); })()`;
    const { result: { identifier } } = await p.send('Page.addScriptToEvaluateOnNewDocument', { source: watcher });
    await opened('#badge');
    let frames = 0;
    for (const id of ['facts', 'back', 'settings', 'list']) {
        await p.js(`document.querySelector('#kc-nav a[href="#${id}"]').click()`);
        await until(`document.documentElement.dataset.ready === 'true' && document.querySelector('#kc-nav a[aria-current]')?.hash === '#${id}'`);
        await p.drawn(20);
        frames++;
    }
    const flashes = [...new Set(await p.js('top.__flashes ?? []'))];
    await p.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    ok(frames === 4 && flashes.length === 0, `a part's first frames: no menu or panel drawn before it opens (kit.html and ${frames} parts pressed${flashes.length ? '; ' + flashes.join('; ') : ''})`);
}

// 15. A part's tab shows its page at once (H7, the owner's ask 11-25; kit/measure/stage-frames.mjs):
// each frame after a part's link is pressed, the stage in sight is the part's before, or the new
// part's drawn at its height: never an empty one (no page yet, a recipe not yet drawn), none at
// all, nor one growing to its height. Parts pressed: a stage short and tall, one not built; then
// one from back's stage gone to places.html by its link: since back's recipe (11-26) the one stage
// of a built part that cannot draw the next in place, so loaded anew, the page before kept.
{
    const off = [];
    let pressed = 0, gone = false;
    await opened('#badge');
    for (const id of ['facts', 'list', 'settings', 'slider', 'tile', 'places', 'facts']) {
        if (id === 'places') {
            await opened('#back');
            await inStage(`d.querySelector('#stage a.hk-link')?.click()`);
            gone = await until(`(d => d?.location.pathname.endsWith('/web/test/places.html') && d.documentElement?.dataset.ready === 'true')(document.querySelector('.kc-stage iframe').contentDocument)`);
            continue;
        }
        const r = await p.js(`new Promise(done => {
            const inSight = () => [...document.querySelectorAll('#kc-page .kc-stage iframe')].find(f => f.checkVisibility({ visibilityProperty: true }));
            const old = inSight(), log = [];
            let after = -1;
            const look = () => {
                const f = inSight(), d = f?.contentDocument;
                let shows = 'none';
                if (f === old && f) shows = 'before';
                else if (f) shows = !d || d.URL === 'about:blank' || !d.body ? 'empty (no page)'
                    : /stage\\.html/.test(d.URL) && !d.getElementById('stage')?.childElementCount ? 'empty (recipe)' : 'drawn';
                log.push({ shows, h: f ? Math.round(f.getBoundingClientRect().height) : 0 });
                if (after < 0 && shows !== 'before' && document.documentElement.dataset.ready === 'true') after = log.length;
                // Ended 20 frames after whole, or at 300 frames where it never is: a wait of the suite's
                // own (until) says that, this one never hangs it.
                if ((after >= 0 && log.length - after >= 20) || log.length >= 300) return done(log);
                requestAnimationFrame(look);
            };
            document.querySelector('#kc-nav a[href="#${id}"]').click();
            look();
        })`);
        pressed++;
        const built = r.at(-1).shows !== 'none', end = r.at(-1).h;
        for (const [n, f] of r.entries()) {
            if (f.shows === 'before') continue;
            if (!built ? f.shows !== 'none' : f.shows !== 'drawn' || f.h !== end) off.push(`${id} frame ${n}: ${f.shows}${f.shows === 'drawn' ? ` ${f.h} px, then ${end}` : ''}`);
        }
    }
    ok(gone && pressed === 6 && off.length === 0, `a part's tab shows its page at once: the stage before until the new one is drawn at its height (${pressed} parts pressed, the last from places.html${gone ? '' : ', which never came in the stage'}${off.length ? '; ' + [...new Set(off)].slice(0, 6).join('; ') : ''})`);
}

// 16. A part drawn in the stage as it stands (the owner's sure, 11-25; a page loaded anew is ~70 ms):
// pressed from a part's stage, the same page draws it, and each frame the page's heading and its
// stage are the same part's, the stage never empty nor growing to its height. Then what the part
// before left: a dialog open on it closed (and the page not taken back a step), and a pick drawn in
// place too, its address followed.
{
    const press = (id, act = `document.querySelector('#kc-nav a[href="#${id}"]').click()`) => p.js(`new Promise(done => {
        const frame = () => document.querySelector('#kc-page > .kc-shown .kc-stage iframe');
        const f = frame(), heading = () => document.querySelector('#kc-page > .kc-shown h1')?.textContent;
        f.contentWindow.__kept = true;
        const was = f.contentDocument.location.search, before = heading(), log = [];
        let after = -1;
        const look = () => {
            const g = frame(), d = g?.contentDocument;
            const moved = d?.location.search !== was;
            const empty = !d?.body || (/stage\\.html/.test(d.URL) && !d.getElementById('stage')?.childElementCount);
            log.push({ moved, empty, same: moved === (heading() !== before) || ${act.includes('kc-nav') ? 'false' : 'true'}, h: Math.round(g?.getBoundingClientRect().height ?? 0) });
            if (after < 0 && moved && document.documentElement.dataset.ready === 'true') after = log.length;
            // Ended 20 frames after whole, or at 300 where it never is (the suite's until says that).
            if ((after >= 0 && log.length - after >= 20) || log.length >= 300) return done({ log, kept: g === f && g.contentWindow.__kept === true, inert: document.querySelector('#kc-page > .kc-shown')?.inert });
            requestAnimationFrame(look);
        };
        ${act};
        look();
    })`);
    const off = [];
    const judge = (id, r) => {
        if (!r.kept) off.push(`${id}: its stage loaded anew`);
        if (r.inert) off.push(`${id}: the page left inert`);
        const end = r.log.at(-1).h;
        for (const [n, f] of r.log.entries()) {
            if (f.empty) off.push(`${id} frame ${n}: an empty stage`);
            if (!f.same) off.push(`${id} frame ${n}: the heading and the stage of different parts`);
            if (f.moved && f.h !== end) off.push(`${id} frame ${n}: ${f.h} px, then ${end}`);
        }
    };
    let pressed = 0;
    await opened('#badge');
    for (const id of ['button', 'list', 'tabs']) { judge(id, await press(id)); pressed++; }
    ok(pressed === 3 && off.length === 0, `a part drawn in place: the stage's page kept, the heading and the stage one part's each frame (${pressed} parts pressed${off.length ? '; ' + [...new Set(off)].slice(0, 6).join('; ') : ''})`);

    await opened('#dialog');
    await openStageDialog();
    const opening = await inStage(`!!d.querySelector(':modal')`);
    const r = await press('button');
    await p.drawn(10);
    const left = JSON.parse(await p.js(`JSON.stringify({ hash: location.hash, open: !!document.querySelector('.kc-stage iframe').contentDocument.querySelector(':modal, :popover-open') })`));
    // Closed, not only gone: the new stage drops the dialog from the page, but a layer still held
    // (layers.js's stack) spends the next Esc and the next press on a dialog no longer there.
    left.escSpent = await inStage(`(() => { const e = new d.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }); d.body.dispatchEvent(e); return e.defaultPrevented; })()`);
    ok(opening && r.kept && !left.open && !left.escSpent && left.hash === '#button', `a part drawn in place: a dialog open on the part before closed, the page left where it is (${JSON.stringify({ opening, kept: r.kept, ...left })})`);

    const picked = await press('button', `document.querySelector('#opt-small button').click()`);
    const shows = await inStage(`JSON.stringify({ address: d.location.search, drawn: !!d.querySelector('#stage .hk-button') })`).then(JSON.parse);
    off.length = 0;
    judge('a pick', picked);
    ok(picked.kept && /small=on/.test(shows.address) && shows.drawn && off.length === 0, `a part drawn in place: a pick drawn in the stage as it stands, its address followed (${JSON.stringify({ kept: picked.kept, ...shows, off })})`);
}

await finish();
