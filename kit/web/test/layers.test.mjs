// The layer stack and the scrollbar on the checks' page (fixture.html), in headless Chrome: Esc,
// Back, a click outside and Cancel close the topmost layer alone; focus returns to what opened it; a press that closes a
// menu or panel goes on to what it was aimed at, but for its own button and under a layer still open; a menu or panel
// opens where there is room; the scrollbar.
// Usage: node kit/web/test/layers.test.mjs. Exit status 1 when any check fails.

import { serveKit } from './server.mjs';
import { launch } from '../../../checks/browser.mjs';
import { alignAudit, report } from '../../../checks/align.mjs';
import { waits } from './waits.mjs';

const { server, port } = await serveKit();
// With the browser's scrollbars, so one taking room is seen.
const p = await launch({ width: 1400, height: 900, scrollbars: true });
// Made before the page loads, so the page counts its Backs (waits.mjs).
const { until, settled, eased, slowed, late } = waits(p);
await p.load(`http://localhost:${port}/web/test/fixture.html`);
await p.drawn();

let failures = 0;
const ok = (c, what) => { if (!c) failures++; console.log((c ? 'ok    ' : 'FAIL  ') + what); };
const q = s => JSON.stringify(s);
const shown = id => p.js(`(() => { const e = document.getElementById(${q(id)}); return e.matches(':popover-open') || e.open === true; })()`);
const focused = () => p.js(`(() => { const a = document.activeElement; return a ? (a.id || a.getAttribute('data-menu') || a.getAttribute('data-dialog') || a.getAttribute('data-value') || a.getAttribute('aria-label') || a.textContent.trim()) : null; })()`);
const said = () => p.js(`document.getElementById('layer-said').textContent`);
const rect = sel => p.js(`(() => { const r = document.querySelector(${q(sel)}).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; })()`);
/** The step of history shown and how many the tab holds, as "1 of 2": no layer adds one, opened or closed. */
const step = () => p.js(`(navigation.currentEntry.index + 1) + ' of ' + navigation.entries().length`);
/** The layers open: menus, panels and dialogs (the tooltip is a popover too, and the message's region in a dialog, and no layers). */
const layersOpen = () => p.js(`document.querySelectorAll(':popover-open:not(#hk-tooltip, .hk-messages), dialog[open]').length`);
/**
 * The mouse's back button, pressed where nothing is: whether the page stayed. Left (Chrome goes
 * Back on it unless the page keeps it), the page is loaded again, so the checks after it still run.
 */
const backButton = async () => {
    const at = await p.js('location.href');
    await p.clickAt(4, 4, 'back'); await settled();
    const stayed = await p.js('location.href') === at;
    if (!stayed) { await p.load(at); await p.drawn(); }
    return stayed;
};
const inWindow = r => p.js(`${r.l} >= 0 && ${r.t} >= 0 && ${r.r} <= document.documentElement.clientWidth && ${r.b} <= innerHeight`);
/** The browser's Back: at rest once its popstate has come and the layers it closed are gone. */
const back = async () => { await p.js('history.back()'); await settled(); };
/** The window at a new size, once the page has it and has placed what stands open again. */
const resize = async (width, height) => {
    await p.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await until(`innerWidth === ${width}`); await settled();
};
/** Scrolls `sel` to the middle of the window, so what it opens has room below it. */
const middle = async sel => { await p.js(`document.querySelector(${q(sel)}).scrollIntoView({ block: 'center' })`); await settled(); };

// --- A menu, one of many --------------------------------------------------------------------------
const sortButton = '[data-menu="m-sort"]';
const width0 = (await rect(sortButton)).w;
ok(await p.js(`document.querySelector('${sortButton} hk-fit').textContent.includes('Recently added')`), 'menu: its button shows the current value');
await middle(sortButton);
const stepAtFirst = await step();
await p.click(sortButton); await eased();
const bRect = await rect(sortButton), mRect = await rect('#m-sort');
ok(await shown('m-sort') && mRect.t >= bRect.b && Math.abs(mRect.l - bRect.l) < 1, 'menu: opens under its button, from its start');
ok(await focused() === 'm-sort' && await p.js(`document.querySelector(${q(sortButton)}).getAttribute('aria-expanded')`) === 'true', 'menu: opened by the pointer, focus on the menu, the button expanded');
ok(await p.js(`!document.querySelector('#m-sort :focus-visible')`), 'menu: opened by the pointer, no item lit');
ok(await step() === stepAtFirst, `menu: opened, it takes no history entry (${await step()}, before it ${stepAtFirst})`);
const current = await p.js(`(() => { const items = [...document.querySelectorAll('#m-sort .hk-menu-item')], on = items.find(b => b.getAttribute('aria-checked') === 'true');
    const s = document.createElement('span'), h = document.createElement('span'); s.style.backgroundColor = 'var(--hairline-strong)'; s.style.color = 'var(--text)'; h.style.backgroundColor = 'var(--hover)'; document.body.append(s, h);
    const v = getComputedStyle(s), hover = getComputedStyle(h).backgroundColor, c = getComputedStyle(on), starts = items.map(b => Math.round(b.firstChild.nodeType === 3 ? (() => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().left; })() : b.firstElementChild.getBoundingClientRect().left));
    const r = { shaded: c.backgroundColor === v.backgroundColor && c.backgroundColor !== hover, ink: c.color === v.color, ticks: document.querySelectorAll('#m-sort svg').length, edges: new Set(starts).size }; s.remove(); h.remove(); return r; })()`);
ok(current.shaded && current.ink && current.ticks === 0 && current.edges === 1, `menu: the current item shaded stronger than the pointer's shade, in the text's colour, no tick; every label at one edge (${JSON.stringify(current)})`);
const currentAt = await p.centre('#m-sort [aria-checked="true"]');
await p.mouse('mouseMoved', currentAt.x, currentAt.y, 'none'); await settled();
const currentHovered = await p.js(`(() => { const on = document.querySelector('#m-sort [aria-checked="true"]'), n = c => c.match(/[\\d.]+/g).map(Number), lum = v => { const l = v.slice(0, 3).map(x => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
    const panel = n(getComputedStyle(document.getElementById('m-sort')).backgroundColor), g = n(getComputedStyle(on).backgroundColor), ground = [0, 1, 2].map(i => g[i] * g[3] + panel[i] * (1 - g[3])), words = n(getComputedStyle(on).color), [h, l] = [lum(words), lum(ground)].sort((a, b) => b - a);
    return +((h + 0.05) / (l + 0.05)).toFixed(2); })()`);
ok(currentHovered >= 8, `menu: the current item's words under the pointer clear the text's floor of 8 (${currentHovered})`);
await p.mouse('mouseMoved', 5, 5); await settled();
await p.key('ArrowDown');
ok(await focused() === 'added', 'menu: the first arrow lights the current value');
await p.key('ArrowDown'); await p.key('Enter'); await settled();
ok(!await shown('m-sort') && (await said()) === 'm-sort said change: "title"', 'menu: a pick closes it and says change');
ok(await focused() === 'm-sort' && (await rect(sortButton)).w === width0, 'menu: focus back on the button, which keeps its width');
ok(await p.js(`document.querySelector('${sortButton} .hk-fit-shown').textContent`) === 'Title', 'menu: the button shows the new value');
// A greyed opener (aria-disabled, kept focusable for its tooltip) opens nothing, pressed or from the
// keyboard: neither its menu nor its dialog (Agora's read-only composer, 12-10: controls.js's greyed
// actions stop the click before layers.js has it).
{
    const grey = on => p.js(`for (const b of document.querySelectorAll('${sortButton}, [data-dialog="d-rename"]')) ${on ? `b.setAttribute('aria-disabled', 'true')` : `b.removeAttribute('aria-disabled')`}`);
    await grey(true);
    await p.click(sortButton); await settled();
    const opened = [await shown('m-sort')];
    for (const b of [sortButton, '[data-dialog="d-rename"]']) {
        await p.js(`document.querySelector(${q(b)}).focus({ preventScroll: true })`); await p.key('Enter'); await settled();
        opened.push(await shown('m-sort') || await shown('d-rename'));
    }
    await grey(false);
    ok(!opened.includes(true), `greyed opener: a press or Enter on it opens nothing, neither its menu nor its dialog (${opened})`);
}

// An opener the app draws after the menu (a view written again) is filled in as it appears.
await p.js(`(() => { const b = document.createElement('button'); b.id = 'late-opener'; b.dataset.menu = 'm-sort'; b.innerHTML = '<hk-fit data-menu-value></hk-fit>'; document.querySelector(${q(sortButton)}).after(b); })()`);
await settled();
const drawnLate = await p.js(`(() => { const b = document.getElementById('late-opener'); return JSON.stringify({ shown: b.querySelector('.hk-fit-shown')?.textContent ?? '', popup: b.getAttribute('aria-haspopup'), controls: b.getAttribute('aria-controls') }); })()`);
await p.js(`document.getElementById('late-opener').remove()`);
ok(drawnLate === '{"shown":"Title","popup":"menu","controls":"m-sort"}', `menu: an opener drawn after it shows the current value and says what it opens (${drawnLate})`);

// A menu opens in a fade and a rise of 4 in 150 ms, and closes in 120, the rise going back (H6,
// chikari's D5; the times the owner's word, 2026-11-25): its eases read open and closed, at Normal,
// Fast and Off.
{
const easeOf =() => p.js(`(() => { const s = getComputedStyle(document.getElementById('m-sort')); return s.transitionProperty + ' / ' + s.transitionDuration; })()`);
const easesAt = async () => {
    const motionWas = await p.js(`JSON.stringify({ scale: document.documentElement.style.getPropertyValue('--motion-scale'), level: document.documentElement.dataset.motion ?? null })`);
    const at = { normal: await easeOf() };
    await p.js(`document.documentElement.style.setProperty('--motion-scale', '0.5')`); at.fast = await easeOf();
    await p.js(`document.documentElement.dataset.motion = 'off'`); at.off = await easeOf();
    await p.js(`(() => { const was = ${motionWas}, r = document.documentElement;
        if (was.scale) r.style.setProperty('--motion-scale', was.scale); else r.style.removeProperty('--motion-scale');
        if (was.level === null) delete r.dataset.motion; else r.dataset.motion = was.level; })()`);
    return at;
};
const easesOf = (props, s) => `${props.join(', ')} / ${props.map(() => s).join(', ')}`;
await p.click(sortButton); await eased();
const openEases = await easesAt();
await p.key('Escape'); await eased();
const closeEases = await easesAt();
const opening = ['opacity', 'transform'], closing = ['opacity', 'transform', 'display', 'overlay'];
ok(openEases.normal === easesOf(opening, '0.15s') && openEases.fast === easesOf(opening, '0.075s') && openEases.off === opening.join(', ') + ' / 0s',
    `menu: it opens in 150 ms, scaled by Animations, none under Off (${JSON.stringify(openEases)})`);
ok(closeEases.normal === easesOf(closing, '0.12s') && closeEases.fast === easesOf(closing, '0.06s') && closeEases.off === closing.join(', ') + ' / 0s',
    `menu: it closes in 120 ms, scaled by Animations, none under Off (${JSON.stringify(closeEases)})`);

// A close slowed to 2 s, read halfway into its fade: still drawn, in the top layer (its overlay
// auto: the browser's word), a press at its middle landing beneath it; where it stood but for the
// rise going back; its parts where they were, in a box of its size (a layout set only while open
// was lost as the close began, the menu's items run together in one row); then gone.
const shapeOf = `(el => { const r = el.getBoundingClientRect(); return { w: el.offsetWidth, h: el.offsetHeight,
    parts: [...el.children].filter(c => !c.matches('.hk-messages')).map(c => { const k = c.getBoundingClientRect(); return [k.left - r.left, k.top - r.top, k.width, k.height].map(Math.round).join(' '); }).join(', ') }; })`;
/** Closes the part `id`, open and at rest, by `close` slowed to 2 s; what it is 1 s into the fade beside what it was open. */
const midFade = async (id, close) => {
    const el = `document.getElementById(${q(id)})`;
    const was = { ...await rect('#' + id), shape: await p.js(`${shapeOf}(${el})`) };
    await p.js(`${el}.style.setProperty('--motion-close', '2s')`);
    await close();
    await until(`${el}.getAnimations().some(a => a.transitionProperty === 'opacity' && a.currentTime > 1000)`);
    const now = await p.js(`(() => { const m = ${el}, r = m.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        const fade = m.getAnimations().find(a => a.transitionProperty === 'opacity');
        return { open: m.matches(':popover-open') || m.open === true, drawn: m.checkVisibility(), fading: fade?.playState === 'running', pressed: m.contains(document.elementFromPoint(x, y)),
            over: getComputedStyle(m).overlay === 'auto', dx: r.left - ${was.l}, dy: r.top - ${was.t}, shape: ${shapeOf}(m) }; })()`);
    await eased();
    const gone = await p.js(`!${el}.checkVisibility()`);
    await p.js(`${el}.style.removeProperty('--motion-close')`);
    return { ...now, gone, was, kept: JSON.stringify(now.shape) === JSON.stringify(was.shape) };
};
await p.click(sortButton); await eased();
const down = await midFade('m-sort', () => p.key('Escape'));
ok(!down.open && down.drawn && down.fading && down.over && !down.pressed && down.gone && down.dx === 0 && down.dy < -0.5 && down.dy >= -4,
    `menu: closing, it fades where it stood, its rise going back, in the top layer, a press going beneath it, then is gone (${JSON.stringify({ ...down, was: undefined, shape: undefined })})`);
ok(down.kept, `menu: closing, its items stay where they were, in a box of its size (${JSON.stringify({ was: down.was.shape, fading: down.shape })})`);
// Opened up, where there is no room under its button: closing, it keeps its height, its foot at the
// button, the rise going back toward it (one shrunk to a row stood far up, where its top item was).
await p.js(`document.querySelector(${q(sortButton)}).scrollIntoView({ block: 'end' })`); await settled();
await p.click(sortButton); await eased();
const upFrom = { side: await p.js(`document.getElementById('m-sort').dataset.side`), foot: Math.round((await rect(sortButton)).t - (await rect('#m-sort')).b) };
const up = await midFade('m-sort', () => p.key('Escape'));
ok(upFrom.side === 'up' && upFrom.foot === 6 && up.drawn && up.kept && up.dx === 0 && up.dy > 0.5 && up.dy <= 4,
    `menu: opened up, closing, it keeps its height and its items, its foot 6 over its button, the rise going back toward it (${JSON.stringify({ upFrom, dy: up.dy, was: up.was.shape, fading: up.shape })})`);
await middle(sortButton);
// A filter panel's grid and a top dialog's column are theirs too, not their open state's.
await p.js(`(() => { const d = document.createElement('div'); d.id = 'fading-panel'; d.className = 'hk-popover hk-filter-panel'; d.popover = 'manual';
    d.style.cssText = 'left: 100px; top: 100px; --hk-filter-width: 120px'; d.innerHTML = '<button class="hk-chip">One</button><button class="hk-chip">Two</button><button class="hk-chip">Three</button>';
    const g = document.createElement('dialog'); g.id = 'fading-top'; g.className = 'hk-dialog hk-top'; g.innerHTML = '<p>One</p><p>Two</p><p>Three</p>';
    document.body.append(d, g); })()`);
// Opened as the layers open them, closed by Esc.
const openLayer = (id, kind) => p.js(`import('../layers.js').then(l => l.open(document.getElementById(${q(id)}), { kind: ${q(kind)} }))`);
await openLayer('fading-panel', 'panel'); await eased();
const panel = await midFade('fading-panel', () => p.key('Escape'));
await openLayer('fading-top', 'dialog'); await eased();
const top = await midFade('fading-top', () => p.key('Escape'));
await p.js(`(() => { document.getElementById('fading-panel').remove(); document.getElementById('fading-top').remove(); })()`);
ok(panel.drawn && panel.kept && panel.was.shape.parts.split(', ').length === 3, `filter panel: closing, its chips stay where they were, two to a line (${JSON.stringify({ was: panel.was.shape, fading: panel.shape })})`);
ok(top.drawn && top.kept, `dialog at the top: closing, its parts stay where they were, a column (${JSON.stringify({ was: top.was.shape, fading: top.shape })})`);
}

await p.click(sortButton); await settled();
await p.key('Escape'); await settled();
ok(!await shown('m-sort') && (await said()).includes('leave: "escape"') && await focused() === 'm-sort', 'menu: Esc closes it, says leave, focus back on the button');
const ring = sel => p.js(`getComputedStyle(document.querySelector(${q(sel)})).outlineStyle`);
ok(await ring(sortButton) === 'none', 'menu: opened by the pointer, the button gets focus back without the ring');
await p.key('Tab'); await p.key('Tab', 8); await settled();
ok(await focused() === 'm-sort' && await ring(sortButton) !== 'none', 'menu: a key on it brings the ring back');
await p.key('Enter'); await settled();
ok(await shown('m-sort') && await focused() === 'title' && await ring('#m-sort [data-value="title"]') === 'none' && await p.js(`document.querySelector('#m-sort [data-value="title"]').matches(':focus-visible')`), 'menu: opened by a key, the current value has the focus');
await p.key('Escape'); await settled();
ok(await focused() === 'm-sort' && await ring(sortButton) === 'none', 'menu: closed after a key, the button gets focus back without the ring too');

// Focus put back quietly has no tooltip either, and stays quiet after an Esc with nothing left to
// close, and as the window is left for another tab or app and come back to (the page's focus kept on
// it: the browser's blur and focus alone). A key moving it away and back brings the ring and the tip.
{
const more = '[data-menu="m-row"]';
const now = () => p.js(`(() => { const a = document.activeElement, t = document.querySelector('.hk-tooltip.shown');
    return [a.getAttribute('data-menu'), getComputedStyle(a).outlineStyle, t ? t.textContent : 'no tip'].join(); })()`);
await middle(more);
await p.click(more); await settled(); await p.mouse('mouseMoved', 2, 2, 'none');
await p.key('Escape'); await settled();
const putBack = await now();
await p.key('Escape'); await settled();
const escAgain = await now();
await p.js(`(() => { const a = document.activeElement; for (const [t, b] of [['blur', false], ['focusout', true], ['focus', false], ['focusin', true]]) a.dispatchEvent(new FocusEvent(t, { bubbles: b })); })()`); await settled();
const windowBack = await now();
await p.key('Tab'); await p.key('Tab', 8); await settled();
const keyedBack = await now();
ok(putBack === 'm-row,none,no tip' && escAgain === putBack && windowBack === putBack && keyedBack === 'm-row,solid,More actions',
    `icon button: focus put back with no ring and no tooltip, kept so after Esc again and the window left and come back; a key away and back brings both (${JSON.stringify({ putBack, escAgain, windowBack, keyedBack })})`);
// An icon button that opens a menu is drawn as any icon button, its one icon no opens-here sign:
// small, 18 (16 before, Manhwara's bin, H8), and under the pointer in the button's full ink.
await middle(more);
const moreAt = await rect(more);
await p.mouse('mouseMoved', moreAt.l + moreAt.w / 2, moreAt.t + moreAt.h / 2, 'none'); await eased();
const opener = JSON.parse(await p.js(`(() => { const b = document.querySelector(${q(more)}), i = b.querySelector('.hk-icon'), S = getComputedStyle, ink = document.createElement('i');
    ink.style.color = 'var(--text)'; b.after(ink); const text = S(ink).color; ink.remove();
    return JSON.stringify({ size: Math.round(i.getBoundingClientRect().width), inked: b.matches(':hover') && S(i).color === text }); })()`));
await p.mouse('mouseMoved', 2, 2, 'none');
ok(opener.size === 18 && opener.inked,`icon button opening a menu: its icon 18 as a small one's, in the button's ink under the pointer, no opens-here sign (${JSON.stringify(opener)})`);
}

// A press outside closes it and goes on to what it was aimed at: the row's ⋮ beside it opens its own
// menu (H5, item 13b). Pressed where it stands, in the window, the menu still open: a target scrolled
// to would move the menu's button, and the menu would go before the press (as 'away').
await middle(sortButton);
await p.click(sortButton); await settled();
const beneath = await p.centre('[data-menu="m-row"]');
const openAtPress = await shown('m-sort');
await p.clickAt(beneath.x, beneath.y); await settled();
ok(openAtPress && !await shown('m-sort') && (await said()).includes('leave: "outside"'), 'menu: a click outside closes it');
ok(await shown('m-row') && await layersOpen() === 1, 'menu: the click that closed it went on: the ⋮ beneath opened its own menu, the one layer');
await p.key('Escape'); await settled();
// A field beside it takes the caret from the same click; plain words take nothing, and focus is back
// on the button, without its ring.
await p.js(`(() => { const i = document.createElement('input'); i.id = 'beside-sort'; i.setAttribute('aria-label', 'Beside'); document.querySelector(${q(sortButton)}).after(i); })()`);
await p.click(sortButton); await settled();
const field = await p.centre('#beside-sort');
await p.clickAt(field.x, field.y); await settled();
ok(!await shown('m-sort') && await focused() === 'beside-sort', 'menu: a click outside on a field closes it and puts the caret in the field');
await p.js(`document.getElementById('beside-sort').remove()`);
await p.click(sortButton); await settled();
const words = await p.centre('#layers > p');
await p.clickAt(words.x, words.y); await settled();
ok(!await shown('m-sort') && await focused() === 'm-sort' && await ring(sortButton) === 'none', 'menu: a click outside on plain words closes it, focus back on the button without the ring');
await p.click(sortButton); await settled();
await p.click(sortButton); await settled();
ok(!await shown('m-sort'), 'menu: its own button closes it again');

// It goes when its button moves, not on a scroll event that moved nothing.
await p.click(sortButton); await settled();
await p.js(`document.dispatchEvent(new Event('scroll'))`); await settled();
ok(await shown('m-sort'), 'menu: a scroll event that moved nothing leaves it open');
await p.js(`scrollBy(0, 60)`); await settled();
ok(!await shown('m-sort') && (await said()).includes('leave: "away"'), 'menu: the page scrolled under it, it goes');
await middle(sortButton);

// The mouse's back button closes it, and only it, the page where it is; so does Alt+← (12-06: no
// layer takes a history entry, so the toolbar's Back leaves the screen).
await p.click(sortButton); await settled();
const url = await p.js('location.href'), steps = await p.js('history.length');
const stayed = await backButton();
ok(stayed && !await shown('m-sort') && (await said()).includes('leave: "back"') && await p.js('history.length') === steps,
    'menu: the mouse\'s back button closes it, says leave, and leaves the page where it is');
