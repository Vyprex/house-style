// The shell, from the options picked (web/options.js: the pattern `shell`, which bar; the parts
// `topbar` and `rail`, each bar's options, recipes/topbar.js and rail.js drawing through this one,
// as do bell.js and global-search.js): Manhwara's places in either of the two shells, the window
// being the stage; an option a page does not have stands at the kit's default. A top bar: the name, Home and the Library as one
// switch, the search centred, the bell, Downloads and Settings at its end. A rail: Home and the
// Library as places, the bell, Downloads and Settings at its foot, the search alone in a top line
// beside it. The search a button opening the search popup (Ctrl K, /), what is typed written under
// the stage. With an address in the field, Novara's kind of field and Load in place of the search.
// Below the top bar's least, what gives way in the order picked and the icons folding in theirs
// (topbar.js), the bell staying unless picked to fold. The bell's count on its corner, in both
// shells (the badge's .hk-on-icon), how many the stage's pick, none leaving it out. The bell opens
// its list (H5, items 5 and 20: the pattern `bell`, a list in a layer in a panel), its rows as many as make up the count, none its empty line;
// a row's Mark read takes it away and the count with it.
// The page under it is long enough to scroll, so what stays in place is seen to. What was pressed
// is written under the stage.

import { library, coverOf, esc, ago } from '../common.js';
import { close } from '../../web/layers.js';

const places = [['home', 'Home', 'home'], ['library', 'Library', 'library']];
// Each icon: its id, its name (an icon button's label), its icon, and its word as a rail block.
const icons = [['bell', 'New chapters', 'needs-you', 'New'], ['downloads', 'Downloads', 'download', 'Downloads'], ['settings', 'Settings', 'settings', 'Settings']];
const icon = name => `<svg class="hk-icon" data-icon="${name}"></svg>`;
/** The bell's count on its corner and in its name, none while nothing is new (the stage's pick). */
const count = o => (o.count === 'none' ? '' : `<span class="hk-badge hk-on-icon">${o.count}</span>`);
const bellName = o => (o.count === 'none' ? 'New chapters' : `New chapters, ${o.count}`);

// The bell's list: the series with new chapters, the latest first, each with how many and when.
const news = [[4, 3, 2], [11, 1, 5], [1, 2, 9], [16, 1, 26], [8, 4, 30], [20, 1, 49], [13, 2, 52], [6, 1, 70], [18, 1, 96], [2, 3, 120], [23, 1, 150], [9, 2, 200]];
/** The rows that make up the count: as many as reach it, the last taking what is left (19: ten rows; 128: all, the last 108). */
function newsOf(count) {
    const rows = [];
    let left = count === 'none' ? 0 : Number(count);
    const series = library();
    for (const [i, n, h] of news) {
        if (left <= 0) break;
        const last = rows.length === news.length - 1, take = last ? left : Math.min(n, left);
        rows.push({ s: series[i], n: take, h });
        left -= take;
    }
    return rows;
}
const chapters = ({ s, n }) => (n === 1 ? `Chapter ${s.total}` : `Chapters ${s.total - n + 1}–${s.total}`);
const newsRow = r => `<div class="hk-row" role="listitem" data-series="${r.s.id}" data-new="${r.n}"><a class="hk-row-main" href="#series/${r.s.id}"><img class="hk-picture" src="${coverOf(r.s.title)}" alt=""><span class="hk-row-text"><span>${esc(r.s.title)}</span><span>${chapters(r)}</span></span></a>`
    + `<div class="hk-row-end-swap"><span class="hk-row-end-words"><span>${ago(r.h)}</span><span class="hk-badge">+${r.n}</span></span><button class="hk-icon-button" aria-label="Mark read" data-tip="Mark read: the chapters stay unread"><svg class="hk-icon" data-icon="done"></svg></button></div></div>`;
const emptyNews = '<div class="hk-empty"><p>You\'re up to date on everything you follow closely.</p></div>';
/** The list the bell opens, a list in a layer (the list's kind layer): its heading line, its rows in their scroll (or the empty line), its foot See all and the setting. */
const bellList = o => {
    const rows = newsOf(o.count);
    return `
        <hk-popover id="bell-list" class="hk-bell-list" label="New chapters"><div class="hk-list hk-in-layer">
            <div class="hk-list-title"><h2>New chapters</h2>${o.count === 'none' ? '' : `<span class="hk-list-count">${o.count}</span>`}</div>
            ${rows.length ? `<div class="hk-scroll"><div class="hk-scroll-area" role="list" aria-label="New chapters">${rows.map(newsRow).join('')}</div><hk-scrollbar></hk-scrollbar></div>` : emptyNews}
            <div class="hk-list-foot"><a class="hk-see-all" href="#new-chapters">See all<svg class="hk-icon" data-icon="next"></svg></a>
            <div class="hk-setting-row"><span class="hk-setting-label">Only series I'm caught up on</span><hk-switch label="Only series I'm caught up on" checked></hk-switch></div></div>
        </div></hk-popover>`;
};

