// The alignment check: every thing shares one middle with the thing beside it, and every pair stacked
// one over the other and centred shares one axis (INTERFACE.md, *Stillness and layout*). A text is
// placed by what the eye sees, the middle of its capital letters, never by its line box, which
// has room above and below the letters; two texts of different sizes side by side share their
// baseline instead. A stacked pair is judged only where one of the two is centred in its parent,
// so a left-aligned column or a row of chips wrapping is not taken for one meant to be centred.
// Taken from Manhwara's local/checks.
//
// Usage: node checks/align.mjs <url> [<url> …]   Prints every pair off by 1 px or more, grouped,
// and exits 1 when there is one. A url's #hash opens that state; the page is read as it stands
// after loading. From a script: import { alignAudit } and run it in the page.

import { launch } from './browser.mjs';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** The audit, as an expression evaluated in the page: { off: [...], compared }. */
export const alignAudit = `(() => {
    const canvas = document.createElement('canvas').getContext('2d');
    const seen = c => { const m = c.match(/[\\d.]+/g); return m && (m.length < 4 || +m[3] > 0); };
    const solid = el => {
        const s = getComputedStyle(el);
        if (/^(INPUT|TEXTAREA|SELECT|IMG|svg|CANVAS|VIDEO)$/i.test(el.tagName)) return true;
        if (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && seen(s.backgroundColor)) return true;
        if (s.backgroundImage !== 'none') return true;
        for (const k of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(s['border' + k + 'Width']) > 0 && seen(s['border' + k + 'Color'])) return true;
        return false;
    };
    // A text's first line: its baseline, the middle of its capital letters, and its size.
    const letters = (node, rect) => {
        const s = getComputedStyle(node.parentElement);
        canvas.font = s.fontStyle + ' ' + s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
        const m = canvas.measureText('H');
        const base = rect.top + m.fontBoundingBoxAscent;
        return { base, mid: base - m.actualBoundingBoxAscent / 2, size: s.fontSize };
    };
    // A text with a sign or an icon beside it (no ground of its own) is placed by its letters too: the
    // sign against the letters is judged where the two stand side by side, inside it.
    const unite = (a, b) => !a ? b : !b ? a : { t: Math.min(a.t, b.t), b: Math.max(a.b, b.b), l: Math.min(a.l, b.l), r: Math.max(a.r, b.r),
        kind: a.kind === b.kind ? a.kind : 'mixed', text: a.text ?? b.text, rects: a.rects.concat(b.rects) };
    const textBox = n => {
        const rg = document.createRange(); rg.selectNodeContents(n);
        let u = null;
        for (const x of rg.getClientRects()) if (x.width > 0) u = unite(u, { t: x.top, b: x.bottom, l: x.left, r: x.right, kind: 'text', text: letters(n, x), rects: [[x.top, x.bottom]] });
        return u;
    };
    const vbox = el => {
        const s = getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return null;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return null;
        // A group of choices (pills apart, each with no ground but the chosen one's) is one control,
        // placed by its box as the eye sees the chosen pill's ground, not by an unchosen pill's words.
        if (solid(el) || el.matches('[role="radiogroup"]')) return { t: r.top, b: r.bottom, l: r.left, r: r.right, kind: 'box', text: null, rects: [[r.top, r.bottom]] };
        let u = null;
        for (const n of el.childNodes) {
            if (n.nodeType === 3 && n.textContent.trim()) u = unite(u, textBox(n));
            // a badge or anything else laid over the box is not part of where it sits
            else if (n.nodeType === 1 && !/^(absolute|fixed)$/.test(getComputedStyle(n).position)) u = unite(u, vbox(n));
        }
        return u;
    };
    const middle = v => v.text?.mid ?? (v.t + v.b) / 2;
    // Where two things side by side should meet: two texts of different sizes on their baseline, all else on the middle.
    const meet = (a, b) => (a.text && b.text && a.text.size !== b.text.size ? ['baselines', a.text.base - b.text.base] : ['middles', middle(a) - middle(b)]);
    const oneLine = v => v.rects.every(([t1, b1]) => v.rects.every(([t2, b2]) => Math.min(b1, b2) - Math.max(t1, t2) > 0));
    const name = el => el.nodeType === 3 ? '#text' : el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].join('.') : '');
    const path = el => [el.parentElement, el].filter(Boolean).map(name).join(' > ');
    const label = k => name(k.c) + ' [' + k.v.kind + '] ' + k.c.textContent.trim().slice(0, 18);
    const off = []; let compared = 0;
    for (const p of document.querySelectorAll('body *')) {
        if (p.closest('[data-align-skip]')) continue;
        // A layer fixed to the window (a bar floating at its foot) stands beside nothing in its parent; a
        // thing placed absolutely in its box (a field's icon) is still judged against what is beside it.
        const laid = c => c.nodeType === 1 && getComputedStyle(c).position === 'fixed';
        const shown = [...p.childNodes].map(c => ({ c, v: c.nodeType === 1 ? (laid(c) ? null : vbox(c)) : c.nodeType === 3 && c.textContent.trim() ? textBox(c) : null }))
            .filter(k => k.v && oneLine(k.v) && k.v.b - k.v.t < 64);
        // A mark placed absolutely on a sibling's corner (a count on an icon: over it and past its edge)
        // sits on that thing, beside and over nothing else; one wholly inside a sibling (a field's icon
        // over its input) is still judged against what is beside it.
        const onCorner = k => k.c.nodeType === 1 && getComputedStyle(k.c).position === 'absolute' && shown.some(({ v: o }) => o !== k.v
            && Math.min(o.b, k.v.b) - Math.max(o.t, k.v.t) > 0 && Math.min(o.r, k.v.r) - Math.max(o.l, k.v.l) > 0
            && (k.v.t < o.t || k.v.b > o.b || k.v.l < o.l || k.v.r > o.r));
        const kids = shown.filter(k => !onCorner(k));
        if (kids.length < 2) continue;
        const pr = p.getBoundingClientRect(), ps = getComputedStyle(p);
        const left = pr.left + parseFloat(ps.paddingLeft) + parseFloat(ps.borderLeftWidth);
        const right = pr.right - parseFloat(ps.paddingRight) - parseFloat(ps.borderRightWidth);
        // Preformatted text (code) is set by its characters, and a wrapping row starting its lines at the
        // start fills them from there: a piece of either falling on the middle is chance.
        const flowed = ps.whiteSpace.startsWith('pre') || (/flex/.test(ps.display) && ps.flexWrap !== 'nowrap' && !ps.flexDirection.startsWith('column')
            && /^(normal|flex-start|start|left)$/.test(ps.justifyContent));
        const centred = v => !flowed && v.r - v.l < right - left - 2 && Math.abs((v.l + v.r) / 2 - (left + right) / 2) < 1;
        const across = v => v.r - v.l > 0.75 * (right - left);
        // Something on the same line standing between two things: each is judged against what is beside
        // it (a box beside the smaller of two texts on one baseline is on that text's middle, not the larger's).
        const between = (a, b) => kids.some(({ v: k }) => k !== a && k !== b && k.l >= Math.min(a.r, b.r) - 1 && k.r <= Math.max(a.l, b.l) + 1
            && Math.min(k.b, a.b) - Math.max(k.t, a.t) > 0 && Math.min(k.b, b.b) - Math.max(k.t, b.t) > 0);
        for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
            const a = kids[i].v, b = kids[j].v;
            const overlapY = Math.min(a.b, b.b) - Math.max(a.t, b.t), overlapX = Math.min(a.r, b.r) - Math.max(a.l, b.l);
            // Side by side, nothing between them: their middles (or two texts' baselines) match.
            if ((a.r <= b.l + 1 || b.r <= a.l + 1) && overlapY > 0 && !between(a, b)) {
                compared++;
                const [what, d] = meet(a, b);
                if (Math.abs(d) >= 1) off.push({ how: 'side by side, ' + what, parent: path(p), a: label(kids[i]), b: label(kids[j]), off: Math.round(d * 10) / 10 });
            }
            // Stacked, one of them centred in the parent: their axes match. A line running across most
            // of the parent (a heading line with things at both its ends) is centred on nothing.
            else if ((a.b <= b.t + 1 || b.b <= a.t + 1) && overlapX > 0 && (centred(a) || centred(b)) && !across(a) && !across(b)) {
                compared++;
                const d = (a.l + a.r) / 2 - (b.l + b.r) / 2;
                if (Math.abs(d) >= 1) off.push({ how: 'stacked', parent: path(p), a: label(kids[i]), b: label(kids[j]), off: Math.round(d * 10) / 10 });
            }
        }
    }
    return { off, compared };
})()`;