await p.click(sortButton); await settled();
await p.key('ArrowLeft', 1); await settled();
ok(!await shown('m-sort') && (await said()).includes('leave: "back"') && await p.js('location.href') === url && await focused() === 'm-sort',
    'menu: Alt+← closes it too, focus back on the button');

// --- Actions on a row -----------------------------------------------------------------------------
await middle('.kp-layer-row');
const rowAt = await p.centre('.kp-layer-row .kp-row-text');
const unslow = await slowed(`document.getElementById('m-row')`); // the read that needs eased() (waits.mjs)
await p.clickAt(rowAt.x, rowAt.y, 'right'); await eased();
// At the pointer within a pixel (layers.js rounds the place), and exactly where it placed it: the menu
// comes in 4 px on an ease that does most of it at once, so one read before it is over is off by
// less than a pixel, which the pointer's pixel alone lets through.
const ctx = await rect('#m-row'), placed = await p.js(`(() => { const s = document.getElementById('m-row').style; return { l: parseFloat(s.left), t: parseFloat(s.top) }; })()`);
await unslow();
ok(await shown('m-row') && Math.abs(ctx.l - rowAt.x) < 1 && Math.abs(ctx.t - rowAt.y) < 1 && ctx.l === placed.l && ctx.t === placed.t, 'row: a right-click opens its menu at the pointer');
await p.key('Escape'); await settled();
ok(!await shown('m-row') && await p.js(`document.activeElement.classList.contains('kp-layer-row')`), 'row: Esc gives focus back to the row');

await p.click('[data-menu="m-row"]'); await eased();
const dots = await rect('[data-menu="m-row"]'), rowMenu = await rect('#m-row');
ok(await shown('m-row') && rowMenu.t >= dots.b, 'row: its ⋮ opens the same menu under it');
await p.click('#m-row [aria-disabled="true"]'); await settled();
ok(await shown('m-row'), 'row: a greyed item does nothing, and the menu stays');
await p.click('#m-row [data-act="Edit"]'); await settled();
ok(!await shown('m-row') && (await said()) === 'Edit: Solo Leveling' && await focused() === 'm-row', 'row: an item acts, the menu closes, focus back on ⋮');

// One menu serving many things (a theme card's ⋮, H8): the app names it for the one and writes what
// that one can do before it opens.
await p.js(`(() => { const m = document.getElementById('m-row'), b = document.createElement('button'); m.setAttribute('label', 'Omniscient Reader'); b.id = 'm-row-late'; b.textContent = 'Pin'; m.append(b); })()`);
const renamed = await p.js(`document.getElementById('m-row').getAttribute('aria-label')`);
ok(renamed === 'Omniscient Reader', `row: its menu named anew, it is read by the new name (${renamed})`);
await p.click('[data-menu="m-row"]'); await settled();
const lateItem = await p.js(`(() => { const b = document.getElementById('m-row-late'); return { role: b.getAttribute('role'), item: b.classList.contains('hk-menu-item'), tab: b.tabIndex }; })()`);
ok(lateItem.role === 'menuitem' && lateItem.item && lateItem.tab === -1, `row: an item written after the menu was drawn is one of its items once it opens (${JSON.stringify(lateItem)})`);
await p.key('Escape'); await settled();
await p.js(`(() => { document.getElementById('m-row-late').remove(); document.getElementById('m-row').setAttribute('label', 'Solo Leveling'); })()`);

// An item that opens a dialog: the dialog stands alone, and returns focus to ⋮.
await p.click('[data-menu="m-row"]'); await settled();
await p.click('#m-row .danger'); await settled();
ok(await shown('d-delete') && !await shown('m-row'), 'row: Delete closes the menu and asks in a dialog');
ok(await step() === stepAtFirst, `dialog: opened, it takes no history entry (${await step()}, before it ${stepAtFirst})`);
ok(await focused() === 'Cancel', 'dialog: focus on its autofocus, Cancel');
await p.key('Escape'); await settled();
ok(!await shown('d-delete') && await focused() === 'm-row', 'dialog: Esc closes it, focus back on ⋮');
// A dialog that took an entry left it behind as it closed: Forward lit, onto a step showing nothing (12-06, back-probe A).
ok(await step() === stepAtFirst && !await p.js('navigation.canGoForward'), `dialog: closed, it leaves no step behind, Forward unlit (${await step()}, before it ${stepAtFirst})`);
await p.click('[data-menu="m-row"]'); await settled(); await p.click('#m-row .danger'); await settled();
await p.click('#delete-do'); await settled();
ok(!await shown('d-delete') && (await said()) === 'Deleted 5 chapters of Solo Leveling', 'dialog: its own button acts and closes it');

// --- A layer over a layer -------------------------------------------------------------------------
await p.click('[data-dialog="d-rename"]'); await settled();
ok(await shown('d-rename') && await p.js(`document.activeElement.closest('#rename-field') !== null`), 'dialog: opens with focus in its field');
const caretAtEnd = () => p.js(`(() => { const i = document.activeElement; return i instanceof HTMLInputElement && i.value.length > 0 && i.selectionStart === i.value.length && i.selectionEnd === i.value.length; })()`);
ok(await caretAtEnd(), 'dialog: its field opens with the caret after its text, nothing selected');
// Fields one under another (Manhwara's Asura login): the reason's room alone between them, 6 + its
// line, 23 from one box to the next caption, not 39 with the body's gap; what follows keeps the gap.
const fieldsStacked = await p.js(`(() => {
    const first = document.getElementById('rename-field'), more = document.createElement('hk-field');
    more.innerHTML = '<label>Short name</label><div class="hk-field-row"><input value="Solo"></div>';
    first.after(more);
    const box = first.querySelector('input').getBoundingClientRect(), why = first.querySelector('.hk-field-error').getBoundingClientRect();
    const next = more.querySelector('label').getBoundingClientRect(), row = more.nextElementSibling.getBoundingClientRect(), end = more.getBoundingClientRect();
    more.remove();
    return { boxToCaption: next.top - box.bottom, past: next.top - why.bottom, after: row.top - end.bottom };
})()`);
ok(Math.abs(fieldsStacked.past) < 0.5 && fieldsStacked.boxToCaption > 20 && fieldsStacked.boxToCaption < 26, `dialog: a field under a field, the reason's room alone between them (${q(fieldsStacked)})`);
ok(Math.abs(fieldsStacked.after - 16) < 0.5, `dialog: what follows a field keeps the dialog's gap (${q(fieldsStacked)})`);
await p.click('[data-menu="m-folder"]'); await settled();
ok(await shown('m-folder') && await shown('d-rename'), 'stack: a menu opens over the dialog');
await p.key('Escape'); await settled();
ok(!await shown('m-folder') && await shown('d-rename') && await focused() === 'm-folder', 'stack: Esc closes the menu alone, focus back on its button in the dialog');
await p.click('[data-menu="m-folder"]'); await settled();
await p.click('#d-rename-title'); await settled();
ok(!await shown('m-folder') && await shown('d-rename'), 'stack: a click outside the menu, in the dialog, closes the menu alone');
await p.click('[data-menu="m-folder"]'); await settled();
await p.click('#rename-field input'); await settled();
ok(!await shown('m-folder') && await shown('d-rename') && await p.js(`document.activeElement === document.querySelector('#rename-field input')`), 'stack: a click outside the menu on the dialog\'s field closes the menu and puts the caret in the field');
await p.click('[data-menu="m-folder"]'); await settled();
const stayedInDialog = await backButton();
ok(stayedInDialog && !await shown('m-folder') && await shown('d-rename'), 'stack: the mouse\'s back button closes the menu alone');
// A dialog on top closes by the same two ways as a menu, the page where it is (12-06: it takes no history entry either).
const stayedOnScreen = await backButton();
ok(stayedOnScreen && !await shown('d-rename') && await focused() === 'd-rename' && (await said()).includes('leave: "back"') && await step() === stepAtFirst,
    `dialog: the mouse's back button closes it, the page where it is, focus back on what opened it (${JSON.stringify({ stayedOnScreen, focus: await focused(), said: await said(), step: await step() })})`);
await p.click('[data-dialog="d-rename"]'); await settled();
await p.key('ArrowLeft', 1); await settled();
ok(!await shown('d-rename') && await focused() === 'd-rename' && await p.js('location.href') === url && await step() === stepAtFirst, 'dialog: Alt+← closes it too, focus back on what opened it');
// On a Mac (the platform told so, the keys sent as events: a real Alt+← here would go Back) Option+←
// moves the caret a word in the field and is left to it; ⌘← there too; ⌘[ closes the dialog.
await p.click('[data-dialog="d-rename"]'); await settled();
await p.js(`Object.defineProperty(navigator, 'userAgentData', { value: { platform: 'macOS' }, configurable: true })`);
const macKey = async (key, code, mods) => p.js(`(() => { const e = new KeyboardEvent('keydown', { key: '${key}', code: '${code}', ${mods}: true, bubbles: true, cancelable: true }); document.activeElement.dispatchEvent(e); return e.defaultPrevented; })()`);
const macField = await p.js(`document.activeElement.closest('hk-field')?.id`);
const optionLeft = await macKey('ArrowLeft', 'ArrowLeft', 'altKey'), cmdLeft = await macKey('ArrowLeft', 'ArrowLeft', 'metaKey'); await settled();
const macStayed = await shown('d-rename');
const cmdBracket = await macKey('[', 'BracketLeft', 'metaKey'); await settled();
await p.js(`delete navigator.userAgentData`);
ok(macField === 'rename-field' && !optionLeft && !cmdLeft && macStayed && cmdBracket && !await shown('d-rename') && await focused() === 'd-rename',
    `dialog on a Mac: Option+← and ⌘← left to its field, ⌘[ closes it (${JSON.stringify({ macField, optionLeft, cmdLeft, macStayed, cmdBracket })})`);

// An address written while a dialog is open (a filter, a tab: places.js replaceWith) stays as it closes: the
// dialog's own entry, taken back, took it along (12-06, back-probe C).
const hashAtFirst = await p.js('location.hash');
await p.click('[data-dialog="d-rename"]'); await settled();
await p.js(`history.replaceState(history.state, '', '#written')`);
await p.key('Escape'); await settled();
const written = await p.js('location.hash');
await p.js(`history.replaceState(history.state, '', location.pathname + location.search + ${q(hashAtFirst)})`);
ok(written === '#written', `dialog: an address written while it is open stays as it closes ("${written}")`);

// Back or Forward to another step closes every layer open, a menu alone or a menu over a dialog, and puts
// focus on nothing of the screen left (12-06, back-probe D and E: a dialog closed and the screen stayed, a
// menu stayed open over the screen arrived at).
await p.js(`history.pushState(history.state, '', '#further')`);
await p.click('[data-dialog="d-rename"]'); await settled();
await p.click('[data-menu="m-folder"]'); await settled();
const bothOpen = await shown('d-rename') && await shown('m-folder');
await back();
const wentBack = { hash: await p.js('location.hash'), dialog: await shown('d-rename'), menu: await shown('m-folder'), layers: await layersOpen(), focus: await focused(), said: await said() };
ok(bothOpen && wentBack.hash === hashAtFirst && !wentBack.dialog && !wentBack.menu && wentBack.layers === 0,
    `stack: Back to the step before closes every layer, a menu over a dialog (${JSON.stringify({ bothOpen, ...wentBack })})`);
ok(wentBack.focus !== 'd-rename' && wentBack.said.includes('leave: "away"'), `stack: a screen left by Back gets no focus put back, its layers say they were left (${JSON.stringify(wentBack)})`);
await middle(sortButton);
await p.click(sortButton); await settled();
const menuOpen = await shown('m-sort');
await p.js('history.forward()'); await settled();
const wentOn = { hash: await p.js('location.hash'), menu: await shown('m-sort'), focus: await focused() };
ok(menuOpen && wentOn.hash === '#further' && !wentOn.menu && wentOn.focus !== 'm-sort', `stack: Forward to the next step closes a menu open (${JSON.stringify({ menuOpen, ...wentOn })})`);
await back();

await p.click('[data-dialog="d-rename"]'); await settled();
const caught = await p.js(`document.querySelector('#s-caught button').getAttribute('aria-checked')`);
await p.clickAt(12, 450); await settled();
ok(!await shown('d-rename') && (await said()).includes('leave: "outside"'), 'dialog: a click on the dimmed screen closes it and says leave');
await p.click('[data-dialog="d-rename"]'); await settled();
const sw = await p.centre('#s-caught button');
ok(await p.js(`document.querySelector('#s-caught button').matches(':modal *') === false && document.getElementById('d-rename').matches(':modal')`), 'dialog: opened modal, the screen beneath out of reach');
await p.clickAt(sw.x, sw.y); await settled();
ok(await p.js(`document.querySelector('#s-caught button').getAttribute('aria-checked')`) === caught, 'dialog: a click on the screen beneath presses nothing there');
await p.click('[data-dialog="d-rename"]'); await settled();
await p.key('Tab'); await p.key('Tab'); await p.key('Tab'); await p.key('Tab'); await p.key('Tab');
ok(await p.js(`document.getElementById('d-rename').contains(document.activeElement)`), 'dialog: Tab stays inside it');
await p.click('#rename-field input'); await p.js(`document.querySelector('#rename-field input').select()`);
for (const k of 'Ore') await p.key(k);
await p.key('Enter'); await settled();
ok(!await shown('d-rename') && (await said()) === 'Renamed to Ore', 'dialog: Enter in its field confirms and closes it');
await p.click('[data-dialog="d-rename"]'); await settled();
ok(await caretAtEnd(), 'dialog: opened again, the caret after the whole new text');
await p.key('Escape'); await settled();
ok(!await shown('d-rename'), 'dialog: Esc in its field leaves the dialog');

// A dialog asking for one number (Sonora's Go to page, H8) opens with it selected, so typing
// replaces it, where a name's caret goes after it (above). Added for the check and taken away,
// so nothing after it moves.
await p.js(`(() => { const box = document.createElement('div'); box.id = 'goto-box'; box.style.cssText = 'position: fixed; top: 16px; left: 16px; z-index: 5';
    box.innerHTML = '<button id="goto-opener" data-dialog="d-goto">Go to page</button><dialog class="hk-dialog" id="d-goto" aria-label="Go to page"><div class="hk-dialog-body">'
        + '<hk-number id="goto-page" min="1" max="91" value="12" label="Page"></hk-number><div class="hk-dialog-actions"><button class="hk-button" data-close>Cancel</button></div></div></dialog>';
    document.body.append(box); })()`);
await p.click('#goto-opener'); await settled();
const gotoSelected = await p.js(`(() => { const i = document.activeElement; return i?.closest('#goto-page') !== null && i.value === '12' && i.selectionStart === 0 && i.selectionEnd === 2; })()`);
ok(await shown('d-goto') && gotoSelected, 'dialog: a number field it opens on has its value selected');
for (const k of '40') await p.key(k);
ok(await p.js(`document.querySelector('#goto-page input').value`) === '40', 'dialog: typing in its number field replaces the value');
await p.key('Escape'); await settled();
ok(!await shown('d-goto'), 'dialog: Esc in its number field leaves the dialog');
await p.js(`document.getElementById('goto-box').remove()`);

// Closing, a dialog fades as a menu does (H7, B): its ease and its dimming's read while it is
// closed, at Normal, Fast and Off; then a close slowed to 2 s, read while it fades: where it stood,
// still in the top layer, its dimming fading with it, a press at its middle landing beneath it, and
// then gone.
{
const dialogEase = () => p.js(`(() => { const d = document.getElementById('d-rename'), s = getComputedStyle(d), b = getComputedStyle(d, '::backdrop');
    return s.transitionProperty + ' / ' + s.transitionDuration + ' | ' + b.transitionProperty + ' / ' + b.transitionDuration; })()`);
const motionWas = await p.js(`JSON.stringify({ scale: document.documentElement.style.getPropertyValue('--motion-scale'), level: document.documentElement.dataset.motion ?? null })`);
const eases = { normal: await dialogEase() };
await p.js(`document.documentElement.style.setProperty('--motion-scale', '0.5')`); eases.fast = await dialogEase();
await p.js(`document.documentElement.dataset.motion = 'off'`); eases.off = await dialogEase();
await p.js(`(() => { const was = ${motionWas}, r = document.documentElement;
    if (was.scale) r.style.setProperty('--motion-scale', was.scale); else r.style.removeProperty('--motion-scale');
    if (was.level === null) delete r.dataset.motion; else r.dataset.motion = was.level; })()`);
const fadeOf = s => `opacity, display, overlay / ${s}, ${s}, ${s} | opacity / ${s}`;
ok(eases.normal === fadeOf('0.12s') && eases.fast === fadeOf('0.06s') && eases.off === 'opacity, display, overlay / 0s | opacity / 0s',
    `dialog: it closes in a fade of 120 ms, its dimming with it, scaled by Animations, none under Off (${JSON.stringify(eases)})`);
await p.click('[data-dialog="d-rename"]'); await eased();
const openAt = await rect('#d-rename');
await p.js(`document.getElementById('d-rename').style.setProperty('--motion-close', '2s')`);
await p.key('Escape');
await until(`document.getElementById('d-rename').getAnimations().some(a => a.currentTime > 200)`);
const fading = await p.js(`(() => { const d = document.getElementById('d-rename'), r = d.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const fade = d.getAnimations().find(a => a.transitionProperty === 'opacity'), dim = Number(getComputedStyle(d, '::backdrop').opacity);
    return { open: d.open, drawn: d.checkVisibility(), fading: fade?.playState === 'running', dim: dim > 0 && dim < 1, pressed: d.contains(document.elementFromPoint(x, y)), over: getComputedStyle(d).overlay === 'auto', moved: Math.round(Math.abs(r.left - ${openAt.l}) + Math.abs(r.top - ${openAt.t})) }; })()`);
await eased();
const fadedOut = await p.js(`!document.getElementById('d-rename').checkVisibility()`);
await p.js(`document.getElementById('d-rename').style.removeProperty('--motion-close')`);
ok(!fading.open && fading.drawn && fading.fading && fading.dim && fading.moved === 0 && fading.over && !fading.pressed && fadedOut,
    `dialog: closing, it fades where it stood with its dimming, in the top layer, a press going beneath it, then is gone (${JSON.stringify({ ...fading, fadedOut })})`);
}

// Closing, what had focus or the pointer in a layer keeps its look while it fades (Agora's dialog
// field, 12-10): the browser takes both away as the layer closes, and the field's border and
// ground, a button's ring, an item's shade went at the fade's first frame. A close slowed to 2 s,
// each look in the layer read 1 s into it beside what it was open.
{
const LOOK = ['backgroundColor', 'borderTopColor', 'color', 'boxShadow', 'outlineStyle', 'outlineWidth', 'outlineColor', 'outlineOffset'];
/** Closes the layer id, open and at rest, by close; the looks that changed in it, and whether the one at sel stood out while open. */
const looksLost = async (id, sel, plain, close) => {
    const el = `document.getElementById(${q(id)})`;
    await p.js(`(() => { const m = ${el}; m.style.setProperty('--motion-close', '2s');
        window.looksIn = () => [...m.querySelectorAll('*')].map(e => { const c = getComputedStyle(e); return ${JSON.stringify(LOOK)}.map(k => c[k]); });
        window.looksWere = looksIn(); })()`);
    const lit = await p.js(`(() => { const look = s => { const c = getComputedStyle(document.querySelector(s)); return ${JSON.stringify(LOOK)}.map(k => c[k]).join(); }; return look(${q(sel)}) !== look(${q(plain)}); })()`);
    await close();
    await until(`${el}.getAnimations().some(a => a.transitionProperty === 'opacity' && a.currentTime > 1000)`);
    const lost = await p.js(`(() => { const all = [...${el}.querySelectorAll('*')]; return looksIn().flatMap((l, n) => l.flatMap((v, k) => v === looksWere[n][k] ? [] : [(all[n].id || all[n].className || all[n].localName) + ' ' + ${JSON.stringify(LOOK)}[k]])).join(', '); })()`);
    await eased();
    await p.js(`${el}.style.removeProperty('--motion-close')`);
    return { lit, lost };
};
const held = r => r.lit && r.lost === '';
const byKey = async opener => { await middle(opener); await p.js(`document.querySelector(${q(opener)}).focus()`); await p.key('Enter'); await eased(); };
const pointAt = async sel => { const r = await rect(sel); await p.mouse('mouseMoved', (r.l + r.r) / 2, (r.t + r.b) / 2, 'none'); await eased(); };
const away = async () => { await p.mouse('mouseMoved', 2, 2, 'none'); await settled(); };
await away();

await byKey('[data-menu="m-row"]');
const item = await looksLost('m-row', '#m-row :focus', '#m-row .hk-menu-item:not(:focus)', () => p.key('Escape'));
ok(held(item), `menu: closing, the item with focus keeps its shade and ring (${JSON.stringify(item)})`);
await byKey('[data-dialog="d-rename"]');
await p.js("document.querySelector('#d-rename input').focus()"); await eased();
await p.js("(() => { const i = document.createElement('input'); i.className = 'hk-input'; i.id = 'plain-field'; document.body.append(i); })()");
const field = await looksLost('d-rename', '#d-rename input', '#plain-field', () => p.key('Escape'));
await p.js("document.getElementById('plain-field').remove()");
ok(held(field), `dialog: closing, the field with focus keeps its border and ground (${JSON.stringify(field)})`);
await byKey('[data-dialog="d-keys"]');
const button = await looksLost('d-keys', '#d-keys :focus', '#d-keys [data-close]', () => p.key('Escape'));
ok(held(button), `dialog: closing, the button with focus keeps its ring, as far out as it stood (${JSON.stringify(button)})`);

// What is drawn round it by the focus inside it: an answer of one's own.
await p.js(`(() => { const d = document.createElement('dialog'); d.id = 'fading-own'; d.className = 'hk-dialog';
    d.innerHTML = '<div class="hk-dialog-body"><div class="hk-answer hk-own" id="own-lit"><input class="hk-input" aria-label="One"></div><div class="hk-answer hk-own" id="own-plain"><input class="hk-input" aria-label="Two"></div></div>';
    document.body.append(d); })()`);
await p.js("import('../layers.js').then(l => l.open(document.getElementById('fading-own'), { kind: 'dialog' }))"); await p.js("document.querySelector('#own-lit input').focus()"); await eased();
const round = await looksLost('fading-own', '#own-lit', '#own-plain', () => p.key('Escape'));
await p.js("document.getElementById('fading-own').remove()");
ok(held(round), `dialog: closing, the box round the field with focus keeps its border (${JSON.stringify(round)})`);

await p.click(sortButton); await eased(); await pointAt('#m-sort [data-value="title"]');
const pointed = await looksLost('m-sort', '#m-sort [data-value="title"]', '#m-sort .hk-menu-item:not([aria-checked="true"], [data-value="title"])', () => p.key('Escape'));
ok(held(pointed), `menu: closing, the item under the pointer keeps its shade (${JSON.stringify(pointed)})`);
// The same item then picked: its new state shows in the fade, the look held at the Esc gone.
await p.click(sortButton); await eased();
await p.js(`document.getElementById('m-sort').style.setProperty('--motion-close', '2s')`);
await p.click('#m-sort [data-value="title"]');
await until(`document.getElementById('m-sort').getAnimations().some(a => a.transitionProperty === 'opacity' && a.currentTime > 1000)`);
const pickedLook = await p.js(`(() => { const s = document.createElement('span'); s.style.background = 'var(--hairline-strong)'; document.body.append(s); const current = getComputedStyle(s).backgroundColor; s.remove();
    return { current, is: getComputedStyle(document.querySelector('#m-sort [data-value="title"]')).backgroundColor }; })()`);
await eased();
await p.js(`(() => { const m = document.getElementById('m-sort'); m.style.removeProperty('--motion-close'); m.setAttribute('value', 'added'); })()`);
ok(pickedLook.is === pickedLook.current, `menu: closing at a pick, the item picked shows as the current one (${JSON.stringify(pickedLook)})`);
await away();
}