/** The search button, or the address and Load; the same in a top bar and beside a rail. */
const field = o => (o.field === 'on'
    ? `<div class="app-address"><input class="hk-input" type="url" value="https://chikari.moe/novels/the-salt-road" aria-label="A series' address"><button class="hk-button primary">Load</button></div>`
    : `<button class="hk-search hk-pill hk-opens" data-dialog="app-search" aria-label="Search Asura" aria-keyshortcuts="Control+K /"><svg class="hk-icon" data-icon="search"></svg><span>Search</span><kbd class="hk-key-sign">Ctrl K</kbd></button>`);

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
const kits = { kind: 'top', field: 'off', gives: 'words-more-search', fold: 'settings-downloads', middle: 'off', count: '19' };

/** The shell's markup; nothing differs for the markup shown to copy. */
function draw(o) {
    const wide = o.field === 'on' ? ' hk-wide' : '';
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
        <header class="hk-topbar${wide}"><div class="hk-topbar-field">${field(o)}</div></header>${popup(o)}${bellList(o)}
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
        <header class="hk-topbar${wide}"${gives}>
            <div class="hk-topbar-start"><a class="hk-app-name" href="#home" data-place="home">Manhwara</a>
                <nav class="hk-place-switch" aria-label="Places">${places.map(([id, name, ic], i) => `<a href="#${id}" data-place="${id}"${i === 0 ? ' aria-current="page"' : ''}>${icon(ic)}${name}</a>`).join('')}</nav></div>
            <div class="hk-topbar-field">${field(o)}</div>
            <div class="hk-topbar-end">${icons.map(([id, name, ic]) => id === 'bell'
        ? `<button class="hk-icon-button" data-menu="bell-list"${turn(id)} aria-label="${bellName(o)}">${icon(ic)}${count(o)}</button>`
        : `<a class="hk-icon-button" href="#${id}" data-place="${id}"${turn(id)} aria-label="${name}">${icon(ic)}</a>`).join('')}</div>
        </header>${popup(o)}${bellList(o)}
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
    // The bell's list: a row or See all opens its screen and closes the list; Mark read takes the
    // row away, the count with it, focus on the next row (or the list, the last gone).
    const list = root.querySelector('.hk-bell-list');
    const titleOf = el => library().find(s => s.id === el.closest('[data-series]')?.dataset.series)?.title;
    list.addEventListener('click', e => {
        const t = e.target instanceof Element ? e.target : null;
        const opened = t?.closest('.hk-row-main, .hk-see-all'), done = t?.closest('.hk-row-end-swap > button');
        if (opened) {
            e.preventDefault();
            said.textContent = opened.matches('.hk-see-all') ? 'See all: New chapters' : `Opened: ${titleOf(opened)}`;
            close(list);
        } else if (done) {
            const row = done.closest('.hk-row'), next = row.nextElementSibling ?? row.previousElementSibling;
            const left = [...list.querySelectorAll('.hk-row')].reduce((n, r) => n + Number(r.dataset.new), 0) - Number(row.dataset.new);
            said.textContent = `Marked read: ${titleOf(row)}`;
            row.remove();
            const counted = { ...o, count: left ? String(left) : 'none' };
            for (const bell of root.querySelectorAll('[data-menu="bell-list"]')) {
                bell.querySelector('.hk-on-icon')?.remove();
                bell.insertAdjacentHTML('beforeend', count(counted));
                bell.setAttribute('aria-label', bellName(counted));
            }
            const head = list.querySelector('.hk-list-title');
            head.querySelector('.hk-list-count')?.remove();
            if (left) head.insertAdjacentHTML('beforeend', `<span class="hk-list-count">${left}</span>`);
            else list.querySelector('.hk-in-layer > .hk-scroll').outerHTML = emptyNews;
            if (next) next.querySelector('.hk-row-main').focus(); else { list.tabIndex = -1; list.focus(); }
        }
    });
    list.addEventListener('change', e => { said.textContent = `Only series I'm caught up on: ${e.detail?.value ? 'on' : 'off'}`; });
    const search = root.querySelector('.hk-search-popup');
    search?.addEventListener('input', e => { said.textContent = e.target.value ? `Searching: ${e.target.value}` : 'The search emptied'; });
    search?.addEventListener('leave', e => { said.textContent = `The search said leave: ${e.detail.value}`; });
}

export default {
    markup: (o, how) => draw({ ...kits, ...o }, how),
    setup: (root, o, how) => act(root, { ...kits, ...o }, how),
};
