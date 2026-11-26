// The colours, as their card on the checks' page drew them: the tokens of the theme chosen (the
// preset the configurator keeps, theme.js's store, house-kit's), each a swatch with its name, its
// value and, where it has one, its contrast against the background (on the accent, the accent's)
// and the floor it must clear. No options on the stage: the tokens are the theme's. A theme chosen
// on the top bar, kept in the browser's storage, draws them anew.

import { themeStore, chosenPreset, paletteOf, parseHex, contrast, floors } from '../../web/theme.js';

const tokens = [
    ['--bg', 'background', null], ['--surface-low', 'surface low', null], ['--surface', 'surface', null],
    ['--surface-high', 'surface high', null], ['--surface-variant', 'surface variant', null],
    ['--text', 'text', floors.text], ['--text-muted', 'muted text', floors.muted], ['--text-faint', 'faint text', floors.faint],
    ['--outline', 'outline', floors.outline], ['--accent', 'accent', floors.accent], ['--on-accent', 'on the accent', 4.5],
    ['--good', 'good', floors.status], ['--warn', 'a fault or a wait', floors.status], ['--danger', 'destroys', floors.status],
];

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return '<div class="app-swatches" id="app-swatches"></div>';
}

function setup(root) {
    const store = themeStore('house-kit'), grid = root.querySelector('#app-swatches');
    const draw = () => {
        const t = chosenPreset(store.load()), p = paletteOf(t.background, t.accent), bg = parseHex(p['--bg']);
        grid.innerHTML = tokens.map(([k, label, floor]) => {
            const c = contrast(parseHex(p[k]), k === '--on-accent' ? parseHex(p['--accent']) : bg);
            const line = floor == null ? '' : `<br><code class="${c >= floor ? 'app-clears' : 'app-short'}">${c.toFixed(1)}:1 · floor ${floor}:1</code>`;
            return `<div class="app-swatch" data-token="${k}"><span style="background:${p[k]}"></span><span>${label}<br><code>${k} ${p[k]}</code>${line}</span></div>`;
        }).join('');
    };
    // Heard on the stage's window, kept to this stage: a stage drawn anew empties root, and the grid with it.
    const followed = e => {
        if (!grid.isConnected) { removeEventListener('storage', followed); return; }
        if (e.key === 'house-kit.theme') draw();
    };
    addEventListener('storage', followed);
    draw();
}

export default { markup, setup };
