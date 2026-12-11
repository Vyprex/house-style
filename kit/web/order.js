// A list's rows moved by hand (INTERFACE.md, *A list of things*, Order), within the rows beside
// them, so within a group. Three ways, the same in every list. A handle dragged: after 4 px its row
// lifts and follows the pointer up and down, the others gliding out of its way as it passes the
// middle of each, the list scrolling within 20 of its edge; Esc puts it back. ↑ and ↓ on the handle,
// one row each, focus staying on it. A click on it opens a menu, Move up, Move down, Move to top,
// Move to bottom, each greyed with its reason at the ends: dragging is never the only way (WCAG
// 2.5.7, AA). Shift+↑ ↓ on the handle too, as on a row with none. Where the order is the list's
// purpose (Home's shelves), ↑ and ↓ buttons too (hk-order-arrows), before the row's end: one place
// a click, the one at an end greyed with its reason.
//
// Or no handle (grip="row"), where moving is an extra and not what the list is for (INTERFACE.md,
// *Order*): what holds the hk-handle, or its .hk-grip, is pressed and dragged, by mouse or pen alone
// (a finger dragged scrolls), and Shift+↑ ↓ moves it from whatever has focus there; no menu. A field
// or a tick box in it keeps its own press and keys. What moves is whatever holds an hk-handle, a
// list's .hk-row or a card of the app's, among the things beside it that hold one.
//
// Things laid out in a grid (more than one beside the first on its line, as hk-themes's cards) move
// across as well: Shift+← → one place, Shift+↑ ↓ a line (to the last place where the line below is
// shorter); dragged, the card follows the pointer every way and lands in the place whose middle is
// nearest its own, the others gliding place by place to make room.
//
// The rows are the app's, written by any framework: this moves none of them. It says `change` from
// the hk-handle, once on release and once for each key or menu item and not if nothing moved, with
// `detail.value` the keys of all the rows beside it in their new order, those hidden by a filter
// kept in their places; the app writes the rows in that order. Where a framework's writing moves
// the handle, focus is put back on it. Each move is said aloud, the last within 100 ms alone.

import { iconSvg } from './icons.js';
import './controls.js';
import { quietFocus, scrollerOf, shownPartOf } from './layers.js';

const say = (el, type, value) => el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { value } }));
const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };

/** How far, in px, a press moves before it is a drag rather than a click. */
const dragAfter = 4;
/** How deep into a list's top or bottom edge, in px, the pointer starts it scrolling during a drag. */
const edge = 20;
/** How fast a drag scrolls the list, in px a second: by time, not by frame, so a faster screen scrolls no faster. */
const speed = 300;
/** How long a move waits before it is said aloud, in ms: said at once, a run of them lags (GitHub's, tested with users). */
const sayAfter = 100;
const menuId = 'hk-order-menu';

const buttonAt = t => (t instanceof Element ? t.closest('.hk-order-handle') : null);
const isOff = b => b.getAttribute('aria-disabled') === 'true';
const handleIn = row => row.querySelector(':scope > hk-handle');
/** What a handle moves: what holds it, a list's .hk-row or a card of the app's. */
const rowOf = handle => handle.parentElement;
/** The rows beside a handle's, those hidden too, each with a handle. */
const rowsBeside = handle => [...rowOf(handle).parentElement.children].filter(handleIn);
/** A handle drawn as nothing: its row, or the row's .hk-grip, is what is pressed. */
const isBare = h => h.getAttribute('grip') === 'row';
const gripOf = row => row.querySelector(':scope > .hk-grip') ?? row;
/** What keeps its own press and keys inside a bare handle's grip. */
const ownPress = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), .hk-check, hk-handle, hk-order-arrows';
const focusable = 'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
/** What can take focus in a bare handle's grip, the grip itself first where it can. */
const focusablesIn = grip => [grip, ...grip.querySelectorAll(focusable)].filter(el => el.matches(focusable));
/** The bare handle `t` is pressed in: that of the innermost row holding a handle, if `t` is in its grip. */
function bareAt(t) {
    if (!(t instanceof Element) || t.closest(ownPress)) return null;
    for (let el = t; el; el = el.parentElement) {
        const h = handleIn(el);
        if (h) return isBare(h) && !h.hasAttribute('disabled') && gripOf(el).contains(t) ? h : null;
    }
    return null;
}
const shown = rows => rows.filter(r => !r.closest('[hidden]'));
const nameOf = row => handleIn(row).getAttribute('name') ?? '';
/** Boxes on one line: their tops within a pixel. */
const level = (a, b) => Math.abs(a.top - b.top) <= 1;
/** How many of the rows shown stand on the first one's line: more than one, they are a grid's. */
function acrossOf(rows) {
    const boxes = rows.map(r => r.getBoundingClientRect()), n = boxes.findIndex(b => !level(b, boxes[0]));
    return n < 0 ? boxes.length : n;
}
/** Where a key moves place `from` of `n`, `across` a line; a list's lines are one each. */
function keyTo(key, from, n, across) {
    if (key === 'ArrowLeft') return from - 1;
    if (key === 'ArrowRight') return from + 1;
    if (key === 'ArrowUp') return from - across;
    // Down to the place under it, or the last where the line below is shorter; from the last line, none.
    return Math.floor(from / across) < Math.floor((n - 1) / across) ? Math.min(from + across, n - 1) : n;
}

