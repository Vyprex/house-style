// The layers over a screen — menus, panels, dialogs — as one stack (INTERFACE.md, *Moving
// around*). Esc, Back (the browser's, the mouse's back button), a click outside or Cancel closes
// the topmost layer alone, never the one beneath it, and focus returns to what opened it; a
// layer opened from a layer goes back to that layer. A screen never handles any of this itself.
//
// Menus and panels stand in the browser's top layer (popover="manual"), so no parent's overflow
// or transform clips them and each one opened later stands over the one before; a dialog is a
// native <dialog> opened modal, so the page beneath can be neither clicked nor tabbed into.
// Each layer opened adds one entry to the browser's history, and Back takes it away: the URL
// does not change, so a router that reads the location on popstate stays where it is.
//
// Inside a layer, a part that spends Esc itself (the search field emptying, a slider's typed
// value) calls preventDefault on it, and the stack leaves it be.

import { iconSvg } from './icons.js';

const escapeAttr = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const say = (el, type, value) => el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { value } }));
/** A property set before its element was defined is a plain one hiding the setter: given to the setter. */
const upgrade = (el, ...names) => { for (const n of names) if (Object.hasOwn(el, n)) { const v = el[n]; delete el[n]; el[n] = v; } };
const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };
const edge = 8, gap = 6;

/** The layers open, the lowest first: { el, kind: 'menu' | 'panel' | 'dialog', opener, onClose }. */
const stack = [];

/** The topmost layer's element, or null. */
export const topLayer = () => stack.at(-1)?.el ?? null;
/** Whether `el` is an open layer. */
export const isOpen = el => stack.some(l => l.el === el);
/** Whether the layer `el` was opened with the pointer rather than a key. */
export const openedByPointer = el => stack.find(l => l.el === el)?.byPointer ?? false;

// --- Focus without its ring, after the pointer -------------------------------------------------
// A layer opened with the pointer gives focus back to its opener without the keyboard's ring:
// the browser would draw it, since the Esc that closed it was a key. The first key pressed on it
// (Tab, an arrow) brings the ring back. Opened by a key, the ring shows throughout.
let lastInput = 'key';
addEventListener('pointerdown', () => { lastInput = 'pointer'; }, true);
addEventListener('keydown', e => { if (e.key !== 'Escape') lastInput = 'key'; }, true);
/**
 * Focuses `el` without the keyboard's ring until a key is pressed on it; Shift, Ctrl, Alt or ⌘
 * alone are not such a key (Shift is held for Shift-click).
 */
export function quietFocus(el) {
    el.setAttribute('data-hk-quiet', '');
    const loud = e => {
        if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
        el.removeAttribute('data-hk-quiet'); el.removeEventListener('blur', loud); el.removeEventListener('keydown', loud);
    };
    el.addEventListener('blur', loud);
    el.addEventListener('keydown', loud);
    el.focus({ preventScroll: true });
}

// --- History: one entry per layer, the operations kept in order -------------------------------
// history.back() is answered later by a popstate; a layer opened meanwhile pushes its entry only
// once that answer has come, or the entry it pushed would be the one taken away.
let chain = Promise.resolve();
let awaitingPop = null;
const historyStep = op => { chain = chain.then(op, op); };
const pushEntry = depth => historyStep(() => history.pushState({ ...(history.state ?? {}), hkLayer: depth }, ''));
const popEntry = () => historyStep(() => new Promise(done => {
    if ((history.state?.hkLayer ?? 0) === 0) return done();
    const timer = setTimeout(() => { awaitingPop = null; done(); }, 1000);
    awaitingPop = () => { clearTimeout(timer); awaitingPop = null; done(); };
    history.back();
}));
// Reloaded on a layer's entry, no layer is open: the entry counts as none.
if (history.state?.hkLayer) history.replaceState({ ...history.state, hkLayer: 0 }, '');
addEventListener('popstate', e => {
    if (awaitingPop) return awaitingPop();
    // Back (or Forward) by the owner: close the layers above the depth now reached.
    const depth = e.state?.hkLayer ?? 0;
    while (stack.length > depth) close(stack.at(-1).el, 'back', { fromHistory: true });
});

/**
 * Opens `el` as the topmost layer. `opener` is what focus returns to (by default what has it now);
 * `kind` 'dialog' opens a <dialog> modal, 'menu' and 'panel' show a popover. `onClose(reason)` is
 * called once it has closed: 'pick', 'done' (closed by the app), or the owner leaving it —
 * 'escape', 'back', 'outside', 'cancel', 'away' (what it stands beside scrolled away, or the window
 * resized under a right-click menu). `anchor` is what a menu or panel stands beside: it goes when
 * that scrolls away, and `reposition` places it again when the window is resized.
 */
