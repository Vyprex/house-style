// The catalogue (web/options.js) against kit.css and the kit's scripts, read as text, no browser:
// every class kit.css styles is named by an option (in its `how`), a part (`classes`) or as set by
// the kit's own scripts (`internal`) — a class none names is an option, a piece or a mark no project
// can learn of, and fails; every class the catalogue names is styled in kit.css (a name left behind
// fails); each internal class is written by the script it names and claimed by no part. Last, the
// configurator's recipes draw each part's markup in Node (no browser either): every value of an
// option must draw other markup than its others (11).
// Usage: node kit/web/test/catalogue.test.mjs. Exit status 1 when any check fails.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parts, groups, tiers, tierOf, valuesOf, internal } from '../options.js';
import { rulesOf, rootOf, ownName, namesIn, tokensOf, selectorsOf, lookOf } from './parts-css.mjs';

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

// A part is found by its id (partOf) and named by its name: each its own. Upright tabs, built, once
// stood beside the agreed placeholder it replaced, both 'tabs', the catalogue listing the two.
const twice = key => [...Map.groupBy(parts, key)].filter(([, ps]) => ps.length > 1).map(([k]) => k);
const idsTwice = twice(p => p.id), namesTwice = twice(p => p.name.toLowerCase());
ok(idsTwice.length + namesTwice.length === 0, `ids: every part's id and name its own${idsTwice.length + namesTwice.length ? ' — twice: ' + [...idsTwice, ...namesTwice].join(', ') : ''}`);

// A part's INTERFACE.md line points to where that part is written: after its heading, never another
// part's name (the search field once pointed to the list's), with or without its a, an or the: the
// parts' names lost theirs in the rework (A list of things, now List), the lines kept them.
const names = new Map(parts.map(p => [p.name.toLowerCase(), p.id]));
const astray = parts.filter(p => { const rest = p.line?.split(', ').slice(1).join(', ').toLowerCase().replace(/^(a|an|the) /, ''); return rest && names.has(rest) && names.get(rest) !== p.id; });
ok(astray.length === 0, `lines: no part's INTERFACE.md line names another part (${astray.map(p => `${p.id} → ${p.line}`).join('; ') || 'none'})`);

// 8. A pattern places parts and owns no look (INTERFACE.md, the screen patterns): every rule of
//    kit.css whose selector names a pattern's class (its classes, or one in its options' how) sets
//    layout alone — where its parts stand, how big, how far apart, and a part's inset by the part's
//    own --hk-…-inset (the owner's word, 11-23). A colour, a font, a border or a radius there is a
//    part's, reached by the part's option.
const rules = rulesOf(css);   // [selector, [property, ...], [[property, value], ...]] for every rule
ok(rules.length > 300 && rules.some(([s, p]) => s === '.hk-shell' && p.includes('display')), `patterns: kit.css read as ${rules.length} rules (more than 300, .hk-shell's among them)`);
const layout = /^(display|grid(-[a-z-]+)?|flex(-[a-z-]+)?|(row-|column-)?gap|(min-|max-)?(width|height|inline-size|block-size)|margin(-[a-z-]+)?|padding(-[a-z-]+)?|position|inset(-[a-z-]+)?|top|right|bottom|left|order|(align|justify|place)-(items|self|content)|overflow(-[a-z]+)?|box-sizing|isolation|--hk-[a-z-]+-inset)$/;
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
//     The names, the subjects and what places a part are parts-css.mjs's; a rule reaching a part
//     its subject does not name (a bare a, a :not()) is the restyles suite's, in Chrome.
const stillToGo = [
    'hk-selection-bar → button: hk-selection-bar .hk-button[data-menu] > .hk-icon:has(> path[d=])',
];
const restyles = [];
for (const [selector, , decls] of rules) for (const s of selectorsOf(selector)) {
    const tokens = tokensOf(s);
    let i = tokens.length - 1, part;
    for (; i >= 0; i--) if (!/^[>+~]$/.test(tokens[i]) && (part = namesIn(tokens[i]).map(n => rootOf.get(n)).find(Boolean))) break;
    if (!part) continue;
    const others = tokens.slice(0, i).flatMap(namesIn).filter(n => !ownName(part, n));
    if (!others.length || /^[+~]$/.test(tokens[i + 1] ?? '')) continue;   // a sibling after it is the larger part's own
    const piece = i < tokens.length - 1 || /::/.test(tokens[i]);
    if (lookOf(decls, piece).length) restyles.push(`${others[0]} → ${part}: ${s}`);
}
const newRestyles = restyles.filter(r => !stillToGo.includes(r)), gone = stillToGo.filter(r => !restyles.includes(r));
ok(restyles.length > 0 || stillToGo.length === 0, `restyles: the rules read (${restyles.length} restyle a smaller part, ${stillToGo.length} listed still to go)`);
ok(newRestyles.length === 0, `restyles: a larger part never restyles a smaller one${newRestyles.length ? ' — not: ' + newRestyles.join('; ') : ''}`);
ok(gone.length === 0, `restyles: what is listed still to go is still there${gone.length ? ' — made an option, take off the list: ' + gone.join('; ') : ''}`);

