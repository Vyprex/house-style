// Manhwara's own patterns, the shelf and the detail screen (patterns step 2a), the bell's list and
// what the global search finds (step 2b): their checks as they stood in the kit's suites until they
// left the kit, each on the configurator's stage of its recipe (recipes/). Not run here: what they
// used (p, onStage, settled, eased, ok, alignAudit, report) is the suites' (kit/web/test/). At
// Manhwara's H5 carry, its own checks of its Home, series page, bell and search, measured on its
// screens (README.md). The parts these place are checked on their own stages in the kit, and stay so.
//
// configurator.test.mjs § 1 ran every built value of each option, one at a time, against the same
// state at the default, and checked the stage changed, no page error, every pair aligned: for
// these four, 'shelf', 'detail', 'bell' and 'global-search' in its list of parts (switch=pills,
// switch=menu, items=few; library=in; kind=rail, count=none, 3, 128; empty=recent-first, end=none,
// end=picker, recent=none, 5, 7).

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

// --- From configurator.test.mjs § 7f, the bell's stage (H5, items 5 and 20; patterns step 2b) ------
// The bell's list (H5, items 5 and 20: a pattern, a list in a layer in a panel): a panel 414 wide
// (400 inside), under the bell with its end at the bell's, 6 below it; beside the rail 6 past it,
// its foot at the bell's where there is no room below. Its heading 18 px 600, the count after it
// 18 px muted, figures of one width. Its rows rounded, a hairline over each, 66 high, 400 at most
// then the kit's bar, 12 kept for it; the cover 36 × 50 at radius 6, 14 before the title 14 px 600
// over its grey line 12 px muted; at the end the time 12 px faint beside the badge, 10 apart, the
// badge 8 from the row's end (the walk-through's item 4). Under the pointer the row one surface up, its end gone
// and Mark read in its place: 32, round, 8 from the end, saying what it does. See all the whole
// width, 40 high under a hairline, square, 13 px 600 muted, full ink under the pointer; the setting row
// 13 px. By the keys: Enter on the bell puts focus on the first row, Tab on its Mark read, shown;
// Enter there takes the row and its chapters away, focus on the next row. A row pressed opens it
// and closes the list, focus back on the bell. Nothing new: the empty line, faint, no count.
const bellAt = () => p.js(`JSON.stringify((() => {
    const tok = (v, prop = 'backgroundColor') => { const e = document.createElement('i'); e.style.background = v; e.style.color = v; document.body.append(e); const c = getComputedStyle(e)[prop]; e.remove(); return c; };
    const R = e => e.getBoundingClientRect(), S = e => getComputedStyle(e), n = Math.round;
    const bell = document.querySelector('[data-menu="bell-list"]'), l = document.querySelector('.hk-bell-list'), b = R(bell), r = R(l);
    const head = l.querySelector('.hk-list-title'), h2 = head.querySelector('h2'), count = head.querySelector('.hk-list-count');
    const rows = [...l.querySelectorAll('.hk-row')], row = rows[0], area = l.querySelector('.hk-scroll-area');
    const all = l.querySelector('.hk-see-all'), set = l.querySelector('.hk-setting-row'), empty = l.querySelector('.hk-empty');
    // Edges as drawn: the top bar's bell stands at a half pixel (60 high, a hairline under it), and
    // is painted on the whole pixel it rounds to.
    const out = { open: l.matches(':popover-open'), w: n(r.width), right: n(b.right) - n(r.right), below: n(r.top) - n(b.bottom), past: n(r.left) - n(R(document.querySelector('.hk-rail') ?? bell).right), foot: n(b.bottom) - n(r.bottom), top: n(r.top) - n(b.top),
        head: [S(h2).fontSize, S(h2).fontWeight, count ? [count.textContent, S(count).fontSize, S(count).color === tok('var(--text-muted)', 'color'), S(count).fontVariantNumeric].join() : 'none'].join(),
        rows: rows.length, said: document.getElementById('said').textContent, focus: document.activeElement.className, expanded: bell.getAttribute('aria-expanded'),
        bellName: bell.getAttribute('aria-label') ?? bell.textContent.trim(),
        all: all && [n(R(all).height), n(R(all).width), S(all).fontSize, S(all).fontWeight, S(all).borderTopLeftRadius, S(all).color === tok(all.matches(':hover') ? 'var(--text)' : 'var(--text-muted)', 'color'), S(all.parentElement).borderTopWidth === '1px' && S(all.parentElement).borderTopColor === tok('var(--hairline)', 'color')].join(),
        set: set && S(set).fontSize };
    if (empty) { const p = empty.querySelector('p'); Object.assign(out, { empty: [p.textContent, S(p).color === tok('var(--text-faint)', 'color'), S(p).textAlign, n(R(empty).height)].join() }); }
    if (row) {
        const pic = row.querySelector('.hk-picture'), [title, line] = row.querySelectorAll('.hk-row-text > span'), words = row.querySelector('.hk-row-end-words'), [time, badge] = words.children, act = row.querySelector('.hk-row-end-swap > button');
        Object.assign(out, { area: n(R(area).height), bar: !l.querySelector('hk-scrollbar').hidden, rowW: n(R(row).width), heights: [...new Set(rows.map(e => n(R(e).height)))].join(), apart: n(R(rows[1] ?? row).top - R(row).bottom),
            row: [S(row).borderRadius, S(row).borderTopWidth, S(row).backgroundColor === tok(row.matches(':hover') ? 'var(--surface-high)' : 'transparent')].join(),
            pic: [n(R(pic).width), n(R(pic).height), S(pic).borderRadius, n(R(title).left - R(pic).right)].join(),
            title: [S(title).fontSize, S(title).fontWeight, S(title).textOverflow, S(line).fontSize, S(line).color === tok('var(--text-muted)', 'color')].join(),
            end: [S(time).fontSize, S(time).color === tok('var(--text-faint)', 'color'), n(R(badge).left - R(time).right), n(R(row).right - R(badge).right)].join(),
            words: S(words).opacity, act: [S(act).opacity, n(R(act).width), n(R(act).height), S(act).borderRadius, n(R(row).right - R(act).right), act.dataset.tip].join() });
    }
    return out; })())`).then(JSON.parse);
