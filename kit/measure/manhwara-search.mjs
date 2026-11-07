// Measures Manhwara's search page in its built app, read-only, for round 3's batch (3): the
// heading, the tools line (filter buttons, Hide bookmarked, Clear filters, the sort menu and its
// direction button), a large result, the typed words marked, a filter's menu of facets (one set,
// the genres' columns), the Creator filter's menu (its field, before and after two letters, a name
// picked), the sort menu.
// Usage: node kit/measure/manhwara-search.mjs <Manhwara folder> [width] [query] [picture.png]
// (Manhwara's web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400', text = 'the', shot] = process.argv.slice(2);
if (!folder) { console.error('usage: manhwara-search.mjs <Manhwara folder> [width] [query] [picture.png]'); process.exit(2); }
const page = await launch({ width: Number(w), height: 1000 });
const url = pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href + '#screen=search&q=' + encodeURIComponent(text);
await page.open(url, 2000);
const box = `(e => { if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), font: s.fontSize + ' ' + s.fontWeight,
        color: s.color, bg: s.backgroundColor, border: s.borderTopWidth + ' ' + s.borderTopColor, radius: s.borderRadius, pad: s.padding,
        gap: s.rowGap + ' ' + s.columnGap, opacity: s.opacity, text: (e.getAttribute('title') ?? e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 60) }; })`;
const q = sel => page.js(`${box}(document.querySelector(${JSON.stringify(sel)}))`);
const all = sel => page.js(`JSON.stringify([...document.querySelectorAll(${JSON.stringify(sel)})].map(${box}))`).then(JSON.parse);
const out = {};
const take = async list => { for (const sel of list) out[sel] = await q(sel); };

await take(['.search-page', '.search-page .screen-head', '.search-page .screen-head h1', '.search-page .screen-count', '.search-tools']);
out['.search-tools > *'] = await all('.search-tools > *');
await take(['.filter-button', '.filter-button svg', '.filter-button .filter-text', '.clear-filters', '.search-tools .sort-button',
    '.search-tools .sort-button svg', '.search-tools > .icon-button', '.search-tools > .icon-button svg']);
await take(['.search-results', '.result.large', '.result.large .result-open', '.result.large .result-open img', '.result.large .result-text',
    '.result.large .result-title', '.result.large .result-sub', '.result.large .result-sub > span:nth-child(2)', '.result.large .result-rating',
    '.result.large .result-rating svg', '.result.large .result-rank', '.result.large .result-more', '.result.large .creators',
    '.result.large .creator', '.result.large .result-genres', '.result.large .tag-link', '.result.large .result-end',
    '.result.large .result-end > *', '.result.large .result-add', '.result-title .match']);
out['the first three results'] = (await all('.search-results > .result')).slice(0, 3).map(r => ({ y: r.y, h: r.h }));
out.resultCount = await page.js(`document.querySelectorAll('.search-results > .result').length`);
// The pointer over the second result, away from its links: its hover and its title's colour.
const second = await page.js(`(() => { const r = document.querySelectorAll('.search-results > .result')[1].getBoundingClientRect(); return { x: r.x + r.width * 0.6, y: r.y + 6 }; })()`);
await page.mouse('mouseMoved', second.x, second.y); await wait(300);
out['hovered result'] = await q('.search-results > .result:nth-child(2)');
const title = await page.js(`(() => { const r = document.querySelectorAll('.search-results > .result')[1].querySelector('.result-title').getBoundingClientRect(); return { x: r.x + 4, y: r.y + r.height / 2 }; })()`);
await page.mouse('mouseMoved', title.x, title.y); await wait(300);
out['hovered title'] = await q('.search-results > .result:nth-child(2) .result-title');
await page.mouse('mouseMoved', 5, 5); await wait(200);

