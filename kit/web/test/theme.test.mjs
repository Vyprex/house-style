// The web kit's theme against the shared table (kit/theme-table.json), the contrast floors on
// backgrounds and accents across the colour cube, and the owner's preset operations.
// Usage: node kit/web/test/theme.test.mjs. Exit status 1 when any check fails.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    paletteOf, parseHex, contrast, floors, accentTint, noticeTint, shippedPresets, apart, nearAccent, initialThemes, chosenPreset, choose,
    editPreset, duplicatePreset, deletePreset, withReplaced, themeStore, shippedOf, changedFromShipped, resetToShipped,
    canBringBack, bringBackDeleted, newPreset, orderPresets, sharedBackground, initialMotion, motionStore,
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
    // Every token the theme derives, so one added to theme.js alone is held by the table too (LESSONS, 11-22).
    const missing = Object.keys(got).filter(k => !(k in row.expect));
    check(!missing.length, `${row.case}: every token in the table${missing.length ? ' — not: ' + missing.join(', ') : ''}`);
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
// 1c. No two shipped accents alike (Nord's stood 0.032 from Slate's, Dracula's 0.015 from Deep
// Purple's; Teal and Lime took their places, 2026-11-28): every two as painted stand 0.07 apart.
for (const [i, p] of shippedPresets.entries()) for (const q of shippedPresets.slice(i + 1)) {
    const d = apart(parseHex(paletteOf(p.background, p.accent)['--accent']), parseHex(paletteOf(q.background, q.accent)['--accent']));
    check(d >= 0.07, `the shipped accents stand apart: ${p.name}'s and ${q.name}'s ${d.toFixed(3)}, under 0.07`);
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
        // A status on its own tint: a badge's words over every surface to the highest, and a notice's
        // sign on the low one (a white theme's green stood at 4.48 on its highest surface, H9).
        for (const k of ['--good', '--warn', '--danger']) for (const t of s === '--surface-low' ? [accentTint, noticeTint] : [accentTint]) {
            const own = parseHex(p[k]), c = contrast(own, parseHex(p[s]).map((v, j) => Math.round(v + (own[j] - v) * t)));
            check(c >= floors.status - 1e-9, `on its own tint at ${t * 100}%: background ${hex}, accent ${accent}: ${k} ${p[k]} over ${s} is ${c.toFixed(2)}:1, under ${floors.status}:1`);
        }
    }
    check(contrast(parseHex(p['--on-accent']), parseHex(p['--accent'])) >= 4.5, `background ${hex}, accent ${accent}: text on the accent under 4.5:1`);
    palettes++;
}
console.log(`floors: ${palettes} palettes`);
const declared = /--accent-soft:\s*color-mix\(in srgb, var\(--accent\) (\d+(?:\.\d+)?)%, transparent\)/.exec(css);
check(declared && Number(declared[1]) === accentTint * 100, `kit.css paints the accent's tint at ${declared?.[1]}%, theme.js measures ${accentTint * 100}%`);
// The statuses' tints painted as measured: each badge's, and each notice's on the low surface.
for (const k of ['warn', 'good', 'danger']) {
    const badge = new RegExp(`\\.hk-badge\\.${k} \\{ background: color-mix\\(in srgb, var\\(--${k}\\) (\\d+)%, transparent\\)`).exec(css);
    check(badge && Number(badge[1]) === accentTint * 100, `kit.css paints the ${k} badge's tint at ${badge?.[1]}%, theme.js measures ${accentTint * 100}%`);
    const notice = new RegExp(`:is\\(\\.hk-state, \\.hk-notice\\)\\.${k} \\{ background: color-mix\\(in srgb, var\\(--${k}\\) (\\d+)%, var\\(--surface-low\\)\\)`).exec(css);
    if (k !== 'good') check(notice && Number(notice[1]) === Math.round(noticeTint * 100), `kit.css paints the ${k} notice's tint at ${notice?.[1]}%, theme.js measures ${noticeTint * 100}%`);
}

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
check(!s.presets.some(changedFromShipped) && !canBringBack(s), 'nothing changed from how it shipped, nothing to bring back, at first');
s = editPreset(s, 'slate', { accent: '#FF0000', name: '  ' });
check(s.presets[1].accent === '#ff0000' && s.presets[1].name === 'Slate', 'an edit keeps a colour as #rrggbb and ignores an empty name');
check(editPreset(s, 'slate', { accent: 'red' }).presets[1].accent === '#ff0000', 'an edit ignores a colour that is no colour');
check(changedFromShipped(s.presets[1]) && !changedFromShipped(editPreset(s, 'slate', { accent: '#8AB4C8' }).presets[1]), 'an edited shipped preset is changed from how it shipped; edited back, it is not');
check(changedFromShipped(editPreset(s, 'forest', { name: 'Woods' }).presets[3]), 'a shipped preset renamed is changed from how it shipped');
s = duplicatePreset(s, 'slate');
check(s.presets[2].name === 'Slate copy' && s.chosen === s.presets[2].id, 'a copy follows its preset, named "copy", and is chosen');
s = duplicatePreset(s, 'slate');
check(s.presets[2].name === 'Slate copy 2', 'a second copy is "copy 2"');
const own = s.presets[2].id;
s = deletePreset(s, 'midnight');
check(!s.presets.some(p => p.id === 'midnight'), 'a shipped preset can be deleted');
s = choose(s, 'gone');
check(s.chosen === own, 'choosing a preset that does not exist changes nothing');
check(canBringBack(s), 'a deleted shipped preset can be brought back');
s = bringBackDeleted(s);
check(s.presets[0].id === 'midnight' && s.presets[1].accent === '#ff0000' && s.presets.length === 10 && s.chosen === own,
    `the deleted shipped presets come back as they shipped, in their places; a changed one, the owner's own and the choice stay (${s.presets.map(p => p.id)})`);
