// The small ring (hk-ring.small, H9) in a line of words: its fill is the words' own colour, its
// track --hairline-strong (ink at 0.12 over the ground). The lowest contrast of fill against track
// on every ground a line stands on (the four surfaces, and the hover shade over the highest), for
// the inks it takes (grey words, amber, plain), in every shipped theme and four light ones. The
// floor for a part of a graphic is 3:1. Takes no arguments: node kit/measure/small-ring-contrast.mjs
import { shippedPresets, paletteOf, parseHex, contrast, groundsOf } from '../web/theme.js';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const strong = 0.12;   // --hairline-strong in kit.css
const inks = ['--text-muted', '--warn', '--text'];
const presets = [...shippedPresets,
    { id: 'paper', background: '#f4f1ea', accent: '#6e9be8' },
    { id: 'white', background: '#ffffff', accent: '#e6b566' },
    { id: 'pale', background: '#f4f4f4', accent: '#3b6fd0' },
    { id: 'mist', background: '#dfe6ec', accent: '#3a6ea5' }];

let under = 0;
console.log(['theme'.padEnd(10), ...inks.map(k => k.padStart(14)), '  track/ground'].join(''));
for (const preset of presets) {
    const palette = paletteOf(preset.background, preset.accent);
    const ink = palette['--ink'].split(' ').map(Number);
    const grounds = groundsOf(parseHex(palette['--bg']));
    const tracks = grounds.map(g => mix(g, ink, strong));
    const cells = inks.map(k => {
        const fill = parseHex(palette[k]);
        const lowest = Math.min(...tracks.map(t => contrast(fill, t)));
        if (lowest < 3) under++;
        return lowest.toFixed(2).padStart(14);
    });
    const track = Math.min(...grounds.map((g, i) => contrast(tracks[i], g)));
    console.log([preset.id.padEnd(10), ...cells, track.toFixed(2).padStart(14)].join(''));
}
console.log(`\n${under} under 3:1`);
