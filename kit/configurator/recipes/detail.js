// A detail screen, from the options picked (web/options.js, part `detail`; H5, item 12): Manhwara's
// series page, its first column. The art across the top; the cover large, its sync sign at its
// corner; the main action as wide as the column, then Bookmark, or once in the library the status
// picker at a button's size in its place; the facts, Your rating a small number field and AniList a
// menu's opener. The second column, the title and a line under it (item 13 brings the rest). What is
// pressed or chosen is written under the stage.

import { library, coverOf, esc, statuses, statusNames, swatches } from '../common.js';

/** The part's markup; `print` for the markup shown to copy (the cover named). */
function markup(o, { print = false } = {}) {
    const s = library()[4], src = print ? `covers/${s.id}.jpg` : coverOf(s.title), next = s.read + 1;
    const keep = o.library === 'in'
        ? `<hk-status class="hk-fill hk-large" menu="detail-status" value="${s.status}"></hk-status>`
        : '<button class="hk-button hk-fill" data-act="bookmark">Bookmark</button>';
    return `<div class="hk-detail">
    <span class="hk-backdrop" style="--hk-art: url('${src}')"></span>
    <div class="hk-detail-side">
        <div class="hk-cover"><div class="hk-cover-picture hk-large"><img src="${src}" alt=""></div>
            <span class="hk-sign hk-corner hk-bottom" role="img" aria-label="Synced with AniList"><svg class="hk-icon" data-icon="done"></svg></span></div>
        <button class="hk-button primary hk-fill" data-act="read"><svg class="hk-icon" data-icon="resume"></svg>Continue · Ch. ${next}</button>
        ${keep}
        <dl class="hk-facts">
            <dt>Your rating</dt><dd><hk-number class="small" min="1" max="10" step="0.5" value="8.5" label="Your rating"></hk-number></dd>
            <dt>Progress</dt><dd>${s.read} of ${s.total}</dd>
            <dt>On the site</dt><dd>${s.total} chapters</dd>
            <dt>Latest</dt><dd>2 d ago</dd>
            <dt>Downloaded</dt><dd>12</dd>
            <dt>AniList</dt><dd><button data-menu="detail-anilist">Linked<svg class="hk-icon" data-icon="opens-here"></svg></button></dd>
        </dl>
    </div>
    <div class="hk-detail-main">
        <h1 class="hk-title">${esc(s.title)}</h1>
        <p class="hk-secondary">By ${esc(s.author)}${s.artist !== s.author ? ` · art by ${esc(s.artist)}` : ''} · ${s.genres.join(' · ')}</p>
    </div>
</div>
<hk-menu id="detail-anilist" label="AniList"><button value="open"><svg class="hk-icon" data-icon="leaves-app"></svg>Open on AniList</button><button value="unlink">Unlink</button></hk-menu>
<hk-menu id="detail-status" label="Status" value="">${statuses.map(v => `<button data-value="${v}" style="--hk-swatch: ${swatches[v]}"><span class="hk-swatch"></span>${statusNames[v]}</button>`).join('')}<hr><button class="danger" value="remove"><svg class="hk-icon" data-icon="delete"></svg>Remove from library</button></hk-menu>`;
}

function setup(root, o, { said }) {
    root.addEventListener('click', e => {
        const b = e.target.closest?.('[data-act]');
        if (b) said.textContent = `Pressed: ${b.textContent.trim()}`;
        const item = e.target.closest?.('#detail-anilist button[value]');
        if (item) said.textContent = `AniList: ${item.value === 'open' ? 'opened' : 'unlinked'}`;
    });
    root.addEventListener('change', e => {
        if (e.target.localName === 'hk-status') said.textContent = `Status: ${statusNames[e.detail.value]}`;
        else if (e.target.localName === 'hk-number') said.textContent = `Your rating: ${e.target.value}`;
    });
    root.addEventListener('confirm', e => {
        if (e.target.localName === 'hk-status') said.textContent = 'Removed from the library';
    });
}

export default { markup, setup };