check(bringBackDeleted(s) === s && !canBringBack(s), 'with none deleted, nothing to bring back');
const gone = deletePreset(deletePreset(deletePreset(s, 'teal'), 'rose'), 'amber');
check(bringBackDeleted(gone).presets.map(p => p.id).join() === s.presets.map(p => p.id).join(),
    `three deleted, each comes back after the shipped one before it (${bringBackDeleted(gone).presets.map(p => p.id)})`);
const lead = deletePreset(orderPresets(s, [own]), 'midnight');
check(bringBackDeleted(lead).presets.slice(0, 2).map(p => p.id).join() === `midnight,${own}`, 'the first shipped preset deleted comes back first');
s = resetToShipped(editPreset(s, 'slate', { name: 'Sky' }), 'slate');
check(s.presets[1].accent === '#8ab4c8' && s.presets[1].name === 'Slate' && !changedFromShipped(s.presets[1]), 'a shipped preset recoloured and renamed, reset, is as it shipped, in its place');
check(resetToShipped(s, own) === s && shippedOf(s.presets.find(p => p.id === own)) === undefined, "one of the owner's own has nothing to reset to");
let one = { presets: [s.presets[0]], chosen: s.presets[0].id };
check(deletePreset(one, one.chosen) === one, 'the last preset cannot be deleted');
s = deletePreset(choose(s, 'forest'), 'forest');
check(s.chosen === 'purple', 'deleting the chosen preset chooses the one before it');
check(shippedPresets.every(p => Object.isFrozen(p)), 'the shipped presets cannot be changed in place');
// A new theme (Manhwara's, 12-06): after the others, chosen, on the shared background, named apart,
// its accent of the hue round the one furthest from every accent kept and from the danger red.
let fresh = newPreset(initialThemes());
const made = fresh.presets.at(-1);
check(fresh.presets.length === 9 && fresh.chosen === made.id && made.name === 'New theme' && made.background === sharedBackground && /^own-/.test(made.id),
    `a new theme after the others, chosen, named New theme, on the shared background (${JSON.stringify(made)})`);
