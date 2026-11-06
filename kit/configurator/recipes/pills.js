// A row of pills, from the options picked (web/options.js, part `pills`): one of several short
// choices, applying at once. With words, the sample library's statuses as Manhwara's library shows
// them (All first, a swatch and a count where picked); with icons in place of words, the list's view
// switch, the content icons have. What the row said is written under it; choosing is the kit's.

import { library, statusNames, statuses, swatches, esc } from '../common.js';

const views = [['rows', 'As rows', 'view-rows'], ['cards', 'As cards', 'view-cards'], ['covers', 'As covers', 'view-covers']];

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    if (o.icons === 'on') return `<hk-segmented class="hk-icons" value="rows" aria-label="View">
${views.map(([v, name, icon]) => `    <button data-value="${v}" aria-label="${name}"><svg class="hk-icon" data-icon="${icon}"></svg></button>`).join('\n')}
</hk-segmented>`;
    const series = library();
    const classes = [o.look === 'apart' ? 'hk-apart' : '', o.widths === 'own' ? 'hk-own-widths' : ''].filter(Boolean).join(' ');
    const count = v => (o.count === 'on' ? `<span class="hk-count">${series.filter(s => v === 'all' || s.status === v).length}</span>` : '');
    const pill = (v, name) => {
        const swatch = o.swatch === 'on' && v !== 'all';
        return `    <button data-value="${v}"${swatch ? ` style="--hk-swatch: ${swatches[v]}"` : ''}>${swatch ? '<span class="hk-swatch"></span>' : ''}${esc(name)}${count(v)}</button>`;
    };
    return `<hk-segmented${classes ? ` class="${classes}"` : ''} value="all" aria-label="Show">
${pill('all', 'All')}
${statuses.map(s => pill(s, statusNames[s])).join('\n')}
</hk-segmented>`;
}

function setup(root, o, { said }) {
    const row = root.querySelector('hk-segmented');
    row.addEventListener('change', e => { said.textContent = `The row said change: ${e.detail.value}`; });
}

export default { markup, setup };
