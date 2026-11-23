// The web kit's theme against the shared table (kit/theme-table.json), the contrast floors on
// backgrounds and accents across the colour cube, and the owner's preset operations.
// Usage: node kit/web/test/theme.test.mjs. Exit status 1 when any check fails.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    paletteOf, parseHex, contrast, floors, accentTint, shippedPresets, apart, nearAccent, initialThemes, chosenPreset, choose,
    editPreset, duplicatePreset, deletePreset, canRestore, restoreShipped,
} from '../theme.js';

const here = dirname(fileURLToPath(import.meta.url));
const table = JSON.parse(readFileSync(join(here, '..', '..', 'theme-table.json'), 'utf8'));
let failures = 0;
const check = (ok, what) => { if (!ok) { failures++; console.log('FAIL  ' + what); } };

// 1. The shared table: the presets shipped, in order, and the tokens.
check(JSON.stringify(shippedPresets) === JSON.stringify(table.presets), 'the shipped presets are the table\'s, in its order');
for (const row of table.rows) {
    const got = paletteOf(row.background, row.accent);
    for (const [k, v] of Object.entries(row.expect)) check(got[k] === v, `${row.case}: ${k} is ${got[k]}, the table says ${v}`);
}
console.log(`table: ${table.rows.length} cases`);

// 1b. A status apart from the accent (the owner's, 2026-11-22 and 11-23): every shipped accent as
// painted stands at least nearAccent (OKLab) from its good, warn and danger; Amber's warn takes the
// yellow and Forest's good the lime; an accent at the amber itself takes the yellow, one between the
// amber and the yellow keeps the amber, and the red never changes.
for (const p of shippedPresets) {
    const t = paletteOf(p.background, p.accent), a = parseHex(t['--accent']);
    for (const k of ['--good', '--warn', '--danger']) {
        const d = apart(a, parseHex(t[k]));
        check(d >= nearAccent, `${p.name}: its accent ${t['--accent']} and ${k} ${t[k]} stand ${d.toFixed(3)} apart, under ${nearAccent}`);
    }
}
const statusOf = (accent, k) => paletteOf('#141414', accent)[k];
const plain = paletteOf('#141414', '#6e9be8');
check(statusOf('#e6b566', '--warn') === '#f2e05a' && statusOf('#7fc08a', '--good') === '#b4e05a',
    `Amber's warn the yellow, Forest's good the lime (${statusOf('#e6b566', '--warn')}, ${statusOf('#7fc08a', '--good')})`);
check(statusOf('#dba24a', '--warn') === '#f2e05a' && statusOf('#e8c252', '--warn') === plain['--warn'],
    `an accent at the amber takes the yellow, one between the amber and the yellow keeps the amber (${statusOf('#dba24a', '--warn')}, ${statusOf('#e8c252', '--warn')})`);
check(statusOf('#e7928c', '--danger') === plain['--danger'] && statusOf('#e890a8', '--danger') === plain['--danger'],
    `the red has no other colour (${statusOf('#e7928c', '--danger')})`);

