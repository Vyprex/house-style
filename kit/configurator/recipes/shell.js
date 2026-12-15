// The shell, from the options picked (web/options.js: the pattern `shell`, which bar; the parts
// `topbar` and `rail`, each bar's options, recipes/topbar.js and rail.js drawing through this one,
// as did Manhwara's bell.js and global-search.js, now in reviews/h5-2026-11-18/manhwara/recipes/): Manhwara's places in either of the two shells, the window
// being the stage; an option a page does not have stands at the kit's default. A top bar: the name, Home and the Library as one
// switch, the search centred, the bell, Downloads and Settings at its end. A rail: Home and the
// Library as places, the bell, Downloads and Settings at its foot, the search alone in a top line
// beside it. The search a button opening the search popup (Ctrl K, /), a pill or a box as picked, what is typed written under
// the stage. With an address in the field, Novara's kind of field and Load in place of the search.
// Below the top bar's least, what gives way in the order picked and the icons folding in theirs
// (topbar.js), the bell staying unless picked to fold. The bell's count on its corner, in both
// shells (the badge's .hk-on-icon), how many the stage's pick, none leaving it out. The bell opens
// a panel under it or beside the rail, the app's list in it, here a stand-in, a link before a button,
// so a key's focus is seen to go to the link (an app's own passes its panel, as Manhwara's bell.js).
// What the search popup finds is the app's too, here a stand-in (an app's own says finds: false and
// writes its own, as Manhwara's global-search.js): the series whose title holds the words,
// rows chosen from the field (topbar.js), nothing typed or found leaving the list empty; at its foot
// the link to the search page with the words, where Enter with no row chosen goes.
// The page under it is long enough to scroll, so what stays in place is seen to. What was pressed
// is written under the stage.

import { library, coverOf, esc } from '../common.js';
import { closeDialog } from '../../web/layers.js';

const places = [['home', 'Home', 'home'], ['library', 'Library', 'library']];
// Each icon: its id, its name (an icon button's label), its icon, and its word as a rail block.
const icons = [['bell', 'New chapters', 'needs-you', 'New'], ['downloads', 'Downloads', 'download', 'Downloads'], ['settings', 'Settings', 'settings', 'Settings']];
const icon = name => `<svg class="hk-icon" data-icon="${name}"></svg>`;
/** The bell's count on its corner and in its name, none while nothing is new (the stage's pick). */
const count = o => (o.count === 'none' ? '' : `<span class="hk-badge hk-on-icon">${o.count}</span>`);
const bellName = o => (o.count === 'none' ? 'New chapters' : `New chapters, ${o.count}`);

/** A dot on Settings, the top bar's (the stage's pick, H9 item 10): the accent, or amber asking a look; its name saying it. */
const dot = o => (!o.dot || o.dot === 'none' ? '' : `<span class="hk-dot${o.dot === 'warn' ? ' warn' : ''}"></span>`);
const dotName = o => (!o.dot || o.dot === 'none' ? 'Settings' : o.dot === 'warn' ? 'Settings, a backup failed' : 'Settings, a new look to try');

/** The panel the bell opens, the app's list in it: here a stand-in of a list's size, a link before a button (an app's own, as Manhwara's, passes its panel). */
const panel = (o, print) => o.panel ?? `
        <hk-popover id="bell-list" label="New chapters">${print ? '<!-- the app\'s list -->' : '<div class="app-panel"><a href="#new-chapters">What is new: the app\'s list</a><button class="hk-button small" type="button">Its act</button></div>'}</hk-popover>`;

