// A list of things, from the options picked (web/options.js, part `list`): `markup` writes what an
// app writes — the list's top, its head row, the rows of the sample library, the selection bar —
// and `setup` does what the app does around the kit: it searches, filters and sorts the rows, writes
// them again for another view, deletes what the bar confirms, loads. The kit's own behaviour
// (picking, the bar, the menus, the scrollbar) is the kit's, wired by nothing here.

import { library, statusNames, statuses, swatches, ago, coverOf, fillIcons, esc, creators, genres, types } from '../common.js';
import { markWords } from '../../web/controls.js';

const kinds = { page: '', box: '', cards: 'hk-card-list', covers: 'hk-cover-grid' };
const isRows = kind => kind === 'page' || kind === 'box';
const sortNames = { title: 'Title', chapter: 'Read', status: 'Status', rating: 'Rating', updated: 'Updated' };
/** The sorts a list offers: by rating only where each item shows its rating. */
const sortsOf = o => Object.entries(sortNames).filter(([v]) => v !== 'rating' || o.rating === 'on');
/** Each sort's two orders, its own first, for the sort menu; Status has one, the statuses' own order. */
const ordersOf = { title: 'A to Z|Z to A', chapter: 'Most read|Least read', status: 'Status', rating: 'Highest first|Lowest first', updated: 'Newest first|Oldest first' };
/**
 * The filters that open facets: one of them, or several in columns, or names found
 * by a field; the genres in three states (H6), each ticked, left out or off, under no grey line (a
 * description only where needed; Manhwara, 12-10). The rare ones stand behind More where the list has it.
 */
const hasGenre = (s, g) => s.genres.some(x => x.toLowerCase() === g);
const facetFilters = [
    { id: 'f-genres', label: 'Genres', facets: 'three', values: genres.map(g => [g.toLowerCase(), g]),
        test: (s, v, out = []) => v.every(g => hasGenre(s, g)) && !out.some(g => hasGenre(s, g)) },
    { id: 'f-type', label: 'Type', facets: 'one', values: types.map(t => [t.toLowerCase(), t]), test: (s, v) => v.includes(s.type.toLowerCase()) },
    { id: 'f-status', label: 'Status', facets: 'one', values: statuses.map(s => [s, statusNames[s]]), test: (s, v) => v.includes(s.status) },
    { id: 'f-creator', label: 'Creator', facets: 'one', rare: true, field: 'Find an author or artist', test: (s, v) => v.includes(s.author) || v.includes(s.artist) },
];
/** The lone chip among the filters: only the series with new chapters. */
const freshChip = '<hk-chips class="hk-filter-width" aria-label="Show"><button data-value="new">New chapters</button></hk-chips>';
/** The filters' one width, on the tools and on More's panel. */
const filterWidth = '--hk-filter-width: 148px';
/** How many names the Creator filter's field shows at most, most series first. */
const namesShown = 8;
const firstOf = v => (v === 'updated' || v === 'chapter' || v === 'rating' ? 'descending' : 'ascending');
const groupsOf = [['today', 'Today', s => s.hoursAgo < 24], ['yesterday', 'Yesterday', s => s.hoursAgo >= 24 && s.hoursAgo < 48], ['earlier', 'Earlier', s => s.hoursAgo >= 48]];

const tickBox = (label, option = '') => `<button class="hk-check${option}" role="checkbox" aria-checked="false" aria-label="${esc(label)}"><svg class="hk-icon hk-tick" data-icon="done"></svg><svg class="hk-icon hk-some" data-icon="some"></svg></button>`;
const statusWords = (s, rank = '') => `<span class="app-status hk-secondary"${rank}><span class="hk-swatch" style="--hk-swatch: ${swatches[s.status]}"></span>${statusNames[s.status]}</span>`;
/** Whether each series' status is a picker: its pill, its column's width and the pickers' menu. */
const pickers = o => o.status === 'on';
/** A series' status: its words, or with the option, its picker (in a cell of its own, which hides). */
const statusOf = (o, s, rank = '') => (pickers(o) ? `<hk-status class="hk-fill"${rank} menu="list-status" value="${s.status}"></hk-status>` : statusWords(s, rank));
/**
 * Whether a series is in the library where the status stands on its cover: two in three are, as on a
 * page of covers (Manhwara's Home); the rest show + Bookmark under the pointer, its menu Bookmark as.
 */
const mine = s => Number(s.id.slice(1)) % 3 !== 0;
const chipOf = s => `<hk-status class="hk-corner hk-start" menu="list-status" value="${mine(s) ? s.status : ''}" placeholder="Bookmark" heading="Bookmark as"></hk-status>`;
/**
 * Going on where the owner left off (Manhwara's continue button): how far read on its line, the accent
 * where chapters are new, their count in a badge — not on a cover, whose corner has it already.
 */
const continueOf = (s, rank = '', badge = true) => `<button class="hk-button small hk-progress-button hk-fill${s.fresh ? ' new' : ''}"${rank} style="--value: ${(s.read / s.total).toFixed(3)}" aria-label="${s.fresh ? `${s.fresh} new: read` : 'Read'} chapter ${s.read + 1} of ${esc(s.title)}"><span>${s.read} / ${s.total}</span>${s.fresh && badge ? `<span class="hk-badge small">+${s.fresh}</span>` : ''}<svg class="hk-icon" data-icon="next"></svg></button>`;
/** The owner's rating of a series, 1–10 by ½; one in four not rated yet. */
const ratingOf = s => { const n = Number(s.id.slice(1)); return n % 4 === 2 ? null : 5 + ((n * 7) % 11) / 2; };
const ratingBox = s => { const r = ratingOf(s); return `<hk-number class="small" min="1" max="10" step="0.5"${r == null ? '' : ` value="${r}"`} placeholder="Rate" label="Rating of ${esc(s.title)}"></hk-number>`; };
const searchField = (pill, fill = false, small = false) => `<label class="hk-search${pill ? ' hk-pill' : ''}${fill ? ' hk-fill' : ''}${small ? ' small' : ''}"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="Search the library" aria-label="Search the library"><button class="hk-search-clear" aria-label="Clear the search"><svg class="hk-icon" data-icon="close"></svg></button></label>`;
/** The sort menu's button: the order's arrow, the sort's name, ⌄. */
const sortButton = () => `<button class="hk-sort-menu" data-menu="list-sort"><span class="hk-sort-sign"></span><span data-menu-value></span><svg class="hk-icon" data-icon="opens-here"></svg></button>`;
/** The sort menu's button: after the filters, or in the header row where no names stand to sort by (over cards and covers). */
const sortsByMenu = (o, kind) => o.sort === 'menu-tools' || (o.sort === 'names' && !isRows(kind));
/** Where it stands: at the head row's end over cards and covers, else over the list, at the tools' end. */
const menuInHead = (o, kind) => o.sort === 'names' && !isRows(kind);
/**
 * The sort group at the end of the tools' line, on whichever line they wrap to: the menu's button,
 * or the direction button alone, ordering by when a series updated.
 */