const away = async () => { await p.mouse('mouseMoved', 5, 990, 'none'); await eased(); };
await onStage('', 1400, 'bell');
await p.click('[data-menu="bell-list"]'); await away();
const bellTop = await bellAt();
ok(bellTop.open && bellTop.expanded === 'true' && bellTop.w === 414 && bellTop.right === 0 && bellTop.below === 6 && bellTop.head === '18px,600,19,18px,true,tabular-nums'
    && bellTop.rows === 10 && bellTop.heights === '66' && bellTop.apart === 0 && bellTop.area === 400 && bellTop.bar && bellTop.rowW === 388,
    `bell stage, top bar: the list under the bell, its end at the bell's, 414 wide; its heading line; ten rows 66 high, none apart, 400 shown then the kit's bar, 12 kept for it (${JSON.stringify(bellTop)})`);
ok(bellTop.row === '8px,1px,true' && bellTop.pic === '36,50,6px,14' && bellTop.title === '14px,600,ellipsis,12px,true' && bellTop.end === '12px,true,10,8'
    && bellTop.words === '1' && bellTop.act.startsWith('0,32,32,') && bellTop.all === '40,412,13px,600,0px,true,true' && bellTop.set === '13px',
    `bell stage, top bar: a row rounded with a hairline over it, the cover 36 × 50, the title and its grey line, the time beside the badge at its end; Mark read unseen at rest; See all and the setting row at the foot (${JSON.stringify(bellTop)})`);
const firstRow = await p.js(`(r => { const b = r.getBoundingClientRect(); return [b.left + 100, b.top + 36]; })(document.querySelector('.hk-bell-list .hk-row'))`);
await p.mouse('mouseMoved', firstRow[0], firstRow[1], 'none'); await eased();
const bellHover = await bellAt();
ok(bellHover.row === '8px,1px,true' && bellHover.words === '0' && bellHover.act === '1,32,32,999px,8,Mark read: the chapters stay unread',
    `bell stage: under the pointer the row shaded, its end gone and Mark read in its place, round, 32, 8 from the end, saying what it does (${JSON.stringify(bellHover)})`);
