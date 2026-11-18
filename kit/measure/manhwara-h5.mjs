// Measures, in Manhwara's built app on its prototype data and read-only, the parts batch H5 takes
// from the rest of its built screens and from moving around (STATUS § Next, *What waits for a
// project*, H5): the top bar (the switch between Home and the Library, the icons, the bell's count),
// the bell's list, the global search and its panel, Home's shelves (heading, See all, the row of
// covers, the continue cards, the latest updates), the series page as the detail screen, Settings
// with its tabs and the theme picker, the New chapters page, and Back / Forward keeping each
// place's scroll. Each part's CSS rules are printed beside its figures, for the states a script
// cannot hover or reach. Prints one JSON object; a part not found prints null.
// Usage: node kit/measure/manhwara-h5.mjs <Manhwara folder> [width] [picture folder]
// (Manhwara's web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400', shots] = process.argv.slice(2);
if (!folder) { console.error('usage: manhwara-h5.mjs <Manhwara folder> [width] [picture folder]'); process.exit(2); }
const page = await launch({ width: Number(w), height: 1000 });
const app = pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href;
const box = `(e => { if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
        font: s.fontSize + ' ' + s.fontWeight + ' / ' + s.lineHeight, color: s.color, bg: s.backgroundColor,
        border: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor, radius: s.borderRadius, pad: s.padding,
        gap: s.display.includes('flex') || s.display.includes('grid') ? s.rowGap + ' ' + s.columnGap : undefined,
        shadow: s.boxShadow === 'none' ? undefined : s.boxShadow, opacity: s.opacity === '1' ? undefined : s.opacity,
        cursor: s.cursor === 'auto' ? undefined : s.cursor,
        text: (e.textContent || '').trim().slice(0, 60) || undefined }; })`;
const q = sel => page.js(`${box}(document.querySelector(${JSON.stringify(sel)}))`);
const all = (sel, n = 8) => page.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].slice(0, ${n}).map(e => ${box}(e))`);
const each = async (into, sels) => { for (const sel of sels) into[sel] = await q(sel); };
const click = sel => page.js(`(e => { if (!e) return false; e.click(); return true; })(document.querySelector(${JSON.stringify(sel)}))`);
/**
 * Every CSS rule whose selector matches `re`: the states and pseudo-elements a box cannot show.
 * Read from the built app.css, as a page from a file may not read its own sheets' rules.
 */
const css = [...readFileSync(join(folder, 'web', 'dist', 'app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2].trim().replace(/\s+/g, ' ') }));
const rules = re => css.filter(r => new RegExp(re).test(r.sel)).map(r => `${r.sel} { ${r.body} }`);
/**
 * The box of `sel` with the pointer on it; `of` measures another element meanwhile (a part shown on
 * hover). Only the window is scrolled to it: scrollIntoView would scroll a clipped box it is in too
 * (a continue card), leaving its contents out of place.
 */
const hover = async (sel, of = sel) => {
    const c = await page.js(`(e => { if (!e) return null; let r = e.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) { scrollBy(0, r.top - innerHeight / 2); r = e.getBoundingClientRect(); }
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })(document.querySelector(${JSON.stringify(sel)}))`);
    if (!c) return null;
    await page.mouse('mouseMoved', c.x, c.y); await wait(300);
    const b = await q(of);
    await page.mouse('mouseMoved', 2, 2); await wait(200);
    return b;
};
const shot = async name => { if (shots) await page.shot(join(shots, name + '.png')); };
const out = {};
let visit = 0;
/** Each visit a fresh load: the same address again would keep the screen as it was left. */
const go = async screen => { await page.open(app + '?v=' + ++visit + '#screen=' + screen, 1500); };
const scrollY = () => page.js('Math.round(scrollY)');

// The top bar, on Home.
await go('home');
await wait(1500);
const T = out.top = {};
await each(T, ['.top-bar', '.top-start', '.brand', '.place-switch', '.place-switch button.on', '.place-switch button:not(.on)',
    '.place-switch button svg', '.site-search', '.site-search .search-field', '.site-search input', '.search-key', '.top-end', '.top-icon',
    '.top-icon svg', '.bell-count', '.top-icon.on']);
T.icons = await all('.top-end .top-icon');
T['switch off hovered'] = await hover('.place-switch button:not(.on)');
T['icon hovered'] = await hover('.top-end .top-icon');
await shot('top-bar');

// The bell's list, open.
const B = out.bell = {};
await click('.bell .popover-button'); await wait(500);
await each(B, ['.bell .popover-panel', '.notices', '.notices-head', '.notices-head > span:first-child', '.notices-total', '.notice-list', '.notice',
    '.notice-open', '.notice-open img', '.notice-text', '.notice-title', '.notice-sub', '.notice-end', '.notice-time', '.notice .new-count',
    '.notice-dismiss', '.notice-dismiss svg', '.notices-all', '.notices-setting', '.notices-setting .switch', '.notices-empty']);
B.rows = await page.js(`document.querySelectorAll('.notice').length`);
B.notices = await all('.notice', 4);
B['row hovered'] = await hover('.notice', '.notice');
B['dismiss under hover'] = await hover('.notice', '.notice-dismiss');
B['end under hover'] = await hover('.notice', '.notice-end');
B['see all hovered'] = await hover('.notices-all');
await shot('bell');
await page.key('Escape'); await wait(300);

// The global search: its panel empty (Recent, Trending) and with words typed.
const S = out.search = {};
await page.js(`document.querySelector('.site-search input').focus()`); await wait(800);
await each(S, ['.site-search .search-field', '.search-panel', '.search-list', '.search-section', '.search-section > span', '.search-section-action',
    '.search-panel .result', '.search-panel .result-open', '.search-panel .result-open img', '.search-panel .result-title', '.search-panel .result-sub',
    '.search-panel .result-end', '.search-note']);
S['field focused'] = await q('.site-search .search-field');
S.sections = await all('.search-section', 4);
S['section action hovered'] = await hover('.search-section-action');
await shot('search-empty');
await page.js(`(e => { e.focus(); e.value = 'the'; e.dispatchEvent(new Event('input', { bubbles: true })); })(document.querySelector('.site-search input'))`); await wait(1500);
await each(S, ['.search-all', '.search-panel .match']);
S['typed results'] = await all('.search-panel .result', 3);
S['result active'] = await q('.search-panel .result.active');
await page.key('ArrowDown'); await wait(200);
S['result active after ↓'] = await q('.search-panel .result.active');
await shot('search-typed');
S['Ctrl K'] = await (async () => {
    await page.key('Escape'); await page.js(`document.activeElement?.blur()`); await wait(200);
    await page.js(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))`); await wait(300);
    return page.js(`document.activeElement === document.querySelector('.site-search input')`);
})();
await page.key('Escape'); await page.js(`document.activeElement?.blur()`); await wait(300);