function sortGroup(o, kind) {
    if (o.sort === 'direction') return '<span class="hk-sort-group"><hk-sort-direction order="descending" first="descending" orders="Newest first|Oldest first"></hk-sort-direction></span>';
    return sortsByMenu(o, kind) && !menuInHead(o, kind) ? `<span class="hk-sort-group${o['sort-outlined'] === 'on' ? ' hk-outlined' : ''}">${sortButton()}</span>` : '';
}
/** Whether the sort menu is written: wherever its button stands, and where a view switch may need it. */
const hasSortMenu = (o, kind) => sortsByMenu(o, kind) || (o.views === 'on' && o.sort === 'names');

/**
 * The list's columns, as custom properties on it: the tick box, the title, Read, Status, Updated.
 * The title var(--hk-title), each other minmax(its floor, its width): the kit's columns script
 * narrows them in the order INTERFACE.md gives.
 */
const read = 'minmax(44px, 64px)', barCell = 'minmax(140px, 220px)', status = 'minmax(88px, 88px)', picker = 'minmax(128px, 136px)', updated = 'minmax(76px, 76px)', switched = '40px';
const continued = 'minmax(136px, 144px)', rated = '56px';
/** Whether its rows are moved by a handle drawn, which keeps a column of 24 at their start. */
const handled = o => o.order === 'on' && o.grip !== 'row';
/** Whether its rows open to sub-rows: over rows on the page only, so not in another view. */
const opensRows = (o, kind) => o['sub-rows'] === 'on' && kind === 'page';
function columnsOf(o, kind) {
    const tick = o.picks === 'on' ? (o['pick-menu'] === 'on' ? '36px ' : '20px ') : '';
    if (!isRows(kind)) return `--hk-columns: ${tick}minmax(0, 1fr) auto`;
    const lead = tick + (handled(o) ? '24px ' : '') + (opensRows(o, kind) ? '32px ' : ''), second = o.continue === 'on' ? continued : o.bar === 'none' ? read : barCell;
    const props = [`--hk-columns: ${lead}var(--hk-title) ${second} ${pickers(o) ? picker : status}${o.rating === 'on' ? ' ' + rated : ''} ${updated}${o.switch === 'on' ? ' ' + switched : ''}`];
    if (o.gap === '24') props.push('--hk-column-gap: 24px');
    if (o['head-top'] === 'on') props.push('--hk-head-top: 56px');
    return props.join('; ');
}
/** The list's own classes: none beyond what it is. */
const listClasses = o => (o.picks === 'on' ? '' : 'hk-list');
/**
 * Each column's rank in the order of importance, as its name and cells carry it: the first to hide
 * "1". Read, Status and Updated: the least important first, as the order picked says.
 */
const orders = { updated: { updated: 1, status: 2, chapter: 3 }, status: { status: 1, updated: 2, chapter: 3 } };
const hide = (o, column) => ` data-hk-hide="${orders[o.hide][column]}"`;
/** What opens a series, where the rows open it: a link to its page (here an address of its own). Where it holds the title, cut short it says it whole in a tooltip. */
function opener(o, s, cls, inner) {
    const cut = cls === 'hk-row-main' || cls === 'hk-cover-title' ? ' data-tip-cut' : '';
    return o.opens === 'on' ? `<a class="${cls}"${cut} href="#series-${s.id}">${inner}</a>` : `<span class="${cls}"${cut}>${inner}</span>`;
}

/** The Read column's cell: the figure, or a bar and its figures. A series stopped has its bar amber; a share is against the most read. */
const mostRead = Math.max(...library().map(s => s.read));
function readCell(o, s) {
    const rank = hide(o, 'chapter');
    if (o.continue === 'on') return continueOf(s, rank);
    if (o.bar === 'progress') return `<span class="hk-row-bar"${rank}><span class="hk-progress${s.status === 'paused' ? ' halted' : ''}" style="--value: ${(s.read / s.total).toFixed(3)}"><span></span></span><span class="hk-secondary hk-figures">${s.read} of ${s.total}</span></span>`;
    if (o.bar === 'share') return `<span class="hk-row-bar"${rank}><span class="hk-rank" style="--value: ${(s.read / mostRead).toFixed(3)}"></span><span class="hk-secondary hk-figures">${s.read}</span></span>`;
    return `<span class="hk-end hk-figures"${rank}>${s.read}</span>`;
}

/** Following a series, the row's switch: off for one dropped; held off for one completed, nothing new coming. */
function switchOf(s) {
    const held = s.status === 'completed';
    return `<hk-switch label="Follow ${esc(s.title)}"${held || s.status === 'dropped' ? '' : ' checked'}${held ? ' disabled data-tip="A completed series has nothing new to follow"' : ''}></hk-switch>`;
}
/** The pick menu's own rules, the app's: each its word, its item's words, its reason where it picks nothing, and the series it fits. */
const pickRules = [
    { rule: 'fresh', words: 'With new chapters', none: 'No series shown has new chapters', fits: s => s.fresh > 0 },
    { rule: 'stopped', words: 'On hold or dropped', none: 'No series shown is on hold or dropped', fits: s => s.status === 'paused' || s.status === 'dropped' },
];
const rulesOf = s => pickRules.filter(r => r.fits(s)).map(r => r.rule).join(' ');

/** A series whose folder is gone: every sixth, its row saying so in the Status column. */
const isAway = (o, s) => o.unavailable === 'on' && Number(s.id.slice(1)) % 6 === 3;

/** A series' last chapters, as sub-rows; a series planned, nothing read of it, has nothing to open. */
const chaptersOf = s => (s.status === 'planning' ? [] : Array.from({ length: 12 }, (_, i) => s.total - i).filter(n => n > 0));
const toggleOf = s => (chaptersOf(s).length ? `<button class="hk-icon-button small hk-row-toggle" aria-expanded="false" aria-controls="chapters-${s.id}" aria-label="Show its chapters" data-other-label="Hide its chapters"><svg class="hk-icon" data-icon="next"></svg></button>` : '<span></span>');
/**
 * A series' sub-rows: its own list, its columns by the main row's rule (the owner's, 2026-11-22):
 * the chapter its title, its state and when as the row's Status and Updated, hiding in the order
 * the main row's do.
 */
function subRowsOf(o, s, print) {
    const all = chaptersOf(s);
    if (!all.length) return '';
    const stateOf = n => (n <= s.read ? 'Read' : n > s.total - s.fresh ? 'New' : 'Not read');
    const rows = (print ? all.slice(0, 2) : all).map(n => `<div class="hk-row"><span>Chapter ${n}</span><span class="hk-secondary"${hide(o, 'status')}>${stateOf(n)}</span><span class="hk-end hk-secondary"${hide(o, 'updated')}>${ago(s.hoursAgo + (s.total - n) * 168)}</span></div>`).join('')
        + (print ? `\n<!-- ${all.length - 2} more written the same way -->` : '');
    return `<div class="hk-sub-rows hk-scroll" id="chapters-${s.id}"><div class="hk-scroll-area"><div class="hk-list" style="--hk-columns: var(--hk-title) ${status} ${updated}">${rows}</div></div><hk-scrollbar></hk-scrollbar></div>`;
}