export function open(el, { kind = 'panel', opener = document.activeElement, anchor = null, reposition = null, onClose } = {}) {
    if (isOpen(el)) return;
    const at = anchor?.getBoundingClientRect();
    stack.push({ el, kind, opener: opener instanceof HTMLElement ? opener : null, onClose, anchor, reposition, at: at && [at.left, at.top], byPointer: lastInput === 'pointer' });
    if (kind === 'dialog') { el.showModal(); caretAtEnd(el); }
    else { if (!el.hasAttribute('popover')) el.setAttribute('popover', 'manual'); el.showPopover(); }
    pushEntry(stack.length);
}

/**
 * A text field that has focus as its layer opens has the caret after its text, as a rename asks:
 * typing adds to the name, Backspace takes from its end. The browser puts the caret at the start.
 */
function caretAtEnd(layer) {
    const field = document.activeElement;
    if (layer.contains(field) && field.matches('input:not([type]), input[type="text"], input[type="search"], textarea')) {
        const end = field.value.length;
        field.setSelectionRange(end, end);
    }
}

/** Closes `el` and every layer opened from it, then gives focus back to what opened it. */
export function close(el, reason = 'done', { fromHistory = false } = {}) {
    const at = stack.findIndex(l => l.el === el);
    if (at < 0) return;
    for (const layer of stack.splice(at).reverse()) {
        if (layer.kind === 'dialog') layer.el.close(); else if (layer.el.matches(':popover-open')) layer.el.hidePopover();
        if (!fromHistory) popEntry();
        const focusIn = document.activeElement;
        // A closed <dialog> has given focus back to its opener itself, with the ring after an Esc.
        if (layer.opener?.isConnected && (!focusIn || focusIn === document.body || focusIn === layer.opener || layer.el.contains(focusIn) || !focusIn.isConnected)) {
            if (layer.byPointer) quietFocus(layer.opener); else layer.opener.focus({ preventScroll: true });
        }
        layer.onClose?.(reason);
    }
}

// --- Closing the topmost alone -----------------------------------------------------------------

// Esc, last of all: a part inside the layer that spends Esc first calls preventDefault.
addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || !stack.length) return;
    e.preventDefault();
    close(topLayer(), 'escape');
});
// A dialog's own close request (Esc where the keydown did not reach us) goes through the stack too.
document.addEventListener('cancel', e => {
    if (!(e.target instanceof HTMLDialogElement) || !isOpen(e.target)) return;
    e.preventDefault();
    if (topLayer() === e.target) close(e.target, 'escape');
}, true);

/** Whether a press at (x, y) on `target` is inside the layer `el` (a dialog's backdrop is not). */
const inside = (el, target, x, y) => {
    if (!el.contains(target)) return false;
    if (target !== el || !(el instanceof HTMLDialogElement)) return true;
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
};
// A press outside the topmost layer closes it, and goes no further: it presses nothing beneath.
let spend = false;
addEventListener('pointerdown', e => {
    const top = stack.at(-1);
    if (!top || inside(top.el, e.target, e.clientX, e.clientY)) return;
    e.preventDefault();
    e.stopPropagation();
    // A right-click outside a menu still opens the menu where it lands, as the system's own do.
    spend = e.button === 0;
    close(top.el, 'outside');
}, true);
for (const type of ['mousedown', 'mouseup', 'click']) addEventListener(type, e => {
    if (!spend) return;
    e.preventDefault();
    e.stopPropagation();
    if (type === 'click') spend = false;
}, true);
addEventListener('pointerup', () => setTimeout(() => { spend = false; }), true);

// A menu or panel goes when what it stands beside scrolls away — scrolled, not merely a scroll
// event, which can arrive a frame after it opened. Leaving the window closes nothing: the owner
// comes back to what was left. A dialog stays.
const moved = l => {
    if (!l.anchor?.isConnected) return true;
    const r = l.anchor.getBoundingClientRect();
    return Math.abs(r.left - l.at[0]) >= 1 || Math.abs(r.top - l.at[1]) >= 1;
};
const away = (keep = () => false) => {
    while (stack.length && stack.at(-1).kind !== 'dialog' && !keep(stack.at(-1))) close(topLayer(), 'away');
};
document.addEventListener('scroll', e => away(l => l.el.contains(e.target) || !moved(l)), true);
// Resized, a menu or panel is placed again beside what it stands beside; one opened at a
// right-click, whose point means nothing in the new window, goes.
addEventListener('resize', () => {
    away(l => Boolean(l.reposition));
    for (const l of stack) if (l.reposition) {
        l.reposition();
        const r = l.anchor.getBoundingClientRect();
        l.at = [r.left, r.top];
    }
});

// --- Where a menu or panel opens ---------------------------------------------------------------

/**
 * Places `el` (position: fixed) where there is room, never off the window. Beside an `anchor`: under
 * it, its start on the anchor's start — or its end on the anchor's end where there is no room to
 * the right, and above it where there is none below. At a `point` (a right-click): its corner
 * there, turned left or up where there is no room. With no room either way it takes the side with
 * more and scrolls inside.
 */
