// Picking rows of a list with tick boxes, and the selection bar that acts on them (INTERFACE.md,
// *A list of things*), taken from Manhwara's picks. The same in every list: a click on a row's tick
// box ticks or unticks it; Shift-click does the same to every row between it and the last box
// clicked — ticks them after a tick, unticks them after an untick — and with no click before it,
// or straight after another Shift-click, is a plain click; a press on a tick box held and dragged
// ticks (or, if that box was ticked, unticks) every row from it to the one under the pointer, and
// a row the pointer moves back over is as it was before the press, the first box too; the list
// scrolls at its edges. Ctrl+A ticks every row shown, Esc none, on the screen's main list.
//
// The rows are the app's own markup, written by any framework: each carries data-pick with its key
// and holds one tick box (.hk-check). hk-picks keeps the boxes' aria-checked, the one state the
// styles read; a framework that writes the rows again loses nothing, as the boxes are set again.

import { iconSvg } from './icons.js';
import './controls.js';
import { topLayer, quietFocus, scrollerOf, shownPartOf } from './layers.js';
// Every list's columns fitted to its width, and its rows moved by hand where they may be, picking or
// not: loaded with picks.js, which every page with a list loads.
import './columns.js';
import './order.js';

const say = (el, type, value) => el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { value } }));
const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };

/** How deep into a list's top or bottom edge, in px, the pointer starts it scrolling during a drag. */
const edge = 48;
/**
 * How fast a drag scrolls the list, in px a second: `atEdge` with the pointer on the list's edge,
 * less inside it, more past it, up to `fastest`. By time, not by frame, so a faster screen scrolls
 * no faster.
 */
const atEdge = 600;
const fastest = 2400;

const typing = t => t instanceof Element && t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');

/** Greyed while there is nothing to pick, saying so unless the app gave it words of its own. */
function greyed(b, none) {
    if (b.getAttribute('aria-disabled') !== String(none)) b.setAttribute('aria-disabled', String(none));
    if (none && !b.dataset.tip) { b.dataset.tip = 'Nothing here to pick'; b.dataset.hkTipOwn = ''; }
    else if (!none && 'hkTipOwn' in b.dataset) { delete b.dataset.tip; delete b.dataset.hkTipOwn; }
}

/**
 * <hk-picks main>…rows with data-pick…</hk-picks>: the list whose rows can be picked. `value` is the
 * keys picked, in the rows' order (set by a script, it says nothing); `change` says each change
 * the owner makes, with the keys. `main` is the screen's main list: Ctrl+A and Esc reach it.
 * A head's tick box marked data-pick-all picks every row shown, or none once all are. In a list of
 * groups (each marked data-pick-group), the one in a group's heading line does so for that group's
 * rows alone; Shift, a drag and Ctrl+A still run over the whole list. With no row to pick it is
 * greyed, and says so unless the app gave it words of its own. A row's data-rules names the app's
 * rules it fits, for the pick menu (below).
 */
class HkPicks extends HTMLElement {
    picked = new Set();
    /** The row last clicked or dragged to, and whether that act ticked: what Shift-click carries on from. */
    anchor = null;
    anchorOn = true;
    swallowClick = false;

    connectedCallback() {
        if (this.ready) return;
        this.ready = true;
        this.addEventListener('click', e => this.clicked(e));
        this.addEventListener('pointerdown', e => this.pressed(e));
        // Shift-click picks a run: no text is selected between the two rows. Only mousedown's default
        // selects text, so it is the one cancelled; focus then goes to the box by hand.
        this.addEventListener('mousedown', e => {
            const box = e.shiftKey && e.target instanceof Element && e.target.closest('[data-pick] .hk-check');
            if (box && this.contains(box)) { e.preventDefault(); quietFocus(box); }
        });
        // A framework writing the rows again, or a filter hiding some: the boxes are set again, and
        // a row no longer shown is no longer picked.
        new MutationObserver(() => this.rowsChanged()).observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-pick'] });
        this.sync();
    }

