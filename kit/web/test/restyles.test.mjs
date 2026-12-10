// A larger part places a smaller one and picks its options, never restyles it (INTERFACE.md, The
// house kit 2), for the rules the catalogue cannot read: a subject naming no part (a bare a, a
// :not(), *, an option's class) that reaches one in the page. On kit.html, the fixture (also with
// Seen cleared), the top bar's stage and a layer's list with its foot (a See all only the stage
// makes), in Chrome, each such rule's selector is asked what it
// reaches; one reaching a part, under another part's name, sets only where it stands
// (parts-css.mjs), or is listed still to go (reviews/h5-2026-11-18/restyles.md), and the list is
// exactly what is found. A user action's state (:hover, :focus) is taken as reached; a piece
// (::before) restyles with all it sets; Firefox's own selectors (-moz-) are left to their Chrome
// twins.
// Usage: node kit/web/test/restyles.test.mjs. Exit status 1 when any check fails.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { p, ok, base, opened, onStage, settled, finish } from './suite.mjs';
import { rulesOf, roots, rootOf, ownName, namesIn, tokensOf, selectorsOf, lookOf } from './parts-css.mjs';

const stillToGo = [];
const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'kit.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '');
// Each selector whose subject names no part's root, as the page is asked it.
const asked = [];
for (const [selector, , decls] of rulesOf(css)) for (const s of selectorsOf(selector)) {
    if (/-moz-/.test(s)) continue;
    const tokens = tokensOf(s), subject = tokens[tokens.length - 1];
    if (namesIn(subject).some(n => rootOf.has(n))) continue;
    // A state taken out of a :not() leaves it empty, which asks nothing: it goes too (H8, :not(:focus)).
    const query = s.replace(/::[\w-]+(\([^)]*\))?/g, '').replace(/:(hover|focus-visible|focus-within|focus|active)(?![\w-])/g, '').replace(/:not\(\)/g, '');
    asked.push({ s, query: query.trim() || '*', before: tokens.slice(0, -1).flatMap(namesIn), look: id => lookOf(decls, /::/.test(subject)) });
}
const read = `(() => {
    const roots = ${JSON.stringify(Object.fromEntries(Object.entries(roots).map(([id, ns]) => [id, ns.join(', ')])))};
    const out = { unread: [], reached: [] };
    ${JSON.stringify(asked.map(a => a.query))}.forEach((q, i) => {
        let els; try { els = document.querySelectorAll(q); } catch { out.unread.push(q); return; }
        const ids = new Set(); for (const el of els) for (const [id, r] of Object.entries(roots)) if (el.matches(r)) ids.add(id);
        for (const id of ids) out.reached.push([i, id]);
    });
    return JSON.stringify(out); })()`;
const unread = new Set(), reached = new Map();   // "i id" → the page it was first seen on
const take = async page => { const { unread: u, reached: r } = JSON.parse(await p.js(read));
    for (const q of u) unread.add(q); for (const [i, id] of r) if (!reached.has(`${i} ${id}`)) reached.set(`${i} ${id}`, page); };
await opened(''); await take('kit.html');
await p.load(`${base}/web/test/fixture.html`); await p.drawn(); await take('the fixture');
await p.click('#up-clear'); await settled(); await take('the fixture, Seen cleared');
await onStage('', 1400, 'topbar'); await take("the top bar's stage");
await onStage('kind=layer&foot=see-all&foot-setting=on', 900); await take("a layer's list with its foot");

const restyles = new Map(), placed = [];
for (const [k, page] of reached) {
    const [i, id] = k.split(' '), a = asked[+i];
    const others = a.before.filter(n => !ownName(id, n));
    if (!others.length) continue;   // under its own names alone: its own piece
    const key = `${others[0]} → ${id}: ${a.s}`;
    if (a.look(id).length) restyles.set(key, page); else placed.push(key);
}
ok(unread.size === 0 && asked.length > 50, `restyles: ${asked.length} selectors naming no part read in Chrome${unread.size ? ' — not: ' + [...unread].join('; ') : ''}`);
ok(placed.length > 0, `restyles: the rules reaching a part they do not name are seen (${placed.length} only placing it, ${placed.slice(0, 3).join('; ')} …)`);
const newRestyles = [...restyles].filter(([r]) => !stillToGo.includes(r)), gone = stillToGo.filter(r => !restyles.has(r));
ok(newRestyles.length === 0, `restyles: a rule reaching a part it does not name never restyles it${newRestyles.length ? ' — not: ' + newRestyles.map(([r, page]) => `${r} (${page})`).join('; ') : ''}`);
ok(gone.length === 0, `restyles: what is listed still to go is still there${gone.length ? ' — made an option, take off the list: ' + gone.join('; ') : ''}`);
// A :has() reading a sibling (+ ~) on a subject that names nothing makes Chrome look again at every
// element a page puts in: bedf434's state-line gap slowed the stepper's 5000-row search from ~30
// ms to 160-200 for a week, while its timing check was read as load. Anchored on a name, it is cheap.
const bareSibling = [];
for (const [selector] of rulesOf(css)) for (const s of selectorsOf(selector)) {
    const tokens = tokensOf(s), subject = tokens[tokens.length - 1];
    if (/^\*?:has\(\s*[+~]/.test(subject.trim())) bareSibling.push(s);
}
ok(bareSibling.length === 0, `restyles: no sibling's :has() on a subject naming nothing${bareSibling.length ? ' — not: ' + bareSibling.join('; ') : ''}`);

await finish();