export function place(el, { anchor, point }) {
    el.style.maxHeight = '';
    el.style.left = '0px'; el.style.top = '0px';
    const w = el.offsetWidth, vw = document.documentElement.clientWidth, vh = innerHeight;
    let h = el.offsetHeight, x, y, side;
    if (anchor) {
        const a = anchor.getBoundingClientRect();
        x = a.left + w <= vw - edge ? a.left : a.right - w;
        const below = vh - edge - (a.bottom + gap), above = a.top - gap - edge;
        side = h <= below || below >= above ? 'down' : 'up';
        h = Math.min(h, side === 'down' ? below : above);
        y = side === 'down' ? a.bottom + gap : a.top - gap - h;
    } else {
        x = point.x + w <= vw - edge ? point.x : point.x - w;
        side = point.y + h <= vh - edge ? 'down' : 'up';
        y = side === 'down' ? point.y : point.y - h;
        h = Math.min(h, vh - 2 * edge);
    }
    if (h < el.offsetHeight) el.style.maxHeight = h + 'px';
    el.style.left = Math.round(Math.max(edge, Math.min(x, vw - edge - w))) + 'px';
    el.style.top = Math.round(Math.max(edge, Math.min(y, vh - edge - h))) + 'px';
    el.dataset.side = side;
}

// --- Menus and panels ----------------------------------------------------------------------------

/** What opens a menu or panel: a button naming it in data-menu, or a row in data-context-menu. */
const target = id => { const el = id && document.getElementById(id); return el instanceof HkPopover ? el : null; };

document.addEventListener('click', e => {
    const opener = e.target instanceof Element && e.target.closest('[data-menu]');
    const layer = opener && target(opener.dataset.menu);
    if (!layer) return;
    if (isOpen(layer)) close(layer, 'cancel'); else layer.openAt({ anchor: opener }, opener);
});
document.addEventListener('contextmenu', e => {
    const row = e.target instanceof Element && e.target.closest('[data-context-menu]');
    const layer = row && target(row.dataset.contextMenu);
    if (!layer || e.shiftKey) return;
    e.preventDefault();
    if (isOpen(layer)) close(layer, 'cancel');
    layer.openAt({ point: { x: e.clientX, y: e.clientY }, row }, row.matches(':focus-within') ? document.activeElement : row);
});
// The menu key, or Shift+F10, on a row with a context menu opens it there.
document.addEventListener('keydown', e => {
    if (!(e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) || !(e.target instanceof Element)) return;
    const row = e.target.closest('[data-context-menu]');
    const layer = row && target(row.dataset.contextMenu);
    if (!layer) return;
    e.preventDefault();
    const r = e.target.getBoundingClientRect();
    layer.openAt({ point: { x: r.left + Math.min(24, r.width / 2), y: r.top + r.height / 2 }, row }, e.target);
});

/**
 * <hk-popover id="bell-list" label="New chapters">…</hk-popover>: a panel opened from a button with
 * data-menu="bell-list", holding anything; a press inside it does not close it. `leave` when the
 * owner closes it.
 */
class HkPopover extends HTMLElement {
    connectedCallback() {
        this.classList.add(this.kind === 'menu' ? 'hk-menu' : 'hk-popover');
        this.setAttribute('popover', 'manual');
        if (this.getAttribute('label')) this.setAttribute('aria-label', this.getAttribute('label'));
        this.syncOpeners();
    }
    get kind() { return 'panel'; }
    get openers() { return this.id ? [...document.querySelectorAll(`[data-menu="${CSS.escape(this.id)}"]`)] : []; }
    syncOpeners(expanded = false) {
        for (const b of this.openers) {
            b.setAttribute('aria-haspopup', this.kind === 'menu' ? 'menu' : 'dialog');
            b.setAttribute('aria-expanded', String(expanded));
            if (this.id) b.setAttribute('aria-controls', this.id);
        }
    }
    /** Opens it beside `anchor` or at `point` (on `row`, which it goes with); focus returns to `opener`. */
    openAt(where, opener = document.activeElement) {
        open(this, { kind: this.kind, opener, anchor: where.anchor ?? where.row, reposition: where.anchor ? () => place(this, where) : null, onClose: reason => { this.syncOpeners(false); this.closed(reason); } });
        place(this, where);
        this.syncOpeners(Boolean(where.anchor));
        this.opened();
    }
    close(reason = 'done') { close(this, reason); }
    /** Opened by a key, focus goes to its first control; by the pointer, to the layer itself, nothing lit. */
    opened() {
        if (openedByPointer(this)) { this.tabIndex = -1; this.focus({ preventScroll: true }); return; }
        this.querySelector('[autofocus], input, button:not([aria-disabled="true"])')?.focus({ preventScroll: true });
    }
    closed(reason) { if (reason !== 'pick' && reason !== 'done') say(this, 'leave', reason); }
}
define('hk-popover', HkPopover);

