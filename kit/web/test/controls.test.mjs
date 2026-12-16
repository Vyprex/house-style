// The web kit's controls on the checks' page (fixture.html), in headless Chrome: what each says, that nothing resizes or
// moves when it is used, the reset arrows, and the alignment check over the whole page.
// Usage: node kit/web/test/controls.test.mjs. Exit status 1 when any check fails.

import { serveKit } from './server.mjs';
import { launch } from '../../../checks/browser.mjs';
import { alignAudit, report } from '../../../checks/align.mjs';
import { waits } from './waits.mjs';

const { server, port } = await serveKit();
const p = await launch();
// Made before the page loads, so the page counts its Backs (waits.mjs).
const { until, settled, eased, slowed, late } = waits(p);
await p.load(`http://localhost:${port}/web/test/fixture.html`);
await p.drawn();

let failures = 0;
const ok = (c, what) => { if (!c) failures++; console.log((c ? 'ok    ' : 'FAIL  ') + what); };
// A row ticked in the page's HTML, before picks.js loaded: marked and tinted once the page is up, as
// the :has() over aria-checked drew it by itself before its marks stood in for it (H7). picks.js, a
// module, runs after the first frame, so the tint eases in; read where it ends.
await eased();
const tickedEarly = JSON.parse(await p.js(`JSON.stringify((() => { const r = document.querySelector('#ticked-early .hk-row'), probe = document.createElement('span');
    probe.style.backgroundColor = 'var(--accent-soft)'; document.body.append(probe); const tint = getComputedStyle(probe).backgroundColor; probe.remove();
    return { marked: r.hasAttribute('data-hk-picked'), ground: getComputedStyle(r).backgroundColor, tint }; })())`));
ok(tickedEarly.marked && tickedEarly.ground === tickedEarly.tint, `pick: a row ticked in the page's HTML is tinted once the page is up (${JSON.stringify(tickedEarly)})`);
// An app's own row (any [data-pick], not the kit's .hk-row) is marked as the kit's are, and its list
// with it, so its styles need no :has() over the whole list (Manhwara's Library before its carry, H8).
const ownRow = JSON.parse(await p.js(`new Promise(done => { const l = document.createElement('hk-picks');
    l.innerHTML = '<div class="own-row" data-pick="a"><span><span class="hk-check" role="checkbox" aria-checked="false"></span></span></div>'; document.body.append(l);
    requestAnimationFrame(() => { l.querySelector('.hk-check').setAttribute('aria-checked', 'true');
        requestAnimationFrame(() => { const r = l.querySelector('.own-row'), was = { row: r.hasAttribute('data-hk-picked'), list: l.hasAttribute('data-hk-any-picked') }; l.remove(); done(JSON.stringify(was)); }); }); })`));
ok(ownRow.row && ownRow.list, `pick: an app's own row with data-pick is marked picked as it is ticked, its list marked too (${JSON.stringify(ownRow)})`);
/** Size and place inside its card, so the page scrolling to it is not taken for movement. */
const box = sel => p.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); const r = e.getBoundingClientRect(); const c = e.closest('.kp-control').getBoundingClientRect();
    return [r.x - c.x, r.y - c.y, r.width, r.height].map(v => Math.round(v * 10) / 10).join(','); })()`);
const said = () => p.js(`document.getElementById('said').textContent`);
const attr = (sel, a) => p.js(`document.querySelector(${JSON.stringify(sel)}).getAttribute(${JSON.stringify(a)})`);
const resetShown = sel => p.js(`!document.querySelector(${JSON.stringify(sel)}).classList.contains('away')`);
const type = async text => { for (const k of text) await p.key(k); };
// The tooltip comes on its own timer (500 ms under the pointer): waited for by what it describes.
const tipOver = sel => until(`document.querySelector(${JSON.stringify(sel)}).getAttribute('aria-describedby') === document.querySelector('.hk-tooltip.shown')?.id`);
// In the page, the ground under a chosen pill, tab or place: its own, or where marker.js draws one
// (H7, A) the marker's, which must stand on it.
const groundUnder = `const groundUnder = e => { const g = e.parentElement; if (!g.hasAttribute('data-hk-marked')) return getComputedStyle(e).backgroundColor;
    const m = getComputedStyle(g, '::before'), [x, y = '0px'] = m.translate.split(' '), at = [parseFloat(x), parseFloat(y), parseFloat(m.width), parseFloat(m.height)];
    return [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight].every((v, i) => Math.abs(v - at[i]) < 1) ? m.backgroundColor : 'none under it'; };`;

// 3. Pills
const seg = '#s-day';
const segBox = await box(seg);
ok(!await resetShown('hk-reset[for="s-day"] button'), 'pills: no reset arrow at the default');
await p.click(seg + ' [data-value="day"]'); await settled();
ok(await attr(seg + ' [data-value="day"]', 'aria-checked') === 'true' && (await said()).includes('"day"'), 'pills: a click chooses and says change');
ok(await resetShown('hk-reset[for="s-day"] button'), 'pills: the reset arrow shows off the default');
await p.key('ArrowRight'); await settled();
ok(await attr(seg, 'value') === 'night', 'pills: an arrow key moves the choice');
ok(await box(seg) === segBox, 'pills: nothing moves on a pick or with the arrow shown');
const widths = await p.js(`[...document.querySelectorAll('${seg} button')].map(b => Math.round(b.getBoundingClientRect().width))`);
ok(new Set(widths).size === 1, 'pills: every pill one width');
// In a card narrower than its row (the library's six statuses), the row runs over; its pills never over each other.
const squeezed = await p.js(`[...document.querySelectorAll('#controls hk-segmented:not(.hk-apart)')].flatMap(s => [...s.querySelectorAll('button')]
    .filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent.trim()))`);
ok(squeezed.length === 0, `pills: every pill as wide as its words, however narrow its place (${squeezed.join(', ') || 'none squeezed'})`);
const unslow = await slowed(`document.querySelector('${seg}')`); // the read that needs eased() (waits.mjs)
await p.click('hk-reset[for="s-day"] button'); await settled();
ok(await attr(seg, 'value') === 'auto' && !await resetShown('hk-reset[for="s-day"] button') && (await said()).includes('"auto"'), 'pills: the arrow puts the default back and says change');
await eased();
const chosenLook = await p.js(`(() => { ${groundUnder} const e = document.querySelector('${seg} [aria-checked="true"]'), c = getComputedStyle(e);
    const s = document.createElement('span'); s.style.color = 'var(--text)'; s.style.backgroundColor = 'var(--surface-variant)'; document.body.append(s);
    const v = getComputedStyle(s), r = { grey: groundUnder(e) === v.backgroundColor, ink: c.color === v.color }; s.remove(); return r; })()`);
await unslow();
ok(chosenLook.grey && chosenLook.ink, `pills: the chosen one grey, a lighter surface in the text's colour, not the accent (${JSON.stringify(chosenLook)})`);
const ownWidths = await p.js(`[...document.querySelectorAll('hk-segmented.hk-own-widths button')].map(b => Math.round(b.getBoundingClientRect().width))`);
ok(new Set(ownWidths).size > 1, `pills: with hk-own-widths, each its own word's width (${ownWidths})`);

// 4. Cycle
const cyc = '#s-key';
const cBox = await box(cyc + ' button');
// Its modes, each a whole, in its middle, where a button's other words hold at their start (H9).
const cycleOff = await p.js(`(() => { const f = document.querySelector('${cyc} hk-fit'), r = document.createRange(); r.selectNodeContents(f.querySelector('.hk-fit-shown'));
    const w = r.getBoundingClientRect(), b = f.getBoundingClientRect(); return Math.round(((w.left + w.right) - (b.left + b.right)) / 2 * 10) / 10; })()`);
ok(Math.abs(cycleOff) < 0.5, `cycle: its shorter mode in its middle (${cycleOff} off it)`);
await p.click(cyc + ' button'); await settled();
ok(await attr(cyc, 'value') === 'Toggle' && (await said()).includes('Toggle'), 'cycle: a press switches the mode');
ok(await box(cyc + ' button') === cBox, 'cycle: as wide, and in one place, in each mode');
ok(await resetShown('hk-reset[for="s-key"] button'), 'cycle: the reset arrow shows off the default');
ok(await p.js(`document.querySelectorAll('.kp-control')[3].querySelectorAll('hk-reset').length`) === 1, 'cycle: no arrow where there is no default');

// 2. Switch
ok(await resetShown('hk-reset[for="s-caught"] button'), 'switch: on, off its default, shows the arrow');
await p.click('#s-caught button'); await settled();
ok(await attr('#s-caught button', 'aria-checked') === 'false' && (await said()).includes('false'), 'switch: a press turns it off and says so');
ok(!await resetShown('hk-reset[for="s-caught"] button'), 'switch: at its default the arrow goes');

// 5. Chips
const chipBox = await box('#s-notify');
await p.click('#s-notify [data-value="paused"]'); await settled();
ok((await said()).includes('["reading","paused","completed"]'), 'chips: values in the order shown');
ok(await box('#s-notify') === chipBox, 'chips: nothing moves on a pick');
await p.click('hk-reset[for="s-notify"] button'); await settled();
ok(JSON.stringify(await p.js(`document.querySelector('#s-notify').value`)) === '["reading"]', 'chips: the arrow puts the default set back');

// Chips with a picture and a tick (H4, item 8): the kit's chip, 32 high, padding 0 12 0 8, 280 at
// most, its hairline and no ground; the tick box 20 first, drawn by hk-chips and hidden from a screen
// reader (the chip is the control), then 8 after it the picture 20 × 26 radius 4, then 8 after that
// the title cut with … inside the chip; 6 apart. Ticked, the box the accent with its tick; in
// hk-chips.danger the chip the red's tint and words, a plain chip chosen the accent's.
const chipLook = sel => p.js(`(() => { const t = document.documentElement, round = v => Math.round(v * 10) / 10;
    const as = (prop, v) => { const probe = document.createElement('i'); probe.style.cssText = prop + ': ' + v; t.append(probe); const c = getComputedStyle(probe)[prop === 'color' ? 'color' : 'backgroundColor']; probe.remove(); return c; };
    const name = (c, prop, named) => Object.entries(named).find(([, v]) => c === as(prop, v))?.[0] ?? c;
    const b = document.querySelector(${JSON.stringify(sel)}), s = getComputedStyle(b), r = b.getBoundingClientRect();
    const out = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: round(r.height), w: round(r.width), padding: s.padding, radius: s.borderRadius, borderWidth: s.borderTopWidth,
        border: name(s.borderTopColor, 'color', { hairline: 'var(--hairline-strong)', 'red ring': 'color-mix(in srgb, var(--danger) 45%, transparent)', 'accent ring': 'var(--accent-ring)', none: 'transparent' }),
        ground: name(s.backgroundColor, 'background-color', { none: 'transparent', hover: 'var(--hover)', red: 'color-mix(in srgb, var(--danger) 14%, transparent)', accent: 'var(--accent-soft)' }),
        words: name(s.color, 'color', { muted: 'var(--text-muted)', ink: 'var(--text)', red: 'var(--danger)', accent: 'var(--accent)' }) };
    const box = b.querySelector(':scope > .hk-check'), pic = b.querySelector(':scope > .hk-picture');
    out.hasBox = Boolean(box);
    if (box && pic) {
        const title = b.querySelector(':scope > .hk-picture ~ span'), bs = getComputedStyle(box), br = box.getBoundingClientRect(), pr = pic.getBoundingClientRect(), tr = title.getBoundingClientRect();
        const tick = box.querySelector('.hk-tick'), middle = e => round((e.top + e.bottom) / 2 - (r.top + r.bottom) / 2);
        Object.assign(out, { box: [round(br.width), round(br.height), round(br.left - r.left - 1), middle(br)], first: b.firstElementChild === box, hidden: box.getAttribute('aria-hidden'),
            boxFill: name(bs.backgroundColor, 'background-color', { accent: 'var(--accent)', none: 'transparent' }), boxEdge: name(bs.borderTopColor, 'color', { accent: 'var(--accent)', ink: 'var(--text)', outline: 'var(--outline)' }),
            ticked: Boolean(tick) && getComputedStyle(tick).opacity === '1',
            picture: [round(pr.width), round(pr.height), getComputedStyle(pic).borderRadius, round(pr.left - br.right), middle(pr)],
            toTitle: round(tr.left - pr.right), size: getComputedStyle(title).fontSize,
            cut: title.scrollWidth > title.clientWidth && getComputedStyle(title).textOverflow === 'ellipsis', inside: tr.right <= r.right - 1 - 12 + 0.5 });
    }
    return out; })()`);
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
const pictureChips = [];
for (const v of ['lantern', 'return', 'keeper']) pictureChips.push(await chipLook(`#vanished [data-value="${v}"]`));
const [pc1, pc2, pc3] = pictureChips;
ok(pictureChips.every(c => c.height === 32 && c.padding === '0px 12px 0px 8px' && c.radius === '999px' && c.borderWidth === '1px'),
    'picture chips: the kit\'s chip, 32 high, padding 0 12 0 8 ' + JSON.stringify(pictureChips.map(({ height, padding, radius, borderWidth }) => ({ height, padding, radius, borderWidth }))));
ok(pictureChips.every(c => JSON.stringify(c.box) === '[20,20,8,0]' && c.first && c.hidden === 'true' && JSON.stringify(c.picture) === '[20,26,"4px",8,0]' && c.toTitle === 8 && c.size === '14px' && c.inside),
    'picture chips: the tick box 20 first, hidden from a screen reader, 8 after it the picture 20 × 26 radius 4, 8 after that the title 14 px, all on the chip\'s middle ' + JSON.stringify(pictureChips.map(({ box, first, hidden, picture, toTitle, size, inside }) => ({ box, first, hidden, picture, toTitle, size, inside }))));
ok(pc2.w === 280 && pc2.cut && !pc1.cut && !pc3.cut, 'picture chips: 280 at most, a long title cut with … ' + JSON.stringify([pc1.w, pc2.w, pc3.w, pc2.cut]));
// 6 apart along a line, or 6 between lines where they wrap (in the fixture's card, one to a line).
const apart = (a, b) => Math.round(Math.abs(a.top - b.top) < 1 ? b.left - a.right : b.top - a.bottom);
ok(apart(pc1, pc2) === 6 && apart(pc2, pc3) === 6, 'picture chips: 6 apart, along a line or between lines ' + JSON.stringify([apart(pc1, pc2), apart(pc2, pc3)]));
ok(pc2.border === 'hairline' && pc2.ground === 'none' && pc2.words === 'muted' && pc2.boxEdge === 'outline' && pc2.boxFill === 'none' && !pc2.ticked,
    'picture chips: unticked, the hairline, no ground, the words muted, the box empty ' + JSON.stringify(pc2));
ok(pc1.ground === 'red' && pc1.border === 'none' && pc1.words === 'red' && pc1.boxFill === 'accent' && pc1.boxEdge === 'accent' && pc1.ticked,
    'picture chips: ticked where it removes, the red\'s tint and words, the box the accent with its tick ' + JSON.stringify(pc1));
{
    const plain = await chipLook('#s-notify [data-value="reading"]');
    ok(plain.ground === 'accent' && plain.words === 'accent' && !plain.hasBox, 'chips: a plain chip chosen the accent\'s tint and words, no tick box ' + JSON.stringify(plain));
    const over = async sel => { const at = await p.centre(sel); await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased(); const l = await chipLook(sel); await p.mouse('mouseMoved', 5, 5, 'none'); await eased(); return l; };
    const off = await over('#vanished [data-value="keeper"]'), on = await over('#vanished [data-value="lantern"]');
    ok(off.ground === 'hover' && off.words === 'ink' && off.boxEdge === 'ink', 'picture chips: unticked under the pointer, the grey shade, the words and the box\'s edge in ink ' + JSON.stringify(off));
    ok(on.ground === 'red' && on.border === 'red ring' && on.words === 'red' && on.boxEdge === 'accent', 'picture chips: ticked under the pointer, the red\'s tint kept, its edge the red\'s, the box the accent ' + JSON.stringify(on));
}
{
    const before = await box('#vanished');
    await p.click('#vanished [data-value="keeper"] .hk-picture'); await settled(); await eased();
    const after = await chipLook('#vanished [data-value="keeper"]'), moved = await box('#vanished');
    ok((await said()).includes('["lantern","keeper"]') && after.ticked && after.ground === 'red' && moved === before,
        `picture chips: a press on its picture ticks it, says the values, nothing moves (${await said()}) ` + JSON.stringify({ ticked: after.ticked, ground: after.ground, before, moved }));
    await p.click('#vanished [data-value="keeper"] .hk-check'); await settled(); await eased();
    const unticked = await chipLook('#vanished [data-value="keeper"]');
    ok((await said()).includes('["lantern"]') && !unticked.ticked && unticked.boxFill === 'none',
        `picture chips: a press on its tick box unticks it (${await said()}) ` + JSON.stringify({ ticked: unticked.ticked, boxFill: unticked.boxFill }));
}

// 10. Slider
const sl = '#controls hk-slider';
const slBox = await box(sl);
ok(await resetShown(sl + ' hk-reset button'), 'slider: the arrow shows while the value differs');
ok(await attr(sl + ' hk-reset button', 'aria-label') === 'Reset to 100%', 'slider: the arrow names the default as the slider writes it');
await p.click(sl + ' hk-reset button'); await settled();
ok(await attr(sl, 'value') === '100' && !await resetShown(sl + ' hk-reset button'), 'slider: the arrow sets the default and goes');
ok(await box(sl) === slBox, 'slider: its place is kept with the arrow away');
await p.click(sl + ' .hk-slider-value'); await settled(); await type('137'); await p.key('Enter'); await settled();
ok(await attr(sl, 'value') === '137', 'slider: a typed value is not snapped (137)');
await p.click(sl + ' .hk-slider-value'); await settled(); await type('900'); await p.key('Enter'); await settled();
ok(await attr(sl, 'value') === '200', 'slider: a typed value is clamped (900 to 200)');
await p.click(sl + ' .hk-slider-value'); await settled(); await type('60'); await p.key('Escape'); await settled();
ok(await attr(sl, 'value') === '200' && await p.js(`document.querySelector('${sl} .hk-slider-value').value`) === '200%', 'slider: Esc keeps the old value');

// A setting, stacked (H4, item 10): the name 13 px muted, the value in words at its line's end in the
// faint grey (the place picker's), the reset arrow before it on that line (H8), taking no more of it
// than the words; 8 under them the control at the row's whole width. The arrow keeps its place while
// away. A slider (H8) brings its value and arrow to the name line's end, the figures ending at the
// row's end, the arrow 8 before its room, the track 8 under them at the row's whole width; a value in
// words of the row's own (1.2 GB kept now) then follows the name, 8 after it.
const stacked = () => p.js(`JSON.stringify((() => { const grey = v => { const s = document.createElement('span'); s.style.color = v; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; };
    const r = e => e?.getBoundingClientRect(), [a, b] = document.querySelectorAll('#controls .hk-stacked'), c = document.querySelector('#pp').closest('.hk-stacked');
    const mid = (e, f) => Math.round(Math.abs((e.top + e.bottom) - (f.top + f.bottom)) / 2);
    const row = r(a), name = r(a.querySelector('.hk-setting-label')), arrow = r(a.querySelector('hk-reset button')), pills = r(a.querySelector('hk-segmented'));
    // The name and the words read by their text, not their boxes: a name grown to share the line still ends its box 8 before the words'.
    const text = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
    const row2 = r(b), name2 = r(b.querySelector('.hk-setting-label')), nameText = text(b.querySelector('.hk-setting-label')), words = r(b.querySelector('.hk-setting-value')), wordsText = text(b.querySelector('.hk-setting-value')), track = r(b.querySelector('input[type="range"]'));
    const arrow2 = r(b.querySelector('hk-slider hk-reset button')), roomEl = b.querySelector('.hk-slider-room'), room = r(roomEl), box = b.querySelector('.hk-slider-value');
    const inset = parseFloat(getComputedStyle(box).paddingRight) + parseFloat(getComputedStyle(box).borderRightWidth);
    const row3 = r(c), name3 = r(c.querySelector('.hk-setting-label')), value3 = r(c.querySelector('.hk-setting-value')), arrow3 = r(c.querySelector('hk-reset button'));
    const s = getComputedStyle(a.querySelector('.hk-setting-label')), v = getComputedStyle(c.querySelector('.hk-setting-value')), w = getComputedStyle(b.querySelector('.hk-setting-value'));
    return { size: s.fontSize, muted: s.color === grey('var(--text-muted)'), faint: v.color === grey('var(--text-faint)') && v.fontSize === '13px' && w.color === v.color,
        arrowEnd: Math.round(row.right - arrow.right), arrowMid: mid(arrow, name), nameH: Math.round(name.height),
        under: [Math.round(pills.top - name.bottom), Math.round(track.top - name2.bottom)], full: [Math.round(pills.left - row.left), Math.round(row.right - pills.right), Math.round(track.left - row2.left), Math.round(row2.right - track.right)],
        valueEnd: Math.round(row3.right - value3.right), valueMid: mid(value3, name3), arrowBefore: Math.round(value3.left - arrow3.right), arrowMid3: mid(arrow3, name3),
        figuresEnd: Math.round(room.right - inset - row2.right), roomMid: mid(room, name2), arrowToRoom: Math.round(room.left - arrow2.right), arrowMid2: mid(arrow2, name2),
        wordsAfter: Math.round(wordsText.left - nameText.right), wordsMid: mid(words, name2), typed: box.localName === 'input',
        pillsSize: getComputedStyle(a.querySelector('hk-segmented > button')).fontSize }; })())`).then(JSON.parse);
const st = await stacked();
ok(st.size === '13px' && st.muted && st.faint && st.valueEnd === 0 && st.valueMid === 0,
    `stacked setting: the name 13 px muted, the value 13 px faint at its line's end, on the name's middle (${JSON.stringify(st)})`);
ok(st.under.join() === '8,8' && st.full.join() === '0,0,0,0' && st.pillsSize === '14px',
    `stacked setting: the control 8 under the name at the row's whole width, its words 14 px (${JSON.stringify(st)})`);
ok(st.arrowEnd === 0 && st.arrowMid === 0 && st.nameH < 20,
    `stacked setting: the arrow at the name line's end, on its middle, the line the words' height (${JSON.stringify(st)})`);
ok(st.arrowBefore === 8 && st.arrowMid3 === 0,
    `stacked setting: with a value in words, the arrow 8 before it, on the name's middle (${JSON.stringify(st)})`);
ok(st.figuresEnd === 0 && st.roomMid === 0 && st.arrowToRoom === 8 && st.arrowMid2 === 0 && st.typed,
    `stacked slider: its value at the name line's end, the figures ending at the row's, typed; its arrow 8 before it, all on the name's middle (${JSON.stringify(st)})`);
ok(st.wordsAfter === 8 && st.wordsMid === 0,
    `stacked slider: the row's own value in words 8 after the name, on its middle (${JSON.stringify(st)})`);
// A stacked row of two controls, pills then a slider (H9; Manhwara's strip width): the slider's value
// and arrow stay on the name's line, the pills 8 under it and the track 8 under them, as written.
{
    await p.js(`document.querySelector('#controls .hk-stacked').insertAdjacentHTML('afterend', '<div class="hk-setting-row hk-stacked" id="st-two"><span class="hk-setting-label">Width</span><hk-segmented value="fit" aria-label="Width"><button data-value="fit">Fit</button><button data-value="own">Own</button></hk-segmented><hk-slider min="400" max="1200" value="800" default="720" unit=" px" label="Width"></hk-slider></div>')`);
    await settled();
    const two = await p.js(`JSON.stringify((() => { const row = document.getElementById('st-two'), r = s => row.querySelector(s).getBoundingClientRect();
        const mid = e => Math.round(Math.abs(e.top + e.bottom - name.top - name.bottom)) / 2, name = r('.hk-setting-label'), pills = r('hk-segmented'), track = r('input[type="range"]'), room = r('.hk-slider-room');
        return { roomMid: mid(room), arrowMid: mid(r('hk-reset button')), under: [Math.round(pills.top - name.bottom), Math.round(track.top - pills.bottom)], wide: [Math.round(pills.width - row.clientWidth), Math.round(track.width - row.clientWidth)] }; })())`).then(JSON.parse);
    await p.js(`document.getElementById('st-two').remove()`); await settled();
    ok(two.roomMid === 0 && two.arrowMid === 0 && two.under.join() === '8,8' && two.wide.join() === '0,0',
        `stacked slider: with pills before it, its value and arrow still on the name's line, the pills 8 under it and the track 8 under them (${JSON.stringify(two)})`);
}
const stBox = await box('#st-gap');
await p.click('#st-gap [data-value="24"]'); await settled();
ok(await resetShown('hk-reset[for="st-gap"] button') && await box('#st-gap') === stBox && (await said()).includes('"24"'), 'stacked setting: off its default the arrow shows, the pills unmoved');
await p.click('hk-reset[for="st-gap"] button'); await settled();
ok(await attr('#st-gap', 'value') === '8' && !await resetShown('hk-reset[for="st-gap"] button') && await box('#st-gap') === stBox, 'stacked setting: the arrow puts the default back and goes, its place kept');

// A slider's value as a word (H4, item 11): `words` names a value (100, The end), the others their
// figures; typed as before, a word too. `stops` gives a slider of stops: the value the stop's own,
// shown and not typed, stepped by ← and →. The value's room is its longest word's, 64 at least.
const shownOf = id => p.js(`(() => { const s = document.getElementById('${id}'), b = s.querySelector('.hk-slider-value');
    return JSON.stringify({ value: s.getAttribute('value'), shown: b.localName === 'input' ? b.value : b.textContent, said: s.querySelector('input[type="range"]').getAttribute('aria-valuetext'),
        room: Math.round(s.querySelector('.hk-slider-room').getBoundingClientRect().width * 10) / 10, box: Math.round(b.getBoundingClientRect().width * 10) / 10 }); })()`).then(JSON.parse);
