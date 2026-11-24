// Whether a row's sub-rows may unfold for real (H7 item C, concept.md picks 5): on the list's stage
// grown to about 500 rows, the CPU slowed 4×, a row near the top opened and closed by a real click,
// each way drawn: as built (a fade and a drop of 4, opening only), a true unfold (its height from 0
// to its own in --motion, a fade with it, closing folding back, interpolate-size), and no motion at
// all, the press alone. Prints, for each press, the frames after it (ms from the frame before, read
// as each frame's callback runs, so a long task between two frames is in it; the first holds the
// press's own input), and for each way how many frames of the 500 ms after the press's first were
// over 34 ms (Manhwara's rule 2) and the longest. Read 2026-11-24: STATUS.md § Now.
// Then the two fixes with the true unfold: the width guard (a list refitted only when its width
// changes, put in by wrapping ResizeObserver before the page's scripts run, columns.js untouched),
// and with it content-visibility: auto on the list's rows (contain-intrinsic-size: auto, a closed
// row's height), so the rows off the window are not laid out.
// Later ways: no :has (its rules taken out, the state an attribute), and FLIP (flip, below).
// node kit/measure/unfold.mjs   (every way, about fifteen minutes; a way named after it, that one alone)
import { launch, wait } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const ROWS = 500, TIMES = 5, RATE = 4;
const { server, port } = await serveKit();
const p = await launch({ width: 1400, height: 1000 });
const unfold = `.hk-row-group[data-hk-unfolding] > .hk-sub-rows { animation: none; }
        .hk-sub-rows { interpolate-size: allow-keywords; overflow: clip;
            transition: height var(--motion) var(--ease), opacity var(--motion), display var(--motion) allow-discrete; }
        .hk-row-group:has(> .hk-row > .hk-row-toggle[aria-expanded="false"]) > .hk-sub-rows { height: 0; opacity: 0; }
        @starting-style { .hk-row-group > .hk-sub-rows { height: 0; opacity: 0; } }`;
// The rows off the window skipped; ROW is replaced in the page by a closed row's height.
const skipped = `:is(hk-picks, .hk-list) :is(.hk-row-group, .hk-row):not(.hk-sub-rows *, .hk-row-group > .hk-row) {
    content-visibility: auto; contain-intrinsic-size: auto ROWpx; }`;
// The width guard: a list's resize passed on only when its width is not the one last passed.
const guard = `{ const RO = window.ResizeObserver;
    window.ResizeObserver = class extends RO { constructor(callback) { const last = new WeakMap();
        super((entries, o) => { const kept = entries.filter(e => { if (!e.target.matches('hk-picks, .hk-list')) return true;
            const w = e.contentRect.width; if (last.get(e.target) === w) return false; last.set(e.target, w); return true; });
            if (kept.length) callback(kept, o); }); } }; }`;
