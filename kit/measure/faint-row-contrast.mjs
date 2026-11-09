// How a faint row's words read: the lowest contrast of each ink, at each opacity, on every ground
// a row stands on (--bg, --surface-low, --surface, and the accent's tint over each), in every
// shipped theme and one pale one. Takes no arguments: node kit/measure/faint-row-contrast.mjs
import { shippedPresets, paletteOf, parseHex, contrast, accentTint } from '../web/theme.js';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const alphas = [0.38, 0.45, 0.5, 0.6, 1];
const inks = ['--text', '--text-muted', '--text-faint'];
const presets = [...shippedPresets, { id: 'pale', background: '#f4f4f4', accent: '#3b6fd0' }];

function groundsOfRow(palette) {
    const accent = parseHex(palette['--accent']);
    const plain = ['--bg', '--surface-low', '--surface'].map(k => parseHex(palette[k]));
    if (!accent || plain.some(g => !g)) throw new Error('a palette without its grounds');
    return [...plain, ...plain.map(g => mix(g, accent, accentTint))];
}

for (const name of inks) {
    console.log(`\n${name}: lowest contrast on any of a row's grounds`);
    console.log(['theme'.padEnd(12), ...alphas.map(a => String(a).padStart(6))].join(''));
    for (const preset of presets) {
        const palette = paletteOf(preset.background, preset.accent);
        const ink = parseHex(palette[name]);
        if (!ink) throw new Error(`no ${name} in ${preset.id}`);
        const grounds = groundsOfRow(palette);
        const lowest = alpha => Math.min(...grounds.map(g => contrast(mix(g, ink, alpha), g)));
        console.log([preset.id.padEnd(12), ...alphas.map(a => lowest(a).toFixed(2).padStart(6))].join(''));
    }
}
