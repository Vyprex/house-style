// The badge, in the two places Manhwara puts it: on a thing, a row's column of its own (its New
// chapters), in the accent's tint; on a picture, a cover's corner (its library's covers), the accent
// itself. No options: what a project gives a badge is its count or word.

import { library, ago, coverOf, esc } from '../common.js';

const badge = s => `<span class="hk-badge" aria-label="${s.fresh} new">+${s.fresh}</span>`;

/** The part's markup; `print` names the covers as files, for the markup shown to copy. */
function markup(o, { print = false } = {}) {
    const series = library();
    const cover = s => (print ? `covers/${s.id}.jpg` : coverOf(s.title));
    const rows = series.filter(s => s.fresh).slice(0, 3).map(s => `<div class="hk-row" data-id="${s.id}">
        <span class="hk-row-main"><img class="hk-picture" src="${cover(s)}" alt=""><span class="hk-row-text"><span>${esc(s.title)}</span><span class="hk-secondary">Read to chapter ${s.read}</span></span></span>
        <span class="app-count">${badge(s)}</span><span class="hk-end hk-secondary">${ago(s.hoursAgo)}</span></div>`).join('\n');
    const covers = series.slice(0, 3).map(s => `<div class="hk-cover-card" data-id="${s.id}"><div class="hk-cover"><span class="hk-cover-picture"><img src="${cover(s)}" alt=""></span>${s.fresh ? badge(s).replace('hk-badge', 'hk-badge hk-corner') : ''}</div>
        <span class="hk-cover-title">${esc(s.title)}</span></div>`).join('\n');
    return `<section class="app-place" aria-labelledby="on-a-row"><h3 class="hk-heading" id="on-a-row">On a thing</h3>
<div class="hk-list" style="--hk-columns: minmax(0, 1fr) 64px 84px">
${rows}
</div></section>
<section class="app-place" aria-labelledby="on-a-cover"><h3 class="hk-heading" id="on-a-cover">On a picture</h3>
<div class="hk-cover-grid">
${covers}
</div></section>`;
}

export default { markup };