/** One series as a row, a card or a cover card; `print` names the cover's file instead of drawing it. */
/** A change waiting to sync, as Manhwara's sync mark: a sign in the cover's bottom corner, its words its tooltip (H3). */
const waitSign = '<span class="hk-sign hk-corner hk-bottom" role="img" aria-label="Waits to sync with AniList"><svg class="hk-icon" data-icon="syncing"></svg></span>';

function itemOf(s, o, kind, print) {
    const fits = o['pick-menu'] === 'on' ? rulesOf(s) : '';
    const key = o.picks === 'on' ? `data-pick="${s.id}"${fits ? ` data-rules="${fits}"` : ''}` : `data-id="${s.id}"`;
    const tick = o.picks === 'on' ? tickBox('Pick ' + s.title, kind === 'covers' ? ' hk-on-picture' : '') : '';
    const cover = print ? `covers/${s.id}.jpg` : coverOf(s.title);
    const secondary = `<span class="hk-secondary">Read to chapter ${s.read} · Updated ${ago(s.hoursAgo)}</span>`;
    // A card's own controls at its end, in columns of their own: continue (as wide as the list's
    // widest needs, never under 144), the status, the rating. In one row, under its text, wrapping.
    const ends = [o.continue === 'on' && ['max(144px, var(--hk-continue, 0px))', continueOf(s)], ['120px', statusOf(o, s)], o.rating === 'on' && [rated, ratingBox(s)]].filter(Boolean);
    // Links of its own under the grey line (Manhwara's makers): the picture and the title each an opener, as in one row.
    const linked = kind === 'cards' && o.links === 'on';
    const creatorLink = name => `<a href="#creator-${esc(name.toLowerCase().replace(/\W+/g, '-'))}">${esc(name)}</a>`;
    const links = linked ? `<span class="hk-secondary">By ${creatorLink(s.author)}${s.artist === s.author ? '' : ` and ${creatorLink(s.artist)}`}</span>` : '';
    const ownText = `<span class="hk-row-text">${o.opens === 'on' ? `<a data-tip-cut href="#series-${s.id}">${esc(s.title)}</a>` : `<span data-tip-cut>${esc(s.title)}</span>`}${secondary}${links}`;
    if (kind === 'cards' && o['one-row'] === 'on') return `<div class="hk-card" ${key}><span class="hk-card-art" style="--hk-art: url('${cover}')"></span>${tick}
        ${opener(o, s, 'hk-picture', `<img src="${cover}" alt="">`)}${ownText}
        <span class="app-card-controls">${ends.map(e => e[1]).join('')}</span></span></div>`;
    if (linked) return `<div class="hk-card" ${key}><span class="hk-card-art" style="--hk-art: url('${cover}')"></span>${tick}
        ${opener(o, s, 'hk-picture', `<img src="${cover}" alt="">`)}${ownText}</span>
        <span class="app-card-end" style="grid-template-columns: ${ends.map(e => e[0]).join(' ')}">${ends.map(e => e[1]).join('')}</span></div>`;
    if (kind === 'cards') return `<div class="hk-card" ${key}><span class="hk-card-art" style="--hk-art: url('${cover}')"></span>${tick}
        ${opener(o, s, 'hk-row-main', `<img class="hk-picture" src="${cover}" alt=""><span class="hk-row-text"><span>${esc(s.title)}</span>${secondary}</span>`)}
        <span class="app-card-end" style="grid-template-columns: ${ends.map(e => e[0]).join(' ')}">${ends.map(e => e[1]).join('')}</span></div>`;
    // Under a cover's title, continue across the card, then the status with the rating on its line;
    // or the status on the cover's top left, as a chip, the rating alone under.
    if (kind === 'covers') {
        const corner = pickers(o) && o['status-place'] === 'corner';
        const status = corner ? '' : statusOf(o, s), chip = corner ? chipOf(s) : '';
        return `<div class="hk-cover-card" ${key}><div class="hk-cover">${opener(o, s, 'hk-cover-picture', `<img src="${cover}" alt="">`)}${tick}${chip}${s.fresh ? `<span class="hk-badge hk-on-picture hk-corner" aria-label="${s.fresh} new">+${s.fresh}</span>` : ''}${s.waiting ? waitSign : ''}</div>
        ${opener(o, s, 'hk-cover-title', esc(s.title))}${o.continue === 'on' ? continueOf(s, '', false) : ''}${o.rating === 'on' ? `<span class="app-cover-line">${corner ? '<span></span>' : status}${ratingBox(s)}</span>` : status}</div>`;
    }
    const text = `<span class="hk-row-text"><span>${esc(s.title)}</span>${o.secondary === 'on' ? secondary : ''}</span>`;
    const main = o.picture === 'cover' ? opener(o, s, 'hk-row-main', `<img class="hk-picture" src="${cover}" alt="">${text}`)
        : o.picture === 'letter' ? opener(o, s, 'hk-row-main', `<span class="hk-picture hk-letter" aria-hidden="true"><span>${esc(s.title[0])}</span></span>${text}`)
        : o.opens === 'on' ? opener(o, s, 'hk-row-main', text) : text.replace('<span>', '<span data-tip-cut>');
    const opensHere = opensRows(o, kind);
    const away = isAway(o, s);
    const state = away ? `<span class="app-status hk-secondary"${hide(o, 'status')}>Unavailable</span>` : statusOf(o, s, hide(o, 'status'));
    // A bare handle (grip="row") at the row's end: at its start it would part the tick box from what follows.
    const handle = handled(o) ? `<hk-handle value="${s.id}" name="${esc(s.title)}"></hk-handle>` : '';
    const bare = o.order === 'on' && !handled(o) ? `<hk-handle value="${s.id}" name="${esc(s.title)}" grip="row"></hk-handle>` : '';
    const row = `<div class="hk-row" ${key}${away ? ' aria-disabled="true"' : ''}>${tick}${handle}${opensHere ? toggleOf(s) : ''}
        ${main}
        ${readCell(o, s)}${state}${o.rating === 'on' ? ratingBox(s) : ''}<span class="hk-secondary"${hide(o, 'updated')}>${ago(s.hoursAgo)}</span>${o.switch === 'on' ? switchOf(s) : ''}${bare}</div>`;
    return opensHere ? `<div class="hk-row-group">${row}${subRowsOf(o, s, print)}</div>` : row;
}