// 11. Every value of an option draws other markup than its others, in every combination its needs
//     allow (the owner's word, 11-28: a Sort menu switch beside Filter choices did nothing once a
//     filter was picked, and was not greyed). Each built part's recipe draws the stage's markup in
//     Node, the page's globals stubbed (its setup, which needs them, never runs); 400 combinations a
//     part as pickedOf settles them, from a fixed seed, each option switched through its values.
//     The options On the stage only are the sample's content: another option is switched with them
//     at their defaults (with no items in a layer, what a row holds draws nothing). The options that
//     act in the stage's script, not its markup, are named, and the names are exactly what is found.
const inScript = ['list: marked', 'list: loading'];
{
    const noop = () => {};
    const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any, construct: () => any });
    Object.assign(globalThis, { HTMLElement: class {}, customElements: { define: noop, get: noop, whenDefined: () => Promise.resolve() },
        document: any, window: any, history: any, location: any, localStorage: any, addEventListener: noop, requestAnimationFrame: noop,
        matchMedia: () => ({ matches: false, addEventListener: noop }), ResizeObserver: class { observe() {} }, MutationObserver: class { observe() {} } });
    const { pickedOf, isBuilt, whyNot } = await import('../options.js');
    let seed = 1;
    const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const same = new Map();   // 'part: option' → [values drawing alike, a combination where they do]
    for (const p of parts.filter(p => p.state === 'built' && p.options?.length)) {
        const recipe = (await import(`../../configurator/recipes/${p.id}.js`)).default;
        const values = new Map(p.options.map(o => [o.id, valuesOf(o).filter(v => isBuilt(o, v))]));
        const stageOnly = o => o.group === 'On the stage only';
        const seen = new Set();
        for (let n = 0; n < 400; n++) {
            const base = pickedOf(p, id => { const vs = values.get(id); return vs[Math.floor(random() * vs.length)]?.id; });
            const key = JSON.stringify(base);
            if (seen.has(key)) continue;
            seen.add(key);
            for (const o of p.options) {
                if (values.get(o.id).length < 2 || whyNot(o, base)) continue;
                if (!stageOnly(o) && p.options.some(s => stageOnly(s) && base[s.id] !== s.default)) continue;
                const drawn = new Map();
                for (const v of values.get(o.id)) {
                    const picked = pickedOf(p, id => (id === o.id ? v.id : base[id]));
                    if (picked[o.id] !== v.id) continue;
                    const m = recipe.markup(picked, { print: false });
                    drawn.set(m, [...(drawn.get(m) ?? []), v.id]);
                }
                for (const ids of drawn.values()) if (ids.length > 1 && !same.has(`${p.id}: ${o.id}`)) {
                    const changed = Object.entries(base).filter(([id, v]) => id !== o.id && v !== p.options.find(x => x.id === id).default);
                    same.set(`${p.id}: ${o.id}`, `${ids.join(' = ')}, with ${changed.map(([id, v]) => `${id}=${v}`).join('&') || 'the defaults'}`);
                }
            }
        }
    }
    const idle = [...same].filter(([k]) => !inScript.includes(k)), notIdle = inScript.filter(k => !same.has(k));
    ok(idle.length === 0, `draws: every value of an option draws other markup, in every combination its needs allow${idle.length ? ' — alike: ' + idle.map(([k, w]) => `${k} ${w}`).join('; ') : ''}`);
    ok(notIdle.length === 0, `draws: the options named as acting in the stage's script draw alike (${inScript.join(', ')})${notIdle.length ? ' — they draw differently now, take off the list: ' + notIdle.join(', ') : ''}`);
}

console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