const red = paletteOf(sharedBackground, shippedPresets[0].accent)['--danger'];
const nearest = (st, hex) => Math.min(...[red, ...st.presets.filter(p => p.accent !== hex).map(p => p.accent)].map(a => apart(parseHex(a), parseHex(hex))));
check(nearest(fresh, made.accent) >= 0.1, `its accent stands apart from every other and from the red (${made.accent}, ${nearest(fresh, made.accent).toFixed(3)})`);
fresh = newPreset(fresh);
check(fresh.presets.at(-1).name === 'New theme 2' && fresh.presets.at(-1).accent !== made.accent, `a second is New theme 2, in another accent (${fresh.presets.at(-1).accent})`);
// Moved (a card dragged, or Shift and an arrow): the presets in the order said; one unnamed keeps its place after them.
const ids = initialThemes().presets.map(p => p.id);
const moved = orderPresets(initialThemes(), [ids[2], ids[0], ids[1], ...ids.slice(3)]);
check(moved.presets.map(p => p.id).join() === [ids[2], ids[0], ids[1], ...ids.slice(3)].join() && moved.chosen === 'midnight', 'the presets put in the order said, the choice kept');
check(orderPresets(moved, [ids[1], 'gone']).presets.map(p => p.id).join() === [ids[1], ids[2], ids[0], ...ids.slice(3)].join(), 'an id gone is passed over, those unnamed keep their order after');
check(orderPresets(moved, moved.presets.map(p => p.id)) === moved, 'the same order changes nothing');

// 3b. Nord and Dracula taken back (2026-11-28): a browser keeps the owner's whole list, so one still
// as it shipped becomes its successor where it stood; one the owner changed stays theirs.
const nord = { id: 'nord', name: 'Nord', background: '#141414', accent: '#88c0d0' };
const dracula = { id: 'dracula', name: 'Dracula', background: '#141414', accent: '#BD93F9' };
const head = shippedPresets.slice(0, 4).map(p => ({ ...p }));
const kept = { presets: [...head, nord, dracula, { id: 'own-x', name: 'Mine', background: '#101010', accent: '#ff8800' }], chosen: 'dracula' };
let r = withReplaced(kept);
check(r.presets.map(p => p.id).join() === 'midnight,slate,purple,forest,teal,lime,own-x' && r.presets[4].accent === '#81e4d4'
    && r.presets[5].accent === '#b7e170' && r.chosen === 'lime', `a kept Nord and Dracula as shipped: Teal and Lime in their places, the choice following (${r.presets.map(p => p.id)}, ${r.chosen})`);
r = withReplaced({ presets: [...head, { ...nord, name: 'My Nord' }, { ...dracula, accent: '#c0a0ff' }], chosen: 'nord' });
check(r.presets[4].name === 'My Nord' && r.presets[5].id === 'dracula' && r.chosen === 'nord', "a Nord renamed and a Dracula recoloured are the owner's and stay");
r = withReplaced({ presets: [...head, nord, { ...shippedPresets[4] }], chosen: 'nord' });
check(r.presets.filter(p => p.id === 'teal').length === 1 && !r.presets.some(p => p.id === 'nord') && r.chosen === 'teal', 'a kept Nord beside a Teal already there goes, one Teal left');
const untouched = initialThemes();
check(withReplaced(untouched) === untouched, 'a list without them is left as it is');
const store = new Map([['t.theme', JSON.stringify(kept)]]);
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
r = themeStore('t').load();
check(r.chosen === 'lime' && !r.presets.some(p => p.id === 'nord' || p.id === 'dracula'), 'a kept list read from the browser has Nord and Dracula replaced');

// 4. The animations before any choice, which a Speed reset arrow puts back (H9, Manhwara): Off where
// the system asks for reduced motion, else Normal, as the store starts; a choice kept over it.
const asking = reduce => { globalThis.matchMedia = q => ({ matches: reduce && q === '(prefers-reduced-motion: reduce)' }); };
const startsAs = reduce => { asking(reduce); store.delete('t.motion'); return [initialMotion(), motionStore('t').load()].map(m => m.level + ':' + m.off.join()).join(' '); };
const [startReduced, startPlain] = [startsAs(true), startsAs(false)];
motionStore('t').save({ level: 'fast', off: [] });
asking(true);
const keptOver = motionStore('t').load().level;
check(startReduced === 'off: off:' && startPlain === 'normal: normal:' && keptOver === 'fast',
    `animations: before any choice Off under reduced motion, else Normal, the store starting the same; a choice kept over it (${startReduced}, ${startPlain}, ${keptOver})`);
delete globalThis.matchMedia;
delete globalThis.localStorage;

console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