    /** The rows shown, in order. */
    rows() { return [...this.querySelectorAll('[data-pick]')].filter(r => !r.closest('[hidden]')); }
    /** The keys of the rows shown, in order. */
    get keys() { return this.rows().map(r => r.dataset.pick); }
    /** What a pick-all box acts on: its group, or the whole list. */
    scopeOf(all) { const g = all.closest('[data-pick-group]'); return g && this.contains(g) ? g : this; }
    /** The keys of the rows shown in a scope, in order. */
    keysIn(scope) { return this.rows().filter(r => scope === this || scope.contains(r)).map(r => r.dataset.pick); }
    get value() { return this.keys.filter(k => this.picked.has(k)); }
    set value(keys) { this.picked = new Set([...keys].map(String)); this.rowsChanged(); }

    /** Every row shown picked, as the owner's act (Ctrl+A). */
    pickAll() { this.set(this.keys); }
    /** The rows shown not picked picked, and the others not, as the owner's act (the pick menu). */
    pickInvert() { this.set(this.keys.filter(k => !this.picked.has(k))); }
    /** The keys of the rows shown that a rule of the app's names (data-rules on a row, words apart). */
    keysOf(rule) { return this.rows().filter(r => (r.dataset.rules ?? '').split(/\s+/).includes(rule)).map(r => r.dataset.pick); }
    /** None picked, as the owner's act (×, Esc); focus kept on the list, never lost to the page. */
    pickNone() {
        this.set([]);
        const focusIn = document.activeElement;
        if (!focusIn || focusIn === document.body || !focusIn.checkVisibility?.()) this.keepFocus();
    }
    /** Focus back on the list, the bar that had it gone: the last row ticked, else the head's box. */
    keepFocus() {
        const box = this.boxOf(this.rows().find(r => r.dataset.pick === this.anchor)) ?? this.querySelector('[data-pick-all]');
        if (box) { if (this.byPointer) quietFocus(box); else box.focus({ preventScroll: true }); }
    }

    set(keys) {
        const before = this.value.join('\u0001');
        this.picked = new Set(keys);
        this.sync();
        if (this.value.join('\u0001') !== before) say(this, 'change', this.value);
    }

    /** Rows gone or hidden (the app's doing, a filter or a delete) leave the picks quietly: `value` says what is left. */
    rowsChanged() {
        const shown = new Set(this.keys);
        this.picked = new Set([...this.picked].filter(k => shown.has(k)));
        this.sync();
    }

    boxOf(row) { return row?.querySelector('.hk-check') ?? null; }

    /** The tick boxes' state, and every selection bar that acts on this list. */
    sync() {
        const keys = this.keys;
        for (const r of this.querySelectorAll('[data-pick]')) {
            const box = this.boxOf(r);
            const on = String(this.picked.has(r.dataset.pick));
            if (box && box.getAttribute('aria-checked') !== on) box.setAttribute('aria-checked', on);
        }
        for (const all of this.querySelectorAll('[data-pick-all]')) {
            const scope = this.scopeOf(all), these = scope === this ? keys : this.keysIn(scope);
            const n = these.filter(k => this.picked.has(k)).length;
            const state = n === 0 ? 'false' : n === these.length ? 'true' : 'mixed';
            if (all.getAttribute('aria-checked') !== state) all.setAttribute('aria-checked', state);
            greyed(all, these.length === 0);
        }
        // The pick menu's ⌄, its sign and name the kit's unless the app gave its own, greyed with the box.
        for (const b of this.querySelectorAll('.hk-pick-menu')) {
            if (!b.innerHTML.trim()) b.innerHTML = iconSvg('opens-here');
            if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', 'Ways to pick');
            greyed(b, keys.length === 0);
        }
        if (this.id) for (const bar of document.querySelectorAll(`hk-selection-bar[for="${CSS.escape(this.id)}"]`)) bar.sync?.(this);
    }

