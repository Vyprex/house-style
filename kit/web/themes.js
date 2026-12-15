// The themes' editor (hk-themes, H8; Manhwara's Settings › Themes, the owner's plan 12-10): the
// cards that choose a theme, and every change the owner makes to the presets (INTERFACE.md, *The
// look*), so no app writes them again: a ⋮ on each card and a right-click on it open its menu —
// Edit…, Duplicate, Reset to original, Delete; a New theme card after them; the kit's dialog that
// edits one; and <hk-themes-bring-back>, the button at the end of the section's heading that brings
// the deleted shipped themes back. A change that takes something away says so, with an Undo,
// instead of asking first.

import { iconSvg } from './icons.js';
import './controls.js';
import './order.js';
import { closeDialog, openDialog, quietFocus, say as message } from './layers.js';
import {
    bringBackDeleted, canBringBack, changedFromShipped, choose, deletePreset, duplicatePreset, editPreset, newPreset, paletteOf,
    orderPresets, resetToShipped, shippedOf,
} from './theme.js';

const say = (el, type, value) => el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { value } }));
const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };
/** A property set before its element was defined is a plain one hiding the setter: given to the setter. */
const upgrade = (el, name) => { if (Object.hasOwn(el, name)) { const v = el[name]; delete el[name]; el[name] = v; } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let made = 0;

const themeCard = `<span class="hk-themes-name"></span><span class="hk-themes-screen" aria-hidden="true"><span class="hk-themes-cover"></span>`
    + `<span class="hk-themes-lines"><span></span><span></span></span></span><span class="hk-themes-pills" aria-hidden="true"><span></span><span></span>${iconSvg('done')}</span>`;
/** What a card takes of its preset's palette, each as --hk-theme-<name>. */
const cardColours = { bg: '--bg', text: '--text', muted: '--text-muted', accent: '--accent', raised: '--surface-high', ink: '--ink' };
const lastStays = 'The last theme stays: the app is always in one';
const asShipped = name => `${name} is as it shipped`;

/**
 * <hk-themes id="themes" label="Themes"> (or aria-labelledby) with el.themes = { presets, chosen }
 * (theme.js's state): the theme picker and editor. A card for each preset, drawn in its own theme's
 * colours (paletteOf): its ground, its name in its accent, a small screen and two pills; the one on in
 * the app's accent, a tick at the pills' end. The cards are a radio group: ← → a card, ↓ ↑ a row (from
 * the first row ↑ to the column's last, from the last ↓ to its first), each move choosing; Shift with
 * them is left to moving a card.
 *
 * A ⋮ over each card's corner, in its colours (the chosen card's alone in the Tab order), and a
 * right-click on a card open its menu, choosing it first: Edit…, Duplicate, Reset to original (a
 * shipped theme alone; greyed while it is as it shipped) and Delete (greyed on the last). After the
 * cards, a New theme card opens the dialog on a new theme, its name selected. The dialog (660, its two
 * colours side by side): the name (kept on Enter or on leaving the field), Background and Accent, each
 * with its reset arrow on a shipped theme, on its line before the hex; at its foot Reset to original on
 * a shipped theme, Cancel, then Create or Save. While it is open the app is painted in the theme as it
 * is being made and the cards stay as they were (H9, the owner's 12-13): Create or Save keeps it;
 * Cancel, Esc, its × and Back put it all back.
 *
 * The cards move (order.js, as where moving is an extra, no handle drawn: each card holds an hk-handle
 * grip="row"): a card dragged by mouse or pen, or Shift+← → a place and Shift+↑ ↓ a line from the
 * card or its ⋮; the handle's own `change` goes no further, taken as the presets' new order.
 *
 * Says `change` with the new state at every change (each step of a colour dragged too, in the dialog
 * the theme as it is being made): the app keeps it (theme.js's store.save, which paints it) and may
 * write it back; the dialog cancelled says the state before it again. Deleting, a reset and an edit
 * saved that changed something say so, with an Undo back to the state before.
 */
class HkThemes extends HTMLElement {
    static observedAttributes = ['label', 'aria-labelledby'];
    connectedCallback() {
        upgrade(this, 'themes');
        if (this.wired) return this.sync();
        this.wired = true;
        const n = ++made, menuId = `hk-themes-menu-${n}`;
        this.menuId = menuId;
        this.group = document.createElement('div');
        this.group.className = 'hk-themes-cards';
        this.group.setAttribute('role', 'radiogroup');
        this.newCard = document.createElement('button');
        this.newCard.type = 'button';
        this.newCard.className = 'hk-themes-new';
        this.newCard.innerHTML = `${iconSvg('add')}<span>New theme</span>`;
        this.menu = document.createElement('hk-menu');
        this.menu.id = menuId;
        this.menu.innerHTML = '<button data-act="edit">Edit…</button><button data-act="duplicate">Duplicate</button>'
            + '<button data-act="delete" class="danger">Delete</button>';
        this.resetItem = document.createElement('button');
        this.resetItem.dataset.act = 'reset';
        this.resetItem.textContent = 'Reset to original';
        this.dialog = this.makeDialog(n);
        this.replaceChildren(this.group, this.newCard, this.menu, this.dialog);

        this.group.addEventListener('click', e => {
            const card = e.target.closest('.hk-themes-card');
            if (!card) return;
            // The ⋮ chooses its card before its menu opens (the document's click, after this one).
            this.pick(card.querySelector('[role="radio"]').dataset.value);
        });
        this.group.addEventListener('contextmenu', e => {
            const radio = e.target.closest('.hk-themes-card')?.querySelector('[role="radio"]');
            if (!radio || e.shiftKey) return;
            this.pick(radio.dataset.value);
            // Focus on the card, so the menu gives it back there as it closes.
            if (!radio.closest('.hk-themes-card').matches(':focus-within')) quietFocus(radio);
        });
        this.group.addEventListener('keydown', e => this.key(e));
        // A card moved (order.js): its handle's `change`, the presets' keys in their new order, is
        // not the editor's own, which says the whole state: taken here as an order of the presets.
        this.group.addEventListener('change', e => {
            if (e.target.localName !== 'hk-handle') return;
            e.stopPropagation();
            this.change(orderPresets(this.themes, e.detail.value));
        });
        this.newCard.addEventListener('click', () => this.edit(true));
        this.menu.addEventListener('click', e => {
            const act = e.target.closest('[data-act]')?.dataset.act, s = this.themes, p = this.chosen;
            if (!act || !p) return;
            if (act === 'edit') this.edit(false);
            if (act === 'duplicate') this.change(duplicatePreset(s, p.id));
            if (act === 'reset') this.change(resetToShipped(s, p.id), `${p.name} is back as it shipped`, s);
            if (act === 'delete') this.change(deletePreset(s, p.id), `Deleted ${p.name}`, s);
        });
        this.draw();
    }
    attributeChangedCallback() { this.sync(); }

    get themes() { return this._themes ?? { presets: [], chosen: '' }; }
    /** The app's state; drawn again only where it differs, so writing the same state back keeps everything. */
    set themes(s) {
        const next = { presets: s.presets.map(({ id, name, background, accent }) => ({ id, name, background, accent })), chosen: String(s.chosen) };
        if (same(next, this._themes)) return;
        // While the dialog is open the cards show the state before it: nothing to draw anew.
        const redraw = !same(next.presets, this._themes?.presets) && !this.editing;
        this._themes = next;
        if (redraw) this.draw(); else this.sync();
    }
    /** The preset on: the one chosen, or the first if the choice is gone. */
    get chosen() { return onIn(this.themes); }
    /** What the cards show: the state, or while the dialog is open the state before it. */
    get kept() { return this.editing?.before ?? this.themes; }
    /** The theme `id` chosen, said only if it was not on already. */
    pick(id) { if (id !== this.themes.chosen) this.change(choose(this.themes, id)); }
    /** The owner's change: kept, drawn and said; `said` is the message, its Undo back to `before`. */
    change(next, said = '', before = null) {
        if (next === this._themes) return;
        this.themes = next;
        say(this, 'change', this.themes);
        if (said) message(said, { undo: () => this.change(before) });
    }
    /** Brings the deleted shipped themes back (the heading's button), saying so with an Undo. */
    bringBack() {
        const s = this.themes;
        this.change(bringBackDeleted(s), 'The deleted themes are back', s);
    }

    key(e) {
        const radios = [...this.group.querySelectorAll('[role="radio"]')], n = radios.length;
        if (!n || e.target.getAttribute('role') !== 'radio' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
        if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
        const i = radios.findIndex(b => b.dataset.value === this.chosen?.id), at = i < 0 ? 0 : i;
        const across = Math.max(1, getComputedStyle(this).gridTemplateColumns.split(' ').length);
        const lastIn = col => col + Math.floor((n - 1 - col) / across) * across;
        const next = {
            ArrowRight: (at + 1) % n, ArrowLeft: (at + n - 1) % n,
            ArrowDown: at + across < n ? at + across : at % across,
            ArrowUp: at - across >= 0 ? at - across : lastIn(at % across),
        }[e.key];
        e.preventDefault();
        this.pick(radios[next].dataset.value);
        radios[next].focus();
    }

    draw() {
        if (!this.wired) return;
        const had = this.group.contains(document.activeElement), onMore = document.activeElement?.matches('.hk-themes-more');
        this.group.replaceChildren(...this.kept.presets.map(p => {
            const card = document.createElement('div');
            card.className = 'hk-themes-card';
            card.dataset.contextMenu = this.menuId;
            card.innerHTML = `<button type="button" role="radio">${themeCard}</button>`
                + `<button type="button" class="hk-icon-button small hk-themes-more" data-menu="${this.menuId}">${iconSvg('more')}</button>`;
            card.firstChild.dataset.value = p.id;
            card.querySelector('.hk-themes-name').textContent = p.name;
            card.querySelector('.hk-themes-more').setAttribute('aria-label', `More for ${p.name}`);
            // Moved by the card itself, dragged or Shift and the arrows (order.js): moving is an extra here.
            const handle = document.createElement('hk-handle');
            handle.setAttribute('grip', 'row');
            handle.setAttribute('value', p.id);
            handle.setAttribute('name', p.name);
            card.append(handle);
            const palette = paletteOf(p.background, p.accent);
            for (const [k, token] of Object.entries(cardColours)) card.style.setProperty('--hk-theme-' + k, palette[token]);
            return card;
        }));
        this.sync();
        if (had) this.group.querySelector(onMore ? '.hk-themes-more[tabindex="0"]' : '[role="radio"][tabindex="0"]')?.focus();
    }
    sync() {
        if (!this.wired) return;
        const label = this.getAttribute('label'), by = this.getAttribute('aria-labelledby');
        if (label !== null) this.group.setAttribute('aria-label', label);
        if (by !== null) this.group.setAttribute('aria-labelledby', by);
        const p = onIn(this.kept);
        for (const card of this.group.children) {
            const radio = card.firstChild, on = radio.dataset.value === p?.id;
            radio.setAttribute('aria-checked', String(on));
            radio.tabIndex = on ? 0 : -1;
            card.querySelector('.hk-themes-more').tabIndex = on ? 0 : -1;
        }
        if (p) this.syncMenu(p);
        if (this.editing) this.fill();
        if (this.id) for (const b of document.querySelectorAll(`hk-themes-bring-back[for="${CSS.escape(this.id)}"]`)) b.update?.();
    }
    /** The menu acts on the theme on: named for it, Reset to original for a shipped one alone. */
    syncMenu(p) {
        const last = this.kept.presets.length === 1, shipped = shippedOf(p) !== undefined, changed = changedFromShipped(p);
        this.menu.setAttribute('label', `More for ${p.name}`);
        const del = this.menu.querySelector('[data-act="delete"]');
        if (shipped && !this.resetItem.isConnected) del.before(this.resetItem);
        if (!shipped) this.resetItem.remove();
        greyed(this.resetItem, !changed, asShipped(p.name));
        greyed(del, last, lastStays);
    }

    // --- The dialog ---------------------------------------------------------------------------
    makeDialog(n) {
        const d = document.createElement('dialog'), id = `hk-themes-${n}`;
        d.className = 'hk-dialog hk-themes-editor';
        d.setAttribute('aria-labelledby', `${id}-title`);
        // Each reset arrow goes onto its colour's line, before the hex, once the colour is drawn (fill).
        const colour = (k, label) => `<div class="hk-themes-colour"><hk-color id="${id}-${k}" label="${label}"></hk-color><hk-reset for="${id}-${k}"></hk-reset></div>`;
        d.innerHTML = `<div class="hk-dialog-body"><div class="hk-dialog-head"><h3 class="hk-dialog-title" id="${id}-title"></h3>`
            + `<button class="hk-icon-button small" data-close aria-label="Close">${iconSvg('close')}</button></div>`
            + '<hk-field class="hk-themes-name-field"><label>Name</label><div class="hk-field-row"><input spellcheck="false"></div></hk-field>'
            + `<div class="hk-themes-colours">${colour('background', 'Background')}${colour('accent', 'Accent')}</div>`
            + '<div class="hk-dialog-actions"><button class="hk-button quiet" data-act="reset">Reset to original</button>'
            + '<button class="hk-button" data-act="cancel">Cancel</button><button class="hk-button primary" data-act="done"></button></div></div>';
        const field = d.querySelector('hk-field');
        field.check = v => (v.trim() ? '' : 'A theme needs a name');
        field.addEventListener('confirm', () => this.keepName());
        field.querySelector('input').addEventListener('blur', () => this.keepName());
        for (const k of ['background', 'accent']) {
            const c = d.querySelector(`#${id}-${k}`);
            // Each step of a drag, a right hex typed, a reset arrow: the colour is the theme's at once.
            const take = e => { if (e instanceof CustomEvent && this.editing && e.detail?.value) this.editChosen({ [k]: e.detail.value }); };
            c.addEventListener('input', take);
            c.addEventListener('change', take);
        }
        // Its fields' own input and change (a hex typed, a field left) are not the editor's, which an
        // app listening on hk-themes would take for its new state: stopped here, under it.
        for (const type of ['input', 'change']) d.addEventListener(type, e => e.stopPropagation());
        d.addEventListener('click', e => {
            const act = e.target.closest('.hk-dialog-actions [data-act]')?.dataset.act;
            if (act === 'reset') { const s = this.themes; this.change(resetToShipped(s, this.editing.id)); }
            if (act === 'cancel') this.finish(true);
            if (act === 'done') this.finish(false);
        });
        // Closed by the owner (Esc, the ×, Back): as Cancel. A field's own `leave` (Esc in it) bubbles
        // here too: only the dialog's own is its closing.
        d.addEventListener('leave', e => { if (e.target === d && this.editing) this.finish(true, false); });
        return d;
    }
    /** Opens the dialog on the theme on, or on a new one; the state now is what Cancel and Undo go back to. */
    edit(fresh) {
        const from = fresh ? this.newCard : document.activeElement, before = this.themes;
        this.editing = { fresh, before, id: '' };
        if (fresh) this.change(newPreset(before));
        this.editing.id = this.chosen.id;
        this.fill();
        openDialog(this.dialog, from);
        if (fresh) this.dialog.querySelector('hk-field input').select();
    }
    editChosen(changes) { this.change(editPreset(this.themes, this.editing.id, changes)); }
    /** The name typed, kept if it is one; else the field shows the one kept again. */
    keepName() {
        if (!this.editing) return;
        const field = this.dialog.querySelector('hk-field'), name = field.value.trim(), p = this.themes.presets.find(x => x.id === this.editing.id);
        if (!p) return;
        if (name && name !== p.name) this.editChosen({ name });
        else field.value = p.name;
    }
    /** The dialog showing the theme edited, as it is now. */
    fill() {
        const d = this.dialog, { fresh, id } = this.editing, p = this.themes.presets.find(x => x.id === id);
        if (!p) return;
        const shipped = shippedOf(p), changed = changedFromShipped(p);
        d.querySelector('.hk-dialog-title').textContent = fresh ? 'New theme' : 'Edit theme';
        const field = d.querySelector('hk-field');
        if (!field.contains(document.activeElement)) field.value = p.name;
        for (const k of ['background', 'accent']) {
            const c = d.querySelector(`hk-color[id$="-${k}"]`), arrow = d.querySelector(`hk-reset[for="${c.id}"]`);
            if (shipped) c.setAttribute('default', shipped[k]); else c.removeAttribute('default');
            if (c.value.toLowerCase() !== p[k]) c.value = p[k];
            arrow.hidden = !shipped;
            const hex = c.querySelector('.hk-color-head > hk-field');
            if (hex && arrow.nextElementSibling !== hex) hex.before(arrow);
        }
        const reset = d.querySelector('[data-act="reset"]');
        reset.hidden = !shipped;
        greyed(reset, !changed, asShipped(p.name));
        d.querySelector('[data-act="done"]').textContent = fresh ? 'Create' : 'Save';
    }
    /**
     * The dialog done with: cancelled, the state before it said again (a new theme gone, the colours
     * back); kept, the cards drawn, and an edit that changed anything says so, with an Undo. `close`
     * false where the owner has closed it already.
     */
    finish(cancelled, close = true) {
        const o = this.editing;
        if (!o) return;
        if (!cancelled) this.keepName();
        this.editing = null;
        if (close) closeDialog(this.dialog);
        if (cancelled && !same(o.before, this.themes)) this.change(o.before);
        else this.draw();
        // Focus: the cards are not drawn while the dialog is open, so its opener (the ⋮, or the card
        // a right-click focused) is still there; closing gives focus back to it, and draw() keeps it
        // on the same one.
        if (cancelled || o.fresh) return;
        const was = o.before.presets.find(p => p.id === o.id), now = this.themes.presets.find(p => p.id === o.id);
        if (was && now && !same(was, now)) message(`${was.name} changed`, { undo: () => this.change(o.before) });
    }
}
/** The preset on in a state: the one chosen, or the first if the choice is gone. */
const onIn = s => s.presets.find(p => p.id === s.chosen) ?? s.presets[0];
/** Greys an action that would do nothing now, its tooltip saying why; or ungreys it. */
function greyed(b, off, why) {
    if (off) { b.setAttribute('aria-disabled', 'true'); b.dataset.tip = why; } else { b.removeAttribute('aria-disabled'); delete b.dataset.tip; }
}
define('hk-themes', HkThemes);

/**
 * <hk-themes-bring-back for="themes">: Bring back deleted themes, a quiet button at the end of the
 * heading over the hk-themes it names (a Settings section's or a group of settings', just after it), there
 * only while a shipped theme is deleted. A press brings
 * each back in its place, saying so with an Undo, and leaves focus on the theme on.
 */
class HkThemesBringBack extends HTMLElement {
    connectedCallback() {
        if (!this.button) {
            this.button = document.createElement('button');
            this.button.type = 'button';
            this.button.className = 'hk-button quiet hk-on-heading';
            this.button.innerHTML = `${iconSvg('reset')}<span>Bring back deleted themes</span>`;
            this.button.addEventListener('click', () => {
                const t = this.target;
                if (!t) return;
                t.bringBack();
                if (this.hidden) { const on = t.querySelector('[role="radio"][tabindex="0"]'); if (on) quietFocus(on); }
            });
            this.append(this.button);
        }
        this.update();
        // The picker drawn after this, or defined later: looked for again once it is.
        if (!this.target?.wired) customElements.whenDefined('hk-themes').then(() => requestAnimationFrame(() => this.update()));
    }
    get target() { const t = document.getElementById(this.getAttribute('for') ?? ''); return t?.localName === 'hk-themes' ? t : null; }
    update() {
        const t = this.target;
        // Written before its picker by one innerHTML, it is defined first: the picker has no themes yet.
        this.hidden = !(t?.themes?.presets.length && canBringBack(t.themes));
    }
}
define('hk-themes-bring-back', HkThemesBringBack);