// Home: its shelves.
await go('home');
await wait(1800);
const H = out.home = {};
await each(H, ['.screen.home', '.shelf', '.shelf-head', '.shelf-head h2', '.shelf-all', '.shelf-all svg', '.shelf-head .segmented',
    '.shelf-head .segmented button.on', '.shelf-head .sort-button', '.shelf-empty',
    '.continue-cards', '.continue-card', '.continue-card .banner-art', '.continue-card-cover', '.continue-card-cover img', '.continue-card-text',
    '.continue-card-title', '.continue-card-meta', '.continue-card .continue', '.continue-card .continue .new-count',
    '.tiles', '.tile', '.cover-frame', '.cover-open', '.cover-open img', '.rank-number', '.tile-corner', '.mark-chip', '.mark-chip.add', '.cover-title',
    '.tile-sub', '.tile-sub .result-rating', '.tile-text', '.tile-count',
    '.latest-grid', '.latest-item', '.latest-cover', '.latest-cover img', '.latest-body', '.latest-head', '.latest-title', '.latest-end',
    '.latest-end .result-add', '.latest-end .status-pill', '.latest-chapter', '.latest-chapter.read', '.latest-number', '.latest-time']);
H.shelves = await page.js(`[...document.querySelectorAll('.shelf')].map(s => ({ title: s.querySelector('h2').textContent, ...${box}(s) }))`);
H['shelf heads'] = await all('.shelf-head', 3);
H['tiles in a row'] = await page.js(`document.querySelector('.tiles').children.length`);
H['cards in a row'] = await page.js(`document.querySelector('.continue-cards')?.children.length`);
H['see all hovered'] = await hover('.shelf-all');
H['tile hovered: chip'] = await hover('.tile:not([class*=status-]) .cover-open', '.tile:not([class*=status-]) .tile-hover');
H['tile hovered: picture'] = await hover('.tile .cover-open', '.tile .cover-open img');
H['continue hovered'] = await hover('.continue-card .continue');
H['latest chapter hovered'] = await hover('.latest-chapter');
await page.js('scrollTo(0, 0)'); await wait(300);
await shot('home-top');
await page.js(`document.querySelector('.latest-grid')?.scrollIntoView()`); await wait(400);
await shot('home-latest');

// Back and Forward keep each place's scroll; a new screen opens at the top; a reload keeps it.
const P = out.places = {};
await page.js('scrollTo(0, 1600)'); await wait(600);
P['home scrolled to'] = await scrollY();
await click('.tile .cover-open'); await wait(1200);
P['series opened at'] = await scrollY();
await page.js('scrollTo(0, 500)'); await wait(400);
P['series scrolled to'] = await scrollY();
await page.js('history.back()'); await wait(1500);
P['home after Back'] = await scrollY();
await page.js('history.forward()'); await wait(1500);
P['series after Forward'] = await scrollY();
await page.js('location.reload()'); await wait(2500);
P['series after reload'] = await scrollY();

