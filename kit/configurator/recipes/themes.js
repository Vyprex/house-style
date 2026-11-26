// The themes, as their card on the checks' page drew them: the theme picker holding the presets the
// configurator keeps (theme.js's store, house-kit's), each card in its own theme, the chosen one on.
// No options on the stage: the presets are the app's. A card chosen is kept and paints the stage,
// and through the browser's storage the configurator's top bar; one chosen on the top bar is the
// one on here. What the picker said is written under it.

import { themeStore, choose } from '../../web/theme.js';

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return '<hk-themes id="app-themes" label="Theme"></hk-themes>';
}

function setup(root, o, { said }) {
    const store = themeStore('house-kit'), picker = root.querySelector('#app-themes');
    let themes = store.load();
    const show = () => { picker.presets = themes.presets; picker.value = themes.chosen; };
    picker.addEventListener('change', e => {
        themes = choose(themes, e.detail.value);
        store.save(themes);
        show();
        said.textContent = `Theme said change: ${e.detail.value}`;
    });
    // Heard on the stage's window, kept to this stage: a stage drawn anew empties root, and the picker with it.
    const followed = e => {
        if (!picker.isConnected) { removeEventListener('storage', followed); return; }
        if (e.key === 'house-kit.theme') { themes = store.load(); show(); }
    };
    addEventListener('storage', followed);
    show();
}

export default { markup, setup };
