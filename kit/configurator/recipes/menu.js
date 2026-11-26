// A menu, from the options picked (web/options.js, part `menu`), as its four cards on the checks'
// page drew it. Not a filter: the Sort setting's menu, one of many (with Sort menu, the sorts, then
// the two orders of the one chosen), the actions on a row from its ⋮ or a right-click, Delete asking
// first, and the status pickers, one menu for each kind. A filter: its chips over a list, Type
// picking one, Genres several (in three states, left out on a second press), in columns with that
// option; with Search box, Creator's names found as they are typed; with Slider, Length's value of
// its own. With Count, each facet's count at its end, the series picking it would leave (a facet
// leaving none greyed, saying why), and, not a filter, each status's series. What each said is
// written under it; opening, choosing and closing are the kit's.

import { creators, esc, statuses, statusNames, swatches } from '../common.js';

const place = (id, name, body) => `<section class="app-place" aria-labelledby="${id}"><h3 class="hk-heading" id="${id}">${name}</h3>
${body}
</section>`;
const count = (o, n) => (o.detail === 'on' ? `<span class="hk-count">${n}</span>` : '');
const search = words => `<label class="hk-search hk-pill"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="${words}" aria-label="${words}"><button class="hk-search-clear" aria-label="Clear the search"><svg class="hk-icon" data-icon="close"></svg></button></label>`;

/** The Sort setting's sorts: its value, its words, its own order first and the two orders' words. */
const sorts = [['added', 'Recently added', 'descending', 'Newest first|Oldest first'], ['title', 'Title', 'ascending', 'A to Z|Z to A'],
    ['read', 'Last read', 'descending', 'Newest first|Oldest first'], ['unread', 'Unread chapters', 'descending', 'Most first|Fewest first']];
/** Each status's series in the library, for its count. */
const inStatus = { reading: 23, planning: 41, paused: 7, completed: 58, dropped: 4 };
const genreCounts = [['action', 'Action', 35], ['fantasy', 'Fantasy', 44], ['adventure', 'Adventure', 21], ['drama', 'Drama', 18], ['comedy', 'Comedy', 9], ['romance', 'Romance', 12]];
const typeCounts = [['manhwa', 'Manhwa', 153], ['manhua', 'Manhua', 35], ['manga', 'Manga', 11], ['novel', 'Novel', 0]];
const heads = { several: 'A series must have every genre picked', three: 'A series has every genre ticked and none crossed out · press again to leave one out' };
/** The series with at least n chapters: the library's, between the card's figures. */
const lengths = [[1, 199], [50, 152], [100, 109], [200, 38], [300, 0]];
const atLeast = n => { const i = lengths.findIndex(([m]) => m >= n), [[a, x], [b, y]] = i <= 0 ? [lengths[0], lengths[0]] : [lengths[i - 1], lengths[i]];
    return b === a ? x : Math.floor(x + ((y - x) * (n - a)) / (b - a)); };

function notFilter(o) {
    const sort = o.order === 'on'
        ? `<button class="hk-sort-menu" data-menu="app-sort"><span class="hk-sort-sign"></span><span data-menu-value></span><svg class="hk-icon" data-icon="opens-here"></svg></button></div>
    <hk-menu id="app-sort" label="Sort" value="added" order="descending">${sorts.map(([v, n, first, orders]) => `<button data-value="${v}"${first === 'descending' ? ' data-first="descending"' : ''} data-orders="${orders}">${n}</button>`).join('')}</hk-menu>`
        : `<button class="hk-button" data-menu="app-sort"><hk-fit data-menu-value></hk-fit><svg class="hk-icon" data-icon="opens-here"></svg></button></div>
    <hk-menu id="app-sort" label="Sort" value="added">${sorts.map(([v, n]) => `<button data-value="${v}">${n}</button>`).join('')}</hk-menu>`;
    const statusItem = s => `<button data-value="${s}" style="--hk-swatch: ${swatches[s]}"><span class="hk-swatch"></span>${statusNames[s]}${count(o, inStatus[s])}</button>`;
    return [place('app-sort-name', 'One of many', `<div class="hk-setting-row"><span class="hk-setting-label">Sort</span>
    ${sort}`),
    place('app-row-name', 'Actions on a row', `<div class="hk-list" style="--hk-columns: minmax(0, 1fr) 40px">
        <div class="hk-row" tabindex="0" data-context-menu="app-row"><span class="hk-row-main"><span class="hk-row-text"><span>Solo Leveling</span><span class="hk-secondary">Chapter 56 · 3 h ago</span></span></span>
            <span class="hk-end"><button class="hk-icon-button small" aria-label="More actions" data-menu="app-row"><svg class="hk-icon" data-icon="more"></svg></button></span></div></div>
    <hk-menu id="app-row" label="Solo Leveling">
        <button data-act="Edit"><svg class="hk-icon" data-icon="edit"></svg>Edit</button>
        <button data-act="Download"><svg class="hk-icon" data-icon="download"></svg>Download</button>
        <button data-act="Mark read"><svg class="hk-icon" data-icon="done"></svg>Mark read</button>
        <button aria-disabled="true" data-tip="Sync: waiting for the connection"><svg class="hk-icon" data-icon="syncing"></svg>Sync now</button>
        <hr><button class="danger" data-dialog="app-delete"><svg class="hk-icon" data-icon="delete"></svg>Delete 5 chapters…</button></hk-menu>
    <dialog class="hk-dialog" id="app-delete" aria-labelledby="app-delete-title">
        <div class="hk-dialog-body"><h3 class="hk-dialog-title" id="app-delete-title">Delete 5 chapters of Solo Leveling?</h3>
            <p>Their files leave this device; Undo cannot bring them back.</p>
            <div class="hk-dialog-actions"><button class="hk-button" data-close autofocus>Cancel</button><button class="hk-button danger primary" id="app-delete-do">Delete 5 chapters</button></div></div>
    </dialog>`),
    place('app-status-name', 'Status pickers', `<div class="app-buttons"><span class="app-cell"><hk-status class="hk-fill" menu="app-status" value="reading"></hk-status></span>
        <hk-status menu="app-status" value="planning"></hk-status><hk-status menu="app-state" value="ready"></hk-status><hk-status menu="app-state" value="draft"></hk-status></div>
    <hk-menu id="app-status" label="Status" value="">${statuses.map(statusItem).join('')}
        <hr><button class="danger" value="remove"><svg class="hk-icon" data-icon="delete"></svg>Remove from library</button></hk-menu>
    <hk-menu id="app-state" label="State" value="">
        <button data-value="ready" style="--hk-swatch: var(--good)"><span class="hk-swatch"></span>Ready</button>
        <button data-value="waiting" style="--hk-swatch: var(--warn)"><span class="hk-swatch"></span>Waiting</button>
        <button data-value="draft"><span class="hk-swatch"></span>Draft</button></hk-menu>`)].join('\n');
}