/** The rows, under their group headings where the list has groups; `rows` cuts each run short, for the printed markup. */
function itemsOf(series, o, kind, { print = false, rows = Infinity } = {}) {
    const run = list => list.slice(0, rows).map(s => itemOf(s, o, kind, print)).join('\n')
        + (list.length > rows ? `\n<!-- ${list.length - rows} more written the same way -->` : '');
    if (o.groups !== 'on') return `<div class="${kinds[kind]}${(kind === 'covers' || kind === 'cards') && o['one-row'] === 'on' ? ' hk-one-row' : ''}" data-rows>${run(series)}</div>`;
    return groupsOf.map(([id, name, holds]) => `<section class="hk-group" data-pick-group aria-labelledby="group-${id}">
        <div class="hk-group-head">${o.picks === 'on' ? tickBox(`Pick every series updated ${name.toLowerCase()}`, ' hk-on-heading').replace('<button', '<button data-pick-all') : ''}<div class="hk-group-title"><h4 class="hk-heading" id="group-${id}">${name}</h4><span class="hk-note"></span></div></div>
        <div class="${kinds[kind]}" data-rows="${id}">${run(series.filter(holds))}</div></section>`).join('\n');
}

function headOf(o, kind) {
    if (o.head === 'none') return '';
    const pickAll = o.picks === 'on' ? tickBox('Pick every row shown').replace('<button', '<button data-pick-all')
        + (o['pick-menu'] === 'on' ? '<button class="hk-pick-menu" data-menu="list-picks"></button>' : '') : '';
    const name = (v, cls = '', rank = '') => o.sort === 'names' && isRows(kind)
        ? `<hk-sort${cls ? ` class="${cls}"` : ''}${rank} value="${v}"${firstOf(v) === 'descending' ? ' first="descending"' : ''}${v === 'updated' ? ' aria-sort="descending"' : ''}>${sortNames[v]}</hk-sort>`
        : `<span${cls ? ` class="${cls}"` : ''}${rank}>${sortNames[v]}</span>`;
    const first = o.search === 'head' ? `<span class="hk-head-cell">${name('title')}${searchField(true, false, true)}</span>` : name('title');
    const rest = isRows(kind) ? name('chapter', o.bar === 'none' && o.continue !== 'on' ? 'hk-end' : '', hide(o, 'chapter')) + name('status', '', hide(o, 'status'))
        + (o.rating === 'on' ? name('rating') : '') + name('updated', '', hide(o, 'updated')) : '';
    const menu = sortsByMenu(o, kind) && menuInHead(o, kind) ? sortButton() : '';
    return `<div class="hk-list-head">${pickAll}${handled(o) && isRows(kind) ? '<span class="hk-order-room"></span>' : ''}${opensRows(o, kind) ? '<span></span>' : ''}${first}${rest}${menu}${o.switch === 'on' && isRows(kind) ? '<span></span>' : ''}</div>`;
}

function topOf(o, kind) {
    const count = o.count === 'on' ? '<span class="hk-list-count"></span>' : '';
    // The state of the work the list holds, at its heading's line's end (Manhwara's sync, as its Downloads'
    // queue; H3): grey while it goes as it should, amber where it stopped without the owner asking, red
    // where it does not work until the owner acts (H9).
    const state = { off: '',
        on: '<div class="hk-state"><span class="hk-state-text" role="status">Synced with AniList 12 min ago</span><button class="hk-button small"><svg class="hk-icon" data-icon="syncing"></svg>Sync now</button></div>',
        warn: '<div class="hk-state warn"><svg class="hk-icon" data-icon="fault"></svg><span class="hk-state-text" role="status">No connection: the sync tries again in 5 min.</span><button class="hk-button small tint">Retry</button></div>',
        danger: '<div class="hk-state danger"><svg class="hk-icon" data-icon="fault"></svg><span class="hk-state-text" role="status">AniList refused the sync: its login has run out.</span><button class="hk-button small tint">Log in</button></div>' }[o['state-line']];
    const pills = o.filters === 'pills' ? `<hk-segmented class="hk-apart" value="all" aria-label="Show"><button data-value="all">All<span class="hk-count"></span></button>${statuses.map(s =>
        `<button data-value="${s}" style="--hk-swatch: ${swatches[s]}"><span class="hk-swatch"></span>${statusNames[s]}<span class="hk-count"></span></button>`).join('')}</hk-segmented>` : '';
    const clearAll = '<button class="hk-button quiet small" data-clear-filters><svg class="hk-icon" data-icon="close"></svg>Clear filters</button>';
    const chips = o.filters === 'chips' ? `<hk-chips aria-label="Show">${statuses.map(s => `<button data-value="${s}">${statusNames[s]}</button>`).join('')}</hk-chips>` : '';
    // Chips opening facets, all of one width, and a lone chip among them taking it too; with More,
    // the rare ones and the lone chip in its panel, More last.
    const more = o.more === 'on';
    const facets = o.filters === 'facets' ? `${facetFilters.filter(f => !(more && f.rare)).map(f => `<hk-filter menu="${f.id}" label="${f.label}"></hk-filter>`).join('')}
        ${more ? '<hk-filter menu="f-more" label="More filters"></hk-filter>' : freshChip}` : '';
    // Clear filters and the sort; where the field fills the first line, on a line of their own.
    const fill = o.search === 'fill';
    const rest = (chips || facets ? clearAll : '') + sortGroup(o, kind);
    // The field small beside the filters' chips, as high as they are.
    const field = o.search === 'top' || fill ? searchField(false, fill, Boolean(chips || facets)) : '';
    const open = `<div class="hk-list-tools"${facets ? ` style="${filterWidth}"` : ''}>`;
    const tools = !(field || chips || facets || rest) ? ''
        : fill && rest ? `${open}${field}${chips}${facets}</div><div class="hk-list-tools">${rest}</div>` : `${open}${field}${chips}${facets}${rest}</div>`;
    // The views the list offers: as rows where it starts as rows, as cards and as covers.
    const views = o.views === 'on' ? `<hk-segmented class="hk-icons hk-end" value="${isRows(kind) ? 'rows' : kind}" aria-label="View">
        ${isRows(o.kind) ? '<button data-value="rows" aria-label="As rows"><svg class="hk-icon" data-icon="view-rows"></svg></button>' : ''}
        <button data-value="cards" aria-label="As cards"><svg class="hk-icon" data-icon="view-cards"></svg></button>
        <button data-value="covers" aria-label="As covers"><svg class="hk-icon" data-icon="view-covers"></svg></button></hk-segmented>` : '';
    return `<div class="hk-list-top${o['one-line'] === 'on' ? ' hk-one-line' : ''}">
    <div class="hk-list-title"><h3 class="hk-title">Library</h3>${count}${state}</div>${pills}${tools}${views}</div>`;
}

