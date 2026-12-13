// The badge, in the places Manhwara puts it: on a thing, a row's column of its own (its New
// chapters), in the accent's tint, grey once the app says it is seen; in a button (its Continue),
// smaller (.small); on a picture (.hk-on-picture), a cover's corner (its library's covers), the
// accent itself; amber (.warn) in a row's grey line, small there, for a change the owner did not make
// (its Downloads); on an icon's corner (.hk-on-icon), the accent itself, as the bell counts what is
// new (H5); green (.good) and red (.danger) for what went well and what does not work, each on its
// own tint (Agora's accounts, H9); outlined (.outlined), a plain fact, in a grey line (Manhwara's
// from Asura, H9). No options on the stage: each place shows the class it takes, and what a project gives a
// badge is its count or word, and whether it is seen.

import { library, ago, coverOf, esc } from '../common.js';

const badge = (s, seen, as = '') => `<span class="hk-badge${as}${seen ? ' seen' : ''}" aria-label="${s.fresh} ${seen ? 'seen' : 'new'}">+${s.fresh}</span>`;
const place = (id, name, body) => `<section class="app-place" aria-labelledby="${id}"><h3 class="hk-heading" id="${id}">${name}</h3>
${body}
</section>`;

/** The part's markup; `print` names the covers as files, for the markup shown to copy. */
function markup(o, { print = false } = {}) {
    const series = library();
    const fresh = series.filter(s => s.fresh);
    const cover = s => (print ? `covers/${s.id}.jpg` : coverOf(s.title));
    const changed = s => ` <span class="hk-badge small warn" aria-label="Chapter ${s.read} updated on the site">Updated</span>`;
    const row = (s, seen, warn) => `<div class="hk-row" data-id="${s.id}">
        <span class="hk-row-main"><img class="hk-picture" src="${cover(s)}" alt=""><span class="hk-row-text"><span>${esc(s.title)}</span><span class="hk-secondary">Read to chapter ${s.read}${warn ? changed(s) : ''}</span></span></span>
        <span class="app-count">${badge(s, seen)}</span><span class="hk-end hk-secondary">${ago(s.hoursAgo)}</span></div>`;
    const rows = (list, seen, warn) => `<div class="hk-list" style="--hk-columns: minmax(0, 1fr) 64px 84px">
${list.map(s => row(s, seen, warn)).join('\n')}
</div>`;
    const buttons = `<div class="app-buttons">${fresh.slice(0, 2).map(s => `<button class="hk-button">Continue at chapter ${s.read + 1}${badge(s, false, ' small')}</button>`).join('')}</div>`;
    const covers = `<div class="hk-cover-grid">
${series.slice(0, 3).map(s => `<div class="hk-cover-card" data-id="${s.id}"><div class="hk-cover"><span class="hk-cover-picture"><img src="${cover(s)}" alt=""></span>${s.fresh ? badge(s, false, ' hk-on-picture hk-corner') : ''}</div>
        <span class="hk-cover-title">${esc(s.title)}</span></div>`).join('\n')}
</div>`;
    const total = fresh.reduce((n, s) => n + s.fresh, 0);
    const icons = `<div class="app-buttons"><button class="hk-icon-button" aria-label="New chapters, ${total}"><svg class="hk-icon" data-icon="needs-you"></svg><span class="hk-badge hk-on-icon">${total}</span></button></div>`;
    const sources = `<div class="hk-list" style="--hk-columns: minmax(0, 1fr) 96px">
${[['AniList', 'good', 'Connected', 'Synced 12 min ago'], ['Asura', 'danger', '3 errors', 'Its login has run out']].map(([name, kind, words, line]) => `<div class="hk-row">
        <span class="hk-row-main"><span class="hk-row-text"><span>${name}</span><span class="hk-secondary">${line}</span></span></span>
        <span class="hk-end"><span class="hk-badge ${kind}">${words}</span></span></div>`).join('\n')}
</div>`;
    const plain = series.find(s => !s.fresh);
    const facts = `<div class="hk-list" style="--hk-columns: minmax(0, 1fr) 84px"><div class="hk-row" data-id="${plain.id}">
        <span class="hk-row-main"><img class="hk-picture" src="${cover(plain)}" alt=""><span class="hk-row-text"><span>${esc(plain.title)}</span><span class="hk-secondary">Read to chapter ${plain.read} <span class="hk-badge small outlined" data-tip="Read on Asura's site">from Asura</span></span></span></span>
        <span class="hk-end hk-secondary">${ago(plain.hoursAgo)}</span></div>
</div>`;
    return [place('on-a-row', 'On a thing', rows(fresh.slice(0, 3))), place('seen', 'Once seen', rows(fresh.slice(3, 4), true)),
        place('in-a-grey-line', 'Amber, in a grey line', rows(fresh.slice(4, 5), false, true)),
        place('in-a-button', 'In a button', buttons), place('on-a-cover', 'On a picture', covers), place('on-an-icon', 'On an icon', icons),
        place('green-and-red', 'Green and red', sources), place('outlined', 'Outlined, in a grey line', facts)].join('\n');
}

export default { markup };
