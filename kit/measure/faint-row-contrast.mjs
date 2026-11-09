// How a faint row's words read: the lowest contrast of each ink, at each opacity, on every ground
// a row stands on (--bg, --surface-low, --surface, and the accent's tint over each), in every
// shipped theme and one pale one. Takes no arguments: node kit/measure/faint-row-contrast.mjs
import { shippedPresets, paletteOf, parseHex, contrast, accentTint } from '../web/theme.js';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const alphas = [0.38, 0.45, 0.5, 0.6, 0.7, 1];
const inks = ['--text', '--text-muted', '--text-faint'];
const presets = [...shippedPresets, { id: 'pale', background: '#f4f4f4', accent: '#3b6fd0' }];

function groundsOfRow(palette) {
    const accent = parseHex(palette['--accent']);
    const plain = ['--bg', '--surface-low', '--surface'].map(k => parseHex(palette[k]));
    if (!accent || plain.some(g => !g)) throw new Error('a palette without its grounds');
    return [...plain, ...plain.map(g => mix(g, accent, accentTint))];
}

// Over the colour cube theme.test.mjs sweeps: a background of an owner's own, the floor being 4.5:1.
const levels = [0, 51, 102, 128, 153, 204, 255];
console.log('--text over the cube: the lowest, and how many of its palettes fall under 4.5:1');
for (const alpha of alphas) {
    let worst = Infinity, under = 0, all = 0;
    for (const r of levels) for (const g of levels) for (const b of levels) for (const accent of ['#000000', '#6e9be8', '#808080', '#ffff00', '#ffffff']) {
        const palette = paletteOf('#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''), accent);
        const ink = parseHex(palette['--text']);
        const lowest = Math.min(...groundsOfRow(palette).map(ground => contrast(mix(ground, ink, alpha), ground)));
        worst = Math.min(worst, lowest); all++;
        if (lowest < 4.5) under++;
    }
    console.log(`${String(alpha).padStart(5)}  ${worst.toFixed(2)}  ${under} of ${all}`);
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
