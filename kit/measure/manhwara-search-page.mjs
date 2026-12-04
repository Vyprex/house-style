// Drives Manhwara's search page (the search's second pass, INTERFACE.md *The tools' lines*, with the
// wide screen the owner agreed in the twenty-fifth session; the house-kit branch's looks carried onto
// main, whose list top stands with no .hk-list round the list and whose rarer filters start with
// Tags) as the owner would, and reads what each step promises: the top bar's contents in the
// screen's column; the heading and the view switch on one middle; one tools line, the field first
// and filling, the common filters, the rarer ones joining it as it widens (Tags from a line of 1180,
// Length 1336, Started 1492, Creator 1648, Hide bookmarked 1764, the field kept at 320 or more),
// More after them while any is
// left in its panel, the sort at the line's end and outlined as the chips, no Clear filters; a
// banner's credits and tags in a column of 380 before its end from a list of 1100, a third line
// below that, names and tags in full ink, accent and underlined under the pointer; Bookmark a pill as wide as the status
// pickers; typed words refining the results, marked, the rows faint until the answer, and kept in
// the address with no step of history; More's panel holding the rest, its badge counting those
// set; covers, the title in the accent and the picture larger with the pointer on the chip over
// it, no tooltip (the library's neither), the chapters and status a grey line 4 under the title's
// last line however many it takes, a
// one-line title starting at its top as a two-line one does (the library's too), none past two; the
// sort; a genre link searching by it without opening the series. Prints one line
// a step and every error. Run it at 1536, 1400, 1250 and 1000 to see each joining.
// Usage: node kit/measure/manhwara-search-page.mjs <Manhwara folder> [width] [picture folder]
// (its web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400', shots] = process.argv.slice(2);
if (!folder) { console.error('usage: manhwara-search-page.mjs <Manhwara folder> [width] [picture folder]'); process.exit(2); }
const width = Number(w);
const page = await launch({ width, height: 1000 });
const base = pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href;
await page.open(base + '#screen=search&q=the', 2000);

