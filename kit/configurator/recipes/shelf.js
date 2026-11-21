// A shelf, from the options picked (web/options.js, part `shelf`; H5, items 8, 10 and 11): over them
// a row of cards, Continue reading, 340 at least each (item 11). Then two shelves
// of the sample library as Manhwara's Home shows them, covers 120 at least: the first with the switch
// picked after its heading, the second with none, so the two tops are seen to stand alike. Each a
// list of covers in one row, as many as fit; See all at each top's end. On each cover its status
// picker as a chip at the top left (the list's Status on the cover): one series in three is not in
// the library, its chip *+ Bookmark* under the pointer, its menu headed *Bookmark as*. What is
// pressed or chosen is written under the stage.

import { library, coverOf, esc, ago, statuses, statusNames, swatches } from '../common.js';

const periods = [['week', 'Week'], ['month', 'Month'], ['all', 'All time']];

/** Whether a series is in the library on the shelves' page: two in three are. */
const mine = s => Number(s.id.slice(1)) % 3 !== 0;

/** One cover card: the picture and the title open the series, its status picker on the cover, a faint line of its genres under the title. */
const cardOf = (s, print) => `<div class="hk-cover-card" data-id="${s.id}"><div class="hk-cover"><a class="hk-cover-picture" href="#series/${s.id}"><img src="${print ? `covers/${s.id}.jpg` : coverOf(s.title)}" alt=""></a>`
    + `<hk-status class="hk-corner hk-start" menu="shelf-status" value="${mine(s) ? s.status : ''}" placeholder="Bookmark" heading="Bookmark as"></hk-status></div>
        <a class="hk-cover-title" href="#series/${s.id}">${esc(s.title)}</a><span class="hk-note hk-faint">${s.genres.slice(0, 2).join(' · ')}</span></div>`;

/**
 * One card going on where the owner left off (Manhwara's Continue reading; the list's cards in one
 * row): the picture and the title each open the series, the grey line when it was read, then the
 * continue button with Manhwara's words, as wide as the row's widest needs, never under 144.
 */
const goingOf = (s, print) => {
    const src = print ? `covers/${s.id}.jpg` : coverOf(s.title), next = s.read + 1;
    return `<div class="hk-card" data-id="${s.id}"><span class="hk-card-art" style="--hk-art: url('${src}')"></span>
        <a class="hk-picture" href="#series/${s.id}"><img src="${src}" alt=""></a><span class="hk-row-text"><a href="#series/${s.id}">${esc(s.title)}</a><span class="hk-secondary">Read ${ago(s.hoursAgo)}</span>
        <button class="hk-button small hk-progress-button${s.fresh ? ' new' : ''}" style="--value: ${(s.read / s.total).toFixed(3)}; width: max(144px, var(--hk-continue, 0px))" aria-label="${s.fresh ? `${s.fresh} new: read` : 'Read'} chapter ${next} of ${esc(s.title)}"><span>Chapter ${next}</span>${s.fresh ? `<span class="hk-badge">+${s.fresh}</span>` : ''}<svg class="hk-icon" data-icon="next"></svg></button></span></div>`;
};

/** The row of cards over the shelves: series in the library being read, 340 at least each. */
function going(series, print) {
    const cards = (print ? series.slice(0, 2) : series).map(s => goingOf(s, print)).join('\n        ');
    return `<section class="hk-shelf" aria-labelledby="shelf-going" style="--hk-card-width: 340px">
    <div class="hk-list-top hk-one-line"><div class="hk-list-title"><h2 class="hk-heading" id="shelf-going">Continue reading</h2></div>
        <a class="hk-see-all hk-end" href="#library?sort=read">See all<svg class="hk-icon" data-icon="next"></svg></a></div>
    <div class="hk-card-list hk-one-row">
        ${cards}${print && series.length > 2 ? `\n        <!-- ${series.length - 2} more written the same way -->` : ''}
    </div>
</section>`;
}

/** What follows the heading, as picked. */
function switchOf(o) {
    if (o.switch === 'pills') return `<hk-segmented value="week" aria-label="Over">${periods.map(([v, n]) => `<button data-value="${v}">${n}</button>`).join('')}</hk-segmented>`;
    if (o.switch === 'menu') return '<hk-filter menu="shelf-genre" label="Genre"></hk-filter>';
    return '';
}

