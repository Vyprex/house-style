// Chips, from the options picked (web/options.js, part `chips`): any number of a set at once. The
// statuses a series notifies for, as words; with a picture and a tick, the series gone from their
// source as Manhwara's sync asks about them, each with its cover, a tick marking it to be removed
// from the library, so a ticked one takes the red's tint (hk-chips.danger). What the chips said is
// written under them; choosing is the kit's.

import { coverOf, esc, statusNames, statuses } from '../common.js';

const vanished = [['The Lantern Keeper', 'lantern-keeper'], ['Lantern Keeper: The Return of the Last Keeper of the Western Gate', 'lantern-keeper-return'],
    ['Ash and Ivory', 'ash-and-ivory'], ['Second Bell', 'second-bell'], ['Paper Wolves', 'paper-wolves'], ['Moonwell', 'moonwell']];

/** The part's markup; `print` names the covers as files, for the markup shown to copy. */
function markup(o, { print = false } = {}) {
    if (o.picture === 'on') return `<hk-chips class="danger" aria-label="Remove from the library">
${vanished.map(([title, file], i) => `    <button data-value="${file}"${i === 0 ? ' aria-pressed="true"' : ''}><img class="hk-picture" src="${print ? `covers/${file}.jpg` : coverOf(title)}" alt=""><span>${esc(title)}</span></button>`).join('\n')}
</hk-chips>`;
    return `<hk-chips aria-label="Notify for">
${statuses.map(s => `    <button data-value="${s}"${s === 'reading' ? ' aria-pressed="true"' : ''}>${esc(statusNames[s])}</button>`).join('\n')}
</hk-chips>`;
}

function setup(root, o, { said }) {
    root.querySelector('hk-chips').addEventListener('change', e => { said.textContent = `The chips said change: ${e.detail.value.join(', ') || 'none'}`; });
}

export default { markup, setup };