/**
 * <hk-menu id="sort" label="Sort" value="added"><button data-value="added">Recently added</button>…</hk-menu>:
 * one of many, opened from a button showing the current value (data-menu="sort"); the current one
 * is marked, a pick says `change` and closes it. An hk-fit marked data-menu-value inside the
 * button shows the value, as wide as the longest, so a pick never resizes the button.
 *
 * Without `value` it is a menu of actions on one thing: each item is a button the app gives its own
 * click; the menu closes first, so an item that opens a dialog returns focus, when that closes, to
 * what opened the menu. The same menu opens from a row's ⋮ and on a right-click on the row
 * (data-context-menu="<id>" on the row). An <hr> divides it; a heading is .hk-menu-head;
 * class="danger" marks what destroys; an item that would do nothing now is aria-disabled with a
 * data-tip saying why. Arrow keys, Home and End move through it, a letter to the next item
 * starting with it; Tab leaves it.
 *
 * With `order` too ("ascending" or "descending") it is a sort menu: a pick sorts by that item in
 * its own order (its data-first, ascending unless said), and picking the one sorted by again turns
 * it round. It says `sort` (detail: { value, order }) for every pick, as hk-sort does; a
 * .hk-sort-sign in the button shows ⌄ in the item's own order, ⌃ turned round. An item's
 * data-orders names its two orders, its own first ("Highest rated|Lowest rated"), for the
 * direction button (hk-sort-direction); one name, and it has one order: picked again, it stays in it.
 *
 * With `facets` ("one" or "several") it is a filter's menu of facets, opened from an hk-filter:
 * each item its count at its end (<span class="hk-count">), `value` the picked ones joined by "|".
 * "one": each item one of the menu's, with no tick room, the picked in the accent; a pick picks it
 * alone, or unpicks it, and closes the menu. "several": each item ticks (✓ in a room of its own); a
 * pick ticks or unticks it and the menu stays open, its items in columns by --hk-menu-columns. Either says `change` (detail: { value: [the picked] }). A facet that would
 * leave nothing (a count of 0) is aria-disabled with the app's data-tip. A search field
 * (label.hk-search) at its head, for a set too long to list, takes focus on opening, ↓ leaving it
 * for the facets; the app writes the facets found, and the menu takes them as they come.
 *
 * A value of one's own under the facets: a facet <button data-own="{n}+ chapters"> holding only
 * its count, then an <hk-slider>. The menu writes the facet's words from the slider's value as it
 * moves, its value "own:{n}", and says `slide` (detail: { value: n }) for the app to write the
 * count; let go (or moved by a key), the slider picks it, the menu staying open. Ticked while a
 * value of its own is picked, the chip naming that value; picked again, or the chip's ×, clears
 * it. The menu's value set to "own:{n}" moves the slider there. ↑↓ step off the slider; ←→, Page
 * Up/Down, Home and End move it. Set in to the facets' words, with no value box and no reset.
 */
/** A sort menu item's own order. */
const firstOf = item => (item.dataset.first === 'descending' ? 'descending' : 'ascending');
/** Whether a sort menu item names one order alone in its data-orders: picked again, it stays in it. */
const oneOrder = item => item.dataset.orders !== undefined && item.dataset.orders.split('|').filter(Boolean).length < 2;
/** A facet menu's picked values, from its `value`. */
const valuesOf = menu => (menu.getAttribute('value') ?? '').split('|').filter(Boolean);
/** Whether a button in a menu is a control's the menu holds: inside a field, or inside an hk-* element. */
const heldIn = (button, menu) => {
    for (let e = button.parentElement; e && e !== menu; e = e.parentElement) if (e.localName === 'label' || e.localName.startsWith('hk-')) return true;
    return false;
};
/** An item's words, its count left out. */
const wordsOf = item => [...item.childNodes].filter(n => !(n instanceof Element && n.matches('.hk-count, .hk-icon'))).map(n => n.textContent).join('').trim();
/** A facet of a value of one's own: the hk-slider after it, or null. */
const sliderOf = item => { const s = item?.nextElementSibling; return item?.hasAttribute('data-own') && s?.localName === 'hk-slider' ? s : null; };
const ownValue = v => v.startsWith('own:');
/** A slider's value, read from its attribute, so it holds before hk-slider is defined. */
const slid = slider => { const v = parseFloat(slider.getAttribute('value')); return Number.isFinite(v) ? v : parseFloat(slider.getAttribute('min')) || 0; };
const ownWords = (item, n) => item.dataset.own.replaceAll('{n}', String(n));

