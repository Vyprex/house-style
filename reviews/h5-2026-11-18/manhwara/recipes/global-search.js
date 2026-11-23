// The global search, from the options picked (web/options.js, part `global-search`): Manhwara's top
// bar as the shell draws it (recipes/shell.js), its search a button opening the search popup. A
// press, Ctrl K or / opens it; Esc, a press outside or Back closes it, focus back on the button.
// Narrowed, the button gives way to its icon at the bar's end, which opens the same popup.
// What it finds (items 3 and 20: a list in a layer, the pattern's, in the dialog at the top): empty, Recent (with Clear) and Trending on Asura (with See all), each
// whole or 5 in all, Recent first; typed, the series whose title holds the words, six at most, the
// words marked, and the foot with how many; one letter is too short. At each row's end its status
// or Bookmark, nothing, or as a picker Download. How many were searched lately is the stage's own
// choice (Recent). ↓ ↑ and Enter are topbar.js's. What is pressed is written under the stage.

import shell from './shell.js';
import { library, coverOf, esc, fillIcons, statuses, statusNames, swatches } from '../common.js';
import { closeDialog } from '../../web/layers.js';

/** The shell's options as Manhwara's: a top bar, its search in the field, the kit's order below its least; what it finds its own. */
const asManhwara = { kind: 'top', field: 'off', gives: 'words-more-search', fold: 'settings-downloads', middle: 'off', finds: false };
/** How many results the popup shows; the foot says how many there are. */
const shown = 6;
/** Manhwara's number of rows while empty, 5 in all, Recent first: the app's, not the kit's. */
const inAll = 5;

const series = library();
/** A series not in the library (one in three) shows Bookmark at its end in place of its status. */
const inLibrary = s => Number(s.id.slice(1)) % 3 !== 0;
const ratingOf = s => (6 + (Number(s.id.slice(1)) * 7) % 40 / 10).toFixed(1);
/** The week's rank, for the first few of Trending: a second grey line. */
const rankOf = s => { const at = trending.indexOf(s); return at < 0 ? '' : `#${at + 1} this week`; };
const trending = [series[10], series[7], series[2], series[19], series[14]];
/** The series searched lately, the first so many of them as the stage's Recent says. */
const searched = [3, 22, 12, 5, 17, 0, 9].map(i => series[i]);
let recent = [];

/** The title with each place the words occur marked. */
function marked(title, words) {
    if (!words) return esc(title);
    const at = title.toLowerCase().indexOf(words.toLowerCase());
    return at < 0 ? esc(title) : `${esc(title.slice(0, at))}<mark>${esc(title.slice(at, at + words.length))}</mark>${esc(title.slice(at + words.length))}`;
}

/** One result: the cover, the title over its grey lines, at its end the status or Bookmark, nothing or, as a picker, Download. */
function row(s, words, o) {
    const rank = rankOf(s);
    const text = `<span class="hk-row-text"><span>${marked(s.title, words)}</span><span class="hk-note hk-faint">★ ${ratingOf(s)} · ${s.total} chapters</span>${rank ? `<span class="hk-note hk-faint">${rank}</span>` : ''}</span>`;
    const picture = `<img class="hk-picture" src="${coverOf(s.title)}" alt="">`;
    if (o.end === 'picker') {
        return `<div class="hk-row" role="option" aria-selected="false" data-series="${s.id}"><div class="hk-row-main">${picture}${text}</div>`
            + `<div class="hk-row-end"><button class="hk-button small" data-hk-act aria-label="Download ${esc(s.title)}"><svg class="hk-icon" data-icon="download"></svg>Download</button></div></div>`;
    }
    const main = `<a class="hk-row-main" href="#series/${s.id}">${picture}${text}</a>`;
    if (o.end === 'none') return `<div class="hk-row" role="option" aria-selected="false" data-series="${s.id}">${main}</div>`;
    const end = inLibrary(s) ? `<hk-status menu="found-status" value="${s.status}"></hk-status>` : `<button class="hk-button small" data-bookmark aria-label="Bookmark ${esc(s.title)}">Bookmark</button>`;
    return `<div class="hk-row" role="option" aria-selected="false" data-series="${s.id}">${main}<div class="hk-row-end">${end}</div></div>`;
}

