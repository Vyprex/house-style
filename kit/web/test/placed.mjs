// What a part places, read in Chrome (INTERFACE.md, The house kit 4; reviews/h5-2026-11-18/parts-lists.md,
// the plan's 3). A kit part (its root, parts-css.mjs) standing inside another part's own elements
// (an element under one of its names, ownName: the list's tools and bar are the list's) is on that
// part's `places` in options.js, as an entry its element matches (the entry's part, the classes of
// its picks where the option's `how` is a selector, its marks), unless it stands in what the part
// `holds`: then it is the app's, or a part further up places it there (the shell its search in the
// top bar's field). On a part's own stage, what it places is an entry its picks allow (`needs`). The
// nearest part of its own kind above it makes it a piece of that part (a chip in its chips); the
// look's parts own nothing. Every entry is found at least once.

import { parts, valuesOf, needsOf, tierOf } from '../options.js';
import { roots, ownName } from './parts-css.mjs';

// The pages' own controls standing in a part, which no part places: the fixture's loading card's
// two buttons, in its list's top line.
export const scenery = ['#load-anew', '#load-again'];

/** The classes a how names, where it begins with a selector naming the part's root: '.hk-button.small' → '.small'. */
const classesOf = (id, how) => {
    const lead = /^([a-z-]*(?:\.[a-z-]+)*)(?=$|[\s,:(])/.exec(how ?? '')?.[1] ?? '';
    const names = lead.split('.').filter(Boolean);
    return roots[id].some(r => names.includes(r.replace(/^\./, ''))) ? names.filter(n => !roots[id].some(r => r.replace(/^\./, '') === n) && n !== lead.split('.')[0]).map(n => '.' + n).join('') : '';
};
/** An entry as a selector: its part's root, the classes its picks' hows name (classesOf), its marks. */
export function selectorOf(entry) {
    const part = parts.find(x => x.id === entry.part);
    const picks = Object.entries(entry.picks ?? {}).map(([id, v]) => classesOf(entry.part, valuesOf(part.options.find(o => o.id === id)).find(x => x.id === v)?.how)).join('');
    return `:is(${roots[entry.part].join(', ')})${picks}${(entry.marks ?? []).join('')}`;
}
/** Every part's entries, each with the part that places it (`by`) and its selector. */
export const entries = parts.flatMap(b => (b.places ?? []).map(e => ({ ...e, by: b.id, sel: selectorOf(e) })));
const named = e => `${e.by} → ${e.part}${e.picks ? ' ' + new URLSearchParams(e.picks) : ''}${(e.marks ?? []).join('')} (${e.where})`;

const names = `JSON.stringify([...new Set([...document.querySelectorAll('*')].flatMap(e => [e.localName, ...e.classList]).filter(n => n.startsWith('hk-')))])`;
const read = owners => `(() => {
    const owners = ${JSON.stringify(owners)}, roots = ${JSON.stringify(Object.fromEntries(Object.entries(roots).map(([id, ns]) => [id, ns.join(', ')])))};
    const entries = ${JSON.stringify(entries.map(e => [e.by, e.part, e.sel]))}, holds = ${JSON.stringify(Object.fromEntries(parts.filter(x => x.holds).map(x => [x.id, x.holds.in])))};
    const partsOf = el => Object.keys(roots).filter(id => el.matches(roots[id]));
    const ownersOf = el => [...new Set([el.localName, ...el.classList].flatMap(n => owners[n] ?? []))];
    const marks = el => el.localName + [...el.classList].map(c => '.' + c).join('') + ['bare', 'small', 'large', 'data-menu', 'data-close'].filter(a => el.hasAttribute(a)).map(a => '[' + a + ']').join('');
    const out = [];
    for (const el of document.querySelectorAll(Object.values(roots).join(', '))) {
        if (${scenery.length > 0} && el.closest(${JSON.stringify(scenery.join(', '))})) continue;
        const mine = partsOf(el);
        let found = null;
        for (let up = el.parentElement; up; up = up.parentElement) {
            if (partsOf(up).some(id => mine.includes(id))) break;
            const big = ownersOf(up).filter(id => !mine.includes(id));
            if (!big.length) continue;
            const match = entries.flatMap(([by, part, sel], k) => big.includes(by) && mine.includes(part) && el.matches(sel) ? [k] : []);
            if (found) { if (match.length) { found.credit = match; break; } continue; }
            const path = []; for (let x = el; x && x !== up.parentElement; x = x.parentElement) path.push(x);
            found = { big, mine, match, marks: marks(el), credit: [], held: big.some(id => holds[id] && path.some(x => x.matches(holds[id]))) };
            if (!found.held) break;
        }
        if (found) out.push(found);
    }
    return JSON.stringify(out); })()`;

/** A reader over page `p`: take(page, stagePart, picked) after each page or stage is drawn, then verdict(ok). */
export function placedReader(p) {
    const unplaced = new Map(), refused = new Map(), found = new Set();
    let read_ = 0, held = 0;
    return {
        async take(page, stagePart, picked) {
            const owners = {};
            for (const n of JSON.parse(await p.js(names))) {
                const ids = parts.filter(x => tierOf(x) !== 'look' && ownName(x.id, n)).map(x => x.id);
                if (ids.length) owners[n] = ids;
            }
            for (const r of JSON.parse(await p.js(read(owners)))) {
                read_++;
                for (const k of [...r.match, ...r.credit]) found.add(k);
                const where = `${r.big.join('|')} > ${r.mine.join('|')}: ${r.marks}`;
                if (r.held) { held++; continue; }
                if (!r.match.length) { if (!unplaced.has(where)) unplaced.set(where, page); continue; }
                const own = r.match.filter(k => entries[k].by === stagePart);
                if (picked && own.length && !own.some(k => needsOf({ needs: entries[k].needs }, picked).length === 0) && !refused.has(where)) refused.set(where, page);
            }
        },
        verdict(ok) {
            ok(read_ > 0 && unplaced.size === 0, `parts: every kit part inside another's own elements is on its places or in what it holds (${read_} read, ${held} held)`
                + (unplaced.size ? ' — not: ' + [...unplaced].map(([w, page]) => `${w} (${page})`).join('; ') : ''));
            ok(refused.size === 0, `parts: on a part's own stage, what it places is an entry its picks allow${refused.size ? ' — not: ' + [...refused].map(([w, page]) => `${w} (${page})`).join('; ') : ''}`);
            const missing = entries.filter((e, k) => !found.has(k));
            ok(entries.length > 0 && missing.length === 0, `parts: every entry of a part's places is found (${entries.length} entries)${missing.length ? ' — not: ' + missing.map(named).join('; ') : ''}`);
        },
    };
}