// The series page: the detail screen.
await go('series&id=1');
await wait(1200);
const D = out.series = {};
await each(D, ['.series-page', '.series-banner', '.series-layout', '.series-side', '.series-side .cover.large', '.series-side .cover.large img',
    '.series-side .text-button.primary', '.series-side .status-pill', '.series-side .text-button:not(.primary)', '.series-facts', '.series-facts dt',
    '.series-facts dd', '.fact-rating .score-box', '.fact-anilist .fact-text', '.series-main', '.series-title', '.series-stats', '.series-stats > span',
    '.stat-rating', '.stat-rating svg', '.stat-rating small', '.series-stats .tag-link', '.stat-rank', '.series-creators', '.series-creators .creator',
    '.series-genres', '.genre', '.series-description', '.series-main > .link-button', '.chapter-head', '.chapter-head h2', '.chapter-find .search-field',
    '.chapter-head .segmented', '.series-chapters', '.chapter-rows', '.chapter-row', '.chapter-row.read', '.chapter-row.next', '.chapter-number',
    '.chapter-title', '.chapter-tag.fresh', '.chapter-date', '.chapter-read', '.chapter-state', '.series-comments', '.series-comments h2']);
D.facts = await page.js(`[...document.querySelectorAll('.series-facts dt')].map(e => e.textContent + ': ' + e.nextElementSibling?.textContent)`);
D['genre hovered'] = await hover('.genre');
D['creator hovered'] = await hover('.series-creators .creator');
D['tag hovered'] = await hover('.series-stats .tag-link');
D['chapter row hovered'] = await hover('.chapter-row:not(.read) .chapter-open', '.chapter-row:not(.read)');
await page.js('scrollTo(0, 0)'); await wait(300);
await shot('series');
await click('.series-main > .link-button'); await wait(300);
D['description open'] = await q('.series-description');
await go('series&id=40');
await wait(1000);
D['not in library: side'] = await page.js(`[...document.querySelectorAll('.series-side > .text-button, .series-side > .popover-anchor')].map(e => ${box}(e))`);
await shot('series-not-bookmarked');

// Settings: its tabs, and the theme picker.
await go('settings');
await wait(800);
const G = out.settings = {};
await each(G, ['.screen.settings', '.settings-side', '.settings-side h1', '.settings-tabs', '.settings-tabs button.on', '.settings-tabs button:not(.on)',
    '.settings-tabs button svg', '.settings-panel', '.settings-panel > h2', '.settings-body', '.theme-grid', '.theme-card', '.theme-card.on',
    '.theme-name', '.theme-sample', '.theme-cover', '.theme-lines', '.theme-lines span', '.theme-pills', '.theme-pill', '.theme-pill.accent',
    '.theme-card.on svg']);
G.tabs = await all('.settings-tabs button', 8);
G.cards = await all('.theme-card', 12);
G['tab hovered'] = await hover('.settings-tabs button:not(.on)');
G['card hovered'] = await hover('.theme-card:not(.on)');
await shot('settings-themes');
await page.js(`[...document.querySelectorAll('.theme-card')].find(c => c.textContent.includes('Custom'))?.click()`); await wait(500);
await each(G, ['.theme-custom', '.theme-custom h3', '.theme-custom-fields']);
await shot('settings-custom');
await page.js(`[...document.querySelectorAll('.theme-card')][0].click()`); await wait(300);
await page.js(`localStorage.clear()`);
for (const section of ['notices', 'accounts', 'about']) {
    await go('settings&section=' + section); await wait(600);
    G[section] = { panel: await q('.settings-panel'), heading: await q('.settings-panel > h2'), body: await q('.settings-body') };
}

// The New chapters page.
await go('updates');
await wait(800);
const U = out.updates = {};
await each(U, ['.screen.updates', '.screen-head', '.screen-head h1', '.updates-setting', '.dl-section', '.dl-head', '.dl-head h2', '.dl-meta',
    '.dl-head .link-button', '.up-row', '.up-row.seen', '.up-check', '.up-row .dl-title', '.up-row img', '.up-row .dl-series', '.up-row .dl-sub',
    '.up-count', '.up-count .new-count', '.up-row .dl-when', '.up-read', '.dl-empty']);
U.rows = await page.js(`document.querySelectorAll('.up-row').length`);
U['row hovered'] = await hover('.up-row .dl-title', '.up-row');
await shot('updates');

out.css = {
    top: rules('^\\.(top-|brand|place-switch|bell|site-search|search-key)'),
    bell: rules('^\\.(notice(?!-bar)|notices|new-count)'),
    search: rules('^\\.(search-(panel|list|section|note|all)|result|match)'),
    shelf: rules('^\\.(shelf|one-row|tiles?\\b|tile-|cover-(frame|open|title)|rank-number|mark-chip|continue|banner-art|latest|two-columns|waiting-item)'),
    series: rules('^\\.(series-|fact-|stat-|genre|tag-link|creator|link-button|chapter-(head|row|rows|number|title|tag|date|read|state|open|name|find|empty))'),
    settings: rules('^\\.(settings|theme-)'),
    updates: rules('^\\.(updates|up-|screen-head|dl-(section|head|meta|empty|rows))'),
};
console.log(JSON.stringify(out, null, 1));
console.log('page errors:', page.errors.length ? page.errors : 'none');
await page.close();
process.exit(0);
