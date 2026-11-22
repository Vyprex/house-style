// kit.css's rules read by the parts they reach (INTERFACE.md, The house kit 2: a larger part places a
// smaller one and picks its options, never restyles it). The catalogue reads a part named in a
// rule's subject; the restyles suite, in Chrome, a part a rule reaches without naming it.

import { parts } from '../options.js';

/** [selector, [property, ...], [[property, value], ...]] for every rule, inside @-blocks too, of
 *  kit.css's text with its comments taken out. */
export function rulesOf(css) {
    const rules = [];
    let prelude = '';
    const open = [];   // for each { still open, whether it is a rule's
    for (const ch of css) {
        if (ch === '{') {
            const head = prelude.trim(); prelude = '';
            open.push(head.startsWith('@') ? null : head);
        } else if (ch === '}') {
            const head = open.pop();
            if (head) {
                const decls = prelude.split(';').map(d => [d.slice(0, d.indexOf(':')).trim().toLowerCase(), d.slice(d.indexOf(':') + 1).trim()]).filter(([p]) => p);
                rules.push([head, decls.map(([p]) => p), decls]);
            }
            prelude = '';
        } else prelude += ch;
    }
    return rules;
}

// The names that make a thing that part, in markup.
export const roots = {
    'tick-boxes': ['.hk-check'], switch: ['.hk-switch'], pills: ['.hk-segmented'], cycle: ['.hk-cycle'], chips: ['hk-chips', '.hk-chip'],
    menu: ['.hk-menu', 'hk-filter'], button: ['.hk-button'], 'icon-button': ['.hk-icon-button'], link: ['.hk-link', '.hk-see-all'],
    slider: ['hk-slider'], answers: ['.hk-answers'], field: ['hk-field', 'hk-number', '.hk-input'], search: ['.hk-search'], colour: ['hk-color'],
    progress: ['.hk-progress', 'hk-ring'], 'place-picker': ['hk-place'], stepper: ['hk-stepper'], panel: ['hk-popover'], dialog: ['.hk-dialog'],
    scrollbar: ['hk-scrollbar'], list: ['.hk-list'], empty: ['.hk-empty'], setting: ['.hk-setting-row'], notice: ['.hk-notice'], badge: ['.hk-badge'],
    backdrop: ['.hk-backdrop'], facts: ['.hk-facts'], stats: ['.hk-stats'], tags: ['.hk-tags', '.hk-tag'], more: ['hk-more'], 'key-editor': ['hk-keys'], topbar: ['.hk-topbar'], rail: ['.hk-rail'],
    tabs: ['.hk-tabs', '.hk-tab'], 'setting-group': ['.hk-setting-group'], 'theme-picker': ['hk-themes'],
};
export const rootOf = new Map(Object.entries(roots).flatMap(([id, ns]) => ns.map(n => [n, id])));
// The elements a part writes beside its root under names not built on it: a list that picks is an
// hk-picks, and its selection bar stands after it.
export const pieces = { list: ['hk-picks', 'hk-selection-bar'] };
const bare = n => n.replace(/^\./, '');
/** Whether the name is that part's own: its classes, its pieces, its root, or a name built on it. */
export const ownName = (id, n) => (parts.find(p => p.id === id)?.classes ?? []).includes(bare(n)) || (pieces[id] ?? []).includes(bare(n))
    || (roots[id] ?? []).some(r => bare(n) === bare(r) || bare(n) === bare(r) + 's' || bare(n).startsWith(bare(r) + '-'));
/** The text cut at each character `at` matches outside brackets. */
export const cut = (s, at) => { const out = []; let depth = 0, cur = ''; for (const ch of s) { if ('(['.includes(ch)) depth++; if (')]'.includes(ch)) depth--; if (!depth && at.test(ch)) { out.push(cur); cur = ''; } else cur += ch; } return [...out, cur].map(x => x.trim()).filter(Boolean); };
/** :is(a, b c) holding a combinator: one selector for each of its arguments. */
export const spread = s => { const m = /:is\(((?:[^()]|\([^()]*\))*)\)/.exec(s);
    if (!m || !cut(m[1], /,/).some(a => /[\s>+~]/.test(a))) return [s];
    return cut(m[1], /,/).flatMap(a => spread(s.slice(0, m.index) + a + s.slice(m.index + m[0].length))); };
/** The kit's names in a compound, those inside :not() and :has() and attribute selectors left out. */
export const namesIn = c => [...c.replace(/:(not|has)\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '').matchAll(/(?<![\w-])(\.?hk-[\w-]+)/g)].map(m => m[1]);
/** A selector's compounds and the combinators between them. */
export const tokensOf = s => cut(s.replace(/\s*([>+~])\s*/g, ' $1 '), /\s/);
/** Every selector of a rule, an :is() holding a combinator spread. */
export const selectorsOf = selector => cut(selector, /,/).flatMap(spread);

// Where a part stands, which a larger one may set: its margins, place, order, a flex or grid item's
// place, its own alignment, a width, display, opacity, visibility, where it stops when scrolled to, a
// custom property it reads; and a least height or width of 0, which only lets it shrink in its place.
const placingName = /^(--.*|margin(-[a-z-]+)?|position|inset(-[a-z-]+)?|top|right|bottom|left|translate|order|flex(-grow|-shrink|-basis)?|grid-(area|row|column)(-start|-end)?|(align|justify|place)-self|(min-|max-)?width|z-index|display|opacity|visibility|transition|user-select|scroll-margin(-[a-z-]+)?)$/;
export const placing = ([p, v]) => placingName.test(p) || (/^min-(height|width)$/.test(p) && /^0(px)?$/.test(v));

/** What of a rule's declarations restyles the part it reaches: all of them on a piece of it, else
 *  those that do more than place it. */
export const lookOf = (decls, piece) => (piece ? decls : decls.filter(d => !placing(d))).map(([p]) => p);