class HkMenu extends HkPopover {
    static observedAttributes = ['value', 'order', 'facets'];
    get kind() { return 'menu'; }
    connectedCallback() {
        upgrade(this, 'facets', 'values', 'value', 'order');
        super.connectedCallback();
        this.setAttribute('role', 'menu');
        if (!this.wired) {
            this.wired = true;
            // Capture: the menu is closed before the item's own click runs.
            this.addEventListener('click', e => {
                const item = this.itemOf(e.target);
                if (!item) return;
                if (this.facets) {
                    // A facet of one's own is picked while any value of its own is.
                    const v = item.dataset.value, was = valuesOf(this), own = Boolean(sliderOf(item));
                    const has = own ? was.some(ownValue) : was.includes(v), rest = was.filter(x => (own ? !ownValue(x) : x !== v));
                    const now = this.facets === 'several' ? (has ? rest : [...rest, v]) : has ? [] : [v];
                    if (this.facets === 'one') close(this, 'pick');
                    this.setAttribute('value', now.join('|'));
                    say(this, 'change', now);
                    return;
                }
                close(this, 'pick');
                if (this.hasAttribute('order')) {
                    const v = item.dataset.value;
                    const order = v !== this.value || oneOrder(item) ? firstOf(item) : this.order === 'ascending' ? 'descending' : 'ascending';
                    this.value = v;
                    this.order = order;
                    this.dispatchEvent(new CustomEvent('sort', { bubbles: true, detail: { value: v, order } }));
                } else if (this.hasAttribute('value') && item.dataset.value !== this.value) { this.value = item.dataset.value; say(this, 'change', this.value); }
            }, true);
            this.addEventListener('keydown', e => this.key(e));
            // Facets the app writes as they are found (a field's names) are taken as they come, and
            // a slider's value however it moves.
            if (this.facets) new MutationObserver(() => this.sync()).observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['value'] });
            // What it holds says change of its own (the field, on leaving it): not the menu's, which an
            // app listening on the menu would take for a pick. Stopped on its way down, so no listener
            // on the menu hears it, whenever it was added. A slider's own events inside it go on: the
            // slider stops them itself and says its change, which picks a facet of one's own.
            if (this.facets) this.addEventListener('change', e => {
                if (e.target === this || (e.target instanceof Element && e.target.parentElement?.closest('hk-slider'))) return;
                e.stopImmediatePropagation();
                const item = this.ownOf(e.target);
                if (item) this.pickOwn(item);
            }, { capture: true });
            // A slider of one's own moving: its facet's words follow, and the app is told, for the count.
            if (this.facets) this.addEventListener('input', e => {
                if (!this.ownOf(e.target)) return;
                this.sync();
                say(this, 'slide', slid(e.target));
            });
        }
        this.followOwn();
        this.sync();
    }
    /** The facet of one's own whose slider `node` is, or null. */
    ownOf(node) { return node instanceof Element && node.localName === 'hk-slider' ? this.items.find(b => sliderOf(b) === node) ?? null : null; }
    /** The slider let go: its value picked, the menu left open. */
    pickOwn(item) {
        this.sync();
        const v = item.dataset.value, was = valuesOf(this);
        const now = this.facets === 'several' ? [...was.filter(x => !ownValue(x)), v] : [v];
        if (now.join('|') === was.join('|')) return;
        this.setAttribute('value', now.join('|'));
        say(this, 'change', now);
    }
    /** A value of one's own set on the menu: its slider moved there. */
    followOwn() {
        const own = this.facets && valuesOf(this).find(ownValue);
        if (!own) return;
        const n = own.slice(4);
        for (const b of this.items) { const s = sliderOf(b); if (s && s.getAttribute('value') !== n) s.setAttribute('value', n); }
    }
    get facets() { const f = this.getAttribute('facets'); return f === 'one' || f === 'several' ? f : null; }
    set facets(f) { if (f) this.setAttribute('facets', f); else this.removeAttribute('facets'); }
    /** A facet menu's picked values; set, the menu shows them and says nothing. */
    get values() { return valuesOf(this); }
    set values(list) { this.setAttribute('value', list.join('|')); }
    get field() { return this.querySelector('.hk-search input'); }
    get value() { return this.getAttribute('value') ?? ''; }
    set value(v) { this.setAttribute('value', v); }
    get order() { return this.getAttribute('order') === 'descending' ? 'descending' : 'ascending'; }
    set order(o) { this.setAttribute('order', o); }
    attributeChangedCallback(name) { if (name === 'value') this.followOwn(); this.sync(); }
    /** Its own buttons: not those of a control it holds (a field's ×, a slider's reset arrow). */
    get items() { return [...this.querySelectorAll('button')].filter(b => b.closest('hk-menu') === this && !heldIn(b, this)); }
    itemOf(node) { const b = node instanceof Element && node.closest('button'); return b && this.items.includes(b) ? b : null; }
    sync() {
        if (this.facets) return this.syncFacets();
        const choosing = this.hasAttribute('value');
        for (const b of this.items) {
            b.classList.add('hk-menu-item');
            b.tabIndex = -1;
            b.setAttribute('role', choosing ? 'menuitemradio' : 'menuitem');
            if (choosing) b.setAttribute('aria-checked', String(b.dataset.value === this.value));
        }
        for (const hr of this.querySelectorAll('hr')) hr.setAttribute('role', 'separator');
        if (!choosing) return;
        const labels = this.items.map(b => b.textContent.trim());
        const current = this.items.find(b => b.dataset.value === this.value)?.textContent.trim() ?? '';
        for (const opener of this.openers) for (const fit of opener.querySelectorAll('hk-fit[data-menu-value]')) {
            fit.setAttribute('values', labels.join('|'));
            fit.setAttribute('value', current);
        }
        if (!this.hasAttribute('order')) return;
        const item = this.items.find(b => b.dataset.value === this.value);
        const sign = item && this.order !== firstOf(item) ? 'sorted-reverse' : 'sorted';
        for (const opener of this.openers) for (const s of opener.querySelectorAll('.hk-sort-sign')) {
            if (s.dataset.sign !== sign) { s.dataset.sign = sign; s.innerHTML = iconSvg(sign); }
        }
        for (const d of document.querySelectorAll(`hk-sort-direction[menu="${CSS.escape(this.id)}"]`)) d.sync?.();
    }
    /**
     * A facet menu: picking several, each item a tick box of the menu, its ✓ in a room of its own;
     * picking one, each one of the menu's, with no tick room. The hk-filters opening it told.
     */
    syncFacets() {
        const picked = valuesOf(this), several = this.facets === 'several';
        for (const b of this.items) {
            b.classList.add('hk-menu-item', 'hk-facet');
            b.tabIndex = -1;
            b.setAttribute('role', several ? 'menuitemcheckbox' : 'menuitemradio');
            const slider = sliderOf(b);
            if (slider) this.writeOwn(b, slider);
            const on = String(slider ? picked.some(ownValue) : picked.includes(b.dataset.value));
            if (b.getAttribute('aria-checked') !== on) b.setAttribute('aria-checked', on);
            const tick = b.querySelector(':scope > .hk-facet-tick');
            if (!several) tick?.remove();
            else if (!tick) b.insertAdjacentHTML('afterbegin', `<span class="hk-facet-tick">${iconSvg('done')}</span>`);
        }
        for (const f of document.querySelectorAll(`hk-filter[menu="${CSS.escape(this.id)}"]`)) f.sync?.();
    }
    /**
     * A facet of one's own: its value and words from its slider's. The words in an hk-fit as wide as
     * the widest the slider can give (its most figures, each the widest), so the menu keeps its width.
     */
    writeOwn(b, slider) {
        const n = slid(slider), max = Math.round(Math.max(Math.abs(parseFloat(slider.getAttribute('max')) || 100), Math.abs(parseFloat(slider.getAttribute('min')) || 0)));
        if (b.dataset.value !== 'own:' + n) b.dataset.value = 'own:' + n;
        let fit = b.querySelector(':scope > hk-fit');
        if (!fit) { fit = document.createElement('hk-fit'); b.insertBefore(fit, b.querySelector(':scope > .hk-count')); }
        const widest = [...'0123456789'].map(d => ownWords(b, d.repeat(String(max).length))).join('|');
        if (fit.getAttribute('values') !== widest) fit.setAttribute('values', widest);
        if (fit.getAttribute('value') !== ownWords(b, n)) fit.setAttribute('value', ownWords(b, n));
    }
    /** The words of the picked facets, in the menu's order, for the hk-filter; a value of one's own as picked, not as slid. */
    get pickedWords() {
        const picked = valuesOf(this), own = picked.find(ownValue);
        return this.items.flatMap(b => (sliderOf(b) ? (own ? [ownWords(b, own.slice(4))] : []) : picked.includes(b.dataset.value) ? [wordsOf(b)] : []));
    }
    /** Where ↑↓ stop: the items, and after a facet of one's own, its slider. */
    get stops() { return this.items.flatMap(b => { const r = sliderOf(b)?.querySelector('input[type="range"]'); return r ? [b, r] : [b]; }); }
    /** The item a key starts from: the current value, or the first that acts. */
    get start() { const items = this.items; return items.find(b => b.getAttribute('aria-checked') === 'true') ?? items.find(b => b.getAttribute('aria-disabled') !== 'true') ?? items[0]; }
    /** Opened by a key, focus is on the current item; by the pointer, on the menu, nothing lit until a key. A field at its head takes focus either way. */
    opened() {
        if (this.field) { this.field.focus({ preventScroll: true }); return; }
        if (openedByPointer(this)) { this.tabIndex = -1; this.focus({ preventScroll: true }); return; }
        this.start?.focus({ preventScroll: true });
    }
    key(e) {
        const items = this.items, stops = this.stops, at = stops.indexOf(document.activeElement), from = stops.indexOf(this.start);
        const move = i => { e.preventDefault(); stops[(i + stops.length) % stops.length]?.focus(); };
        // On a slider of one's own, ↑↓ and Tab are the menu's; the other keys move the slider.
        if (e.target instanceof HTMLInputElement && e.target.type === 'range' && stops.includes(e.target) && !['ArrowUp', 'ArrowDown', 'Tab'].includes(e.key)) return;
        // In the field the keys type; ↓ leaves it for the first facet, ↑ from the first facet comes back.
        if (this.field && e.target === this.field) { if (e.key === 'ArrowDown' && items.length) move(0); return; }
        if (this.field && e.key === 'ArrowUp' && at === 0) { e.preventDefault(); this.field.focus(); return; }
        if (this.field && e.target.closest?.('.hk-search')) return;
        if (e.key === 'ArrowDown') move(at < 0 ? from : at + 1);
        else if (e.key === 'ArrowUp') move(at < 0 ? from : at - 1);
        else if (e.key === 'Home') move(0);
        else if (e.key === 'End') move(-1);
        else if (e.key === 'Tab') { e.preventDefault(); close(this, 'cancel'); }
        else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const k = e.key.toLowerCase(), i = items.indexOf(document.activeElement);
            const words = b => (sliderOf(b) ? ownWords(b, slid(sliderOf(b))) : b.textContent.trim()).toLowerCase();
            const next = [...items.slice(i + 1), ...items.slice(0, i + 1)].find(b => words(b).startsWith(k));
            if (next) { e.preventDefault(); next.focus(); }
        }
    }
}
define('hk-menu', HkMenu);

