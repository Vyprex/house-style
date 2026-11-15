// Measures, in Manhwara's built app on its prototype data and read-only, the parts batch H4 takes
// from its Sync questions and its reader's panel (STATUS § Next, *What waits for a project*, H4):
// the answer lines (detail, danger, one's own typed, the number field in a sentence), the
// candidates' grid of pictures, the chips with a picture and a tick, the status chips, the notice
// bar (plain and warn), the first sync's progress; the panel's chapter card and stepper with its
// list, the stacked setting row, the slider (its value as a word), the place picker, and the key
// editor's dialog. Each part's CSS rules are printed beside its figures, for the states a script
// cannot hover or reach (a range's thumb). Prints one JSON object; a part not found prints null.
// Usage: node kit/measure/manhwara-h4.mjs <Manhwara folder> [width] [picture folder]
// (Manhwara's web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400', shots] = process.argv.slice(2);
if (!folder) { console.error('usage: manhwara-h4.mjs <Manhwara folder> [width] [picture folder]'); process.exit(2); }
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
/** The first button whose words are `words`, within `within`. */
const press = (words, within = 'body') => page.js(`(b => { if (!b) return false; b.click(); return true; })([...document.querySelectorAll(${JSON.stringify(within + ' button')})].find(b => b.textContent.trim() === ${JSON.stringify(words)}))`);
/**
 * Every CSS rule whose selector matches `re`: the states and pseudo-elements a box cannot show.
 * Read from the built app.css, as a page from a file may not read its own sheets' rules.
 */