// --- Said aloud ----------------------------------------------------------------------------------

let voice = null, saying = 0;
function speak(words) {
    if (!voice) {
        voice = document.createElement('div');
        voice.className = 'hk-order-said';
        voice.setAttribute('aria-live', 'polite');
        document.body.append(voice);
    }
    clearTimeout(saying);
    saying = setTimeout(() => { voice.textContent = words; }, sayAfter);
}

// --- A move ---------------------------------------------------------------------------------------

/**
 * Focus back on the handle with that key, or for a bare one in its row's grip (where it is still
 * there, kept), on the first there that keeps no press of its own (not the tick box, whose Shift+↓
 * is its own). Moved by an arrow (`step` up or down), on that arrow in the row moved, or the other
 * where it is now greyed at an end. The app's writing the rows can move or replace them.
 */
function focusBack(handle, key, byPointer, step) {
    const now = handle.isConnected ? handle : [...document.querySelectorAll('hk-handle')].find(h => h.value === key);
    if (!now?.isConnected) return;
    if (step) {
        markArrows();
        const arrows = arrowsIn(rowOf(now)), pressed = arrows?.[step];
        const target = pressed && isOff(pressed) ? arrows[step === 'up' ? 'down' : 'up'] : pressed;
        if (!target || isOff(target) || document.activeElement === target) return;
        if (byPointer) quietFocus(target); else target.focus({ preventScroll: true });
        rowOf(now).scrollIntoView({ block: 'nearest' });
        return;
    }
    const grip = isBare(now) && gripOf(rowOf(now));
    if (grip ? grip.contains(document.activeElement) : !now.button || document.activeElement === now.button) return;
    const all = grip ? focusablesIn(grip) : [];
    const target = grip ? all.find(el => !el.closest(ownPress)) ?? all[0] : now.button;
    if (!target) return;
    if (byPointer) quietFocus(target); else target.focus({ preventScroll: true });
    rowOf(now).scrollIntoView({ block: 'nearest' });
}

/** Moves a handle's row to place `to` among the rows shown: says the new order and says so aloud. */
function moveTo(handle, to, byPointer, step) {
    const all = rowsBeside(handle), rows = shown(all), row = rowOf(handle), from = rows.indexOf(row);
    if (to === from || to < 0 || to >= rows.length) return;
    const others = rows.filter(r => r !== row), key = handle.value;
    const keys = all.map(r => handleIn(r).value).filter(k => k !== key);
    // Before the row it lands above, or straight after the last row shown: a hidden row keeps its place.
    keys.splice(to < others.length ? keys.indexOf(handleIn(others[to]).value) : keys.indexOf(handleIn(others.at(-1)).value) + 1, 0, key);
    const grid = acrossOf(rows) > 1;
    say(handle, 'change', keys);
    speak(to === 0 ? (grid ? 'Moved to the start' : 'Moved to the top') : to === others.length ? (grid ? 'Moved to the end' : 'Moved to the bottom')
        : `Moved between ${nameOf(others[to - 1])} and ${nameOf(others[to])}`);
    focusBack(handle, key, byPointer, step);
    requestAnimationFrame(() => focusBack(handle, key, byPointer, step));
}

// --- The menu -------------------------------------------------------------------------------------

/** Each item: its words, the place it moves to from `from` of `n`, and the reason it is greyed where it would stay put. */
const moves = [
    { words: 'Move up', to: from => from - 1, atEnd: 'first' },
    { words: 'Move down', to: from => from + 1, atEnd: 'last' },
    { words: 'Move to top', to: () => 0, atEnd: 'first' },
    { words: 'Move to bottom', to: (_, n) => n - 1, atEnd: 'last' },
];
const reasons = { first: 'Already first', last: 'Already last' };
let menu = null, forHandle = null;