// 2. The floors, on every background and accent of a grid over the colour cube.
const css = readFileSync(join(here, '..', 'kit.css'), 'utf8');
// A set chip's × under the pointer: its circle, the accent at this over the chip's tint.
const clear = Number(/\.hk-filter-clear:hover \{ background: color-mix\(in srgb, var\(--accent\) (\d+)%, transparent\)/.exec(css)?.[1] ?? NaN) / 100;
check(clear > 0, "kit.css gives the set chip's × a circle in the accent under the pointer");
const levels = [0, 51, 102, 128, 153, 204, 255];
let palettes = 0;
for (const r of levels) for (const g of levels) for (const b of levels) for (const accent of ['#000000', '#6e9be8', '#808080', '#ffff00', '#ffffff']) {
    const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    const p = paletteOf(hex, accent);
    const need = { '--text': floors.text, '--text-muted': floors.muted, '--accent': floors.accent, '--text-faint': floors.faint,
        '--outline': floors.outline, '--good': floors.status, '--warn': floors.status, '--danger': floors.status, '--score': floors.status };
    // On every surface text stands on, not the background alone (a light theme's accent fell to
    // 4.29 on its highest surface, 2026-11-08).
    // And on the hover shade over the highest surface, a menu's (kit.css --hover: ink at 7%), where
    // a red item or a picked facet stands under the pointer (3.63 for Midnight Blue's, 2026-11-08).
    const ink = p['--ink'] === '255 255 255' ? 255 : 0, high = parseHex(p['--surface-high']);
    const grounds = Object.fromEntries(['--bg', '--surface-low', '--surface', '--surface-high', '--surface-variant'].map(s => [s, parseHex(p[s])]));
    grounds['the hover over --surface-high'] = high.map(v => Math.round(ink * 0.07 + v * 0.93));
    for (const [surface, ground] of Object.entries(grounds)) for (const [k, ratio] of Object.entries(need)) {
        const c = contrast(parseHex(p[k]), ground);
        check(c >= ratio - 1e-9, `background ${hex}, accent ${accent}: ${k} ${p[k]} on ${surface} is ${c.toFixed(2)}:1, under ${ratio}:1`);
    }
    // And on the accent's tint (kit.css --accent-soft): its own words over every surface to the
    // highest, a set chip in a panel (16% read 4.24 in Midnight Blue's, 2026-11-08); the grey words
    // over the lower three, a checked row's.
    const a = parseHex(p['--accent']);
    for (const [i, s] of ['--bg', '--surface-low', '--surface', '--surface-high'].entries()) {
        const tint = parseHex(p[s]).map((v, j) => Math.round(v + (a[j] - v) * accentTint));
        for (const [k, ratio] of i < 3 ? [['--accent', floors.accent], ['--text', floors.text], ['--text-muted', floors.muted], ['--text-faint', floors.faint]] : [['--accent', floors.accent]]) {
            const c = contrast(parseHex(p[k]), tint);
            check(c >= ratio - 1e-9, `on the accent's tint: background ${hex}, accent ${accent}: ${k} ${p[k]} over ${s} is ${c.toFixed(2)}:1, under ${ratio}:1`);
        }
        // The × is a sign, an outline's floor (24% fell to 2.94 on #333333's highest surface, 2026-11-08).
        const x = contrast(a, tint.map((v, j) => Math.round(v + (a[j] - v) * clear)));
        check(x >= floors.outline - 1e-9, `the × under the pointer: background ${hex}, accent ${accent}: over ${s} is ${x.toFixed(2)}:1, under ${floors.outline}:1`);
    }
    check(contrast(parseHex(p['--on-accent']), parseHex(p['--accent'])) >= 4.5, `background ${hex}, accent ${accent}: text on the accent under 4.5:1`);
    palettes++;
}
console.log(`floors: ${palettes} palettes`);
const declared = /--accent-soft:\s*color-mix\(in srgb, var\(--accent\) (\d+(?:\.\d+)?)%, transparent\)/.exec(css);
check(declared && Number(declared[1]) === accentTint * 100, `kit.css paints the accent's tint at ${declared?.[1]}%, theme.js measures ${accentTint * 100}%`);

// A faint row's words (kit.css): 4.5:1 on every ground a row stands on, picked or not, in what was
// measured when it was agreed: the shipped themes and a pale one. A mid-tone background of an owner's
// own reads lower (3.68 at worst over the cube above; kit/measure/faint-row-contrast.mjs).
const faintRow = Number(/\.hk-ink \{ color: color-mix\(in srgb, var\(--text\) (\d+)%, transparent\)/.exec(css)?.[1] ?? NaN) / 100;
check(faintRow > 0, 'kit.css gives a faint row its share of the ink');
for (const { id, background, accent } of [...shippedPresets, { id: 'pale', background: '#f4f4f4', accent: '#3b6fd0' }]) {
    const p = paletteOf(background, accent), ink = parseHex(p['--text']), a = parseHex(p['--accent']);
    const mix = (from, to, t) => from.map((v, i) => Math.round(v + (to[i] - v) * t));
    const plain = ['--bg', '--surface-low', '--surface'].map(k => parseHex(p[k]));
    for (const ground of [...plain, ...plain.map(g => mix(g, a, accentTint))]) {
        const c = contrast(mix(ground, ink, faintRow), ground);
        check(c >= 4.5, `a faint row's words: ${id} on ${ground} is ${c.toFixed(2)}:1, under 4.5:1`);
    }
}

// 3. The owner's presets.
let s = initialThemes();
check(s.presets.length === 8 && chosenPreset(s).name === 'Midnight Blue', 'the eight shipped presets, Midnight Blue chosen first');
check(!canRestore(s), 'nothing to restore at first');
s = editPreset(s, 'slate', { accent: '#FF0000', name: '  ' });
check(s.presets[1].accent === '#ff0000' && s.presets[1].name === 'Slate', 'an edit keeps a colour as #rrggbb and ignores an empty name');
check(editPreset(s, 'slate', { accent: 'red' }).presets[1].accent === '#ff0000', 'an edit ignores a colour that is no colour');
check(canRestore(s), 'an edited shipped preset can be restored');
s = duplicatePreset(s, 'slate');
check(s.presets[2].name === 'Slate copy' && s.chosen === s.presets[2].id, 'a copy follows its preset, named "copy", and is chosen');
s = duplicatePreset(s, 'slate');
check(s.presets[2].name === 'Slate copy 2', 'a second copy is "copy 2"');
const own = s.presets[2].id;
s = deletePreset(s, 'midnight');
check(!s.presets.some(p => p.id === 'midnight'), 'a shipped preset can be deleted');
s = choose(s, 'gone');
check(s.chosen === own, 'choosing a preset that does not exist changes nothing');
s = restoreShipped(s);
check(s.presets.length === 10 && s.presets[0].id === 'midnight' && s.presets[1].accent === '#8ab4c8', 'Restore brings back the deleted and changed shipped presets in their places');
check(s.presets.slice(8).every(p => p.id.startsWith('own-')) && s.chosen === own, "Restore keeps the owner's own presets and the choice");
let one = { presets: [s.presets[0]], chosen: s.presets[0].id };
check(deletePreset(one, one.chosen) === one, 'the last preset cannot be deleted');
s = deletePreset(choose(s, 'purple'), 'purple');
check(s.chosen === 'slate', 'deleting the chosen preset chooses the one before it');
check(shippedPresets.every(p => Object.isFrozen(p)), 'the shipped presets cannot be changed in place');

console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