/** A group of the list in a layer: its heading line with its one action over its rows, a listbox. */
const group = (id, heading, action, rows) => `<section class="hk-group" aria-labelledby="found-${id}"><div class="hk-group-head"><h3 id="found-${id}">${heading}</h3>${action}</div><div role="listbox" aria-labelledby="found-${id}">${rows}</div></section>`;
/** The rows, or the groups, in their own scroll (the list's Rows in their own scroll). */
const scrolled = inner => `<div class="hk-scroll"><div class="hk-scroll-area">${inner}</div><hk-scrollbar></hk-scrollbar></div>`;
/** The list's empty line, one centred faint line. */
const emptyLine = words => `<div class="hk-empty"><p>${words}</p></div>`;

/** What the popup shows for the words typed. */
function found(words, o) {
    if (!words) {
        // 5 in all, Recent first: Recent up to 5, Trending the rest; a group with none goes with its heading.
        const lately = o.empty === 'recent-first' ? recent.slice(0, inAll) : recent;
        const hot = o.empty === 'recent-first' ? trending.slice(0, inAll - lately.length) : trending;
        return scrolled((lately.length ? group('recent', 'Recent', '<button class="hk-button quiet hk-on-heading" data-clear>Clear</button>', lately.map(s => row(s, '', o)).join('')) : '')
            + (hot.length ? group('trending', 'Trending on Asura', '<a class="hk-see-all" href="#search?sort=trending">See all<svg class="hk-icon" data-icon="next"></svg></a>', hot.map(s => row(s, '', o)).join('')) : ''));
    }
    if (words.length < 2) return emptyLine('Type two letters or more');
    const hits = series.filter(s => s.title.toLowerCase().includes(words.toLowerCase()));
    if (!hits.length) return emptyLine(`Nothing found for “${esc(words)}”`);
    return scrolled(`<div role="listbox" aria-label="Results">${hits.slice(0, shown).map(s => row(s, words, o)).join('')}</div>`)
        + `<div class="hk-list-foot"><a href="#search?q=${encodeURIComponent(words)}"><span>${hits.length} result${hits.length === 1 ? '' : 's'}</span> · Open with filter</a></div>`;
}

export default {
    markup: (o, how) => shell.markup({ ...asManhwara, ...o }, how),
    setup(root, o, how) {
        shell.setup(root, { ...asManhwara, ...o }, how);
        const { said } = how, popup = root.querySelector('.hk-search-popup');
        if (!popup) return;
        const body = popup.querySelector('.hk-in-layer'), field = popup.querySelector('.hk-search > input');
        recent = searched.slice(0, o.recent === 'none' ? 0 : Number(o.recent));
        popup.insertAdjacentHTML('beforeend', `<hk-menu id="found-status" label="Status" value="">${statuses.map(s => `<button data-value="${s}" style="--hk-swatch: ${swatches[s]}"><span class="hk-swatch"></span>${statusNames[s]}</button>`).join('')}</hk-menu>`);
        const draw = () => { body.innerHTML = found(field.value.trim(), o); fillIcons(body); };
        draw();
        field.addEventListener('input', draw);
        const titleOf = el => series.find(s => s.id === el.closest('[data-series]')?.dataset.series)?.title;
        body.addEventListener('click', e => {
            const t = e.target instanceof Element ? e.target : null;
            const open = t?.closest('a.hk-row-main'), act = t?.closest('[data-hk-act]'), more = t?.closest('.hk-see-all, .hk-list-foot > a');
            if (t?.closest('[data-clear]')) { recent = []; draw(); field.focus(); said.textContent = 'Recent cleared'; return; }
            if (t?.closest('[data-bookmark]')) { said.textContent = `Bookmarked: ${titleOf(t)}`; return; }
            if (!open && !act && !more) return;
            e.preventDefault();
            said.textContent = open ? `Opened: ${titleOf(open)}` : act ? `Download: ${titleOf(act)}` : more.matches('.hk-see-all') ? 'See all: Trending on Asura' : `All results: ${field.value.trim()}`;
            closeDialog(popup);
        });
    },
};