const emptyLine = o => (o.search !== 'none' || o.filters !== 'none'
    ? '<div class="hk-empty" hidden><p>No series in the library has these words in its title, with these filters on.</p><button class="hk-button quiet" data-clear-filters><svg class="hk-icon" data-icon="close"></svg>Clear filters</button></div>'
    : '<div class="hk-empty" hidden><p>Nothing in the library: a series added from the search page waits here.</p></div>');

/** The part's markup; `print` for the markup shown to copy (the covers named, the rows cut short). */
function markup(o, { print = false } = {}) {
    const kind = o.kind, series = library();
    const tag = o.picks === 'on' ? 'hk-picks' : 'div';
    // A part with nothing to write (no head row, say) leaves no empty line in the printed markup.
    const inner = [headOf(o, kind), itemsOf(series, o, kind, { print, rows: print ? 2 : Infinity }), emptyLine(o)].filter(s => s.trim());
    const list = `<${tag} id="list" class="${listClasses(o)}"${o.picks === 'on' ? ' main' : ''} style="${columnsOf(o, kind)}">
    ${inner.join('\n    ')}
</${tag}>`.replace(' class=""', '');
    const placed = kind === 'box' ? `<div class="hk-scroll" style="height: 392px"><div class="hk-scroll-area">
${list}
</div><hk-scrollbar></hk-scrollbar></div>` : list;
    const bar = o.picks === 'on' ? `
<hk-selection-bar for="list" hidden aria-label="The picked series"><span class="hk-selection-count" data-count="Selected {n} / {all}"></span>
    <button class="hk-button inline" data-pick-none>Clear</button>
    <button class="hk-button small flat" data-act="Marked read"><svg class="hk-icon" data-icon="done"></svg>Mark read</button>${o['bar-menu'] === 'on' ? `
    <button class="hk-button small flat" data-menu="list-set-status">Set status<svg class="hk-icon" data-icon="opens-here"></svg></button>
    <hk-number id="list-rate" icon="score" min="1" max="10" step="0.5" placeholder="1–10" label="Rate the picked series, 1 to 10"></hk-number>` : ''}
    <button class="hk-button small flat danger" value="delete" data-ask="Delete {n} series?" data-ask-one="Delete 1 series?"><svg class="hk-icon" data-icon="delete"></svg>Delete</button></hk-selection-bar>` : '';
    const menu = hasSortMenu(o, kind) ? `
<hk-menu id="list-sort" label="Sort" value="updated" order="descending">
    ${sortsOf(o).map(([v, n]) => `<button data-value="${v}"${firstOf(v) === 'descending' ? ' data-first="descending"' : ''} data-orders="${ordersOf[v]}">${n}</button>`).join('')}</hk-menu>` : '';
    // The pick menu: the app writes its own rules; the kit puts All, None and Invert before them.
    // An action opening a menu: the statuses.
    const barAsks = o.picks === 'on' && o['bar-menu'] === 'on' ? `
<hk-menu id="list-set-status" label="Set status">${['Reading', 'Plan to read', 'On hold', 'Completed', 'Dropped'].map(s => `<button data-status="${s}">${s}</button>`).join('')}</hk-menu>` : '';
    // The status pickers' one menu: the statuses in their colours, then the way out of the library.
    const statusMenu = pickers(o) ? `
<hk-menu id="list-status" label="Status" value="">${statuses.map(s => `<button data-value="${s}" style="--hk-swatch: ${swatches[s]}"><span class="hk-swatch"></span>${statusNames[s]}</button>`).join('')}<hr><button class="danger" value="remove"><svg class="hk-icon" data-icon="delete"></svg>Remove from library</button></hk-menu>` : '';
    const pickMenu = o.picks === 'on' && o['pick-menu'] === 'on' ? `
<hk-menu id="list-picks" label="Pick">${pickRules.map(r => `<button data-rule="${r.rule}" data-none="${r.none}">${r.words}</button>`).join('')}</hk-menu>` : '';
    // More's panel: the rare filters' chips and the lone chip.
    const morePanel = o.filters === 'facets' && o.more === 'on' ? `
<hk-popover id="f-more" class="hk-filter-panel" label="More filters" style="${filterWidth}">${facetFilters.filter(f => f.rare).map(f => `<hk-filter menu="${f.id}" label="${f.label}"></hk-filter>`).join('')}${freshChip}</hk-popover>` : '';
    // Each filter's facets, their counts written by the app as the other filters change.
    const facetMenus = o.filters === 'facets' ? facetFilters.map(f => `
<hk-menu id="${f.id}" label="${f.label}" facets="${f.facets}" style="--hk-count-digits: 2">${f.field
        ? `<label class="hk-search"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="${f.field}" aria-label="${f.field}"><button class="hk-search-clear" aria-label="Clear the search"><svg class="hk-icon" data-icon="close"></svg></button></label><div class="hk-menu-list"></div>`
        : `${f.facets !== 'one' ? '<div class="hk-menu-columns">' : ''}${f.values.map(([v, n]) => `<button data-value="${v}">${n}<span class="hk-count"></span></button>`).join('')}${f.facets !== 'one' ? '</div>' : ''}`}</hk-menu>`).join('') : '';
    // The app's own bar, staying at the window's top, where the head row sticks below it.
    const appBar = o['head-top'] === 'on' ? '<header class="app-bar">The app\'s own top bar, 56 high</header>\n' : '';
    return `${appBar}${topOf(o, kind)}\n${placed}${bar}${barAsks}${menu}${statusMenu}${pickMenu}${morePanel}${facetMenus}`;
}