/**
 * <hk-filter menu="f-type" label="Type"></hk-filter>: a filter's chip, opening its menu of facets
 * (hk-menu facets). It names its filter; set, it is the chip chosen, naming the facet picked (one)
 * or the filter and how many ("Genres · 2", several), the whole in its tooltip ("Type: Manhwa"),
 * and its × in the ⌄'s place clears it, saying `change` on the menu as a pick does. The chips of
 * one row of tools are one width, --hk-filter-width on what holds them, a value cut with "…".
 */
class HkFilter extends HTMLElement {
    connectedCallback() {
        upgrade(this, 'menu');
        if (!this.chip) {
            const label = this.getAttribute('label') ?? '';
            this.innerHTML = `<button class="hk-chip" data-menu="${escapeAttr(this.getAttribute('menu') ?? '')}"><span class="hk-filter-text"></span>${iconSvg('opens-here')}</button>`
                + `<button class="hk-filter-clear" aria-label="Clear ${escapeAttr(label)}">${iconSvg('close')}</button>`;
            this.chip = this.querySelector('.hk-chip');
            this.querySelector('.hk-filter-clear').addEventListener('click', () => {
                const menu = this.menu;
                if (!menu) return;
                menu.values = [];
                this.chip.focus();
                say(menu, 'change', []);
            });
        }
        this.sync();
    }
    get menu() { const m = document.getElementById(this.getAttribute('menu') ?? ''); return m instanceof HkMenu ? m : null; }
    /** Set as its attribute, by the menu's id (or the menu itself), as a framework sets a property. */
    set menu(m) { this.setAttribute('menu', typeof m === 'string' ? m : m?.id ?? ''); this.chip?.setAttribute('data-menu', this.getAttribute('menu')); this.sync(); }
    sync() {
        if (!this.chip) return;
        const label = this.getAttribute('label') ?? '', menu = this.menu, words = menu ? menu.pickedWords : [];
        const several = menu?.facets === 'several';
        const text = !words.length ? label : several ? `${label} · ${words.length}` : words[0];
        this.chip.querySelector('.hk-filter-text').textContent = text;
        this.toggleAttribute('set', words.length > 0);
        this.querySelector('.hk-filter-clear').hidden = !words.length;
        if (words.length) this.chip.dataset.tip = `${label}: ${words.join(', ')}`; else delete this.chip.dataset.tip;
    }
}
define('hk-filter', HkFilter);