let failed = 0;
const say = (ok, what, got) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + JSON.stringify(got)}`); };
const box = sel => page.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), mid: +(r.y + r.height / 2).toFixed(1) }; })()`);
const text = sel => page.js(`document.querySelector(${JSON.stringify(sel)})?.textContent.trim() ?? null`);
const count = sel => page.js(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
const colour = sel => page.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e && getComputedStyle(e).color; })()`);
/** A token's colour as the page resolves it. */
const token = name => page.js(`(() => { const p = document.createElement('span'); p.style.color = 'var(${name})'; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`);
const hover = async sel => { const at = await page.centre(sel); if (at) await page.mouse('mouseMoved', at.x, at.y, 'none'); await wait(250); };
const shot = async name => { if (shots) await page.shot(join(shots, `${name}-${width}.png`)); };
/** The covers' titles under `sel`: where each one's words start below its top, and in how many lines. */
const titles = sel => page.js(`(() => [...document.querySelectorAll(${JSON.stringify(sel + ' .hk-cover-title')})].map(t => {
    const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.textContent ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
    const r = document.createRange(); r.selectNodeContents(w.nextNode());
    // The lines shown: the words' height, or the link's where the clamp stands on the link.
    const shown = Math.min((t.firstElementChild ?? t).getBoundingClientRect().height, t.clientHeight);
    return { at: +(r.getClientRects()[0].top - t.getBoundingClientRect().top).toFixed(1), lines: Math.round(shown / parseFloat(getComputedStyle(t).lineHeight)) }; }))()`);
/** Every title's words at one height, whether it takes one line or two, and none past two. */
const titlesAlike = (all) => { const at = all.map(t => t.at), lines = new Set(all.map(t => t.lines));
    return { ok: all.length > 0 && lines.has(1) && lines.has(2) && Math.max(...at) - Math.min(...at) < 0.5 && Math.max(...lines) <= 2, got: { titles: all.length, at: [...new Set(at)], lines: [...lines] } }; };
const type = async word => { for (const ch of word) { await page.key(ch); await wait(40); } };

// The top bar: its contents in the screen's column once the window is wider than it, 20 in before.
const listBox = await box('.search-page .hk-list-top');
const brand = await box('.hk-topbar .hk-topbar-start'), topEnd = await box('.hk-topbar .hk-topbar-end');
say(width > 1480 ? brand?.x === listBox?.x && topEnd?.r === listBox?.r : brand?.x === 20,
    width > 1480 ? 'the top bar in the screen\'s column' : 'the top bar 20 in', { brand: brand?.x, end: topEnd?.r, list: [listBox?.x, listBox?.r] });

// The top: the heading Search with its count, the view switch on the heading's middle.
say(await text('.search-page .hk-title') === 'Search', 'the heading is Search', await text('.search-page .hk-title'));
const title = await box('.search-page .hk-list-title'), views = await box('.search-page .hk-list-top > hk-segmented.hk-end');
say(views && Math.abs(views.mid - title.mid) <= 1, 'the view switch on the heading line\'s middle', { title: title?.mid, views: views?.mid });
say(await count('.search-page hk-segmented.hk-end > button') === 2, 'two views, banners and covers, no rows');

// One tools line: the field first, filling; Status, Type, Genres; the rarer filters joining as the
// line widens; More while any is left; the sort last, at the line's end; no Clear filters.
const rarer = [['Tags', 1180], ['Length', 1336], ['Started', 1492], ['Creator', 1648], ['Hide bookmarked', 1764]];
const more = 'hk-filter[menu="search-more"]';
const joined = rarer.filter(([, from]) => listBox.w >= from).map(([name]) => name);
const left = rarer.map(([name]) => name).filter(n => !joined.includes(n));
say(await count('.search-page .hk-list-tools') === 1, 'one tools line', await count('.search-page .hk-list-tools'));
const line = await page.js(`[...document.querySelector('.search-page .hk-list-tools').children].map(c => {
    const r = c.getBoundingClientRect(); return { name: c.matches('.hk-search') ? 'field' : c.matches('.hk-sort-group') ? 'sort' : c.matches(${JSON.stringify(more)}) ? 'More'
        : c.getAttribute('label') ?? c.textContent.trim(), quiet: c.matches('.hk-button.quiet'), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right) }; })`);
const want = ['field', 'Status', 'Type', 'Genres', ...joined, ...(left.length ? ['More'] : []), 'sort'];
say(line.map(c => c.name).join('|') === want.join('|'), `at a line of ${listBox.w}: ${want.join(', ')}`, line.map(c => c.name));
say(new Set(line.map(c => c.y)).size === 1, 'all on one line', line.map(c => c.y));
say(line.every(c => c.h === 32), 'each 32 high', line.map(c => c.h));
say(!line.some(c => c.quiet), 'no Clear filters on the line');
const filters = line.filter(c => !['field', 'sort', 'More'].includes(c.name));
say(filters.every(c => c.w === 148), 'the filters 148 wide', filters.map(c => c.w));
const field = line.find(c => c.name === 'field');
say(!joined.length || field?.w >= 320, 'the field 320 wide at least while a filter has joined', field?.w);
say(line.at(-1)?.r === listBox.r, 'the sort at the line\'s end', { sort: line.at(-1)?.r, list: listBox.r });
// The sort outlined as the chips are (.hk-outlined, the owner's pick), as everything else on its line.
const outline = await page.js(`(() => { const s = getComputedStyle(document.querySelector('.search-page .hk-sort-group > .hk-sort-menu:not(.hk-sort-room)')),
    c = getComputedStyle(document.querySelector('.search-page hk-filter[menu="search-status"] > .hk-chip')); return [s.borderTopWidth, s.borderTopColor === c.borderTopColor, s.borderRadius === c.borderRadius]; })()`);
say(outline.join() === '1px,true,true', 'the sort outlined as the chips', outline);
const moreChip = line.find(c => c.name === 'More');
say(left.length ? moreChip?.w === 32 : !moreChip, left.length ? 'More 32 square' : 'no More, its filters all on the line', moreChip);

// The results as banners, the typed words marked.
const banners = await count('.search-page .hk-card-list > .hk-card');
say(banners > 0, 'banners shown', banners);
say(await count('.search-page .hk-card .hk-row-text > :first-child mark') > 0, 'the typed words marked in titles');
const card = await box('.search-page .hk-card');
say(card?.h >= 116, 'a banner 116 high at least', card?.h);

// A banner's credits and tags (.result-more: the makers, .creators, over the type and genres,
// .result-genres): a column of 380 before its end from a list of 1100, a third line below. The
// genres are plain words until the pointer or the keys reach the card, then each a link.
const wide = listBox.w >= 1100;
const parts = await page.js(`[...document.querySelector('.search-page .hk-card').children].map(c => c.className)`);
const textLines = await count('.search-page .hk-card .hk-row-text > *') / banners;
await hover('.search-page .hk-card .hk-row-text > .result-open');
if (wide) {
    say(parts.join('|') === 'hk-card-art|hk-picture result-open|hk-row-text|result-more|result-end', 'a column of credits before the end', parts);
    const column = await box('.search-page .hk-card > .result-more'), end = await box('.search-page .hk-card > .result-end');
    say(column?.w === 380, 'the column 380 wide', column?.w);
    say(textLines === 2, 'the title and one grey line beside it', textLines);
    const by = await box('.search-page .hk-card > .result-more > .creators');
    say(by && by.h <= 20, 'the credits one line', by?.h);
    const tags = await page.js(`[...(document.querySelector('.search-page .hk-card > .result-more > .result-genres')?.children ?? [])].map(t => { const r = t.getBoundingClientRect(); return { x: r.x, r: r.right, y: Math.round(r.y) }; })`);
    say(tags.length > 1 && tags[1].y === tags[0].y && Math.round(tags[1].x - tags[0].r) === 12, 'the tags 12 apart', tags.slice(0, 2));
    say(by && tags.length && tags[0].y > by.y, 'the tags under the credits', { by: by?.y, tags: tags[0]?.y });
    say(column && end && column.r < end.x, 'the column before the end', { column: column?.r, end: end?.x });
} else {
    say(parts.join('|') === 'hk-card-art|hk-picture result-open|hk-row-text|result-end', 'no column of credits', parts);
    say(textLines === 3, 'the title and two grey lines', textLines);
    say(await count('.search-page .hk-card .hk-row-text > .result-more') === banners, 'the credits and tags the third line');
}
const credits = '.search-page .hk-card .result-more';
say(!(await text(`${credits} .result-genres`))?.includes(','), 'the tags without commas', await text(`${credits} .result-genres`));
const ink = await token('--text'), accent = await token('--accent');
say(await colour(`${credits} .creators .creator`) === ink, 'the names in full ink', await colour(`${credits} .creators .creator`));
say(await colour(`${credits} .result-genres .tag-link`) === ink, 'the tags in full ink, as the names, so they show as links', await colour(`${credits} .result-genres .tag-link`));
await hover(`${credits} .result-genres .tag-link`);
const hovered = await page.js(`(() => { const e = document.querySelector(${JSON.stringify(credits + ' .result-genres .tag-link')}); if (!e) return {}; const s = getComputedStyle(e); return { color: s.color, line: s.textDecorationLine }; })()`);
say(hovered.color === accent && hovered.line === 'underline', 'a tag accent and underlined under the pointer', hovered);
await hover(`${credits} .creators .creator`);
say(await colour(`${credits} .creators .creator`) === accent, 'a name accent under the pointer', await colour(`${credits} .creators .creator`));
await page.mouse('mouseMoved', 1, 1, 'none');

// Bookmark: a pill as wide as the status pickers.
const add = await page.js(`(() => { const e = document.querySelector('.search-page .hk-card .result-add'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), radius: parseFloat(getComputedStyle(e).borderTopLeftRadius) }; })()`);
const pill = await box('.search-page .hk-card .result-end .status-pill');
say(add?.w === 128 && add.radius >= add.h / 2, 'Bookmark a pill 128 wide', add);
say(pill && add && pill.w === add.w && pill.h === add.h, 'as wide and high as a status picker', { pill, add });
await shot('1-banners');

// Typing on: the rows faint while the answer comes, then fewer, still marked; the words in the
// address, no step of history, the field kept.
const before = await text('.search-page .hk-list-count');
const steps = await page.js('history.length');
await page.click('.search-page .hk-search.hk-fill input');
await page.js(`(() => { const i = document.querySelector('.search-page .hk-search.hk-fill input'); i.setSelectionRange(i.value.length, i.value.length); })()`);
await type(' k');
await wait(60);
// Faint is the list's class stale (.search-results.stale), the answer not yet in.
const stale = `document.querySelector('.search-page .search-results')?.classList.contains('stale') ?? null`;
const busy = await page.js(stale);
await wait(1200);
const after = await text('.search-page .hk-list-count');
say(await page.js(`document.querySelector('.search-page .hk-search.hk-fill input').value`) === 'the k', 'the words kept in the field', await page.js(`document.querySelector('.search-page .hk-search.hk-fill input').value`));
say(after !== before && /series$/.test(after), 'the results refined', { before, after, busyWhileTyping: busy });
say(await page.js(stale) === false, 'not faint once answered');
const hash = await page.js('location.hash');
say(new URLSearchParams(hash.slice(1)).get('q') === 'the k', 'the typed words in the address', hash);
say(await page.js('history.length') === steps, 'no step of history for them', { before: steps, after: await page.js('history.length') });
say(await page.js(`document.activeElement === document.querySelector('.search-page .hk-search.hk-fill input')`), 'the field still focused');

// One letter left: the page browses, it does not empty.
await page.click('.search-page .hk-search.hk-fill .hk-search-clear');
await wait(800);
await type('t');
await wait(800);
say(await count('.search-page .hk-card') > 0, 'one letter browses, the list never empties', await text('.search-page .hk-list-count'));
say(await text('.search-page .hk-sort-menu .hk-fit-shown') === 'Trending', 'with no search the sort is Trending', await text('.search-page .hk-sort-menu .hk-fit-shown'));
await type('he');
await wait(900);
say(await text('.search-page .hk-sort-menu .hk-fit-shown') === 'Best match', 'with words the sort is Best match', await text('.search-page .hk-sort-menu .hk-fit-shown'));

// More: its panel holding what has not joined, in the order Tags, Length, Started, Creator, Hide
// bookmarked. Hide bookmarked pressed, then Creator picked, wherever each stands; More's badge
// counts those in it.
const where = name => (left.includes(name) ? '#search-more' : '.search-page .hk-list-tools');
const badge = () => page.js(`(() => { const b = document.querySelector('.search-page ${more} .hk-badge'); return b && !b.hidden ? b.textContent.trim() : null; })()`);
if (left.length) {
    await page.click(`.search-page ${more} > .hk-chip`);
    await wait(400);
    const panel = await page.js(`(() => { const p = document.getElementById('search-more'); return { open: p.matches(':popover-open'), chips: [...p.children].map(c => c.getAttribute('label') ?? c.textContent.trim()) }; })()`);
    say(panel.open && panel.chips.join('|') === left.join('|'), 'More opens its panel of the filters left', panel);
    const panelBox = await box('#search-more');
    say(panelBox && Math.abs(panelBox.r - (moreChip.x + moreChip.w)) <= 1, 'the panel opens end-aligned under More', { panel: panelBox?.r, more: moreChip.x + moreChip.w });
    await shot('2-more');
}
const inPanel = name => left.includes(name);
const openPanel = async () => {
    if (await page.js(`document.getElementById('search-more')?.matches(':popover-open') ?? false`)) return;
    await page.click(`.search-page ${more} > .hk-chip`); await wait(400);
};
const shownBefore = await count('.search-page .hk-card');
if (inPanel('Hide bookmarked')) await openPanel();
await page.click(`${where('Hide bookmarked')} hk-chips > button`);
// A filter changed is a query the shown rows cannot narrow to: they stay, faint, until the answer.
await wait(220);
const faint = await page.js(`(() => { const h = document.querySelector('.search-page .search-results'); return { busy: h?.classList.contains('stale'), opacity: h && getComputedStyle(h).opacity }; })()`);
say(faint.busy === true && +faint.opacity <= 0.55, 'the last results kept faint while the answer comes', faint);
await wait(700);
const counted = () => left.filter(n => n === 'Hide bookmarked' || n === 'Creator').length;
say(inPanel('Hide bookmarked') ? await badge() === '1' : await badge() === null, inPanel('Hide bookmarked') ? 'Hide bookmarked counted on More' : 'Hide bookmarked, on the line, not counted on More', await badge());
say(await count('.search-page .hk-card') < shownBefore, 'the library\'s series hidden', { before: shownBefore, after: await count('.search-page .hk-card') });
if (inPanel('Hide bookmarked')) say(await page.js(`document.getElementById('search-more').matches(':popover-open')`), 'the panel stays open after a chip');
if (inPanel('Creator')) await openPanel();
await page.click(`${where('Creator')} hk-filter[label="Creator"] > .hk-chip`);
await wait(400);
say(await page.js(`document.getElementById('search-creator').matches(':popover-open')`), inPanel('Creator') ? 'Creator\'s menu opens over the panel' : 'Creator\'s menu opens');
await type('an');
await wait(300);
const name = await text('#search-creator .hk-menu-list > button');
await page.click('#search-creator .hk-menu-list > button');
await wait(900);
say(String(counted() || '') === (await badge() ?? ''), 'More counts the set filters in its panel', { badge: await badge(), want: counted() });
say((await text(`${where('Creator')} hk-filter[label="Creator"] > .hk-chip`))?.startsWith(name?.replace(/\d+$/, '')), 'the Creator chip shows the name', { chip: await text(`${where('Creator')} hk-filter[label="Creator"] > .hk-chip`), name });
await shot('3-creator');
for (let i = 0; i < 2; i++) { await page.key('Escape'); await wait(300); }
say(!(await page.js(`document.getElementById('search-more')?.matches(':popover-open') ?? false`)), 'Esc closes the menu, then the panel');

// Each filter cleared where it stands: the badge goes.
if (inPanel('Creator')) await openPanel();
await page.click(`${where('Creator')} hk-filter[label="Creator"] > .hk-filter-clear`);
await wait(500);
if (inPanel('Hide bookmarked')) await openPanel();
await page.click(`${where('Hide bookmarked')} hk-chips > button`);
await wait(900);
for (let i = 0; i < 2; i++) { await page.key('Escape'); await wait(200); }
say(await badge() === null, 'each filter cleared, More\'s badge gone', await badge());

// The sort: Rating, highest first.
await page.click('.search-page .hk-sort-menu');
await wait(400);
await page.click('#search-sort [data-value="rating"]');
await wait(900);
const ratings = await page.js(`[...document.querySelectorAll('.search-page .hk-card .result-rating')].slice(0, 5).map(r => +r.textContent)`);
say(ratings.length > 1 && ratings.every((r, i) => !i || r <= ratings[i - 1]), 'Rating sorts highest first', ratings);

// Covers: the grid, the title marked, the control across the cover.
await page.click('.search-page hk-segmented.hk-end > button[data-value="covers"]');
await wait(600);
const covers = await count('.search-page .hk-cover-grid > .hk-cover-card');
say(covers > 0 && await count('.search-page .hk-card') === 0, 'covers in place of banners', covers);
// A cover's status on the cover as Home's: a chip 7 in from its top left, 20 high, in the status's
// colour for a series in the library, a Bookmark chip on another only under the pointer; each
// opens the statuses, under "Bookmark as" for one not in the library. Nothing under the title.
say(await count('.search-page .hk-cover-card > .result-end') === 0, 'nothing under a cover\'s title', await count('.search-page .hk-cover-card > .result-end'));
const chipOf = card => page.js(`(() => { const c = document.querySelector(${JSON.stringify(card)}); if (!c) return null;
    const art = c.querySelector('.hk-cover').getBoundingClientRect(), k = c.querySelector('.hk-cover .tile-corner'), m = k?.querySelector('.mark-chip');
    if (!m) return { none: true }; const r = m.getBoundingClientRect();
    return { dx: Math.round(r.x - art.x), dy: Math.round(r.y - art.y), h: Math.round(r.height), font: getComputedStyle(m).fontSize, shown: getComputedStyle(k).opacity, text: m.textContent.trim() }; })()`);
const mine = '.search-page .hk-cover-card:has(.tile-corner:not(.tile-hover))';
const theirs = '.search-page .hk-cover-card:has(.tile-corner.tile-hover)';
const mineChip = await chipOf(mine);
say(mineChip && mineChip.dx === 7 && mineChip.dy === 7 && mineChip.h === 20 && mineChip.font === '11px' && mineChip.shown === '1' && !!mineChip.text,
    'a series in the library: its status a chip on the cover, as Home\'s', mineChip);
const theirChip = await chipOf(theirs);
say(theirChip && theirChip.dx === 7 && theirChip.dy === 7 && theirChip.shown === '0', 'another: no chip until the pointer is over it', theirChip);
await hover(`${theirs} .cover-open, ${theirs} .hk-cover-picture`);
await wait(300);
const hoveredChip = await chipOf(theirs);
say(hoveredChip?.shown === '1' && hoveredChip.text === 'Bookmark', 'under the pointer, a Bookmark chip', hoveredChip);
// The pointer on the chip, over the picture: the cover still under it, its title in the accent and
// its picture a little larger.
await hover(`${theirs} .tile-corner .mark-chip`);
await wait(300);
const overChip = await page.js(`(() => { const c = document.querySelector(${JSON.stringify(theirs)});
    return { title: getComputedStyle(c.querySelector('.hk-cover-title')).color, scale: new DOMMatrix(getComputedStyle(c.querySelector('.hk-cover-picture > img')).transform).a }; })()`);
say(overChip.title === await token('--accent') && overChip.scale > 1.02, 'the pointer on the chip: the title still in the accent, the picture larger', overChip);
// No tooltip on a cover: its title is under it already.
const tipped = await count('.search-page .hk-cover-card :is(.hk-cover-picture, .hk-cover-title):is([data-tip], [title])');
say(tipped === 0, 'no tooltip on a cover\'s picture or title', tipped);
// Its chapters and release status a grey line under the title, 4 below it, as the banners say them.
const facts = await page.js(`(() => { const c = document.querySelector('.search-page .hk-cover-card'), f = c.querySelector(':scope > .search-cover-facts'); if (!f) return null; const s = getComputedStyle(f);
    return { text: f.textContent.trim(), colour: s.color, size: s.fontSize, below: +(f.getBoundingClientRect().top - c.querySelector('.hk-cover-title').getBoundingClientRect().bottom).toFixed(1) }; })()`);
say(facts && /^\d+ chapters · [A-Z][a-z]+( [a-z]+)*$/.test(facts.text) && facts.colour === await token('--text-muted') && facts.size === '13px' && Math.abs(facts.below - 4) < 0.5,
    'a cover\'s chapters and status a grey line 4 under its title', facts);
// A one-line title starts where a two-line one beside it does, at its top (a button centres it).
const searchTitles = titlesAlike(await titles('.search-page .hk-cover-card'));
say(searchTitles.ok, 'the covers\' titles start at their top, one line or two, none past two', searchTitles.got);
// The grey line follows the title, 4 under its last line, whether it takes one line or two (the
// owner's choice, thirtieth session): no empty line under a one-line title. The last line's foot
// is the clamped box's: the span's where it takes the clamp (a button title), else the link's,
// whose inline span ends short of its line box by the line height's half-leading. Box edges as
// fractions, as clientHeight rounds a 36.38 two-line title to 36.
const followed = await page.js(`[...new Set([...document.querySelectorAll('.search-page .hk-cover-card')].map(c => {
    const t = c.querySelector('.hk-cover-title'), s = t.querySelector(':scope > span'), clamped = s && getComputedStyle(s).display !== 'inline' ? s : t;
    return +(c.querySelector(':scope > .search-cover-facts').getBoundingClientRect().top - Math.min(clamped.getBoundingClientRect().bottom,
        t.getBoundingClientRect().bottom)).toFixed(1); }))]`);
say(followed.length === 1 && Math.abs(followed[0] - 4) < 0.5, 'every cover\'s grey line 4 under its title\'s last line, one line or two', followed);
await page.click(`${theirs} .tile-corner .popover-button`);
await wait(300);
say(await text(`${theirs} .popover-panel .menu-head`) === 'Bookmark as', 'Bookmark opens the statuses under Bookmark as', await text(`${theirs} .popover-panel .menu-head`));
await shot('4-covers');
await page.key('Escape');
await wait(200);
await page.mouse('mouseMoved', 1, 1, 'none');
await page.click('.search-page hk-segmented.hk-end > button[data-value="banners"]');
await wait(600);

// The words kept on a reload, from the address.
await page.click('.search-page .hk-search.hk-fill input');
await page.js(`(() => { const i = document.querySelector('.search-page .hk-search.hk-fill input'); i.setSelectionRange(i.value.length, i.value.length); })()`);
await type(' k');
await wait(900);
await page.reload(1500);
say(await page.js(`document.querySelector('.search-page .hk-search.hk-fill input')?.value`) === 'the k','a reload keeps the typed words', await page.js(`document.querySelector('.search-page .hk-search.hk-fill input')?.value`));

// A genre link searches by it and does not open the series (a link once the pointer is on its card).
await hover('.search-page .hk-card .hk-row-text > .result-open');
await page.click('.search-page .hk-card .result-genres .tag-link:last-child');
await wait(1200);
const genreHash = await page.js('location.hash');
say(/screen=search/.test(genreHash) && /genre=/.test(genreHash), 'a genre link searches by it', genreHash);
say(await count('.search-page hk-filter[label="Genres"][set]') === 1, 'the Genres chip set', await text('.search-page hk-filter[label="Genres"] > .hk-chip'));

// The library's covers: no tooltip there either.
await page.js(`location.hash = '#screen=library'`);
await wait(1200);
await page.click('main button[aria-label="Covers"]');
await wait(600);
const libraryCovers = await count('.hk-cover-grid > .hk-cover-card'), libraryTipped = await count('.hk-cover-card :is(.hk-cover-picture, .hk-cover-title):is([data-tip], [title])');
say(libraryCovers > 0 && libraryTipped === 0, 'the library\'s covers: no tooltip on a picture or title', { covers: libraryCovers, tipped: libraryTipped });
const libraryTitles = titlesAlike(await titles('.hk-cover-grid > .hk-cover-card'));
say(libraryTitles.ok, 'the library\'s titles start at their top, one line or two, none past two', libraryTitles.got);

say(page.errors.length === 0, 'no error thrown', page.errors);
await page.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
