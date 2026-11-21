// The catalogue (web/options.js) against kit.css and the kit's scripts, read as text, no browser:
// every class kit.css styles is named by an option (in its `how`), a part (`classes`) or as set by
// the kit's own scripts (`internal`) — a class none names is an option, a piece or a mark no project
// can learn of, and fails; every class the catalogue names is styled in kit.css (a name left behind
// fails); each internal class is written by the script it names and claimed by no part.
// Usage: node kit/web/test/catalogue.test.mjs. Exit status 1 when any check fails.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parts, groups, tiers, tierOf, valuesOf, internal } from '../options.js';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
const ok = (good, what) => { console.log((good ? 'ok    ' : 'FAIL  ') + what); if (!good) failures++; };

// The classes kit.css styles: every .name in a selector or a property, comments, strings and url()
// left out (a data URL's ".org" is no class), and a number's ".5" too (a class starts with a letter).
const css = readFileSync(join(web, 'kit.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '').replace(/"[^"]*"|'[^']*'/g, '');
const styled = new Set([...css.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map(m => m[1]));
ok(styled.size > 90, `kit.css read: ${styled.size} classes (more than 90)`);

// What the catalogue names, and where.
const named = new Map();   // class → where the catalogue names it
const name = (c, where) => { if (!named.has(c)) named.set(c, where); };
const dotted = [];         // [class, where]: the .names in an option's how, each to be styled
for (const p of parts) {
    for (const c of p.classes ?? []) name(c, `${p.id}'s classes`);
    for (const o of p.options ?? []) for (const v of valuesOf(o)) {
        const how = v.how ?? (v.id === 'on' ? o.how : undefined);
        if (!how) continue;
        const where = `${p.id}: ${o.id}${o.values ? '=' + v.id : ''}`;
        // A .name is a class; a bare hk-name is an element or a class, claimed either way; a
        // custom property (--hk-…) is neither.
        for (const m of how.matchAll(/(?<!\d)\.([a-zA-Z][\w-]*)/g)) { name(m[1], where); dotted.push([m[1], where]); }
        for (const m of how.matchAll(/(?<![\w.-])(hk-[\w-]+)/g)) name(m[1], where);
    }
}
for (const c of Object.keys(internal)) name(c, `internal (${internal[c]})`);

// 1. Every styled class is named.
const unnamed = [...styled].filter(c => !named.has(c)).sort();
ok(unnamed.length === 0, `every class in kit.css is an option's, a part's or internal${unnamed.length ? ' — not named: ' + unnamed.join(', ') : ''}`);

// 2. Every class the catalogue names as a class is styled.
const listed = [...parts.flatMap(p => (p.classes ?? []).map(c => [c, `${p.id}'s classes`])),
    ...Object.entries(internal).map(([c, s]) => [c, `internal (${s})`]), ...dotted];
const stale = listed.filter(([c]) => !styled.has(c)).map(([c, w]) => `${c} (${w})`);
ok(stale.length === 0, `every class the catalogue names is in kit.css${stale.length ? ' — not there: ' + stale.join(', ') : ''}`);

// 3. Each internal class is written by its script, inside a string (a class list, a className), and
//    is no part's: a project writes a part's classes, never an internal one.
const scripts = {};
for (const [c, file] of Object.entries(internal)) {
    scripts[file] ??= readFileSync(join(web, file), 'utf8');
    const inString = new RegExp(`['"\`][^'"\`\\n]*(?<![\\w-])${c}(?![\\w-])[^'"\`\\n]*['"\`]`);
    ok(inString.test(scripts[file]), `internal ${c}: written by ${file}`);
}
const both = parts.flatMap(p => (p.classes ?? []).filter(c => c in internal).map(c => `${c} (${p.id})`));
ok(both.length === 0, `no internal class is also a part's${both.length ? ' — both: ' + both.join(', ') : ''}`);

// 4. A part's classes once each.
for (const p of parts) {
    const c = p.classes ?? [];
    if (c.length) ok(new Set(c).size === c.length, `${p.id}: its classes once each`);
}

// 5. Every option says what it does in one plain line, a sentence (the configurator shows it under
//    the option's control).
const silent = parts.flatMap(p => (p.options ?? []).filter(o => !/^[A-Z].*\.$/.test(o.says ?? '') || /\n/.test(o.says)).map(o => `${p.id}: ${o.id}`));
ok(silent.length === 0, `says: every option says what it does, one sentence${silent.length ? ' — not: ' + silent.join(', ') : ''}`);

// 6. What an app needs and once found only in the configurator's recipe is in the part's use, where
//    an app learns the kit (the search review, point 10: the rebuild dug for each of these).
const inUse = [
    ['list', "Clear filters' reason", 'No filter is on'],
    ['menu', "a count's digits", '--hk-count-digits'],
    ['menu', "a field's grey lines", 'p.hk-menu-head in that .hk-menu-list'],
    ['menu', 'the reason for a count of 0', 'aria-disabled="true" with its reason in data-tip'],
];
for (const [id, what, words] of inUse) {
    const use = (parts.find(p => p.id === id)?.use ?? []).join(' ');
    ok(use.includes(words), `use: ${id} says ${what} (${words})`);
}

// 7. What is not built says when it comes: 'agreed', built when a project's screen needs it, or
//    'waiting' for a project that wants it — never a round (the rounds were given up, 2026-11-12),
//    and only what waits names a project.
const things = parts.flatMap(p => [[p.id, p], ...(p.options ?? []).flatMap(o => [[`${p.id}: ${o.id}`, o], ...(o.values ?? []).map(v => [`${p.id}: ${o.id}=${v.id}`, v])])]);
const unsaid = things.filter(([, t]) => t.state && !(t.state === 'built' || (t.state === 'agreed' && !t.round && !t.wants) || (t.state === 'waiting' && !t.round))).map(([w]) => w);
ok(unsaid.length === 0, `state: what is not built is agreed or waiting for a project, with no round${unsaid.length ? ' — not: ' + unsaid.join(', ') : ''}`);
const waitingNow = things.filter(([, t]) => t.state === 'waiting').map(([w]) => w);
ok(waitingNow.length === 6, `state: the six left until a project wants them wait (${waitingNow.join(', ')})`);

// A part's INTERFACE.md line points to where that part is written: after its heading, never another
// part's name (the search field once pointed to the list's).
const names = new Map(parts.map(p => [p.name.toLowerCase(), p.id]));
const astray = parts.filter(p => { const rest = p.line?.split(', ').slice(1).join(', ').toLowerCase(); return rest && names.has(rest) && names.get(rest) !== p.id; });
ok(astray.length === 0, `lines: no part's INTERFACE.md line names another part (${astray.map(p => `${p.id} → ${p.line}`).join('; ') || 'none'})`);

// 8. A pattern places parts and owns no look (INTERFACE.md, the screen patterns): every rule of
//    kit.css whose selector names a pattern's class (its classes, or one in its options' how) sets
//    layout alone — where its parts stand, how big, how far apart. A colour, a font, a border or
//    a radius there is a part's, reached by the part's option.
const rules = [];   // [selector, [property, ...]] for every rule, inside @-blocks too
{
    let prelude = '', open = [];   // open: for each { still open, whether it is a rule's
    for (const ch of css) {
        if (ch === '{') {
            const head = prelude.trim(); prelude = '';
            const isRule = !head.startsWith('@');
            open.push(isRule ? head : null);
        } else if (ch === '}') {
            const head = open.pop();
            if (head) rules.push([head, prelude.split(';').map(d => d.split(':')[0].trim().toLowerCase()).filter(Boolean)]);
            prelude = '';
        } else prelude += ch;
    }
}
ok(rules.length > 300 && rules.some(([s, p]) => s === '.hk-shell' && p.includes('display')), `patterns: kit.css read as ${rules.length} rules (more than 300, .hk-shell's among them)`);
const layout = /^(display|grid(-[a-z-]+)?|flex(-[a-z-]+)?|(row-|column-)?gap|(min-|max-)?(width|height|inline-size|block-size)|margin(-[a-z-]+)?|padding(-[a-z-]+)?|position|inset(-[a-z-]+)?|top|right|bottom|left|order|(align|justify|place)-(items|self|content)|overflow(-[a-z]+)?|box-sizing|isolation)$/;
const patterns = parts.filter(p => tierOf(p) === 'pattern');
const dressed = [];
for (const p of patterns) {
    const own = new Set([...(p.classes ?? []), ...dotted.filter(([, w]) => w.startsWith(`${p.id}: `)).map(([c]) => c)]);
    for (const [selector, props] of rules) {
        const names = [...own].filter(c => new RegExp(`\\.${c}(?![\\w-])`).test(selector));
        if (!names.length) continue;
        const look = props.filter(d => !layout.test(d));
        if (look.length) dressed.push(`${p.id}: ${selector} sets ${look.join(', ')}`);
    }
}
const patternIds = patterns.map(p => p.id).join(', ');
ok(patternIds === 'shell, settings, steps, editor, figures', `patterns: the five INTERFACE.md names are the patterns, no part among them (${patternIds})`);
ok(dressed.length === 0, `patterns: CSS under a pattern's classes sets layout alone${dressed.length ? ' — not: ' + dressed.join('; ') : ''}`);

// 9. The catalogue's tiers (H5, item 20): every group in one of them, a tier's groups together and
//    the tiers in their order, so the configurator's side reads the look, the parts, the patterns;
//    every part in a group.
const unTiered = groups.filter(g => !tiers.some(t => t.id === g.tier)).map(g => g.id);
ok(unTiered.length === 0, `tiers: every group stands in a tier${unTiered.length ? ' — not: ' + unTiered.join(', ') : ''}`);
const tierRun = groups.map(g => tiers.findIndex(t => t.id === g.tier));
ok(tierRun.every((t, i) => i === 0 || t >= tierRun[i - 1]) && new Set(tierRun).size === tiers.length,
    `tiers: each tier's groups together, the tiers in their order, none empty (${groups.map(g => `${g.id} ${g.tier}`).join(', ')})`);
const unGrouped = parts.filter(p => !groups.some(g => g.id === p.group)).map(p => p.id);
ok(unGrouped.length === 0, `tiers: every part stands in a group${unGrouped.length ? ' — not: ' + unGrouped.join(', ') : ''}`);

// 10. A larger part places a smaller one and picks its options, never restyles it (INTERFACE.md, The
//     house kit 2): a rule whose subject is a part (by its root below) under another part's name
//     sets only where that part stands — never its size, type, colours, edge or corners, and
//     nothing of its pieces. A custom property it reads is its option, handed down. The rules
//     still to become options (reviews/h5-2026-11-18/restyles.md) are listed, and the list is
//     exactly what is found: a new restyle fails, and so does one made an option and still listed.
const roots = {   // the names that make a thing that part, in markup
    'tick-boxes': ['.hk-check'], switch: ['.hk-switch'], pills: ['.hk-segmented'], cycle: ['.hk-cycle'], chips: ['hk-chips', '.hk-chip'],
    menu: ['.hk-menu', 'hk-filter'], button: ['.hk-button'], 'icon-button': ['.hk-icon-button'], link: ['.hk-link', '.hk-see-all'],
    slider: ['hk-slider'], answers: ['.hk-answers'], field: ['hk-field', 'hk-number', '.hk-input'], search: ['.hk-search'], colour: ['hk-color'],
    progress: ['.hk-progress', 'hk-ring'], 'place-picker': ['hk-place'], stepper: ['hk-stepper'], panel: ['hk-popover'], dialog: ['.hk-dialog'],
    scrollbar: ['hk-scrollbar'], list: ['.hk-list'], empty: ['.hk-empty'], setting: ['.hk-setting-row'], notice: ['.hk-notice'], badge: ['.hk-badge'],
    backdrop: ['.hk-backdrop'], facts: ['.hk-facts'], 'key-editor': ['hk-keys'], topbar: ['.hk-topbar'], rail: ['.hk-rail'],
};
const stillToGo = [
    'hk-selection-bar → button: hk-selection-bar .hk-button',
    '.hk-state → button: .hk-state > .hk-button',
    '.hk-notice → button: .hk-notice > .hk-button',
    'hk-selection-bar → button: hk-selection-bar .hk-button .hk-icon',
    '.hk-state → button: .hk-state > .hk-button .hk-icon',
    '.hk-notice → button: .hk-notice > .hk-button .hk-icon',
    'hk-selection-bar → icon-button: hk-selection-bar .hk-icon-button',
    'hk-selection-bar → icon-button: hk-selection-bar .hk-icon-button .hk-icon',
    '.hk-chip → tick-boxes: .hk-chip:not([aria-pressed=], :disabled, [aria-disabled=]):hover > .hk-check',
    '.hk-chip → tick-boxes: .hk-chip[aria-pressed=] > .hk-check',
    '.hk-chip → tick-boxes: .hk-chip[aria-pressed=] > .hk-check > .hk-tick',
    '.hk-own → button: .hk-own > :is(.hk-button, .hk-search)',
    '.hk-own → search: .hk-own > .hk-search > input',
    'hk-selection-bar → field: hk-selection-bar hk-number .hk-input',
    '.hk-menu → slider: .hk-menu[facets] [data-own] + hk-slider',
    '.hk-menu → slider: .hk-menu[facets=] [data-own] + hk-slider',
    '.hk-menu → slider: .hk-menu[facets] [data-own] + hk-slider > :is(hk-reset, .hk-slider-room)',
    'hk-filter → chips: hk-filter > .hk-chip',
    'hk-filter → chips: hk-filter > .hk-chip > .hk-filter-text',
    'hk-filter → chips: hk-filter > .hk-chip > .hk-icon',
    'hk-filter → chips: hk-filter[set] > .hk-chip',
    'hk-filter → chips: hk-filter[set] > .hk-chip:not(:disabled):hover',
    'hk-filter → chips: hk-filter[set] > .hk-chip > .hk-icon',
    'hk-filter → chips: hk-filter[panel] > .hk-chip',
    'hk-filter → chips: hk-filter[panel] > .hk-chip > .hk-icon',
    'hk-filter → badge: hk-filter[panel] .hk-badge',
    '.hk-list-tools → chips: :is(.hk-list-tools, .hk-filter-panel) > hk-chips.hk-filter-width > :is(.hk-chip, button)',
    '.hk-list-tools → button: .hk-list-tools > .hk-button.quiet',
    '.hk-list-tools → search: .hk-list-tools:has(> :is(hk-filter, hk-chips)) > .hk-search > input',
    '.hk-state → button: :is(.hk-state, .hk-notice).warn > .hk-button',
    '.hk-state → button: :is(.hk-state, .hk-notice).warn > .hk-button:not(:disabled, [aria-disabled=]):hover',
    '.hk-notice → button: .hk-notice > .hk-button:not(:disabled, [aria-disabled=]):hover',
    '.hk-list-head → search: .hk-list-head .hk-search',
    '.hk-list-head → search: .hk-list-head .hk-search > input',
    '.hk-group-head → tick-boxes: .hk-group-head > .hk-check',
    '.hk-group → empty: .hk-group .hk-empty',
    '.hk-cover → tick-boxes: .hk-cover > .hk-check',
    '.hk-cover → tick-boxes: .hk-cover > .hk-check:is([aria-checked=], [aria-checked=])',
    '.hk-cover → badge: .hk-cover .hk-badge',
    '.hk-button → badge: :is(.hk-button, .hk-chip, .hk-secondary) .hk-badge',
    '.hk-list-foot → link: .hk-list-foot > .hk-see-all',
    '.hk-list-foot → setting: .hk-list-foot > .hk-setting-row',
    '.hk-list-foot → setting: .hk-list-foot > a + .hk-setting-row',
    '.hk-in-layer → empty: .hk-in-layer .hk-empty',
    '.hk-in-layer → empty: .hk-in-layer .hk-empty > p',
    'hk-selection-bar → button: hk-selection-bar .hk-button[data-menu] > .hk-icon:has(> path[d=])',
    'hk-selection-bar → button: hk-selection-bar .hk-button:not(.primary)',
    'hk-selection-bar → button: hk-selection-bar .hk-button:not(.primary, :disabled, [aria-disabled=]):hover',
    '.hk-topbar-end → icon-button: .hk-topbar-end .hk-icon-button:is([aria-current=], [aria-expanded=])',
    '.hk-row-end-swap → icon-button: .hk-row-end-swap > .hk-icon-button',
    '.hk-row-end-swap → icon-button: .hk-row-end-swap > .hk-icon-button .hk-icon',
    '.hk-row-end-swap → icon-button: .hk-row-end-swap > .hk-icon-button:not(:disabled, [aria-disabled=]):hover',
];
const rootOf = new Map(Object.entries(roots).flatMap(([id, ns]) => ns.map(n => [n, id])));
const bare = n => n.replace(/^\./, '');
const ownName = (id, n) => (parts.find(p => p.id === id)?.classes ?? []).includes(bare(n))
    || roots[id].some(r => bare(n) === bare(r) || bare(n) === bare(r) + 's' || bare(n).startsWith(bare(r) + '-'));
const cut = (s, at) => { const out = []; let depth = 0, cur = ''; for (const ch of s) { if ('(['.includes(ch)) depth++; if (')]'.includes(ch)) depth--; if (!depth && at.test(ch)) { out.push(cur); cur = ''; } else cur += ch; } return [...out, cur].map(x => x.trim()).filter(Boolean); };
// :is(a, b c) holding a combinator: one selector for each of its arguments
const spread = s => { const m = /:is\(((?:[^()]|\([^()]*\))*)\)/.exec(s);
    if (!m || !cut(m[1], /,/).some(a => /[\s>+~]/.test(a))) return [s];
    return cut(m[1], /,/).flatMap(a => spread(s.slice(0, m.index) + a + s.slice(m.index + m[0].length))); };
const namesIn = c => [...c.replace(/:(not|has)\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '').matchAll(/(?<![\w-])(\.?hk-[\w-]+)/g)].map(m => m[1]);
const placing = /^(--.*|margin(-[a-z-]+)?|position|inset(-[a-z-]+)?|top|right|bottom|left|translate|order|flex(-grow|-shrink|-basis)?|grid-(area|row|column)(-start|-end)?|(align|justify|place)-self|(min-|max-)?width|z-index|display|opacity|visibility|transition|user-select)$/;
const restyles = [];
for (const [selector, props] of rules) for (const s of cut(selector, /,/).flatMap(spread)) {
    const tokens = cut(s.replace(/\s*([>+~])\s*/g, ' $1 '), /\s/);   // compounds and the combinators between them
    let i = tokens.length - 1, part;
    for (; i >= 0; i--) if (!/^[>+~]$/.test(tokens[i]) && (part = namesIn(tokens[i]).map(n => rootOf.get(n)).find(Boolean))) break;
    if (!part) continue;
    const others = tokens.slice(0, i).flatMap(namesIn).filter(n => !ownName(part, n));
    if (!others.length || /^[+~]$/.test(tokens[i + 1] ?? '')) continue;   // a sibling after it is the larger part's own
    const piece = i < tokens.length - 1 || /::/.test(tokens[i]);
    const look = piece ? props : props.filter(d => !placing.test(d));
    if (look.length) restyles.push(`${others[0]} → ${part}: ${s}`);
}
const newRestyles = restyles.filter(r => !stillToGo.includes(r)), gone = stillToGo.filter(r => !restyles.includes(r));
ok(restyles.length > 0 || stillToGo.length === 0, `restyles: the rules read (${restyles.length} restyle a smaller part, ${stillToGo.length} listed still to go)`);
ok(newRestyles.length === 0, `restyles: a larger part never restyles a smaller one${newRestyles.length ? ' — not: ' + newRestyles.join('; ') : ''}`);
ok(gone.length === 0, `restyles: what is listed still to go is still there${gone.length ? ' — made an option, take off the list: ' + gone.join('; ') : ''}`);

console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