/** What the search popup finds, the app's: here a stand-in, the series whose title holds the words, each a row chosen from the field. */
const foundRow = s => `<div class="hk-row" role="option" aria-selected="false" data-series="${s.id}"><a class="hk-row-main" href="#series/${s.id}"><img class="hk-picture" src="${coverOf(s.title)}" alt=""><span class="hk-row-text"><span>${esc(s.title)}</span><span>${s.total} chapters</span></span></a></div>`;
function found(words) {
    const hits = words ? library().filter(s => s.title.toLowerCase().includes(words.toLowerCase())) : [];
    return hits.length ? `<div class="hk-scroll"><div class="hk-scroll-area"><div role="listbox" aria-label="Found">${hits.map(foundRow).join('')}</div></div><hk-scrollbar></hk-scrollbar></div>`
        + `<div class="hk-list-foot"><a href="#search" data-search-page><span>${hits.length} found ·</span>Open the search page</a></div>` : '';
}

/** The search button, or the address and Load; the same in a top bar and beside a rail. */
const field = o => (o.field === 'on'
    ? `<div class="app-address"><input class="hk-input" type="url" value="https://chikari.moe/novels/the-salt-road" aria-label="A series' address"><button class="hk-button primary">Load</button></div>`
    : `<button class="hk-search${o.shape === 'field' ? '' : ' hk-pill'} hk-opens" data-dialog="app-search" aria-label="Search Asura" aria-keyshortcuts="Control+K /"><svg class="hk-icon" data-icon="search"></svg><span>Search</span><kbd class="hk-key-sign">Ctrl K</kbd></button>`);

/** The search popup the button opens, outside the bar's field (hidden as it gives way); none with an address. */
const popup = o => (o.field === 'on' ? '' : `
        <dialog class="hk-dialog hk-wide hk-top hk-search-popup" id="app-search" aria-label="Search Asura">
            <label class="hk-search hk-large"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="Search Asura" aria-label="Search Asura" autofocus><button class="hk-search-clear" aria-label="Clear the search"><svg class="hk-icon" data-icon="close"></svg></button></label>
            <div class="hk-list hk-in-layer"></div>
        </dialog>`);

/** The page: Home's shelves, each a heading over one row of covers. */
function page() {
    const series = library(), shelves = ['Continue reading', 'Popular this week', 'New on Asura', 'Because you read Salt Road', 'Completed'];
    return `<main class="app-page"><h1 class="hk-title">Home</h1>
${shelves.map((name, i) => `    <section><h2 class="hk-heading">${name}</h2><div class="app-covers">${series.slice(i * 3, i * 3 + 8).map(s => `<img src="${coverOf(s.title)}" alt="${esc(s.title)}">`).join('')}</div></section>`).join('\n')}
</main>`;
}

/** Each bar's options at the kit's default, for a page that does not have them. */
const kits = { kind: 'top', shape: 'pill', field: 'off', gives: 'words-more-search', fold: 'settings-downloads', lean: 'off', middle: 'off', count: '19', dot: 'none' };