function filter(o) {
    const mode = o.facets, digits = ' style="--hk-count-digits: 3"';
    const facet = ([v, n, c]) => (c === 0 && o.detail === 'on'
        ? `<button data-value="${v}" aria-disabled="true" data-tip="No series found is a ${n.toLowerCase()}">${n}${count(o, c)}</button>` : `<button data-value="${v}">${n}${count(o, c)}</button>`);
    const main = mode === 'one'
        ? `<hk-menu id="app-type" label="Type" facets="one"${digits}>${typeCounts.map(facet).join('')}</hk-menu>`
        : `<hk-menu id="app-genres" label="Genres" facets="${mode}"><p class="hk-menu-head">${heads[mode]}</p>
        ${o.columns === 'on' ? `<div class="hk-menu-columns">${genreCounts.map(facet).join('')}</div>` : genreCounts.map(facet).join('')}</hk-menu>`;
    const chips = [mode === 'one' ? ['app-type', 'Type'] : ['app-genres', 'Genres'], o.field === 'on' && ['app-creator', 'Creator'], o.own === 'on' && ['app-length', 'Length']].filter(Boolean);
    const creator = o.field === 'on' ? `
    <hk-menu id="app-creator" label="Creator" facets="${mode}">${search('Find an author or artist')}
        <div class="hk-menu-list"></div></hk-menu>` : '';
    const length = o.own === 'on' ? `
    <hk-menu id="app-length" label="Length" facets="${mode}"${digits}>${[50, 100, 200].map(n => `<button data-value="${n}">${n}+ chapters${count(o, atLeast(n))}</button>`).join('')}<button data-own="{n}+ chapters">${count(o, atLeast(75))}</button>
        <hk-slider bare min="1" max="300" step="1" value="75" label="At least this many chapters"></hk-slider></hk-menu>` : '';
    return place('app-filter-name', 'Facets of a filter', `<div class="app-buttons" style="--hk-filter-width: 148px">${chips.map(([id, label]) => `<hk-filter menu="${id}" label="${label}"></hk-filter>`).join('')}</div>
    ${main}${creator}${length}`);
}

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    return o.facets === 'none' ? notFilter(o) : filter(o);
}

function setup(root, o, { said }) {
    const say = words => { said.textContent = words; };
    const named = e => e.target.getAttribute('label');
    root.addEventListener('change', e => {
        if (e.target.localName !== 'hk-menu' && e.target.localName !== 'hk-status') return;
        const v = e.detail?.value;
        say(`${named(e) ?? 'The status'} said change: ${v && typeof v === 'object' && !Array.isArray(v) ? `in ${v.in.join(', ') || 'none'}, out ${v.out.join(', ') || 'none'}` : [v].flat().join(', ') || 'none'}`);
    });
    root.addEventListener('sort', e => say(`Sort said sort: ${e.detail.value}, ${e.detail.order}`));
    for (const b of root.querySelectorAll('[data-act]')) b.addEventListener('click', () => say(`Pressed: ${b.dataset.act}`));
    root.querySelector('#app-delete-do')?.addEventListener('click', () => say('Deleted 5 chapters'));
    // Creator: the names found as they are typed, the picked first, as many as eight.
    const creator = root.querySelector('#app-creator');
    if (creator) {
        const field = creator.querySelector('input'), list = creator.querySelector('.hk-menu-list');
        const facet = n => `<button data-value="${esc(n)}">${esc(n)}${count(o, 3 + (n.length % 9))}</button>`;
        const find = () => {
            const typed = field.value.trim().toLowerCase(), picked = [creator.getAttribute('value') ?? ''].join('').split('|').filter(Boolean);
            const hits = typed.length < 2 ? [] : creators.filter(n => n.toLowerCase().includes(typed) && !picked.includes(n));
            list.innerHTML = picked.map(facet).join('') + (typed.length < 2 ? `<p class="hk-menu-head">Type two letters of a name: the library has ${creators.length} authors and artists</p>`
                : !hits.length ? '<p class="hk-menu-head">No author or artist is called that</p>' : hits.slice(0, 8).map(facet).join(''));
        };
        field.addEventListener('input', find);
        creator.addEventListener('change', find);
        find();
    }
    // Length: the series a value of one's own would leave, written as the slider moves.
    const length = root.querySelector('#app-length');
    length?.addEventListener('slide', e => {
        const c = length.querySelector('[data-own] .hk-count');
        if (c) c.textContent = atLeast(e.detail.value);
        say(`Length said slide: ${e.detail.value}`);
    });
}

export default { markup, setup };