const r95 = await shownOf('sw-read');
ok(r95.shown === '95%' && r95.said === '95%' && await attr('#sw-read hk-reset button', 'aria-label') === 'Reset to The end',
    `slider in words: a value with no word its figures, the arrow naming the default's word (${JSON.stringify(r95)})`);
await p.click('#sw-read hk-reset button'); await settled();
const rEnd = await shownOf('sw-read');
ok(rEnd.value === '100' && rEnd.shown === 'The end' && rEnd.said === 'The end' && rEnd.room === r95.room && rEnd.box === rEnd.room,
    `slider in words: at 100 it says The end, to a screen reader too, in the same room, the box filling it (${JSON.stringify({ r95, rEnd })})`);
await p.click('#sw-read .hk-slider-value'); await settled(); await type('80'); await p.key('Enter'); await settled();
await p.click('#sw-read .hk-slider-value'); await settled(); await type('the end'); await p.key('Enter'); await settled();
ok((await shownOf('sw-read')).value === '100' && (await said()).includes('change: 100'), `slider in words: typed, a figure and then the word are taken (${await said()})`);
const c2 = await shownOf('sw-cache');
const cacheBox = await p.js(`(() => { const b = document.querySelector('#sw-cache .hk-slider-value'); return JSON.stringify({ tag: b.localName, tab: b.tabIndex, hidden: b.getAttribute('aria-hidden') }); })()`);
ok(c2.shown === '2 GB' && c2.said === '2 GB' && cacheBox === JSON.stringify({ tag: 'span', tab: -1, hidden: 'true' }) && await attr('#sw-cache hk-reset button', 'aria-label') === 'Reset to 1 GB',
    `slider of stops: the stop's word shown, not typed, said by the range (${JSON.stringify(c2)} ${cacheBox})`);
await p.js(`document.querySelector('#sw-cache input[type="range"]').focus()`);
await p.key('ArrowRight'); await settled();
const c3 = await shownOf('sw-cache');
ok(c3.value === '3072' && c3.shown === '3 GB' && (await said()).includes('change: 3072'), `slider of stops: → steps to the next stop, its value the stop's own (${JSON.stringify(c3)} ${await said()})`);
for (let i = 0; i < 6; i++) await p.key('ArrowLeft');
await settled();
const cLow = await shownOf('sw-cache');
await p.key('End'); await settled();
const cTop = await shownOf('sw-cache');
ok(cLow.shown === '256 MB' && cTop.shown === '10 GB' && cTop.value === '10240' && new Set([c2.room, cLow.room, cTop.room]).size === 1,
    `slider of stops: from the first stop to the last, the room unmoved (${JSON.stringify({ cLow, cTop })})`);
await p.click('#sw-cache hk-reset button'); await settled();
ok((await shownOf('sw-cache')).value === '1024' && !await resetShown('#sw-cache hk-reset button'), 'slider of stops: the arrow puts the default stop back');
const valueRoom = await p.js(`(() => { const card = document.querySelector('#sw-read').closest('.kp-control');
    const s = Object.assign(document.createElement('hk-slider'), { id: 'sw-long' });
    for (const [k, v] of Object.entries({ min: 50, max: 100, step: 5, value: 100, unit: '%', words: '100:Only at the very end', label: 'Long' })) s.setAttribute(k, v);
    card.append(s);
    const t = Object.assign(document.createElement('span'), { textContent: 'Only at the very end' }); t.style.cssText = 'position: absolute; white-space: nowrap; font-size: var(--type-secondary)'; card.append(t);
    const w = r => Math.round(r.getBoundingClientRect().width), out = { plain: w(document.querySelector('#controls hk-slider .hk-slider-room')), long: w(s.querySelector('.hk-slider-room')), words: w(t) + 18 };
    // With no default: no arrow and no room for one, the value's room 8 after the track.
    out.noDefault = { arrow: getComputedStyle(s.querySelector('hk-reset')).display, gap: Math.round(s.querySelector('.hk-slider-room').getBoundingClientRect().left - s.querySelector('input[type="range"]').getBoundingClientRect().right) };
    s.remove(); t.remove(); return JSON.stringify(out); })()`).then(JSON.parse);
ok(valueRoom.plain === 64 && valueRoom.long === valueRoom.words, `slider in words: the value's room 64, or its longest word's with the box's ends (${JSON.stringify(valueRoom)})`);
ok(valueRoom.noDefault.arrow === 'none' && valueRoom.noDefault.gap === 8, `slider: with no default no arrow, and no room kept for one (${JSON.stringify(valueRoom.noDefault)})`);

// The mark at the default (H4, item 12): a line 2 × 10 in the faint grey across the track, the track
// over its middle, where the thumb's middle stands at the default, and under the thumb there. It is
// the range's own ground, so only the pixels say where it is: read from a screenshot, along a row 4
// above the track's middle (in the line, clear of the track) and down the line's first column.
const marked = async (id, value) => {
    const at = await p.js(`(() => { const s = document.querySelector(${JSON.stringify(id)}); s.value = ${value};
        const r = s.querySelector('input[type="range"]'); r.scrollIntoView({ block: 'center' });
        const b = r.getBoundingClientRect(), probe = c => { const e = document.createElement('span'); e.style.color = c; document.body.append(e); const v = getComputedStyle(e).color; e.remove(); return v; };
        return JSON.stringify({ x: Math.round(b.x), y: Math.round(b.y + b.height / 2), w: Math.round(b.width), faint: probe('var(--text-faint)'), ink: probe('var(--text)') }); })()`).then(JSON.parse);
    await p.drawn();
    const shot = await p.send('Page.captureScreenshot', { format: 'png' });
    return p.js(`new Promise(done => { const i = new Image(); i.onload = () => {
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
        const rgb = s => s.match(/\\d+/g).slice(0, 3).map(Number), faint = rgb('${at.faint}'), ink = rgb('${at.ink}');
        const near = (d, k, e) => [0, 1, 2].every(n => Math.abs(d[k + n] - e[n]) <= 3), mid = a => a.length ? (a[0] + a.at(-1) + 1) / 2 : null;
        const row = g.getImageData(${at.x}, ${at.y - 4}, ${at.w}, 1).data, xs = e => [...Array(${at.w}).keys()].filter(x => near(row, x * 4, e));
        const line = xs(faint), thumb = xs(ink);
        const col = line.length ? g.getImageData(${at.x} + line[0], ${at.y - 10}, 1, 20).data : null;
        const ys = col ? [...Array(20).keys()].filter(y => near(col, y * 4, faint)) : [];
        done(JSON.stringify({ wide: line.length, at: mid(line), thumb: mid(thumb), tall: ys.length ? ys.at(-1) - ys[0] + 1 : 0, seen: ys.length }));
    }; i.src = 'data:image/png;base64,${shot.result.data}'; })`).then(JSON.parse);
};
for (const [id, away, home] of [['#sw-read', 70, 100], ['#sw-cache', 5120, 1024]]) {
    const off = await marked(id, away), on = await marked(id, home);
    ok(off.wide === 2 && off.tall === 10 && off.seen === 6 && on.thumb !== null && Math.abs(off.at - on.thumb) <= 0.5,
        `slider mark: ${id} a line 2 × 10 in the faint grey, the track over its middle 4, where the thumb's middle stands at the default (${JSON.stringify({ off, on })})`);
    ok(on.wide === 0, `slider mark: ${id} at the default, under the thumb (${JSON.stringify(on)})`);
}
const unmarked = await marked('#controls hk-slider', 130);
ok(unmarked.wide === 0, `slider mark: none without mark (${JSON.stringify(unmarked)})`);

// The place picker (H4, item 13): six small screens in a grid of three, 6 apart, each 40 high and a
// third wide, radius 8, the strong hairline; a mark 14 × 5 radius 3 in the faint grey, 7 from the top
// or bottom and 8 from the sides inside the edge, the centred ones in the middle. The chosen one the
// accent's edge over its tint, its mark the accent; under the pointer the grey shade. A radio group:
// ← → through the six, ↑ ↓ between top and bottom; its name the stacked row's value.
const pp = '#pp';
const ppLook = () => p.js(`JSON.stringify((() => { const probe = (k, v) => { const s = document.createElement('span'); s.style[k] = v; document.body.append(s); const c = getComputedStyle(s)[k]; s.remove(); return c; };
    const el = document.querySelector('${pp}'), bs = [...el.querySelectorAll(':scope > button')], r = e => e.getBoundingClientRect(), g = el.getBoundingClientRect();
    const out = { n: bs.length, role: el.getAttribute('role'), named: el.getAttribute('aria-labelledby'), places: {}, value: el.closest('.hk-setting-row').querySelector('.hk-setting-value').textContent };
    for (const b of bs) { const a = r(b), m = r(b.firstElementChild), cb = getComputedStyle(b), cm = getComputedStyle(b.firstElementChild);
        out.places[b.dataset.value] = { x: Math.round(a.x - g.x), y: Math.round(a.y - g.y), w: Math.round(a.width * 10) / 10, h: a.height, radius: cb.borderRadius, edge: cb.borderTopWidth,
            top: Math.round(m.top - a.top), bottom: Math.round(a.bottom - m.bottom), left: Math.round(m.left - a.left), right: Math.round(a.right - m.right), mark: [m.width, m.height, cm.borderRadius].join(),
            checked: b.getAttribute('aria-checked'), role: b.getAttribute('role'), tab: b.tabIndex, tip: b.dataset.tip,
            look: [cb.borderTopColor === probe('color', 'var(--accent)') ? 'accent' : cb.borderTopColor === probe('color', 'var(--hairline-strong)') ? 'strong' : cb.borderTopColor,
                cb.backgroundColor === probe('backgroundColor', 'var(--accent-soft)') ? 'tint' : cb.backgroundColor === probe('backgroundColor', 'var(--hover)') ? 'hover' : cb.backgroundColor === 'rgba(0, 0, 0, 0)' ? 'none' : cb.backgroundColor,
                cm.backgroundColor === probe('backgroundColor', 'var(--accent)') ? 'accent' : cm.backgroundColor === probe('backgroundColor', 'var(--text-faint)') ? 'faint' : cm.backgroundColor].join() }; }
    return out; })())`).then(JSON.parse);
const ppBox = await box(pp);
const pl = await ppLook(), P = pl.places;
ok(pl.n === 6 && pl.role === 'radiogroup' && pl.named === 'pp-name' && Object.values(P).every(b => b.role === 'radio'),
    `place picker: six radios in a group, named by the row (${JSON.stringify({ n: pl.n, role: pl.role, named: pl.named })})`);
ok(['tl', 'tc', 'tr'].every((k, i) => P[k].y === 0 && P[['bl', 'bc', 'br'][i]].y === 46 && P[['bl', 'bc', 'br'][i]].x === P[k].x) && Math.abs(P.tc.x - P.tl.x - P.tl.w - 6) <= 0.5 && Math.abs(P.tr.x - P.tc.x - P.tc.w - 6) <= 0.5
    && new Set(Object.values(P).map(b => b.w)).size === 1 && Object.values(P).every(b => b.h === 40 && b.radius === '8px' && b.edge === '1px'),
    `place picker: three across and two down, 6 apart, each 40 high, a third wide, radius 8, an edge of 1 (${JSON.stringify(P)})`);
ok(Object.values(P).every(b => b.mark === '14,5,3px') && ['tl', 'tc', 'tr'].every(k => P[k].top === 8) && ['bl', 'bc', 'br'].every(k => P[k].bottom === 8)
    && ['tl', 'bl'].every(k => P[k].left === 9) && ['tr', 'br'].every(k => P[k].right === 9) && ['tc', 'bc'].every(k => Math.abs(P[k].left - P[k].right) <= 1),
    `place picker: the mark 14 × 5 radius 3 at its place, 7 from the top or bottom and 8 from the sides inside the edge, the centred in the middle (${JSON.stringify(Object.fromEntries(Object.entries(P).map(([k, b]) => [k, [b.mark, b.top, b.bottom, b.left, b.right]])))})`);
await eased();
const pl1 = await ppLook();
ok(pl1.places.br.look === 'accent,tint,accent' && ['tl', 'tc', 'tr', 'bl', 'bc'].every(k => pl1.places[k].look === 'strong,none,faint') && pl1.places.br.checked === 'true' && pl1.places.br.tab === 0
    && ['tl', 'tc', 'tr', 'bl', 'bc'].every(k => pl1.places[k].checked === 'false' && pl1.places[k].tab === -1),
    `place picker: the chosen one the accent's edge over its tint, its mark the accent; the others the strong hairline, the faint mark; only it in the tab order (${JSON.stringify(Object.fromEntries(Object.entries(pl1.places).map(([k, b]) => [k, b.look])))})`);
ok(pl1.value === 'Bottom right' && await resetShown('hk-reset[for="pp"] button') && await attr('hk-reset[for="pp"] button', 'aria-label') === 'Reset to Bottom centre',
    `place picker: its name the row's value, off its default the arrow naming the default (${pl1.value})`);
const ppAt = await p.centre(pp + ' [data-value="tl"]');
await p.drawn(); // the scroll to it said first, as a scroll takes a tooltip away
await p.mouse('mouseMoved', ppAt.x, ppAt.y, 'none'); await eased();
const hoverLook = (await ppLook()).places.tl.look;
const ppTip = await tipOver(pp + ' [data-value="tl"]') && await p.js(`document.querySelector('.hk-tooltip.shown')?.textContent`);
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
ok(hoverLook === 'strong,hover,faint' && ppTip === 'Top left', `place picker: under the pointer the grey shade, its name in a tooltip (${hoverLook}, ${ppTip})`);
await p.click(pp + ' [data-value="bc"]'); await settled();
const pl2 = await ppLook();
ok(await attr(pp, 'value') === 'bc' && (await said()).includes('"bc"') && pl2.value === 'Bottom centre' && !await resetShown('hk-reset[for="pp"] button'),
    `place picker: a click chooses, says change, names it in the row; at the default the arrow goes (${await said()}, ${pl2.value})`);
const moves = [];
for (const k of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowRight']) {
    await p.key(k); await settled();
    moves.push(await p.js(`[document.querySelector('${pp}').value, document.activeElement.dataset.value].join('/')`));
}
ok(moves.join() === 'br/br,tr/tr,tc/tc,bc/bc,br/br,tl/tl' && (await said()).includes('"tl"'),
    `place picker: → and ← move through the six, ↑ and ↓ between top and bottom, each choosing, the focus with it (${moves.join()})`);
ok((await ppLook()).value === 'Top left' && await box(pp) === ppBox, 'place picker: the row says the new name; nothing moves');
await p.click('hk-reset[for="pp"] button'); await settled();
ok(await attr(pp, 'value') === 'bc' && (await ppLook()).value === 'Bottom centre' && (await said()).includes('"bc"'), 'place picker: the arrow puts the default back and says change');

// The stepper (H4, item 14): ‹ and › the icon buttons, 40, 6 from the middle, greyed at 38 % with no
// step that way and their tooltip saying why; the middle the whole width between, 52 high with two
// lines (the heading 14 px 600 over its line 12 px muted) or 40 with one, radius 12, padding 0 12 0 14,
// on --surface, --surface-low under the pointer and open; ⌄ 18 at its end where it opens a list,
// turned when open. Open: 10 under it the pill search 40, focused; 8 under that the list, 260 at most,
// the current row in view and shaded by the menu's rule; rows 36, their words centred in them (within
// 1 px), padding 6 10, radius 8, the number 600 in 42, the name 12 after it, muted; nothing found
// centred in the faint grey.
const stp = '#st', stw = '#st-week';
const stLook = sel => p.js(`JSON.stringify((() => { const probe = (k, v) => { const s = document.createElement('span'); s.style[k] = v; document.body.append(s); const c = getComputedStyle(s)[k]; s.remove(); return c; };
    const el = document.querySelector('${sel}'), r = e => e.getBoundingClientRect(), cs = e => getComputedStyle(e);
    const [pv, mid, nx] = el.querySelectorAll('.hk-stepper-row > button'), h = el.querySelector('.hk-stepper-heading'), l = el.querySelector('.hk-stepper-line'), ch = mid.querySelector('.hk-icon');
    const grounds = { surface: probe('backgroundColor', 'var(--surface)'), low: probe('backgroundColor', 'var(--surface-low)') };
    const ground = c => Object.keys(grounds).find(k => grounds[k] === c) ?? c;
    return { prev: [r(pv).width, r(pv).height, pv.getAttribute('aria-label'), pv.getAttribute('aria-disabled'), cs(pv).opacity, pv.dataset.tip ?? ''],
        next: [r(nx).width, r(nx).height, nx.getAttribute('aria-label'), nx.getAttribute('aria-disabled'), cs(nx).opacity, nx.dataset.tip ?? ''],
        gaps: [Math.round(r(mid).left - r(pv).right), Math.round(r(nx).left - r(mid).right), Math.round(r(nx).right - r(pv).left) === Math.round(r(el).width)],
        mid: [r(mid).height, cs(mid).borderRadius, cs(mid).paddingLeft, cs(mid).paddingRight, ground(cs(mid).backgroundColor), mid.getAttribute('aria-expanded')],
        heading: [h.textContent, cs(h).fontSize, cs(h).fontWeight], line: [l.hidden ? null : l.textContent, cs(l).fontSize, cs(l).color === probe('color', 'var(--text-muted)')],
        chevron: cs(ch).display === 'none' ? 'none' : [r(ch).width, cs(ch).transform, Math.round(r(mid).right - r(ch).right)] }; })())`).then(JSON.parse);
const stOpenLook = () => p.js(`JSON.stringify((() => { const probe = (k, v) => { const s = document.createElement('span'); s.style[k] = v; document.body.append(s); const c = getComputedStyle(s)[k]; s.remove(); return c; };
    const el = document.querySelector('${stp}'), r = e => e.getBoundingClientRect(), cs = e => getComputedStyle(e);
    const mid = el.querySelector('.hk-stepper-middle'), box = el.querySelector('.hk-stepper-box'), field = box.querySelector('input'), area = box.querySelector('.hk-scroll-area');
    const rows = [...area.children].filter(b => cs(b).display !== 'none'), cur = area.querySelector('[aria-current="true"]'), empty = box.querySelector('.hk-stepper-empty');
    const row = cur ?? rows[0], n = row?.querySelector('.hk-stepper-number'), nm = row?.querySelector('.hk-stepper-name');
    return { shown: cs(box).display !== 'none', under: Math.round(r(field).top - r(mid).bottom), field: [r(field).height, cs(field).borderRadius, document.activeElement === field, field.placeholder],
        list: [Math.round(r(area).top - r(field).bottom), r(area).height], rows: rows.length, names: rows.slice(0, 3).map(b => b.textContent),
        current: cur ? [cur.dataset.value, r(cur).top >= r(area).top && r(cur).bottom <= r(area).bottom, cs(cur).backgroundColor === probe('backgroundColor', 'var(--hairline-strong)')] : null,
        row: row ? [r(row).height, cs(row).padding, cs(row).borderRadius, r(n).width >= 42 && Math.round(r(nm).left - r(n).right) === 12 && cs(n).width === '42px', cs(n).fontWeight, cs(nm).color === probe('color', 'var(--text-muted)'),
            [n, nm].every(e => Math.abs((r(e).top - r(row).top) - (r(row).bottom - r(e).bottom)) <= 1)] : null,
        empty: cs(empty).display === 'none' ? null : [empty.textContent, cs(empty).textAlign, cs(empty).color === probe('color', 'var(--text-faint)')] }; })())`).then(JSON.parse);
await p.js(`document.querySelector('${stp}').scrollIntoView({ block: 'start' })`); await p.drawn();
const stRow = await box(stp + ' .hk-stepper-row');
const s0 = await stLook(stp), w0 = await stLook(stw);
ok(JSON.stringify(s0.gaps) === '[6,6,true]' && s0.prev.slice(0, 4).join() === '40,40,Previous chapter,false' && s0.next.slice(0, 4).join() === '40,40,Next chapter,false',
    `stepper: ‹ and › the icon buttons 40, 6 from the middle, which takes the rest; named (${JSON.stringify([s0.gaps, s0.prev, s0.next])})`);
ok(s0.mid.join() === '52,12px,14px,12px,surface,false' && s0.heading.join() === 'Chapter 56,14px,600' && s0.line[0].startsWith('The long way') && s0.line[1] === '12px' && s0.line[2]
    && s0.chevron[0] === 18 && s0.chevron[1] === 'none' && s0.chevron[2] === 12,
    `stepper: the middle 52 with two lines, radius 12, padding 0 12 0 14 on --surface; Chapter 56 14 px 600 over its name 12 px muted; ⌄ 18 at its end (${JSON.stringify([s0.mid, s0.heading, s0.line, s0.chevron])})`);
ok(w0.mid.slice(0, 5).join() === '40,12px,14px,12px,surface' && w0.mid[5] === null && w0.line[0] === null && w0.chevron === 'none' && w0.heading[0] === 'This week',
    `stepper: one line 40 high, with no list no ⌄ (${JSON.stringify([w0.mid, w0.line, w0.chevron])})`);
ok(w0.prev[3] === 'true' && w0.prev[4] === '0.38' && w0.prev[5] === 'This is the first week' && w0.next[3] === 'false' && w0.next[4] === '1',
    `stepper: no step that way, the arrow greyed at 38 %, its tooltip saying why (${JSON.stringify([w0.prev, w0.next])})`);
const stwPrev = await p.centre(stw + ' .hk-stepper-previous');
await p.mouse('mouseMoved', stwPrev.x, stwPrev.y, 'none');
const weekTip = await tipOver(stw + ' .hk-stepper-previous') && await p.js(`document.querySelector('.hk-tooltip.shown')?.textContent`);
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
await p.click(stw + ' .hk-stepper-previous'); await settled();
ok(weekTip === 'This is the first week' && await attr(stw, 'heading') === 'This week', `stepper: the greyed arrow says why under the pointer and does nothing (${weekTip})`);
await p.click(stw + ' .hk-stepper-next'); await settled();
const w1 = await stLook(stw);
ok((await said()) === 'hk-stepper said step: 1' && w1.heading[0] === 'Next week' && w1.prev[3] === 'false',
    `stepper: without items an arrow says step, the page keeps the place (${await said()}, ${w1.heading[0]})`);
await p.click(stw + ' .hk-stepper-middle'); await settled();
ok(await p.js(`getComputedStyle(document.querySelector('${stw} .hk-stepper-box')).display === 'none'`), 'stepper: without items the middle opens nothing');
await p.click(stp + ' .hk-stepper-next'); await settled();
const s1 = await stLook(stp);
ok(await attr(stp, 'value') === '57' && (await said()).includes('change: "57"') && s1.heading[0] === 'Chapter 57' && s1.line[0] === 'Ashes in the Rain',
    `stepper: › steps to the next, says change, the middle says it (${await said()}, ${s1.heading[0]} / ${s1.line[0]})`);
await p.click(stp + ' .hk-stepper-previous'); await settled();
await p.js(`document.querySelector('${stp}').value = '1'`); await eased();
const sFirst = await stLook(stp);
ok(sFirst.prev.slice(3).join() === 'true,0.38,This is the first chapter' && sFirst.next[3] === 'false', `stepper: at the first chapter ‹ greyed (${JSON.stringify(sFirst.prev)})`);
await p.js(`document.querySelector('${stp}').value = '300'`); await eased();
ok((await stLook(stp)).next.slice(3).join() === 'true,0.38,This is the last chapter', 'stepper: at the last chapter › greyed');
await p.js(`document.querySelector('${stp}').value = '56'`); await eased();
const stMid = await p.centre(stp + ' .hk-stepper-middle');
await p.mouse('mouseMoved', stMid.x, stMid.y, 'none'); await eased();
const hoverGround = (await stLook(stp)).mid[4];
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
ok(hoverGround === 'low', `stepper: the middle --surface-low under the pointer (${hoverGround})`);
// Where the stepper is on the screen, and the current row's middle against the list's: opening
// scrolls the list alone, never the page (item 13c: centring the row in view moved the page).
const stPlace = () => p.js(`JSON.stringify((() => { const el = document.querySelector('${stp}'), area = el.querySelector('.hk-stepper-list'), cur = area.querySelector('[aria-current="true"]');
    const mid = e => { const r = e.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
    return { top: Math.round(el.getBoundingClientRect().top * 10) / 10, page: scrollY, off: el.hidden || !cur || area.closest('[hidden]') ? null : Math.round(Math.abs(mid(cur) - mid(area))) }; })())`).then(JSON.parse);
const stBefore = await stPlace();
await p.click(stp + ' .hk-stepper-middle'); await eased();
const stAfter = await stPlace();
ok(stAfter.top === stBefore.top && stAfter.page === stBefore.page && stAfter.off !== null && stAfter.off <= 1,
    `stepper: opening scrolls the list alone, the current row in its middle, the page not moved (${JSON.stringify([stBefore, stAfter])})`);
const so = await stOpenLook(), s2 = await stLook(stp);
ok(so.shown && s2.mid[5] === 'true' && s2.mid[4] === 'low' && /^matrix\(-1, .*-1, 0, 0\)$/.test(s2.chevron[1]),
    `stepper: open, the middle --surface-low and ⌄ turned (${JSON.stringify([s2.mid, s2.chevron])})`);
ok(so.under === 10 && so.field.join() === '40,999px,true,Find a chapter' && so.list[0] === 8 && so.list[1] <= 260 && so.list[1] > 200 && so.rows === 300,
    `stepper: 10 under it the pill search 40, focused; 8 under that the list, 260 at most, all 300 rows (${JSON.stringify([so.under, so.field, so.list, so.rows])})`);