// A dialog with a title and ×, wide (H4, item 15): the title 18 px 600 with the small × at its end
// on its line, the hint 8 under them, 13 px faint, 14 above what follows; 560 wide where the
// rename is 440; padded 24; Reset all to default at the foot's start, Done at its end; no blur.
const headAt = () => p.js(`JSON.stringify((() => { const r = s => document.querySelector(s).getBoundingClientRect(), d = r('#d-keys'), t = r('#d-keys-title'), x = r('#d-keys [data-close]'), h = r('#d-keys-hint'), head = r('#d-keys .hk-dialog-head');
    const probe = v => { const s = document.createElement('span'); s.style.color = v; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; }, hs = getComputedStyle(document.getElementById('d-keys-hint')), ts = getComputedStyle(document.getElementById('d-keys-title'));
    const re = r('#keys-reset'), dn = r('#keys-done'), body = getComputedStyle(document.querySelector('#d-keys .hk-dialog-body'));
    return { width: Math.round(d.width), padding: body.padding, title: ts.fontSize + ' ' + ts.fontWeight, x: Math.round(x.width) + '×' + Math.round(x.height), xEnd: Math.round(d.right - x.right - (t.left - d.left)),
        xLine: Math.round(Math.abs(t.top + t.bottom - x.top - x.bottom) / 2), hint: Math.round(h.top - x.bottom), hintLook: hs.fontSize + (hs.color === probe('var(--text-faint)') ? ' faint' : ' ' + hs.color),
        follows: Math.round(r('#keys').top - head.bottom), reset: Math.round(re.left - t.left), done: Math.round(d.right - dn.right - (t.left - d.left)),
        blur: getComputedStyle(document.getElementById('d-keys'), '::backdrop').backdropFilter }; })())`).then(JSON.parse);
await p.click('[data-dialog="d-keys"]'); await eased();
const head = await headAt();
ok(head.width === 560 && head.padding === '24px', `dialog, wide: 560 wide, padded 24 (${head.width}, ${head.padding})`);
ok(head.title === '18px 600' && head.x === '32×32' && head.xEnd === 0 && head.xLine === 0, `dialog head: the title 18 px 600, the × 32 at its end on the title's line (${JSON.stringify(head)})`);
ok(head.hint === 8 && head.hintLook === '13px faint' && head.follows === 14, `dialog head: the hint 8 under, 13 px faint; 14 above what follows (${JSON.stringify(head)})`);
ok(head.reset === 0 && head.done === 0 && head.blur === 'none', `dialog foot: the reset at its start, Done at its end; the screen dimmed, not blurred (${JSON.stringify(head)})`);
ok(await p.js(`document.activeElement.textContent`) === '→', `dialog head: opened, focus past the × on the first control (${await focused()})`);
await p.click('#d-keys [data-close]'); await settled();
ok(!await shown('d-keys') && (await said()).includes('leave: "cancel"') && await focused() === 'd-keys', 'dialog head: its × closes it as Cancel does, says leave, focus back on what opened it');
await p.js(`document.querySelector('[data-dialog="d-keys"]').focus()`); await p.key('Enter'); await eased();
ok(await p.js(`document.activeElement.textContent`) === '→', 'dialog head: opened by a key, focus past the × too');
await p.click('#keys-done'); await settled();
ok(!await shown('d-keys') && (await said()) === 'Shortcuts done', 'dialog: Done acts and closes it');

// The key editor (hk-keys, H4, item 16): the rows in a box on --surface-low, radius 12, 44 high, a
// hairline between and none above the first; the action 14 px muted; a key a cap 32 high on
// --surface-high, 1 px of the strong hairline with 2 at its foot, radius 8, its key 12 px 600 in 34
// at least, padding 0 8; its × 22 wide behind a hairline, the icon 12 in the faint grey; under two
// keys a + 32 × 32, dashed; the caps 6 apart, the last 8 from the row's end. Pressed, it listens.
const keysAt = () => p.js(`JSON.stringify((() => {
    const probe = v => { const s = document.createElement('span'); s.style.color = v; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; };
    const cs = s => getComputedStyle(document.querySelector(s)), r = s => document.querySelector(s).getBoundingClientRect();
    const box = cs('#keys .hk-keys-list'), rows = [...document.querySelectorAll('#keys .hk-keys-row')], cap = cs('#keys .hk-key'), main = cs('#keys .hk-key-main'), x = cs('#keys .hk-key-remove');
    const caps = [...rows[0].querySelectorAll('.hk-key')].map(c => c.getBoundingClientRect()), add = document.querySelector('#keys [data-action="controls"] .hk-key-add').getBoundingClientRect();
    return { box: (box.backgroundColor === probe('var(--surface-low)') ? 'low' : box.backgroundColor) + ' ' + box.borderRadius,
        rows: rows.map(e => Math.round(e.getBoundingClientRect().height)).join(' '), lines: rows.map(e => getComputedStyle(e).borderTopWidth).join(' '),
        line: getComputedStyle(rows[1]).borderTopColor === probe('var(--hairline)'),
        action: cs('#keys .hk-keys-action').fontSize + (cs('#keys .hk-keys-action').color === probe('var(--text-muted)') ? ' muted' : ''),
        cap: Math.round(caps[0].height) + ' ' + (cap.backgroundColor === probe('var(--surface-high)') ? 'high' : cap.backgroundColor) + ' ' + cap.borderTopWidth + '/' + cap.borderBottomWidth + ' ' + cap.borderRadius + (cap.borderTopColor === probe('var(--hairline-strong)') ? ' strong' : ' ' + cap.borderTopColor),
        key: main.fontSize + ' ' + main.fontWeight + ' ' + main.minWidth + ' ' + main.paddingLeft + ' ' + main.paddingRight,
        x: Math.round(r('#keys .hk-key-remove').width) + ' ' + x.borderLeftWidth + (x.borderLeftColor === probe('var(--hairline)') ? ' hairline' : ' ' + x.borderLeftColor) + ' ' + Math.round(r('#keys .hk-key-remove .hk-icon').width) + (x.color === probe('var(--text-faint)') ? ' faint' : ' ' + x.color),
        add: Math.round(add.width) + '×' + Math.round(add.height) + ' ' + getComputedStyle(document.querySelector('#keys .hk-key-add')).borderTopStyle,
        apart: Math.round(caps[1].left - caps[0].right), end: Math.round(rows[0].getBoundingClientRect().right - caps[1].right) }; })())`).then(JSON.parse);
const keysSaid = () => p.js(`(() => { const t = document.getElementById('layer-said').textContent; return t.startsWith('Keys: ') ? JSON.parse(t.slice(6)) : t; })()`);
const listening = () => p.js(`JSON.stringify((() => { const l = document.querySelector('#keys .hk-listening'); if (!l) return null;
    const probe = v => { const s = document.createElement('span'); s.style.color = v; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; }, b = l.matches('button') ? l : l.querySelector('.hk-key-main');
    return { action: l.closest('[data-action]').dataset.action, words: b.textContent, accent: getComputedStyle(b).color === probe('var(--accent)') && getComputedStyle(l).borderTopColor === probe('var(--accent)') }; })())`).then(JSON.parse);
const hint = () => p.js(`document.getElementById('d-keys-hint').textContent`);
const note = () => p.js(`(() => { const n = document.querySelector('#keys .hk-keys-note'); return n.hidden ? null : n.textContent; })()`);
const capWords = action => p.js(`[...document.querySelectorAll('#keys [data-action="${action}"] .hk-key-main')].map(b => b.textContent).join(' ')`);
const capOf = (action, slot) => `#keys [data-action="${action}"] .hk-key-main[data-slot="${slot}"]`;
await p.click('[data-dialog="d-keys"]'); await eased();
const kf = await keysAt();
ok(kf.box === 'low 12px' && kf.rows === '44 44 44 44 44' && kf.lines === '0px 1px 1px 1px 1px' && kf.line && kf.action === '14px muted',
    `key editor: the rows in a box on --surface-low, radius 12, 44 high, a hairline between; the action 14 px muted (${JSON.stringify(kf)})`);
ok(kf.cap === '32 high 1px/2px 8px strong' && kf.key === '12px 600 34px 8px 8px' && kf.x === '22 1px hairline 12 faint',
    `key editor: a cap 32 on --surface-high, 1 and 2 at its foot, radius 8; its key 12 px 600 in 34, padding 8; its × 22 behind a hairline, its icon 12 faint (${JSON.stringify(kf)})`);
ok(kf.add === '32×32 dashed' && kf.apart === 6 && kf.end === 8, `key editor: under two keys a + 32 × 32, dashed; the caps 6 apart, 8 from the row's end (${JSON.stringify(kf)})`);
const xLook = () => p.js(`(() => { const probe = v => { const s = document.createElement('span'); s.style.color = v; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; };
    const s = getComputedStyle(document.querySelector('#keys .hk-key-remove')); return (s.backgroundColor === probe('var(--hairline-strong)') ? 'strong' : s.backgroundColor) + ' ' + (s.color === probe('var(--text)') ? 'ink' : s.color === probe('var(--text-faint)') ? 'faint' : s.color); })()`);
const xAt = await p.centre('#keys .hk-key-remove');
await p.mouse('mouseMoved', xAt.x, xAt.y, 'none'); await eased();
const xOver = await xLook();
await p.mouse('mouseMoved', 5, 5, 'none'); await eased();
ok(xOver === 'strong ink' && (await xLook()).endsWith(' faint'), `key editor: a key's × under the pointer full ink over the strong hairline, faint again after (${xOver})`);
await p.click(capOf('next', 0)); await settled();
const l1 = await listening();
ok(l1?.action === 'next' && l1.words === 'Press a key…' && l1.accent && (await hint()) === 'Press the new key for “Next page”. Esc cancels.',
    `key editor: a cap pressed says Press a key… in the accent, its border the accent, and the hint which action's (${JSON.stringify(l1)}, ${await hint()})`);
await p.key('Escape'); await settled();
ok(await shown('d-keys') && !await listening() && (await capWords('next')) === '→ Space' && (await hint()) === 'Click a key to change it.',
    'key editor: Esc cancels the listening alone, the dialog open, the key and the hint as they were');
await p.click(capOf('next', 0)); await settled();
await p.key('h'); await settled();
const v1 = await keysSaid();
ok(JSON.stringify(v1?.next) === '["H","Space"]' && JSON.stringify(v1?.controls) === '[]' && !await listening() && (await hint()) === 'Click a key to change it.',
    `key editor: the key pressed takes the cap's place, taken from the action that had it, the app's shortcuts never hearing it; change with the whole map (${JSON.stringify(v1)})`);
ok((await note()) === 'H moved here from “Show or hide the controls”.' && (await capWords('controls')) === '', `key editor: a note says where the key moved from (${await note()})`);
const nf = await p.js(`JSON.stringify((() => { const probe = v => { const s = document.createElement('span'); s.style.color = v; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; };
    const n = document.querySelector('#keys .hk-keys-note'), s = getComputedStyle(n), rows = document.querySelector('#keys .hk-keys-list').getBoundingClientRect();
    return s.fontSize + (s.color === probe('var(--accent)') ? ' accent' : ' ' + s.color) + (s.backgroundColor === probe('var(--accent-soft)') ? ' soft ' : ' ' + s.backgroundColor + ' ') + s.borderRadius + ' ' + s.padding + ' ' + Math.round(n.getBoundingClientRect().top - rows.bottom); })())`).then(JSON.parse);
ok(nf === '13px accent soft 8px 8px 12px 12', `key editor: the note 13 px in the accent on its tint, radius 8, padding 8 12, 12 under the rows (${nf})`);
ok(await p.js(`document.activeElement.matches('${capOf('next', 0)}') && document.activeElement.textContent === 'H'`), `key editor: focus on the new key's cap, the app's writing the map back keeping it (${await focused()})`);
await p.click(`#keys [data-action="controls"] .hk-key-add`); await settled();
const l2 = await listening();
await p.key('c'); await settled();
ok(l2?.action === 'controls' && l2.words === 'Press a key…' && (await capWords('controls')) === 'C' && (await note()) === null,
    `key editor: the + listens too; a key no action had takes its place, and the note goes (${JSON.stringify(l2)})`);
await p.click(`#keys [data-action="controls"] .hk-key-add`); await settled();
await p.key('g', 4); await settled();
const winG = [(await listening())?.action, await capWords('controls')];
await p.key('Escape'); await settled();
ok(winG.join() === 'controls,C' && await shown('d-keys'),
    `key editor: a press with the Windows key is no key, the cap listening on and nothing taken (${JSON.stringify(winG)})`);
await p.click(`#keys [data-action="next"] .hk-key-remove[data-slot="1"]`); await settled();
ok((await capWords('next')) === 'H' && JSON.stringify((await keysSaid())?.next) === '["H"]' && await p.js(`document.activeElement.matches('#keys [data-action="next"] .hk-key-add')`),
    `key editor: a key's × removes it, says change, focus on the + that takes its place (${await focused()})`);
await p.key('Enter'); await settled();
const l3 = await listening(), l3Focus = await p.js(`!!document.activeElement.closest('#keys .hk-listening')`);
await p.key(' ', 8); await settled();
ok(l3?.action === 'next' && l3Focus && (await capWords('next')) === 'H Shift Space' && !await listening(),
    `key editor: from the keyboard, Enter listens (focus on the cap that listens) and Shift Space is taken, written Shift Space; its key let go presses nothing (${JSON.stringify(l3)}, ${l3Focus}, ${await capWords('next')})`);
await p.click(capOf('settings', 0)); await settled();
await p.click('#d-keys-title'); await settled();
ok(await shown('d-keys') && !await listening() && (await capWords('settings')) === 'S' && (await hint()) === 'Click a key to change it.', 'key editor: a press elsewhere stops the listening, the key kept');
await p.click(capOf('settings', 0)); await settled();
await p.click(capOf('next', 1)); await settled();
ok((await listening())?.action === 'next' && (await hint()) === 'Press the new key for “Next page”. Esc cancels.', 'key editor: another cap pressed while listening listens there at once');
await p.click(capOf('next', 1)); await settled();
ok(!await listening() && (await hint()) === 'Click a key to change it.', 'key editor: the listening cap pressed again stops it');
await p.click('#keys-reset'); await settled();
ok((await capWords('next')) === '→ Space' && (await capWords('controls')) === 'H' && (await capWords('previous')) === '← Shift Space', 'key editor: the app writing the map (Reset all to default) redraws the keys');
await p.click(capOf('fullscreen', 0).replace('.hk-key-main', '.hk-key-add')); await settled();
await p.key('s'); await settled();
ok((await note()) === 'S moved here from “Settings”.', `key editor: a key moved between rows says so (${await note()})`);
await p.click('#keys-reset'); await settled();
ok((await note()) === null && (await capWords('fullscreen')) === '', 'key editor: the app writing another map takes the note away');
await p.click(capOf('fullscreen', 0).replace('.hk-key-main', '.hk-key-add')); await settled();
await p.key('s'); await settled();
await p.click(capOf('next', 0)); await settled();
await p.click('#d-keys [data-close]'); await settled();
ok(!await shown('d-keys') && (await hint()) === 'Click a key to change it.', 'key editor: the × pressed while listening closes the dialog, the hint as it was');
await p.click('[data-dialog="d-keys"]'); await eased();
ok(!await listening() && (await note()) === null && (await capWords('fullscreen')) === 'S', 'key editor: opened again, no listening and no note, the keys as left');
await p.click('#keys-reset'); await settled();
await p.click('#keys-done'); await settled();
await p.click('[data-dialog="d-rename"]'); await eased();
ok(Math.round((await rect('#d-rename')).w) === 440, 'dialog: 440 wide unless wide');
await p.key('Escape'); await settled();

// --- A panel --------------------------------------------------------------------------------------
await p.click('[data-menu="p-filter"]'); await eased();
await p.click('#p-filter [data-value="planning"]'); await settled();
ok(await shown('p-filter') && await p.js(`document.querySelector('#p-filter [data-value="planning"]').getAttribute('aria-pressed')`) === 'true', 'panel: a press inside it acts and leaves it open');
ok(await p.js(`!document.querySelector('#p-filter [data-close], #p-filter .hk-button')`), 'panel: no Done: what it holds applies at once');
const room = await p.js(`(() => { const box = document.getElementById('p-filter').getBoundingClientRect();
    // what it holds as seen: the chips, and a heading's letters, not its box, which a grid stretches
    const words = [...document.querySelectorAll('#p-filter .hk-heading')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); });
    const held = [...document.querySelectorAll('#p-filter button')].map(e => e.getBoundingClientRect()).concat(words);
    return { left: Math.min(...held.map(r => r.left)) - box.left, right: box.right - Math.max(...held.map(r => r.right)) }; })()`);
ok(Math.abs(room.left - room.right) < 1, `panel: as much room at the right of what it holds as at the left (${Math.round(room.left)}, ${Math.round(room.right)} px)`);
await p.js(`dispatchEvent(new Event('blur'))`); await settled();
ok(await shown('p-filter'), 'panel: the window losing focus closes nothing');
await resize(1300, 860);
const fb = await rect('[data-menu="p-filter"]'), fp = await rect('#p-filter');
ok(await shown('p-filter') && fp.t >= fb.b && Math.abs(fp.l - fb.l) < 1, 'panel: the window resized, it stands beside its button again');
await resize(1400, 900);
await p.click('[data-menu="p-filter"]'); await settled();
ok(!await shown('p-filter') && await focused() === 'p-filter', 'panel: its button closes it, focus back on the button');
// A menu opened from the panel (a filter's, in More filters): a click outside both closes the menu
// alone and presses nothing beneath, here the panel's own button, which would close the panel.
await p.js(`(() => { const b = document.createElement('button'); b.id = 'in-panel'; b.dataset.menu = 'm-state'; b.textContent = 'State'; document.querySelector('#p-filter .kp-panel').append(b); })()`);
// The button in the window's middle, so the panel and the menu open under it and leave it bare.
await middle('[data-menu="p-filter"]');
await p.click('[data-menu="p-filter"]'); await settled();
await p.click('#in-panel'); await settled();
const panelButton = await p.centre('[data-menu="p-filter"]');
const stacked = await shown('m-state') && await layersOpen() === 2
    && await p.js(`document.elementFromPoint(${panelButton.x}, ${panelButton.y})?.closest('[data-menu="p-filter"]') !== null`);
await p.clickAt(panelButton.x, panelButton.y); await settled();
ok(stacked && !await shown('m-state') && await shown('p-filter') && await layersOpen() === 1, 'stack: a click outside a menu and the panel beneath it closes the menu alone, the panel\'s button not pressed');
// A dialog opened from the panel: the mouse's back button closes the dialog alone, the panel kept.
await p.js(`(() => { const b = document.createElement('button'); b.id = 'in-panel-dialog'; b.dataset.dialog = 'd-keys'; b.textContent = 'Keys'; document.querySelector('#p-filter .kp-panel').append(b); })()`);
await p.click('#in-panel-dialog'); await settled();
const overPanel = await shown('d-keys') && await shown('p-filter');
const stayedOverPanel = await backButton();
ok(overPanel && stayedOverPanel && !await shown('d-keys') && await shown('p-filter'), 'stack: the mouse\'s back button closes a dialog opened from the panel, the panel kept');
await p.js(`document.getElementById('in-panel-dialog').remove()`);
await p.click('[data-menu="p-filter"]'); await settled();
await p.js(`document.getElementById('in-panel').remove()`);
ok(!await shown('p-filter'), 'panel: its button closes it after');

// --- A panel at the window's side (open's kind 'side', H9) ------------------------------------------
// Beside nothing, so a scroll and a resize mean nothing to it; every way out of a panel closes it.
{
await p.js(`import('/web/layers.js').then(({ open }) => {
    const side = document.createElement('div');
    side.id = 'side-panel';
    side.style.cssText = 'position: fixed; inset: 0 0 0 auto; width: 260px; height: auto; margin: 0; overflow: auto';
    side.innerHTML = '<div style="height: 300px"></div><button class="hk-button" id="in-side" data-menu="m-state">State</button><div style="height: 2000px"></div>';
    document.body.append(side);
    window.sideSaid = [];
    window.openSide = () => open(side, { kind: 'side', opener: null, onClose: why => sideSaid.push(why) });
    openSide();
})`);
await settled();
const y0 = await p.js('scrollY');
await p.js(`scrollBy(0, scrollY > 300 ? -200 : 200)`); await settled();
const scrolled = await p.js('scrollY') !== y0 && await shown('side-panel');
await resize(1300, 860);
const resized = await shown('side-panel');
await resize(1400, 900);
ok(scrolled && resized, `side panel: a scroll and a resize leave it open (${scrolled}, ${resized}; ${await p.js('sideSaid.join()')})`);
if (!await shown('side-panel')) await p.js('openSide()');
await p.click('#in-side'); await settled();
const menuOver = await shown('m-state');
await p.js(`document.getElementById('side-panel').scrollTop += 60`); await settled();
ok(menuOver && !await shown('m-state') && await shown('side-panel'), `side panel: a menu opened from it goes as its button scrolls away, the panel staying (${menuOver}, ${await shown('m-state')}, ${await shown('side-panel')})`);
await p.js('sideSaid.length = 0');
for (const leave of [() => p.key('Escape'), () => p.clickAt(300, 4), backButton]) {
    if (!await shown('side-panel')) await p.js('openSide()');
    await settled(); await leave(); await settled();
}
const ways = await p.js('sideSaid.join()');
ok(ways === 'escape,outside,back' && !await shown('side-panel'), `side panel: Esc, a press outside and the mouse's back button each close it (${ways})`);
await p.js(`document.getElementById('side-panel').remove()`);
}