/** The one menu every handle opens, in the page once any handle is. */
function needMenu() {
    if (menu?.isConnected) return;
    menu = document.createElement('hk-menu');
    menu.id = menuId;
    menu.setAttribute('label', 'Move');
    menu.innerHTML = moves.map((m, i) => `<button data-move="${i}">${m.words}</button>`).join('');
    document.body.append(menu);
    menu.addEventListener('click', e => {
        const item = e.target instanceof Element && e.target.closest('[data-move]');
        if (!item || !forHandle) return;
        const rows = shown(rowsBeside(forHandle)), from = rows.indexOf(rowOf(forHandle));
        moveTo(forHandle, moves[item.dataset.move].to(from, rows.length), e.detail > 0);
    });
}

/** The menu's items as they stand for this handle's row. */
function fillMenu(handle) {
    forHandle = handle;
    const rows = shown(rowsBeside(handle)), from = rows.indexOf(rowOf(handle));
    for (const item of menu.querySelectorAll('[data-move]')) {
        const m = moves[item.dataset.move], to = m.to(from, rows.length);
        if (to === from || to < 0 || to >= rows.length) { item.setAttribute('aria-disabled', 'true'); item.dataset.tip = reasons[m.atEnd]; }
        else { item.removeAttribute('aria-disabled'); delete item.dataset.tip; }
    }
}

// --- ↑ and ↓ --------------------------------------------------------------------------------------

/** Every hk-order-arrows in the page, and the frame that marks their ends next. */
const arrowsShown = new Set();
let marking = 0, watching = null;
/** The row an hk-order-arrows moves: the nearest holding an hk-handle. */
function arrowsRow(arrows) {
    for (let el = arrows.parentElement; el; el = el.parentElement) if (handleIn(el)) return el;
    return null;
}
/** A row's own hk-order-arrows, not one of a row inside it. */
const arrowsIn = row => [...row.querySelectorAll('hk-order-arrows')].find(a => arrowsRow(a) === row) ?? null;
/** An attribute set only where it changes. */
function put(el, name, value) {
    if (value === null) { if (el.hasAttribute(name)) el.removeAttribute(name); }
    else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}
/** An arrow named, and greyed with `reason` where it moves nothing (null: it moves). */
function markStep(button, label, reason) {
    put(button, 'aria-label', label);
    put(button, 'aria-disabled', reason === null ? null : 'true');
    put(button, 'data-tip', reason || null);
}
/** Each arrow named for its row; the first row's ↑ and the last's ↓ greyed, both with a handle greyed, saying why. */
function markArrows() {
    cancelAnimationFrame(marking);
    marking = 0;
    const places = new Map();
    for (const arrows of arrowsShown) {
        const row = arrowsRow(arrows), handle = row && handleIn(row);
        if (!handle || !arrows.up) continue;
        const holder = row.parentElement;
        if (!places.has(holder)) { const rows = shown(rowsBeside(handle)); places.set(holder, { n: rows.length, at: new Map(rows.map((r, i) => [r, i])) }); }
        const { n, at } = places.get(holder), i = at.get(row) ?? -1, name = nameOf(row);
        const off = handle.hasAttribute('disabled') ? (handle.dataset.tip ?? '') : null;
        markStep(arrows.up, ['Move', name, 'up'].filter(Boolean).join(' '), off ?? (i <= 0 ? reasons.first : null));
        markStep(arrows.down, ['Move', name, 'down'].filter(Boolean).join(' '), off ?? (i < 0 || i === n - 1 ? reasons.last : null));
    }
}
/** Marks them in the next frame, once for all that changed in this one. */
function markSoon() { if (!marking && arrowsShown.size) marking = requestAnimationFrame(markArrows); }

/**
 * <hk-order-arrows></hk-order-arrows>: ↑ and ↓, two small icon buttons, in a row moved by a handle
 * where the order is the list's purpose (Home's shelves; the owner's, 12-06), before the row's end,
 * its switch. One place a click, said aloud and said as change from the row's hk-handle as any move;
 * focus kept on the arrow pressed in the row moved, or handed to the other where it is now greyed
 * at an end. The first row's ↑ and the last's ↓ greyed, saying why; both where the handle is.
 */
class HkOrderArrows extends HTMLElement {
    connectedCallback() {
        if (!this.up) {
            const arrow = step => {
                const b = document.createElement('button');
                b.className = 'hk-icon-button small hk-order-step';
                b.dataset.step = step;
                b.innerHTML = iconSvg(`move-${step}`);
                return b;
            };
            this.up = arrow('up');
            this.down = arrow('down');
            this.append(this.up, this.down);
        }
        arrowsShown.add(this);
        // Rows hidden or shown, added or taken away, move the ends.
        if (!watching) (watching = new MutationObserver(markSoon)).observe(document.documentElement, { subtree: true, childList: true, attributeFilter: ['hidden'] });
        markSoon();
    }
    disconnectedCallback() { arrowsShown.delete(this); markSoon(); }
}
define('hk-order-arrows', HkOrderArrows);