    clicked(e) {
        const box = e.target instanceof Element && e.target.closest('.hk-check');
        if (!box || !this.contains(box) || box.getAttribute('aria-disabled') === 'true') return;
        this.byPointer = e.detail > 0;
        if (box.hasAttribute('data-pick-all')) {
            const these = this.keysIn(this.scopeOf(box));
            const all = these.every(k => this.picked.has(k));
            return this.set(all ? [...this.picked].filter(k => !these.includes(k)) : [...this.picked, ...these]);
        }
        const row = box.closest('[data-pick]');
        if (!row) return;
        // The click that ends a drag lands on a box when the pointer is let go over one; the drag has picked already.
        if (this.swallowClick) return;
        const key = row.dataset.pick, keys = this.keys;
        const n = new Set(this.picked);
        if (e.shiftKey && this.anchor !== null && keys.includes(this.anchor)) {
            // The run takes what the last click did, whatever the row clicked now holds. The run spends
            // that click: a Shift-click after it is a plain click, and starts the next run.
            const on = this.anchorOn, a = keys.indexOf(this.anchor), b = keys.indexOf(key);
            for (const k of keys.slice(Math.min(a, b), Math.max(a, b) + 1)) { if (on) n.add(k); else n.delete(k); }
            this.anchor = null;
        } else {
            this.anchorOn = !this.picked.has(key);
            if (this.anchorOn) n.add(key); else n.delete(key);
            this.anchor = key;
        }
        this.set(this.keys.filter(k => n.has(k)));
    }

    pressed(e) {
        const box = e.target instanceof Element && e.target.closest('.hk-check');
        const row = box?.closest('[data-pick]');
        if (!row || !this.contains(row) || box.hasAttribute('data-pick-all')) return;
        if (e.shiftKey) return;
        // Mouse and pen only: on a touch screen a finger dragged scrolls.
        if (e.button !== 0 || e.pointerType === 'touch') return;
        // No text is selected and no focus ring drawn as the pointer sweeps.
        e.preventDefault();
        quietFocus(box);
        const start = row.dataset.pick;
        const b = box.getBoundingClientRect();
        const lineX = b.left + b.width / 2;
        const scroller = scrollerOf(this);
        const base = new Set(this.picked);
        const on = !base.has(start);
        let moved = false, x = e.clientX, y = e.clientY, frame = 0, then = performance.now();

        const shownPart = () => shownPartOf(this, scroller);
        /** The row nearest the pointer, held within the part of the list on screen so a row out of sight is never reached. */
        const rowAt = () => {
            const part = shownPart();
            const py = Math.min(part.bottom - 1, Math.max(part.top + 1, y));
            let best, bestD = Infinity;
            for (const px of [x, lineX]) {
                for (const r of this.rows()) {
                    const q = r.getBoundingClientRect();
                    if (q.height === 0 || q.bottom <= part.top || q.top >= part.bottom) continue;
                    const dy = py < q.top ? q.top - py : py > q.bottom ? py - q.bottom : 0;
                    const dx = px < q.left ? q.left - px : px > q.right ? px - q.right : 0;
                    // Nearest row first, then nearest along it: a list's rows by height alone, a grid's cards by both.
                    const d = dy * 1e5 + dx;
                    if (d < bestD) { bestD = d; best = r.dataset.pick; }
                }
                if (bestD === 0) break;
            }
            return best;
        };
        const follow = () => {
            const k = rowAt();
            if (k === undefined || (!moved && k === start)) return;
            if (!moved) { moved = true; document.documentElement.classList.add('hk-picking'); }
            const keys = this.keys;
            // Each reading starts again from the rows as they were before the press, so a row given back is as it was;
            // back on the box it began on, that box too: let go there, the drag has changed nothing.
            const n = new Set(base);
            const s = keys.indexOf(start), t = keys.indexOf(k);
            if (k !== start) for (const p of keys.slice(Math.min(s, t), Math.max(s, t) + 1)) { if (on) n.add(p); else n.delete(p); }
            this.anchor = k === start ? null : k;
            this.anchorOn = on;
            this.set(keys.filter(p => n.has(p)));
        };
        // While the pointer is near or past the top or bottom of the list, the list scrolls towards it.
        const roll = now => {
            frame = requestAnimationFrame(roll);
            const seconds = Math.min(0.1, (now - then) / 1000);
            then = now;
            if (!moved) return;
            const part = shownPart();
            const depth = y < part.top + edge ? -(part.top + edge - y) : y > part.bottom - edge ? y - (part.bottom - edge) : 0;
            if (depth === 0) return;
            const step = Math.sign(depth) * Math.max(1, Math.round(Math.min(fastest, atEdge * Math.abs(depth) / edge) * seconds));
            const before = scroller.scrollTop;
            scroller.scrollTop = before + step;
            if (scroller.scrollTop !== before) follow();
        };
        const move = ev => { x = ev.clientX; y = ev.clientY; follow(); };
        const end = () => {
            cancelAnimationFrame(frame);
            removeEventListener('pointermove', move);
            removeEventListener('pointerup', end);
            removeEventListener('pointercancel', end);
            document.documentElement.classList.remove('hk-picking');
            if (moved) { this.swallowClick = true; setTimeout(() => { this.swallowClick = false; }, 0); }
        };
        addEventListener('pointermove', move);
        addEventListener('pointerup', end);
        addEventListener('pointercancel', end);
        frame = requestAnimationFrame(roll);
    }
}
define('hk-picks', HkPicks);