const allAt = await p.js(`(r => { const b = r.getBoundingClientRect(); return [b.left + 30, b.top + 20]; })(document.querySelector('.hk-bell-list .hk-list-foot > .hk-see-all'))`);
await p.mouse('mouseMoved', allAt[0], allAt[1], 'none'); await eased();
const allHover = await p.js(`(a => getComputedStyle(a).backgroundColor === (e => { document.body.append(e); e.style.background = 'var(--hairline-strong)'; const c = getComputedStyle(e).backgroundColor; e.remove(); return c; })(document.createElement('i')))(document.querySelector('.hk-bell-list .hk-list-foot > .hk-see-all'))`);
const bellAll = await bellAt();
ok(allHover && bellAll.all.endsWith(',true,true'), `bell stage: See all under the pointer on the strong hairline, in full ink (${allHover}, ${bellAll.all})`);
await p.key('Escape'); await settled();
await p.js(`document.querySelector('[data-menu="bell-list"]').focus()`);
await p.key('Enter'); await away();
const byKey = await bellAt();
await p.key('Tab'); await eased();
const onAct = await bellAt();
await p.key('Enter'); await eased();
const actDone = await bellAt();
ok(byKey.focus === 'hk-row-main' && onAct.focus === 'hk-icon-button' && onAct.act.startsWith('1,') && onAct.words === '0'
    && actDone.rows === 9 && actDone.said === 'Marked read: Second Bell' && actDone.focus === 'hk-row-main' && actDone.bellName === 'New chapters, 16' && actDone.head.startsWith('18px,600,16,'),
    `bell stage, by the keys: Enter on the bell puts focus on the first row, Tab on its Mark read, shown; Enter there takes the row and its 3 chapters away, focus on the next row (${JSON.stringify({ byKey, onAct, actDone })})`);
await p.click('.hk-bell-list .hk-row .hk-row-main'); await settled();
const rowOpened = await bellAt();
ok(!rowOpened.open && rowOpened.said.startsWith('Opened: ') && rowOpened.expanded === 'false',
    `bell stage: a row pressed opens it and closes the list (${JSON.stringify(rowOpened)})`);
await onStage('count=none', 1400, 'bell');
await p.click('[data-menu="bell-list"]'); await away();
const bellNone = await bellAt();
ok(bellNone.open && bellNone.rows === 0 && bellNone.head === '18px,600,none' && bellNone.empty === 'You\'re up to date on everything you follow closely.,true,center,68' && bellNone.all.startsWith('40,412,'),
    `bell stage, nothing new: the empty line, faint and centred, no count in the heading line (${JSON.stringify(bellNone)})`);
await onStage('kind=rail', 1400, 'bell');
await p.click('[data-menu="bell-list"]'); await away();
const bellRail = await bellAt();
ok(bellRail.open && bellRail.past === 6 && bellRail.foot === 0 && bellRail.rows === 10 && bellRail.w === 414,
    `bell stage, rail: the list 6 past the rail, its foot at the bell's, with no room below its top (${JSON.stringify(bellRail)})`);