document.addEventListener('click', e => {
    const button = e.target instanceof Element ? e.target.closest('.hk-order-step') : null;
    if (!button || isOff(button)) return;
    const row = arrowsRow(button.parentElement), handle = row && handleIn(row);
    if (!handle || handle.hasAttribute('disabled')) return;
    const step = button.dataset.step, rows = shown(rowsBeside(handle));
    moveTo(handle, rows.indexOf(row) + (step === 'up' ? -1 : 1), e.detail > 0, step);
});

// --- The drag -------------------------------------------------------------------------------------

/** The click that ends a drag lands on the handle: it opens no menu. */
let swallowClick = false;

function pressed(handle, e) {
    const row = rowOf(handle), holder = row.parentElement, list = holder.closest('hk-picks, .hk-list') ?? holder;
    const scroller = scrollerOf(holder), startX = e.clientX, startY = e.clientY, startScroll = scroller.scrollTop;
    const grid = acrossOf(shown(rowsBeside(handle))) > 1;
    let x = e.clientX, y = e.clientY, state = 'pressed', frame = 0, then = performance.now(), slots = [], from = 0, to = 0;

    function lift() {
        state = 'lifted';
        // Where each row stands now: the rows are moved from these places, so a row gliding never moves the sums.
        slots = shown(rowsBeside(handle)).map(r => { const b = r.getBoundingClientRect(); return { row: r, top: b.top, left: b.left, width: b.width, height: b.height }; });
        from = to = slots.findIndex(s => s.row === row);
        document.documentElement.classList.add('hk-ordering');
        row.classList.add('hk-lifted');
    }
    /** A grid's card: it follows the pointer every way, within the places; the others shift a place each to make room. */
    function followInGrid() {
        const self = slots[from], clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        const dx = clamp(x - startX, Math.min(...slots.map(s => s.left)) - self.left, Math.max(...slots.map(s => s.left + s.width)) - self.width - self.left);
        const dy = clamp(y - startY + scroller.scrollTop - startScroll, slots[0].top - self.top, Math.max(...slots.map(s => s.top + s.height)) - self.height - self.top);
        row.style.translate = `${dx}px ${dy}px`;
        const cx = self.left + dx + self.width / 2, cy = self.top + dy + self.height / 2;
        const far = s => Math.hypot(s.left + s.width / 2 - cx, s.top + s.height / 2 - cy);
        to = slots.reduce((best, s, i) => (far(s) < far(slots[best]) ? i : best), from);
        slots.forEach((s, i) => {
            if (i === from) return;
            const j = i > from && i <= to ? i - 1 : i < from && i >= to ? i + 1 : i;
            s.row.style.translate = j === i ? '' : `${slots[j].left - s.left}px ${slots[j].top - s.top}px`;
        });
    }
    function follow() {
        if (grid) return followInGrid();
        const self = slots[from], last = slots.at(-1);
        const moved = y - startY + scroller.scrollTop - startScroll;
        const dy = Math.max(slots[0].top - self.top, Math.min(last.top + last.height - self.height - self.top, moved));
        row.style.translate = `0 ${dy}px`;
        // A row makes way once the lifted row's leading edge passes its middle: the row lands in the slot it is nearest.
        const lead = self.top + dy, foot = lead + self.height;
        to = from;
        slots.forEach((s, i) => {
            if (i === from) return;
            const passed = i > from ? foot > s.top + s.height / 2 : lead < s.top + s.height / 2;
            if (passed) to = i > from ? Math.max(to, i) : Math.min(to, i);
            s.row.style.translate = passed ? `0 ${i > from ? -self.height : self.height}px` : '';
        });
    }
    // Near the top or bottom of what shows the list, it scrolls towards the pointer.
    function roll(now) {
        frame = requestAnimationFrame(roll);
        const seconds = Math.min(0.1, (now - then) / 1000);
        then = now;
        if (state !== 'lifted') return;
        const part = shownPartOf(list, scroller);
        const way = y < part.top + edge ? -1 : y > part.bottom - edge ? 1 : 0;
        if (!way) return;
        const before = scroller.scrollTop;
        scroller.scrollTop = before + way * Math.max(1, Math.round(speed * seconds));
        if (scroller.scrollTop !== before) follow();
    }
    /** The rows back where the page has them, at once: nothing glides from here, so the app's writing shows no jump. */
    function putDown() {
        document.documentElement.classList.remove('hk-ordering');
        row.classList.remove('hk-lifted');
        for (const s of slots) s.row.style.translate = '';
    }
    function stop() {
        cancelAnimationFrame(frame);
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', cancelled);
        removeEventListener('keydown', key, true);
        removeEventListener('dragstart', noNative, true);
    }
    // A link or a picture in a bare handle's row would start the browser's own drag.
    function noNative(ev) { ev.preventDefault(); }
    function move(ev) {
        x = ev.clientX;
        y = ev.clientY;
        if (state === 'pressed' && Math.max(grid ? Math.abs(x - startX) : 0, Math.abs(y - startY)) >= dragAfter) lift();
        if (state === 'lifted') follow();
    }
    function up() {
        stop();
        if (state === 'pressed') return;
        swallowClick = true;
        setTimeout(() => { swallowClick = false; }, 0);
        if (state !== 'lifted') return;
        putDown();
        if (to !== from) moveTo(handle, to, true);
    }
    function cancelled() { stop(); if (state === 'lifted') putDown(); }
    // Esc puts the row back; the press goes on, and its release opens nothing.
    function key(ev) {
        if (ev.key !== 'Escape' || state !== 'lifted') return;
        ev.preventDefault();
        ev.stopImmediatePropagation();
        putDown();
        state = 'put back';
    }
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', cancelled);
    addEventListener('keydown', key, true);
    addEventListener('dragstart', noNative, true);
    frame = requestAnimationFrame(roll);
}