// --- A button's tooltip and the layer it opened (H9) ------------------------------------------------
{
const tipShown = () => p.js(`document.querySelector('.hk-tooltip.shown')?.textContent ?? null`);
/** The pointer off everything and on `sel` again, past the tooltip's 500 ms: the tooltip then shown. */
const hovered = async sel => {
    await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
    const on = await p.centre(sel);
    await p.mouse('mouseMoved', on.x, on.y, 'none');
    const from = await p.js('performance.now()');
    await until(`performance.now() - ${from} > 700`);
    return tipShown();
};
const more = '.kp-layer-row [data-menu="m-row"]';
await middle(more);
await p.click(more); await settled();
const menuOpen = await shown('m-row'), over = await hovered(more);
await p.key('Escape'); await settled();
const closedTip = await hovered(more);
ok(menuOpen && over === null && closedTip === 'More actions', `tooltip: none on a button whose menu is open, its own again once that has closed (${JSON.stringify({ menuOpen, over, closedTip })})`);
await p.js(`document.querySelector(${q(more)}).insertAdjacentHTML('beforebegin', '<button class="hk-icon-button small" id="tip-toggle" aria-label="Hide the chapters" aria-expanded="true"></button>')`);
const toggleTip = await hovered('#tip-toggle');
await p.js(`document.getElementById('tip-toggle').remove()`);
await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
ok(toggleTip === 'Hide the chapters', `tooltip: a toggle that is expanded but opens no layer keeps its own (${toggleTip})`);

// A text cut short says itself whole (H9; data-tip-cut): read as the pointer or a key comes, so the
// same element says nothing once it has the room. cut-whole's line is 2 px higher than its box.
const long = 'The Last Lantern Keeper of the Drowned Hall and the Western Gate';
await p.js(`document.body.insertAdjacentHTML('beforeend', ${q(`<div id="cut-box" style="position: fixed; inset: 8px auto auto 8px; z-index: 9; display: grid; gap: 8px; width: 160px; background: var(--surface)">
    <div id="cut-one" data-tip-cut style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${long}</div>
    <div id="cut-whole" data-tip-cut style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1">Solo Leveling</div>
    <div id="cut-two" class="hk-cover-title" data-tip-cut>${long}</div>
    <div id="cut-reason" data-tip="Its reason" style="padding-left: 60px"><span data-tip-cut style="display: block; overflow: hidden">Whole</span></div>
    <div id="cut-both" data-tip="Its reason" data-tip-cut style="overflow: hidden; white-space: nowrap">${long}</div>
    <button id="cut-said" data-tip-cut>Whole<span class="hk-field-said">said to a screen reader alone</span></button>
    <div id="cut-scrolls" data-tip-cut style="overflow: auto; height: 30px">${long}</div>
    <button id="cut-before">Before</button>
    <button id="cut-control" class="hk-cover-title" data-tip-cut><span>${long}</span></button></div>`)})`);
await settled();
const higher = await p.js(`(() => { const e = document.getElementById('cut-whole'); return e.scrollHeight - e.clientHeight; })()`);
const cutTips = {}; for (const id of ['one', 'whole', 'two', 'control']) cutTips[id] = await hovered('#cut-' + id);
await p.js(`document.getElementById('cut-one').style.width = '900px'`); const roomy = await hovered('#cut-one');
await p.js(`document.getElementById('cut-one').style.width = ''`); // which widened the others with it
ok(cutTips.one === long && cutTips.two === long && cutTips.control === long && roomy === null, `tooltip: a text cut short says itself whole, on one line, on two and in a control, and nothing once it has the room (${JSON.stringify({ ...cutTips, roomy })})`);
ok(cutTips.whole === null && higher > 0, `tooltip: none on a whole title, its line higher than its box by ${higher} px (${cutTips.whole})`);
const reasonTip = await hovered('#cut-reason > span');
const padAt = await p.js(`(() => { const r = document.getElementById('cut-reason').getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; })()`);
await p.mouse('mouseMoved', padAt.x, padAt.y, 'none'); await settled();
const reasonKept = await tipShown(), bothTip = await hovered('#cut-both');
ok(reasonTip === 'Its reason' && reasonKept === 'Its reason' && bothTip === 'Its reason', `tooltip: a title not cut leaves it to the reason around it, kept as the pointer moves between the two; a reason comes before the words cut (${JSON.stringify({ reasonTip, reasonKept, bothTip })})`);
const notCut = [await hovered('#cut-said'), await hovered('#cut-scrolls')];
ok(notCut.every(t => t === null), `tooltip: none for words said to a screen reader alone, nor for a text that scrolls (${JSON.stringify(notCut)})`);
await p.mouse('mouseMoved', 1200, 5, 'none');
await p.js(`document.getElementById('cut-before').focus()`); await p.key('Tab'); await settled();
const cutByKey = await tipShown();
ok(cutByKey === long, `tooltip: a key on a control whose title is cut short brings it whole, at once (${cutByKey})`);
await p.js(`document.getElementById('cut-box').remove()`); await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
}

// --- A filter's facets ----------------------------------------------------------------------------
const chip = id => `hk-filter[menu="${id}"] > .hk-chip`;
await middle('#filters');
const chipWidths = await p.js(`[...document.querySelectorAll('#filters hk-filter')].map(f => f.getBoundingClientRect().width)`);
ok(chipWidths.every(w => Math.abs(w - 148) < 0.5), `facets: the chips one width, --hk-filter-width (${chipWidths.map(Math.round)})`);
await p.click(chip('f-type')); await settled();
ok(await shown('f-type') && await p.js(`[...document.querySelectorAll('#f-type .hk-menu-item')].every(b => b.getAttribute('role') === 'menuitemradio' && b.firstElementChild?.matches('.hk-count'))`),
    'facets, one: each one of the menu\'s, no tick room');
ok(await p.js(`[...document.querySelectorAll('#f-genres .hk-menu-item')].every(b => b.getAttribute('role') === 'menuitemcheckbox' && b.firstElementChild?.matches('.hk-count'))`),
    'facets, several: each a tick box of the menu, nothing before its words (H9: no ✓ and no room for one)');
const ends = await p.js(`[...document.querySelectorAll('#f-type .hk-menu-item')].map(b => b.getBoundingClientRect().right - b.querySelector('.hk-count').getBoundingClientRect().right)`);
ok(ends.every(e => Math.abs(e - ends[0]) < 0.5 && e < 12), `facets: the count at the item's end, one edge for all (${ends.map(Math.round)} px in)`);
ok(await p.js(`document.querySelector('#f-type [data-value="novel"]').getAttribute('aria-disabled')`) === 'true', 'facets: a count of 0 greyed, saying why in its tip');
await p.click('#f-type [data-value="novel"]'); await settled();
ok(await shown('f-type') && await p.js(`document.getElementById('f-type').values.length`) === 0, 'facets: a greyed facet picks nothing');
await p.click('#f-type [data-value="manhua"]'); await settled();
ok(!await shown('f-type') && await said() === 'f-type said change: ["manhua"]', 'facets, one: a pick closes the menu and says change with the picked');
ok(await p.js(`document.querySelector('hk-filter[menu="f-type"]').hasAttribute('set')`) && await p.js(`document.querySelector(${q(chip('f-type'))}).textContent.trim()`) === 'Manhua'
    && await p.js(`document.querySelector(${q(chip('f-type'))}).dataset.tip`) === 'Type: Manhua', 'filter chip: set, it names the facet picked, the whole in its tooltip');
await p.mouse('mouseMoved', 5, 5); await settled();
// A greyed item's reason stands over its own menu: the tooltip in the top layer, the menu left open.
await p.click(chip('f-type')); await settled();
const greyAt = await p.centre('#f-type [aria-disabled="true"][data-tip]');
// The tooltip comes on its own timer (500 ms under the pointer), then fades in.
await p.mouse('mouseMoved', greyAt.x, greyAt.y, 'none'); await until(`document.querySelector('.hk-tooltip.shown') !== null`); await eased();
const reason = await p.js(`(() => { const t = document.querySelector('.hk-tooltip.shown'); return t && { text: t.textContent, topLayer: t.matches(':popover-open'), opacity: getComputedStyle(t).opacity }; })()`);
ok(reason?.text === 'No series found is a novel' && reason.topLayer && reason.opacity === '1' && await shown('f-type'), `tooltip: a greyed item's reason stands over its open menu, which stays open (${JSON.stringify(reason)})`);
await p.mouse('mouseMoved', 5, 5); await settled();
await p.key('Escape'); await eased();
const setLook = await p.js(`(() => { const c = getComputedStyle(document.querySelector(${q(chip('f-type'))})), s = document.createElement('span'); s.style.color = 'var(--accent)'; s.style.backgroundColor = 'var(--accent-soft)'; document.body.append(s);
    const w = getComputedStyle(s), same = c.color === w.color && c.backgroundColor === w.backgroundColor; s.remove(); return same; })()`);
ok(setLook, 'filter chip: set, the chip chosen: accent words on the accent\'s tint');
{
    const c = await rect(chip('f-type'));
    await p.mouse('mouseMoved', c.l + 16, (c.t + c.b) / 2); await eased(); // the edge fades in over --motion, 240 ms
    const hovered = await p.js(`(() => { const c = getComputedStyle(document.querySelector(${q(chip('f-type'))})), s = document.createElement('span'); s.style.backgroundColor = 'var(--accent-soft)'; s.style.borderColor = 'var(--accent-ring)'; document.body.append(s);
        const w = getComputedStyle(s), got = { tint: c.backgroundColor === w.backgroundColor, ring: c.borderTopColor === w.borderColor }; s.remove(); return got; })()`);
    ok(hovered.tint && hovered.ring, `filter chip: set, under the pointer its tint kept, its edge the accent's (${JSON.stringify(hovered)})`);
    await p.mouse('mouseMoved', 5, 5); await settled();
}
const x = await rect('hk-filter[menu="f-type"] .hk-filter-clear'), ch = await rect(chip('f-type'));
const sign = await rect(`${chip('f-genres')} > .hk-icon`), other = await rect(chip('f-genres'));
ok(await p.js(`!document.querySelector('hk-filter[menu="f-type"] .hk-filter-clear').hidden`) && Math.abs((ch.r - (x.l + x.r) / 2) - (other.r - (sign.l + sign.r) / 2)) < 0.5
    && Math.abs((x.t + x.b) / 2 - (ch.t + ch.b) / 2) < 0.5, 'filter chip: its × centred where an unset chip\'s ⌄ is, on its middle');
const signs = await p.js(`[${q(chip('f-type'))}, ${q(chip('f-genres'))}].map(c => getComputedStyle(document.querySelector(c + ' > .hk-icon')).visibility)`);
ok(signs.join() === 'hidden,visible', `filter chip: set, its ⌄ leaves its room to the ×; unset, the ⌄ shown (${signs})`);
{   // a value longer than the chip's room: cut with …, the ⌄ kept whole after it
    const words = `document.querySelector(${q(chip('f-genres') + ' > .hk-chip-text')})`;
    const was = await p.js(`${words}.textContent`);
    await p.js(`${words}.textContent = 'A value far too long for the chip it stands in'`);
    const cut = await p.js(`(() => { const t = ${words}, s = getComputedStyle(t), i = t.nextElementSibling.getBoundingClientRect();
        return { ellipsis: s.textOverflow === 'ellipsis' && s.overflow === 'hidden' && s.whiteSpace === 'nowrap', inside: t.getBoundingClientRect().right <= i.left, sign: Math.round(i.width) }; })()`);
    await p.js(`${words}.textContent = ${q(was)}`);
    ok(cut.ellipsis && cut.inside && cut.sign === 14, `filter chip: a long value cut with …, the ⌄ 14 whole after it (${JSON.stringify(cut)})`);
}
await p.click(chip('f-type')); await settled();
// Picked, in the accent, its words where the facet's padding ends: no room kept for a ✓.
const pickedOne = await p.js(`(() => { const b = document.querySelector('#f-type [data-value="manhua"]'), t = document.createRange(), s = document.createElement('span'); s.style.color = 'var(--accent)'; document.body.append(s);
    const accent = getComputedStyle(s).color; s.remove(); t.selectNodeContents([...b.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()));
    return JSON.stringify({ checked: b.getAttribute('aria-checked'), accent: getComputedStyle(b).color === accent, words: Math.round(t.getBoundingClientRect().left - b.getBoundingClientRect().left - parseFloat(getComputedStyle(b).paddingLeft)) }); })()`);
ok(pickedOne === JSON.stringify({ checked: 'true', accent: true, words: 0 }), `facets, one: the picked one in the accent, its words at the facet's padding (${pickedOne})`);
// Under the pointer, the picked one takes the hover's shade, the one its accent is measured on; another the stronger.
const shadeUnder = async sel => { const r = await rect(sel); await p.mouse('mouseMoved', (r.l + r.r) / 2, (r.t + r.b) / 2); await settled();
    return p.js(`(() => { const s = document.createElement('span'); document.body.append(s); const of = v => { s.style.backgroundColor = v; return getComputedStyle(s).backgroundColor; };
        const got = getComputedStyle(document.querySelector(${q(sel)})).backgroundColor, w = { hover: of('var(--hover)'), strong: of('var(--hairline-strong)') }; s.remove();
        return Object.keys(w).find(k => w[k] === got) ?? got; })()`); };
const pickedShade = await shadeUnder('#f-type [data-value="manhua"]'), otherShade = await shadeUnder('#f-type [data-value="manga"]');
ok(pickedShade === 'hover' && otherShade === 'strong', `facets: under the pointer a picked one on the hover's shade, another on the stronger (${pickedShade}, ${otherShade})`);
await p.click('#f-type [data-value="manhua"]'); await settled();
ok(await p.js(`document.getElementById('f-type').values.length`) === 0 && !await p.js(`document.querySelector('hk-filter[menu="f-type"]').hasAttribute('set')`), 'facets, one: the picked one picked again is unpicked');
await p.click(chip('f-type')); await settled();
await p.click('#f-type [data-value="manga"]'); await settled();
await p.click('hk-filter[menu="f-type"] .hk-filter-clear'); await settled();
ok(await said() === 'f-type said change: []' && await focused() === 'f-type' && await p.js(`document.querySelector('hk-filter[menu="f-type"] .hk-filter-clear').hidden`),
    'filter chip: its × clears it, says change on the menu, focus on the chip');
// Its label read as the app sets it again (Manhwara's Spotlight, the day's genre), its ×'s name with it.
const relabelled = await p.js(`(() => { const f = document.querySelector('hk-filter[menu="f-type"]'); f.setAttribute('label', 'Kind');
    const r = [f.querySelector('.hk-chip-text').textContent, f.querySelector('.hk-filter-clear').getAttribute('aria-label')]; f.setAttribute('label', 'Type'); return r.join(); })()`);
ok(relabelled === 'Kind,Clear Kind', `filter chip: its label read as the app sets it again, its ×'s name with it (${relabelled})`);
// Stillness: a count past --hk-count-digits widens the menu it opens in; shortened while open, the
// menu keeps the width it opened at, both edges still; opened again, it takes the shorter count's.
const actionCount = `document.querySelector('#f-genres [data-value="action"] .hk-count')`;
await p.js(`${actionCount}.textContent = '123456789'`);
await p.click(chip('f-genres')); await settled();
const openedWide = await rect('#f-genres');
await p.js(`${actionCount}.textContent = '1'`); await settled();
const heldWide = await rect('#f-genres');
await p.key('Escape'); await settled();
await p.click(chip('f-genres')); await settled();
const reopened = await rect('#f-genres');
await p.key('Escape'); await settled();
await p.js(`${actionCount}.textContent = '35'`);
ok(heldWide.l === openedWide.l && heldWide.r === openedWide.r && reopened.w < openedWide.w,
    `facet menu: a count shortened while open, its edges still; opened again, narrower (${openedWide.l}–${openedWide.r}, ${heldWide.l}–${heldWide.r}, ${reopened.w} < ${openedWide.w})`);
await p.click(chip('f-genres')); await settled();
await p.click('#f-genres [data-value="fantasy"]'); await settled();
await p.click('#f-genres [data-value="drama"]'); await settled();
ok(await shown('f-genres') && await said() === 'f-genres said change: ["fantasy","drama"]', 'facets, several: each pick leaves the menu open and says all picked');
const cols = await p.js(`new Set([...document.querySelectorAll('#f-genres .hk-menu-item')].map(b => Math.round(b.getBoundingClientRect().left))).size`);
ok(cols === 2, `facets, several: in columns, --hk-menu-columns (${cols})`);
// Picked, told by the accent; its words where they stood before the tick (no room taken or given).
const wordsLeft = v => `(() => { const b = document.querySelector('#f-genres [data-value="${v}"]'), r = document.createRange(); r.selectNodeContents([...b.childNodes].find(n => n.nodeType === 3 && n.textContent.trim())); return r.getBoundingClientRect().left - b.getBoundingClientRect().left; })()`;
const colourOf = v => `(() => { const probe = document.createElement('span'); probe.style.color = 'var(${v})'; document.getElementById('f-genres').append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; })()`;
const accentHere = await p.js(colourOf('--accent')), inkHere = await p.js(colourOf('--text'));
const ticked = { picked: await p.js(`getComputedStyle(document.querySelector('#f-genres [data-value="drama"]')).color`) === accentHere,
    unpicked: await p.js(`getComputedStyle(document.querySelector('#f-genres [data-value="comedy"]')).color`) === inkHere, wordsAt: await p.js(wordsLeft('comedy')), wordsAfter: 0 };
await p.click('#f-genres [data-value="comedy"]'); await settled();
ticked.wordsAfter = await p.js(wordsLeft('comedy'));
await p.click('#f-genres [data-value="comedy"]'); await settled();
ok(ticked.picked && ticked.unpicked && ticked.wordsAt === ticked.wordsAfter && ticked.wordsAt === 6,
    `facets, several: picked, its words in the accent, not picked in ink; the words 6 in the facet, not moving at the tick (${JSON.stringify(ticked)})`);
await p.key('Escape'); await settled();
ok(await p.js(`document.querySelector(${q(chip('f-genres'))}).textContent.trim()`) === 'Genres · 2' && await p.js(`document.querySelector(${q(chip('f-genres'))}).dataset.tip`) === 'Genres: Fantasy, Drama',
    'filter chip, several: the filter and how many, the picked in its tooltip');
await p.click('hk-filter[menu="f-genres"] .hk-filter-clear'); await settled();
// Three states (H6, D3): the genres' menu set to three from a script, then back to several.
await p.js(`document.getElementById('f-genres').facets = 'three'`); await settled();
await p.click(chip('f-genres')); await settled();
const pressed = [];
for (let i = 0; i < 3; i++) { await p.click('#f-genres [data-value="romance"]'); await settled(); pressed.push(await said(), await p.js(`document.querySelector('#f-genres [data-value="romance"]').getAttribute('aria-checked')`)); }
ok(await shown('f-genres') && JSON.stringify(pressed) === JSON.stringify(['f-genres said change: {"in":["romance"],"out":[]}', 'true', 'f-genres said change: {"in":[],"out":["romance"]}', 'mixed', 'f-genres said change: {"in":[],"out":[]}', 'false']),
    `facets, three: a press ticks, the next leaves out, the next clears, the menu open, change saying { in, out } (${JSON.stringify(pressed)})`);
await p.click('#f-genres [data-value="fantasy"]'); await settled();
await p.click('#f-genres [data-value="romance"]'); await settled(); await p.click('#f-genres [data-value="romance"]'); await settled();
const leftOut = await p.js(`(() => { const b = document.querySelector('#f-genres [data-value="romance"]'), s = getComputedStyle(b);
    const muted = document.createElement('span'); muted.style.color = 'var(--text-muted)'; b.parentElement.append(muted); const want = getComputedStyle(muted).color; muted.remove();
    const said = b.querySelector('.hk-facet-out');
    return { role: b.getAttribute('role'), icons: [...b.querySelectorAll('.hk-icon')].filter(i => i.getClientRects().length).length, words: s.color === want,
        read: said?.textContent, seen: said ? Math.round(said.getBoundingClientRect().width) : null }; })()`);
ok(leftOut.role === 'menuitemcheckbox' && leftOut.icons === 0 && leftOut.words,
    `facets, three: left out, no ×, the words in the muted grey (${JSON.stringify(leftOut)})`);
// The strike seen in the pixels, the pointer away: the facet's words differ with its highlight taken
// off; its count is as it is with the facet off (a strike on the facet would reach it).
const romance = `document.querySelector('#f-genres [data-value="romance"]')`;
const facetPixels = async () => {
    await p.drawn();
    const shot = await p.send('Page.captureScreenshot', { format: 'png' });
    return p.js(`new Promise(done => { const i = new Image(); i.onload = () => {
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
        const b = ${romance}, n = b.querySelector('.hk-count').getBoundingClientRect(), r = b.getBoundingClientRect();
        const at = (x0, x1) => [...g.getImageData(Math.round(x0), Math.round(r.top), Math.max(1, Math.round(x1 - x0)), Math.round(r.height)).data].join(',');
        done(JSON.stringify({ words: at(r.left, n.left), count: at(n.left, n.right) }));
    }; i.src = 'data:image/png;base64,${shot.result.data}'; })`).then(JSON.parse);
};
await p.mouse('mouseMoved', 1, 1); await p.js(`document.getElementById('f-genres').focus()`);
const withStrike = await facetPixels();
await p.js(`(() => { window.hkStruck = CSS.highlights.get('hk-left-out'); CSS.highlights.delete('hk-left-out'); })()`);
const unhighlighted = await facetPixels();
await p.js(`CSS.highlights.set('hk-left-out', window.hkStruck)`);
await p.js(`document.getElementById('f-genres').out = []`); await settled();
const off = await facetPixels();
await p.js(`document.getElementById('f-genres').out = ['romance']`); await settled();
ok(withStrike.words !== unhighlighted.words && withStrike.count === off.count,
    `facets, three: left out, its words struck in the pixels and its count not (words ${withStrike.words === unhighlighted.words ? 'unstruck' : 'struck'}, count ${withStrike.count === off.count ? 'as when off' : 'changed'})`);