// A row's toggle opens it to its sub-rows, in any list: aria-expanded turned, its two labels swapped,
// and `change` said from the toggle, true when opened. In the capture phase, so before any listener
// of the app's: a framework's render runs between the listeners of a real click, and what it wrote
// would be read here as the state before the click and turned back.
function rowToggled(e) {
    const toggle = e.target instanceof Element && e.target.closest('.hk-row-toggle');
    if (!toggle || toggle.getAttribute('aria-disabled') === 'true') return;
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    const other = toggle.dataset.otherLabel;
    if (other) { toggle.dataset.otherLabel = toggle.getAttribute('aria-label') ?? ''; toggle.setAttribute('aria-label', other); }
    say(toggle, 'change', open);
}
document.addEventListener('click', rowToggled, true);

const mainList = () => document.querySelector('hk-picks[main]');

// A question in a selection bar takes Esc before the list does: it is the topmost thing open.
document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || topLayer()) return;
    const bar = document.querySelector('hk-selection-bar[data-asking]');
    if (bar) { e.preventDefault(); bar.stopAsking(true); }
});

// Ctrl+A ticks every row of the main list shown, Esc none; neither while typing, nor while a menu,
// panel or dialog is open (Esc closes that first: layers.js spends it).
addEventListener('keydown', e => {
    const list = mainList();
    if (!list || typing(e.target) || topLayer() || e.defaultPrevented) return;
    if (e.key === 'a' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) { e.preventDefault(); list.byPointer = false; list.pickAll(); }
    else if (e.key === 'Escape' && list.value.length) { e.preventDefault(); list.byPointer = false; list.pickNone(); }
});

// --- The pick menu: a ⌄ beside the head row's tick box (button.hk-pick-menu, data-menu naming an
// hk-menu of the app's) opens All, None and Invert, which the kit writes first, then under a line
// the app's own rules: each a button data-rule="word", picking the rows shown whose data-rules holds
// that word, and only them. Each is greyed with its reason where it would change nothing: All with
// every row picked, None with none, a rule naming no row shown (the app's words in data-none, if
// any). The box beside it keeps its click. -------------------------------------------------------

const ways = [
    { id: 'all', words: 'All', act: l => l.pickAll(), idle: l => l.keys.every(k => l.picked.has(k)), why: 'Every row is picked' },
    { id: 'none', words: 'None', act: l => l.pickNone(), idle: l => l.value.length === 0, why: 'No row is picked' },
    { id: 'invert', words: 'Invert', act: l => l.pickInvert(), idle: () => false },
];
/** The list a pick menu was last opened for. */
let pickingIn = null;

/** The kit's three first in the app's menu, and the line under them while the app has rules. */
function needWays(menu) {
    if (!menu.querySelector(':scope > [data-picks]')) {
        menu.insertAdjacentHTML('afterbegin', ways.map(w => `<button data-picks="${w.id}">${w.words}</button>`).join(''));
        menu.addEventListener('click', e => {
            const item = e.target instanceof Element && e.target.closest('button[data-picks], button[data-rule]');
            if (!item || !pickingIn) return;
            pickingIn.byPointer = e.detail > 0;
            if (item.dataset.picks) ways.find(w => w.id === item.dataset.picks).act(pickingIn);
            else pickingIn.set(pickingIn.keysOf(item.dataset.rule));
        });
    }
    const line = menu.querySelector(':scope > hr[data-picks-line]'), rules = menu.querySelector('[data-rule]');
    if (rules && !line) [...menu.querySelectorAll(':scope > [data-picks]')].at(-1).insertAdjacentHTML('afterend', '<hr data-picks-line>');
    else if (!rules && line) line.remove();
    menu.sync?.();
}