ok(JSON.stringify(so.current) === '["56",true,true]' && JSON.stringify(so.row) === '[36,"6px 10px","8px",true,"600",true,true]',
    `stepper: the current row in view, shaded by the menu's rule; rows 36, their words centred, padding 6 10, radius 8, the number 600 in 42, the name 12 after it, muted (${JSON.stringify([so.current, so.row])})`);
const stTop = () => p.js(`document.querySelector('${stp} .hk-stepper-list').scrollTop`);
const openedTop = await stTop();
await type('night');
const found = await stOpenLook(), foundTop = await stTop();
ok(found.rows === 60 && found.names.every(t => t.includes('Night Market')) && found.empty === null, `stepper: the words find the rows (${found.rows}, ${found.names})`);
await type('z');
const none = await stOpenLook();
ok(none.rows === 0 && JSON.stringify(none.empty) === '["No chapter matches","center",true]', `stepper: nothing found, said centred in the faint grey (${JSON.stringify(none.empty)})`);
await p.key('Backspace');
// The words show what is found from its first row, not where the list was scrolled for the
// current one (the owner, 2026-11-23: at chapter 50, "1" showed 133 first); emptied, the current
// one in the middle again.
for (let k = 0; k < 5; k++) await p.key('Backspace');
const emptied = await stPlace();
await type('night');
ok(openedTop > 0 && foundTop === 0 && emptied.off !== null && emptied.off <= 1 && await stTop() === 0,
    `stepper: the words show what is found from its first row; emptied, the current one in the middle again (${JSON.stringify([openedTop, foundTop, emptied])})`);
// Its search is a field over a list (choosing.js): it keeps focus, ↓ ↑ choose a step.
const stKeys = () => p.js(`JSON.stringify((() => { const el = document.querySelector('${stp}'), i = el.querySelector('.hk-stepper-box input'), rows = [...el.querySelectorAll('.hk-stepper-list > button:not([hidden])')];
    const chosen = el.querySelectorAll('.hk-stepper-list > [data-hk-chosen]'), c = chosen[0];
    return { field: document.activeElement === i, at: chosen.length === 1 ? rows.indexOf(c) : chosen.length ? 'many' : -1, value: c?.dataset.value ?? null,
        named: c ? i.getAttribute('aria-activedescendant') === c.id && c.getAttribute('aria-selected') === 'true' : !i.hasAttribute('aria-activedescendant'),
        role: [i.getAttribute('role'), el.querySelector('.hk-stepper-list').getAttribute('role'), rows[0]?.getAttribute('role'), rows[0]?.tabIndex].join(),
        shaded: c ? getComputedStyle(c).backgroundColor !== 'rgba(0, 0, 0, 0)' : null }; })())`).then(JSON.parse);
await p.key('ArrowDown'); await p.key('ArrowDown'); await p.key('ArrowUp'); await p.key('ArrowDown');
const rowKeyed = await stKeys();
await p.key('ArrowUp'); await p.key('ArrowUp'); await p.key('ArrowUp');
const backUp = await stKeys();
ok(rowKeyed.field && rowKeyed.at === 1 && rowKeyed.value === '9' && rowKeyed.named && rowKeyed.shaded && rowKeyed.role === 'combobox,listbox,option,-1'
    && backUp.field && backUp.at === -1 && backUp.named,
    `stepper: ↓ and ↑ choose among what is found, shaded, the field keeping focus; ↑ from the first back to it, none chosen (${JSON.stringify([rowKeyed, backUp])})`);
for (let k = 0; k < 70; k++) await p.key('ArrowDown');
const atLast = await stKeys();
ok(atLast.field && atLast.at === 59, `stepper: ↓ stays on the last found, never wrapping (${JSON.stringify(atLast)})`);
await p.key('ArrowUp'); await p.key('ArrowUp'); await p.key('Backspace'); await p.key('t');
const retyped = await stKeys();
ok(retyped.field && retyped.at === -1, `stepper: typing starts over with none chosen (${JSON.stringify(retyped)})`);
await p.key('ArrowDown'); await p.key('ArrowDown');
const keyed = (await stKeys()).value;
await p.key('Enter'); await settled();
ok(keyed === '9' && await attr(stp, 'value') === '9' && (await said()).includes('change: "9"') && !(await stOpenLook()).shown
    && await p.js(`document.activeElement === document.querySelector('${stp} .hk-stepper-middle')`),
    `stepper: Enter picks the chosen step, the list closes, the focus on the middle (${keyed}, ${await said()})`);
await p.key('Enter'); await settled();
const reopened = await stOpenLook(), reopenedKeys = await stKeys();
for (const k of '300') await p.key(k);
await p.key('Enter'); await settled();
// Enter with none chosen picks nothing (the owner, 2026-11-23, item 13a): it leaves the field for
// the box, the list open, typing typing nowhere; ↓ ↑ still choose, Enter picks the chosen.
const stLeft = () => p.js(`(() => { const b = document.querySelector('${stp} .hk-stepper-box'); return document.activeElement === b && b.hasAttribute('data-hk-quiet') && getComputedStyle(b).outlineStyle === 'none'; })()`);
const leftBox = { ...(await stKeys()), on: await stLeft(), open: (await stOpenLook()).shown, value: await attr(stp, 'value') };
await p.key('4'); await p.key('ArrowDown'); await settled();
const leftDown = { ...(await stKeys()), on: await stLeft(), typed: await p.js(`document.querySelector('${stp} .hk-stepper-box input').value`) };
await p.key('Enter'); await settled();
ok(reopened.shown && reopened.field[2] && reopened.rows === 300 && reopened.current[0] === '9' && reopenedKeys.at === -1 && reopenedKeys.named
    && leftBox.on && leftBox.open && !leftBox.field && leftBox.value === '9' && leftDown.on && leftDown.at === 0 && leftDown.value === '300' && leftDown.typed === '300'
    && await attr(stp, 'value') === '300' && !(await stOpenLook()).shown,
    `stepper: opened again its search empty, none chosen; Enter in the field with none chosen picks nothing, the field left for the box, the list open, typing nowhere; ↓ chooses from there and Enter picks it (${await attr(stp, 'value')}, ${JSON.stringify({ reopenedKeys, leftBox, leftDown })})`);
await p.click(stp + ' .hk-stepper-middle'); await settled();
await p.key('Escape'); await settled();
ok(!(await stOpenLook()).shown && await attr(stp, 'value') === '300' && await p.js(`document.activeElement === document.querySelector('${stp} .hk-stepper-middle')`),
    'stepper: Esc closes the list, nothing chosen, the focus on the middle');
await p.click(stp + ' .hk-stepper-middle'); await settled();
await p.click(stp + ' .hk-stepper-middle'); await settled();
ok(!(await stOpenLook()).shown && await box(stp + ' .hk-stepper-row') === stRow, 'stepper: the middle closes it again; the row never moves');
// Manhwara's reader (Round 53): its words found in a row's heading as the middle says it; its
// field's own change stopped in it; Esc folding the list with the focus beside it, the app's
// own Esc never reached; the app's keys named in the arrows' tooltips.
await p.click(stp + ' .hk-stepper-middle'); await settled();
await type('chapter 56');
const byHeading = await p.js(`JSON.stringify([...document.querySelectorAll('${stp} .hk-stepper-list > button:not([hidden])')].map(b => b.dataset.value))`).then(JSON.parse);
const fieldChange = await p.js(`(() => { let heard = 0; const h = e => { if (e.target.closest?.('${stp}')) heard++; }; document.addEventListener('change', h);
    document.querySelector('${stp} .hk-stepper-box input').dispatchEvent(new Event('change', { bubbles: true })); document.removeEventListener('change', h); return heard; })()`);
await p.js(`window.stEsc = 0; window.stEscHeard = e => { if (e.key === 'Escape') window.stEsc++; }; window.addEventListener('keydown', window.stEscHeard); document.querySelector('${stw} .hk-stepper-middle').focus()`);
await p.key('Escape'); await settled();
const escBeside = { open: (await stOpenLook()).shown, heard: await p.js('window.stEsc'), focus: await p.js(`document.activeElement === document.querySelector('${stw} .hk-stepper-middle')`) };
await p.js(`window.removeEventListener('keydown', window.stEscHeard)`);
ok(byHeading.includes('56') && byHeading.includes('156') && !byHeading.includes('55') && fieldChange === 0,
    `stepper: its words found in a row's heading (chapter 56), its field's own change stopped in it (${JSON.stringify(byHeading)}, ${fieldChange})`);
ok(!escBeside.open && escBeside.heard === 0 && escBeside.focus, `stepper: Esc folds the list with the focus beside it, the app's Esc never reached, the focus left (${JSON.stringify(escBeside)})`);
// A layer opened over the open list (a dialog): Esc in it is the layer's, closing it alone, the
// list kept open; the next Esc folds the list.
await p.click(stp + ' .hk-stepper-middle'); await settled();
await p.js(`document.querySelector('[data-dialog="d-rename"]').click()`); await settled();
const overList = { dialog: await p.js(`document.getElementById('d-rename').open && document.getElementById('d-rename').contains(document.activeElement)`), open: (await stOpenLook()).shown };
await p.key('Escape'); await settled();
const escLayer = { dialog: await p.js(`document.getElementById('d-rename').open`), open: (await stOpenLook()).shown };
await p.key('Escape'); await settled();
const escAfter = (await stOpenLook()).shown;
ok(overList.dialog && overList.open && !escLayer.dialog && escLayer.open && !escAfter,
    `stepper: Esc in a layer over its open list closes the layer alone, the list kept open; the next Esc folds it (${JSON.stringify({ overList, escLayer, escAfter })})`);
// A stepper inside a layer (Manhwara's reader panel): Esc folds its list, the layer kept open, the
// focus on the middle; the next Esc closes the layer.
await p.js(`(() => { const d = document.createElement('dialog'); d.className = 'hk-dialog'; d.id = 'd-stepper';
    d.innerHTML = '<div class="hk-dialog-body"><hk-stepper step="chapter" value="2"></hk-stepper></div>'; document.body.append(d);
    d.querySelector('hk-stepper').items = Array.from({ length: 5 }, (_, i) => ({ value: String(i + 1), number: String(i + 1), name: 'Chapter name ' + (i + 1) }));
    const b = document.createElement('button'); b.id = 'd-stepper-opener'; b.dataset.dialog = 'd-stepper'; document.body.append(b); b.click(); })()`); await settled();
await p.click('#d-stepper .hk-stepper-middle'); await settled();
const inLayer = () => p.js(`JSON.stringify((() => { const d = document.getElementById('d-stepper'), el = d.querySelector('hk-stepper');
    return { dialog: d.open, open: !el.querySelector('.hk-stepper-box').hidden, middle: document.activeElement === el.querySelector('.hk-stepper-middle') }; })())`).then(JSON.parse);
const inOpened = await inLayer();
await p.key('Escape'); await settled();
const inEsc = await inLayer();
await p.key('Escape'); await settled();
const inEscAgain = await inLayer();
await p.js(`document.getElementById('d-stepper').remove(); document.getElementById('d-stepper-opener').remove()`);
ok(inOpened.dialog && inOpened.open && inEsc.dialog && !inEsc.open && inEsc.middle && !inEscAgain.dialog,
    `stepper: inside a layer, Esc folds its list, the layer kept open, the focus on the middle; the next Esc closes the layer (${JSON.stringify({ inOpened, inEsc, inEscAgain })})`);
await p.js(`document.querySelector('${stp}').setAttribute('keys', 'ArrowLeft ArrowRight')`);
const stKeyTips = await p.js(`JSON.stringify([...document.querySelectorAll('${stp} .hk-stepper-row > .hk-icon-button')].map(b => [b.dataset.tip ?? null, b.getAttribute('aria-keyshortcuts')]))`).then(JSON.parse);
await p.js(`document.querySelector('${stp}').removeAttribute('keys')`);
ok(JSON.stringify(stKeyTips) === '[["Previous chapter (←)","ArrowLeft"],["This is the last chapter","ArrowRight"]]',
    `stepper: the app's keys named in the arrows' tooltips, a greyed one saying why (${JSON.stringify(stKeyTips)})`);
const stMany = await p.js(`(() => { const el = document.querySelector('${stp}');
    el.items = Array.from({ length: 5000 }, (_, i) => ({ value: String(i + 1), number: String(i + 1), name: 'Chapter name ' + (i + 1) })); el.value = '2500';
    const t = performance.now(); el.open = true; document.body.getBoundingClientRect(); const opened = performance.now() - t;
    const f = el.querySelector('.hk-stepper-box input'); f.value = '4'; const t2 = performance.now(); f.dispatchEvent(new Event('input')); document.body.getBoundingClientRect(); const searched = performance.now() - t2;
    const row = getComputedStyle(el.querySelector('.hk-stepper-list > button'));
    el.open = false; return JSON.stringify([Math.round(opened), Math.round(searched), row.contentVisibility, row.containIntrinsicSize]); })()`).then(JSON.parse);
// Measured on a loaded device (0.9 GB free): 110 and 43 ms; 195 to open with every row laid out.
// At 0.78 GB free it once took 272: failing on this line alone at low memory, run controls again
// alone before reading anything into it. The limit kept on the owner's word (LESSONS.md, 11-23).
ok(stMany[0] < 250 && stMany[1] < 150 && stMany[2] === 'auto' && stMany[3] === 'auto 24px',
    `stepper: 5000 rows open and are searched quickly, a row off screen not laid out (${stMany})`);

// 12. Field
const fd = '#folder-field';
const fBox = await box(fd);
ok(await attr(fd + ' [data-confirm]', 'aria-disabled') === null, 'field: a right value leaves Rename on');
ok(await resetShown(fd + ' hk-reset button'), 'field: off its default it shows the arrow');
await p.click(fd + ' input'); await settled();
await p.js(`document.querySelector('${fd} input').select()`); await p.key('Backspace'); await settled();
ok(await p.js(`document.querySelector('${fd} .hk-field-error').textContent`) === 'A preset needs a name' && await attr(fd + ' [data-confirm]', 'aria-disabled') === 'true', 'field: an empty name says why and greys Rename');
ok(await box(fd) === fBox, 'field: the reason has its room kept');
await p.key('Enter'); await settled();
ok(!(await said()).includes('confirm'), 'field: Enter on a wrong value confirms nothing');
await p.click(fd + ' [data-confirm]'); await settled();
ok(!(await said()).includes('confirm'), 'field: the greyed button does nothing');
await p.click(fd + ' input'); await settled(); await type('Ocean'); await p.key('Enter'); await settled();
ok((await said()).includes('confirm: "Ocean"'), 'field: Enter on a right value confirms');
await p.click(fd + ' hk-reset button'); await settled();
ok(await p.js(`document.querySelector('${fd} input').value`) === 'Midnight Blue' && (await said()).includes('confirm: "Midnight Blue"'), 'field: the arrow puts the default back');
await p.click(fd + ' input'); await settled(); await p.key('Escape'); await settled();
ok((await said()).includes('leave: "Midnight Blue"') && await p.js(`!document.activeElement.closest('hk-field')`), 'field: Esc says leave and leaves the field, its text kept');

// The number field (H3, item 3): Manhwara's rating box, 1–10 by ½, small in a row; and a wait in ms,
// 40 high, never empty. What it holds, its text and what it last said, after each act.
const nr = '#n-rating', nw = '#n-wait';
const num = sel => p.js(`(() => { const n = document.querySelector('${sel}'); return JSON.stringify([n.value, n.querySelector('input').value]); })()`);
const pick = async sel => { await p.click(sel + ' input'); await settled(); };
const hush = () => p.js(`document.getElementById('said').textContent = ''`);
/** Leaving the field by a click beside it. */
const away = () => p.click('#small-number + .hk-note');
const numLook = JSON.parse(await p.js(`JSON.stringify((() => { const look = sel => { const i = document.querySelector(sel + ' input'), s = getComputedStyle(i), r = i.getBoundingClientRect();
        return { w: r.width, h: r.height, size: s.fontSize, align: s.textAlign, figures: s.fontVariantNumeric, radius: s.borderTopLeftRadius, type: i.type, role: i.getAttribute('role') }; };
    const b = document.querySelector('#small-number .hk-icon-button').getBoundingClientRect(), i = document.querySelector('${nr} input').getBoundingClientRect();
    return { small: look('${nr}'), full: look('${nw}'), middles: Math.abs((b.top + b.bottom) / 2 - (i.top + i.bottom) / 2) }; })())`));
ok(numLook.small.w === 56 && numLook.small.h === 32 && numLook.small.size === '13px' && numLook.small.radius === '8px' && numLook.middles < 0.5,
    'number field: small, 32 × 56 in 13 px, radius 8, its middle on the small icon button\'s ' + JSON.stringify(numLook));
ok(numLook.full.h === 40 && numLook.full.w === 96 && numLook.full.size === '14px' && numLook.full.radius === '12px', 'number field: 40 high elsewhere, 14 px, its width the app\'s (96)');
ok([numLook.small, numLook.full].every(l => l.align === 'center' && l.figures === 'tabular-nums' && l.type === 'text' && l.role === 'spinbutton'),
    'number field: figures centred and of one width, no spinner arrows, a spin button to a screen reader');
ok(await attr(nr + ' input', 'aria-valuenow') === '8' && await attr(nr + ' input', 'aria-valuemin') === '1' && await attr(nr + ' input', 'aria-valuemax') === '10',
    'number field: its value and range in its ARIA');
const nBox = await box(nr);
await pick(nr);
const picked = await p.js(`(() => { const i = document.querySelector('${nr} input'); return [i.selectionStart, i.selectionEnd, i.value.length].join(); })()`);
ok(picked === '0,1,1', `number field: a click selects what it holds (${picked})`);
await p.key('ArrowUp'); await settled();
ok(await num(nr) === '[8.5,"8.5"]' && (await said()).includes('change: 8.5'), 'number field: ↑ steps by its step and says change (8 → 8.5)');
await p.key('ArrowDown'); await p.key('ArrowDown'); await settled();
ok(await num(nr) === '[7.5,"7.5"]', 'number field: ↓ steps down');
await p.js(`document.querySelector('${nr} input').select()`); await type('12'); await p.key('Enter'); await settled();
ok(await num(nr) === '[10,"10"]' && (await said()).includes('confirm: 10') && await p.js(`!document.activeElement.closest('hk-number')`), 'number field: Enter keeps what was typed, clamped (12 → 10), says confirm and leaves it');
await pick(nr); await hush(); await p.key('ArrowUp'); await settled();
ok(await num(nr) === '[10,"10"]' && await said() === '', 'number field: ↑ at its top changes nothing and says nothing');
// A full stop typed by p.key is the Delete key's code: the box given its words as typing would.
await p.js(`document.querySelector('${nr} input').value = '7.26'`); await away(); await settled();
{ const n = await num(nr); ok(n === '[7.3,"7.3"]', `number field: leaving keeps what was typed, rounded to its decimals, not snapped (7.26 → 7.3: ${n})`); }
await pick(nr); await type('abc'); await away(); await settled();
ok(await num(nr) === '[7.3,"7.3"]', 'number field: what is no number puts the old value back');
await pick(nr); await type('8,5'); await p.key('Enter'); await settled();
ok(await num(nr) === '[8.5,"8.5"]', 'number field: a comma read as the decimal point (8,5)');
await pick(nr); await type('9'); await p.key('Escape'); await settled();
ok(await num(nr) === '[8.5,"8.5"]' && (await said()).includes('leave: 8.5') && await p.js(`!document.activeElement.closest('hk-number')`), 'number field: Esc puts the old value back, says leave and leaves it');
await pick(nr); await p.key('Backspace'); await p.key('Enter'); await settled();
ok(await num(nr) === '[null,""]' && await attr(nr, 'value') === null && await attr(nr + ' input', 'aria-valuenow') === null && await attr(nr + ' input', 'placeholder') === 'Rate',
    'number field: empty clears it, its placeholder shown');
await pick(nr); await p.key('ArrowDown'); await settled();
ok(await num(nr) === '[1,"1"]', 'number field: from empty an arrow gives its lowest');
await hush(); await away(); await p.js(`document.querySelector('${nr}').value = 6`); await settled();
ok(await num(nr) === '[6,"6"]' && await said() === '', 'number field: a value set by a script shows and says nothing');
ok(await box(nr) === nBox, 'number field: nothing moves as it is used');
ok(await p.js(`document.querySelector('${nw} input').value`) === '1,500 ms', 'number field: in English form, with its unit');
await pick(nw); await away(); await settled();
ok(await num(nw) === '[1500,"1,500 ms"]', 'number field: left as it was, a comma between thousands is read as one (1,500 stays 1500)');
await pick(nw); await p.key('Backspace'); await p.key('Enter'); await settled();
ok(await num(nw) === '[1500,"1,500 ms"]', 'number field: one that needs a value is not emptied');
await pick(nw); await type('−20'); await p.key('Enter'); await settled();
ok(await num(nw) === '[0,"0 ms"]', 'number field: the true minus sign read, clamped to its lowest (−20 → 0)');
await p.click(`hk-reset[for="n-wait"] button`); await settled();
ok(await num(nw) === '[500,"500 ms"]' && (await said()).includes('change: 500'), 'number field: its reset arrow puts the default back and says change');

// A pressed icon button keeps the accent and its tint under the pointer, its edge then the accent's as
// a chosen chip's, and while what it opens is open, with no edge (Agora's filter button, 12-10: the
// grey of either read as off).
{
    const filter = '#controls .hk-icon-button[aria-label="Filter"]';
    const look = () => p.js(`(() => { const probe = document.createElement('i'); probe.style.cssText = 'color: var(--accent); background-color: var(--accent-soft); box-shadow: inset 0 0 0 1px var(--accent-ring)'; document.body.append(probe);
        const w = getComputedStyle(probe), s = getComputedStyle(document.querySelector(${JSON.stringify(filter)}));
        const out = [s.color === w.color ? 'accent' : s.color, s.backgroundColor === w.backgroundColor ? 'tint' : s.backgroundColor, s.boxShadow === w.boxShadow ? 'ring' : s.boxShadow].join(', '); probe.remove(); return out; })()`);
    await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    const rest = await look(), at = await p.centre(filter);
    await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
    const under = await look();
    await p.mouse('mouseMoved', 5, 5, 'none');
    await p.js(`(() => { const b = document.querySelector(${JSON.stringify(filter)}); b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'true'); })()`); await eased();
    const open = await look();
    await p.js(`(() => { const b = document.querySelector(${JSON.stringify(filter)}); b.removeAttribute('aria-haspopup'); b.removeAttribute('aria-expanded'); })()`); await eased();
    ok(rest === 'accent, tint, none' && under === 'accent, tint, ring', `icon button: pressed, its accent and tint kept under the pointer, its edge the accent's (${rest}; ${under})`);
    ok(open === 'accent, tint, none', `icon button: pressed, its accent and tint kept while what it opens is open (${open})`);
}

// Words in a control of one height (Agora's pills, 12-10: they sat low to the eye). Where they start in
// it is a whole px, so the words and the ground round to the same pixel wherever the control stands:
// in a line of 20.3 they began at 5.84 and stood 1 px high at one height in five, the status pill's at
// 6.58 (in pixels: kit/measure/words-in-controls.mjs). And their capitals' middle is the control's, a badge's too.
{
    const oneHeight = ['.hk-button:not(.inline)', '.hk-segmented > button', '.hk-chip', '.hk-see-all', '.hk-tab', '.hk-tag', '.hk-status-pill', '.hk-stepper-middle:not(.hk-two-lines)', '.hk-badge'];
    const read = JSON.parse(await p.js(`JSON.stringify((() => { const probe = document.createElement('div'); probe.style.cssText = 'display: flex; align-items: center; gap: 8px';
        probe.innerHTML = '<span class="hk-badge">12</span><span class="hk-badge small">3</span><span class="hk-badge hk-on-icon" style="position: static">3</span>'; document.body.append(probe);
        const g = document.createElement('canvas').getContext('2d'), rg = document.createRange(), r2 = v => Math.round(v * 100) / 100;
        const out = ${JSON.stringify(oneHeight)}.flatMap(kind => [...document.querySelectorAll(kind)].flatMap(e => {
            const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
            while ((n = w.nextNode())) if (n.textContent.trim() && !n.parentElement.closest('.hk-count') && (n.parentElement.closest('.hk-badge') ?? e) === e) break;
            if (!n) return [];
            rg.selectNodeContents(n); const t = rg.getBoundingClientRect(), b = e.getBoundingClientRect(), s = getComputedStyle(n.parentElement); if (!t.width) return [];
            g.font = [s.fontStyle, s.fontWeight, s.fontSize, s.fontFamily].join(' '); const m = g.measureText('H'), top = t.top - b.top;
            return [{ kind, top: r2(top), off: r2(top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent / 2 - b.height / 2) }]; }));
        probe.remove(); return out; })())`));
    const unread = oneHeight.filter(k => !read.some(r => r.kind === k)), part = read.filter(r => Math.abs(r.top - Math.round(r.top)) > 0.02), low = read.filter(r => Math.abs(r.off) > 0.5);
    const say = list => [...new Set(list.map(r => `${r.kind}: top ${r.top}, middle off ${r.off}`))].join('; ') || `${read.length} read`;
    ok(!unread.length && !part.length, `words: in every control of one height they start on a whole px of it (${unread.length ? 'none read: ' + unread.join(', ') : say(part)})`);
    ok(!unread.length && !low.length, `words: their capitals' middle is their control's, a badge's too (${say(low)})`);
}