const css = [...readFileSync(join(folder, 'web', 'dist', 'app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2].trim().replace(/\s+/g, ' ') }));
const rules = re => css.filter(r => new RegExp(re).test(r.sel)).map(r => `${r.sel} { ${r.body} }`);
const hover = async sel => {
    const c = await page.js(`(e => { if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })(document.querySelector(${JSON.stringify(sel)}))`);
    if (!c) return null;
    await page.mouse('mouseMoved', c.x, c.y); await wait(300);
    const b = await q(sel);
    await page.mouse('mouseMoved', 2, 2); await wait(200);
    return b;
};
const shot = async name => { if (shots) await page.shot(join(shots, name + '.png')); };
const out = {};
let visit = 0;
/** Each visit a fresh load: the same address again would keep the screen as it was left. */
const go = async screen => { await page.open(app + '?v=' + ++visit + '#screen=' + screen, 1500); };
/** Within one load, as a link in the app does: the prototype's sync state lives only in the page. */
const hash = async screen => { await page.js(`location.hash = 'screen=${screen}'`); await wait(800); };
/** Shows the question whose strip tab's title says `kind`. */
const question = kind => page.js(`(b => { if (!b) return false; b.click(); return true; })([...document.querySelectorAll('.sync-strip-item')].find(b => b.title.includes(${JSON.stringify(kind)})))`);

// The Sync questions page, empty, then with a merge's three questions.
await go('sync');
const S = out.sync = {};
await each(S, ['.screen-head h1', '.dl-empty', '.proto']);
await press('A merge meets three questions', '.proto'); await wait(500);
S.strip = await q('.sync-strip');
S['strip items'] = await all('.sync-strip-item');
S['strip item on'] = await q('.sync-strip-item.on');
S['strip item img'] = await q('.sync-strip-item img');
await each(S, ['.sync-stage', '.sync-stage-side', '.sync-stage-cover', '.sync-stage-body', '.sync-stage-head', '.sync-kind',
    '.sync-stage-head .text-button', '.sync-stage-head .text-button svg', '.sync-stage-title', '.sync-stage-text', '.sync-options']);
S.kinds = await page.js(`[...document.querySelectorAll('.sync-strip-item')].map(b => b.title)`);
await shot('sync-step-back');

// A step back: the two sides offered, and Another chapter with its number in a sentence.
await question('Progress set back');
const B = S.stepBack = {};
B.options = await all('.sync-option');
B.labels = await all('.sync-option-label');
B.details = await all('.sync-option-detail');
B['option hovered'] = await hover('.sync-option');
await each(B, ['.sync-line', '.sync-line-end', '.sync-line-end > span', '.sync-number', '.sync-line-button']);
B['line words'] = await all('.sync-line-end > span');
B.placeholder = await page.js(`document.querySelector('.sync-number')?.placeholder`);
await page.js(`document.querySelector('.sync-number')?.focus()`); await wait(250);
B['number focused'] = await q('.sync-number');
await page.js(`(e => { e.value = '9999'; e.dispatchEvent(new Event('input', { bubbles: true })); })(document.querySelector('.sync-number'))`); await wait(300);
B['detail when out of range'] = await page.js(`[...document.querySelectorAll('.sync-line .sync-option-detail')].map(e => e.textContent)`);
B['Set when out of range'] = await q('.sync-line-button');
await page.js(`(e => { e.value = '3'; e.dispatchEvent(new Event('input', { bubbles: true })); })(document.querySelector('.sync-number'))`); await wait(300);
B['Set when good'] = await q('.sync-line-button');
await shot('sync-step-back-own');
await page.js(`(e => { e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); e.blur(); })(document.querySelector('.sync-number'))`); await wait(200);

// A status changed in two places: the two offered, Another status as chips in the status's hue.
await question('Status changed');
const T = S.status = {};
T.options = await all('.sync-option');
T['status chips'] = await all('.status-chip');
T['status chip swatch'] = await q('.status-chip .menu-swatch');
T['status chip hovered'] = await hover('.status-chip');
await shot('sync-status');

// An AniList match: the candidates' grid, Not on AniList, and Find it yourself.
await question('AniList');
const M = S.match = {};
await each(M, ['.sync-candidates', '.sync-candidate', '.sync-candidate-cover', '.sync-candidate .dl-series', '.sync-candidate .dl-sub',
    '.sync-line-fields', '.sync-line-fields .search-field', '.sync-link']);
M.candidates = await all('.sync-candidate');
M['candidate hovered'] = await hover('.sync-candidate');
M.options = await all('.sync-option');
await shot('sync-match');
await page.js(`(e => { e.focus(); e.value = 'the'; e.dispatchEvent(new Event('input', { bubbles: true })); })(document.querySelector('.sync-line-fields .search-field input'))`); await wait(400);
M['own results'] = await page.js(`[...document.querySelectorAll('.sync-candidates')].map(e => ${box}(e))`);
M['own note'] = await q('.sync-own-note');
await page.js(`(e => { e.value = 'zzzz'; e.dispatchEvent(new Event('input', { bubbles: true })); })(document.querySelector('.sync-line-fields .search-field input'))`); await wait(300);
M['nothing found'] = await q('.sync-own-note');
await shot('sync-match-own');

// Downloads of a series removed elsewhere: a danger answer, and the third one where some are read.
await press('A series is removed on the other device', '.proto'); await wait(500);
await question('Removed on another device');
const D = S.downloads = {};
D.options = await all('.sync-option');
D.danger = await q('.sync-option.danger');
D['danger label'] = await q('.sync-option.danger .sync-option-label');
D['danger detail'] = await q('.sync-option.danger .sync-option-detail');
D['danger hovered'] = await hover('.sync-option.danger');
await shot('sync-downloads');

// Many series gone at once: the chips with a picture and a tick, and the answer greyed until one is ticked.
await press('Six series vanish from the bookmarks', '.proto'); await wait(500);
await question('Many series left');
const R = S.removal = {};
await each(R, ['.sync-icon', '.sync-series', '.sync-chip', '.sync-chip .check', '.sync-chip img', '.sync-chip > span:last-child']);
R.chips = await all('.sync-chip');
R['chip hovered'] = await hover('.sync-chip');
R['own answer greyed'] = await q('.sync-option:disabled');
await click('.sync-chip'); await wait(300);
R['chip ticked'] = await q('.sync-chip.on');
R['chip ticked check'] = await q('.sync-chip.on .check');
R['own answer'] = await page.js(`(e => e && ${box}(e))([...document.querySelectorAll('.sync-option')].pop())`);
await shot('sync-removal');

// The first sync: its progress over the questions.
await press('First sync with AniList', '.proto'); await wait(600);
const F = S.first = {};
await each(F, ['.sync-first', '.sync-first .progress-bar', '.sync-first .progress-bar > span', '.sync-first .dl-meta', '.sync-page .dl-head h2']);
await shot('sync-first');

// The notice bars: decided on arriving at a screen, so the library is entered after each state is set.
await hash('library');
const N = out.notices = {};
N.bars = await q('.notice-bars');
N.plain = await q('.notice-bar:not(.warn)');
await each(N, ['.notice-bar:not(.warn) > svg', '.notice-bar:not(.warn) .notice-text', '.notice-bar:not(.warn) .text-button']);
N['button hovered'] = await hover('.notice-bar .text-button');
await hash('sync');
await page.js(`(g => { const b = g && [...g.querySelectorAll('button')].find(b => b.textContent.trim() === 'Expired'); b?.click(); })([...document.querySelectorAll('.proto > div')].find(d => d.querySelector('label')?.textContent === 'Asura'))`); await wait(300);
await hash('library');
N.warn = await q('.notice-bar.warn');
N['warn svg'] = await q('.notice-bar.warn > svg');
N['warn text'] = await q('.notice-bar.warn .notice-text');
N['warn button'] = await q('.notice-bar.warn .text-button');
N['bars shown'] = await all('.notice-bar');
await shot('notice-bars');

// The reader's panel.
await go('read&id=1&ch=56');
const P = out.panel = {};
await click('.rail .icon-button[aria-label^="Settings"]'); await wait(700);
await each(P, ['.panel', '.panel-head', '.panel-title', '.panel-head .icon-button', '.panel-body', '.chapter-nav', '.chapter-series', '.chapter-series img',
    '.chapter-series-name', '.chapter-series svg', '.chapter-stepper', '.chapter-pick', '.chapter-pick-text strong', '.chapter-pick-text small',
    '.chapter-pick svg']);
P['stepper buttons'] = await all('.chapter-stepper .icon-button');
P['stepper button svg'] = await q('.chapter-stepper .icon-button svg');
P['pick hovered'] = await hover('.chapter-pick');
await shot('panel');
await click('.chapter-pick'); await wait(500);
await each(P, ['.chapter-pick.open', '.chapter-list-box', '.chapter-list-box .search-field', '.chapter-list', '.chapter-list button',
    '.chapter-list button.current', '.chapter-list .num', '.chapter-list .name']);
P['list focused'] = await page.js(`document.activeElement?.closest('.chapter-list-box') ? document.activeElement.placeholder : null`);
P['list rows'] = await page.js(`document.querySelectorAll('.chapter-list button').length`);
await shot('panel-chapter-list');
await page.js(`(e => { e.value = 'zzz'; e.dispatchEvent(new Event('input', { bubbles: true })); })(document.querySelector('.chapter-list-box input'))`); await wait(300);
P['list empty'] = await q('.chapter-list .empty');
await click('.chapter-pick'); await wait(400);

// Its settings: sections, the stacked row, the row with its control at the end, the slider, the place picker.
await each(P, ['.setting-section', '.setting-section h3', '.setting-section h3 svg', '.section-body', '.setting', '.setting-label',
    '.setting-row', '.setting-row .row-text', '.setting-row .row-text small', '.panel .segmented', '.panel .segmented button:not(.on)',
    '.panel .segmented button.on', '.slider', '.slider input', '.slider .value', '.panel .chips', '.panel .chip:not(.on)', '.panel .chip.on',
    '.panel .switch:not(.on)', '.panel .switch.on', '.play-button', '.panel-foot', '.panel-foot .text-button']);
P.settings = await page.js(`[...document.querySelectorAll('.panel .setting')].map(e => ({ label: e.querySelector('.setting-label span')?.textContent,
    value: e.querySelector('.setting-value')?.textContent, ...${box}(e) }))`);
P.sliders = await page.js(`[...document.querySelectorAll('.panel .slider')].map(e => ({ value: e.querySelector('.value').textContent, input: ${box}(e.querySelector('input')), shown: ${box}(e.querySelector('.value')) }))`);
// Counts as read at 100 says The end.
const readAt = `[...document.querySelectorAll('.panel .setting')].find(e => e.textContent.includes('Counts as read at'))?.querySelector('input')`;
P['read at, default'] = await page.js(`(${readAt})?.value`);
await page.js(`(e => { e.value = '100'; e.dispatchEvent(new Event('input', { bubbles: true })); })(${readAt})`); await wait(300);
P['read at 100'] = await page.js(`(e => ${box}(e))((${readAt}).closest('.slider').querySelector('.value'))`);
await page.js(`(e => { e.value = '50'; e.dispatchEvent(new Event('input', { bubbles: true })); })(${readAt})`); await wait(300);
P['read at 50'] = await page.js(`(e => ${box}(e))((${readAt}).closest('.slider').querySelector('.value'))`);
// Put back, as the app keeps its settings: the Settings page below shows the same slider.
await page.js(`(e => { e.value = '100'; e.dispatchEvent(new Event('input', { bubbles: true })); })(${readAt})`); await wait(200);
P['slider default mark'] = await page.js(`!!document.querySelector('.slider [class*=default], .slider datalist, .slider [class*=mark]')`);
await each(P, ['.place-picker', '.place', '.place.on', '.place span', '.place.on span', '.setting-value']);
P.places = await all('.place', 6);
P['place hovered'] = await hover('.place:not(.on)');
await page.js(`[...document.querySelectorAll('.place')].find(p => !p.classList.contains('on'))?.scrollIntoView({ block: 'center' })`); await wait(200);
await shot('panel-settings');

// The key editor, opened from Shortcuts: a dialog with a title and ×, 560.
await press('Shortcuts', '.panel-foot'); await wait(500);
const K = out.keys = {};
await each(K, ['.overlay', '.keys-dialog', '.dialog-head', '.dialog-head h2', '.dialog-head .icon-button', '.dialog-head .icon-button svg', '.dialog-hint',
    '.key-rows', '.key-row', '.key-action', '.key-caps', '.key-cap', '.key-cap-main', '.key-cap-remove', '.key-cap-remove svg', '.key-add', '.dialog-foot',
    '.dialog-foot .text-button', '.dialog-foot .text-button.primary']);
K.rows = await page.js(`document.querySelectorAll('.key-row').length`);
K['cap hovered'] = await hover('.key-cap-main');
await shot('keys');
await click('.key-cap-main'); await wait(300);
K['cap listening'] = await q('.key-cap.listening');
K['cap listening main'] = await q('.key-cap.listening .key-cap-main');
K['hint listening'] = await q('.dialog-hint');
await shot('keys-listening');
// The key of another action, so it moves here and the note says from where.
const other = await page.js(`[...document.querySelectorAll('.key-cap-main')][3]?.textContent`);
K['key pressed'] = other;
if (other && other.length === 1) await page.key(other.toLowerCase());
else await page.key('Escape');
await wait(300);
K.note = await q('.dialog-note');
await shot('keys-note');
await press('Reset all to default', '.dialog-foot'); await wait(200);

// The Settings page: the cache's sizes as words, and the reader's own sections at its width.
await go('settings&section=downloads');
const G = out.settings = {};
G.sliders = await page.js(`[...document.querySelectorAll('.slider')].map(e => ({ label: e.closest('.setting')?.querySelector('.setting-label span')?.textContent,
    value: e.querySelector('.value').textContent, ...${box}(e), shown: ${box}(e.querySelector('.value')) }))`);
G.setting = await q('.setting');
await go('settings&section=reader');
G['reader settings'] = await page.js(`[...document.querySelectorAll('.setting')].map(e => ({ label: e.querySelector('.setting-label span')?.textContent, ...${box}(e) }))`);
G['place picker'] = await q('.place-picker');
G.place = await q('.place');

out.css = {
    sync: rules('^\\.sync-'),
    notice: rules('^\\.notice-'),
    chips: rules('^\\.chips?\\b|^\\.status-chip|^\\.menu-swatch'),
    slider: rules('^\\.slider'),
    place: rules('^\\.place(-picker)?\\b'),
    setting: rules('^\\.setting|^\\.section-body|^\\.setting-section'),
    chapter: rules('^\\.chapter-(nav|series|stepper|pick|list)'),
    dialog: rules('^\\.(overlay|dialog|keys-dialog|key-)'),
    score: rules('^\\.score-box'),
    check: rules('^\\.check\\b'),
};
console.log(JSON.stringify(out, null, 1));
console.log('page errors:', page.errors.length ? page.errors : 'none');
await page.close();
process.exit(0);