ok(leftOut.read === ', left out' && leftOut.seen <= 1, `facets, three: left out, its name read with ", left out", not seen (${JSON.stringify([leftOut.read, leftOut.seen])})`);
const tickedThree = await p.js(`(() => { const b = document.querySelector('#f-genres [data-value="fantasy"]'); return [getComputedStyle(b).color, [...b.querySelectorAll('.hk-icon')].filter(i => i.getClientRects().length).length]; })()`);
ok(JSON.stringify(tickedThree) === JSON.stringify([accentHere, 0]), `facets, three: ticked, the words in the accent, no ✓ or × (${tickedThree})`);
await p.js(`document.querySelector('#f-genres [data-value="drama"]').focus()`);
await p.key(' '); await settled(); await p.key('Enter'); await settled();
ok(await said() === 'f-genres said change: {"in":["fantasy"],"out":["romance","drama"]}', 'facets, three: Space and Enter go round as a press');
await p.key('Escape'); await settled();
const chipThree = await p.js(`(() => { const c = document.querySelector(${q(chip('f-genres'))}); return [c.textContent.trim(), c.dataset.tip]; })()`);
ok(JSON.stringify(chipThree) === JSON.stringify(['Genres · 3', 'Genres: Fantasy · left out: Drama, Romance']), `filter chip, three: counting both, the left out named after the ticked in its tooltip (${chipThree})`);
await p.click('hk-filter[menu="f-genres"] .hk-filter-clear'); await settled();
ok(await said() === 'f-genres said change: {"in":[],"out":[]}' && await p.js(`!document.getElementById('f-genres').hasAttribute('out') && document.querySelectorAll('#f-genres [aria-checked="mixed"]').length === 0`),
    'filter chip, three: its × clears the left out too');
await p.js(`document.getElementById('f-genres').facets = 'several'`); await settled();
ok(await p.js(`[...document.querySelectorAll('#f-genres .hk-menu-item')].every(b => b.getAttribute('role') === 'menuitemcheckbox' && b.getAttribute('aria-checked') === 'false' && !b.querySelector('.hk-facet-out'))`),
    'facets, three: set back to several, each a tick box, none left out');
await p.click(chip('f-creator')); await settled();
ok(await p.js(`document.activeElement === document.querySelector('#f-creator input')`), 'facets with a field: opened by the pointer, the field takes focus');
const w0 = (await rect('#f-creator')).w;
for (const k of 'an') await p.key(k);
await settled();
ok(Math.abs((await rect('#f-creator')).w - w0) < 0.5 && await p.js(`document.querySelectorAll('#f-creator .hk-menu-item').length`) === 8, 'facets with a field: the facets found taken as they come, the menu one width');
// The field over the facets is a field over a list (choosing.js): it keeps focus, ↓ ↑ choose.
const creatorKeys = () => p.js(`JSON.stringify((() => { const m = document.querySelector('#f-creator'), i = m.querySelector('input'), items = [...m.querySelectorAll('.hk-menu-item')];
    const chosen = items.filter(b => b.hasAttribute('data-hk-chosen')), bg = b => getComputedStyle(b).backgroundColor;
    const strong = (e => { e.style.background = 'var(--hairline-strong)'; m.append(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; })(document.createElement('i'));
    return { field: document.activeElement === i, typed: i.value, at: chosen.length === 1 ? items.indexOf(chosen[0]) : chosen.length ? 'many' : -1, n: items.length,
        facetShade: chosen.length ? bg(chosen[0]) === strong : null,
        named: chosen.length ? i.getAttribute('aria-activedescendant') === chosen[0].id : !i.hasAttribute('aria-activedescendant'), role: i.getAttribute('role'),
        shaded: items.filter(b => bg(b) !== 'rgba(0, 0, 0, 0)').map(b => items.indexOf(b)).join() }; })())`).then(JSON.parse);
await p.key('ArrowDown'); await settled();
const down1 = await creatorKeys();
ok(down1.field && down1.at === 0 && down1.named && down1.role === 'combobox' && down1.shaded === '0' && down1.facetShade && await shown('f-creator'),
    `facets with a field: ↓ chooses the first facet, shaded as under the pointer, the field keeping focus and naming it (${JSON.stringify(down1)})`);
