// Drives Manhwara's search page on its house-kit branch (the search's second pass, INTERFACE.md
// *The tools' lines*) as the owner would, and reads what each step promises: the heading and the
// view switch on one middle; the field first, filling its line, the common filters, More last on
// it; Clear filters and the sort on a line under it, 8 below; typed words refining the results,
// marked, the rows faint until the answer; More's panel holding Creator, Length, Added and Hide
// bookmarked, its badge counting those set; Clear filters emptying the badge; covers; the sort;
// a genre link searching by it without opening the series. Prints one line a step and every error.
// Usage: node kit/measure/manhwara-search-page.mjs <Manhwara folder> [width] [picture folder]
// (its web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400', shots] = process.argv.slice(2);
if (!folder) { console.error('usage: manhwara-search-page.mjs <Manhwara folder> [width] [picture folder]'); process.exit(2); }
const page = await launch({ width: Number(w), height: 1000 });
const base = pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href;
await page.open(base + '#screen=search&q=the', 2000);

let failed = 0;
const say = (ok, what, got) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + JSON.stringify(got)}`); };
const box = sel => page.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), mid: +(r.y + r.height / 2).toFixed(1) }; })()`);
const text = sel => page.js(`document.querySelector(${JSON.stringify(sel)})?.textContent.trim() ?? null`);
const count = sel => page.js(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
const shot = async name => { if (shots) await page.shot(join(shots, name + '.png')); };
const type = async word => { for (const ch of word) { await page.key(ch); await wait(40); } };

// The top: the heading Search with its count, the view switch on the heading's middle.
say(await text('.search-page .hk-title') === 'Search', 'the heading is Search', await text('.search-page .hk-title'));
const title = await box('.search-page .hk-list-title'), views = await box('.search-page .hk-list-top > hk-segmented.hk-end');
say(views && Math.abs(views.mid - title.mid) <= 1, 'the view switch on the heading line\'s middle', { title: title?.mid, views: views?.mid });
say(await count('.search-page hk-segmented.hk-end > button') === 2, 'two views, banners and covers, no rows');

// The first tools line: the field first, filling; Status, Type, Genres; More last, 32 square.
const tools = await page.js(`[...document.querySelectorAll('.search-page .hk-list-tools')].map(t => [...t.children].map(c => {
    const r = c.getBoundingClientRect(); return { tag: c.tagName.toLowerCase() + (c.className && typeof c.className === 'string' ? '.' + c.className.split(' ').join('.') : '') + (c.getAttribute('label') ? '[' + c.getAttribute('label') + ']' : ''), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }))`);
const [first, second] = tools;
say(first?.[0]?.tag.includes('hk-fill') && first.length === 5, 'the field first, then four chips', first?.map(c => c.tag));
say(first && new Set(first.map(c => c.y)).size === 1, 'all on one line', first?.map(c => c.y));
say(first && first.every(c => c.h === 32), 'each 32 high', first?.map(c => c.h));
const more = first?.[4];
say(more?.w === 32, 'More 32 square', more);
const listBox = await box('.search-page .hk-list');
say(more && listBox && more.x + more.w === listBox.r, 'More ends at the list\'s end', { more: more && more.x + more.w, list: listBox?.r });
say(first && first.slice(1, 4).every(c => c.w === 148), 'the common filters 148 wide', first?.slice(1, 4).map(c => c.w));
say(second?.length === 2 && second[0].tag.includes('quiet') && second[1].tag.includes('hk-sort-group'), 'Clear filters, then the sort, on a line under it', second?.map(c => c.tag));
say(second && first && second[0].y - (first[0].y + 32) === 8, '8 below the first line', second && second[0].y - (first[0].y + 32));
const sortGroup = await box('.search-page .hk-sort-group');
say(sortGroup?.r === listBox?.r, 'the sort at its line\'s end', { sort: sortGroup?.r, list: listBox?.r });
say(await page.js(`document.querySelector('.search-page .hk-button.quiet').getAttribute('aria-disabled')`) === 'true', 'Clear filters greyed with nothing set');

// The results as banners, the typed words marked.
const banners = await count('.search-page .hk-card-list > .hk-card');
say(banners > 0, 'banners shown', banners);
say(await count('.search-page .hk-card .hk-row-text > :first-child mark') > 0, 'the typed words marked in titles');
const card = await box('.search-page .hk-card');
say(card?.h >= 116, 'a banner 116 high at least', card?.h);
const lines = await page.js(`[...document.querySelector('.search-page .hk-card .hk-row-text').children].map(c => { const r = c.getBoundingClientRect(); return { h: Math.round(r.height), cut: c.scrollWidth > c.clientWidth + 1 }; })`);
say(lines.length === 3, 'a banner\'s title and two grey lines', lines);
await shot('1-banners');

// Typing on: the rows faint while the answer comes, then fewer, still marked.
const before = await text('.search-page .hk-list-count');
await page.click('.search-page .hk-search.hk-fill input');
await page.js(`(() => { const i = document.querySelector('.search-page .hk-search.hk-fill input'); i.setSelectionRange(i.value.length, i.value.length); })()`);
await type(' k');
await wait(60);
const busy = await page.js(`document.querySelector('.search-page [data-rows]')?.getAttribute('aria-busy')`);
await wait(1200);
const after = await text('.search-page .hk-list-count');
say(await page.js(`document.querySelector('.search-page .hk-search.hk-fill input').value`) === 'the k', 'the words kept in the field', await page.js(`document.querySelector('.search-page .hk-search.hk-fill input').value`));
say(after !== before && /series$/.test(after), 'the results refined', { before, after, busyWhileTyping: busy });
say(await page.js(`document.querySelector('.search-page [data-rows]')?.getAttribute('aria-busy')`) === null, 'not faint once answered');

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

// More: its panel, Hide bookmarked pressed, the badge 1; Creator picked over the panel, the badge 2.
await page.click('.search-page hk-filter[panel] > .hk-chip');
await wait(400);
const panel = await page.js(`(() => { const p = document.getElementById('search-more'); return { open: p.matches(':popover-open'), chips: [...p.children].map(c => c.getAttribute('label') ?? c.textContent.trim()) }; })()`);
say(panel.open && panel.chips.join('|') === 'Creator|Length|Added|Hide bookmarked', 'More opens its panel of the rarer filters', panel);
const panelBox = await box('#search-more');
say(panelBox && Math.abs(panelBox.r - (more.x + more.w)) <= 1, 'the panel opens end-aligned under More', { panel: panelBox?.r, more: more.x + more.w });
await shot('2-more');
const shownBefore = await count('.search-page .hk-card');
await page.click('#search-more hk-chips > button');
// A filter changed is a query the shown rows cannot narrow to: they stay, faint, until the answer.
await wait(220);
const faint = await page.js(`(() => { const h = document.querySelector('.search-page [data-rows]'); return { busy: h?.getAttribute('aria-busy'), opacity: h?.firstElementChild && getComputedStyle(h.firstElementChild).opacity }; })()`);
say(faint.busy === 'true' && +faint.opacity <= 0.55, 'the last results kept faint while the answer comes', faint);
await wait(700);
const badge = () => page.js(`(() => { const b = document.querySelector('.search-page hk-filter[panel] .hk-badge'); return b && !b.hidden ? b.textContent.trim() : null; })()`);
say(await badge() === '1', 'Hide bookmarked counted on More', await badge());
say(await count('.search-page .hk-card') < shownBefore, 'the library\'s series hidden', { before: shownBefore, after: await count('.search-page .hk-card') });
say(await page.js(`document.getElementById('search-more').matches(':popover-open')`), 'the panel stays open after a chip');
await page.click('#search-more hk-filter[label="Creator"] > .hk-chip');
await wait(400);
say(await page.js(`document.getElementById('search-creator').matches(':popover-open') && document.getElementById('search-more').matches(':popover-open')`), 'Creator\'s menu opens over the panel');
await type('an');
await wait(300);
const name = await text('#search-creator .hk-menu-list > button');
await page.click('#search-creator .hk-menu-list > button');
await wait(900);
say(await badge() === '2', 'Creator counted on More', await badge());
say((await text('#search-more hk-filter[label="Creator"] > .hk-chip'))?.startsWith(name?.replace(/\d+$/, '')), 'the Creator chip shows the name', { chip: await text('#search-more hk-filter[label="Creator"] > .hk-chip'), name });
await shot('3-creator');
await page.key('Escape'); await wait(300);
await page.key('Escape'); await wait(300);
say(!(await page.js(`document.getElementById('search-more').matches(':popover-open')`)), 'Esc closes the menu, then the panel');

// Clear filters: the badge goes, the button greys again.
await page.click('.search-page .hk-list-tools > .hk-button.quiet');
await wait(900);
say(await badge() === null, 'Clear filters empties More\'s badge', await badge());
say(await page.js(`document.querySelector('.search-page .hk-list-tools > .hk-button.quiet').getAttribute('aria-disabled')`) === 'true', 'Clear filters greyed again');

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
const cover = await box('.search-page .hk-cover-card'), end = await box('.search-page .hk-cover-card > .result-end > *');
say(cover && end && end.w === cover.w, 'a cover\'s control across its width', { cover: cover?.w, end: end?.w });
await shot('4-covers');
await page.click('.search-page hk-segmented.hk-end > button[data-value="banners"]');
await wait(600);

// A genre link searches by it and does not open the series.
await page.click('.search-page .hk-card .hk-row-text > .hk-secondary:last-child a.hk-link:last-child');
await wait(1200);
const hash = await page.js('location.hash');
say(/screen=search/.test(hash) && /genre=/.test(hash), 'a genre link searches by it', hash);
say(await count('.search-page hk-filter[label="Genres"][set]') === 1, 'the Genres chip set', await text('.search-page hk-filter[label="Genres"] > .hk-chip'));

say(page.errors.length === 0, 'no error thrown', page.errors);
await page.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