// Run in the page for the flip way: after picks.js has turned the toggle (both listen on the
// document, picks.js first).
const flip = `{
    const ease = getComputedStyle(document.documentElement).getPropertyValue('--ease').trim() || 'ease';
    const time = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--motion')) || 240;
    // The group's following rows from the window's top down to its foot and past it by 'extra'.
    const shown = (group, extra) => { const out = []; for (let n = group.nextElementSibling; n; n = n.nextElementSibling) {
        const r = n.getBoundingClientRect(); if (r.top > innerHeight + extra) break; if (r.bottom > 0) out.push(n); } return out; };
    const room = box => { const s = getComputedStyle(box); return box.getBoundingClientRect().height + parseFloat(s.marginTop) + parseFloat(s.marginBottom); };
    document.addEventListener('click', e => {
        const t = e.target.closest('#stage .hk-row-toggle'); if (!t) return;
        const group = t.closest('.hk-row-group'), box = group.querySelector(':scope > .hk-sub-rows');
        const timing = { duration: time, easing: ease };
        if (t.getAttribute('aria-expanded') === 'true') {
            const h = room(box);
            for (const r of shown(group, 0)) r.animate({ translate: ['0 ' + -h + 'px', '0 0'] }, timing);
            box.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0 0)'] }, timing);
        } else {
            group.setAttribute('data-folding', '');
            const h = room(box), all = shown(group, h).map(r => r.animate({ translate: ['0 0', '0 ' + -h + 'px'] }, { ...timing, fill: 'forwards' }));
            all.push(box.animate({ clipPath: ['inset(0 0 0 0)', 'inset(0 0 100% 0)'] }, { ...timing, fill: 'forwards' }));
            Promise.all(all.map(a => a.finished)).then(() => { group.removeAttribute('data-folding'); for (const a of all) a.cancel(); });
        }
    }, true);
}`;
const ways = {
    fade: { css: '' },
    unfold: { css: unfold },
    guarded: { css: unfold, guard: true },
    both: { css: unfold + skipped, guard: true },
    none: { css: `.hk-row-group[data-hk-unfolding] > .hk-sub-rows { animation: none; }` },
    'both-has': { css: unfold.replace('.hk-row-group:has(> .hk-row > .hk-row-toggle[aria-expanded="false"])', '.hk-row-group:not([data-open])') + skipped, guard: true, noHas: true },
    // FLIP: the layout changed once, at the press; then only the rows in the window move, by
    // translate (the compositor's), and the sub-rows' box is revealed by a clip, top down. Closing
    // runs it back, the box kept shown (data-folding) until the rows have slid up, then closed at once.
    flip: { css: `.hk-row-group[data-hk-unfolding] > .hk-sub-rows { animation: none; }
        .hk-row-group[data-folding]:has(> .hk-row > .hk-row-toggle) > .hk-sub-rows { display: block; }` + skipped, guard: true, page: flip },
    'flip-has': { css: `.hk-row-group[data-hk-unfolding] > .hk-sub-rows { animation: none; }
        .hk-row-group[data-folding] > .hk-sub-rows { display: block; }` + skipped, guard: true, noHas: true, page: flip },
    'fade-has': { css: skipped, guard: true, noHas: true },
    'fade+': { css: skipped, guard: true },
    'none+': { css: `.hk-row-group[data-hk-unfolding] > .hk-sub-rows { animation: none; }` + skipped, guard: true },
};
// One or more ways by name, the rest left out: node kit/measure/unfold.mjs fade+ none+
for (const way of Object.keys(ways)) if (process.argv.length > 2 && !process.argv.includes(way)) delete ways[way];
try {
    console.log(`Chrome ${(await p.send('Browser.getVersion')).result.product}; ${ROWS} rows wanted, CPU ${RATE}× slower, ${TIMES} presses each way`);
    for (const [way, { css, guard: guarded, noHas, page }] of Object.entries(ways)) {
        const added = guarded && (await p.send('Page.addScriptToEvaluateOnNewDocument', { source: guard })).result.identifier;
        await p.load(`http://localhost:${port}/configurator/stage.html?part=list&sub-rows=on&picks=off&picture=cover&gap=24`);
        await wait(800);
        const rows = await p.js(`(() => {
            const groups = [...document.querySelectorAll('#stage .hk-row-group')], parent = groups[0].parentElement;
            let n = 0; while (parent.querySelectorAll(':scope > .hk-row-group, :scope > .hk-row').length < ${ROWS}) parent.append(groups[n++ % groups.length].cloneNode(true));
            const row = groups.find(g => g.querySelector('.hk-row-toggle')).getBoundingClientRect().height;
            const s = document.createElement('style'); s.textContent = ${JSON.stringify(css)}.replace('ROW', Math.round(row)); document.head.append(s);
            // No :has: every rule with :has( taken out of the kit's sheets, the sub-rows shown by the
            // group's data-open, set by the press instead.
            if (${!!noHas}) {
                for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch { continue; }
                    const drop = (list, owner) => { for (let i = list.length - 1; i >= 0; i--) { const r = list[i];
                        if (r.cssRules && !r.selectorText) drop(r.cssRules, r); else if (r.selectorText?.includes(':has(')) owner.deleteRule(i); } };
                    drop(rules, sheet); }
                const s2 = document.createElement('style');
                s2.textContent = '.hk-row-group:not([data-open]) > .hk-sub-rows { display: none; }'; document.head.append(s2);
                document.addEventListener('click', e => { const t = e.target.closest('.hk-row-toggle'); if (t) queueMicrotask(() => t.closest('.hk-row-group').toggleAttribute('data-open', t.getAttribute('aria-expanded') === 'true')); }, true);
            }
            ${page ?? ''}
            return parent.querySelectorAll(':scope > .hk-row-group, :scope > .hk-row').length + ' rows, ' + document.querySelectorAll('#stage .hk-row').length + ' with the sub-rows'; })()`);
        await wait(800);
        // The first group with a toggle, scrolled to the window's top, so all the list's rows are below it.
        await p.js(`document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)').scrollIntoView({ block: 'start' })`);
        await p.send('Emulation.setCPUThrottlingRate', { rate: RATE });
        const results = { open: [], close: [] };
        for (let i = 0; i < TIMES * 2; i++) {
            const opening = i % 2 === 0;
            // Each frame's time from the one before, read as its callback runs (so a long task between two
            // frames is in it); the click's time, so the frame that holds it is told apart.
            await p.js(`window.__f = []; window.__on = true; window.__at = null; addEventListener('click', () => { window.__at ??= performance.now(); }, { capture: true, once: true });
                { let last = performance.now(); const tick = () => { const now = performance.now(); window.__f.push([now, now - last]); last = now; if (window.__on) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }`);
            await wait(150);
            await p.click('#stage .hk-row-toggle');
            await wait(6000); // a true unfold, unguarded, draws a frame each 1.5 s or so
            const { f, at } = await p.js('window.__on = false; ({ f: window.__f, at: window.__at })');
            const after = f.filter(([end]) => end > at).map(([end, took]) => [end, Math.round(took)]);
            const within = after.slice(1).filter(([end, took]) => end - took < after[0][0] + 500).map(([, took]) => took);
            console.log(`  ${way.padEnd(7)} ${opening ? 'open ' : 'close'}  ${after.slice(0, 14).map(([, took]) => took).join(' ')}`);
            results[opening ? 'open' : 'close'].push({ over: within.filter(t => t > 34).length, longest: Math.max(...within) });
            await wait(200);
        }
        await p.send('Emulation.setCPUThrottlingRate', { rate: 1 });
        if (added) await p.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: added });
        for (const [k, v] of Object.entries(results)) console.log(`${way} ${k}: frames over 34 ms after the press's first, ${v.map(r => r.over).join(' ')}; the longest ${v.map(r => r.longest).join(' ')} (${rows})`);
    }
    if (p.errors.length) console.log('\npage errors:', p.errors.slice(0, 5));
} finally { await p.close(); server.kill(); }