function shelf(id, heading, top, series, o, print) {
    const covers = (print ? series.slice(0, 3) : series).map(s => cardOf(s, print)).join('\n        ');
    return `<section class="hk-shelf" aria-labelledby="shelf-${id}" style="--hk-cover-width: 120px">
    <div class="hk-list-top hk-one-line"><div class="hk-list-title"><h2 class="hk-heading" id="shelf-${id}">${heading}</h2></div>${top}
        <a class="hk-see-all hk-end" href="#search?shelf=${id}">See all<svg class="hk-icon" data-icon="next"></svg></a></div>
    <div class="hk-cover-grid hk-one-row">
        ${covers}${print && series.length > 3 ? `\n        <!-- ${series.length - 3} more written the same way -->` : ''}
    </div>
</section>`;
}

/** The statuses' one menu for every picker on the page, Remove from library under them. */
const statusMenu = `<hk-menu id="shelf-status" label="Status" value="">${statuses.map(s => `<button data-value="${s}" style="--hk-swatch: ${swatches[s]}"><span class="hk-swatch"></span>${statusNames[s]}</button>`).join('')}<hr><button class="danger" value="remove"><svg class="hk-icon" data-icon="delete"></svg>Remove from library</button></hk-menu>`;

/** The part's markup; `print` for the markup shown to copy (the covers named, cut short). */
function markup(o, { print = false } = {}) {
    const all = library(), few = o.items === 'few';
    const menu = o.switch === 'menu' ? `\n<hk-menu id="shelf-genre" label="Genre" facets="one">${['Action', 'Fantasy', 'Romance'].map(g => `<button data-value="${g.toLowerCase()}">${g}</button>`).join('')}</hk-menu>` : '';
    const reading = all.filter(s => mine(s) && s.status !== 'planning');
    return going(few ? reading.slice(0, 2) : reading.slice(0, 8), print) + '\n'
        + shelf('popular', 'Popular', switchOf(o), few ? all.slice(0, 3) : all, o, print) + '\n'
        + shelf('latest', 'Latest updates', '', few ? all.slice(3, 6) : [...all].reverse(), o, print) + menu + '\n' + statusMenu;
}

function setup(root, o, { said }) {
    const titleOf = el => el.closest('.hk-cover-card, .hk-card').querySelector('.hk-cover-title, .hk-row-text > a').textContent;
    const idOf = el => el.closest('.hk-cover-card, .hk-card').dataset.id;
    /** A series' pickers on both shelves, so a change on one shows on the other. */
    const pickersOf = el => root.querySelectorAll(`.hk-cover-card[data-id="${idOf(el)}"] hk-status`);
    const kept = new Set(library().filter(mine).map(s => s.id));
    root.addEventListener('click', e => {
        const going = e.target.closest?.('.hk-progress-button');
        if (going) { said.textContent = `Continue: ${going.querySelector('span').textContent} of ${titleOf(going)}`; return; }
        const a = e.target.closest?.('a[href]');
        if (!a) return;
        e.preventDefault();
        said.textContent = a.matches('.hk-see-all') ? `See all: ${a.closest('.hk-shelf').querySelector('h2').textContent}` : `Opened: ${titleOf(a)}`;
    });
    root.addEventListener('change', e => {
        if (e.target.localName === 'hk-status') {
            const added = !kept.has(idOf(e.target));
            kept.add(idOf(e.target));
            for (const p of pickersOf(e.target)) p.value = e.detail.value;
            said.textContent = `${added ? 'Bookmarked as' : 'Status:'} ${statusNames[e.detail.value]}: ${titleOf(e.target)}`;
            return;
        }
        if (e.detail?.value !== undefined) said.textContent = `The switch said change: ${e.detail.value}`;
    });
    root.addEventListener('confirm', e => {
        if (e.target.localName !== 'hk-status' || e.detail.value !== 'remove') return;
        kept.delete(idOf(e.target));
        for (const p of pickersOf(e.target)) p.value = '';
        said.textContent = `Removed from the library: ${titleOf(e.target)}`;
    });
}

export default { markup, setup };
