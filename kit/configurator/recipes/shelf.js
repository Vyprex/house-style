// A shelf, from the options picked (web/options.js, part `shelf`; H5, item 8): two shelves of the
// sample library as Manhwara's Home shows them, covers 120 at least: the first with the switch
// picked after its heading, the second with none, so the two tops are seen to stand alike. Each a
// list of covers in one row, as many as fit; See all at each top's end. What is pressed or chosen is
// written under the stage.

import { library, coverOf, esc } from '../common.js';

const periods = [['week', 'Week'], ['month', 'Month'], ['all', 'All time']];

/** One cover card: the picture and the title open the series, a faint line of its genres under it. */
const cardOf = (s, print) => `<div class="hk-cover-card"><div class="hk-cover"><a class="hk-cover-picture" href="#series/${s.id}"><img src="${print ? `covers/${s.id}.jpg` : coverOf(s.title)}" alt=""></a></div>
        <a class="hk-cover-title" href="#series/${s.id}">${esc(s.title)}</a><span class="hk-note hk-faint">${s.genres.slice(0, 2).join(' · ')}</span></div>`;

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

/** The part's markup; `print` for the markup shown to copy (the covers named, cut short). */
function markup(o, { print = false } = {}) {
    const all = library(), few = o.items === 'few';
    const menu = o.switch === 'menu' ? `\n<hk-menu id="shelf-genre" label="Genre" facets="one">${['Action', 'Fantasy', 'Romance'].map(g => `<button data-value="${g.toLowerCase()}">${g}</button>`).join('')}</hk-menu>` : '';
    return shelf('popular', 'Popular', switchOf(o), few ? all.slice(0, 3) : all, o, print) + '\n'
        + shelf('latest', 'Latest updates', '', few ? all.slice(3, 6) : [...all].reverse(), o, print) + menu;
}

function setup(root, o, { said }) {
    root.addEventListener('click', e => {
        const a = e.target.closest?.('a[href]');
        if (!a) return;
        e.preventDefault();
        said.textContent = a.matches('.hk-see-all') ? `See all: ${a.closest('.hk-shelf').querySelector('h2').textContent}` : `Opened: ${a.closest('.hk-cover-card').querySelector('.hk-cover-title').textContent}`;
    });
    root.addEventListener('change', e => { if (e.detail?.value !== undefined) said.textContent = `The switch said change: ${e.detail.value}`; });
}

export default { markup, setup };