/** One line per kind of pair, with how many times. */
export function report(off) {
    const groups = new Map();
    for (const f of off) {
        const k = f.how + ' | ' + f.parent + ' | ' + f.a.split(' [')[0] + ' ~ ' + f.b.split(' [')[0];
        const g = groups.get(k) ?? { n: 0, offs: new Set(), sample: f };
        g.n++; g.offs.add(f.off); groups.set(k, g);
    }
    return [...groups].sort((x, y) => y[1].n - x[1].n)
        .map(([k, g]) => `${g.n}x  off ${[...g.offs].slice(0, 4).join('/')} px\n     ${k}\n     e.g. ${g.sample.a}  ~  ${g.sample.b}`).join('\n');
}

// Run as a command whether started by its real path or through a link (a junction), argv[1] then
// the link's path; imported by a suite, it is not.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const urls = process.argv.slice(2);
    if (!urls.length) { console.error('usage: node checks/align.mjs <url> [<url> …]'); process.exit(2); }
    const page = await launch();
    let all = [];
    for (const url of urls) {
        await page.open(url, 1000);
        const r = await page.js(alignAudit);
        console.log(`${url}: ${r.compared} pairs compared, ${r.off.length} off`);
        all = all.concat(r.off);
    }
    if (all.length) console.log(report(all));
    if (page.errors.length) console.log('page errors:', page.errors);
    await page.close();
    process.exit(all.length || page.errors.length ? 1 : 0);
}