await p.key('ArrowUp'); await settled();
const up1 = await creatorKeys();
await p.key('ArrowUp'); await settled();
const up2 = await creatorKeys();
ok(up1.field && up1.at === -1 && up1.named && up1.shaded === '' && JSON.stringify(up2) === JSON.stringify(up1), `facets with a field: ↑ from the first facet back to the field, none chosen; ↑ again nothing more (${JSON.stringify([up1, up2])})`);
for (let k = 0; k < 10; k++) await p.key('ArrowDown');
await settled();
const last = await creatorKeys();
ok(last.field && last.at === last.n - 1 && last.n === 8, `facets with a field: ↓ stays on the last facet, never wrapping (${JSON.stringify(last)})`);
await p.key(' '); await settled();
const retyped = await creatorKeys();
ok(retyped.field && retyped.at === -1 && retyped.typed === 'an ', `facets with a field: typing types, and starts over with none chosen (${JSON.stringify(retyped)})`);
await p.js(`document.querySelector('#f-creator input').dispatchEvent(new Event('change', { bubbles: true }))`); await settled();
const left = await creatorKeys();
ok(left.typed === 'an ' && left.n === 8 && await shown('f-creator'), `facets with a field: the field's own change reaches nothing (${JSON.stringify(left)})`);
const second = await p.js(`(() => { const r = document.querySelectorAll('#f-creator .hk-menu-item')[1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
await p.mouse('mouseMoved', second.x, second.y, 'none'); await settled();
const pointed = await creatorKeys();
await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
ok(pointed.field && pointed.at === 1 && pointed.named, `facets with a field: the pointer over a facet chooses it (${JSON.stringify(pointed)})`);
await p.key('Backspace'); await settled();
// Enter with none chosen picks nothing (the owner, 2026-11-23, item 13a): it leaves the field for
// the menu, open, no ring, typing typing nowhere; ↓ ↑ still choose, ↑ from the first back into the field.
const creatorLeft = () => p.js(`(() => { const m = document.querySelector('#f-creator'); return document.activeElement === m && m.hasAttribute('data-hk-quiet') && getComputedStyle(m).outlineStyle === 'none'; })()`);
await p.key('Enter'); await settled();
const leftMenu = { ...(await creatorKeys()), on: await creatorLeft(), open: await shown('f-creator') };
await p.key('x'); await p.key('ArrowDown'); await p.key('ArrowDown'); await settled();
const leftDown = { ...(await creatorKeys()), on: await creatorLeft() };
await p.key('ArrowUp'); await p.key('ArrowUp'); await settled();
const leftBack = await creatorKeys();
ok(leftMenu.on && leftMenu.open && leftMenu.at === -1 && leftMenu.typed === 'an' && leftMenu.n === 8 && leftDown.on && leftDown.at === 1 && leftDown.typed === 'an' && leftDown.shaded === '1'
    && leftBack.field && leftBack.at === -1 && leftBack.named,
    `facets with a field: Enter with none chosen picks nothing, the field left for the menu, open, no ring; typing types nowhere; ↓ ↑ still choose, ↑ from the first back into the field (${JSON.stringify({ leftMenu, leftDown, leftBack })})`);
await p.key('ArrowDown'); await p.key('Enter'); await settled();
ok(!await shown('f-creator') && await p.js(`document.querySelector(${q(chip('f-creator'))}).textContent.trim()`) === 'Blue Lantern', 'facets with a field: a facet picked from the keyboard sets the chip');
await p.click(chip('f-creator')); await settled();
ok(await p.js(`document.querySelector('#f-creator .hk-menu-item')?.getAttribute('aria-checked')`) === 'true', 'facets with a field: reopened, the picked one first, ticked');
await p.key('Escape'); await settled();
await p.click('hk-filter[menu="f-creator"] .hk-filter-clear'); await settled();
// A facet menu's insets (INTERFACE.md, the owner's word at the search review's pictures): what is
// seen 12 from the panel's sides (the words, the count, a slider) and as far
// from its top as from its bottom, 18 where rows are (to the words' cap height and baseline), a
// field at the head the head itself (H9). Measured inside the panel's line, in whole pixels.
const insetsOf = id => p.js(`(() => {
    const m = document.getElementById(${q(id)}), pr = m.getBoundingClientRect(), c = document.createElement('canvas').getContext('2d');
    const box = { l: pr.left + m.clientLeft, t: pr.top + m.clientTop, r: pr.left + m.clientLeft + m.clientWidth, b: pr.top + m.clientTop + m.clientHeight };
    const words = e => { const n = [...e.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()) ?? e.querySelector('.hk-fit-shown')?.firstChild, r = document.createRange(); r.selectNodeContents(n);
        const s = getComputedStyle(n.parentElement); c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; const t = c.measureText('H'), w = r.getBoundingClientRect();
        return { left: w.left, right: w.right, top: w.top + t.fontBoundingBoxAscent - t.actualBoundingBoxAscent, bottom: w.top + t.fontBoundingBoxAscent }; };
    const seen = [...m.querySelectorAll(':scope > *, :scope > .hk-menu-columns > *, :scope > .hk-menu-list > *')].filter(e => e.getClientRects().length && !e.matches('.hk-menu-columns, .hk-menu-list, label.hk-search')).map(e => {
        if (e.matches('hk-slider')) return e.querySelector('input[type="range"]').getBoundingClientRect();
        const w = words(e), count = e.querySelector('.hk-count');
        return { left: w.left, right: count ? count.getBoundingClientRect().right : w.right, top: w.top, bottom: w.bottom };
    });
    const r = v => Math.round(v), out = { sides: [r(Math.min(...seen.map(s => s.left)) - box.l), r(box.r - Math.max(...seen.map(s => s.right)))], top: r(seen[0].top - box.t), bottom: r(box.b - seen.at(-1).bottom) };
    // A field at the head (H9) is the head: the panel's width from its top, 40 high, no box but the
    // hairline under it; its icon where the facets' words stand, the line 6 over the first facet.
    const field = m.querySelector(':scope > label.hk-search');
    if (field) {
        const f = field.getBoundingClientRect(), i = field.querySelector('input'), s = getComputedStyle(i), icon = field.querySelector(':scope > .hk-icon').getBoundingClientRect();
        const colour = v => { const probe = document.createElement('span'); probe.style.color = 'var(' + v + ')'; m.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; };
        const focused = document.activeElement === i;
        const first = m.querySelector('.hk-menu-item, .hk-menu-head');
        out.field = { sides: [r(f.left - box.l), r(box.r - f.right)], top: r(f.top - box.t), height: r(i.getBoundingClientRect().height),
            edges: [s.borderTopWidth, s.borderLeftWidth, s.borderRightWidth].join(' '), under: s.borderBottomWidth + ' ' + (s.borderBottomColor === colour(focused ? '--outline' : '--hairline-strong')), focused,
            ground: s.backgroundColor, icon: r(icon.left - box.l) - out.sides[0], clear: r(box.r - field.querySelector('.hk-search-clear .hk-icon').getBoundingClientRect().right) - out.sides[1], toFacets: first ? r(first.getBoundingClientRect().top - f.bottom) : null };
    }
    return JSON.stringify(out); })()`);
const insets = {};
for (const id of ['f-type', 'f-genres', 'f-creator', 'f-length']) {
    await middle(chip(id)); await p.click(chip(id)); await settled();
    if (id === 'f-creator') { for (const k of 'an') await p.key(k); await settled(); }
    insets[id] = JSON.parse(await insetsOf(id));
    if (id === 'f-type') {
        // A facet under the pointer: shaded at the hairline's strength, rounded, 6 in from the panel's sides.
        const b = await rect('#f-type [data-value="manga"]');
        await p.mouse('mouseMoved', b.l + b.w / 2, b.t + b.h / 2); await settled();
        insets.hover = JSON.parse(await p.js(`(() => { const m = document.getElementById('f-type'), b = m.querySelector('[data-value="manga"]'), s = getComputedStyle(b), probe = document.createElement('span'); probe.style.backgroundColor = 'var(--hairline-strong)'; document.body.append(probe);
            const strong = getComputedStyle(probe).backgroundColor; probe.remove(); const r = b.getBoundingClientRect(), pr = m.getBoundingClientRect();
            return JSON.stringify({ strong: s.backgroundColor === strong, rounded: parseFloat(s.borderTopLeftRadius) > 0, sides: [Math.round(r.left - pr.left - m.clientLeft), Math.round(pr.left + m.clientLeft + m.clientWidth - r.right)] }); })()`));
        await p.mouse('mouseMoved', 5, 5);
    }
    await p.key('Escape'); await settled();
}
const rows = JSON.stringify({ sides: [12, 12], top: 18, bottom: 18 });
ok(JSON.stringify(insets['f-type']) === rows && JSON.stringify(insets['f-length']) === rows,
    `facet menu insets: picking one, 12 from the sides, 18 from top and bottom, the slider's too (Type ${JSON.stringify(insets['f-type'])}, Length ${JSON.stringify(insets['f-length'])})`);
ok(JSON.stringify(insets['f-genres']) === rows, `facet menu insets: picking several, the words 12 from the side as picking one's, the grey head 18 from the top (${JSON.stringify(insets['f-genres'])})`);
const headField = { sides: [0, 0], top: 0, height: 40, edges: '0px 0px 0px', under: '1px true', focused: true, ground: 'rgba(0, 0, 0, 0)', icon: 0, clear: 0, toFacets: 6 };
ok(JSON.stringify(insets['f-creator']) === JSON.stringify({ sides: [12, 12], top: insets['f-creator'].top, bottom: 18, field: headField }),
    `facet menu insets: the field the menu's head, the panel's width from its top, 40 high, no box, the hairline under it in the outline's while it holds the focus, its icon where the facets' words start and its × where their counts end, the facets 6 under it, its grey foot 18 from the bottom (${JSON.stringify(insets['f-creator'])})`);
ok(JSON.stringify(insets.hover) === JSON.stringify({ strong: true, rounded: true, sides: [6, 6] }), `facet menu: a facet under the pointer at the hairline's strength, rounded, 6 in (${JSON.stringify(insets.hover)})`);
await p.click('hk-filter[menu="f-creator"] > .hk-chip'); await settled();
await p.js(`(() => { const i = document.querySelector('#f-creator input'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
await p.key('Escape'); await settled();
// A value of one's own under the facets: a facet whose words follow the slider under it, the
// slider set in to the facets' words, ending with their counts, no value box, no reset.
const own = '#f-length [data-own]', range = '#f-length hk-slider input[type="range"]';
const ownState = () => p.js(`(() => { const m = document.getElementById('f-length'), b = m.querySelector('[data-own]');
    return JSON.stringify({ words: b.querySelector('hk-fit .hk-fit-shown')?.textContent, value: b.dataset.value, ticked: b.getAttribute('aria-checked'), count: b.querySelector('.hk-count').textContent,
        chip: document.querySelector(${q(chip('f-length'))}).textContent.trim(), tip: document.querySelector(${q(chip('f-length'))}).dataset.tip ?? '', open: m.matches(':popover-open') }); })()`);
const st = (words, value, ticked, count, chipWords, open = true) => JSON.stringify({ words, value, ticked, count, chip: chipWords, tip: chipWords === 'Length' ? '' : 'Length: ' + chipWords, open });
const leaving = n => String(Math.round(200 * (1 - n / 300) ** 1.5));
await p.click(chip('f-length')); await eased();
const lookOfOwn = `(() => { const m = document.getElementById('f-length'), b = m.querySelector('[data-own]'), s = m.querySelector('hk-slider');
    const preset = m.querySelector('[data-value="50"]'), t = document.createRange(); t.selectNodeContents([...preset.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()));
    const r = s.querySelector('input[type="range"]').getBoundingClientRect(), count = preset.querySelector('.hk-count').getBoundingClientRect();
    return JSON.stringify({ items: m.items.length, tick: !!b.querySelector(':scope > .hk-facet-tick'), from: Math.round(r.left - t.getBoundingClientRect().left), to: Math.round(r.right - count.right),
        boxAndReset: [...s.querySelectorAll('hk-reset, .hk-slider-value')].filter(e => e.getClientRects().length).length }); })()`;
const ownLook = await p.js(lookOfOwn);
ok(ownLook === JSON.stringify({ items: 4, tick: false, from: 0, to: 0, boxAndReset: 0 }), `own value: in a pick-one menu a facet with no tick room, the slider no item, set in to the words and ending with the counts, no box or reset (${ownLook})`);
// The menu's facets set to several from a script: no ✓'s room comes (H9), the slider still set in to the words;
// the items redrawn as tick boxes, which is all that shows the change was heard (missed, the H9 gate, 12-16).
const rolesOfOwn = `[...new Set(document.getElementById('f-length').items.map(b => b.getAttribute('role')))].join()`;
await p.js(`document.getElementById('f-length').facets = 'several'`); await settled();
const ownSeveral = await p.js(lookOfOwn), rolesSeveral = await p.js(rolesOfOwn);
await p.js(`document.getElementById('f-length').facets = 'one'`); await settled();
const rolesOne = await p.js(rolesOfOwn);
ok(ownSeveral === JSON.stringify({ items: 4, tick: false, from: 0, to: 0, boxAndReset: 0 }) && await p.js(lookOfOwn) === ownLook && rolesSeveral === 'menuitemcheckbox' && rolesOne === 'menuitemradio',
    `own value: picking several, no ✓'s room and the slider still set in to the words, its items tick boxes; set back to one, as it was (${ownSeveral}; ${rolesSeveral} → ${rolesOne})`);
ok(await ownState() === st('75+ chapters', 'own:75', 'false', '130', 'Length'), `own value: the facet's words and value from the slider's (${await ownState()})`);
// Dragged, the words and the count follow, nothing picked yet; let go, it is picked, the menu open.
const said0 = await said(), track = await rect(range), y = track.t + track.h / 2, x0 = track.l + 8 + (track.w - 16) * 74 / 299;
await p.mouse('mouseMoved', x0, y, 'none'); await p.mouse('mousePressed', x0, y);
await p.mouse('mouseMoved', x0 + 60, y, 'left', { buttons: 1 }); await settled();
const sliding = JSON.parse(await ownState()), n1 = Number((sliding.words ?? '').split('+')[0]);
ok(n1 > 75 && sliding.value === 'own:' + n1 && sliding.count === leaving(n1) && sliding.chip === 'Length' && await said() === said0,
    `own value: dragged, the words and count follow (slide), nothing said yet (${JSON.stringify(sliding)})`);
await p.mouse('mouseReleased', x0 + 60, y); await settled();
ok(await ownState() === st(`${n1}+ chapters`, 'own:' + n1, 'true', leaving(n1), `${n1}+ chapters`) && await said() === `f-length said change: ["own:${n1}"]`,
    `own value: let go, it is picked, the menu left open, the chip naming it (${await ownState()})`);
// Set, and moved again: the facet stays ticked, the chip names what is picked until it is let go.
await p.js(`(() => { const r = document.querySelector(${q(range)}); r.value = 250; r.dispatchEvent(new Event('input', { bubbles: true })); })()`); await settled();
ok(await ownState() === st('250+ chapters', 'own:250', 'true', leaving(250), `${n1}+ chapters`), `own value: moved after it is set, still ticked, the chip as picked (${await ownState()})`);
await p.js(`document.querySelector(${q(range)}).dispatchEvent(new Event('change', { bubbles: true }))`); await settled();
ok(await said() === 'f-length said change: ["own:250"]', 'own value: the move picked once it ends');
// Keys: ←→ move it and pick; ↑↓ step off it; Home and End on it move it.
await p.key('ArrowRight'); await settled();
ok(await said() === 'f-length said change: ["own:251"]' && await focused() === 'At least this many chapters', 'own value: → moves the slider and picks, focus kept on it');
await p.key('ArrowUp'); await settled();
ok(await focused() === 'own:251', 'own value: ↑ from the slider to its facet');
await p.key('ArrowDown'); await settled();
const onSlider = await focused();
await p.key('ArrowDown'); await settled();
ok(onSlider === 'At least this many chapters' && await focused() === '50', `own value: ↓ from its facet to the slider, ↓ again round to the first facet (${onSlider})`);
await p.key('End'); await settled(); await p.key('Home'); await settled();
ok(await said() === 'f-length said change: ["own:1"]' && (await ownState()).includes('"words":"1+ chapters"'), 'own value: End reaches the slider, Home on it moves it to its start');
// Picked again it is cleared; picked unset, it picks the value slid, as a facet does.
await p.key('ArrowUp'); await settled(); await p.key('Enter'); await settled();
ok(await ownState() === st('1+ chapters', 'own:1', 'false', leaving(1), 'Length', false) && await said() === 'f-length said change: []', `own value: picked again, it is cleared (${await ownState()})`);
await p.click(chip('f-length')); await settled();
await p.click(own); await settled();
ok(await ownState() === st('1+ chapters', 'own:1', 'true', leaving(1), '1+ chapters', false), `own value: picked, the value slid, the menu closed as a pick does (${await ownState()})`);
await p.click('hk-filter[menu="f-length"] .hk-filter-clear'); await settled();
ok(await said() === 'f-length said change: []' && (await ownState()).includes('"ticked":"false"'), 'own value: the chip\'s × clears it');
// Set by the app: the slider moved there, nothing said; the menu one width whatever the value.
await p.click(chip('f-length')); await settled();
const said1 = await said(), widths = [];
for (const n of [1, 120, 288, 300]) { await p.js(`document.getElementById('f-length').values = ['own:${n}']`); await settled(); widths.push(await p.js(`document.querySelector('#f-length [data-own] > hk-fit')?.getBoundingClientRect().width ?? -1`)); }
ok(await p.js(`document.querySelector('#f-length hk-slider').getAttribute('value')`) === '300' && (await ownState()).includes('"words":"300+ chapters"') && await said() === said1,
    'own value: the menu\'s value set to own:300 moves the slider there, saying nothing');
ok(widths[0] > 0 && widths.every(w => Math.abs(w - widths[0]) < 0.5), `own value: its words one width at 1, 120, 288 and 300, so the menu keeps its own (${widths.map(w => Number(w).toFixed(1))})`);
// Picked while its slider stands away from the value picked (moved, not let go): cleared, as ticked.
await p.js(`(() => { const r = document.querySelector(${q(range)}); r.value = 200; r.dispatchEvent(new Event('input', { bubbles: true })); })()`); await settled();
await p.click(own); await settled();
ok(await p.js(`document.getElementById('f-length').values.length`) === 0 && !await shown('f-length'), 'own value: picked while moved off the value set, it is cleared, as its tick says');
// With a field at the menu's head too, the slider takes focus as ↓ reaches it; ↑ from it back to the
// field, its facet chosen; ↓ on it, the last, stays.
await p.js(`document.getElementById('f-length').insertAdjacentHTML('afterbegin', '<label class="hk-search hk-pill" id="f-length-field"><input type="search" aria-label="Find a length"></label>')`); await settled();
await p.click(chip('f-length')); await settled();
const lengthKeys = () => p.js(`JSON.stringify((() => { const m = document.getElementById('f-length'), i = m.querySelector('#f-length-field input'), c = m.querySelector('[data-hk-chosen]');
    return { field: document.activeElement === i, slider: document.activeElement === document.querySelector(${q(range)}), chosen: c ? (c.dataset.value ?? 'own') : null }; })())`).then(JSON.parse);
for (let k = 0; k < 4; k++) await p.key('ArrowDown');
const onOwn = await lengthKeys();
await p.key('ArrowDown'); await settled();
const toSlider = await lengthKeys();
await p.key('ArrowDown'); await settled();
const stays = await lengthKeys();
await p.key('ArrowUp'); await settled();
const backFrom = await lengthKeys();
await p.key('Escape'); await settled();
await p.js(`document.getElementById('f-length-field').remove()`); await settled();
ok(onOwn.field && onOwn.chosen?.startsWith('own') && toSlider.slider && toSlider.chosen === null && stays.slider && backFrom.field && backFrom.chosen?.startsWith('own'),
    `own value with a field: ↓ to the slider takes focus, none chosen; ↓ on it stays; ↑ back to the field, its facet chosen (${JSON.stringify([onOwn, toSlider, stays, backFrom])})`);
// What a facet menu holds says change of its own: no listener on the menu hears it, even one added
// before the menu's own (as a framework adds its listener before the element is in the page).
const heardFirst = await p.js(`(() => { const m = document.createElement('hk-menu'); m.id = 'f-early'; m.setAttribute('facets', 'one');
    m.innerHTML = '<label class="hk-search"><input type="search"></label><button data-value="a">A<span class="hk-count"></span></button>';
    const heard = []; m.addEventListener('change', e => heard.push(e.target === m ? 'menu' : 'held')); document.body.append(m);
    m.querySelector('input').dispatchEvent(new Event('change', { bubbles: true })); m.querySelector('button').click(); m.remove(); return heard.join(); })()`);
ok(heardFirst === 'menu', `facets: what the menu holds says change unheard on the menu, by a listener added first too; a pick still heard (${heardFirst})`);
// A menu's items are its own buttons: a slider it holds keeps its reset arrow to itself.
const held = await p.js(`(async () => { const m = document.createElement('hk-menu'); m.id = 'f-held'; m.setAttribute('facets', 'one');
    m.innerHTML = '<button data-value="a">A<span class="hk-count"></span></button><hk-slider min="1" max="9" value="3" default="5"></hk-slider><button data-value="b">B<span class="hk-count"></span></button>';
    document.body.append(m); await new Promise(r => setTimeout(r, 50));
    const reset = m.querySelector('hk-slider button'), out = { items: m.items.length, resetItem: m.items.includes(reset), tickRoom: !!reset?.querySelector('.hk-facet-tick'), role: reset?.getAttribute('role') ?? '' };
    m.remove(); return JSON.stringify(out); })()`);
ok(held === JSON.stringify({ items: 2, resetItem: false, tickRoom: false, role: '' }), `menu: its items its own buttons, not a held slider's reset arrow (${held})`);
// The properties a framework sets, taken as their attributes (one set before the element is in the page).
const props = await p.js(`(() => { const f = document.createElement('hk-filter'); f.setAttribute('label', 'Type'); f.menu = 'f-type'; document.body.append(f);
    const d = document.createElement('hk-sort-direction'); d.order = 'descending'; document.body.append(d);
    const m = document.createElement('hk-menu'); m.facets = 'several'; m.values = ['x'];
    const out = { filter: f.getAttribute('menu'), opens: f.querySelector('.hk-chip').dataset.menu, direction: d.getAttribute('order'), facets: m.getAttribute('facets'), value: m.getAttribute('value') };
    f.remove(); d.remove(); return JSON.stringify(out); })()`);
ok(props === JSON.stringify({ filter: 'f-type', opens: 'f-type', direction: 'descending', facets: 'several', value: 'x' }), `properties: menu, order, facets and values set as their attributes (${props})`);

// --- A field's focus: its grey border, not the ring as well ---------------------------------------
await p.click('#folder-field input'); await settled();
ok(await p.js(`getComputedStyle(document.querySelector('#folder-field input')).outlineStyle`) === 'none', 'field: focused, its border alone, no ring');
await p.click('[data-dialog="d-rename"]'); await settled();
ok(await p.js(`getComputedStyle(document.activeElement).outlineStyle`) === 'none', 'field: in a dialog too');
await p.key('Escape'); await settled();
ok(await focused() === 'd-rename' && await ring('[data-dialog="d-rename"]') === 'none', 'dialog: opened by the pointer, its button gets focus back without the ring');
await p.key('Enter'); await settled();
ok(await p.js(`document.getElementById('d-rename').open`), 'dialog: Enter on its button opens it');
await p.key('Escape'); await settled();
ok(await focused() === 'd-rename' && await ring('[data-dialog="d-rename"]') === 'none', 'dialog: opened by a key, its button gets focus back without the ring too');

// --- A dialog opened by the pointer with a text field focused (H9) ----------------------------------
// The press leaves focus in the field (its mousedown prevented, as a toolbar's button does), and the
// browser then rings the dialog's first control, taking the field's typing for a keyboard's focus.
{
await p.js(`(() => { const box = document.createElement('div'); box.id = 'still-field'; box.style.cssText = 'position: fixed; top: 8px; left: 8px; z-index: 5';
    box.innerHTML = '<button data-dialog="d-delete">Delete</button><button data-dialog="d-keys">Keys</button><button data-dialog="d-icon">Icon</button><button data-dialog="d-rename">Rename</button>';
    box.addEventListener('mousedown', e => e.preventDefault());
    const d = document.createElement('dialog'); d.className = 'hk-dialog'; d.id = 'd-icon';
    d.innerHTML = '<div class="hk-dialog-body"><button class="hk-icon-button" aria-label="Copy"></button> Its words, as long as a line <button class="hk-icon-button" aria-label="Paste"></button></div>';
    document.body.append(box, d);
    // Each tooltip as it comes: the dialog opening under a still pointer says pointerover, which takes one away again.
    window.tips = []; window.tipsSeen = new MutationObserver(() => { const t = document.querySelector('.hk-tooltip.shown'); if (t) tips.push(t.textContent); });
    tipsSeen.observe(document.body, { subtree: true, childList: true, attributeFilter: ['class'] }); })()`);
await settled();
/** Opens `id` by the pointer (focus in a field before) or by Enter on its button; its first control's look; closed again. */
const firstLook = async (id, byKey) => {
    const button = `#still-field [data-dialog="${id}"]`;
    await p.click('#folder-field input'); await settled();
    if (byKey) { await p.js(`document.querySelector(${q(button)}).focus()`); await p.js('void (tips.length = 0)'); await p.key('Enter'); } else { await p.js('void (tips.length = 0)'); await p.click(button); }
    await eased();
    const look = await p.js(`(() => { const a = document.activeElement, s = getComputedStyle(a);
        return { in: a.closest('dialog')?.id ?? null, ring: s.outlineStyle, border: s.borderColor, tip: tips[0] ?? null }; })()`);
    await p.key('Escape'); await settled();
    return look;
};
const pointed = [await firstLook('d-delete'), await firstLook('d-keys'), await firstLook('d-icon')];
ok(pointed.map(l => l.in).join() === 'd-delete,d-keys,d-icon' && pointed.every(l => l.ring === 'none'),
    `dialog: opened by the pointer from a text field, its first control has no ring, with a head or without (${JSON.stringify(pointed)})`);
ok(pointed[2].in === 'd-icon' && pointed.every(l => l.tip === null), `dialog: opened so, an icon button first in it shows no tooltip (${JSON.stringify(pointed.map(l => l.tip))})`);
const keyed = [await firstLook('d-delete', true), await firstLook('d-icon', true)];
ok(keyed[0].in === 'd-delete' && keyed.every(l => l.ring === 'solid') && keyed[1].tip === 'Copy', `dialog: opened by a key, its first control has the ring, an icon button its tooltip too (${JSON.stringify(keyed)})`);
const fields = [await firstLook('d-rename'), await firstLook('d-rename', true)];
await p.click('#still-field [data-dialog="d-rename"]'); await settled();
await p.js(`document.querySelector('#d-rename [data-close]').focus()`); await eased();
const unfocused = await p.js(`getComputedStyle(document.querySelector('#rename-field input')).borderColor`);
await p.key('Escape'); await settled();
ok(fields.every(l => l.in === 'd-rename') && fields[0].border === fields[1].border && fields[0].border !== unfocused, `dialog: opened by the pointer, a text field first in it keeps its focused border (${JSON.stringify({ fields, unfocused })})`);
// The pointer at rest where the dialog opens: the browser says it goes over the dialog, though it never moved.
const tipNow = () => p.js(`document.querySelector('.hk-tooltip.shown')?.textContent ?? null`);
await p.js(`window.oversIn = 0; document.getElementById('d-icon').addEventListener('pointerover', () => oversIn++)`);
const underPointer = async () => {
    await p.mouse('mouseMoved', 700, 450, 'none'); await settled();
    await p.js(`document.querySelector('#still-field [data-dialog="d-icon"]').focus(); oversIn = 0`); await p.key('Enter');
    const told = await until('oversIn > 0'); await eased();
    return { told, tip: await tipNow() };
};
const rested = await underPointer();
await p.mouse('mouseMoved', 701, 450, 'none'); await settled();
const movedTip = await tipNow();
ok(rested.told && rested.tip === 'Copy' && movedTip === null, `dialog: opened by a key under a resting pointer, its first control keeps its tooltip until the pointer itself moves (${JSON.stringify({ ...rested, movedTip })})`);
await p.key('Escape'); await settled();
await underPointer();
const pasteAt = await p.centre('#d-icon [aria-label="Paste"]');
await p.mouse('mouseMoved', pasteAt.x, pasteAt.y, 'none');
const pasteTip = await until(`document.querySelector('.hk-tooltip.shown')?.textContent === 'Paste'`, 1500);
ok(pasteTip, `dialog: the pointer moved from there on to another icon button brings that one's tooltip (${await tipNow()})`);
await p.key('Escape'); await settled();
const before = await underPointer();
await p.js(`document.getElementById('d-icon').remove()`); await settled();
const takenOff = await tipNow();
ok(before.tip === 'Copy' && takenOff === null, `dialog: taken off by the app, its first control's tooltip goes with it, the pointer still at rest (${before.tip}; ${takenOff})`);
await p.js(`tipsSeen.disconnect(); document.getElementById('still-field').remove()`);
}

// --- Where there is room --------------------------------------------------------------------------
await p.js(`(() => { const b = document.createElement('button'); b.id = 'corner'; b.className = 'hk-button'; b.dataset.menu = 'm-row'; b.textContent = 'Corner';
    Object.assign(b.style, { position: 'fixed', right: '30px', bottom: '10px', zIndex: 900 }); document.body.append(b);
    const r = document.createElement('div'); r.id = 'corner-row'; r.dataset.contextMenu = 'm-row';
    Object.assign(r.style, { position: 'fixed', right: '0', bottom: '0', width: '60px', height: '60px', zIndex: 900 }); document.body.append(r); })()`);
await p.click('#corner'); await eased();
const up = await rect('#m-row'), corner = await rect('#corner');
ok(up.b <= corner.t && Math.abs(up.r - corner.r) < 1 && await inWindow(up), 'room: near the bottom right it opens upwards, its end on the button\'s end');
await p.key('Escape'); await settled();
const vw = await p.js('document.documentElement.clientWidth'), vh = await p.js('innerHeight');
await p.clickAt(vw - 40, vh - 40, "right"); await eased();
const turned = await rect('#m-row');
ok(await shown('m-row') && await inWindow(turned) && Math.abs(turned.r - (vw - 40)) < 1 && Math.abs(turned.b - (vh - 40)) < 1, 'room: a right-click in the corner turns the menu left and up, inside the window');
await p.key('Escape'); await settled();
await p.js(`document.getElementById('corner').remove(); document.getElementById('corner-row').remove()`);

// --- The scrollbar --------------------------------------------------------------------------------
const area = '#scroll-area', bar = '#scroll-area + hk-scrollbar';
await p.centre(area);
ok(await p.js(`(() => { const a = document.querySelector(${q(area)}); return a.clientWidth === a.parentElement.clientWidth; })()`), 'scrollbar: the box keeps its whole width, the bar over its edge');
ok(await p.js(`!document.querySelector(${q(bar)}).hidden`) && await p.js(`document.querySelector('#scroll-short + hk-scrollbar').hidden`), 'scrollbar: shown with something to scroll, absent with nothing');
// A box taken out of sight (a row's sub-rows closed) and back: its bar's hidden never written, so
// no :has() over [hidden] is set off (H7: a box not drawn read 0 of 0 and turned it each time).
await p.js(`(() => { const b = document.querySelector('#scroll-short + hk-scrollbar'); window.barWrites = 0;
    new MutationObserver(rs => { window.barWrites += rs.length; }).observe(b, { attributes: true, attributeFilter: ['hidden'] });
    b.parentElement.style.display = 'none'; })()`);
await settled();
await p.js(`document.querySelector('#scroll-short').parentElement.style.display = ''`);
await settled();
ok(await p.js(`window.barWrites === 0 && document.querySelector('#scroll-short + hk-scrollbar').hidden`), `scrollbar: a box hidden and shown again leaves its bar's hidden unwritten (${await p.js('window.barWrites')} writes)`);
// A bar in place a frame before its box, or beside a box not drawn, knows nothing of what it
// scrolls yet: until its first measure it draws no arrows (Agora, 12-10: they flashed on boxes with
// nothing to scroll). Each frame is read once painted, in a task of its own after it.
const firstFrames = JSON.parse(await p.js(`(async () => {
    const line = '<div class="kp-line">Chapter</div>', seen = {};
    const frame = () => new Promise(r => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }));
    for (const [name, lines, own, late] of [['short', 2, '', true], ['long', 60, '', true], ['long, no arrows', 60, 'no-arrows', true], ['not drawn', 60, '', false]]) {
        const host = document.createElement('div');
        host.innerHTML = '<div class="hk-scroll kp-scroll"><div class="hk-scroll-area">' + line.repeat(lines) + '</div><hk-scrollbar ' + own + '></hk-scrollbar></div>';
        const box = host.firstChild, area = box.firstChild, bar = box.lastChild, look = [];
        if (late) area.remove(); else { area.style.display = 'none'; box.style.height = '100px'; }
        // Put in from inside a frame, so the bar's second look comes a painted frame later.
        requestAnimationFrame(() => { document.querySelector('#scroll-area').closest('.kp-controls').append(host); if (late) box.prepend(area); });
        for (let i = 0; i < 4; i++) {
            await frame();
            look.push((bar.querySelector('.hk-scroll-arrow')?.checkVisibility() ? 'arrows' : 'none') + (bar.querySelector('.hk-scroll-handle')?.getBoundingClientRect().height ? ' and handle' : ''));
        }
        host.remove();
        seen[name] = look;
    }
    return JSON.stringify(seen);
})()`));
const framesOf = name => firstFrames[name].join(', ');
ok(firstFrames.short.every(f => f === 'none') && firstFrames['not drawn'].every(f => f === 'none') && firstFrames.long.every(f => f !== 'arrows'),
    `scrollbar: no arrows before its first measure (nothing to scroll: ${framesOf('short')}; its box not drawn: ${framesOf('not drawn')}; something to scroll: ${framesOf('long')})`);
ok(firstFrames.long.at(-1) === 'arrows and handle' && firstFrames['long, no arrows'].at(-1) === 'none and handle',
    `scrollbar: measured, it has its arrows, or none when told no-arrows (${framesOf('long')}; ${framesOf('long, no arrows')})`);
const hRect = await rect(bar + ' .hk-scroll-handle'), tRect = await rect(bar + ' .hk-scroll-track');
const expect = await p.js(`(() => { const a = document.querySelector(${q(area)}); return Math.max(36, a.clientHeight / a.scrollHeight * ${tRect.h}); })()`);
ok(Math.abs(hRect.h - expect) < 1, 'scrollbar: the handle as long as the part in sight');
const down = await p.centre(bar + ' .hk-scroll-arrow.down');
await p.mouse('mouseMoved', down.x, down.y, 'none'); await p.mouse('mousePressed', down.x, down.y); await p.mouse('mouseReleased', down.x, down.y); await settled();
ok(await p.js(`document.querySelector(${q(area)}).scrollTop`) === 48, 'scrollbar: an arrow steps 48 px');
const h0 = await rect(bar + ' .hk-scroll-handle');
const from = { x: h0.l + h0.w / 2, y: h0.t + h0.h / 2 };
await p.mouse('mouseMoved', from.x, from.y, 'none'); await p.mouse('mousePressed', from.x, from.y);
await p.mouse('mouseMoved', from.x, from.y + 40); await p.mouse('mouseReleased', from.x, from.y + 40); await settled();
const dragged = await p.js(`(() => { const a = document.querySelector(${q(area)}); return a.scrollTop; })()`);
const wantDrag = await p.js(`(() => { const a = document.querySelector(${q(area)}); const t = document.querySelector(${q(bar + ' .hk-scroll-track')}).clientHeight;
    const h = Math.max(36, a.clientHeight / a.scrollHeight * t); return 48 + 40 / (t - h) * (a.scrollHeight - a.clientHeight); })()`);
ok(Math.abs(dragged - wantDrag) < 2, `scrollbar: dragging the handle moves the box with it (${Math.round(dragged)} for ${Math.round(wantDrag)})`);
const before = dragged, client = await p.js(`document.querySelector(${q(area)}).clientHeight`);
const t1 = await rect(bar + ' .hk-scroll-track');
// The box glides there frame by frame, with nothing in the page to say it has ended: waited for by its place.
const pagedTo = Math.min(before + client * 0.9, await p.js(`(() => { const a = document.querySelector(${q(area)}); return a.scrollHeight - a.clientHeight; })()`));
await p.clickAt(t1.l + t1.w / 2, t1.b - 4); await until(`Math.abs(document.querySelector(${q(area)}).scrollTop - ${pagedTo}) < 2`); await settled();
const paged = await p.js(`document.querySelector(${q(area)}).scrollTop`);
ok(Math.abs(paged - pagedTo) < 2, 'scrollbar: a click on the track moves a screen towards it');
// The hand on it, said to the app (a reader holds its work back meanwhile, H9): each part pressed and
// let go, then a press taken from it, as a touch the browser turns into its own scroll is.
{
await p.js(`(() => { window.holds = []; document.addEventListener('hold', window.heardHold = e => window.holds.push(e.target.localName + ' ' + e.detail.value)); })()`);
const holdsNow = async () => JSON.parse(await p.js(`JSON.stringify(window.holds.splice(0))`));
const said = {};
for (const [part, at] of [['handle', ' .hk-scroll-handle'], ['track', ' .hk-scroll-track'], ['arrow', ' .hk-scroll-arrow.up']]) {
    const r = await rect(bar + at), x = r.l + r.w / 2, y = part === 'track' ? r.t + 4 : r.t + r.h / 2;
    await p.mouse('mouseMoved', x, y, 'none'); await p.mouse('mousePressed', x, y);
    const taken = await holdsNow();
    await p.mouse('mouseReleased', x, y); await settled();
    said[part] = [...taken, 'let go', ...await holdsNow()].join(', ');
}
ok(Object.values(said).every(s => s === 'hk-scrollbar true, let go, hk-scrollbar false'), `scrollbar: hold said as the hand takes its handle, track or arrow and as it lets go (${JSON.stringify(said)})`);
// The track's press glides on after the hand: at rest once three looks find the box in one place.
await until(`(() => { const t = document.querySelector(${q(area)}).scrollTop; window.looks = window.lookedAt === t ? (window.looks ?? 0) + 1 : 0; window.lookedAt = t; return window.looks >= 2; })()`);
const stood = await p.js('window.lookedAt');
const taken = await rect(bar + ' .hk-scroll-handle');
await p.mouse('mouseMoved', taken.l + taken.w / 2, taken.t + taken.h / 2, 'none'); await p.mouse('mousePressed', taken.l + taken.w / 2, taken.t + taken.h / 2);
await p.js(`void dispatchEvent(new PointerEvent('pointercancel'))`);
await p.mouse('mouseMoved', taken.l + taken.w / 2, taken.t + taken.h / 2 + 40);
const cancelled = { said: (await holdsNow()).join(', '), dragging: await p.js(`document.querySelector(${q(bar)}).classList.contains('dragging')`), moved: await p.js(`document.querySelector(${q(area)}).scrollTop`) - stood };
await p.mouse('mouseReleased', taken.l + taken.w / 2, taken.t + taken.h / 2 + 40); await settled();
ok(cancelled.said === 'hk-scrollbar true, hk-scrollbar false' && !cancelled.dragging && cancelled.moved === 0 && (await holdsNow()).length === 0,
    `scrollbar: a press taken from the hand lets go, once, and the handle no longer follows (${JSON.stringify(cancelled)})`);
await p.js(`document.removeEventListener('hold', window.heardHold)`);
// A page filled in steps (H9): its draws, each a layout, counted over five batches of changes that
// leave every size as it was; then lines written inside a frame into a box with nothing to scroll, whose
// bar then comes, its handle read once it is painted (in a long box it stands at its least either way).
const draws = JSON.parse(await p.js(`(async () => {
    const area = document.querySelector(${q(area)}), bar = document.querySelector(${q(bar)}), line = area.firstElementChild;
    const painted = () => new Promise(r => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }));
    await painted(); await painted();
    let n = 0;
    bar.draw = function () { n++; Object.getPrototypeOf(this).draw.call(this); };
    for (let i = 0; i < 5; i++) { const s = document.createElement('span'); line.append(s); await Promise.resolve(); s.remove(); await Promise.resolve(); }
    const before = n;
    await painted(); await painted();
    const after = n;
    delete bar.draw;
    const short = document.querySelector('#scroll-short'), its = document.querySelector('#scroll-short + hk-scrollbar');
    const lines = Array.from({ length: 8 }, () => Object.assign(document.createElement('div'), { className: 'kp-line', textContent: 'Chapter' }));
    await new Promise(r => requestAnimationFrame(() => { short.append(...lines); const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }));
    const handle = its.querySelector('.hk-scroll-handle').getBoundingClientRect().height, track = its.querySelector('.hk-scroll-track').clientHeight;
    const want = short.clientHeight / short.scrollHeight * track;
    for (const l of lines) l.remove();
    await painted(); await painted();
    return JSON.stringify({ before, after, handle, want, gone: its.hidden });
})()`));
ok(draws.before === 0 && draws.after === 1, `scrollbar: a frame's changes share one draw (${draws.before} before the frame, ${draws.after} in all)`);
ok(draws.want > 40 && Math.abs(draws.handle - draws.want) < 1 && draws.gone, `scrollbar: lines written inside a frame, the bar there and its handle right as it is painted, gone with them (${Math.round(draws.handle)} for ${Math.round(draws.want)}, ${draws.gone})`);
}
// A side region's bar (side, H9, the owner's pick): unseen at rest, seen while the pointer is in its
// region, the focus within it, for 800 ms after it scrolls, and while held with the pointer gone from
// the region; one scrolling for an element (for) seen while the pointer is over that. Each look is
// the opacities of the side box's bar, the for one's and the plain box's beside them, which stays seen.
{
await p.js(`(() => {
    const line = '<div class="kp-line">Chapter</div>', host = document.createElement('div');
    host.id = 'side-host';
    host.innerHTML = '<div class="hk-scroll kp-scroll"><div class="hk-scroll-area" id="side-area" tabindex="0">' + line.repeat(40) + '</div><hk-scrollbar side></hk-scrollbar></div>'
        // The for bar in a holder of its own over the element's edge, so its parent is no region.
        + '<div style="position: relative"><div class="kp-scroll" id="side-for" style="overflow-y: auto">' + line.repeat(40) + '</div>'
        + '<div style="position: absolute; top: 0; bottom: 0; right: 0; width: 14px"><hk-scrollbar side for="side-for"></hk-scrollbar></div></div>';
    document.querySelector('#scroll-area').closest('.kp-controls').append(host);
})()`);
await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
const sideBar = '#side-area + hk-scrollbar';
const sideLook = async () => { await eased(); return p.js(`['${sideBar}', 'hk-scrollbar[for="side-for"]',${q(bar)}].map(s => getComputedStyle(document.querySelector(s)).opacity).join(' ')`); };
const sideSeen = {};
sideSeen.rest = await sideLook();
const inSide = await p.centre('#side-area');
await p.mouse('mouseMoved', inSide.x, inSide.y, 'none'); sideSeen.over = await sideLook();
await p.mouse('mouseMoved', 5, 5, 'none'); sideSeen.away = await sideLook();
await p.js(`document.getElementById('side-area').focus({ preventScroll: true })`); sideSeen.focused = await sideLook();
await p.js(`document.activeElement.blur()`); sideSeen.blurred = await sideLook();
await p.js(`document.getElementById('side-area').scrollTop = 120`); sideSeen.scrolled = await sideLook();
sideSeen.stillAfter = await until(`!document.querySelector('${sideBar}').hasAttribute('data-hk-in-use')`, 2000) && await sideLook();
const grip = await rect(sideBar + ' .hk-scroll-handle'), gx = grip.l + grip.w / 2, gy = grip.t + grip.h / 2;
await p.mouse('mouseMoved', gx, gy, 'none'); await p.mouse('mousePressed', gx, gy);
// Held past a scroll's 800 ms, so the hold alone shows it.
const pressedAt = await p.js('performance.now()');
await p.mouse('mouseMoved', gx + 400, gy); await until(`performance.now() > ${pressedAt + 900}`); sideSeen.held = await sideLook();
await p.mouse('mouseReleased', gx + 400, gy); sideSeen.letGo = await sideLook();
const inFor = await p.centre('#side-for');
await p.mouse('mouseMoved', inFor.x, inFor.y, 'none'); sideSeen.forOver = await sideLook();
// On to its bar, which stands over the element's edge but outside it: the bar's own hover keeps it.
const forTrack = await rect('hk-scrollbar[for="side-for"] .hk-scroll-track');
await p.mouse('mouseMoved', forTrack.l + forTrack.w / 2, forTrack.t + forTrack.h / 2, 'none'); sideSeen.forBar = await sideLook();
await p.mouse('mouseMoved', 5, 5, 'none'); sideSeen.forAway = await sideLook();
await p.js(`document.getElementById('side-host').remove()`); await settled();
const sideWant = { rest: '0 0 1', over: '1 0 1', away: '0 0 1', focused: '1 0 1', blurred: '0 0 1', scrolled: '1 0 1', stillAfter: '0 0 1', held: '1 0 1', letGo: '0 0 1', forOver: '0 1 1', forBar: '0 1 1', forAway: '0 0 1' };
ok(Object.entries(sideWant).every(([k, v]) => sideSeen[k] === v), `scrollbar: a side region's bar seen only while in use: the pointer or the focus in it, a scroll's 800 ms, held; one for an element while over that or its bar; a plain bar always (${JSON.stringify(sideSeen)})`);
}
ok(await p.js(`document.documentElement.classList.contains('hk-own-scroll') && document.documentElement.clientWidth === innerWidth`), 'scrollbar: the page has the house bar and no browser bar taking room');

// --- A status picker ------------------------------------------------------------------------------
// Two pickers sharing Manhwara's five statuses and Remove from library; two sharing the kit's colours.
{
const pill = id => `#${id} > .hk-status-pill`;
const onPill = id => p.js(`document.activeElement === document.querySelector(${q(pill(id))})`);
const colourIn = (value, mix) => p.js(`(() => { const s = document.createElement('span'); s.style.color = ${q(value)}; s.style.backgroundColor = ${q(mix ?? 'transparent')}; document.body.append(s); const c = getComputedStyle(s); const r = [c.color, c.backgroundColor]; s.remove(); return r; })()`);
await middle('#statuses');
const look = await p.js(`(() => { const b = document.querySelector(${q(pill('st-tower'))}), c = getComputedStyle(b), dot = b.querySelector('.hk-swatch'), d = getComputedStyle(dot), icon = b.querySelector('.hk-icon'), i = getComputedStyle(icon);
    return { h: b.getBoundingClientRect().height, radius: parseFloat(c.borderTopLeftRadius), pad: [c.paddingLeft, c.paddingRight].join(' '), gap: c.columnGap, size: c.fontSize, weight: c.fontWeight, color: c.color, bg: c.backgroundColor,
        dot: [dot.getBoundingClientRect().width, dot.getBoundingClientRect().height, d.backgroundColor], icon: [icon.getBoundingClientRect().width, i.opacity, icon.innerHTML.includes('m6 9 6 6 6-6')],
        name: b.querySelector('.hk-status-name').textContent, label: b.getAttribute('aria-label'), menu: b.dataset.menu,
        aria: ['aria-haspopup', 'aria-expanded', 'aria-controls'].map(a => b.getAttribute(a)).join() }; })()`);
const [violet, violetTint] = await colourIn('#9a8cf0', 'color-mix(in srgb, #9a8cf0 16%, transparent)');
ok(look.h === 32 && look.radius >= 16 && look.pad === '12px 8px' && look.gap === '6px' && look.size === '13px' && look.weight === '600',
    `status picker: a pill 32 high, padding 12 and 8, gap 6, 13 px 600 (${JSON.stringify(look)})`);
ok(look.color === violet && look.bg === violetTint, `status picker: in its status's colour on 16 % of it (${look.color}, ${look.bg})`);
ok(look.dot[0] === 8 && look.dot[1] === 8 && look.dot[2] === violet && look.icon[0] === 14 && look.icon[1] === '0.7' && look.icon[2],
    `status picker: a dot 8 in the colour, then ⌄ 14 at 70 % (${JSON.stringify([look.dot, look.icon])})`);
ok(look.name === 'Plan to read' && look.label === 'Status: Plan to read' && look.menu === 'm-status', `status picker: named from its menu's item, its label the menu's and the name (${look.name}; ${look.label})`);
ok(look.aria === 'menu,false,m-status', `status picker: a menu's button to assistive tech before its menu has ever opened (${look.aria})`);
const kitColours = await p.js(`[getComputedStyle(document.querySelector(${q(pill('st-draft'))})).color, getComputedStyle(document.querySelector(${q(pill('st-plain'))})).color, document.getElementById('st-draft').style.getPropertyValue('--hk-swatch')]`);
ok(kitColours[0] === (await colourIn('var(--good)'))[0] && kitColours[1] === (await colourIn('var(--text-muted)'))[0] && kitColours[2].trim() === 'var(--good)',
    `status picker: the kit's green kept as var(--good), so it follows the theme; no colour, grey (${JSON.stringify(kitColours)})`);
const fillW = (await rect(pill('st-solo'))).w, ownW = await p.js(`(() => { const b = document.querySelector(${q(pill('st-tower'))}), n = b.querySelector('.hk-status-name'); return { w: b.getBoundingClientRect().width, end: b.getBoundingClientRect().right - b.querySelector('.hk-icon').getBoundingClientRect().right, nameEnd: b.querySelector('.hk-icon').getBoundingClientRect().left - n.getBoundingClientRect().right }; })()`);
ok(fillW === 136 && Math.abs(ownW.end - 8) < 0.5 && Math.abs(ownW.nameEnd - 6) < 0.5, `status picker: .hk-fill as wide as its cell (${fillW}); else as its words (${JSON.stringify(ownW)})`);
const towerAt = await p.centre(pill('st-tower'));
await p.mouse('mouseMoved', towerAt.x, towerAt.y, 'none'); await eased();
ok(await p.js(`getComputedStyle(document.querySelector(${q(pill('st-tower'))})).backgroundColor`) === (await colourIn('transparent', 'color-mix(in srgb, #9a8cf0 26%, transparent)'))[1], 'status picker: 26 % of its colour under the pointer');
await p.js(`window.menuSaid = 0; document.getElementById('m-status').addEventListener('change', () => menuSaid++)`);
await p.click(pill('st-tower')); await eased();
const tRect = await rect(pill('st-tower')), smRect = await rect('#m-status');
const opened = await p.js(`(() => { const items = [...document.querySelectorAll('#m-status .hk-menu-item')];
    return { checked: items.filter(b => b.getAttribute('aria-checked') === 'true').map(b => b.dataset.value), remove: [items.at(-1).getAttribute('role'), items.at(-1).hasAttribute('aria-checked')],
        expanded: [...document.querySelectorAll('[data-menu="m-status"]')].map(b => b.parentElement.id + ':' + b.getAttribute('aria-expanded')),
        dot: (() => { const b = items[2], d = b.querySelector('.hk-swatch'), r = d.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(b.lastChild);
            return [r.width, getComputedStyle(d).backgroundColor, Math.round(r.left - b.getBoundingClientRect().left), Math.round(t.getBoundingClientRect().left - b.getBoundingClientRect().left)]; })() }; })()`);
ok(await shown('m-status') && smRect.t >= tRect.b && Math.abs(smRect.l - tRect.l) < 1 && opened.checked.join() === 'planning' && opened.remove[0] === 'menuitem' && !opened.remove[1],
    `status picker: its menu opens under it, from its start, holding its value; Remove an action, not a choice (${JSON.stringify(opened)})`);
ok(opened.expanded.join() === 'st-solo:false,st-tower:true', `status picker: only the picker it opened from expanded (${opened.expanded})`);
ok(opened.dot[0] === 8 && opened.dot[1] === (await colourIn('#dba24a'))[0] && opened.dot[2] === 10 && opened.dot[3] === 28, `status picker: each status's dot 8 in its colour, 10 in, its words 10 after it (${JSON.stringify(opened.dot)})`);
await p.click('#m-status [data-value="completed"]'); await eased();
const picked = await p.js(`(() => { const t = document.getElementById('st-tower'); return { value: t.value, name: t.querySelector('.hk-status-name').textContent, color: getComputedStyle(t.firstElementChild).color, said: document.getElementById('layer-said').textContent, menu: menuSaid }; })()`);
ok(!(await shown('m-status')) && picked.value === 'completed' && picked.name === 'Completed' && picked.color === (await colourIn('#5bb585'))[0], `status picker: a status picked closes the menu, the picker takes it (${JSON.stringify(picked)})`);
ok(picked.said === 'st-tower said change: "completed"' && picked.menu === 0, `status picker: change said by the picker, never by the shared menu (${picked.said}; the menu ${picked.menu})`);
ok(await onPill('st-tower'), 'status picker: focus back on the picker');
await p.click(pill('st-solo')); await eased();
ok(await p.js(`document.querySelector('#m-status [aria-checked="true"]')?.dataset.value`) === 'reading', 'status picker: the shared menu opens with each picker\'s own value');
await p.click('#m-status [value="remove"]'); await eased();
const removed = await p.js(`({ value: document.getElementById('st-solo').value, said: document.getElementById('layer-said').textContent, menu: menuSaid })`);
ok(!(await shown('m-status')) && removed.value === 'reading' && removed.said === 'st-solo said confirm: "remove"' && removed.menu === 0, `status picker: Remove says confirm from the picker, which keeps its status (${JSON.stringify(removed)})`);
await p.js(`document.querySelector(${q(pill('st-tower'))}).focus()`);
await p.key('Enter'); await eased();
const byKeys = [await shown('m-status') && await focused() === 'completed'];
await p.key('ArrowDown'); await p.key('Enter'); await eased();
byKeys.push(await p.js(`document.getElementById('st-tower').value`) === 'dropped' && await onPill('st-tower'));
await p.key('Enter'); await eased(); await p.key('Escape'); await settled();
byKeys.push(!(await shown('m-status')) && await p.js(`document.getElementById('st-tower').value`) === 'dropped' && await onPill('st-tower'));
ok(byKeys.every(Boolean), `status picker: by keys, Enter opens it on its current status, ↓ and Enter pick the next, Esc changes nothing, focus back on the picker each time (${byKeys})`);
const saidBefore = await said();
await p.js(`document.getElementById('st-tower').value = 'paused'`);
ok(await p.js(`document.querySelector(${q(pill('st-tower'))}).getAttribute('aria-label')`) === 'Status: On hold' && await said() === saidBefore && await p.js('menuSaid') === 0,
    'status picker: a value set by a script shows, said by no one');
await p.mouse('mouseMoved', 5, 5); await settled();
}

// --- The message after a change -------------------------------------------------------------------
{
const box = '.hk-messages > .hk-message';
const region = await p.js(`(() => { const r = document.querySelector('.hk-messages'); return r ? [r.getAttribute('role'), r.children.length] : null; })()`);
ok(region?.[0] === 'status' && region[1] === 0, `message: its live region there from the start, empty, so its first words are heard (${JSON.stringify(region)})`);
// When each was said and when it went, by the page's own clock.
await p.js(`(() => { window.msg = { said: 0, gone: 0 }; for (const b of document.querySelectorAll('#messages button')) b.addEventListener('click', () => { msg.said = performance.now(); msg.gone = 0; });
    new MutationObserver(rs => { if (rs.some(r => r.removedNodes.length) && !document.querySelector(${q(box)})) msg.gone = performance.now(); }).observe(document.querySelector('.hk-messages'), { childList: true }); })()`);
const lasted = () => p.js('Math.round(msg.gone - msg.said)');
const gone = (ms = 4000) => until(`!document.querySelector(${q(box)})`, ms);
await middle('#messages');
await p.click('#say-undo'); await eased();
const look = await p.js(`(() => { const b = document.querySelector(${q(box)}), c = getComputedStyle(b), r = b.getBoundingClientRect(), u = b.querySelector('.hk-message-undo'), t = b.querySelector('.hk-message-text');
    const s = document.createElement('span'); s.style.backgroundColor = 'var(--surface-variant)'; s.style.color = 'var(--accent)'; s.style.boxShadow = 'var(--shadow)'; document.body.append(s); const v = getComputedStyle(s);
    const out = { top: r.top, centre: Math.abs((r.left + r.right) / 2 - document.documentElement.clientWidth / 2), pad: c.padding, round: parseFloat(c.borderRadius) >= r.height / 2, ground: c.backgroundColor === v.backgroundColor, shadow: c.boxShadow === v.boxShadow,
        size: c.fontSize, undo: [getComputedStyle(u).color === v.color, getComputedStyle(u).fontWeight, getComputedStyle(u).fontSize, Math.round(u.getBoundingClientRect().left - t.getBoundingClientRect().right)],
        words: t.textContent, focus: document.activeElement.id };
    s.remove(); return out; })()`);
ok(look.top === 16 && look.centre < 1, `message: at the top, 16 down by default, centred (${look.top}, ${look.centre} off)`);
ok(look.pad === '8px 16px' && look.round && look.ground && look.shadow && look.size === '14px', `message: a pill, padding 8 16, the raised grey, the shadow, 14 px (${JSON.stringify(look)})`);
ok(look.undo[0] && look.undo[1] === '600' && look.undo[2] === '14px' && look.undo[3] === 16, `message: Undo in the accent, 600, 16 after the words (${JSON.stringify(look.undo)})`);
ok(look.words === 'Marked read: Solo Leveling, chapter 56' && look.focus === 'say-undo', `message: its words, focus left where it was (${look.words}; ${look.focus})`);
await p.js(`document.documentElement.style.setProperty('--hk-message-top', '60px')`); await settled();
ok((await rect(box)).t === 60, 'message: --hk-message-top puts it under an app\'s own bar');
await p.js(`document.documentElement.style.removeProperty('--hk-message-top')`);
await p.click('#say-plain'); await settled();
const one = await p.js(`[...document.querySelectorAll('.hk-message')].map(b => b.textContent)`);
ok(one.length === 1 && one[0] === 'Link copied', `message: one at a time, a new one in the place of the one shown (${JSON.stringify(one)})`);
await gone();
ok(Math.abs(await lasted() - 2400) < 250, `message: without Undo, gone after 2.4 s (${await lasted()} ms)`);
await p.click('#say-undo'); await settled();
await gone(9000);
ok(Math.abs(await lasted() - 6000) < 250, `message: with Undo, gone after 6 s (${await lasted()} ms)`);
// Held under the pointer, the whole time again once it has left.
await p.click('#say-plain'); await settled();
const at = await p.centre(box);
await p.mouse('mouseMoved', at.x, at.y, 'none');
await until('performance.now() - msg.said > 3000', 5000);
const held = await p.js(`Boolean(document.querySelector(${q(box)}))`);
await p.mouse('mouseMoved', 5, 5); const left = await p.js('performance.now()');
await gone();
const after = await p.js(`Math.round(msg.gone - ${left})`);
ok(held && Math.abs(after - 2400) < 250, `message: held while the pointer is on it, then 2.4 s once it has left (held ${held}; ${after} ms after)`);
// Held while focus is on it; Undo by a key, focus back where it was before it came in.
await p.click('#say-undo'); await settled();
await p.js(`document.querySelector('.hk-message-undo').focus()`);
await until('performance.now() - msg.said > 6400', 8000);
const kept = await p.js(`Boolean(document.querySelector(${q(box)}))`);
await p.key('Enter'); await settled();
ok(kept && !await p.js(`Boolean(document.querySelector(${q(box)}))`) && await said() === 'Undone: Solo Leveling, chapter 56' && await focused() === 'say-undo',
    `message: held while focus is on it; Undo takes it away and undoes, focus back where it was (${kept}; ${await said()}; ${await focused()})`);
await p.click('#say-undo'); await settled();
await p.click('.hk-message-undo'); await settled();
ok(!await p.js(`Boolean(document.querySelector(${q(box)}))`) && await said() === 'Undone: Solo Leveling, chapter 56', 'message: Undo by the pointer');
// A fault: its sign in the danger colour, the words in ink, staying until its ×.
await p.click('#say-fault'); await settled();
const fault = await p.js(`(() => { const b = document.querySelector(${q(box)}), i = b.querySelector(':scope > .hk-icon'), t = b.querySelector('.hk-message-text'), x = b.querySelector('.hk-message-close');
    const s = document.createElement('span'); s.style.color = 'var(--danger)'; s.style.backgroundColor = 'var(--text)'; document.body.append(s); const v = getComputedStyle(s);
    const out = { sign: i && [getComputedStyle(i).color === v.color, i.getBoundingClientRect().width, Math.round(t.getBoundingClientRect().left - i.getBoundingClientRect().right)], ink: getComputedStyle(t).color === v.backgroundColor,
        close: x && [x.getAttribute('aria-label'), Math.round(x.getBoundingClientRect().left - t.getBoundingClientRect().right)], undo: Boolean(b.querySelector('.hk-message-undo')) };
    s.remove(); return out; })()`);
ok(fault.sign?.[0] && fault.sign[1] === 16 && fault.sign[2] === 8 && fault.ink && fault.close?.[0] === 'Close' && fault.close[1] === 16 && !fault.undo,
    `message: a fault, its sign 16 in the danger colour 8 before the words in ink, its × 16 after (${JSON.stringify(fault)})`);
await until('performance.now() - msg.said > 3000', 5000);
const stays = await p.js(`Boolean(document.querySelector(${q(box)}))`);
if (stays) { await p.click('.hk-message-close'); await settled(); }
ok(stays && !await p.js(`Boolean(document.querySelector(${q(box)}))`), `message: a fault stays past its time, until its × (${stays})`);
await p.mouse('mouseMoved', 5, 5); await settled();
}

// --- A message's gone, and a message over an open dialog (H9) ---------------------------------------
{
await p.js(`import('/web/layers.js').then(m => {
    window.layersOf = m; window.told = { undo: 0, gone: 0 };
    // Counted from once it stands, so the one before it, going then, is not counted.
    window.sayCounted = words => { const go = m.say(words, { undo: () => { told.undo++; }, gone: () => { told.gone++; } }); told.undo = told.gone = 0; return go; };
})`);
const told = () => p.js(`told.undo + ' undone, ' + told.gone + ' gone'`);
const words = () => p.js(`[...document.querySelectorAll('.hk-message-text')].map(t => t.textContent).join(' | ')`);
const newer = await p.js(`(() => { sayCounted('One'); layersOf.say('Link copied'); return told.undo + ' undone, ' + told.gone + ' gone'; })()`);
const byApp = await p.js(`(() => { const go = sayCounted('Two'); go(); go(); layersOf.say('Link copied'); return told.undo + ' undone, ' + told.gone + ' gone'; })()`);
ok(newer === '0 undone, 1 gone' && byApp === '0 undone, 1 gone', `message: gone called once as a newer one takes its place, and as the app takes it away (${newer}; ${byApp})`);
await p.js(`void sayCounted('Three')`); await settled();
await p.click('.hk-message-undo'); await settled();
await p.js(`void layersOf.say('Link copied')`);
ok(await told() === '1 undone, 0 gone', `message: Undo pressed, undo is called and gone never (${await told()})`);
await p.mouse('mouseMoved', 5, 5, 'none');
await p.js(`layersOf.say('Four', { undo: () => {}, gone: () => { window.faultGo = layersOf.say('Not sent', { fault: true }); } }); void layersOf.say('Link copied')`); await settled();
const afterFault = await words();
await p.js('faultGo()');
ok(afterFault === 'Not sent', `message: what a gone says stands alone, in the place of the one that took its place (${afterFault})`);

/** Where the message's region stands, and whether the message is there to be pressed: 16 down, centred. */
const standing = () => p.js(`(() => { const r = document.querySelectorAll('.hk-messages'), b = document.querySelector('.hk-message'), u = b?.querySelector('.hk-message-undo'), at = b?.getBoundingClientRect(), on = u?.getBoundingClientRect();
    return { regions: r.length, in: r[0]?.parentElement.id || r[0]?.parentElement.localName, popover: r[0]?.hasAttribute('popover'), words: b?.querySelector('.hk-message-text').textContent ?? null,
        top: at && Math.round(at.top), centre: at && Math.abs((at.left + at.right) / 2 - document.documentElement.clientWidth / 2) < 1, reached: Boolean(on) && document.elementFromPoint(on.left + on.width / 2, on.top + on.height / 2) === u }; })()`);
const stands = (s, where, text) => s.regions === 1 && s.in === where && s.popover === (where !== 'body') && s.words === text && s.top === 16 && s.centre && s.reached;
await p.click('[data-dialog="d-rename"]'); await eased();
// The dialog moved by a transform, as while it comes in: what is fixed in it would be placed by it.
await p.js(`document.getElementById('d-rename').style.transform = 'translate(30px, 40px)'; void sayCounted('Over a dialog')`); await eased();
const overIt = await standing();
await p.js(`document.getElementById('d-rename').style.transform = ''`); await eased();
ok(stands(overIt, 'd-rename', 'Over a dialog'), `message: over an open dialog it is there to be pressed, 16 down and centred as on the page (${JSON.stringify(overIt)})`);
if (overIt.words) { const u = await p.centre('.hk-message-undo'); await p.clickAt(u.x, u.y); await settled(); await p.mouse('mouseMoved', 5, 5, 'none'); }
ok(await told() === '1 undone, 0 gone' && await shown('d-rename'), `message: its Undo pressed over a dialog undoes, the dialog left open (${await told()}, ${await shown('d-rename')})`);
// A dialog over it, then each closed: the message goes up with the topmost and back down.
await p.js(`layersOf.openDialog(document.getElementById('d-keys')); void sayCounted('Two dialogs')`); await eased();
const upper = await standing();
await p.key('Escape'); await eased();
const lower = await standing();
await p.key('Escape'); await eased();
const onPage = await standing();
ok(stands(upper, 'd-keys', 'Two dialogs') && stands(lower, 'd-rename', 'Two dialogs') && stands(onPage, 'body', 'Two dialogs'),
    `message: with a dialog over a dialog it stands in the topmost, and as each closes in the one beneath, then on the page (${JSON.stringify({ upper, lower, onPage })})`);
// Said before the dialog opens: it moves in without coming in again. Focused there as the app closes
// the dialog, it moves out and goes by its time.
await p.js(`void sayCounted('Moved in')`); await eased();
const movedIn = await p.js(`(() => { layersOf.openDialog(document.getElementById('d-rename'));
    const b = document.querySelector('.hk-message'); return { eases: b.getAnimations().length, opacity: getComputedStyle(b).opacity, in: b.closest('dialog')?.id ?? null }; })()`);
ok(movedIn.in === 'd-rename' && movedIn.eases === 0 && movedIn.opacity === '1', `message: one shown as a dialog opens moves in, not coming in again (${JSON.stringify(movedIn)})`);
await p.js(`document.querySelector('.hk-message-undo').focus()`); await settled();
const heldIn = await p.js(`(() => { const held = document.activeElement.matches('.hk-message-undo'); window.movedAt = performance.now(); layersOf.closeDialog(document.getElementById('d-rename')); return held; })()`);
const wentAlone = await until(`!document.querySelector('.hk-message')`, 8000), stood = await p.js('Math.round(performance.now() - movedAt)');
ok(heldIn && wentAlone && Math.abs(stood - 6000) < 400 && await told() === '0 undone, 1 gone', `message: focused as it moved, it is held no longer and goes at its 6 s, gone called (${heldIn}, ${stood} ms; ${await told()})`);
// An app's render that takes the dialog away with the message in it.
await p.js(`(() => { const d = document.createElement('dialog'); d.className = 'hk-dialog'; d.id = 'd-drawn'; d.innerHTML = '<div class="hk-dialog-body"><button>Done</button></div>'; document.body.append(d);
    layersOf.openDialog(d); void sayCounted('Kept'); window.drawnAway = d; })()`); await eased();
const inDrawn = await standing();
await p.js('drawnAway.remove()'); await eased();
const keptOn = await standing();
await p.js(`layersOf.closeDialog(drawnAway); void layersOf.say('Link copied')`);
ok(stands(inDrawn, 'd-drawn', 'Kept') && stands(keptOn, 'body', 'Kept'), `message: the app taking its dialog off the page, it stands on the page instead, kept (${JSON.stringify({ inDrawn, keptOn })})`);
await until(`!document.querySelector('.hk-message')`);
}

// --- The page as a whole --------------------------------------------------------------------------
await p.click('[data-dialog="d-rename"]'); await settled();
await p.click('[data-menu="m-folder"]'); await eased();
const a = await p.js(alignAudit.replace(`'body *'`, `'#d-rename *'`));
await p.key('Escape'); await p.key('Escape'); await settled();
await p.click('[data-menu="m-row"]'); await eased();
const m =await p.js(alignAudit.replace(`'body *'`, `'#m-row *'`));
await p.key('Escape'); await settled();
await p.click('[data-dialog="d-keys"]'); await eased();
const k = await p.js(alignAudit.replace(`'body *'`, `'#d-keys *'`));
await p.key('Escape'); await settled();
ok(a.compared > 0 && a.off.length === 0, `alignment in the dialog and its menu: ${a.compared} pairs, ${a.off.length} off${a.off.length ? '\n' + report(a.off) : ''}`);
ok(k.compared > 0 && k.off.length === 0, `alignment in a dialog with a title and ×: ${k.compared} pairs, ${k.off.length} off${k.off.length ? '\n' + report(k.off) : ''}`);
ok(m.compared > 0 && m.off.length === 0, `alignment in a menu of actions: ${m.compared} pairs, ${m.off.length} off${m.off.length ? '\n' + report(m.off) : ''}`);
const all = await p.js(alignAudit);
ok(all.off.length === 0, `alignment on the page: ${all.compared} pairs, ${all.off.length} off${all.off.length ? '\n' + report(all.off) : ''}`);

// --- A shortcut that opens a layer (layerKey) ------------------------------------------------------
// Pressed again it closes the layer, held it acts once, under another layer it does nothing (the owner,
// 12-12). The keys are sent with their real codes: p.key knows neither the menu key's nor F10's, and a
// repeat is told from a press by its code.
{
const keys = { j: ['KeyJ', 74], y: ['KeyY', 89], b: ['KeyB', 66], i: ['KeyI', 73], l: ['KeyL', 76], t: ['KeyT', 84], m: ['KeyM', 77], '/': ['Slash', 191], '?': ['Slash', 191], F2: ['F2', 113], F10: ['F10', 121], ContextMenu: ['ContextMenu', 93] };
const ctrl = 2, meta = 4, shift = 8;
/** A key down, its repeats while held, and up: the page at rest after the press and after the release. */
const hold = async (key, mods = 0, repeats = 0) => {
    const [code, vk] = keys[key] ?? keys[key.toLowerCase()], text = key.length === 1 && !(mods & 6) ? key : undefined;
    const send = (type, autoRepeat = false) => p.send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, modifiers: mods, autoRepeat, ...(type === 'keyUp' ? {} : { text }) });
    await send(text ? 'keyDown' : 'rawKeyDown'); await settled();
    for (let i = 0; i < repeats; i++) await send(text ? 'keyDown' : 'rawKeyDown', true);
    await send('keyUp'); await settled();
};
const row = '.kp-layer-row[data-context-menu]';
const onRow = () => p.js(`(() => { const r = document.querySelector('${row}'); r.scrollIntoView({ block: 'center' }); r.focus(); fates.length = 0; })()`);
/** What is open, what has focus and whether quietly, and each key's fate since the last look: kept, or left to the browser. */
const now = async () => ({ open: await p.js(`['d-rename', 'd-keys', 'm-sort', 'm-folder', 'm-row'].filter(id => { const e = document.getElementById(id); return e.matches(':popover-open') || e.open === true; }).join()`),
    focus: await p.js(`(a => (a.matches('${row}') ? 'the row' : a.closest('dialog, hk-menu, hk-popover')?.id ?? a.localName) + (a.hasAttribute('data-hk-quiet') ? ', quiet' : ''))(document.activeElement)`),
    fates: await p.js(`fates.splice(0).join()`) });
const is = (s, open, focus, fates) => s.open === open && s.focus === focus && s.fates === fates;
/** A layer a failed check left open, closed, so the next one starts from none. */
const clear = async () => { for (let i = 0; i < 3 && await layersOpen(); i++) { await p.key('Escape'); await settled(); } };
await p.js(`import('/web/layers.js').then(({ layerKey, openDialog }) => {
    window.fates = []; addEventListener('keydown', e => fates.push(e.defaultPrevented ? 'kept' : 'left'));
    // Captured: one the kit keeps goes no further.
    addEventListener('contextmenu', e => fates.push(e.defaultPrevented ? 'menu kept' : 'menu left'), true);
    if (!layerKey) return;
    const at = id => document.getElementById(id);
    let made = null;
    layerKey('Ctrl+J Ctrl+M', at('d-rename'), () => false);
    layerKey('Ctrl+J / Shift+F2', at('d-rename'), () => openDialog(at('d-rename')));
    layerKey('?', () => made, () => { made = at('d-keys'); openDialog(made); });
    layerKey('T', at('m-sort'), () => at('m-sort').openAt({ anchor: document.querySelector('[data-menu="m-sort"]') }));
})`);
const name = () => p.js(`document.querySelector('#rename-field input').value`), nameWas = await name();

await onRow();
await hold('j', ctrl, 3);
const keyed = await now();
await hold('j', ctrl, 3);
const keyedAgain = { ...(await now()), said: await said() };
ok(is(keyed, 'd-rename', 'd-rename', 'kept,kept,kept,kept') && is(keyedAgain, '', 'the row, quiet', 'kept,kept,kept,kept') && keyedAgain.said === 'd-rename said leave: "cancel"',
    `shortcut: its key opens the dialog, the same key closes it from its field, focus quiet where it was; held, each acts once, no repeat reaching the browser (${JSON.stringify({ keyed, keyedAgain })})`);
await clear();

await onRow();
await hold('m', ctrl);
const nothingHere = await now();
await hold('J', ctrl + shift);
const shifted = await now();
await hold('F2');
const unshifted = await now();
await hold('F2', shift);
const named = await now();
await hold('j', meta);
const byCmd = await now();
ok(is(nothingHere, '', 'the row', 'left') && is(shifted, '', 'the row', 'left') && is(unshifted, '', 'the row', 'left') && is(named, 'd-rename', 'd-rename', 'kept') && is(byCmd, '', 'the row, quiet', 'kept'),
    `shortcut: with nothing to open here its key is the browser's; Shift counts for a letter and a named key; ⌘ is Ctrl (${JSON.stringify({ nothingHere, shifted, unshifted, named, byCmd })})`);
await clear();

await onRow();
await hold('/', 0, 3);
const slashed = { ...(await now()), name: await name() };
await hold('/');
const inItsField = { ...(await now()), name: await name() };
await p.js(`document.querySelector('#d-rename [data-close]').focus()`);
await hold('/');
const offItsField = await now();
await clear();
ok(is(slashed, 'd-rename', 'd-rename', 'kept,kept,kept,kept') && slashed.name === nameWas && is(inItsField, 'd-rename', 'd-rename', 'left') && inItsField.name === nameWas + '/' && is(offItsField, '', 'the row, quiet', 'kept'),
    `shortcut: a key that types, held, types nothing into the field it opened on; pressed there it types; off the field it closes the dialog (${JSON.stringify({ slashed, inItsField, offItsField })})`);
await p.js(`(() => { document.querySelector('#rename-field input').value = ${q(nameWas)}; document.querySelector('${row}').insertAdjacentHTML('beforebegin', '<select id="key-select"><option>One</option></select>'); document.getElementById('key-select').focus(); })()`);
await now(); await hold('/');
const onSelect = await now();
await clear(); await p.js(`document.getElementById('key-select').remove()`);
ok(is(onSelect, '', 'select', 'left'), `shortcut: a key that types is left to a select, which finds its options by it (${JSON.stringify(onSelect)})`);

await onRow();
await hold('?', shift);
const signed = await now();
await hold('?', shift);
const signedAgain = await now();
await clear();
ok(is(signed, 'd-keys', 'd-keys', 'kept') && is(signedAgain, '', 'the row, quiet', 'kept'),
    `shortcut: a sign's Shift is not counted; a dialog made as it opens is closed by its key too (${JSON.stringify({ signed, signedAgain })})`);

await p.click('[data-dialog="d-rename"]'); await settled();
await p.click('[data-menu="m-folder"]'); await settled(); await now();
await hold('j', ctrl);
const underMenu = await now();
await p.key('Escape'); await settled();
await p.js(`document.querySelector('#d-rename [data-close]').focus()`); await now();
await hold('?', shift);
const overDialog = await now();
await clear();
ok(underMenu.open === 'd-rename,m-folder' && underMenu.fates === 'left' && is(overDialog, 'd-rename', 'd-rename', 'left'),
    `shortcut: under a menu its dialog stays, and over another dialog nothing opens, the key left to the browser (${JSON.stringify({ underMenu, overDialog })})`);

await onRow();
await hold('t', 0, 3);
const menuKeyed = { ...(await now()), current: await p.js(`document.activeElement.dataset.value === document.getElementById('m-sort').getAttribute('value')`) };
await hold('t');
const menuAgain = await now();
await clear();
ok(is(menuKeyed, 'm-sort', 'm-sort', 'kept,kept,kept,kept') && menuKeyed.current && is(menuAgain, '', 'the row, quiet', 'kept'),
    `shortcut: a letter that opens a menu closes it, though an item starts with it; held, it moves to no item (${JSON.stringify({ menuKeyed, menuAgain })})`);

// Keys given by a function, read at each press: the owner changes them in a key editor (H9).
await p.js(`import('/web/layers.js').then(({ layerKey, openDialog }) => {
    const at = id => document.getElementById(id);
    window.keysNow = ['Ctrl+Y', 'Ctrl+B']; window.menuKeys = 'L';
    window.dropKeys = layerKey(() => keysNow, at('d-rename'), () => openDialog(at('d-rename')));
    window.dropMenuKeys = layerKey(() => menuKeys, at('m-sort'), () => at('m-sort').openAt({ anchor: document.querySelector('[data-menu="m-sort"]') }));
})`);
await onRow();
const given = {};
await hold('b', ctrl); given.second = await now();
await hold('y', ctrl); given.closed = await now();
await p.js(`keysNow = 'Ctrl+I'`);
await hold('y', ctrl); given.old = await now();
await hold('i', ctrl); given.new = await now();
await hold('i', ctrl); given.newAgain = await now();
await p.js('keysNow = undefined');
await hold('i', ctrl); given.none = await now();
await clear();
ok(is(given.second, 'd-rename', 'd-rename', 'kept') && is(given.closed, '', 'the row, quiet', 'kept') && is(given.old, '', 'the row', 'left')
    && is(given.new, 'd-rename', 'd-rename', 'kept') && is(given.newAgain, '', 'the row, quiet', 'kept') && is(given.none, '', 'the row', 'left'),
    `shortcut: keys by a function are read at each press, the old one the browser's again (${JSON.stringify(given)})`);
await onRow();
await hold('l'); const menuByIt = await now();
await hold('l'); const menuByItAgain = await now();
await clear();
ok(is(menuByIt, 'm-sort', 'm-sort', 'kept') && is(menuByItAgain, '', 'the row, quiet', 'kept'), `shortcut: a letter by a function closes its menu too, though an item starts with it (${JSON.stringify({ menuByIt, menuByItAgain })})`);
await p.js(`keysNow = 'Ctrl+I'; dropKeys(); dropMenuKeys(); dropKeys()`);
await onRow();
await hold('i', ctrl); await hold('l');
const dropped = await now();
await hold('j', ctrl);
const others = await now();
await clear();
// The last one left is the one a drop done twice would take.
await onRow();
await hold('t');
const last = await now();
await clear();
ok(is(dropped, '', 'the row', 'left,left') && is(others, 'd-rename', 'd-rename', 'kept') && is(last, 'm-sort', 'm-sort', 'kept'), `shortcut: dropped, its key is the browser's, the others' kept (${JSON.stringify({ dropped, others, last })})`);

// The menu key and Shift+F10 on a row: the browser's own menu, asked for by a contextmenu event at the
// menu key's release and at F10's repeat, is kept after a press the kit took (tools/menukey-probe.mjs).
for (const [called, key, mods] of [['the menu key', 'ContextMenu', 0], ['Shift+F10', 'F10', shift]]) {
    await onRow();
    // Three repeats: with an even number, repeats that each toggled the menu would leave it as one press does.
    await hold(key, mods, 3);
    const first = await now();
    await hold(key, mods, 3);
    const second = await now();
    await hold(key, mods);
    const third = await now();
    await clear();
    const kept = s => s.fates.startsWith('kept') && !s.fates.includes('left');
    ok(first.open === 'm-row' && first.focus === 'm-row' && kept(first) && second.open === '' && second.focus === 'the row, quiet' && kept(second) && third.open === 'm-row' && kept(third),
        `row: ${called} opens its menu, again closes it, again opens it; held, once; the browser's own menu never over it (${JSON.stringify({ first, second, third })})`);
}
// After it, a right-click is a press of its own; and a row in an open panel opens and closes its menu there.
await onRow();
await hold('ContextMenu'); await hold('ContextMenu');
await clear(); await now();
await p.click(`${row} .kp-row-text`, 'right'); await settled();
const rightAfter = await now();
await clear();
await p.js(`document.querySelector('${row}').insertAdjacentHTML('beforebegin', '<div id="key-panel-box"><button id="key-panel-opener" data-menu="key-panel">Panel</button><hk-popover id="key-panel" label="Panel"><div id="key-panel-row" tabindex="0" data-context-menu="m-row">A row</div></hk-popover></div>')`);
await p.click('#key-panel-opener'); await settled();
await p.js(`document.getElementById('key-panel-row').focus()`); await now();
await hold('ContextMenu');
const inPanel = { ...(await now()), panel: await shown('key-panel') };
await hold('ContextMenu');
const inPanelAgain = { ...(await now()), panel: await shown('key-panel'), on: await p.js('document.activeElement.id') };
await clear(); await p.js(`document.getElementById('key-panel-box').remove()`);
ok(rightAfter.open === 'm-row' && rightAfter.fates === 'menu left' && inPanel.open === 'm-row' && inPanel.panel && inPanelAgain.open === '' && inPanelAgain.panel && inPanelAgain.on === 'key-panel-row',
    `row: a right-click after the menu key opens its menu; in an open panel the menu key opens and closes a row's menu, the panel staying (${JSON.stringify({ rightAfter, inPanel, inPanelAgain })})`);
}

