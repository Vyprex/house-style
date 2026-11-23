// Buttons with words, from the options picked (web/options.js, part `button`): the main action, a
// plain one, a quiet one, one that destroys and a greyed one saying why, at the kit's size or its one
// small size, 32 high, beside a small icon button as they stand in a row; an action in a grey
// sentence under them; with the option, buttons that also say how far, each as wide as a row's
// cell; with the option, the main action and the status picker at a button's size as wide as a
// detail screen's first column, the cover large over them (H5, item 12; the owner, 2026-11-21): + Bookmark
// until the thing is in the library, then its status, the one way in (19b, the owner, 2026-11-23).
// What was pressed or chosen is said under them. The flat buttons of the
// selection bar and the tinted ones of a notice bar show on the list's and the notice's stages.

import { library, coverOf, statuses, statusNames, swatches } from '../common.js';

/** The part's markup; `print` for the markup shown to copy (the cover named). */
function markup(o, { print = false } = {}) {
    const c = o.small === 'on' ? ' small' : '';
    return `<div class="app-buttons">
    <button class="hk-button primary${c}">Download 5 chapters</button>
    <button class="hk-button${c}">Mark read</button>
    <button class="hk-button quiet${c}"><svg class="hk-icon" data-icon="close"></svg>Clear filters</button>
    <button class="hk-button danger${c}"><svg class="hk-icon" data-icon="delete"></svg>Delete 5 chapters</button>
    <button class="hk-button${c}" aria-disabled="true" data-tip="Nothing is picked">Move</button>
    <button class="hk-icon-button small" aria-label="More actions"><svg class="hk-icon" data-icon="more"></svg></button>
</div>
<p class="hk-secondary">Two chapters wait for the Asura login. <button class="hk-button inline">Log in</button></p>${o.progress === 'on' ? progress(c) : ''}${o.fill === 'on' ? fill(o, c, print) : ''}`;
}

/**
 * Buttons as wide as their column, a detail screen's first: the cover large over them where picked,
 * the main action, then the status picker: + Bookmark (its menu headed Bookmark as) until the thing
 * is in the library, its status once it is.
 */
function fill(o, c, print) {
    const s = library()[4], src = print ? `covers/${s.id}.jpg` : coverOf(s.title);
    const cover = o.cover === 'on' ? `
    <div class="hk-cover"><div class="hk-cover-picture hk-large"><img src="${src}" alt=""></div></div>` : '';
    const keep = `<hk-status class="hk-fill hk-large" menu="button-status" value="${o.library === 'on' ? s.status : ''}" placeholder="Bookmark" heading="Bookmark as"></hk-status>`;
    const menu = `
<hk-menu id="button-status" label="Status" value="">${statuses.map(v => `<button data-value="${v}" style="--hk-swatch: ${swatches[v]}"><span class="hk-swatch"></span>${statusNames[v]}</button>`).join('')}<hr><button class="danger" value="remove"><svg class="hk-icon" data-icon="delete"></svg>Remove from library</button></hk-menu>`;
    return `
<div class="app-column">${cover}
    <button class="hk-button primary hk-fill${c}"><svg class="hk-icon" data-icon="resume"></svg>Continue · Ch. ${s.read + 1}</button>
    ${keep}
</div>${menu}`;
}

/** Buttons that also say how far, each as wide as its cell: three new chapters, one half read, one not begun. */
const progress = c => `
<div class="app-buttons app-progress">
    <span class="app-cell"><button class="hk-button${c} hk-progress-button hk-fill new" style="--value: 0.979" aria-label="Read chapter 142, 3 new"><span>141 / 144</span><span class="hk-badge small">+3</span><svg class="hk-icon" data-icon="next"></svg></button></span>
    <span class="app-cell"><button class="hk-button${c} hk-progress-button hk-fill" style="--value: 0.4" aria-label="Read chapter 25"><span>24 / 60</span><svg class="hk-icon" data-icon="next"></svg></button></span>
    <span class="app-cell"><button class="hk-button${c} hk-progress-button hk-fill" style="--value: 0" aria-label="Start reading"><span>Start</span><svg class="hk-icon" data-icon="next"></svg></button></span>
</div>`;

function setup(root, o, { said }) {
    root.addEventListener('click', e => {
        const b = e.target instanceof Element && e.target.closest('button');
        if (b && !b.closest('hk-status, hk-menu') && b.getAttribute('aria-disabled') !== 'true') said.textContent = `Pressed: ${b.textContent.trim() || b.getAttribute('aria-label')}`;
    });
    root.addEventListener('change', e => { if (e.target.localName === 'hk-status') said.textContent = `Status: ${statusNames[e.detail.value]}`; });
    // Removed, as the app would: no status again, + Bookmark back in its place.
    root.addEventListener('confirm', e => { if (e.target.localName === 'hk-status') { e.target.value = ''; said.textContent = 'Removed from the library'; } });
}

export default { markup, setup };