/** Each item greyed, or not, for the list as it stands. */
function fillWays(menu, list) {
    pickingIn = list;
    needWays(menu);
    const set = (b, why) => { if (why) { b.setAttribute('aria-disabled', 'true'); b.dataset.tip = why; } else { b.removeAttribute('aria-disabled'); delete b.dataset.tip; } };
    for (const b of menu.querySelectorAll('[data-picks]')) { const w = ways.find(x => x.id === b.dataset.picks); set(b, w.idle(list) && w.why); }
    for (const b of menu.querySelectorAll('[data-rule]')) set(b, !list.keysOf(b.dataset.rule).length && (b.dataset.none || 'No row shown is one'));
}

// In the capture phase: the menu is filled for this list before layers.js opens it.
document.addEventListener('click', e => {
    const opener = e.target instanceof Element && e.target.closest('.hk-pick-menu');
    const list = opener?.closest('hk-picks'), menu = opener && document.getElementById(opener.dataset.menu ?? '');
    if (list && menu) fillWays(menu, list);
}, true);

/**
 * <hk-selection-bar for="list-id">…</hk-selection-bar>: what acts on the rows picked, shown while
 * any are. Its content is the app's: a text with data-count="{n} picked" (and data-count-one for
 * one) is filled with the count, each as wide as its longest form so nothing moves as the count
 * changes; a button with data-pick-none (the leave sign, if it has no content) leaves picking. It
 * floats at the window's foot. Picking every row is the head's tick box, or Ctrl+A.
 *
 * An action that asks first carries data-ask="Delete {n} entries?" (and data-ask-one): its press
 * puts the question in the bar's place — the question, *Cancel*, then the action again, the bar no
 * narrower — and only the second press acts: the button says `confirm` with its `value`. Cancel,
 * Esc, or the picks changing meanwhile leave the question unanswered.
 *
 * An action that asks for a value carries data-field naming a <template> that holds its field (an
 * hk-number) beside data-ask: its press puts in the bar's place its words, the field, focused,
 * *Cancel* and the action again, greyed while the field is empty. Enter in the field, or the
 * action, says `confirm` from the button, `detail.answer` the field's value; Esc in the field leaves
 * as Cancel does. The field's own change, confirm and leave stay in the bar. An action opening a
 * menu is the kit's menu (data-menu), which opens above the bar; its ⌄ turns up there.
 */
class HkSelectionBar extends HTMLElement {
    static observedAttributes = ['for'];
    connectedCallback() {
        if (!this.ready) {
            this.ready = true;
            this.setAttribute('role', 'toolbar');
            for (const b of this.querySelectorAll('[data-pick-none]')) {
                if (!b.innerHTML.trim()) b.innerHTML = iconSvg('close');
                if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', 'Pick none (Esc)');
            }
            this.addEventListener('click', e => {
                const list = this.list();
                const b = e.target instanceof Element && e.target.closest('button');
                if (!list || !b || b.getAttribute('aria-disabled') === 'true') return;
                list.byPointer = e.detail > 0;
                if (b.hasAttribute('data-pick-none')) list.pickNone();
                else if (b.hasAttribute('data-ask')) this.ask(b, e.detail > 0);
                else if (b.hasAttribute('data-hk-answer')) this.answer(e.detail > 0);
                else if (b.hasAttribute('data-hk-cancel')) this.stopAsking(true, e.detail > 0);
            });
        }
        this.sync();
    }

