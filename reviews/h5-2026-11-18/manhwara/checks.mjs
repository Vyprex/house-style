// Manhwara's own patterns, the shelf and the detail screen: their checks as they stood in the kit's
// suites until they left the kit (patterns step 2a), each on the configurator's stage of its recipe
// (recipes/). Not run here: what they used (p, onStage, settled, ok) is the suites' (kit/web/test/).
// At Manhwara's H5 carry, its own checks of its Home and series page, measured on its screens
// (README.md). The parts these screens place are checked on their own stages in the kit, and stay so.
//
// configurator.test.mjs § 1 ran every built value of each option, one at a time, against the same
// state at the default, and checked the stage changed, no page error, every pair aligned: for
// these two, 'shelf' and 'detail' in its list of parts (switch=pills, switch=menu, items=few;
// library=in).

// --- From list-options.test.mjs § 6 (H5, item 8) -------------------------------------------------
// The shelf: the list's top on one line at least 40 high, alike with a switch and without; the row
// 16 under it; shelves 40 apart; See all at the line's end; fewer covers than fit keep their width.
const shelfOf = `JSON.stringify((() => { const s = [...document.querySelectorAll('#stage .hk-shelf')], R = e => e.getBoundingClientRect();
    return s.map(x => { const top = x.querySelector('.hk-list-top'), grid = x.querySelector('.hk-one-row'), all = x.querySelector('.hk-see-all'), h = x.querySelector('h2');
        return { top: Math.round(R(top).height * 10) / 10, under: Math.round((R(grid).top - R(top).bottom) * 10) / 10, endGap: Math.round((R(top).right - R(all).right) * 10) / 10,
            middle: Math.round(((R(all).top + R(all).bottom) - (R(top).top + R(top).bottom)) / 2 * 10) / 10, heading: getComputedStyle(h).fontSize + ' ' + getComputedStyle(h).fontWeight,
            cover: Math.round(R(grid.firstElementChild).width), next: x.nextElementSibling?.matches('.hk-shelf') ? Math.round((R(x.nextElementSibling).top - R(x).bottom) * 10) / 10 : null }; }); })())`;
const shelves = {};
for (const sw of ['none', 'pills', 'menu']) { await onStage(`switch=${sw}`, 1400, 'shelf'); await settled(); shelves[sw] = JSON.parse(await p.js(shelfOf)); }
await onStage('items=few', 1400, 'shelf'); await settled();
const fewShelves = JSON.parse(await p.js(shelfOf));
const alike = Object.values(shelves).flat();
ok(alike.every(s => s.top === 40 && s.under === 16 && s.endGap === 0 && Math.abs(s.middle) < 0.5 && s.heading === '18px 600') && Object.values(shelves).every(([a]) => a.next === 40)
    && fewShelves.every((f, i) => f.cover === shelves.none[i].cover),
    `shelf: its top 40 high with a switch or none, See all at its end on its middle, the heading 18 px 600, the row 16 under it, shelves 40 apart, few cards or covers at the width of many (${JSON.stringify({ shelves, fewShelves })})`);

// --- From configurator.test.mjs § 12b (H5, item 12) ----------------------------------------------
// 12b. A detail screen (H5, item 12; Manhwara's series page), the pattern: the art at its top, behind
// the screen, which isolates it; two columns 260 and the rest, 36 apart, 120 down; the first sticky 24
// under the window's top (no bar on the stage), its cover the column's width, 18 to the main action,
// 10 to Bookmark, 20 to the facts, the buttons as wide as the column. In the library the status
// picker stands in Bookmark's place at its size, so the facts stay where they were. The parts it
// places are checked on their own stages: the art and the facts in controls, the large cover and the
// large status picker on the button's below.
const detailAt = () => p.js(`JSON.stringify((() => {
    const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), S = e => getComputedStyle(e), r1 = v => Math.round(v * 10) / 10;
    const d = q('.hk-detail'), art = q('.hk-backdrop'), side = q('.hk-detail-side'), main = q('.hk-detail-main'), cover = q('.hk-detail-side .hk-cover-picture');
    const go = q('.hk-detail-side > .hk-button.primary'), keep = q('.hk-detail-side > :is(.hk-button:not(.primary), hk-status)'), pill = keep.querySelector('.hk-status-pill') ?? keep, facts = q('.hk-facts');
    return { art: { top: r1(R(art).top - R(d).top), behind: S(art).zIndex === '-1' && S(d).isolation === 'isolate' },
        side: r1(R(side).width), apart: r1(R(main).left - R(side).right), down: r1(R(side).top - R(d).top), sticky: S(side).position + ' ' + S(side).top,
        cover: { w: r1(R(cover).width), after: r1(R(go).top - R(cover.parentElement).bottom) },
        go: { w: r1(R(go).width), h: r1(R(go).height) }, keep: { w: r1(R(pill).width), h: r1(R(pill).height), after: r1(R(keep).top - R(go).bottom) },
        facts: { above: r1(R(facts).top - R(keep).bottom), top: r1(R(facts).top) } }; })())`).then(JSON.parse);
await onStage('', 1400, 'detail'); await p.drawn();
const detailOut = await detailAt();
await onStage('library=in', 1400, 'detail'); await p.drawn();
const detailIn = await detailAt();
ok(detailOut.art.top === 0 && detailOut.art.behind,
    `detail stage: the art across its top, behind the screen, which isolates it (${JSON.stringify(detailOut.art)})`);
ok(detailOut.side === 260 && detailOut.apart === 36 && detailOut.down === 120 && detailOut.sticky === 'sticky 24px',
    `detail stage: two columns, 260 and the rest, 36 apart, 120 down, the first sticky 24 under the top (${JSON.stringify(detailOut)})`);
ok(detailOut.cover.w === 260 && detailOut.cover.after === 18 && detailOut.go.w === 260 && detailOut.go.h === 40
    && detailOut.keep.w === 260 && detailOut.keep.h === 40 && detailOut.keep.after === 10 && detailOut.facts.above === 20,
    `detail stage: the cover the column's width, 18 to the main action, 10 to Bookmark, 20 to the facts, each button 260 × 40 (${JSON.stringify({ cover: detailOut.cover, go: detailOut.go, keep: detailOut.keep, facts: detailOut.facts.above })})`);
ok(detailIn.keep.w === 260 && detailIn.keep.h === 40 && detailIn.facts.top === detailOut.facts.top,
    `detail stage: in the library the status picker in Bookmark's place, 260 × 40, the facts where they were (${JSON.stringify({ in: detailIn.keep, out: detailOut.keep, top: [detailIn.facts.top, detailOut.facts.top] })})`);