// A filled danger button under the pointer (Manhwara's Clear my library): its own red, mixed with the ink
// as the accent's filled button is, never the accent; greyed, no change (H9).
{
    await p.js(`document.querySelector('#controls .hk-button.danger').insertAdjacentHTML('afterend', '<button class="hk-button danger primary" id="filled-danger">Clear my library</button>')`);
    const look = () => p.js(`(() => { const s = document.createElement('i'), as = v => { s.style.backgroundColor = v; return getComputedStyle(s).backgroundColor; }; document.body.append(s);
        const now = getComputedStyle(document.getElementById('filled-danger')).backgroundColor, red = as('var(--danger)'), mixed = as('color-mix(in srgb, var(--danger) 88%, rgb(var(--ink)))'); s.remove();
        return now === red ? 'red' : now === mixed ? 'red mixed' : now; })()`);
    await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    const rest = await look(), at = await p.centre('#filled-danger');
    await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
    const under = await look();
    await p.js(`document.getElementById('filled-danger').setAttribute('aria-disabled', 'true')`); await eased();
    const greyed = await look();
    await p.js(`document.getElementById('filled-danger').remove()`); await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
    ok(rest === 'red' && under === 'red mixed' && greyed === 'red', `button: a filled danger one keeps its red under the pointer, mixed with the ink; greyed, as at rest (${rest}; ${under}; ${greyed})`);
}

// Greyed actions and tooltips
await p.click('#controls .hk-button[aria-disabled="true"]'); await settled();
const editAt = await p.centre('#controls .hk-icon-button[aria-label="Edit"]');
await p.mouse('mouseMoved', editAt.x, editAt.y, 'none'); await tipOver('#controls .hk-icon-button[aria-label="Edit"]');
const tip = await p.js(`(() => { const t = document.querySelector('.hk-tooltip.shown'); if (!t) return null; return { text: t.textContent, below: t.getBoundingClientRect().top > ${editAt.y} }; })()`);
ok(tip?.text === 'Edit' && tip.below, 'tooltip: an icon button names itself, below it');
const greyAt = await p.centre('#controls .hk-button[aria-disabled="true"]');
await p.mouse('mouseMoved', greyAt.x, greyAt.y, 'none'); await tipOver('#controls .hk-button[aria-disabled="true"]');
ok(await p.js(`document.querySelector('.hk-tooltip.shown')?.textContent`) === 'Nothing is picked', 'tooltip: a greyed action says why');

// A thing off its box's window reached by a key (H9; Manhwara's Latest titles): the scroll focus brings
// takes its tooltip away, and once that scroll is over it shows again, though the pointer rests on
// another thing with a tooltip, which the scroll moves from under it; not after an act of the owner's
// own in between, nor where the app's own scroll took the thing out of its box's sight.
{
    await p.js(`document.body.insertAdjacentHTML('beforeend', '<div id="tip-box" style="position: fixed; inset: 150px auto auto 0; z-index: 9; width: 400px; height: 200px; overflow: auto; background: var(--surface)">'
        + Array.from({ length: 30 }, (_, i) => '<div style="height: 50px; display: flex; gap: 40px"><button data-tip="Whole title ' + i + '">Title ' + i + '</button><span style="flex: 1" data-tip="Beside ' + i + '">beside it</span></div>').join('') + '</div>');
        window.boxScrolls = 0; document.getElementById('tip-box').addEventListener('scrollend', () => boxScrolls++)`);
    const tipNow = () => p.js(`document.querySelector('.hk-tooltip.shown')?.textContent ?? null`);
    /** From the box's top, the last thing in its window focused, then Tab, off it; smooth or at once. */
    const tabbed = async (behaviour, between = null, resting = true) => {
        await p.js(`(() => { const b = document.getElementById('tip-box'); document.activeElement.blur(); b.style.scrollBehavior = 'auto'; b.scrollTop = 0; })()`);
        await p.mouse('mouseMoved', 600, 5, 'none'); if (resting) await p.mouse('mouseMoved', 300, 225, 'none'); await settled(); await p.drawn();
        await p.js(`(() => { const b = document.getElementById('tip-box'); b.style.scrollBehavior = '${behaviour}'; b.querySelectorAll('button')[3].focus({ preventScroll: true }); boxScrolls = 0; })()`);
        await p.key('Tab');
        if (between) await between();
        await until('boxScrolls > 0');
        const from = await p.js('performance.now()');
        await until(`performance.now() - ${from} > 700`); // past the 500 ms of a tooltip under the pointer
        return tipNow();
    };
    const atOnce = await tabbed('auto'), smoothly = await tabbed('smooth');
    ok(atOnce === 'Whole title 4' && smoothly === 'Whole title 4', `tooltip: a thing a key brings in from off the window has its own once that scroll is over, at once or smooth, the pointer resting elsewhere (${atOnce}; ${smoothly})`);
    const where = await p.js(`(() => { const t = document.querySelector('.hk-tooltip.shown')?.getBoundingClientRect(), b = document.activeElement.getBoundingClientRect(); return t ? Math.round(t.top - b.bottom) : null; })()`);
    ok(where === 6, `tooltip: shown again, it stands 6 under the thing where the scroll left it (${where})`);
    const escaped = await tabbed('smooth', () => p.key('Escape'));
    ok(!escaped?.startsWith('Whole'), `tooltip: Esc while that scroll runs, and it does not come back (${escaped})`);
    await tabbed('auto', null, false); // the pointer away, which would itself take the tooltip
    await p.js(`boxScrolls = 0; document.getElementById('tip-box').scrollTop = 260`); await until('boxScrolls > 0'); await settled();
    const gone = await tipNow();
    ok(gone === null, `tooltip: none for a thing the app's own scroll took out of sight (${gone})`);
    await p.js(`document.getElementById('tip-box').remove()`); await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
}

// Search
await p.click('#search-card .hk-search input'); await eased();
const focusLook = await p.js(`(() => { const s = document.createElement('span'); s.style.color = 'var(--text-muted)'; document.body.append(s);
    const muted = getComputedStyle(s).color; s.remove();
    return [...document.querySelectorAll('#search-card .hk-search input, #folder-field input, #controls hk-number input')].map(i => { i.focus(); return getComputedStyle(i).borderTopColor === muted; }); })()`);
ok(focusLook.every(Boolean), `fields: one with focus is marked by a grey border, not the accent (${focusLook})`);
await p.click('#search-card .hk-search input'); await settled(); await p.key('Escape'); await settled();
ok(await p.js(`document.querySelector('#search-card .hk-search input').value`) === 'solo' && await p.js(`!document.activeElement.closest('.hk-search')`), 'search: Esc leaves it, its text kept');
await p.click('#search-card .hk-search-clear'); await settled();
ok(await p.js(`document.querySelector('#search-card .hk-search input').value`) === '' && await p.js(`!document.activeElement.closest('.hk-search')`), 'search: its × on a field without focus empties it, the field still without focus');
await p.click('#search-card .hk-search input'); for (const k of 'solo') await p.key(k); await settled();
await p.click('#search-card .hk-search-clear'); await settled();
ok(await p.js(`document.querySelector('#search-card .hk-search input').value`) === '' && await p.js(`document.activeElement === document.querySelector('#search-card .hk-search input')`), 'search: its × on a field with focus empties it, the field still focused');
await p.js(`(() => { const i = document.querySelector('#search-card .hk-search input'); i.value = 'solo'; i.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#search-card .hk-search-clear').focus(); })()`); await settled();
await p.key('Enter'); await settled();
ok(await p.js(`document.querySelector('#search-card .hk-search input').value`) === '' && await p.js(`document.activeElement === document.querySelector('#search-card .hk-search input')`), 'search: its × pressed from the keys empties it, focus in the field, not lost with the ×');
const pillShape = await p.js(`[...document.querySelectorAll('#search-card .hk-search input')].map(i => parseFloat(getComputedStyle(i).borderTopLeftRadius))`);
ok(pillShape.length === 2 && pillShape[0] === 12 && pillShape[1] > 20, `search: a field's shape, or a pill's (${pillShape})`);
const room = await p.js(`[...document.querySelectorAll('#search-card .hk-search input')].map((i, n) => { if (n === 0) i.value = 'solo'; return i; }).map(i => (i.value ? 'text ' : 'empty ') + getComputedStyle(i).paddingRight)`);
ok(room.some(r => r === 'text 36px') && room.some(r => r === 'empty 12px'), `search: the ×'s room kept while it holds text, the placeholder's while it is empty (${room})`);

// A field's caption names it but takes no caret: only the field answers the pointer.
await p.js(`document.activeElement.blur()`);
const caption = await p.centre('#folder-field label');
await p.clickAt(caption.x, caption.y); await settled();
ok(await p.js(`!document.activeElement.closest('#folder-field') && document.querySelector('#folder-field input').getAttribute('aria-labelledby') === document.querySelector('#folder-field label').id`),
    'field: a click on its caption takes no caret; the caption still names the field');

// A password's eye (H8; Manhwara's Asura login): at the end inside its box, its name saying what it
// will do; a press shows what is typed, the caret left in the field; Log in hides it again.
const pw = '#password-field';
const eyeAt = () => p.js(`(() => { const f = document.querySelector(${JSON.stringify(pw)}), i = f.querySelector('input'), e = f.querySelector('.hk-field-eye'), go = f.querySelector('[type="submit"]');
    if (!e) return { type: i.type, eye: 'none' };
    const b =i.getBoundingClientRect(), r = e.getBoundingClientRect(), s = go.getBoundingClientRect();
    return { type: i.type, name: e.getAttribute('aria-label'), off: e.innerHTML.includes('m2 2 20 20'), end: b.right - r.right, mid: (b.top + b.bottom) / 2 - (r.top + r.bottom) / 2,
        room: parseFloat(getComputedStyle(i).paddingRight) - (b.right - r.left), after: s.left - b.right, tall: f.getBoundingClientRect().height - document.getElementById('folder-field').getBoundingClientRect().height,
        heard: f.querySelector('.hk-field-said').textContent, inField: document.activeElement === i, onEye: document.activeElement === e }; })()`);
const eye0 = await eyeAt();
ok(eye0.type === 'password' && eye0.name === 'Show password' && !eye0.off && Math.abs(eye0.end - 4) < 0.5 && Math.abs(eye0.mid) < 0.5 && eye0.room >= 4 && Math.abs(eye0.after - 8) < 0.5 && Math.abs(eye0.tall) < 0.5,
    `field: a password's eye at the end inside its box, 4 in, the box keeping its room, Log in 8 after the box, the field no taller (${JSON.stringify(eye0)})`);
await p.click(pw + ' input'); await settled();
await p.click(pw + ' .hk-field-eye'); await settled();
const eye1 = await eyeAt();
ok(eye1.type === 'text' && eye1.name === 'Hide password' && eye1.off && eye1.inField && eye1.heard === 'Password shown', `field: the eye pressed shows the password, the caret still in the field, said aloud (${JSON.stringify(eye1)})`);
await p.click(pw + ' .hk-field-eye'); await settled();
const eye2 = await eyeAt();
ok(eye2.type === 'password' && eye2.name === 'Show password' && !eye2.off && eye2.inField && eye2.heard === 'Password hidden', `field: pressed again it hides it (${JSON.stringify(eye2)})`);
await p.key('Tab'); await p.key(' '); await settled();
const eye3 = await eyeAt();
ok(eye3.onEye && eye3.type === 'text' && eye3.name === 'Hide password', `field: the eye from the keys, focus kept on it (${JSON.stringify(eye3)})`);
await p.click(pw + ' [type="submit"]'); await settled();
const eye4 = await eyeAt();
ok(eye4.type === 'password' && eye4.name === 'Show password' && !eye4.off && (await said()) === 'Logged in', `field: its form sent, the password hidden again (${JSON.stringify(eye4)})`);
const closedHidden = await p.js(`new Promise(done => { const d = document.createElement('dialog'); d.className = 'hk-dialog';
    d.innerHTML = '<div class="hk-dialog-body"><hk-field><label>Password</label><div class="hk-field-row"><input type="password" value="x"></div></hk-field></div>';
    document.body.append(d); d.showModal(); d.querySelector('.hk-field-eye').click(); const shown = d.querySelector('input').type;
    d.addEventListener('close', () => { const after = d.querySelector('input').type; d.remove(); done(shown + ' then ' + after); }, { once: true }); d.close(); })`);
ok(closedHidden === 'text then password', `field: its dialog closed, the password hidden again (${closedHidden})`);