function setup(root, o, { demo, said }) {
    let series = library();
    let kind = o.kind;
    let sortBy = { value: 'updated', order: 'descending' };
    const list = root.querySelector('#list');
    // The list's own search field: a filter's menu may hold one too.
    const search = () => root.querySelector('.hk-search:not(hk-menu .hk-search) input');
    const pills = root.querySelector('.hk-list-top hk-segmented.hk-apart');
    const chips = root.querySelector('.hk-list-top hk-chips:not(.hk-filter-width)');
    // Chips opening facets: each filter's menu, and the lone chip among them (only the series with new chapters).
    const facetMenus = facetFilters.map(f => ({ ...f, menu: root.querySelector('#' + f.id) })).filter(f => f.menu);
    const freshOnly = root.querySelector('hk-chips.hk-filter-width');
    const creator = facetMenus.find(f => f.field);
    const menu = root.querySelector('#list-sort');
    const key = o.picks === 'on' ? 'pick' : 'id';
    const sorts = { updated: (a, b) => a.hoursAgo - b.hoursAgo, title: (a, b) => a.title.localeCompare(b.title), chapter: (a, b) => b.read - a.read,
        status: (a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status) || a.title.localeCompare(b.title),
        rating: (a, b) => (ratingOf(b) ?? 0) - (ratingOf(a) ?? 0) || a.title.localeCompare(b.title) };
    const words = () => (search()?.value ?? '').trim().toLowerCase();
    /** Whether a series passes the facets picked, one filter's taken as `instead` where it is `skip`: what picking there would leave. */
    // Three states: a facet's own counted as ticked, the others left out as they are.
    const facetsPass = (s, skip, instead) => facetMenus.every(f => {
        const v = f === skip ? instead : f.menu.values, out = f.facets === 'three' ? f.menu.out.filter(x => !(f === skip && instead.includes(x))) : [];
        return (!v.length && !out.length) || f.test(s, v, out);
    }) && !(freshOnly?.value?.length && !s.fresh);
    /** A facet's count, the series ticking it would leave, a facet left out keeping its own; 0, it is greyed, saying why. */
    const countOf = (f, v, matching) => series.filter(s => matching.has(s.id) && facetsPass(s, f, f.facets !== 'one' ? [...new Set([...f.menu.values, v])] : [v])).length;
    function countFacets(f, matching) {
        for (const b of f.menu.querySelectorAll('button[data-value]')) {
            const n = countOf(f, b.dataset.value, matching), picked = f.menu.values.includes(b.dataset.value) || (f.facets === 'three' && f.menu.out.includes(b.dataset.value));
            b.querySelector('.hk-count').textContent = n;
            if (n || picked) { b.removeAttribute('aria-disabled'); delete b.dataset.tip; }
            else { b.setAttribute('aria-disabled', 'true'); b.dataset.tip = 'Picked, it would leave no series'; }
        }
    }
    // The Creator filter, as an app writes it from what is typed: the picked name first, then at most
    // eight found, most series first, and a grey line for the rest; a grey line before two letters
    // are typed and when nothing is found.
    function findCreators() {
        if (!creator) return;
        const field = creator.menu.querySelector('input'), typed = field.value.trim().toLowerCase(), picked = creator.menu.values;
        const matching = new Set(series.filter(s => s.title.toLowerCase().includes(words())).map(s => s.id));
        const facet = n => `<button data-value="${esc(n)}">${esc(n)}<span class="hk-count"></span></button>`;
        const hits = typed.length < 2 ? [] : creators.filter(n => n.toLowerCase().includes(typed) && !picked.includes(n))
            .map(n => [n, countOf(creator, n, matching)]).sort((a, b) => b[1] - a[1]).map(([n]) => n);
        creator.menu.querySelector('.hk-menu-list').innerHTML = picked.map(facet).join('')
            + (typed.length < 2 ? `<p class="hk-menu-head">Type two letters of a name: the library has ${creators.length} authors and artists</p>`
                : !hits.length ? '<p class="hk-menu-head">No author or artist is called that</p>'
                : hits.slice(0, namesShown).map(facet).join('') + (hits.length > namesShown ? `<p class="hk-menu-head">${hits.length - namesShown} more; type more of the name</p>` : ''));
        countFacets(creator, matching);
    }

    // Searches, filters and sorts: each row is moved into its order and hidden or shown, never written again.
    function show() {
        const typed = words();
        const wanted = pills ? [pills.value] : chips?.value?.length ? chips.value : ['all'];
        const passes = s => (wanted.includes('all') || wanted.includes(s.status)) && facetsPass(s);
        const turned = sortBy.order === firstOf(sortBy.value) ? 1 : -1;
        const matching = new Set(series.filter(s => s.title.toLowerCase().includes(typed)).map(s => s.id));
        let shown = 0;
        // Rows moved by hand keep the order the owner gave them.
        for (const s of o.order === 'on' ? series : [...series].sort((a, b) => turned * sorts[sortBy.value](a, b))) {
            const found = list.querySelector(`[data-${key}="${s.id}"]`), item = found.closest('.hk-row-group') ?? found;
            item.parentElement.append(item);
            item.hidden = !(matching.has(s.id) && passes(s));
            if (!item.hidden) shown++;
            // The typed words marked in the title, by the kit's markWords.
            if (o.marked === 'on') item.querySelector('.hk-row-text > :first-child, .hk-cover-title').innerHTML = markWords(s.title, typed);
        }
        for (const f of facetMenus) if (!f.field) countFacets(f, matching);
        findCreators();
        if (pills) for (const b of pills.querySelectorAll('button[data-value]')) {
            const v = b.dataset.value;
            b.querySelector('.hk-count').textContent = series.filter(s => matching.has(s.id) && (v === 'all' || s.status === v)).length;
        }
        for (const g of list.querySelectorAll('.hk-group')) {
            const n = [...g.querySelectorAll(`[data-${key}]`)].filter(r => !r.closest('[hidden]')).length;
            g.querySelector('.hk-group-title .hk-note').textContent = n ? `${n} series` : '';
        }
        const count = root.querySelector('.hk-list-count');
        if (count) count.textContent = String(shown);
        list.querySelector('.hk-empty').hidden = shown > 0;
        for (const c of root.querySelectorAll('[data-clear-filters]')) {
            const nothing = !typed && !(chips?.value?.length) && (!pills || pills.value === 'all') && facetMenus.every(f => !f.menu.values.length) && !freshOnly?.value?.length;
            if (c.closest('.hk-empty')) continue;
            c.setAttribute('aria-disabled', String(nothing));
            if (nothing) c.dataset.tip = 'No filter is on'; else delete c.dataset.tip;
        }
    }
    // Another view: the rows written again in its kind, the picks kept.
    function write() {
        const picked = o.picks === 'on' ? list.value : [];
        list.querySelector('.hk-list-head')?.remove();
        list.insertAdjacentHTML('afterbegin', headOf(o, kind));
        for (const r of list.querySelectorAll('[data-rows], .hk-group')) r.remove();
        list.querySelector('.hk-empty').insertAdjacentHTML('beforebegin', itemsOf(series, o, kind));
        list.setAttribute('style', columnsOf(o, kind));
        fillIcons(list);
        wireHead();
        if (o.picks === 'on') list.value = picked;
        show();
    }
    const sorted = e => {
        const by = list.querySelector('hk-sort:not([aria-sort="none"])');
        sortBy = e?.detail?.value ? { value: e.detail.value, order: e.detail.order } : by ? { value: by.value, order: by.order } : sortBy;
        for (const h of list.querySelectorAll('hk-sort')) h.order = h.value === sortBy.value ? sortBy.order : 'none';
        if (menu) { menu.value = sortBy.value; menu.order = sortBy.order; }
        show();
    };
    const clear = () => {
        if (search()) search().value = '';
        if (pills) pills.value = 'all';
        if (chips) chips.value = [];
        for (const f of facetMenus) f.menu.values = [];
        if (freshOnly) freshOnly.value = [];
        show();
    };
    // Typed words: the rows refine at once, or, where the last rows stay faint while a query runs,
    // as an answer that comes a moment later, the rows faint until then.
    let answer = 0;
    const typed = () => {
        if (o.loading !== 'faint') return show();
        const holders = [...list.querySelectorAll('[data-rows]')];
        for (const h of holders) h.setAttribute('aria-busy', 'true');
        clearTimeout(answer);
        answer = setTimeout(() => { for (const h of list.querySelectorAll('[data-rows]')) h.removeAttribute('aria-busy'); show(); }, 400);
    };
    function wireHead() {
        list.querySelector('.hk-list-head .hk-search input')?.addEventListener('input', typed);
        for (const h of list.querySelectorAll('hk-sort')) h.order = h.value === sortBy.value ? sortBy.order : 'none';
    }
    list.addEventListener('sort', sorted);
    menu?.addEventListener('sort', sorted);
    pills?.addEventListener('change', show);
    chips?.addEventListener('change', show);
    freshOnly?.addEventListener('change', show);
    for (const f of facetMenus) f.menu.addEventListener('change', () => {
        if (f.field) f.menu.querySelector('input').value = '';
        show();
    });
    creator?.menu.querySelector('input').addEventListener('input', findCreators);
    // The direction button alone: the rows by when they updated, in the order it says.
    root.querySelector('.hk-list-tools hk-sort-direction:not([menu])')?.addEventListener('sort', e => { sortBy = { value: 'updated', order: e.detail.order }; show(); });
    root.querySelector('.hk-list-top .hk-search input')?.addEventListener('input', typed);
    root.addEventListener('click', e => { if (e.target.closest('[data-clear-filters]:not([aria-disabled="true"])')) clear(); });
    // A row that opens its series: the app goes to the series' page; here it says so. A card's own
    // link (an author's) goes to its own page.
    root.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#series-"], a[href^="#creator-"]');
        if (!a) return;
        e.preventDefault();
        said.textContent = a.matches('[href^="#creator-"]') ? `Went to: ${a.textContent}`
            : `Opened: ${series.find(s => '#series-' + s.id === a.getAttribute('href'))?.title}`;
    });
    // A row opened or closed: the sample has its chapters written already; an app may draw them now.
    root.addEventListener('change', e => { if (e.target.closest('.hk-row-toggle')) said.textContent = `The toggle said change: ${e.detail.value}`; });
    root.addEventListener('change', e => { if (e.target.matches('.hk-row hk-switch')) said.textContent = `${e.target.getAttribute('label')}: ${e.detail.value ? 'on' : 'off'}`; });
    // A status picked: the app keeps it on its series; Remove from library takes the series away.
    // (Not shown again on a change: the rows would move and the picker lose focus; an app filtering by status would.)
    const seriesOf = el => series.find(s => s.id === el.closest(`[data-${key}]`)?.dataset[key]);
    root.addEventListener('change', e => {
        if (!e.target.matches('hk-status')) return;
        const s = seriesOf(e.target);
        if (!s) return;
        series = series.map(x => (x === s ? { ...x, status: e.detail.value } : x));
        said.textContent = `The picker said change: ${s.title}, ${statusNames[e.detail.value]}`;
    });
    // A rating set on an item, and its continue button pressed: what the app would keep, or open.
    root.addEventListener('change', e => {
        const s = e.target.matches('hk-number') && seriesOf(e.target);
        if (s) said.textContent = `The rating said change: ${s.title}, ${e.detail.value ?? 'none'}`;
    });
    root.addEventListener('click', e => {
        const b = e.target instanceof Element && e.target.closest('.hk-progress-button'), s = b && seriesOf(b);
        if (s) said.textContent = `Continue: ${s.title}, chapter ${s.read + 1}`;
    });
    root.addEventListener('confirm', e => {
        if (!e.target.matches('hk-status') || e.detail.value !== 'remove') return;
        const s = seriesOf(e.target);
        if (!s) return;
        series = series.filter(x => x !== s);
        const item = e.target.closest(`[data-${key}]`);
        (item.closest('.hk-row-group') ?? item).remove();
        show();
        said.textContent = `The picker said confirm: ${s.title} removed from the library`;
    });
    // A row moved: the app keeps the new order and writes the rows so. A group's keys take the places its rows had.
    root.addEventListener('change', e => {
        if (!e.target.matches('hk-handle')) return;
        const keys = e.detail.value, byId = new Map(series.map(s => [s.id, s])), places = series.flatMap((s, i) => (keys.includes(s.id) ? [i] : []));
        series = [...series];
        keys.forEach((id, i) => { series[places[i]] = byId.get(id); });
        show();
        said.textContent = `The handle said change: ${byId.get(keys[0]).title} first`;
    });
    root.querySelector('hk-segmented.hk-icons')?.addEventListener('change', e => { kind = e.detail.value === 'rows' ? o.kind : e.detail.value; write(); });
    wireHead();

    // What the app does with the picked: the bar's actions; Delete asks inside the bar, its answer acts.
    if (o.picks === 'on') {
        const bar = root.querySelector('hk-selection-bar');
        for (const b of bar.querySelectorAll('[data-act]')) b.addEventListener('click', () => { said.textContent = `${b.dataset.act}: ${list.value.length} series`; });
        for (const b of root.querySelectorAll('#list-set-status [data-status]')) b.addEventListener('click', () => { said.textContent = `Set to ${b.dataset.status}: ${list.value.length} series`; });
        // One listener on the bar: the rating field's Enter rates every row picked; the actions told apart by the button's value.
        bar.addEventListener('confirm', e => {
            if (e.target.id === 'list-rate') { said.textContent = `Rated ${e.detail.value}: ${list.value.length} series`; return; }
            const gone = new Set(list.value);
            series = series.filter(s => !gone.has(s.id));
            for (const id of gone) list.querySelector(`[data-pick="${id}"]`).remove();
            show();
            said.textContent = `Deleted: ${gone.size} series`;
        });
        list.addEventListener('change', e => { if (e.target === list) said.textContent = `The list said change: ${e.detail.value.length} picked`; });
    }

    // Loading, from the stage's own button: placeholders in each place until the rows come, or the rows kept faint.
    if (o.loading !== 'none') {
        demo.innerHTML = `<button class="hk-button" id="load">Load again</button><span class="hk-note">${o.loading === 'faint' ? 'The rows stay, faint, until the answer comes' : 'A placeholder in each place until the rows come'}</span>`;
        demo.querySelector('#load').addEventListener('click', () => {
            const holders = [...list.querySelectorAll('[data-rows]')];
            if (o.loading === 'faint') for (const h of holders) h.setAttribute('aria-busy', 'true');
            else for (const item of list.querySelectorAll(`[data-${key}]:not([hidden])`)) { item.classList.add('hk-waiting'); item.setAttribute('aria-hidden', 'true'); }
            setTimeout(() => {
                for (const h of holders) h.removeAttribute('aria-busy');
                for (const item of list.querySelectorAll('.hk-waiting')) { item.classList.remove('hk-waiting'); item.removeAttribute('aria-hidden'); }
            }, 1200);
        });
    }
    sorted();
}

