// The search field, from the options picked (web/options.js, part `search`): its shape, a field's
// or a pill's, one behaviour. The app's side is what it does with the words: here it counts the
// sample library's titles that have them and says so under the field. The ×, Esc and the focus are
// the kit's (controls.js), wired by nothing here.

import { library } from '../common.js';

/** The part's markup; the field's width is the app's (in a list's tools the kit gives it 300). */
function markup(o) {
    return `<label class="hk-search${o.shape === 'pill' ? ' hk-pill' : ''}" style="max-width: 300px"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="Search the library" aria-label="Search the library"><button class="hk-search-clear" aria-label="Clear the search"><svg class="hk-icon" data-icon="close"></svg></button></label>`;
}

function setup(root, o, { said }) {
    const titles = library().map(s => s.title.toLowerCase());
    const input = root.querySelector('.hk-search input');
    const tell = () => {
        const words = input.value.trim().toLowerCase();
        said.textContent = words ? `${titles.filter(t => t.includes(words)).length} of ${titles.length} titles have “${input.value.trim()}”` : `The whole library: ${titles.length} titles`;
    };
    input.addEventListener('input', tell);
    tell();
}

export default { markup, setup };