    /** Asks before `b` acts, or for its value, in the bar's own place. */
    ask(b, byPointer) {
        const n = this.list()?.value.length ?? 0;
        const question = (n === 1 && b.dataset.askOne ? b.dataset.askOne : b.dataset.ask).replaceAll('{n}', n.toLocaleString('en'));
        const template = b.dataset.field ? document.getElementById(b.dataset.field) : null;
        const field = template instanceof HTMLTemplateElement ? template.content.firstElementChild?.cloneNode(true) : null;
        if (b.dataset.field && !field) return;
        this.style.minWidth = `${this.getBoundingClientRect().width}px`;
        this.asking = { button: b, n, field };
        const box = document.createElement('span');
        box.className = 'hk-bar-question';
        box.innerHTML = '<span class="hk-bar-ask"></span><button class="hk-button" data-hk-cancel>Cancel</button><button class="hk-button primary" data-hk-answer></button>';
        box.firstElementChild.textContent = question;
        const yes = box.lastElementChild;
        yes.innerHTML = b.innerHTML;
        if (b.classList.contains('danger')) yes.classList.add('danger');
        if (field) {
            if (!field.hasAttribute('label')) field.setAttribute('label', question);
            box.firstElementChild.after(field);
            // Greyed while the field is empty: what is typed counts before it is kept.
            const empty = () => !field.querySelector('input')?.value.trim() && field.value == null;
            const grey = () => { if (empty()) { yes.setAttribute('aria-disabled', 'true'); yes.dataset.tip = 'Nothing typed yet'; } else { yes.removeAttribute('aria-disabled'); delete yes.dataset.tip; } };
            box.addEventListener('input', grey, true);
            field.addEventListener('change', e => { e.stopPropagation(); grey(); });
            field.addEventListener('confirm', e => {
                e.stopPropagation();
                // Enter on nothing, or on what is no number: still asking, back in the field once it
                // has left itself (it leaves after saying confirm).
                if (e.detail.value == null) queueMicrotask(() => { grey(); field.querySelector('input')?.focus(); });
                else this.answer(false);
            });
            field.addEventListener('leave', e => { e.stopPropagation(); this.stopAsking(true); });
            grey();
        }
        this.append(box);
        this.setAttribute('data-asking', '');
        const cancel = box.querySelector('[data-hk-cancel]');
        if (field) field.querySelector('input')?.focus();
        else if (byPointer) quietFocus(cancel); else cancel.focus();
    }
    /** Leaves the question unanswered; focus back on the action that asked, if the bar is still there. */
    stopAsking(focusBack, byPointer = false) {
        if (!this.asking) return;
        const { button } = this.asking;
        this.asking = null;
        this.querySelector(':scope > .hk-bar-question')?.remove();
        this.removeAttribute('data-asking');
        this.style.minWidth = '';
        if (focusBack && button.isConnected && !this.hidden) { if (byPointer) quietFocus(button); else button.focus(); }
    }
    answer(byPointer) {
        const { button, field } = this.asking ?? {};
        if (!button) return;
        const answer = field?.value ?? null;
        if (field && answer === null) return;
        this.stopAsking(true, byPointer);
        if (field) button.dispatchEvent(new CustomEvent('confirm', { bubbles: true, detail: { value: button.value, answer } }));
        else say(button, 'confirm', button.value);
    }
    attributeChangedCallback() { if (this.ready) this.sync(); }
    list() { const l = document.getElementById(this.getAttribute('for') ?? ''); return l instanceof HkPicks ? l : null; }

    sync(list = this.list()) {
        const n = list?.value.length ?? 0;
        if (this.asking && this.asking.n !== n) this.stopAsking(false);
        // Going while focus is in it (×, or an action done with the rows it acted on): focus back on
        // the list, never lost to the page.
        if (n === 0 && !this.hidden && this.contains(document.activeElement)) list?.keepFocus();
        if (this.hidden !== (n === 0)) this.hidden = n === 0;
        if (!list) return;
        // The longest a count can be: every row shown.
        const most = list.keys.length;
        for (const t of this.querySelectorAll('[data-count]')) {
            const form = c => (c === 1 && t.dataset.countOne ? t.dataset.countOne : t.dataset.count).replaceAll('{n}', c.toLocaleString('en'));
            const values = [...new Set([form(1), form(most), form(n)])].join('|');
            let fit = t.querySelector(':scope > hk-fit');
            if (!fit) { fit = document.createElement('hk-fit'); t.replaceChildren(fit); }
            if (fit.getAttribute('values') !== values) fit.setAttribute('values', values);
            if (fit.getAttribute('value') !== form(n)) fit.setAttribute('value', form(n));
        }
    }
}
define('hk-selection-bar', HkSelectionBar);
