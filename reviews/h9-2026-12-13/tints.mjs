// H9 part 2, 1 and 4: the contrast of good, warn and danger as words on their own tint (a badge's,
// 12 %) and of a notice's ink and icon on its (14 % over the low surface), in every shipped theme.
// Usage: node reviews/h9-2026-12-13/tints.mjs   prints each theme's lowest, and every one under 4.5.
import { contrast, paletteOf, shippedPresets } from '../../kit/web/theme.js';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const over = (top, share, under) => hex(rgb(top).map((v, i) => v * share + rgb(under)[i] * (1 - share)));
const grounds = ['--bg', '--surface-low', '--surface', '--surface-high'];
const ratio = (a, b) => { const r = contrast(rgb(a), rgb(b)); if (!(r >= 1)) throw new Error(`no contrast for ${a} on ${b}`); return r; };

let read = 0;
// Every shipped theme is dark; a theme of the owner's own may be light.
const own = ['#ffffff', '#f4f4f4', '#e4e0d8', '#c8c8c8'].map(background => ({ name: `own ${background}`, background, accent: '#3b6fc4' }));
for (const { name, background, accent } of [...shippedPresets, ...own]) {
    const p = paletteOf(background, accent);
    for (const k of ['--good', '--warn', '--danger']) {
        const badge = grounds.map(g => ratio(p[k], over(p[k], 0.12, p[g])));
        const bar = over(p[k], 0.14, p['--surface-low']);
        read += badge.length + 2;
        console.log(`${name.padEnd(18)} ${k.padEnd(9)} ${p[k]}  badge ${badge.map(r => r.toFixed(2)).join(' ')}${Math.min(...badge) < 4.5 ? '  UNDER 4.5' : ''}  notice ink ${ratio(p['--text'], bar).toFixed(2)} icon ${ratio(p[k], bar).toFixed(2)}`);
    }
}
console.log(`${read} read, the badge's on ${grounds.join(', ')}`);
