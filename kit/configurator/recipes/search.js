// The search field, from the options picked (web/options.js, part `search`): its shape, a field's
// or a pill's, one behaviour; its size, smaller (32), standard or large (48); or drawn as a button that opens a dialog at the top
// where the searching is done (the global search's), its key sign at its end. The app's side is
// what it does with the words: here it counts the sample library's titles that have them and says
// so under the field. The ×, Esc and the focus are the kit's (controls.js), wired by nothing here.

import { library } from '../common.js';

/** The part's markup; the field's width is the app's (in a list's tools the kit gives it 300). */
function markup(o) {
    const pill = o.shape === 'pill' ? ' hk-pill' : '';
    const field = `<label class="hk-search${o.opens === 'on' ? '' : pill}${{ small: ' small', large: ' hk-large' }[o.size] ?? ''}"${o.opens === 'on' ? ' style="margin: var(--space-2)"' : ' style="max-width: 300px"'}><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="Search the library" aria-label="Search the library"${o.opens === 'on' ? ' autofocus' : ''}><button class="hk-search-clear" aria-label="Clear the search"><svg class="hk-icon" data-icon="close"></svg></button></label>`;
    if (o.opens !== 'on') return field;
    return `<div style="max-width: 300px"><button class="hk-search${pill} hk-opens" data-dialog="app-find" aria-label="Search the library" aria-keyshortcuts="Control+K"><svg class="hk-icon" data-icon="search"></svg><span>Search</span><kbd class="hk-key-sign">Ctrl K</kbd></button></div>
<dialog class="hk-dialog hk-wide hk-top" id="app-find" aria-label="Search the library">
    ${field}
</dialog>`;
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