// --- The handle -----------------------------------------------------------------------------------

/**
 * <hk-handle value="key" name="What the row is"></hk-handle>: the handle, at a row's start, after
 * its tick box where it has one; the row a direct child of what holds the rows it moves among.
 * `value` is the row's key; `name` what it is called, for the handle's label and for saying where
 * it went. `disabled` with data-tip saying why, where the rows are in another order than their own.
 * grip="row": no handle drawn, the row (or its .hk-grip) pressed instead; disabled, it moves not.
 * Put last in its row, so it parts nothing that follows by a sibling rule (.hk-check + .hk-row-main).
 */
class HkHandle extends HTMLElement {
    static observedAttributes = ['name', 'disabled', 'data-tip', 'grip'];
    connectedCallback() { this.sync(); }
    get value() { return this.getAttribute('value') ?? ''; }
    set value(v) { this.setAttribute('value', v); }
    attributeChangedCallback() { this.sync(); }
    sync() {
        if (!this.isConnected) return;
        markSoon();
        if (isBare(this)) { this.button?.remove(); this.button = null; return; }
        if (!this.button) {
            this.button = document.createElement('button');
            this.button.className = 'hk-icon-button small hk-order-handle';
            this.button.innerHTML = iconSvg('move-handle');
            this.append(this.button);
            needMenu();
        }
        this.button.setAttribute('aria-label', `Move ${this.getAttribute('name') ?? ''}`.trim());
        const off = this.hasAttribute('disabled');
        if (off) this.button.setAttribute('aria-disabled', 'true'); else this.button.removeAttribute('aria-disabled');
        if (this.dataset.tip) this.button.dataset.tip = this.dataset.tip; else delete this.button.dataset.tip;
        if (off) { delete this.button.dataset.menu; this.button.removeAttribute('aria-haspopup'); this.button.removeAttribute('aria-expanded'); this.button.removeAttribute('aria-controls'); }
        else this.button.dataset.menu = menuId;
    }
}
define('hk-handle', HkHandle);

document.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const button = buttonAt(e.target);
    if (button) { if (!isOff(button)) pressed(button.parentElement, e); return; }
    const bare = e.pointerType !== 'touch' && bareAt(e.target);
    if (bare) pressed(bare, e);
});
// In the capture phase: the menu is told which row it is for before layers.js opens it.
document.addEventListener('click', e => {
    if (swallowClick) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const button = buttonAt(e.target);
    if (button && !isOff(button)) fillMenu(button.parentElement);
}, true);
document.addEventListener('keydown', e => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    // ↑ ↓ on a handle, with Shift or without; Shift+↑ ↓ in a bare handle's grip; ← → as well in a grid.
    const button = buttonAt(e.target);
    const handle = button ? (isOff(button) ? null : button.parentElement) : e.shiftKey ? bareAt(e.target) : null;
    if (!handle) return;
    const rows = shown(rowsBeside(handle)), across = acrossOf(rows);
    if (across === 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    e.preventDefault();
    moveTo(handle, keyTo(e.key, rows.indexOf(rowOf(handle)), rows.length, across), false);
});