// The Type filter's menu, then one value picked: the button set, its ×.
await page.js(`document.querySelectorAll('.search-tools .popover-button')[1].click()`); await wait(400);
out['Type menu'] = await q('.search-tools .popover-panel');
await take(['.facets', '.facet', '.facet .facet-tick', '.facet .facet-label', '.facet .facet-count', '.facet:disabled']);
out['Type facets'] = await all('.facets .facet');
await page.js(`document.querySelector('.facets .facet:not(:disabled)').click()`); await wait(800);
await take(['.filter-button.on', '.filter-clear', '.filter-clear svg', '.clear-filters']);
await page.js(`document.querySelectorAll('.search-tools .popover-button')[1].click()`); await wait(400);
out['set facet, reopened'] = await all('.facets .facet');
await page.key('Escape'); await wait(300);
// The genres' menu: two columns of facets under a line.
await page.js(`document.querySelectorAll('.search-tools .popover-button')[2].click()`); await wait(400);
out['Genres menu'] = await q('.search-tools .popover-panel');
await take(['.facet-hint', '.facet-grid']);
out['greyed genre'] = await q('.facet-grid .facet:disabled');
out['genre facets, first four'] = (await all('.facet-grid .facet')).slice(0, 4);
await page.key('Escape'); await wait(300);
// The Creator filter's menu: a search field over the names, a hint until two letters are typed,
// at most eight names found (most series first), a line for the rest; a name picked, reopened.
const creatorMenu = async label => {
    out[label + ': menu'] = await q('.search-tools .popover-panel');
    out[label + ': field'] = await q('.search-tools .popover-panel .search-field');
    out[label + ': hints'] = await all('.search-tools .popover-panel .facet-hint');
    out[label + ': facets'] = (await all('.search-tools .popover-panel .facet')).map(f => ({ y: f.y, h: f.h, w: f.w, color: f.color, opacity: f.opacity, text: f.text }));
};
// Found by its name while unset; set, it shows the name picked, so its place is kept.
const creatorAt = await page.js(`[...document.querySelectorAll('.search-tools .popover-button')].findIndex(b => b.textContent.includes('Creator'))`);
const openCreator = () => page.js(`document.querySelectorAll('.search-tools .popover-button')[${creatorAt}].click()`);
await openCreator(); await wait(400);
out['Creator focus'] = await page.js(`document.activeElement.tagName + ' ' + (document.activeElement.placeholder ?? '')`);
await creatorMenu('Creator, nothing typed');
await page.js(`document.querySelector('.search-tools .popover-panel input').focus()`);
for (const k of 'an') await page.key(k);
await wait(500);
await creatorMenu('Creator, "an" typed');
for (const k of 'zq') await page.key(k);
await wait(500);
await creatorMenu('Creator, "anzq" typed');
for (let i = 0; i < 2; i++) await page.key('Backspace');
await wait(500);
await page.js(`document.querySelector('.search-tools .popover-panel .facet:not(:disabled)').click()`); await wait(800);
out['Creator set: buttons on'] = await all('.filter-button.on');
out['Creator set: heading'] = await q('.search-page .screen-head h1');
await openCreator(); await wait(400);
await creatorMenu('Creator set, reopened');
await page.key('Escape'); await wait(300);
// The sort menu and the direction button beside it.
await page.js(`[...document.querySelectorAll('.search-tools .popover-button')].pop().click()`); await wait(400);
out['sort menu'] = await q('.search-tools .popover-panel');
await take(['.search-tools .menu-item.on']);
out['sort items'] = (await all('.search-tools .menu-item')).map(i => ({ h: i.h, text: i.text }));
await page.js(`[...document.querySelectorAll('.search-tools .menu-item')].find(i => i.textContent === 'Rating').click()`); await wait(800);
out['direction after Rating'] = await q('.search-tools > .icon-button');
await page.js(`document.querySelector('.search-tools > .icon-button').click()`); await wait(800);
out['direction turned'] = await q('.search-tools > .icon-button');
out['first result after turning'] = await q('.search-results > .result .result-title');

console.log(JSON.stringify(out, null, 1));
if (shot) { await page.reload(2000); await page.shot(shot); }
console.log('page errors:', page.errors.length ? page.errors : 'none');
process.exit(0);