// --- From configurator.test.mjs § 7c, the global search's stage (H5, item 3; patterns step 2b) ---
// 7c. What the search popup finds (H5, item 3; the walk-through's item 4): empty, its groups under
// heading lines 44 high, the heading 14 px 600 in full ink at the rows' inset, the action at its own
// size, 32 high 14 px muted; the rows rounded, a hairline over each, 66 high with one grey line and
// 78 with two, the cover 36 × 50 radius 6 (the key
// model over them is checked on the shell's stage). Typed: the words marked in the accent, the foot
// 40 high under a hairline, the field naming no row (the app redraws them, so a choice left over
// shows only there); Enter with none chosen opens the first. Too short and nothing found say
// so in one faint line. As a picker, Enter presses the row's action; with nothing at the end the
// row is its link alone. While empty, each group whole or 5 in all, Recent first.
{
await onStage('', 1400, 'global-search');
await p.js(`document.head.insertAdjacentHTML('beforeend', '<style>#stage *, #stage *::before, #stage *::after, ::backdrop { transition: none !important; }</style>')`);
const inkOf = `const inkOf = n => { const d = document.createElement('i'); d.style.color = 'var(' + n + ')'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };`;
const foundNow = () => p.js(`JSON.stringify((() => { ${inkOf} const d = document.querySelector('.hk-search-popup'), i = d.querySelector('.hk-search > input'), rows = [...d.querySelectorAll('.hk-in-layer .hk-row')];
    const at = rows.findIndex(r => r.getAttribute('aria-selected') === 'true'), chosen = rows[at];
    return { open: d.matches(':modal'), field: document.activeElement === i, at, n: rows.length, shaded: rows.filter(r => getComputedStyle(r).backgroundColor !== 'rgba(0, 0, 0, 0)').length,
        hover: chosen ? getComputedStyle(chosen).backgroundColor === inkOf('--surface-high') : false, sign: rows.map(r => getComputedStyle(r, '::after').visibility === 'visible' ? 1 : 0).join(''),
        signLook: chosen ? (s => [s.height, s.borderTopWidth, s.fontSize, s.color === inkOf('--text-faint')].join())(getComputedStyle(chosen, '::after')) : '',
        named: chosen ? i.getAttribute('aria-activedescendant') === chosen.id : !i.hasAttribute('aria-activedescendant'), role: i.getAttribute('role'), expanded: i.getAttribute('aria-expanded'),
        ends: rows.map(r => Math.round(r.querySelector('.hk-row-end')?.getBoundingClientRect().right ?? 0)).join(), said: document.getElementById('said').textContent }; })())`).then(JSON.parse);
await p.click('.hk-opens'); await settled();
const empty = await p.js(`JSON.stringify((() => { ${inkOf} const d = document.querySelector('.hk-search-popup'), heads = [...d.querySelectorAll('.hk-group-head')], rows = [...d.querySelectorAll('.hk-in-layer .hk-row')];
    const h = heads[0], hs = getComputedStyle(h.firstElementChild), a = h.lastElementChild, as = getComputedStyle(a), pic = rows[0].querySelector('.hk-picture'), pr = pic.getBoundingClientRect();
    return { heads: heads.map(x => Math.round(x.getBoundingClientRect().height)).join(), heading: [hs.fontSize, hs.fontWeight, hs.color === inkOf('--text')].join(),
        inset: Math.round(h.firstElementChild.getBoundingClientRect().left - pr.left), action: [Math.round(a.getBoundingClientRect().height), as.fontSize, as.fontWeight, as.color === inkOf('--text-muted')].join(),
        rows: rows.map(r => Math.round(r.getBoundingClientRect().height) + '/' + r.querySelectorAll('.hk-row-text > *').length).join(), lines: rows.filter(r => parseFloat(getComputedStyle(r).borderTopWidth) > 0).length === rows.length,
        radius: getComputedStyle(rows[0]).borderTopLeftRadius, cover: [Math.round(pr.width), Math.round(pr.height), getComputedStyle(pic).borderTopLeftRadius].join(),
        signs: rows.filter(r => getComputedStyle(r, '::after').visibility === 'visible').length }; })())`).then(JSON.parse);
empty.gone = await p.js(`(() => { const b = document.querySelector('.hk-search-popup > .hk-in-layer'), html = b.innerHTML; b.innerHTML = ''; const gone = !b.checkVisibility(); b.innerHTML = html; return gone; })()`);
const emptyAudit = await p.js(alignAudit);
ok(emptyAudit.off.length === 0, `global search, what it finds empty: ${emptyAudit.compared} pairs aligned${emptyAudit.off.length ? '\n' + report(emptyAudit.off) : ''}`);
ok(empty.heads === '44,44' && empty.heading === '14px,600,true' && empty.inset === 0 && empty.action === '32,14px,400,true'
    && empty.rows.split(',').every(r => r === '66/2' || r === '78/3') && empty.rows.includes('78/3') && empty.lines && empty.radius === '8px' && empty.cover === '36,50,6px' && empty.signs === 0 && empty.gone,
    `global search, what it finds: heading lines 44, the heading 14 px 600 in full ink at the cover's inset, the action 32 high 14 px muted; rows 66 with one grey line, 78 with two, a hairline over each, radius 8; the cover 36 × 50 radius 6; no ↵ at rest; emptied, the body gone (${JSON.stringify(empty)})`);
// See all in Trending's heading line (item 6): the one look See all has, at its own size.
const seeAll = () => p.js(`(() => { ${inkOf} const a = document.querySelectorAll('.hk-search-popup .hk-group-head')[1].lastElementChild, s = getComputedStyle(a), i = a.querySelector('.hk-icon');
    const strong = (e => { e.style.background = 'var(--hairline-strong)'; document.body.append(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; })(document.createElement('i'));
    return [a.matches('a.hk-see-all[href]'), Math.round(a.getBoundingClientRect().height), s.fontSize, s.fontWeight, s.textDecorationLine, i ? Math.round(i.getBoundingClientRect().width) : 0,
        s.backgroundColor === 'rgba(0, 0, 0, 0)' ? 'none' : s.backgroundColor === strong ? 'strong' : s.backgroundColor, s.color === inkOf('--text-muted') ? 'muted' : s.color === inkOf('--text') ? 'full' : s.color].join(); })()`);
const seeAllCalm = await seeAll();
const seeAllAt = await p.js(`JSON.stringify((() => { const r = document.querySelectorAll('.hk-search-popup .hk-group-head')[1].lastElementChild.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })())`).then(JSON.parse);
await p.mouse('mouseMoved', seeAllAt.x, seeAllAt.y, 'none'); await settled();
const seeAllOver = await seeAll();
await p.mouse('mouseMoved', 5, 5, 'none'); await settled();
ok(seeAllCalm === 'true,32,14px,400,none,14,none,muted' && seeAllOver === 'true,32,14px,400,none,14,strong,full',
    `global search, See all in its heading line: a real link, 32 high, 14 px in the muted grey, › 14, never underlined; under the pointer the strong hairline and full ink (${seeAllCalm} | ${seeAllOver})`);
for (const k of 'moon') await p.key(k);
await settled();
const typed = { ...(await foundNow()), ...(await p.js(`JSON.stringify((() => { ${inkOf} const d = document.querySelector('.hk-search-popup'), m = d.querySelector('.hk-in-layer .hk-row mark'), f = d.querySelector('.hk-list-foot > a');
    if (!f) return { mark: '', foot: 'none', footWide: false };
    const fs = getComputedStyle(f.parentElement);
    return { mark: m ? [m.textContent, getComputedStyle(m).color === inkOf('--accent'), getComputedStyle(m).backgroundColor].join() : '', foot: [Math.round(f.getBoundingClientRect().height), fs.borderTopWidth, fs.borderTopColor === inkOf('--hairline'), f.textContent].join(),
        footWide: Math.round(f.getBoundingClientRect().width) === Math.round(d.querySelector(':scope > .hk-in-layer').clientWidth) }; })())`).then(JSON.parse)) };
const typedAudit = await p.js(alignAudit);
ok(typedAudit.off.length === 0, `global search, typed: ${typedAudit.compared} pairs aligned${typedAudit.off.length ? '\n' + report(typedAudit.off) : ''}`);
await p.key('Enter'); await settled();
const entered = await foundNow();
ok(typed.at === -1 && typed.named && typed.n === 2 && typed.mark === 'Moon,true,rgba(0, 0, 0, 0)' && typed.foot === '40,1px,true,2 results · Open with filter' && typed.footWide
    && !entered.open && entered.said === 'Opened: Under the Ninth Moon',
    `global search, typed: none chosen again, the field naming none (the rows redrawn, its old one gone), the words marked in the accent with no ground, the foot 40 high the whole width under a hairline; Enter with none chosen opens the first (${JSON.stringify({ typed, entered })})`);
await p.click('.hk-opens'); await settled();
await p.js(`(() => { const i = document.querySelector('.hk-search-popup .hk-search > input'); i.value = 'm'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await settled();
const note = () => p.js(`JSON.stringify((() => { ${inkOf} const n = document.querySelector('.hk-search-popup .hk-empty > p'), l = n?.closest('.hk-in-layer');
    const mid = e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; }, words = document.createRange(); if (n) words.selectNodeContents(n);
    return n ? [n.textContent, Math.abs(mid(words) - mid(l)) < 1 ? 'centred' : 'off', getComputedStyle(n).color === inkOf('--text-faint')].join() : ''; })())`).then(JSON.parse);
const short = { note: await note(), ...(await foundNow()) };
await p.key('z'); await p.key('z'); await settled();
const nothing = { note: await note(), ...(await foundNow()) };
await p.key('Enter'); await settled();
const enterNothing = await foundNow();
ok(short.note === 'Type two letters or more,centred,true' && short.n === 0 && short.expanded === 'false' && nothing.note === 'Nothing found for “mzz”,centred,true' && enterNothing.open,
    `global search: too short and nothing found each the list's empty line, one faint line centred, the field no longer expanded; Enter with nothing found does nothing (${JSON.stringify({ short, nothing, enterNothing })})`);
await onStage('end=picker', 1400, 'global-search');
await p.js(`document.head.insertAdjacentHTML('beforeend', '<style>#stage *, #stage *::before, #stage *::after, ::backdrop { transition: none !important; }</style>')`);
await p.click('.hk-opens'); await settled();
const picker = await p.js(`JSON.stringify([...document.querySelectorAll('.hk-search-popup .hk-in-layer .hk-row')].map(r => r.querySelector('.hk-row-main').localName + ':' + r.querySelectorAll('[data-hk-act]').length).join())`).then(JSON.parse);
await p.key('ArrowDown'); await p.key('ArrowDown'); await p.key('Enter'); await settled();
const picked = await foundNow();
ok(picker.split(',').every(r => r === 'div:1') && !picked.open && picked.said === 'Download: Cinder Path',
    `global search, as a picker: each row's main no link and one action; Enter presses the chosen row's (${JSON.stringify({ picker, picked })})`);

// Nothing at the row's end: the row its link alone, as high as with an end, the ↵ still at its end
// once chosen; Enter opens it.
await onStage('end=none', 1400, 'global-search');
await p.js(`document.head.insertAdjacentHTML('beforeend', '<style>#stage *, #stage *::before, #stage *::after, ::backdrop { transition: none !important; }</style>')`);
await p.click('.hk-opens'); await settled();
const bare = await p.js(`JSON.stringify((() => { const rows = [...document.querySelectorAll('.hk-search-popup .hk-in-layer .hk-row')];
    return { ends: rows.filter(r => r.querySelector('.hk-row-end')).length, links: rows.filter(r => r.querySelector('a.hk-row-main')).length, n: rows.length,
        rows: rows.map(r => Math.round(r.getBoundingClientRect().height)).join() }; })())`).then(JSON.parse);
const bareAudit = await p.js(alignAudit);
await p.key('ArrowDown'); await settled();
const bareChosen = await foundNow();
await p.key('Enter'); await settled();
const bareOpened = await foundNow();
ok(bare.ends === 0 && bare.links === bare.n && bare.n > 0 && bare.rows.split(',').every(h => h === '66' || h === '78') && bareAudit.off.length === 0
    && bareChosen.at === 0 && bareChosen.sign.startsWith('1') && !bareOpened.open && /^Opened: /.test(bareOpened.said),
    `global search, nothing at the end: each row its link alone, 66 or 78 high; chosen, its ↵ shown; Enter opens it; ${bareAudit.compared} pairs aligned (${JSON.stringify({ bare, bareChosen, bareOpened })})`
    + (bareAudit.off.length ? '\n' + report(bareAudit.off) : ''));

// While empty: each group whole, or 5 in all, Recent first, a group with none gone with its heading.
// The stage's Recent sets how many were searched lately; Clear empties them.
const groupsOf = `JSON.stringify([...document.querySelectorAll('.hk-search-popup .hk-group')].map(g => (document.getElementById(g.getAttribute('aria-labelledby'))?.textContent ?? '?') + ':' + g.querySelectorAll('.hk-row').length).join()
    + '|' + document.querySelectorAll('.hk-search-popup .hk-group-head').length)`;
const emptyOf = async picked => { await onStage(picked, 1400, 'global-search'); await p.click('.hk-opens'); await settled(); return p.js(groupsOf).then(JSON.parse); };
const whole = { none: await emptyOf('recent=none'), two: await emptyOf(''), seven: await emptyOf('recent=7') };
const first = { none: await emptyOf('empty=recent-first&recent=none'), two: await emptyOf('empty=recent-first'), five: await emptyOf('empty=recent-first&recent=5'), seven: await emptyOf('empty=recent-first&recent=7') };
await p.click('.hk-search-popup [data-clear]'); await settled();
first.cleared = await p.js(groupsOf).then(JSON.parse);
const T = 'Trending on Asura';
ok(whole.none === `${T}:5|1` && whole.two === `Recent:2,${T}:5|2` && whole.seven === `Recent:7,${T}:5|2`
    && first.none === `${T}:5|1` && first.two === `Recent:2,${T}:3|2` && first.five === 'Recent:5|1' && first.seven === 'Recent:5|1' && first.cleared === `${T}:5|1`,
    `global search, while empty: each group whole; or 5 in all, Recent first, Trending the rest, a group with none gone with its heading, Clear giving Trending its 5 (${JSON.stringify({ whole, first })})`);
}