/**
 * <hk-sort-direction menu="list-sort"></hk-sort-direction>: the direction button after a sort menu,
 * ⌄ in the item's own order, ⌃ turned round, its tooltip the order and the other from the item's
 * data-orders ("Highest rated: press for lowest rated"); greyed on an item with one order. A press
 * turns the order round and says `sort` on the menu, as a pick there does. Alone, with no menu:
 * <hk-sort-direction order="descending" orders="Newest first|Oldest first">, saying `sort`
 * (detail: { order }) itself. It stands on the sort group's outer side (kit.css, .hk-sort-group).
 */
class HkSortDirection extends HTMLElement {
    static observedAttributes = ['order', 'orders', 'menu'];
    connectedCallback() {
        upgrade(this, 'menu', 'order');
        if (!this.button) {
            this.innerHTML = `<button class="hk-icon-button small"></button>`;
            this.button = this.querySelector('button');
            this.button.addEventListener('click', () => {
                const menu = this.menu;
                if (menu) {
                    menu.order = menu.order === 'ascending' ? 'descending' : 'ascending';
                    menu.dispatchEvent(new CustomEvent('sort', { bubbles: true, detail: { value: menu.value, order: menu.order } }));
                } else {
                    this.order = this.order === 'ascending' ? 'descending' : 'ascending';
                    this.dispatchEvent(new CustomEvent('sort', { bubbles: true, detail: { order: this.order } }));
                }
            });
        }
        this.sync();
    }
    attributeChangedCallback() { this.sync(); }
    get menu() { const m = document.getElementById(this.getAttribute('menu') ?? ''); return m instanceof HkMenu ? m : null; }
    /** Set as its attribute, by the menu's id (or the menu itself). */
    set menu(m) { this.setAttribute('menu', typeof m === 'string' ? m : m?.id ?? ''); }
    get order() { return this.getAttribute('order') === 'descending' ? 'descending' : 'ascending'; }
    set order(o) { this.setAttribute('order', o); }
    sync() {
        if (!this.button) return;
        const menu = this.menu, item = menu?.items.find(b => b.dataset.value === menu.value);
        // The two orders' words, its own order first; which is shown, from the order now against the item's own.
        const orders = (menu ? item?.dataset.orders ?? '' : this.getAttribute('orders') ?? '').split('|').filter(Boolean);
        const own = menu ? (item ? firstOf(item) : 'ascending') : this.getAttribute('first') === 'descending' ? 'descending' : 'ascending';
        const turned = (menu ? menu.order : this.order) !== own;
        const sign = turned ? 'sorted-reverse' : 'sorted';
        if (this.button.dataset.sign !== sign) { this.button.dataset.sign = sign; this.button.innerHTML = iconSvg(sign); }
        const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
        if (orders.length < 2) {
            this.button.setAttribute('aria-label', 'Sort direction');
            this.button.setAttribute('aria-disabled', 'true');
            this.button.dataset.tip = `${orders[0] ?? (item ? wordsOf(item) : 'This sort')} has one order`;
        } else {
            const [now, other] = turned ? [orders[1], orders[0]] : orders;
            this.button.removeAttribute('aria-disabled');
            delete this.button.dataset.tip;
            this.button.setAttribute('aria-label', `${now}: press for ${lower(other)}`);
        }
    }
}
define('hk-sort-direction', HkSortDirection);

