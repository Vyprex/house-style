// Item 13a's look (the owner, 2026-11-23): opens the three links on the served kit
// (http://localhost:5394/kit.html, serve.mjs) and walks each through the keys, saying what is seen:
// the global search goes to its search page on Enter with no row chosen; the Creator filter's and
// the stepper's searches leave the field, open, ↓ ↑ Enter choosing still.
//   node reviews/h5-2026-11-18/look-13a.mjs
import { launch, wait } from '../../checks/browser.mjs';

const base = 'http://localhost:5394/kit.html';
const p = await launch({ width: 1400, height: 900 });
const inStage = expr => p.js(`(() => { const d = document.querySelector('.kc-stage iframe').contentDocument, w = d.defaultView; return (${expr}); })()`);
const clickIn = async sel => {
    const at = await p.js(`(() => { const f = document.querySelector('.kc-stage iframe'), fr = f.getBoundingClientRect(), e = f.contentDocument.querySelector(${JSON.stringify(sel)});
        if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: fr.x + r.x + r.width / 2, y: fr.y + r.y + r.height / 2 }; })()`);
    if (!at) throw new Error('not on the stage: ' + sel);
    await p.clickAt(at.x, at.y); await wait(400);
};
const keys = async s => { for (const k of s) await p.key(k); await wait(300); };
const focusIs = () => inStage(`(a => a ? a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + '.' + [...a.classList].join('.') : 'none')(d.activeElement)`);
const report = (what, o) => console.log(what.padEnd(34), JSON.stringify(o));

try {
    // The global search, on the shell's stage.
    await p.open(base + '#shell', 2500);
    report('shell: the stage', await inStage(`({ button: !!d.querySelector('.hk-opens'), popup: !!d.querySelector('.hk-search-popup') })`));
    await clickIn('.hk-opens');
    await keys('moon');
    report('shell: typed moon', await inStage(`({ rows: d.querySelectorAll('.hk-search-popup .hk-row').length, foot: d.querySelector('.hk-search-popup .hk-list-foot')?.textContent })`));
    await p.key('Enter'); await wait(500);
    report('shell: Enter, none chosen', await inStage(`({ open: d.querySelector('.hk-search-popup').open, said: d.getElementById('said')?.textContent })`));

    // The Creator filter's search, on the menu's stage.
    await p.open(base + '#menu', 2500);
    report('menu: the filters', await inStage(`[...d.querySelectorAll('hk-filter')].map(f => f.getAttribute('menu') + ':' + f.textContent.trim()).join(' | ')`));
    await clickIn('hk-filter[menu*="creator"] .hk-filter-chip, hk-filter[menu*="creator"] button, hk-filter[menu*="creator"]');
    await keys('an');
    await p.key('Enter'); await wait(300);
    report('menu: Enter, none chosen', { focus: await focusIs(), open: await inStage(`[...d.querySelectorAll('hk-menu')].some(m => m.checkVisibility())`) });
    await keys('x');
    await p.key('ArrowDown'); await wait(200);
    report('menu: x then ↓', await inStage(`(m => ({ typed: m.querySelector('input').value, chosen: m.querySelector('[data-hk-chosen]')?.textContent.trim(), focusOnMenu: d.activeElement === m }))(d.activeElement.closest('hk-menu') ?? d.activeElement)`));
    await p.key('Enter'); await wait(400);
    report('menu: Enter on the chosen', await inStage(`[...d.querySelectorAll('hk-filter')].map(f => f.textContent.trim()).join(' | ')`));

    // The stepper's search.
    await p.open(base + '#stepper', 2500);
    await clickIn('hk-stepper .hk-stepper-middle');
    await keys('30');
    await p.key('Enter'); await wait(300);
    report('stepper: Enter, none chosen', { focus: await focusIs(), open: await inStage(`!d.querySelector('hk-stepper .hk-stepper-box').hidden`), value: await inStage(`d.querySelector('hk-stepper').getAttribute('value')`) });
    await p.key('ArrowDown'); await p.key('Enter'); await wait(400);
    report('stepper: ↓ Enter', { value: await inStage(`d.querySelector('hk-stepper').getAttribute('value')`), open: await inStage(`!d.querySelector('hk-stepper .hk-stepper-box').hidden`) });
} finally { await p.close(); }