// --- A menu's link item, clicked with the pointer: the address goes there, Back returns -------------
// Last: it adds a menu to the page and moves the address. When a menu took a history entry, its
// closing took it back after the link's and the address stayed (11-28), as Find's rows did in the
// configurator; a menu takes none now (12-06), and the link is the browser's.
await p.js(`(() => { const box = document.createElement('div'); box.style.cssText = 'position: fixed; top: 16px; left: 16px; z-index: 5';
    box.innerHTML = '<button id="link-opener" data-menu="m-link">Go</button><hk-menu id="m-link" label="Go"><a href="#link-there">There</a><button>Stay</button></hk-menu>';
    document.body.append(box); })()`);
const hashBefore = await p.js('location.hash');
await p.click('#link-opener'); await eased();
const linkOpen = await shown('m-link');
await p.click('#m-link a'); await settled();
await until(`location.hash === '#link-there'`, 1500);
const went = { hash: await p.js('location.hash'), open: await shown('m-link') };
// Back only once the address went: pressed with no entry of the page's own, it leaves the page.
if (went.hash === '#link-there') { await back(); await until(`location.hash === ${q(hashBefore)}`, 1500); }
const returned = went.hash === '#link-there' ? await p.js('location.hash') : null;
ok(linkOpen && went.hash === '#link-there' && !went.open && returned === hashBefore,
    `menu: a link item clicked with the pointer goes there, the menu closed, and Back returns (${JSON.stringify({ linkOpen, went, returned, hashBefore })})`);
// A reload with a dialog open: the step shown is still the screen's. A dialog's own entry stayed after the
// reload with no dialog to show, and the next Back showed nothing (12-06, back-probe B).
const stepBefore = await step();
await p.click('[data-dialog="d-rename"]'); await settled();
const openAtReload = await shown('d-rename');
await p.js('window.hkOld = true'); await p.send('Page.reload');
await until('window.hkOld !== true && document.readyState === "complete"', 8000); await p.drawn();
ok(openAtReload && await step() === stepBefore && !await shown('d-rename'), `dialog: a reload with it open leaves the step shown the screen's (${await step()}, before it ${stepBefore})`);
ok(p.errors.length === 0, 'no errors in the page ' + (p.errors.length ? JSON.stringify(p.errors) : ''));
ok(!late(), `no wait ran out${late()}`);

await p.close();
server.kill();
console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