// An opener the app draws after its menu (a view written again, a framework's render) is filled in
// as it appears: its value, its sign, its ARIA — as one there from the start.
new MutationObserver(records => {
    const layers = new Set();
    for (const r of records) for (const n of r.addedNodes) {
        if (!(n instanceof Element)) continue;
        for (const o of n.matches('[data-menu]') ? [n, ...n.querySelectorAll('[data-menu]')] : n.querySelectorAll('[data-menu]')) {
            const layer = document.getElementById(o.dataset.menu);
            if (layer instanceof HkPopover) layers.add(layer);
        }
    }
    for (const layer of layers) { layer.syncOpeners(isOpen(layer)); layer.sync?.(); }
}).observe(document.documentElement, { childList: true, subtree: true });

// --- Dialogs -------------------------------------------------------------------------------------

/**
 * <dialog class="hk-dialog" id="ask-delete" aria-labelledby="…">…</dialog>: a question, or a picker,
 * over the screen. A button with data-dialog="ask-delete" opens it (or openDialog); a button with
 * data-close inside closes it as Cancel does. The app's own button acts, then calls closeDialog.
 * Focus goes to the element marked autofocus, or the first control; `leave` when the owner closes it.
 */
export function openDialog(dialog, opener = document.activeElement) {
    open(dialog, { kind: 'dialog', opener, onClose: reason => { if (reason !== 'done') say(dialog, 'leave', reason); } });
}
export const closeDialog = (dialog, reason = 'done') => close(dialog, reason);

document.addEventListener('click', e => {
    if (!(e.target instanceof Element)) return;
    const opener = e.target.closest('[data-dialog]');
    const dialog = opener && document.getElementById(opener.dataset.dialog);
    // Opened from a menu item, the menu has closed already and focus is back on what opened it.
    if (dialog instanceof HTMLDialogElement) return openDialog(dialog, opener.closest('hk-menu, hk-popover') ? document.activeElement : opener);
    const cancel = e.target.closest('[data-close]');
    const layer = cancel?.closest('dialog, hk-popover, hk-menu');
    if (layer && isOpen(layer)) close(layer, 'cancel');
});