// Colour
await p.centre('#s-accent .hk-color-square');
const sq = await p.js(`(() => { const r = document.querySelector('#s-accent .hk-color-square').getBoundingClientRect(); return { x: r.x + r.width * 0.9, y: r.y + r.height * 0.1 }; })()`);
await p.clickAt(sq.x, sq.y); await settled();
const col = await attr('#s-accent', 'value');
ok(/^#[0-9a-f]{6}$/.test(col) && col !== '#6e9be8' && (await said()).includes(col), 'colour: a press on the square picks a colour');
ok(await resetShown('hk-reset[for="s-accent"] button'), 'colour: off its default it shows the arrow');
await p.click('hk-reset[for="s-accent"] button'); await settled();
ok(await attr('#s-accent', 'value') === '#6e9be8' && await p.js(`document.querySelector('#s-accent input').value`) === '#6e9be8', 'colour: the arrow brings the default back, hex and all');

// A quiet button: Manhwara's Clear filters (Atsumaru's) — its × and words muted, in the regular
// weight, no ground at rest, one height with the buttons beside it; under the pointer the hover
// ground and full ink, never an underline, so it never reads as a link.
const quiet = '.hk-button.quiet:not(hk-themes *, hk-themes-bring-back *)';
const quietLook = `(() => { const b = document.querySelector('${quiet}'), s = getComputedStyle(b), t = document.documentElement;
    const colour = v => { const probe = document.createElement('i'); probe.style.color = getComputedStyle(t).getPropertyValue(v).trim(); t.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; };
    const ground = v => { const probe = document.createElement('i'); probe.style.background = 'var(' + v + ')'; t.append(probe); const c = getComputedStyle(probe).backgroundColor; probe.remove(); return c; };
    const icon = b.querySelector('.hk-icon'), first = b.firstElementChild === icon;
    return { line: s.textDecorationLine, ground: s.backgroundColor, hoverGround: s.backgroundColor === ground('--hover'), muted: s.color === colour('--text-muted'), full: s.color === colour('--text'),
        weight: s.fontWeight, icon: icon ? [icon.localName, first, icon.getBoundingClientRect().width] : null,
        height: b.offsetHeight === b.parentElement.querySelector('.hk-button.primary').offsetHeight }; })()`;
const quietAt = await p.centre(quiet);
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
const calm = await p.js(quietLook);
await p.mouse('mouseMoved', quietAt.x, quietAt.y, 'none'); await eased();
const hovered = await p.js(quietLook);
await p.mouse('mouseMoved', 5, 5, 'none');
ok(calm.line === 'none' && calm.ground === 'rgba(0, 0, 0, 0)' && calm.muted && calm.weight === '400' && calm.height
    && calm.icon?.[1] && calm.icon[2] === 14,
    'quiet button: its × (14) before muted words, 400, no ground, one height with its row ' + JSON.stringify(calm));
ok(hovered.line === 'none' && hovered.hoverGround && hovered.full, 'quiet button: under the pointer the hover ground and full ink, no underline ' + JSON.stringify(hovered));

// See all (H5, item 6), the one link in the quiet look: a real <a href>, at a shelf's end 32 high,
// padding 0 8 0 12, radius 8, 14 px 400 in the muted grey, › 14 after the words, 4 apart, never
// underlined; under the pointer the strong hairline and full ink.
const seeAllLook = `(() => { const a = document.querySelector('#controls .hk-see-all'), s = getComputedStyle(a), t = document.documentElement, r = a.getBoundingClientRect();
    const colour = v => { const probe = document.createElement('i'); probe.style.color = 'var(' + v + ')'; t.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; };
    const ground = v => { const probe = document.createElement('i'); probe.style.background = 'var(' + v + ')'; t.append(probe); const c = getComputedStyle(probe).backgroundColor; probe.remove(); return c; };
    const icon = a.querySelector('.hk-icon'), words = document.createRange(); words.selectNodeContents(a.firstChild); const i = icon.getBoundingClientRect();
    return { link: a.localName === 'a' && a.hasAttribute('href'), box: [Math.round(r.height), s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft, s.borderTopLeftRadius, s.fontSize, s.fontWeight].join(),
        icon: [Math.round(i.width), Math.round(i.left - words.getBoundingClientRect().right), a.lastElementChild === icon].join(), line: s.textDecorationLine,
        ground: s.backgroundColor === 'rgba(0, 0, 0, 0)' ? 'none' : s.backgroundColor === ground('--hairline-strong') ? 'strong' : s.backgroundColor,
        ink: s.color === colour('--text-muted') ? 'muted' : s.color === colour('--text') ? 'full' : s.color }; })()`;
const seeAllAt = await p.centre('#controls .hk-see-all');
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
const seeAllCalm = await p.js(seeAllLook);
await p.mouse('mouseMoved', seeAllAt.x, seeAllAt.y, 'none'); await eased();
const seeAllOver = await p.js(seeAllLook);
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
ok(seeAllCalm.link && seeAllCalm.box === '32,0px,8px,0px,12px,8px,14px,400' && seeAllCalm.icon === '14,4,true' && seeAllCalm.line === 'none' && seeAllCalm.ground === 'none' && seeAllCalm.ink === 'muted',
    'See all: a real link, 32 high, padding 0 8 0 12, radius 8, 14 px 400 in the muted grey, › 14 4 after the words, no ground, no underline ' + JSON.stringify(seeAllCalm));
ok(seeAllOver.ground === 'strong' && seeAllOver.ink === 'full' && seeAllOver.line === 'none', 'See all: under the pointer the strong hairline and full ink, no underline ' + JSON.stringify(seeAllOver));

// The small button, the kit's one small size (H3, item 1): 32 high, padding 0 12, radius 8, gap 6,
// its icon 16, the body's 14 px; as high as the small icon button beside it, their middles on one line.
const small = JSON.parse(await p.js(`JSON.stringify((() => { const row = document.getElementById('small-buttons');
    const b = row.querySelector('.hk-button.small:has(.hk-icon)'), s = getComputedStyle(b), r = b.getBoundingClientRect();
    const i = row.querySelector('.hk-icon-button.small').getBoundingClientRect(), icon = b.querySelector('.hk-icon').getBoundingClientRect();
    return { height: r.height, padding: s.padding, radius: s.borderTopLeftRadius, gap: s.columnGap, icon: [icon.width, icon.height], size: s.fontSize,
        beside: i.height, middles: Math.abs((r.top + r.bottom) / 2 - (i.top + i.bottom) / 2) }; })())`));
ok(small.height === 32 && small.padding === '0px 12px' && small.radius === '8px' && small.gap === '6px' && small.icon.join() === '16,16'
    && small.size === '14px' && small.beside === 32 && small.middles < 0.5,
    'small button: 32 high, padding 0 12, radius 8, gap 6, icon 16, 14 px, one height and middle with the small icon button ' + JSON.stringify(small));

// The progress button (H3, item 5): small, as wide as its cell, its words at its start (12 in), the
// badge (18 high) just before the icon (16, faint) at its end (8 in), figures of one width; along its
// foot a line 2 high as long as --value: the faint grey at 60 %, the accent with .new.
const progress = JSON.parse(await p.js(`JSON.stringify((() => {
    const colour = (el, v) => { const probe = document.createElement('i'); probe.style.color = 'var(' + v + ')'; el.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; };
    const look = id => { const b = document.getElementById(id), s = getComputedStyle(b), r = b.getBoundingClientRect(), line = getComputedStyle(b, '::after');
        const words = b.firstElementChild.getBoundingClientRect(), icon = b.querySelector('.hk-icon'), i = icon.getBoundingClientRect(), badge = b.querySelector('.hk-badge')?.getBoundingClientRect();
        return { height: r.height, fills: Math.abs(r.width - b.parentElement.getBoundingClientRect().width) < 0.5, width: r.width, size: s.fontSize, figures: s.fontVariantNumeric,
            start: Math.round(words.left - r.left), end: Math.round(r.right - i.right), icon: [i.width, i.height], faint: getComputedStyle(icon).color === colour(b, '--text-faint'),
            badge: badge ? [badge.height, Math.round(i.left - badge.right)] : null,
            line: { height: line.height, length: parseFloat(line.width), foot: line.bottom, accent: line.backgroundColor === colour(b, '--accent'), faint: line.backgroundColor === colour(b, '--text-faint'), opacity: line.opacity } }; };
    return { fresh: look('pb-new'), half: look('pb-half') }; })())`));
const { fresh, half } = progress;
ok([fresh, half].every(b => b.height === 32 && b.fills && b.size === '14px' && b.figures === 'tabular-nums' && b.start === 12 && b.end === 8 && b.icon.join() === '16,16' && b.faint)
    && fresh.badge?.[0] === 18 && fresh.badge[1] === 6,
    'progress button: 32 high, its cell\'s width, words 12 in, the badge (18) 6 before the faint icon (16) 8 in, figures of one width ' + JSON.stringify(progress));
ok([fresh, half].every(b => b.line.height === '2px' && b.line.foot === '0px') && Math.abs(fresh.line.length - fresh.width * 0.979) < 0.5 && Math.abs(half.line.length - half.width * 0.4) < 0.5
    && half.line.faint && half.line.opacity === '0.6' && fresh.line.accent && fresh.line.opacity === '1',
    'progress button: a line 2 high along its foot as long as --value, faint at 60 %, the accent with .new ' + JSON.stringify([fresh.line, half.line]));

// An icon in a line of words (H3, item 10): the words' size a step up, 15 beside 13 px, 14 beside 12;
// in their colour, 6 before them, its middle on their capitals' middle, the line as high as one without.
const inWords = (sel, plain) => p.js(`(() => { const l = document.querySelector(${JSON.stringify(sel)}), i = l.querySelector(':scope > .hk-icon'), ir = i.getBoundingClientRect();
    const rg = document.createRange(); rg.selectNodeContents(i.nextSibling); const w = rg.getBoundingClientRect(), s = getComputedStyle(l);
    const c = document.createElement('canvas').getContext('2d'); c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; const m = c.measureText('H');
    const capsMiddle = w.top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent / 2;
    return { size: s.fontSize, icon: [ir.width, ir.height].join('x'), ink: getComputedStyle(i).color === s.color, gap: Math.round((w.left - ir.right) * 10) / 10,
        off: Math.round(((ir.top + ir.bottom) / 2 - capsMiddle) * 10) / 10, line: l.getBoundingClientRect().height === document.querySelector(${JSON.stringify(plain)}).getBoundingClientRect().height }; })()`);
const wordIcons = [await inWords('#words-secondary', '#words-secondary-plain'), await inWords('#words-note', '#words-note-plain')];
ok(wordIcons[0].size === '13px' && wordIcons[0].icon === '15x15' && wordIcons[1].size === '12px' && wordIcons[1].icon === '14x14'
    && wordIcons.every(w => w.ink && w.gap === 6 && Math.abs(w.off) < 0.5 && w.line),
    'icon in words: 15 beside 13 px, 14 beside 12, in their colour, 6 before them, on their capitals\' middle, the line no higher ' + JSON.stringify(wordIcons));

// An action in running text (H3, item 11, Manhwara's Log in): the accent, 600, the sentence's size,
// no ground, padding or corners; its words on the sentence's line, the line no higher than without
// it; under the pointer underlined as a link is, still no ground.
const inlineLook = `(() => { const l = document.getElementById('inline-action'), b = l.querySelector('.hk-button.inline'), s = getComputedStyle(b), t = document.documentElement;
    const colour = v => { const probe = document.createElement('i'); probe.style.color = getComputedStyle(t).getPropertyValue(v).trim(); t.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; };
    const box = n => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); };
    const words = box(l.firstChild), own = box(b.firstChild), bare = l.cloneNode(true); bare.removeAttribute('id'); bare.querySelector('button').remove(); l.after(bare);
    const without = bare.getBoundingClientRect().height; bare.remove();
    return { accent: s.color === colour('--accent'), weight: s.fontWeight, size: s.fontSize === getComputedStyle(l).fontSize, ground: s.backgroundColor, padding: s.padding, radius: s.borderRadius,
        line: s.textDecorationLine, offset: Math.round(Math.abs(own.top - words.top) * 10) / 10, height: Math.round((b.getBoundingClientRect().height - parseFloat(getComputedStyle(l).lineHeight)) * 10) / 10,
        same: l.getBoundingClientRect().height === without }; })()`;
const inlineAt = await p.centre('#inline-action .hk-button.inline');
await p.mouse('mouseMoved', 5, 5, 'none');
await eased();
const inlineCalm = await p.js(inlineLook);
await p.mouse('mouseMoved', inlineAt.x, inlineAt.y, 'none'); await eased();
const inlineOver = await p.js(inlineLook);
await p.mouse('mouseMoved', 5, 5, 'none');
ok(inlineCalm.accent && inlineCalm.weight === '600' && inlineCalm.size && inlineCalm.ground === 'rgba(0, 0, 0, 0)' && inlineCalm.padding === '0px' && inlineCalm.radius === '0px'
    && inlineCalm.line === 'none' && inlineCalm.offset < 0.5 && Math.abs(inlineCalm.height) < 0.5 && inlineCalm.same,
    'inline action: the accent, 600, the sentence\'s size, no ground, padding or corners, on its line, the line no higher ' + JSON.stringify(inlineCalm));
ok(inlineOver.line === 'underline' && inlineOver.ground === 'rgba(0, 0, 0, 0)', 'inline action: under the pointer underlined, no ground ' + JSON.stringify(inlineOver));

// 11. Answer lines (H4, items 1-4): the box 52 high at least, padding 0 16, radius 12, the strong
// hairline on --surface-low, every one the same height; a press answers with no checked state left.
// The detail 13 px faint, on the words' baseline 12 after them, cut with … where the line is short;
// the baseline within 0.2, as centring the two puts them ~0.35 apart (0 when they share it).
// The danger answer's words red at rest, its box as any other's; under the pointer an answer's
// ground the grey shade, the border as it was, and the danger one's the red over 14 % of it.
const answerLook = sel => p.js(`(() => { const t = document.documentElement;
    const as = (prop, v) => { const probe = document.createElement('i'); probe.style.cssText = prop + ': ' + v; t.append(probe); const c = getComputedStyle(probe)[prop === 'color' ? 'color' : 'backgroundColor']; probe.remove(); return c; };
    const b = document.querySelector(${JSON.stringify(sel)}), s = getComputedStyle(b), r = b.getBoundingClientRect(), note = b.querySelector('.hk-note');
    const out = { height: Math.round(r.height * 10) / 10, padding: s.padding, radius: s.borderRadius, border: s.borderTopWidth, edge: s.borderTopColor === as('color', 'var(--hairline-strong)'),
        ground: s.backgroundColor === as('background-color', 'var(--surface-low)') ? 'low' : s.backgroundColor === as('background-color', 'var(--surface)') ? 'surface'
            : s.backgroundColor === as('background-color', 'color-mix(in srgb, var(--danger) 14%, transparent)') ? 'red' : s.backgroundColor,
        red: s.color === as('color', 'var(--danger)'), redEdge: s.borderTopColor === as('color', 'var(--danger)'), opacity: s.opacity, checked: b.getAttribute('aria-checked') };
    if (note) {
        const n = getComputedStyle(note), range = document.createRange(); range.selectNodeContents(b.firstChild); const w = range.getBoundingClientRect();
        range.selectNodeContents(note); const d = range.getBoundingClientRect();
        // Each baseline read off a probe of no height standing on it: the words wrapped in a span
        // in a copy, which lays out as the bare words do (a span is the grid item in their place).
        const copy = b.cloneNode(true), words = document.createElement('span'); copy.firstChild.replaceWith(words); words.append(b.firstChild.cloneNode());
        copy.style.cssText = 'position: absolute; left: 0; top: 0; width: ' + r.width + 'px'; b.parentElement.append(copy);
        const line = e => { const probe = document.createElement('i'); probe.style.cssText = 'display: inline-block; width: 0; height: 0'; e.prepend(probe); return probe.getBoundingClientRect().top; };
        const baseline = Math.round((line(words) - line(copy.querySelector('.hk-note'))) * 10) / 10; copy.remove();
        Object.assign(out, { size: n.fontSize, faint: n.color === as('color', 'var(--text-faint)'), gap: Math.round((d.left - w.right) * 10) / 10,
            baseline, cut: note.scrollWidth > note.clientWidth && n.textOverflow === 'ellipsis', inside: note.getBoundingClientRect().right <= r.right - 16 });
    }
    return out; })()`);
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
const answers = [];
for (let i = 1; i <= 5; i++) answers.push(await answerLook(`#answers .hk-answer:nth-child(${i})`));
const [keep, long, , danger, greyed] = answers;
ok(answers.every(a => a.height === 52 && a.padding === '0px 16px' && a.radius === '12px' && a.border === '1px' && a.edge && a.ground === 'low'),
    'answer lines: 52 high, padding 0 16, radius 12, the strong hairline on --surface-low ' + JSON.stringify(answers.map(({ height, padding, radius, edge, ground }) => ({ height, padding, radius, edge, ground }))));
ok(keep.size === '13px' && keep.faint && keep.gap === 12 && Math.abs(keep.baseline) < 0.2 && !keep.cut,
    'answer lines: the detail 13 px faint, 12 after the words, on their baseline ' + JSON.stringify(keep));
ok(long.cut && long.inside && long.height === 52, 'answer lines: a long detail cut with …, inside its line, the line one height ' + JSON.stringify(long));
ok(danger.red && danger.edge && danger.ground === 'low' && !keep.red, 'answer lines: the danger answer\'s words red at rest, its box as any other\'s ' + JSON.stringify(danger));
ok(greyed.opacity === '0.38', 'answer lines: greyed at 38 % ' + JSON.stringify(greyed));
const overAnswer = async sel => { const at = await p.centre(sel); await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased(); const l = await answerLook(sel); await p.mouse('mouseMoved', 5, 5, 'none'); await eased(); return l; };
const keepOver = await overAnswer('#answers .hk-answer:nth-child(1)'), dangerOver = await overAnswer('#answers .hk-answer:nth-child(4)'), greyedOver = await overAnswer('#answers .hk-answer:nth-child(5)');
ok(keepOver.ground === 'surface' && keepOver.edge, 'answer lines: under the pointer the grey shade, the border as it was ' + JSON.stringify(keepOver));
ok(dangerOver.ground === 'red' && dangerOver.redEdge, 'answer lines: the danger one under the pointer the red border over 14 % of it ' + JSON.stringify(dangerOver));
ok(greyedOver.ground === 'low', 'answer lines: a greyed one has no pointer shade ' + JSON.stringify(greyedOver));
await p.js(`document.getElementById('said').textContent = ''`);
await p.click('#answers .hk-answer:nth-child(1)'); await settled();
ok(await said() === 'Answered: Keep 56' && await attr('#answers .hk-answer:nth-child(1)', 'aria-checked') === null, `answer lines: a press answers, no checked state left (${await said()})`);
// Picked, then confirmed, a radio group (Manhwara's library dialog, 12-12): each arrow moves the pick
// and the focus to the next answer or the one before, round from the last to the first, a greyed one
// passed over. The move is a press of the answer, so the app's click picks it, as from the pointer.
const radioAt = () => p.js(`(() => { const rs = [...document.querySelectorAll('#answers-radio [role="radio"]')];
    return rs.findIndex(r => r.getAttribute('aria-checked') === 'true') + '/' + rs.indexOf(document.activeElement); })()`);
await p.click('#answers-radio .hk-answer:nth-child(1)'); await settled();
const radioMoves = [];
for (const k of ['ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight']) { await p.key(k); await settled(); radioMoves.push(await radioAt()); }
ok(radioMoves.join() === '1/1,0/0,1/1,0/0,1/1', `answer lines in a radio group: the arrows move the pick and the focus, round, a greyed one passed over (${radioMoves.join()})`);

// One's own answer (H4, item 5): the answer's box, padding 0 8 0 16, a group and no button, so no
// pointer shade; while anything in it has focus, its border the muted grey. Its name 14 px in ink, its
// detail 13 px faint on the name's baseline 12 after it; its controls at the end, 8 apart, each on the
// line's middle, their words 13 px muted: the number field 56 × 32, Set the small button, greyed while
// what is typed is wrong and the detail saying why. Or two pill search fields 230 × 32; nothing found
// a note under the line, its words where the line's are. Too narrow, the name is cut, the controls
// stay whole and the answers no wider than what holds them.
const ownLook = sel => p.js(`(() => { const t = document.documentElement, round = v => Math.round(v * 10) / 10;
    const as = (prop, v) => { const probe = document.createElement('i'); probe.style.cssText = prop + ': ' + v; t.append(probe); const c = getComputedStyle(probe)[prop === 'color' ? 'color' : 'backgroundColor']; probe.remove(); return c; };
    const b = document.querySelector(${JSON.stringify(sel)}), s = getComputedStyle(b), r = b.getBoundingClientRect(), name = b.firstElementChild, n = getComputedStyle(name), note = name.querySelector('.hk-note');
    // What follows the name, in order: its words (each run of text) and its controls. Each on the line's
    // middle, the words within 1: their glyphs' box sits 0.9 above their line's, by the font's ascent.
    const after = [...b.childNodes].slice([...b.childNodes].indexOf(name) + 1).filter(c => c.nodeType === 1 || c.textContent.trim());
    const parts = after.map(c => {
        const range = document.createRange(); range.selectNodeContents(c); const e = c.nodeType === 1 ? c.getBoundingClientRect() : range.getBoundingClientRect();
        const field = c.nodeType === 1 && c.querySelector('input');
        return { what: c.nodeType === 1 ? c.localName + '.' + [...c.classList].join('.') : 'words', left: e.left, right: e.right, middle: e.top + e.height / 2, w: round(e.width), h: round(e.height),
            size: c.nodeType === 1 ? getComputedStyle(field || c).fontSize : s.fontSize, pill: field ? getComputedStyle(field).borderTopLeftRadius === '999px' : undefined };
    });
    const out = { height: round(r.height), padding: s.padding, radius: s.borderRadius, edge: s.borderTopColor === as('color', 'var(--hairline-strong)'), focused: s.borderTopColor === as('color', 'var(--text-muted)'),
        ground: s.backgroundColor === as('background-color', 'var(--surface-low)') ? 'low' : s.backgroundColor === as('background-color', 'var(--surface)') ? 'surface' : s.backgroundColor,
        nameSize: n.fontSize, ink: n.color === as('color', 'var(--text)'), cut: name.scrollWidth > name.clientWidth && n.textOverflow === 'ellipsis',
        words: s.color === as('color', 'var(--text-muted)') && s.fontSize === '13px', gaps: parts.slice(1).map((x, i) => round(x.left - parts[i].right)),
        centred: parts.every(x => Math.abs(x.middle - (r.top + r.height / 2)) < (x.what === 'words' ? 1 : 0.6)), off: parts.map(x => round(x.middle - (r.top + r.height / 2))), end: round(r.right - 1 - parts.at(-1).right), parts: parts.map(({ what, w, h, size, pill }) => ({ what, w, h, size, pill })) };
    if (note) {
        const d = getComputedStyle(note), range = document.createRange(); range.selectNodeContents(name.firstChild); const w = range.getBoundingClientRect();
        // Each baseline read off a probe of no height standing on it, taken away again.
        const line = e => { const probe = document.createElement('i'); probe.style.cssText = 'display: inline-block; width: 0; height: 0'; e.prepend(probe); const y = probe.getBoundingClientRect().top; probe.remove(); return y; };
        Object.assign(out, { noteSize: d.fontSize, faint: d.color === as('color', 'var(--text-faint)'), noteGap: round(note.getBoundingClientRect().left - w.right), baseline: round(line(name) - line(note)) });
    }
    return out; })()`);
const own = await ownLook('#own-chapter'), find = await ownLook('#own-find');
ok([own, find].every(o => o.height === 52 && o.padding === '0px 8px 0px 16px' && o.radius === '12px' && o.edge && o.ground === 'low'), 'own answer: the answer\'s box, padding 0 8 0 16 ' + JSON.stringify([own, find]));
ok(own.nameSize === '14px' && own.ink && own.noteSize === '13px' && own.faint && own.noteGap === 12 && Math.abs(own.baseline) < 0.2 && !own.cut,
    'own answer: its name 14 px in ink, the detail 13 px faint, 12 after it on its baseline ' + JSON.stringify(own));
const [, ownNumber, , ownSet] = own.parts;
ok(own.words && own.parts.map(x => x.what).join(' ') === 'words hk-number.small words button.hk-button.small' && ownNumber.w === 56 && ownNumber.h === 32 && ownNumber.size === '13px'
    && ownSet.h === 32 && ownSet.size === '14px' && own.gaps.every(g => g === 8) && own.centred && own.end === 8,
    'own answer: its controls at the end, 8 apart, on the line\'s middle, their words 13 px muted, the number 56 × 32, Set the small button ' + JSON.stringify(own));
ok(find.parts.length === 2 && find.parts.every(x => x.what === 'div.hk-search.hk-pill.small' && x.w === 230 && x.h === 32 && x.size === '14px' && x.pill) && find.gaps[0] === 8 && find.centred && find.end === 8,
    'own answer: two pill search fields 230 × 32, 8 apart, at the end ' + JSON.stringify(find));
const nothing = await p.js(`(() => { const range = document.createRange(); range.selectNodeContents(document.querySelector('#answers-match > .hk-note'));
    const words = document.createRange(); words.selectNodeContents(document.getElementById('own-find-name'));
    return { inset: Math.round((range.getBoundingClientRect().left - words.getBoundingClientRect().left) * 10) / 10, under: Math.round(range.getBoundingClientRect().top - document.getElementById('own-find').getBoundingClientRect().bottom) }; })()`);
ok(nothing.inset === 0 && nothing.under >= 8, 'own answer: nothing found a note under the line, its words where the line\'s are ' + JSON.stringify(nothing));
{
    const at = await p.centre('#own-chapter-name'); await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
    const over = await ownLook('#own-chapter'); await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    ok(over.ground === 'low' && over.edge, 'own answer: no pointer shade of its own ' + JSON.stringify({ ground: over.ground, edge: over.edge }));
}
await p.js(`document.getElementById('said').textContent = ''`);
await p.click('#own-chapter hk-number input'); await eased();
const ownFocused = await ownLook('#own-chapter');
for (const k of '120') await p.key(k);
await p.key('Enter'); await settled();
const wrong = await p.js(`(() => { const o = document.getElementById('own-chapter'); return { set: o.querySelector('.hk-button').getAttribute('aria-disabled'), why: o.querySelector('.hk-note').textContent, typed: o.querySelector('input').value }; })()`);
for (let i = 0; i < 3; i++) await p.key('Backspace');
for (const k of '70') await p.key(k);
const right = await attr('#own-chapter .hk-button', 'aria-disabled');
await p.key('Enter'); await settled();
ok(ownFocused.focused && wrong.set === 'true' && wrong.why === 'A chapter from 0 to 91' && wrong.typed === '120' && right === null && await said() === 'Answered: read up to 70',
    `own answer: its border the muted grey while it has focus; Set greyed while what is typed is wrong, the detail saying why; Enter sets a right one ${JSON.stringify({ focused: ownFocused.focused, wrong, right })} (${await said()})`);
await p.js(`document.getElementById('answers').closest('.kp-control').style.width = '420px'`); await p.drawn();
const narrow = await ownLook('#own-chapter'), narrowFind = await ownLook('#own-find');
const held = await p.js(`(() => { const c = document.getElementById('answers').closest('.kp-control').getBoundingClientRect(); return ['#answers', '#answers-match'].every(s => document.querySelector(s).getBoundingClientRect().right <= c.right - 16); })()`);
await p.js(`document.getElementById('answers').closest('.kp-control').style.width = ''`); await p.drawn();
ok(narrow.cut && narrow.parts[1].w === 56 && narrow.parts[3].w === ownSet.w && narrow.end === 8 && narrowFind.end === 8 && held,
    'own answer: too narrow, its name cut, its controls whole, the answers no wider than what holds them ' + JSON.stringify({ narrow, narrowFind, held }));

// Another status (H4, item 6): one's own answer holding H3's status picker at its end, 32 high, as
// wide as its words; with no status yet it says its placeholder in the grey, its label that alone.
// While its menu is open, which takes the focus out of the line, the line's border stays the muted
// grey; a status picked answers at once, the picker taking it in its colour.
{
await p.js(`document.getElementById('own-status').scrollIntoView({ block: 'center' })`); await settled();
const status = await ownLook('#own-status');
const pick = await p.js(`(() => { const s = document.querySelector('#own-status hk-status'), b = s.firstElementChild, probe = document.createElement('i'); probe.style.color = 'var(--text-muted)'; document.body.append(probe);
    const grey = getComputedStyle(probe).color; probe.remove();
    return { name: b.querySelector('.hk-status-name').textContent, label: b.getAttribute('aria-label'), grey: getComputedStyle(b).color === grey, hue: s.style.getPropertyValue('--hk-swatch'),
        whole: b.querySelector('.hk-status-name').scrollWidth <= b.querySelector('.hk-status-name').clientWidth }; })()`);
ok(status.height === 52 && status.padding === '0px 8px 0px 16px' && status.edge && status.noteGap === 12 && Math.abs(status.baseline) < 0.2
    && status.parts.length === 1 && status.parts[0].what === 'hk-status.' && status.parts[0].h === 32 && status.centred && status.end === 8
    && pick.name === 'Pick a status' && pick.label === 'Pick a status' && pick.grey && pick.hue === '' && pick.whole,
    'own answer: another status, the status picker at the end, 32 high, saying its placeholder in the grey ' + JSON.stringify({ status, pick }));
await p.js(`document.getElementById('said').textContent = ''`);
await p.click('#own-status .hk-status-pill'); await eased();
const opened = await ownLook('#own-status');
const open = await p.js(`(() => { const m = document.getElementById('m-own-status'); return { open: m.matches(':popover-open') || m.open === true, inLine: document.getElementById('own-status').contains(document.activeElement) }; })()`);
await p.click('#m-own-status [data-value="paused"]'); await eased();
const taken = await p.js(`(() => { const s = document.querySelector('#own-status hk-status'), probe = document.createElement('i'); probe.style.color = '#dba24a'; document.body.append(probe);
    const amber = getComputedStyle(probe).color; probe.remove();
    return { value: s.value, label: s.firstElementChild.getAttribute('aria-label'), amber: getComputedStyle(s.firstElementChild).color === amber }; })()`);
ok(open.open && !open.inLine && opened.focused && await said() === 'Answered: On hold' && taken.value === 'paused' && taken.label === 'Status: On hold' && taken.amber,
    `own answer: another status, its border the muted grey while the picker's menu is open; a status picked answers at once, the picker taking it ${JSON.stringify({ open, focused: opened.focused, taken })} (${await said()})`);
await p.js(`document.querySelector('#own-status hk-status').value = ''`);
await p.js(`document.getElementById('answers').closest('.kp-control').style.width = '300px'`); await p.drawn();
const narrowStatus = await ownLook('#own-status');
await p.js(`document.getElementById('answers').closest('.kp-control').style.width = ''`); await p.drawn();
ok(narrowStatus.cut && narrowStatus.parts[0].w === status.parts[0].w && narrowStatus.end === 8, 'own answer: another status, too narrow, the picker stays whole ' + JSON.stringify(narrowStatus));
await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
}

// A grid of answers with a picture (H4, item 7): two columns 8 apart, rows 8 apart; each an answer
// line 58 high, padding 8 12 8 8, its picture 28 × 40 radius 4 on the line's middle, and 12 after it
// the title 14 px 600 in ink over its detail 13 px faint, each cut with … inside the line. Under the
// pointer the grey shade; a press answers, no checked state left.
const gridLook = () => p.js(`(() => { const t = document.documentElement, round = v => Math.round(v * 10) / 10;
    const as = (prop, v) => { const probe = document.createElement('i'); probe.style.cssText = prop + ': ' + v; t.append(probe); const c = getComputedStyle(probe)[prop === 'color' ? 'color' : 'backgroundColor']; probe.remove(); return c; };
    const g = document.querySelector('#answers-match .hk-grid').getBoundingClientRect();
    return { left: g.left, right: g.right, answers: [...document.querySelectorAll('#answers-match .hk-grid > .hk-answer')].map(b => {
        const s = getComputedStyle(b), r = b.getBoundingClientRect(), pic = b.querySelector('.hk-picture'), pr = pic.getBoundingClientRect(), text = b.querySelector('.hk-row-text');
        const title = text.firstElementChild, note = text.querySelector('.hk-note'), ts = getComputedStyle(title), ns = getComputedStyle(note);
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: round(r.width), height: round(r.height), padding: s.padding, radius: s.borderRadius, edge: s.borderTopColor === as('color', 'var(--hairline-strong)'),
            ground: s.backgroundColor === as('background-color', 'var(--surface-low)') ? 'low' : s.backgroundColor === as('background-color', 'var(--surface)') ? 'surface' : s.backgroundColor,
            picture: [round(pr.width), round(pr.height), getComputedStyle(pic).borderRadius, round(pr.left - r.left - 1), round(pr.top - r.top - 1)],
            toText: round(text.getBoundingClientRect().left - pr.right), title: [ts.fontSize, ts.fontWeight, ts.color === as('color', 'var(--text)')], note: [ns.fontSize, ns.color === as('color', 'var(--text-faint)')],
            cut: [title, note].map(e => e.scrollWidth > e.clientWidth && getComputedStyle(e).textOverflow === 'ellipsis'), inside: Math.max(title.getBoundingClientRect().right, note.getBoundingClientRect().right) <= r.right - 1 - 12 };
    }) }; })()`);
const grid = await gridLook(), [g1, g2, g3] = grid.answers;
ok(grid.answers.length === 3 && g1.left === grid.left && g2.right === grid.right && Math.round(g2.left - g1.right) === 8 && Math.round(g3.top - g1.bottom) === 8 && g3.left === g1.left && g1.w === g2.w,
    'answer grid: two columns 8 apart, rows 8 apart ' + JSON.stringify(grid));
ok(grid.answers.every(a => a.height === 58 && a.padding === '8px 12px 8px 8px' && a.radius === '12px' && a.edge && a.ground === 'low'), 'answer grid: each an answer line 58 high, padding 8 12 8 8 ' + JSON.stringify(grid.answers));
ok(grid.answers.every(a => JSON.stringify(a.picture) === '[28,40,"4px",8,8]' && a.toText === 12 && JSON.stringify(a.title) === '["14px","600",true]' && JSON.stringify(a.note) === '["13px",true]' && a.inside)
    && JSON.stringify(g1.cut) === '[false,false]' && JSON.stringify(g2.cut) === '[true,true]',
    'answer grid: the picture 28 × 40 radius 4, 12 after it the title 14 px 600 over its detail 13 px faint, each cut with … inside the line ' + JSON.stringify(grid.answers));
{
    const at = await p.centre('#answers-match .hk-grid > .hk-answer'); await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
    const over = (await gridLook()).answers[0]; await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    ok(over.ground === 'surface' && over.edge, 'answer grid: under the pointer the grey shade, the border as it was ' + JSON.stringify({ ground: over.ground, edge: over.edge }));
}
await p.click('#answers-match .hk-grid > .hk-answer'); await settled();
ok(await said() === 'Answered: The Lantern Keeper' && await attr('#answers-match .hk-grid > .hk-answer', 'aria-checked') === null, `answer grid: a press answers, no checked state left (${await said()})`);
// Asked again (a search out), the answers shown stay, faint, until it comes, as rows and cards do (H9).
{
    const grid = `document.querySelector('#answers-match .hk-grid')`, faintness = () => p.js(`[...${grid}.children].map(b => getComputedStyle(b).opacity).join()`);
    await p.js(`${grid}.setAttribute('aria-busy', 'true')`); await eased();
    const busy = await faintness();
    await p.js(`${grid}.removeAttribute('aria-busy')`); await eased();
    const answered = await faintness();
    ok(busy === '0.5,0.5,0.5' && answered === '1,1,1', `answer grid: asked again, the answers shown stay, faint, until it comes (${busy} → ${answered})`);
}

// The facts (H5, item 12; Manhwara's series page): a box 14 16 at 12 corners, 13 px; each name faint
// at the start, its value full ink at the end, 6 apart. Checked on its own card, as wide as a detail
// screen's first column.
const facts = await p.js(`(() => { const f = document.querySelector('#facts-card .hk-facts'), R = e => e.getBoundingClientRect(), S = e => getComputedStyle(e), dds = [...f.querySelectorAll('dd')];
    const ink = v => { const e = document.createElement('i'); e.style.color = v; document.body.append(e); const c = S(e).color; e.remove(); return c; };
    return { pad: S(f).padding, radius: S(f).borderTopLeftRadius, size: S(f).fontSize, faint: S(f.querySelector('dt')).color === ink('var(--text-faint)'), ink: S(dds[1]).color === ink('var(--text)'),
        end: dds.every(e => { const rg = document.createRange(); rg.selectNodeContents(e); return Math.abs(rg.getBoundingClientRect().right - (R(f).right - 16)) < 1; }),
        gap: Math.round((R(dds[2]).top - R(dds[1]).bottom) * 10) / 10 }; })()`);
ok(facts.pad === '14px 16px' && facts.radius === '12px' && facts.size === '13px' && facts.faint && facts.ink && facts.end && facts.gap === 6,
    'facts: a box 14 16 at 12 corners, 13 px, names faint, values full ink at its end, 6 apart ' + JSON.stringify(facts));
// A menu's opener among them (H5, item 19a): ⌄ then its words, the words at the box's end edge as
// every value's, the ⌄ 16 in the muted grey before them.
const opener = await p.js(`(() => { const f = document.querySelector('#facts-card .hk-facts'), b = f.querySelector('dd > button[data-menu]'), i = b.querySelector('.hk-icon'), R = e => e.getBoundingClientRect(), S = e => getComputedStyle(e);
    const ink = v => { const e = document.createElement('i'); e.style.color = v; document.body.append(e); const c = S(e).color; e.remove(); return c; };
    const rg = document.createRange(); rg.selectNodeContents([...b.childNodes].findLast(n => n.nodeType === 3 && n.textContent.trim()));
    const w = rg.getBoundingClientRect();
    return { edge: Math.round((R(f).right - 16 - w.right) * 10) / 10, before: R(i).right <= w.left, size: R(i).width, muted: S(i).color === ink('var(--text-muted)') }; })()`);
ok(Math.abs(opener.edge) < 1 && opener.before && opener.size === 16 && opener.muted,
    "facts: a menu's opener, ⌄ then its words, the words at the end edge, the ⌄ 16 muted " + JSON.stringify(opener));
// The art across a screen's top (H5, item 12): 420 high from the top of what holds it, blurred 40,
// fading down, behind what the screen shows; on its card, as a detail screen holds it, in a box that
// isolates it.
const backdrop = await p.js(`(() => { const b = document.querySelector('#backdrop-card .hk-backdrop'), s = getComputedStyle(b), r = b.getBoundingClientRect();
    return { h: Math.round(r.height * 10) / 10, top: Math.round((r.top - b.parentElement.getBoundingClientRect().top) * 10) / 10, blur: s.filter.includes('blur(40px)'), mask: s.maskImage.includes('linear-gradient'),
        behind: s.zIndex === '-1', art: s.backgroundImage.startsWith('url(') }; })()`);
ok(backdrop.h === 420 && backdrop.top === 0 && backdrop.blur && backdrop.mask && backdrop.behind && backdrop.art,
    'art across the top: 420 high from its top, the picture blurred 40, fading down, behind what is shown ' + JSON.stringify(backdrop));

// What a detail screen's second column shows (H5, item 13; Manhwara's series page), each part on its
// own card. A colour as the page paints a token, for comparing.
const tokenColour = `const ink = v => { const e = document.createElement('i'); e.style.color = v; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
    const ground = v => { const e = document.createElement('i'); e.style.background = v; document.body.append(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; };`;
// A title on two lines splits evenly: its last line at least 60 % of its first (unbalanced, the
// fixture's title leaves one word on the second).
const title = await p.js(`(() => { const t = document.getElementById('stats-title'), rg = document.createRange(); rg.selectNodeContents(t);
    const lines = [...rg.getClientRects()].reduce((a, r) => { const l = a.find(x => Math.abs(x.top - r.top) < 4); if (l) l.w += r.width; else a.push({ top: r.top, w: r.width }); return a; }, []);
    return { lines: lines.length, ratio: lines.length === 2 ? Math.round(lines[1].w / lines[0].w * 100) / 100 : null }; })()`);
ok(title.lines === 2 && title.ratio >= 0.6, 'title: on two lines, split evenly ' + JSON.stringify(title));
// A line of figures: 13 px muted, 6 down and 18 across, figures of one width; the lead figure 15 px
// 600 in the score's gold, its star 16, its note 12 faint; the rank in ink 600; the type a link.
const stats = await p.js(`(() => { ${tokenColour} const s = document.querySelector('#stats-card .hk-stats'), S = e => getComputedStyle(e), lead = s.querySelector('.hk-stat-lead'),
        star = lead.querySelector('.hk-icon'), note = lead.querySelector('small'), rank = s.querySelector('strong'), link = s.querySelector('.hk-link');
    return { size: S(s).fontSize, muted: S(s).color === ink('var(--text-muted)'), gap: S(s).rowGap + ' ' + S(s).columnGap, figures: S(s).fontVariantNumeric,
        lead: S(lead).fontSize + ' ' + S(lead).fontWeight, gold: S(lead).color === ink('var(--score)'), star: star.getBoundingClientRect().width,
        note: S(note).fontSize + ' ' + S(note).fontWeight, noteFaint: S(note).color === ink('var(--text-faint)'),
        rank: S(rank).fontWeight, rankInk: S(rank).color === ink('var(--text)'), link: S(link).color === ink('var(--accent)') }; })()`);
ok(stats.size === '13px' && stats.muted && stats.gap === '6px 18px' && stats.figures === 'tabular-nums',
    'line of figures: 13 px in the muted grey, 6 down and 18 across, figures of one width ' + JSON.stringify(stats));
ok(stats.lead === '15px 600' && stats.gold && stats.star === 16 && stats.note === '12px 400' && stats.noteFaint,
    'line of figures: the lead figure 15 px 600 in the score\'s gold, its star 16, its note 12 faint ' + JSON.stringify(stats));
ok(stats.rank === '600' && stats.rankInk && stats.link, 'line of figures: the rank in ink 600, the type a link in the accent ' + JSON.stringify(stats));
// Tags: pills 24 high, padding 0 10, 12 px muted on the highest surface, 6 apart; under the pointer
// the accent on its tint, never underlined.
const tagLook = (sel = '#tags-card .hk-tag') => p.js(`(() => { ${tokenColour} const t = document.querySelector('${sel}'), s = getComputedStyle(t), r = t.getBoundingClientRect(), n = t.nextElementSibling?.getBoundingClientRect();
    return { h: r.height, pad: s.paddingLeft + ' ' + s.paddingRight, size: s.fontSize, pill: parseFloat(s.borderTopLeftRadius) >= r.height / 2, gap: n && Math.round((n.left - r.right) * 10) / 10,
        border: s.borderTopWidth + ' ' + s.borderTopStyle, muted: s.color === ink('var(--text-muted)'), high: s.backgroundColor === ground('var(--surface-high)'),
        accent: s.color === ink('var(--accent)'), tint: s.backgroundColor === ground('var(--accent-soft)'), line: s.textDecorationLine }; })()`);
const tag = await tagLook();
ok(tag.h === 24 && tag.pad === '10px 10px' && tag.size === '12px' && tag.pill && tag.gap === 6 && tag.muted && tag.high,
    'tags: pills 24 high, padding 0 10, 12 px in the muted grey on the highest surface, 6 apart ' + JSON.stringify(tag));
const tagOver = async sel => { const at = await p.centre(sel); await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
    const over = await tagLook(sel); await p.mouse('mouseMoved', 5, 5, 'none'); await eased(); return over; };
{
    const over = await tagOver('#tags-card .hk-tag');
    ok(over.accent && over.tint && over.line === 'none', 'tags: under the pointer the accent on its tint, never underlined ' + JSON.stringify(over));
}
// A button.hk-tag (the app moves itself) the same pill, no border, the same under the pointer; a
// span.hk-tag leads nowhere and stays still under the pointer.
{
    const moving = await tagLook('#tag-moving'), movingOver = await tagOver('#tag-moving');
    ok(moving.h === 24 && moving.pad === '10px 10px' && moving.size === '12px' && moving.border.startsWith('0px') && moving.muted && moving.high && movingOver.accent && movingOver.tint,
        'tags: a button tag the same pill with no border, the accent on its tint under the pointer ' + JSON.stringify([moving, movingOver]));
    const still = await tagLook('#tag-still'), stillOver = await tagOver('#tag-still');
    ok(still.h === 24 && still.muted && still.high && stillOver.muted && stillOver.high,
        'tags: a tag that leads nowhere (a span) the same pill, still under the pointer ' + JSON.stringify([still, stillOver]));
}
// A long text, folded: six lines or more cut at three, More under it; pressed, whole and Less; a text
// of four lines whole, no button.
const moreLook = id => p.js(`(() => { ${tokenColour} const m = document.getElementById('${id}'), t = m.querySelector(':scope > p'), b = m.querySelector(':scope > .hk-button.inline'), s = getComputedStyle(t);
    return { lines: Math.round(t.getBoundingClientRect().height / parseFloat(s.lineHeight) * 10) / 10, whole: Math.round(t.scrollHeight / parseFloat(s.lineHeight) * 10) / 10,
        size: s.fontSize, muted: s.color === ink('var(--text-muted)'),
        button: b && getComputedStyle(b).display !== 'none' ? b.textContent + ' ' + b.getAttribute('aria-expanded') : null, below: b ? b.getBoundingClientRect().top >= t.getBoundingClientRect().bottom - 0.5 : null }; })()`);
const moreCut = await moreLook('more-long');
ok(moreCut.lines === 3 && moreCut.whole >= 6 && moreCut.size === '14px' && moreCut.muted && moreCut.button === 'More false' && moreCut.below,
    'long text: six lines or more cut at three, 14 px muted, More under it ' + JSON.stringify(moreCut));
await p.click('#more-long > .hk-button.inline'); await eased();
const moreOpen = await moreLook('more-long');
ok(moreOpen.lines === moreOpen.whole && moreOpen.button === 'Less true', 'long text: More shows it whole, the button Less ' + JSON.stringify(moreOpen));
await p.click('#more-long > .hk-button.inline'); await eased();
const moreWhole = await moreLook('more-short');
ok(moreWhole.lines > 3 && moreWhole.lines < 6 && moreWhole.lines === moreWhole.whole && moreWhole.button === null, 'long text: four lines whole, no More ' + JSON.stringify(moreWhole));

// Upright tabs (H5, item 15; Manhwara's Settings): a column of links, the one shown aria-current;
// each 40 high, padding 0 12, 8 corners, its icon 18 then 12 apart its word, 14 px muted, 2 apart;
// the one shown lit as the rail's place, under the pointer the hover shade; nothing moves.
const tabLook = n => p.js(`(() => { ${tokenColour} ${groundUnder} const all = [...document.querySelectorAll('#tabs-upright > .hk-tab')], t = all[${n}], s = getComputedStyle(t), r = t.getBoundingClientRect(),
        i = t.querySelector('.hk-icon'), ir = i.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(t); rg.setStartAfter(i);
    return { h: r.height, pad: s.paddingLeft + ' ' + s.paddingRight, radius: s.borderTopLeftRadius, size: s.fontSize, weight: s.fontWeight, line: s.textDecorationLine,
        icon: ir.width + 'x' + ir.height, word: Math.round((rg.getBoundingClientRect().left - ir.right) * 10) / 10, iconAt: Math.round((ir.left - r.left) * 10) / 10,
        apart: all.slice(1).map((b, k) => Math.round((b.getBoundingClientRect().top - all[k].getBoundingClientRect().bottom) * 10) / 10).join(),
        upright: all.every(b => Math.abs(b.getBoundingClientRect().left - r.left) < 0.5), boxes: all.map(b => { const q = b.getBoundingClientRect(), o = t.parentElement.getBoundingClientRect(); return [q.x - o.x, q.y - o.y, q.width, q.height].map(v => Math.round(v * 10) / 10).join(); }).join(' '),
        links: all.every(b => b.localName === 'a' && b.getAttribute('href')) && t.closest('nav') !== null, shownCount: all.filter(b => b.getAttribute('aria-current') === 'page').length,
        muted: s.color === ink('var(--text-muted)'), inkOn: s.color === ink('var(--text)'), clear: s.backgroundColor === 'rgba(0, 0, 0, 0)',
        high: groundUnder(t) === ground('var(--surface-high)'), hover: s.backgroundColor === ground('var(--hover)'), thick: s.textShadow.includes('0.6px'),
        iconAccent: getComputedStyle(i).color === ink('var(--accent)'), iconMuted: getComputedStyle(i).color === ink('var(--text-muted)') }; })()`);
{
    const plain = await tabLook(1);
    ok(plain.links && plain.shownCount === 1 && plain.upright, 'tabs: a column of links, one shown ' + JSON.stringify(plain));
    ok(plain.h === 40 && plain.pad === '12px 12px' && plain.radius === '8px' && plain.size === '14px' && plain.icon === '18x18' && plain.iconAt === 12 && plain.word === 12 && plain.apart === '2,2,2',
        'tabs: 40 high, padding 0 12, 8 corners, the icon 18 then 12 apart the word 14 px, 2 apart ' + JSON.stringify(plain));
    ok(plain.muted && plain.clear && !plain.thick && plain.iconMuted && plain.line === 'none', 'tabs: one not shown in the muted grey on no ground, not underlined ' + JSON.stringify(plain));
    const shown = await tabLook(0);
    ok(shown.high && shown.inkOn && shown.thick && shown.iconAccent && shown.weight === plain.weight,
        'tabs: the one shown on the highest surface, full ink thickened (not bolder), its icon in the accent ' + JSON.stringify(shown));
    const at = await p.centre('#tabs-upright > .hk-tab:nth-child(2)'); await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
    const over = await tabLook(1); await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    ok(over.hover && over.inkOn && !over.thick && !over.iconAccent && over.line === 'none', 'tabs: under the pointer the hover shade and full ink, not underlined ' + JSON.stringify(over));
    await p.click('#tabs-upright > .hk-tab:nth-child(2)'); await eased();
    const moved = await tabLook(1); await p.mouse('mouseMoved', 5, 5, 'none');
    await p.click('#tabs-upright > .hk-tab:nth-child(1)'); await settled(); await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    ok(moved.shownCount === 1 && moved.high && moved.iconAccent && moved.boxes === plain.boxes, 'tabs: another shown, nothing moves ' + JSON.stringify({ before: plain.boxes, after: moved.boxes }));
}

// The marker that slides (H7, chikari's D10; marker.js): under pills joined in one bar, each its own
// width or not, and upright tabs, one block stands on the chosen one, which keeps no ground of its
// own; pills apart have none. The rail's and the top bar's: the configurator suite.
const markerOf = sel => p.js(`(() => { const g = document.querySelector(${JSON.stringify(sel)}), on = g.querySelector(':scope > [aria-checked="true"], :scope > [aria-current="page"]');
    const m = getComputedStyle(g, '::before'), [x, y = '0px'] = m.translate.split(' '), r = v => Math.round(parseFloat(v) * 10) / 10;
    return { marked: g.hasAttribute('data-hk-marked'), at: [r(x), r(y), r(m.width), r(m.height)], on: [on.offsetLeft, on.offsetTop, on.offsetWidth, on.offsetHeight],
        own: getComputedStyle(on).backgroundColor, sliding: g.getAnimations({ subtree: true }).filter(a => a.effect?.pseudoElement === '::before' && a.playState === 'running').map(a => a.transitionProperty).sort().join() }; })()`);
const standsOn = m => m.marked && m.at.every((v, i) => Math.abs(v - m.on[i]) < 1) && m.own === 'rgba(0, 0, 0, 0)';
{
    const at = {};
    for (const sel of ['#s-day', '#controls hk-segmented.hk-own-widths', '#tabs-upright']) at[sel] = await markerOf(sel);
    const apart = await p.js(`(() => { const g = document.getElementById('lib-status'); return { marked: g.hasAttribute('data-hk-marked'), shown: getComputedStyle(g, '::before').content }; })()`);
    ok(Object.values(at).every(standsOn) && !apart.marked && apart.shown === 'none',
        `marker: one block on the chosen pill or tab, the chosen one clear on it; pills apart none (${JSON.stringify({ ...at, apart })})`);
    // Another chosen: the block slides there, slowed to 2 s and read after a frame. Where it stood
    // and where it goes, the word's ink and the icon's accent leaving the old tab on its time (its
    // icon never full ink: the flicker the owner saw), the new one clear at once: the pointer rests
    // on it first, its shade in, as a hand's does (a press landing as the pointer arrives brought no
    // shade to clear, and one clearing slowly went unseen).
    const tabs = '#tabs-upright', third = await p.centre(`${tabs} > .hk-tab:nth-child(3)`);
    await p.mouse('mouseMoved', third.x, third.y, 'none'); await eased();
    const from = await markerOf(tabs), unslow = await slowed(`document.querySelector('${tabs}')`);
    // Read once it has left where it stood: the house curve starts slowly, and two frames into the
    // slowed 2 s it had not moved a whole pixel yet.
    await p.click(`${tabs} > .hk-tab:nth-child(3)`); await p.drawn();
    await until(`parseFloat(getComputedStyle(document.querySelector('${tabs}'), '::before').translate.split(' ')[1] ?? '0') > 1`);
    const mid = await markerOf(tabs);
    const fading = await p.js(`(() => { ${tokenColour} const old = document.querySelector('${tabs} > .hk-tab:nth-child(1)'), i = old.querySelector('.hk-icon');
        const eases = e => e.getAnimations().filter(a => a.playState === 'running').map(a => a.transitionProperty).sort().join();
        return { word: eases(old), icon: eases(i), iconInk: getComputedStyle(i).color === ink('var(--text)') }; })()`);
    await eased(); const to = await markerOf(tabs);
    await unslow();
    ok(mid.sliding === 'height,translate,width' || mid.sliding === 'translate',
        `marker: another chosen, the block slides (${JSON.stringify(mid.sliding)})`);
    ok(mid.at[1] > from.at[1] && mid.at[1] < to.at[1] && standsOn(to) && mid.own === 'rgba(0, 0, 0, 0)',
        `marker: slowed, between where it stood and the one chosen, then on it; the one chosen clear at once (${JSON.stringify({ from: from.at, mid: mid.at, to: to.at, own: mid.own })})`);
    ok(fading.word === 'color,text-shadow' && fading.icon === 'color' && !fading.iconInk,
        `marker: the old tab's word and icon fade on its time, the icon from the accent to grey, never full ink (${JSON.stringify(fading)})`);
    // The pointer's shade on a tab not chosen eases in, never snaps (the owner found the tabs' colour
    // changes abrupt, 11-24), and settles on the hover's shade.
    const tab2 = await p.centre(`${tabs} > .hk-tab:nth-child(2)`);
    await p.mouse('mouseMoved', tab2.x, tab2.y, 'none'); await p.drawn();
    const hoverEases = await p.js(`document.querySelector('${tabs} > .hk-tab:nth-child(2)').getAnimations().filter(a => a.playState === 'running').map(a => a.transitionProperty).sort().join()`);
    await eased();
    const hoverShade = await p.js(`(() => { ${tokenColour} return getComputedStyle(document.querySelector('${tabs} > .hk-tab:nth-child(2)')).backgroundColor === ground('var(--hover)'); })()`);
    await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    ok(hoverEases.split(',').includes('background-color') && hoverShade,
        `marker: the pointer's shade on another tab eases in, then is the hover's (${JSON.stringify({ hoverEases, hoverShade })})`);
    // Its time is the marker's (--motion): 240 at Normal, 120 at Fast, none under Off.
    const timeOf = () => p.js(`getComputedStyle(document.querySelector('${tabs}'), '::before').transitionDuration`);
    const motionWas = await p.js(`JSON.stringify({ scale: document.documentElement.style.getPropertyValue('--motion-scale'), level: document.documentElement.dataset.motion ?? null })`);
    const times = { normal: await timeOf() };
    await p.js(`document.documentElement.style.setProperty('--motion-scale', '0.5')`); times.fast = await timeOf();
    await p.js(`document.documentElement.dataset.motion = 'off'`); times.off = await timeOf();
    await p.js(`(() => { const was = ${motionWas}, r = document.documentElement;
        if (was.scale) r.style.setProperty('--motion-scale', was.scale); else r.style.removeProperty('--motion-scale');
        if (was.level === null) delete r.dataset.motion; else r.dataset.motion = was.level; })()`);
    ok(times.normal === '0.24s, 0.24s, 0.24s' && times.fast === '0.12s, 0.12s, 0.12s' && times.off === '0s',
        `marker: 240 ms at Normal, 120 at Fast, none under Off (${JSON.stringify(times)})`);
    // The group resized, in a box scaled to a half (a dialog growing in): the block follows at once,
    // no slide, placed as it will stand.
    const unslow2 = await slowed(`document.querySelector('${tabs}')`);
    await p.js(`document.getElementById('tabs-card').style.scale = '0.5'; document.querySelector('${tabs}').style.width = '260px'`); await settled();
    const resized = await markerOf(tabs);
    await p.js(`document.getElementById('tabs-card').style.scale = ''; document.querySelector('${tabs}').style.width = '230px'`); await settled();
    await unslow2();
    ok(standsOn(resized) && resized.at[2] === 260 && resized.sliding === '',
        `marker: the group resized, scaled to a half, the block on the chosen one at once, no slide (${JSON.stringify(resized)})`);
    // Pills made apart: the block gone, the chosen one's own ground back; joined again, back on it.
    await p.js(`document.getElementById('s-day').classList.add('hk-apart')`); await settled();
    const madeApart = await p.js(`(() => { const g = document.getElementById('s-day'); return { marked: g.hasAttribute('data-hk-marked'), own: getComputedStyle(g.querySelector('[aria-checked="true"]')).backgroundColor }; })()`);
    await p.js(`document.getElementById('s-day').classList.remove('hk-apart')`); await settled();
    const joined = await markerOf('#s-day');
    ok(!madeApart.marked && madeApart.own !== 'rgba(0, 0, 0, 0)' && standsOn(joined),
        `marker: pills made apart lose it and take their own ground; joined again, it is back (${JSON.stringify({ madeApart, joined })})`);
    await p.click(`${tabs} > .hk-tab:nth-child(1)`); await eased();
}

// A group of settings (H5, item 16; Manhwara's Settings box): padding 18 20, 12 corners; its heading
// 13 px 600, an icon 16 in the accent 8 before it, 16 under it; its rows 16 apart. On a page the low
// surface, the pills' bar one step up on the middle one (the owner's, 2026-11-22); in a panel the
// high surface, the bar keeping the low one.
const groupLook = id => p.js(`(() => { ${tokenColour} const g = document.getElementById(${JSON.stringify(id)}), s = getComputedStyle(g), r = g.getBoundingClientRect(),
        h = g.querySelector(':scope > .hk-setting-group-head'), hs = getComputedStyle(h), hr = h.getBoundingClientRect(), i = h.querySelector('.hk-icon'), ir = i.getBoundingClientRect(),
        rg = document.createRange(); rg.selectNodeContents(h); rg.setStartAfter(i);
    const rows = [...g.querySelectorAll(':scope > .hk-setting-row')].map(e => e.getBoundingClientRect()), bar = getComputedStyle(g.querySelector('.hk-segmented')).backgroundColor;
    const r1 = n => Math.round(n * 10) / 10;
    return { pad: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].join(' '), radius: s.borderTopLeftRadius, size: hs.fontSize, weight: hs.fontWeight,
        icon: ir.width + 'x' + ir.height, word: r1(rg.getBoundingClientRect().left - ir.right), under: r1(rows[0].top - hr.bottom), apart: rows.slice(1).map((q, k) => r1(q.top - rows[k].bottom)).join(),
        lined: [...g.querySelectorAll(':scope > .hk-setting-row')].some(e => getComputedStyle(e).borderTopWidth !== '0px'), iconAccent: getComputedStyle(i).color === ink('var(--accent)'),
        low: s.backgroundColor === ground('var(--surface-low)'), high: s.backgroundColor === ground('var(--surface-high)'),
        barMiddle: bar === ground('var(--surface)'), barLow: bar === ground('var(--surface-low)') }; })()`);
// A field in it (the owner's, 2026-11-22): its ground at rest and with focus, by the surface it is.
const fieldLook = async id => {
    const at = () => p.js(`(() => { ${tokenColour} const c = getComputedStyle(document.querySelector('#${id} hk-field input')).backgroundColor;
        return ['--surface-low', '--surface', '--surface-high'].find(k => c === ground('var(' + k + ')')) ?? c; })()`);
    const rest = await at();
    await p.js(`document.querySelector('#${id} hk-field input').focus()`); await eased();
    const focused = await at();
    await p.js(`document.activeElement.blur()`); await eased();
    return { rest, focused };
};
{
    const f = await fieldLook('group-page'), l = await fieldLook('group-panel');
    ok(f.rest === '--surface' && f.focused === '--surface-high', 'group of settings: a field on a page one step up, on the middle surface, with focus the high one ' + JSON.stringify(f));
    ok(l.rest === '--surface-low' && l.focused === '--surface', 'group of settings: a field in a panel the kit\'s own, the low surface, with focus the middle one ' + JSON.stringify(l));
}
{
    const g = await groupLook('group-page');
    ok(g.pad === '18px 20px 18px 20px' && g.radius === '12px', 'group of settings: padding 18 20, 12 corners ' + JSON.stringify(g));
    ok(g.size === '13px' && g.weight === '600' && g.icon === '16x16' && g.iconAccent && g.word === 8 && g.under === 16,
        'group of settings: its heading 13 px 600, an icon 16 in the accent 8 before it, 16 under it ' + JSON.stringify(g));
    ok(g.apart.split(',').every(a => a === '16') && !g.lined, 'group of settings: its rows 16 apart, no hairline between them ' + JSON.stringify(g));
    ok(g.low && g.barMiddle, 'group of settings: on a page the low surface, the pills\' bar one step up on the middle one ' + JSON.stringify(g));
    const l = await groupLook('group-panel');
    ok(l.high && l.barLow, 'group of settings: in a panel the high surface, the pills\' bar keeping the low one ' + JSON.stringify(l));
}

// A list in a group of settings (H5, item 19; Manhwara's Home shelves): on the group's ground with
// no box of its own; a hairline between its rows, none over the first (no line under the group's
// heading); rows 48, the faint ink under the pointer; what a row holds on the heading's
// line, its switch ending with the setting rows'. A row switched off goes faint and keeps its place
// and its handle: ↑ moves it, the app writing the rows so.
{
    const listLook = () => p.js(`(() => { ${tokenColour} const g = document.getElementById('group-list'), l = g.querySelector(':scope > .hk-list'), r1 = n => Math.round(n * 10) / 10;
        const rows = [...l.querySelectorAll(':scope > .hk-row')], head = g.querySelector('.hk-setting-group-head').getBoundingClientRect();
        const end = g.querySelector(':scope > .hk-setting-row hk-switch').getBoundingClientRect(), off = l.querySelector('[data-key="popular"]');
        const hair = ink('var(--hairline)'), line = e => { const s = getComputedStyle(e); return s.borderTopWidth === '0px' ? 'none' : s.borderTopColor === hair ? 'hairline' : s.borderTopColor; };
        return { keys: rows.map(e => e.dataset.key).join(), lines: rows.map(line).join(), heights: [...new Set(rows.map(e => r1(e.getBoundingClientRect().height)))].join(),
            ground: getComputedStyle(l).backgroundColor === 'rgba(0, 0, 0, 0)' && !l.closest('.hk-scroll'), headRow: !!l.querySelector('.hk-list-head'),
            start: r1(rows[0].querySelector('hk-handle').getBoundingClientRect().left - head.left), end: r1(rows[0].querySelector('hk-switch').getBoundingClientRect().right - end.right),
            hover: rows.map(e => getComputedStyle(e).backgroundColor), faint: ink('color-mix(in srgb, var(--text) 60%, transparent)'), hoverInk: ground('var(--hover)'),
            offInk: getComputedStyle(off).color, onInk: getComputedStyle(rows[0]).color, offHandle: off.querySelector('.hk-order-handle').getAttribute('aria-disabled') }; })()`);
    const at = await p.js(`(() => { const r = document.querySelector('#group-list .hk-row[data-key="new"]'); r.scrollIntoView({ block: 'center' }); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
    await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
    const a = await listLook();
    await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    ok(a.ground && !a.headRow && a.heights === '48', 'group of settings, a list: on the group\'s ground, no box or head row, rows 48 ' + JSON.stringify(a));
    ok(a.lines === 'none,hairline,hairline,hairline', 'group of settings, a list: a hairline between its rows, none over the first ' + JSON.stringify(a.lines));
    ok(a.hover[1] === a.hoverInk && a.hover[0] === 'rgba(0, 0, 0, 0)', 'group of settings, a list: the faint ink under the pointer ' + JSON.stringify(a.hover));
    ok(a.start === 0 && a.end === 0, 'group of settings, a list: a row\'s handle on the heading\'s line, its switch ending with the setting rows\' ' + JSON.stringify(a));
    ok(a.offInk === a.faint && a.onInk !== a.faint && a.offHandle === null, 'group of settings, a list: a row switched off faint, its handle not greyed ' + JSON.stringify(a));
    await p.js(`document.querySelector('#group-list [data-key="popular"] .hk-order-handle').focus()`);
    await p.key('ArrowUp'); await settled();
    const b = await listLook();
    ok(b.keys === 'continue,popular,new,added' && b.lines === 'none,hairline,hairline,hairline' && b.offInk === b.faint && b.offHandle === null && await p.js(`document.activeElement.closest('hk-handle')?.value`) === 'popular',
        'group of settings, a list: ↑ moves a row switched off, still off and faint, its handle kept and focused ' + JSON.stringify(b));
    await p.key('ArrowDown'); await settled();
}

// ↑ and ↓ on each shelf (hk-order-arrows; the owner's, 12-06): two small icon buttons before the
// switch, named for their row; the first row's ↑ and the last's ↓ greyed, saying why, the ends
// following the order. A click moves one place, said aloud and as change from the row's handle,
// focus kept on the arrow pressed in the row moved, or handed to the other where it is now at an
// end; Enter as a click. A handle greyed greys both; a row hidden is no end.
{
    const shelf = (key, step) => `#group-list [data-key="${key}"] .hk-order-step[data-step="${step}"]`;
    const keysNow = () => p.js(`[...document.querySelectorAll('#group-list > .hk-list > .hk-row')].map(r => r.dataset.key).join()`);
    const ends = () => p.js(`JSON.stringify([...document.querySelectorAll('#group-list > .hk-list > .hk-row')].map(r => [...r.querySelectorAll('.hk-order-step')].map(b => b.getAttribute('aria-disabled') === 'true' ? (b.dataset.tip ?? 'greyed') : '').join('|')))`).then(JSON.parse);
    const on = () => p.js(`(() => { const b = document.activeElement; return b.matches('.hk-order-step') ? b.closest('.hk-row').dataset.key + ' ' + b.dataset.step + (b.matches(':focus-visible') ? ' ring' : '') : b.outerHTML.slice(0, 60); })()`);
    const voiced = async () => { await until(`!!document.querySelector('.hk-order-said')?.textContent`); return p.js(`document.querySelector('.hk-order-said').textContent`); };
    const hush = () => p.js(`(() => { const v = document.querySelector('.hk-order-said'); if (v) v.textContent = ''; })()`);
    const look = JSON.parse(await p.js(`JSON.stringify((() => { const r = document.querySelector('#group-list [data-key="new"]'), a = r.querySelector('hk-order-arrows').getBoundingClientRect(), s = r.querySelector('hk-switch').getBoundingClientRect();
        const bs = [...r.querySelectorAll('hk-order-arrows > button')]; return { n: bs.length, small: bs.every(b => b.matches('.hk-icon-button.small') && b.getBoundingClientRect().width === 32 && b.querySelector('svg.hk-icon')),
            labels: bs.map(b => b.getAttribute('aria-label')).join('|'), width: a.width, before: Math.round(s.left - a.right) }; })())`));
    ok(look.n === 2 && look.small && look.labels === 'Move New chapters up|Move New chapters down' && look.width === 64 && look.before >= 0 && look.before <= 12,
        'group of settings, a list: ↑ and ↓ on each row, two small icon buttons named for it, just before its switch ' + JSON.stringify(look));
    ok(JSON.stringify(await ends()) === JSON.stringify(['Already first|', '|', '|', '|Already last']), 'group of settings, a list: the first row\'s ↑ and the last\'s ↓ greyed, saying why ' + JSON.stringify(await ends()));
    await hush();
    await p.click(shelf('continue', 'down')); await settled();
    ok(await keysNow() === 'new,continue,popular,added' && await said() === 'Shelves: new, continue, popular, added', `group of settings, a list: ↓ moves its row one place down, said as change (${await keysNow()}, ${await said()})`);
    ok(await on() === 'continue down', `group of settings, a list: focus kept on the ↓ pressed, in the row moved, no ring after a click (${await on()})`);
    ok(await voiced() === 'Moved between New chapters and Popular this week', `group of settings, a list: an arrow's move said aloud (${await p.js(`document.querySelector('.hk-order-said').textContent`)})`);
    ok(JSON.stringify(await ends()) === JSON.stringify(['Already first|', '|', '|', '|Already last']), 'group of settings, a list: the ends follow the order ' + JSON.stringify(await ends()));
    // Every focus move from the change on: straight to ↓, never first to the ↑ about to be greyed.
    await p.js(`(() => { const log = e => { if (e.target.matches?.('.hk-order-step')) window.hkArrowFocus?.push(e.target.closest('.hk-row').dataset.key + ' ' + e.target.dataset.step); };
        document.addEventListener('change', e => { if (e.target.localName === 'hk-handle') window.hkArrowFocus = []; }, true); document.addEventListener('focusin', log, true); })()`);
    await p.click(shelf('continue', 'up')); await settled();
    const focusPath = await p.js(`(window.hkArrowFocus ?? []).join()`);
    ok(await keysNow() === 'continue,new,popular,added' && await on() === 'continue down' && focusPath === 'continue down',
        `group of settings, a list: ↑ to the top, its ↑ greyed and focus handed to its ↓, straight there (${await keysNow()}, ${await on()}, ${focusPath})`);
    await p.click(shelf('continue', 'up')); await settled();
    ok(await keysNow() === 'continue,new,popular,added' && await said() === 'Shelves: continue, new, popular, added', 'group of settings, a list: a greyed ↑ moves nothing');
    await p.js(`document.querySelector('${shelf('popular', 'down')}').focus()`);
    await p.key('Enter'); await settled();
    ok(await keysNow() === 'continue,new,added,popular' && await on() === 'popular up ring', `group of settings, a list: Enter on ↓ moves it to the end, focus handed to its ↑ with its ring (${await keysNow()}, ${await on()})`);
    await p.key('Enter'); await settled();
    ok(await keysNow() === 'continue,new,popular,added', `group of settings, a list: Enter on ↑ moves it back (${await keysNow()})`);
    await p.js(`(() => { const h = document.querySelector('#group-list [data-key="new"] hk-handle'); h.setAttribute('disabled', ''); h.dataset.tip = 'Sorted by name'; })()`); await settled();
    const held = (await ends())[1];
    // Marked again before the hiding, so the hiding alone must move the ends.
    await p.js(`document.querySelector('#group-list [data-key="new"] hk-handle').removeAttribute('disabled')`); await settled();
    await p.js(`document.querySelector('#group-list [data-key="continue"]').hidden = true`); await settled();
    const hidden = (await ends())[1];
    await p.js(`document.querySelector('#group-list [data-key="continue"]').hidden = false`); await settled();
    ok(held === 'Sorted by name|Sorted by name', `group of settings, a list: a handle greyed greys both its arrows, saying why (${held})`);
    ok(hidden === 'Already first|', `group of settings, a list: with the first row hidden the next is first (${hidden})`);
    ok(JSON.stringify(await ends()) === JSON.stringify(['Already first|', '|', '|', '|Already last']), 'group of settings, a list: shown again, the ends as they were ' + JSON.stringify(await ends()));
}

// An action at a group's heading end (Manhwara's Restore over Home's shelves): the quiet button of a
// heading's line, there only while the shelves differ from how they came, on the heading's line
// 12 after it, its words ending with the rows' ends; it takes no height, so nothing under it moves
// as it comes. A press puts the shelves back, order and switches, goes, and leaves focus on the
// first shelf's handle.
{
    const where = () => p.js(`JSON.stringify((() => { const g = document.getElementById('group-list'), b = document.getElementById('gl-restore'), h = g.querySelector(':scope > .hk-setting-group-head'), r1 = n => Math.round(n * 10) / 10;
        const hr = h.getBoundingClientRect(), br = b.getBoundingClientRect(), end = g.querySelector(':scope > .hk-setting-row hk-switch').getBoundingClientRect(), words = document.createRange();
        words.selectNodeContents(b);
        return { shown: br.height > 0, quiet: b.matches('.hk-button.quiet.hk-on-heading') && br.height === 32, middle: r1((br.top + br.bottom - hr.top - hr.bottom) / 2), after: r1(br.left - hr.right),
            words: r1(words.getBoundingClientRect().right - end.right), head: r1(hr.height), row: r1(g.querySelector('.hk-row').getBoundingClientRect().top - hr.top),
            shelves: [...g.querySelectorAll('.hk-row')].map(r => r.dataset.key + (r.querySelector('hk-switch').checked ? '' : ' off')).join() }; })())`).then(JSON.parse);
    const drawn = await where();
    ok(!drawn.shown, 'group of settings, a heading\'s action: no Restore while the shelves are as they came ' + JSON.stringify(drawn));
    await p.click('#group-list [data-key="new"] hk-switch'); await settled();
    await p.click('#group-list [data-key="continue"] .hk-order-step[data-step="down"]'); await settled();
    const a = await where();
    ok(a.shown && a.quiet && Math.abs(a.middle) <= 0.5 && a.after === 12 && a.words === 0,
        'group of settings, a heading\'s action: the quiet button on the heading\'s line, 12 after it, its words ending with the rows\' ' + JSON.stringify(a));
    ok(a.head === drawn.head && a.row === drawn.row, `group of settings, a heading's action: it takes no height, nothing under it moving as it comes (${JSON.stringify({ drawn, a })})`);
    await p.click('#gl-restore'); await settled();
    const b = await where(), focus = await p.js(`document.activeElement.closest('hk-handle')?.value ?? document.activeElement.outerHTML.slice(0, 60)`);
    ok(!b.shown && b.shelves === drawn.shelves && b.shelves === 'continue,new,popular off,added' && focus === 'continue',
        `group of settings, a heading's action: a press puts the shelves back as they came and goes, focus on the first shelf's handle (${b.shelves}, ${focus})`);
}

// Settings, a pattern (H5, item 16): the side 230, staying as the page scrolls (24 from the top, 84
// under a top bar), the title on a line 40 14 over the tabs; 44 beside it the section, 820 at most,
// centred once the box is wide enough (H9, item 15), the side centred before it;
// its heading on a line 40 level with the title, 14 under it its groups, 12 apart.
{
    const st = await p.js(`(() => { const q = s => document.querySelector(s).getBoundingClientRect(), r1 = n => Math.round(n * 10) / 10;
        window.scrollBy(0, q('#settings-screen').top - 100);   // the screen 100 down, the side where it stands
        const side = document.querySelector('#settings-screen > .hk-settings-side'), ss = getComputedStyle(side), sd = side.getBoundingClientRect(),
            title = q('#settings-title'), tabs = q('#settings-screen .hk-tabs'), sec = q('#settings-section'), head = q('#settings-heading'),
            groups = [...document.querySelectorAll('#settings-section > .hk-setting-group')].map(e => e.getBoundingClientRect());
        const shell = document.createElement('div'); shell.className = 'hk-shell'; shell.innerHTML = '<div><header class="hk-topbar"></header><div class="hk-settings-side"></div></div>';
        document.body.append(shell); const under = getComputedStyle(shell.querySelector('.hk-settings-side')).top; shell.remove();
        return { side: r1(sd.width), sticky: ss.position, top: ss.top, under, title: r1(title.height), tabs: r1(tabs.top - title.bottom), beside: r1(sec.left - sd.right),
            // In a parent that centres its children (a flex column): the box still its parent's width.
            most: (() => { const sc = document.getElementById('settings-screen'), pa = sc.parentElement, at = w => {
                    pa.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 0; width: ' + w + 'px';
                    const b = sc.getBoundingClientRect(), s = side.getBoundingClientRect(), c = q('#settings-section');
                    return [r1(b.width), r1(s.left - b.left), r1(s.width), r1(c.left - b.left), r1(c.width), r1(b.right - c.right)].join(' '); };
                const w = [1600, 1100, 900].map(at); pa.style.cssText = ''; return w.join(); })(),
            head: r1(head.height), level: r1(head.top - title.top), groups: r1(groups[0].top - head.bottom), apart: r1(groups[1].top - groups[0].bottom) }; })()`);
    ok(st.side === 230 && st.sticky === 'sticky' && st.top === '24px' && st.under === '84px',
        'settings: the side 230, staying as the page scrolls, 24 from the top and 84 under a top bar ' + JSON.stringify(st));
    // The box its parent's width; at 1600 the section centred (390 in, 390 after), the side 58 in,
    // 58 before the section's 44; at 1100 and 900 from the start, the section 820 at most, 44 after the side.
    ok(st.title === 40 && st.tabs === 14 && st.beside === 44 && st.most === '1600 58 230 390 820 390,1100 0 230 274 820 6,900 0 230 274 626 0',
        'settings: the title on a line 40, 14 over the tabs; 44 beside the side the section, 820 at most, centred once the box is wide enough ' + JSON.stringify(st));
    ok(st.head === 40 && st.level === 0 && st.groups === 14 && st.apart === 12, 'settings: the heading on a line 40 level with the title, 14 under it the groups, 12 apart ' + JSON.stringify(st));
}

// The theme picker (H5, item 17; Manhwara's Settings › Themes): a card for each preset, 168 at
// least, 12 apart, 117 high, padding 12, radius 12, 10 between its lines, drawn in its own theme's
// colours: its ground, its strong hairline, its name 13 px 700 in its accent; a cover 26 × 36
// radius 4 beside two lines 6 high, the second 60 % and muted; two pills 34 × 14, its accent and
// its raised surface. The one on: 2 px of the app's accent and the tick 16 at the pills' end;
// under the pointer its border muted grey, its ground kept. A radio group: ← → a card, ↓ ↑ a row
// (wrapping within its column), each move choosing. Laid out 4 across, as in Settings' 820.
{
    const th = 'hk-themes';
    await p.js(`document.querySelector('${th}').style.maxWidth = '720px'; document.querySelector('${th}').scrollIntoView({ block: 'center' })`);
    await p.drawn();
    // The pointer out of the way: the scroll may bring a card under where it was left, and its hover fade.
    await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    const look = (sel = th) => p.js(`JSON.stringify((() => { const probe = (el, k, v) => { const s = document.createElement('span'); s.style[k] = v; el.append(s); const c = getComputedStyle(s)[k]; s.remove(); return c; };
        const el = document.querySelector('${sel}'), g = el.getBoundingClientRect(), bs = [...el.querySelectorAll('.hk-themes-card > [role="radio"]')], group = el.querySelector('.hk-themes-cards');
        const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round((b.x - g.x) * 10) / 10, y: Math.round((b.y - g.y) * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10, bottom: b.bottom, right: b.right, top: b.top, left: b.left }; };
        return { role: group.getAttribute('role'), label: group.getAttribute('aria-label'), across: getComputedStyle(el).gridTemplateColumns.split(' ').length,
            root: probe(document.body, 'color', 'var(--accent)'),
            cards: bs.map(b => { const c = getComputedStyle(b), a = r(b), name = b.querySelector('.hk-themes-name'), n = r(name), cs = getComputedStyle(name), cover = b.querySelector('.hk-themes-cover'),
                lines = [...b.querySelectorAll('.hk-themes-lines > span')], pills = [...b.querySelectorAll('.hk-themes-pills > span')], tick = b.querySelector('.hk-themes-pills > .hk-icon'),
                screen = r(b.querySelector('.hk-themes-screen')), row = r(b.querySelector('.hk-themes-pills')), t = r(tick);
                return { value: b.dataset.value, name: name.textContent, role: b.getAttribute('role'), checked: b.getAttribute('aria-checked'), tab: b.tabIndex, ...a,
                    pad: c.paddingTop + ' ' + c.paddingLeft, radius: c.borderTopLeftRadius, edge: c.borderTopWidth,
                    border: c.borderTopColor === probe(b, 'color', 'var(--accent)') ? 'accent' : c.borderTopColor === probe(b, 'color', 'var(--text-muted)') ? 'muted'
                        : c.borderTopColor === probe(b, 'color', 'rgb(var(--hk-theme-ink) / 0.12)') ? 'strong' : c.borderTopColor,
                    ring: c.boxShadow === 'none' ? 'none' : c.boxShadow === probe(b, 'color', 'var(--accent)') + ' 0px 0px 0px 1px' ? 'accent 1' : c.boxShadow,
                    ground: c.backgroundColor === probe(b, 'backgroundColor', 'var(--hk-theme-bg)') ? 'own' : c.backgroundColor, accent: probe(b, 'color', 'var(--hk-theme-accent)'),
                    nameLook: [cs.fontSize, cs.fontWeight, cs.color === probe(b, 'color', 'var(--hk-theme-accent)') ? 'accent' : cs.color].join(),
                    apart: [Math.round(screen.top - n.bottom), Math.round(row.top - screen.bottom), Math.round(n.top - a.top), Math.round(a.bottom - row.bottom)].join(),
                    cover: [cover.offsetWidth, cover.offsetHeight, getComputedStyle(cover).borderRadius, getComputedStyle(cover).backgroundColor === probe(b, 'backgroundColor', 'var(--hk-theme-raised)')].join(),
                    lines: lines.map(l => [l.offsetHeight, getComputedStyle(l).backgroundColor === probe(b, 'backgroundColor', l === lines[0] ? 'var(--hk-theme-text)' : 'var(--hk-theme-muted)')].join()).join(' ')
                        + ' ' + Math.round(lines[1].offsetWidth / lines[0].offsetWidth * 100),
                    pills: pills.map(s => [s.offsetWidth, s.offsetHeight, getComputedStyle(s).backgroundColor === probe(b, 'backgroundColor', s === pills[0] ? 'var(--hk-theme-accent)' : 'var(--hk-theme-raised)')].join()).join(' '),
                    tick: [t.w, t.h, Math.round(a.right - t.right), getComputedStyle(tick).visibility, getComputedStyle(tick).color === probe(b, 'color', 'var(--hk-theme-accent)')].join() }; }) }; })())`).then(JSON.parse);
    const t0 = await look(), C = t0.cards;
    ok(t0.role === 'radiogroup' && t0.label === 'Theme' && C.length === 8 && C.every(c => c.role === 'radio')
        && C.map(c => c.name).join() === 'Midnight Blue,Slate,Deep Purple,Forest,Teal,Lime,Rose,Amber',
        `themes: a card for each preset, in their order, radios in a group named Theme (${JSON.stringify(C.map(c => c.name))})`);
    const floor = await p.js(`(() => { const el = document.querySelector('${th}'), n = w => { el.style.maxWidth = w + 'px'; return getComputedStyle(el).gridTemplateColumns.split(' ').length; };
        const r = [n(527), n(528)]; el.style.maxWidth = '720px'; return r.join(); })()`);
    ok(floor === '2,3' && t0.across === 4 && C.every(c => c.w >= 168 && c.h === 117 && c.pad === '12px 12px' && c.radius === '12px' && c.edge === '1px')
        && Math.abs(C[1].x - C[0].x - C[0].w - 12) <= 0.5 && C[4].y - C[0].y - C[0].h === 12 && C[4].x === C[0].x,
        `themes: cards 168 at least, 12 apart across and down, 117 high, padding 12, radius 12, an edge of 1 (across at 527 and 528: ${floor}; ${JSON.stringify(C.slice(0, 5).map(c => [c.x, c.y, c.w, c.h, c.pad, c.radius]))})`);
    ok(C.every(c => c.ground === 'own' && c.nameLook === '13px,700,accent' && c.apart === '10,10,13,13' && c.cover === '26,36,4px,true'
            && c.lines === '6,true 6,true 60' && c.pills === '34,14,true 34,14,true' && c.tick.startsWith('16,16,13,') && c.tick.endsWith(',true'))
        && new Set(C.map(c => c.accent)).size === 8,
        `themes: each in its own colours, its ground, its name 13 px 700 in its accent; a cover 26 × 36 radius 4 beside two lines 6 high, the second 60 % and muted; two pills 34 × 14, its accent and its raised surface; 10 between them (${JSON.stringify(C.map(c => [c.ground, c.nameLook, c.apart, c.cover, c.lines, c.pills, c.tick]))})`);
    const on = C.findIndex(c => c.checked === 'true');
    ok(on === 0 && C[0].border === 'accent' && C[0].ring === 'accent 1' && C[0].tick.includes('visible') && C[0].tab === 0
        && C.slice(1).every(c => c.checked === 'false' && c.border === 'strong' && c.ring === 'none' && c.tick.includes('hidden') && c.tab === -1),
        `themes: the one on 2 px of the app's accent, its border and a 1 px ring, its tick shown, alone in the tab order; the others its strong hairline (${JSON.stringify(C.map(c => [c.checked, c.border, c.ring, c.tab]))})`);
    const at = await p.centre(`${th} [role="radio"][data-value="forest"]`);
    await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased();
    const hover = (await look()).cards[3];
    await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    ok(hover.border === 'muted' && hover.ground === 'own' && hover.ring === 'none', `themes: under the pointer its border muted grey, its ground its own (${hover.border}, ${hover.ground})`);
    const before = C.map(c => [c.x, c.y, c.w, c.h].join()).join(' ');
    await p.click(`${th} [role="radio"][data-value="forest"]`); await settled(); await eased();
    const t1 = await look();
    ok(t1.cards[3].checked === 'true' && t1.cards[3].border === 'accent' && t1.cards[0].checked === 'false' && t1.root === t1.cards[3].accent && t1.cards[3].ring === 'accent 1',
        `themes: a click chooses, the app painting the page in it, the ring now the new accent (${t1.root}, ${t1.cards[3].accent}, ${t1.cards[3].border}, ${t1.cards[3].ring})`);
    const moves = [];
    await p.js(`document.querySelector('${th} [aria-checked="true"]').focus()`);
    for (const k of ['ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowRight']) {
        await p.key(k); await settled();
        moves.push(await p.js(`[document.querySelector('${th}').themes.chosen, document.activeElement.dataset.value].join('/')`));
    }
    ok(moves.join() === 'teal/teal,midnight/midnight,teal/teal,midnight/midnight,amber/amber,rose/rose,purple/purple,forest/forest',
        `themes: → ← a card, wrapping; ↓ ↑ a row, within its column, round to its other end; each choosing, the focus with it (${moves.join()})`);
    const t2 = await look();
    ok(t2.cards.map(c => [c.x, c.y, c.w, c.h].join()).join(' ') === before && t2.root === t2.cards[3].accent, 'themes: nothing moves as the choice moves; the page in each');
    // A picker of its own (the fixture's writes its eight back on a change): five shipped presets and
    // a light one, 4 across. A choice that is gone leaves the first on, as the app paints it (theme.js's
    // chosenPreset), alone in the tab order. Its cards are their themes', the
    // light one's ground, hairline and lines its own; the one on 2 px of the app's accent, never its
    // own; its ⋮ in its colours. A column of one is its own both ways, saying nothing; ↑ from a column's top to its foot.
    const six = await p.js(`(() => { const el = document.createElement('hk-themes'); el.id = 'themes-six'; el.style.maxWidth = '720px'; document.getElementById('themes').append(el);
        el.addEventListener('change', () => { el.dataset.said = String(Number(el.dataset.said ?? 0) + 1); });
        const presets = [...document.getElementById('themes-list').themes.presets.slice(0, 5), { id: 'paper', name: 'Paper', background: '#f4f1ea', accent: '#3a6ea5' }];
        el.themes = { presets, chosen: 'gone' };
        const radios = [...el.querySelectorAll('[role="radio"]')], tabs = radios.map(b => b.tabIndex + (b.getAttribute('aria-checked') === 'true' ? '*' : '')).join();
        el.themes = { presets, chosen: 'purple' }; return tabs; })()`);
    const S = (await look('#themes-six')).cards, paper = S[5];
    const own = await p.js(`(() => { const b = document.querySelector('#themes-six [data-value="paper"]'), body = getComputedStyle(document.body), c = getComputedStyle(b),
        probe = (k, v) => { const s = document.createElement('span'); s.style[k] = v; document.body.append(s); const r = getComputedStyle(s)[k]; s.remove(); return r; };
        return [c.backgroundColor !== body.backgroundColor, c.borderTopColor !== probe('color', 'var(--hairline-strong)'),
            getComputedStyle(b.querySelector('.hk-themes-lines > span')).backgroundColor !== probe('backgroundColor', 'var(--text)')].join(); })()`);
    ok(six === '0*,-1,-1,-1,-1,-1' && paper.ground === 'own' && paper.border === 'strong' && paper.lines === '6,true 6,true 60' && own === 'true,true,true'
        && S[2].checked === 'true' && S[2].border === 'accent' && S[2].accent !== S[0].accent && S[2].tick.includes('visible'),
        `themes: a choice gone, the first on and alone in the tab order; a light preset on its own ground, hairline and lines; the one on the app's accent, not its own (${six}; ${JSON.stringify([paper.ground, paper.border, paper.lines, own, S[2].border])})`);
    // The ⋮ on the light card over the dark app: 6 in from its top end corner, in the card's colours,
    // never the app's: its muted grey, under the pointer its text on its own ink at 7 %.
    const paperCard = '#themes-six .hk-themes-card:has(> [data-value="paper"])';
    const dot = () => p.js(`JSON.stringify((() => { const card = document.querySelector('${paperCard}'), b = card.querySelector('.hk-themes-more'), s = getComputedStyle(b);
        const probe = (el, k, v) => { const x = document.createElement('span'); x.style[k] = v; el.append(x); const r = getComputedStyle(x)[k]; x.remove(); return r; };
        const c = card.getBoundingClientRect(), r = b.getBoundingClientRect();
        return { colour: s.color === probe(card, 'color', 'var(--hk-theme-muted)') ? 'muted' : s.color === probe(card, 'color', 'var(--hk-theme-text)') ? 'text' : s.color,
            ground: s.backgroundColor === 'rgba(0, 0, 0, 0)' ? 'none' : s.backgroundColor === probe(card, 'backgroundColor', 'rgb(var(--hk-theme-ink) / 0.07)') ? 'ink 7' : s.backgroundColor,
            apart: probe(card, 'color', 'var(--hk-theme-muted)') !== probe(document.body, 'color', 'var(--text-muted)')
                && probe(card, 'backgroundColor', 'rgb(var(--hk-theme-ink) / 0.07)') !== probe(document.body, 'backgroundColor', 'var(--hover)'),
            at: [Math.round(r.top - c.top), Math.round(c.right - r.right)].join() }; })())`).then(JSON.parse);
    const dotAt = await p.centre(`${paperCard} > .hk-themes-more`), dotRest = await dot();
    await p.mouse('mouseMoved', dotAt.x, dotAt.y, 'none'); await eased();
    const dotHover = await dot();
    await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
    ok(dotRest.apart && dotRest.at === '6,6' && dotRest.colour === 'muted' && dotRest.ground === 'none' && dotHover.colour === 'text' && dotHover.ground === 'ink 7',
        `themes: the ⋮ 6 in from the card's top end corner, in the card's colours, not the app's: its muted grey, under the pointer its text on its ink at 7 % (${JSON.stringify([dotRest, dotHover])})`);
    await p.js(`document.querySelector('#themes-six [role="radio"][data-value="purple"]').focus()`);
    const short = [];
    for (const k of ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowUp', 'ArrowDown']) { await p.key(k); await settled(); short.push(await p.js(`document.getElementById('themes-six').themes.chosen + '/' + document.activeElement.dataset.value`)); }
    const saidSix = await p.js(`document.getElementById('themes-six').dataset.said`);
    await p.js(`document.getElementById('themes-six').remove()`);
    ok(short.join() === 'purple/purple,purple/purple,slate/slate,paper/paper,slate/slate' && saidSix === '3',
        `themes: six cards, 4 across: ↓ ↑ in a column of one stay, saying nothing; ↑ from a column's top to its foot, ↓ back (${short.join()}; change said ${saidSix} times)`);
    await p.js(`(() => { const el = document.querySelector('${th}'); el.style.maxWidth = ''; })()`);
    await p.js(`(() => { const el = document.getElementById('themes-list'); el.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: { ...el.themes, chosen: 'midnight' } } })); })()`);
    await settled();
    const t3 = await look();
    // The same list with another choice (the same state whole returns before it is weighed): the cards
    // kept, only the one on moving; then the choice back.
    const kept = await p.js(`(() => { const el = document.querySelector('${th}'), first = el.querySelector('.hk-themes-card'), was = el.themes.chosen, copy = () => el.themes.presets.map(x => ({ ...x }));
        el.themes = { presets: copy(), chosen: el.themes.presets[1].id };
        const on = el.querySelector('[aria-checked="true"]')?.dataset.value, still = first === el.querySelector('.hk-themes-card');
        el.themes = { presets: copy(), chosen: was };
        return [still, on === el.themes.presets[1].id, first === el.querySelector('.hk-themes-card')].join(); })()`);
    ok(t3.cards.length === 8 && t3.cards[0].checked === 'true' && kept === 'true,true,true', `themes: the app writing its presets and choice back: Midnight Blue on, the eight; the same list with another choice keeps its cards, the one on moving (${kept})`);
}

// Fades (H7, B): a tick box's tick grows in from 0.6, the reset arrow comes and goes, a field's
// reason and a cycle button's words fade, each in --motion-quick: their ease read at Normal, Fast
// and Off; then slowed to 2 s and read while they move, and where they end.
{
const durOf = (el, prop) => `(() => { const s = getComputedStyle(${el}), ps = s.transitionProperty.split(', '), ds = s.transitionDuration.split(', '), i = ps.indexOf(${JSON.stringify(prop)}); return i < 0 ? 'none' : ds[i % ds.length]; })()`;
/** What `expr` (in the page) reads at Normal, Fast and Off, joined by spaces. */
const atLevels = async expr => {
    const was = await p.js(`JSON.stringify({ scale: document.documentElement.style.getPropertyValue('--motion-scale'), level: document.documentElement.dataset.motion ?? null })`);
    const out = [await p.js(expr)];
    await p.js(`document.documentElement.style.setProperty('--motion-scale', '0.5')`); out.push(await p.js(expr));
    await p.js(`document.documentElement.dataset.motion = 'off'`); out.push(await p.js(expr));
    await p.js(`(() => { const was = ${was}, r = document.documentElement; if (was.scale) r.style.setProperty('--motion-scale', was.scale); else r.style.removeProperty('--motion-scale');
        if (was.level === null) delete r.dataset.motion; else r.dataset.motion = was.level; })()`);
    return out.join(' ');
};
const between = (v, a, b) => v > Math.min(a, b) && v < Math.max(a, b);
/** Waits until what moves in `el` (slowed to 2 s) is 200 ms along, so a read finds it on its way. */
const along = el => until(`(${el}).getAnimations({ subtree: true }).some(a => a.currentTime > 200)`);
const quick = '0.12s 0.06s 0s';

// The tick box.
const tb = `document.querySelector('.kp-control .hk-check')`;
const markOf = cls => p.js(`(() => { const b = ${tb}, m = b.querySelector('.hk-${cls}'), s = getComputedStyle(m), br = b.getBoundingClientRect(), mr = m.getBoundingClientRect();
    return { opacity: Number(s.opacity), scale: s.scale === 'none' ? 1 : Number(s.scale), running: m.getAnimations().length > 0,
        middle: Math.round(Math.abs((mr.top + mr.bottom - br.top - br.bottom) / 2) * 10) / 10 }; })()`);
await p.js(`${tb}.setAttribute('aria-checked', 'true')`); await eased();
const tickEase = await atLevels(`${durOf(`${tb}.querySelector('.hk-tick')`, 'opacity')} + '/' + ${durOf(`${tb}.querySelector('.hk-tick')`, 'scale')}`);
ok(tickEase === '0.12s/0.12s 0.06s/0.06s 0s/0s', `fades: the tick in 120 ms at Normal, scaled by Animations, none under Off (${tickEase})`);
await p.js(`${tb}.setAttribute('aria-checked', 'false')`); await p.drawn();
const untickedNow = await markOf('tick');
ok(untickedNow.opacity === 0 && !untickedNow.running, `fades: unticked, the tick goes at once (${JSON.stringify(untickedNow)})`);
await eased();
let unslow = await slowed(tb);
await p.js(`${tb}.setAttribute('aria-checked', 'true')`); await p.drawn(); await along(tb);
const growing = await markOf('tick');
await eased();
const grown = await markOf('tick');
ok(growing.running && between(growing.opacity, 0, 1) && between(growing.scale, 0.6, 1) && grown.opacity === 1 && grown.scale === 1 && grown.middle === 0,
    `fades: the tick grows in from 0.6 as the box is ticked, and stands in its middle (${JSON.stringify({ growing, grown })})`);
await p.js(`${tb}.setAttribute('aria-checked', 'mixed')`); await p.drawn(); await along(tb);
const dash = await markOf('some'), tickGone = await markOf('tick');
await eased();
const dashEnd = await markOf('some');
ok(dash.running && between(dash.scale, 0.6, 1) && tickGone.opacity === 0 && dashEnd.opacity === 1 && dashEnd.middle === 0,
    `fades: some of a set, the dash grows in as the tick does, the tick gone at once (${JSON.stringify({ dash, tickGone, dashEnd })})`);
await unslow();
await p.js(`${tb}.setAttribute('aria-checked', 'false')`); await eased();
// A box drawn ticked (a list written again) shows its tick still: only a change of state moves it.
const drawnTicked = await p.js(`(async () => { const b = ${tb}.cloneNode(true); b.setAttribute('aria-checked', 'true'); ${tb}.parentElement.append(b);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const m = b.querySelector('.hk-tick'), s = getComputedStyle(m), out = { opacity: s.opacity, scale: s.scale, running: m.getAnimations().length }; b.remove(); return JSON.stringify(out); })()`);
ok(drawnTicked === '{"opacity":"1","scale":"1","running":0}', `fades: a box drawn ticked shows its tick still (${drawnTicked})`);

// The reset arrow and the cycle button's words, both moved by one press of the cycle button.
const arrow = `document.querySelector('hk-reset[for="s-key"] button')`;
const cycleLook = () => p.js(`JSON.stringify((() => { const a = ${arrow}, as = getComputedStyle(a);
    return { arrow: [Number(as.opacity), as.visibility], words: [...document.querySelectorAll('#s-key hk-fit > span')].map(s => [s.textContent, Number(getComputedStyle(s).opacity), getComputedStyle(s).visibility, s.dataset.was ?? '']) }; })())`).then(JSON.parse);
await p.js(`document.getElementById('s-key').value = 'Toggle'`); await eased();
const arrowEase = await atLevels(durOf(arrow, 'opacity')), wordsEase = await atLevels(durOf(`document.querySelector('#s-key .hk-fit-shown')`, 'opacity'));
ok(arrowEase === quick, `fades: the reset arrow in 120 ms at Normal, scaled by Animations, none under Off (${arrowEase})`);
ok(wordsEase === quick, `fades: a cycle button's words in 120 ms at Normal, scaled by Animations, none under Off (${wordsEase})`);
await p.js(`document.getElementById('s-key').value = 'Hold'`); await eased();
await p.js(`document.querySelectorAll('#s-key hk-fit > span').forEach(s => { s.dataset.was = s.textContent; })`);
unslow = await slowed(`document.getElementById('s-key')`);
const unslowArrow = await slowed(arrow);
await p.click('#s-key button'); await p.drawn(); await along(`document.getElementById('s-key')`);
const coming = await cycleLook();
await eased();
const came = await cycleLook();
await p.click('#s-key button'); await p.drawn(); await along(`document.getElementById('s-key')`);
const going = await cycleLook();
await eased();
const gone = await cycleLook();
await unslow(); await unslowArrow();
ok(between(coming.arrow[0], 0, 1) && coming.arrow[1] === 'visible' && came.arrow.join() === '1,visible',
    `fades: the reset arrow comes in a fade (${JSON.stringify({ coming: coming.arrow, came: came.arrow })})`);
ok(between(going.arrow[0], 0, 1) && going.arrow[1] === 'visible' && gone.arrow.join() === '0,hidden',
    `fades: the reset arrow goes in a fade, and is hidden then (${JSON.stringify({ going: going.arrow, gone: gone.arrow })})`);
// Pressed, it puts the default back and goes, letting the focus go at once: not as its fade ends
// (slowed, so a browser that took it at the end would still hold it here).
await p.js(`document.getElementById('s-key').value = 'Toggle'`); await eased();
const unslowPressed = await slowed(arrow);
await p.click('hk-reset[for="s-key"] button'); await p.drawn();
const letGo = await p.js(`JSON.stringify({ value: document.getElementById('s-key').value, away: ${arrow}.classList.contains('away'), focused: document.activeElement === ${arrow} })`);
await eased(); await unslowPressed();
ok(letGo === '{"value":"Hold","away":true,"focused":false}', `fades: the reset arrow pressed goes, letting the focus go at once (${letGo})`);
const kept = w => w.every(([text, , , was]) => was === text);
ok(kept(coming.words) && coming.words.every(([, o, v]) => between(o, 0, 1) && v === 'visible')
    && JSON.stringify(came.words.map(([t, o, v]) => [t, o, v])) === '[["Hold",0,"hidden"],["Toggle",1,"visible"]]',
    `fades: a cycle button's words cross-fade, both seen while they do, the same words kept (${JSON.stringify({ coming: coming.words, came: came.words })})`);

// A field's reason.
const reason = `document.querySelector('#folder-field .hk-field-error')`;
const nameIt = v => p.js(`(() => { const i = document.querySelector('#folder-field input'); i.value = ${JSON.stringify(v)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
const reasonLook = () => p.js(`(() => { const e = ${reason}; return { text: e.textContent, opacity: Number(getComputedStyle(e).opacity), running: e.getAnimations().length > 0 }; })()`);
await nameIt(''); await eased();
const reasonEase = await atLevels(durOf(reason, 'opacity'));
ok(reasonEase === quick, `fades: a field's reason in 120 ms at Normal, scaled by Animations, none under Off (${reasonEase})`);
await nameIt('My blue'); await eased();
const none = await reasonLook();
unslow = await slowed(`document.getElementById('folder-field')`);
await nameIt(''); await p.drawn(); await along(`document.getElementById('folder-field')`);
const telling = await reasonLook();
await eased();
const told = await reasonLook();
await unslow();
await nameIt('My blue'); await eased();
ok(none.text === '' && none.opacity === 0 && telling.text === 'A preset needs a name' && telling.running && between(telling.opacity, 0, 1) && told.opacity === 1,
    `fades: a field's reason fades in where its room is kept (${JSON.stringify({ none, telling, told })})`);

// A long text unfolds (H7, C): More pressed, its room grows from three lines to the whole text in
// --motion, the "…" gone at the press: its time read at Normal, Fast and Off; then slowed to 2 s and
// read while it moves and where it ends, the mark gone once done. Less folds it back, the "…" back
// once folded. Under Off both at once, no mark left. A text drawn open, or cut once its words come,
// shows still.
const ml = `document.getElementById('more-long')`;
const moreLook = m => `(() => { const m = ${m}, t = m.querySelector(':scope > p'), s = getComputedStyle(t);
    return { height: Math.round(t.getBoundingClientRect().height), lines: Math.round(parseFloat(s.lineHeight) * 3), whole: t.scrollHeight, clamped: s.getPropertyValue('-webkit-line-clamp') !== 'none',
        button: Math.round(m.querySelector(':scope > .hk-button.inline').getBoundingClientRect().top - m.getBoundingClientRect().top), marked: m.hasAttribute('data-hk-unfolding'), running: t.getAnimations().length > 0 }; })()`;
const unfoldLook = async () => JSON.parse(await p.js(`JSON.stringify(${moreLook(ml)})`));
const pressMore = () => p.click(`#more-long > .hk-button.inline`);
// Marked by hand for the read, and the mark taken away after it: no ease runs to end it.
const unfoldTime = await atLevels(`(() => { ${ml}.setAttribute('data-hk-unfolding', ''); return ${durOf(`${ml}.querySelector(':scope > p')`, 'height')}; })()`);
await p.js(`${ml}.removeAttribute('data-hk-unfolding')`); await eased();
ok(unfoldTime === '0.24s 0.12s 0s', `long text: it unfolds in 240 ms at Normal, scaled by Animations, none under Off (${unfoldTime})`);
const cut = await unfoldLook();
unslow = await slowed(ml);
await pressMore(); await p.drawn(); await along(ml);
const unfolding = await unfoldLook();
await eased();
const unfolded = await unfoldLook();
await pressMore(); await p.drawn(); await along(ml);
const folding = await unfoldLook();
await eased();
const folded = await unfoldLook();
await unslow(); await eased();
ok(cut.clamped && cut.height === cut.lines && unfolding.running && unfolding.marked && !unfolding.clamped && between(unfolding.height, cut.lines, cut.whole) && between(unfolding.button, cut.button, unfolded.button)
    && !unfolded.running && !unfolded.marked && !unfolded.clamped && unfolded.height === unfolded.whole,
    `long text: More pressed, its room grows from three lines to the whole text, the "…" gone at the press (${JSON.stringify({ cut, unfolding, unfolded })})`);
ok(folding.running && folding.marked && !folding.clamped && between(folding.height, cut.lines, cut.whole) && !folded.running && !folded.marked && folded.clamped && folded.height === cut.lines && folded.button === cut.button,
    `long text: Less folds it back, the "…" back once folded (${JSON.stringify({ folding, folded })})`);
// Pressed back while it moves: it folds back from where it stood, still marked, the "…" once folded.
unslow = await slowed(ml);
// Pressed from the page: the button moves with the text, under where a pointer's press would land.
await pressMore(); await p.drawn(); await along(ml);
await p.js(`${ml}.querySelector(':scope > .hk-button.inline').click()`); await p.drawn(); await along(ml);
const turned = await unfoldLook();
await eased();
const turnedBack = await unfoldLook();
await unslow(); await eased();
ok(turned.running && turned.marked && !turned.clamped && between(turned.height, cut.lines, cut.whole) && !turnedBack.marked && turnedBack.clamped && turnedBack.height === cut.lines,
    `long text: pressed back while it moves, it folds back from where it stood (${JSON.stringify({ turned, turnedBack })})`);
await p.js(`document.documentElement.dataset.motion = 'off'`);
await pressMore(); await p.drawn();
const offOpen = await unfoldLook();
await pressMore(); await p.drawn();
const offCut = await unfoldLook();
await p.js(`delete document.documentElement.dataset.motion`); await eased();
ok(!offOpen.running && !offOpen.marked && offOpen.height === offOpen.whole && !offCut.running && !offCut.marked && offCut.clamped && offCut.height === cut.lines,
    `long text: under Off, More and Less at once, no mark left (${JSON.stringify({ offOpen, offCut })})`);
// Unfolds alone switched off (H7): the same, the level left at Normal.
await p.js(`document.documentElement.dataset.motionOff = 'unfolds'`);
await pressMore(); await p.drawn();
const kindOpen = await unfoldLook();
await pressMore(); await p.drawn();
const kindCut = await unfoldLook();
await p.js(`document.documentElement.dataset.motionOff = ''`); await eased();
ok(!kindOpen.running && !kindOpen.marked && kindOpen.height === kindOpen.whole && !kindCut.running && !kindCut.marked && kindCut.clamped && kindCut.height === cut.lines,
    `long text: unfolds switched off, More and Less at once, no mark left (${JSON.stringify({ kindOpen, kindCut })})`);
// Drawn open; and drawn short, its words written in later, so it is cut by its measuring.
await p.js(`(() => { const m = document.createElement('div'); m.id = 'more-drawn'; m.innerHTML = '<hk-more open><p></p></hk-more><hk-more><p>Short.</p></hk-more>';
    m.querySelector('p').textContent = ${ml}.querySelector(':scope > p').textContent; ${ml}.after(m); })()`); await p.drawn();
await p.js(`document.querySelector('#more-drawn > hk-more:last-child > p').textContent = ${ml}.querySelector(':scope > p').textContent`); await p.drawn();
const drawnOpen = JSON.parse(await p.js(`JSON.stringify(${moreLook(`document.querySelector('#more-drawn > hk-more')`)})`));
const cutLater = JSON.parse(await p.js(`JSON.stringify({ ...${moreLook(`document.querySelector('#more-drawn > hk-more:last-child')`)}, cut: document.querySelector('#more-drawn > hk-more:last-child').hasAttribute('cut') })`));
await p.js(`document.getElementById('more-drawn').remove()`); await settled();
ok(!drawnOpen.marked && !drawnOpen.running && drawnOpen.height === drawnOpen.whole && cutLater.cut && !cutLater.marked && !cutLater.running && cutLater.clamped && cutLater.height === cutLater.lines,
    `long text: one drawn open, or cut once its words come, shows still (${JSON.stringify({ drawnOpen, cutLater })})`);
// Its own line breaks kept (H9), a blank line one too, each counted to the six that are cut.
await p.js(`(() => { const m = document.createElement('div'); m.id = 'more-broken'; m.innerHTML = '<hk-more><p>One.\\n\\nTwo.\\nThree.</p></hk-more><hk-more><p>One.\\nTwo.\\n\\nThree.\\nFour.\\nFive.</p></hk-more>'; ${ml}.after(m); })()`); await p.drawn();
const broken = JSON.parse(await p.js(`JSON.stringify([...document.querySelectorAll('#more-broken > hk-more')].map(m => { const t = m.querySelector(':scope > p'); return { lines: Math.round(t.scrollHeight / parseFloat(getComputedStyle(t).lineHeight)), shown: Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight)), cut: m.hasAttribute('cut') }; }))`));
await p.js(`document.getElementById('more-broken').remove()`); await settled();
ok(JSON.stringify(broken) === JSON.stringify([{ lines: 4, shown: 4, cut: false }, { lines: 6, shown: 3, cut: true }]),
    `long text: its line breaks kept, a blank line one too, six of them cut at three (${JSON.stringify(broken)})`);
}

// The kinds under Animations (H7): each switched off on its own stills its parts, as Off does, and
// leaves the others' times as they were; all four together still them all. The pointer's shade on a
// pill and the reset arrow's colours are of no kind: they keep their ease. Read from each part's
// computed times, which is what its motion runs on (picks.js and controls.js read them too).
{
await p.js(`(() => { const pr = document.createElement('div'); pr.id = 'kinds-probe'; pr.hidden = true;
    pr.innerHTML = '<div class="hk-menu" popover></div><dialog class="hk-dialog"></dialog><div class="hk-tooltip"></div><div class="hk-message"></div><div class="hk-notice"></div>'
        + '<button class="hk-check" aria-checked="true"><svg class="hk-icon hk-tick"></svg></button><p class="hk-field-error"></p><button class="hk-reset"></button>'
        + '<div class="hk-row-group"><button class="hk-row-toggle"><svg class="hk-icon"></svg></button></div><div class="hk-waiting"></div>';
    document.body.append(pr); })()`);
const kindsRead = `JSON.stringify((() => { const q = s => document.querySelector(s), pr = q('#kinds-probe');
    const d = (el, prop, pseudo) => { const s = getComputedStyle(el, pseudo), ps = s.transitionProperty.split(', '), ds = s.transitionDuration.split(', '), i = ps.indexOf(prop); return i < 0 ? 'none' : ds[i % ds.length]; };
    const a = (el, pseudo) => { const s = getComputedStyle(el, pseudo); return s.animationDuration + ' x' + s.animationIterationCount; };
    const marked = q('.hk-segmented[data-hk-marked]'), word = marked.querySelector(':scope > button:not([aria-checked="true"])'), more = q('#more-long');
    more.setAttribute('data-hk-unfolding', ''); const text = d(more.querySelector(':scope > p'), 'height'); more.removeAttribute('data-hk-unfolding');
    return {
        'slides: the marker': d(marked, 'translate', '::before'), 'slides: a word\\'s colour': d(word, 'color'),
        'slides: an icon\\'s colour': d(q(':is(.hk-segmented[data-hk-marked], .hk-place-switch, .hk-tabs, .hk-rail-places, .hk-rail-foot) > * .hk-icon'), 'color'),
        'fades: a menu': d(pr.querySelector('.hk-menu'), 'opacity'), 'fades: a dialog': d(pr.querySelector('.hk-dialog'), 'opacity'),
        'fades: its dimming': d(pr.querySelector('.hk-dialog'), 'opacity', '::backdrop'), 'fades: the tooltip': d(pr.querySelector('.hk-tooltip'), 'opacity'),
        'fades: the message': d(pr.querySelector('.hk-message'), 'opacity'), 'fades: the selection bar': d(q('hk-selection-bar'), 'opacity'),
        'fades: the notice bar': d(pr.querySelector('.hk-notice'), 'opacity'), 'fades: a tick': d(pr.querySelector('.hk-tick'), 'scale'),
        'fades: a field\\'s reason': d(pr.querySelector('.hk-field-error'), 'opacity'), 'fades: the reset arrow': d(pr.querySelector('.hk-reset'), 'opacity'),
        'fades: a cycle button\\'s words': d(q('.hk-cycle hk-fit > span'), 'opacity'),
        'unfolds: the sub-rows': getComputedStyle(pr.querySelector('.hk-row-group')).transitionDuration, 'unfolds: the chevron': d(pr.querySelector('.hk-row-toggle > .hk-icon'), 'rotate'),
        'unfolds: a long text': text,
        'loading: the placeholder': a(pr.querySelector('.hk-waiting')), 'loading: its light': a(pr.querySelector('.hk-waiting'), '::after'),
        'kept: the pointer\\'s shade on a pill': d(word, 'background'), 'kept: the reset arrow\\'s colours': d(pr.querySelector('.hk-reset'), 'background'),
    }; })())`;
const still = v => v === 'none' || v.split(/[ ,]+/).filter(x => /^[\d.]+m?s$/.test(x)).every(x => parseFloat(x) === 0);
const readOff = async off => { await p.js(`document.documentElement.dataset.motionOff = ${JSON.stringify(off)}`); return JSON.parse(await p.js(kindsRead)); };
const moving = await readOff('');
const notMoving = Object.entries(moving).filter(([, v]) => still(v)).map(([k]) => k);
ok(notMoving.length === 0, `kinds: none switched off, every part moves (${notMoving.length ? 'still: ' + notMoving.join('; ') : Object.keys(moving).length + ' read'})`);
for (const off of ['slides', 'fades', 'unfolds', 'loading', 'slides fades unfolds loading']) {
    const kinds = off.split(' '), r = await readOff(off);
    const wrong = Object.entries(r).filter(([k, v]) => kinds.includes(k.split(':')[0]) ? !still(v) : v !== moving[k]).map(([k, v]) => `${k} ${v} (${moving[k]})`);
    ok(wrong.length === 0, `kinds: ${kinds.length > 1 ? 'all four' : off} switched off, ${kinds.length > 1 ? 'every part of them' : 'its parts'} still, the rest as they were${wrong.length ? ': ' + wrong.join('; ') : ''}`);
}
await p.js(`document.documentElement.dataset.motionOff = ''; document.getElementById('kinds-probe').remove()`);
}

// Alignment over the whole page
const a = await p.js(alignAudit);
ok(a.off.length === 0, `alignment: ${a.compared} pairs, ${a.off.length} off${a.off.length ? '\n' + report(a.off) : ''}`);
ok(p.errors.length === 0, 'no errors in the page ' + (p.errors.length ? JSON.stringify(p.errors) : ''));
ok(!late(), `no wait ran out${late()}`);

await p.close();
server.kill();
console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