// A list in a layer (kind=layer; H5, item 20): the series updated lately, in a stand-in for the
// panel or dialog that holds it (.app-layer, the stage's: an app's list stands in an hk-popover or a
// dialog). Its heading line with the count, its rows or its groups (Today with a quiet button,
// Earlier with See all), each row's grey lines (a second where chapters are new), what stands at
// its end (with the swap, when it updated over its new chapters, giving way to Mark read), the rows
// in their own scroll, the foot's link and setting; with no items, its empty line. What is pressed is written
// under the stage.
/** The latest three of today and of yesterday, and two earlier: 8 rows, each group with some. */
const lately = () => { const by = [...library()].sort((a, b) => a.hoursAgo - b.hoursAgo); return groupsOf.flatMap(([, , holds], k) => by.filter(holds).slice(0, k === 2 ? 2 : 3)); };
function layerRow(s, o) {
    const picture = o.picture === 'cover' ? `<img class="hk-picture" src="${coverOf(s.title)}" alt="">`
        : o.picture === 'letter' ? `<span class="hk-picture hk-letter" aria-hidden="true"><span>${esc(s.title[0])}</span></span>` : '';
    const lines = o.secondary === 'on' ? `<span>Chapter ${s.read} of ${s.total} · ${ago(s.hoursAgo)}</span>${s.fresh ? `<span>${s.fresh} new chapter${s.fresh === 1 ? '' : 's'}</span>` : ''}` : '';
    const inner = `${picture}<span class="hk-row-text"><span>${esc(s.title)}</span>${lines}</span>`;
    const main = o.opens === 'on' ? `<a class="hk-row-main" href="#series-${s.id}">${inner}</a>` : `<span class="hk-row-main">${inner}</span>`;
    const end = { none: '', status: `<div class="hk-row-end"><hk-status menu="list-status" value="${s.status}"></hk-status></div>`,
        action: `<div class="hk-row-end"><button class="hk-button small" data-read aria-label="Read chapter ${s.read + 1} of ${esc(s.title)}">Read</button></div>`,
        swap: `<div class="hk-row-end-swap"><span class="hk-row-end-words">${s.fresh ? `<span class="hk-badge">+${s.fresh}</span>` : ''}<span>${ago(s.hoursAgo)}</span></span><button class="hk-icon-button small round" data-mark-one aria-label="Mark read" data-tip="Mark read: the chapters stay unread"><svg class="hk-icon" data-icon="done"></svg></button></div>` }[o['row-end']];
    return `<div class="hk-row" role="listitem" data-id="${s.id}">${main}${end}</div>`;
}
const layerGroupAction = { today: '<button class="hk-button quiet hk-on-heading" data-mark="today">Mark read</button>', earlier: '<a class="hk-see-all" href="#earlier">See all<svg class="hk-icon" data-icon="next"></svg></a>' };
function layerMarkup(o, print) {
    const series = o.items === 'none' ? [] : lately();
    const rowsOf = list => (print && list.length > 2 ? list.slice(0, 2).map(s => layerRow(s, o)).join('\n    ') + `\n    <!-- ${list.length - 2} more written the same way -->` : list.map(s => layerRow(s, o)).join('\n    '));
    const rows = !series.length ? '<div class="hk-empty hk-in-layer"><p>Nothing updated lately: series in the library show here as they update.</p></div>'
        : o.groups !== 'on' ? `<div role="list" aria-label="Updated lately" data-rows>${rowsOf(series)}</div>`
        : groupsOf.map(([id, name, holds]) => [id, name, series.filter(holds)]).filter(([, , held]) => held.length).map(([id, name, held]) => `<section class="hk-group" aria-labelledby="group-${id}">
    <div class="hk-group-head"><h3 id="group-${id}">${name}</h3>${layerGroupAction[id] ?? ''}</div>
    <div role="list" aria-labelledby="group-${id}" data-rows="${id}">${rowsOf(held)}</div></section>`).join('\n    ');
    const link = { none: '', 'see-all': '<a class="hk-see-all hk-in-foot" href="#library">See all<svg class="hk-icon" data-icon="next"></svg></a>',
        count: `<a href="#library"><span>${library().length} series</span> · Open the library</a>` }[o.foot];
    const setting = o['foot-setting'] === 'on' ? '<div class="hk-setting-row hk-in-foot"><span class="hk-setting-label">Only series I\'m reading</span><hk-switch label="Only series I\'m reading" checked></hk-switch></div>' : '';
    const shown = o.scroll === 'on' && series.length ? `<div class="hk-scroll"><div class="hk-scroll-area">
    ${rows}
    </div><hk-scrollbar></hk-scrollbar></div>` : rows;
    const foot = link || setting ? `\n    <div class="hk-list-foot">${link}${setting}</div>` : '';
    const list = `<div id="list" class="hk-list hk-in-layer">
    <div class="hk-list-title"><h2>Updated lately</h2>${o.count === 'on' ? `<span class="hk-list-count">${series.length}</span>` : ''}</div>
    ${shown}${foot}
</div>`;
    const statusMenu = o['row-end'] === 'status' ? `
<hk-menu id="list-status" label="Status" value="">${statuses.map(s => `<button data-value="${s}" style="--hk-swatch: ${swatches[s]}"><span class="hk-swatch"></span>${statusNames[s]}</button>`).join('')}</hk-menu>` : '';
    return print ? `<!-- in the panel or dialog that holds it -->\n${list}${statusMenu}` : `<div class="app-layer">\n${list}\n</div>${statusMenu}`;
}
function layerSetup(root, { said }) {
    const titleOf = el => library().find(s => s.id === el.closest('[data-id]')?.dataset.id)?.title;
    root.addEventListener('click', e => {
        const t = e.target instanceof Element ? e.target : null, link = t?.closest('#list a[href]');
        if (t?.closest('[data-read]')) said.textContent = `Read: ${titleOf(t)}`;
        else if (t?.closest('[data-mark]')) said.textContent = 'Marked read: today';
        else if (t?.closest('[data-mark-one]')) said.textContent = `Marked read: ${titleOf(t)}`;
        if (!link) return;
        e.preventDefault();
        said.textContent = link.matches('.hk-row-main') ? `Opened: ${titleOf(link)}` : `Went to: ${link.textContent.trim()}`;
    });
    root.addEventListener('change', e => {
        if (e.target.localName === 'hk-status') said.textContent = `${titleOf(e.target)}: ${statusNames[e.detail.value]}`;
        else if (e.target.localName === 'hk-switch') said.textContent = `Only series I'm reading: ${e.target.checked ? 'on' : 'off'}`;
    });
}

export default {
    markup: (o, how) => (o.kind === 'layer' ? layerMarkup(o, how?.print) : markup(o, how)),
    setup: (root, o, how) => (o.kind === 'layer' ? layerSetup(root, how) : setup(root, o, how)),
};