/** The shell's markup; in the markup shown to copy the panel's stand-in is a comment. */
function draw(o, how) {
    const wide = o.field === 'on' ? ' hk-wide' : '';
    const lean = o.lean === 'on' ? ' hk-lean' : '';
    if (o.kind === 'rail') {
        return `<div class="hk-shell">
    <nav class="hk-rail${o.middle === 'on' ? ' hk-middle' : ''}" aria-label="Places">
        <div class="hk-rail-places">
${places.map(([id, name, ic], i) => `            <a class="hk-place" href="#${id}" data-place="${id}"${i === 0 ? ' aria-current="page"' : ''}>${icon(ic)}${name}</a>`).join('\n')}
        </div>
        <div class="hk-rail-foot">
${icons.map(([id, , ic, word]) => id === 'bell'
        ? `            <button class="hk-place" data-menu="bell-list"${o.count === 'none' ? '' : ` aria-label="${bellName(o)}"`}>${icon(ic)}${word}${count(o)}</button>`
        : `            <a class="hk-place" href="#${id}" data-place="${id}">${icon(ic)}${word}</a>`).join('\n')}
        </div>
    </nav>
    <div>
        <header class="hk-topbar${wide}"><div class="hk-topbar-field">${field(o)}</div></header>${popup(o)}${panel(o, how?.print)}
        ${page()}
    </div>
</div>`;
    }
    // What gives way and each icon's turn, the app's: written only where they differ from the kit's.
    const gives = o.gives === 'words-more-search' ? '' : ` data-hk-give-way="${o.gives === 'none' ? 'none' : o.gives.replaceAll('-', ' ')}"`;
    const folding = o.fold === 'none' ? [] : o.fold.split('-');
    const kits = icons.map(([id]) => id).filter(id => folding.includes(id)).reverse().join('-');
    const turn = id => (!folding.includes(id) ? ' data-hk-stay' : o.fold === kits ? '' : ` data-hk-fold="${folding.indexOf(id) + 1}"`);
    return `<div class="hk-shell">
    <div>
        <header class="hk-topbar${wide}${lean}"${gives}>
            <div class="hk-topbar-start"><a class="hk-app-name" href="#home" data-place="home">Manhwara</a>
                <nav class="hk-place-switch" aria-label="Places">${places.map(([id, name, ic], i) => `<a href="#${id}" data-place="${id}"${i === 0 ? ' aria-current="page"' : ''}>${icon(ic)}${name}</a>`).join('')}</nav></div>
            <div class="hk-topbar-field">${field(o)}</div>
            <div class="hk-topbar-end">${icons.map(([id, name, ic]) => id === 'bell'
        ? `<button class="hk-icon-button" data-menu="bell-list"${turn(id)} aria-label="${bellName(o)}">${icon(ic)}${count(o)}</button>`
        : `<a class="hk-icon-button" href="#${id}" data-place="${id}"${turn(id)} aria-label="${id === 'settings' ? dotName(o) : name}">${icon(ic)}${id === 'settings' ? dot(o) : ''}</a>`).join('')}</div>
        </header>${popup(o)}${panel(o, how?.print)}
        ${page()}
    </div>
</div>`;
}

function act(root, o, { said }) {
    const names = Object.fromEntries([...places, ...icons].map(([id, name]) => [id, name]));
    // A place shown: it alone marked, in the rail or the switch, and an icon at the end alike.
    root.addEventListener('click', e => {
        const place = e.target.closest('[data-place]');
        if (place) {
            e.preventDefault();
            for (const p of root.querySelectorAll('[data-place]')) {
                if (p.dataset.place === place.dataset.place && !p.classList.contains('hk-app-name')) p.setAttribute('aria-current', 'page'); else p.removeAttribute('aria-current');
            }
            said.textContent = `${names[place.dataset.place]} shown`;
        }
    });
    const search = root.querySelector('.hk-search-popup');
    search?.addEventListener('input', e => { said.textContent = e.target.value ? `Searching: ${e.target.value}` : 'The search emptied'; });
    search?.addEventListener('leave', e => { said.textContent = `The search said leave: ${e.detail.value}`; });
    if (!search || o.finds === false) return;
    // The stand-in for what it finds: redrawn as the words change; a row opened closes the popup.
    const body = search.querySelector('.hk-in-layer'), words = search.querySelector('.hk-search > input');
    words.addEventListener('input', () => { body.innerHTML = found(words.value.trim()); });
    body.addEventListener('click', e => {
        const page = e.target instanceof Element && e.target.closest('a[data-search-page]');
        if (page) { e.preventDefault(); said.textContent = `The search page: ${words.value.trim()}`; closeDialog(search); return; }
        const open = e.target instanceof Element && e.target.closest('a.hk-row-main');
        if (!open) return;
        e.preventDefault();
        said.textContent = `Opened: ${library().find(s => s.id === open.closest('[data-series]').dataset.series).title}`;
        closeDialog(search);
    });
}

/** The bell's count and name, for an app's own list that changes them (Manhwara's bell.js). */
export { count, bellName };

export default {
    markup: (o, how) => draw({ ...kits, ...o }, how),
    setup: (root, o, how) => act(root, { ...kits, ...o }, how),
};
