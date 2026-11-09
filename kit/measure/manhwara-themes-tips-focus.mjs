// What the search's review left unlooked at, driven on Manhwara's house-kit build as the owner would.
// themes: in each shipped theme and two light ones, the sort's menu: the current item (12 % ink), the
// same under the pointer (16 %) and another under the pointer (7 %); the words' contrast on each
// against the text floor theme.js promises, and whether the three shades read apart.
// tips: every kind of thing on the search page that has a tooltip, under a real pointer: its words,
// its delay, where it stands, what takes it away, on keyboard focus, and inside an open menu.
// focus: every Tab stop of the library: whether anything on it changes when it has the focus.
// Usage: node kit/measure/manhwara-themes-tips-focus.mjs <Manhwara folder> <picture folder> [themes|tips|focus]
// (its web/dist built first: npm ci and npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, shots, only] = process.argv.slice(2);
if (!folder || !shots) { console.error('usage: manhwara-themes-tips-focus.mjs <Manhwara folder> <picture folder> [themes|tips|focus]'); process.exit(2); }
mkdirSync(shots, { recursive: true });
const page = await launch({ width: 1400, height: 1000 });
const base = pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href;

let failed = 0;
const say = (ok, what, got) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${got === undefined ? '' : ': ' + JSON.stringify(got)}`); };
const park = async () => { await page.mouse('mouseMoved', 1, 1, 'none'); await wait(350); };
const hover = async sel => { const at = await page.centre(sel); if (at) await page.mouse('mouseMoved', at.x, at.y, 'none'); return at; };

const light = (background, accent) => ({ preset: 'custom', background, accent, customSet: true });
const themes = [
    ...['midnight', 'slate', 'purple', 'forest', 'nord', 'dracula', 'rose', 'amber'].map(preset => [preset, { preset }]),
    ['light-paper', light('#f4f1ea', '#6e9be8')],
    ['light-white', light('#ffffff', '#e6b566')],
];
async function open(hash, theme) {
    await page.open(base + hash, 400);
    await page.js(`localStorage.setItem('manhwara.theme', ${JSON.stringify(JSON.stringify(theme))})`);
    await page.reload(2000);
}

// Runs in the page: a colour as [r, g, b, a]; what an element's words really stand on, its own
// translucent ground over each one under it down to the first opaque; WCAG contrast.
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.hkRead = (() => {
        const parse = c => { const n = c.match(/[\\d.]+/g).map(Number); return c.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : [n[0], n[1], n[2], n[3] ?? 1]; };
        const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3]));
        const ground = el => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] === 1) break; }
            return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255]); };
        const lum = rgb => { const v = rgb.map(x => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const contrast = (a, b) => { const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x); return +((h + 0.05) / (l + 0.05)).toFixed(2); };
        const read = el => { const g = ground(el), t = parse(getComputedStyle(el).color); return { ground: g.map(Math.round), words: contrast(t, g) }; };
        return { ground, contrast, read, parse };
    })();` });

async function themesPart() {
    for (const [name, theme] of themes) {
        await open('#screen=search&q=the', theme);
        const scheme = await page.js(`document.documentElement.style.colorScheme`);
        say(name.startsWith('light') ? scheme === 'light' : scheme === 'dark', `${name}: the theme applied`, scheme);
        const button = '.search-page .hk-sort-menu:not(.hk-sort-room)';
        const sort = await page.js(`(() => { const b = document.querySelector(${JSON.stringify(button)}), s = getComputedStyle(b); return { ...hkRead.read(b), border: s.borderTopWidth + ' ' + s.borderTopColor }; })()`);
        await page.click(button);
        await wait(400);
        const current = '#search-sort [aria-checked="true"]', other = '#search-sort .hk-menu-item:not([aria-checked="true"]):not([aria-disabled="true"])';
        const read = sel => page.js(`hkRead.read(document.querySelector(${JSON.stringify(sel)}))`);
        await hover(other); await wait(350);
        const onCurrent = await read(current), onOther = await read(other);
        if (name === 'midnight' || name.startsWith('light')) await page.shot(join(shots, `sort-menu-${name}.png`));
        await hover(current); await wait(350);
        const underPointer = await read(current);
        const panel = await page.js(`hkRead.ground(document.querySelector('#search-sort'))`);
        const apart = await page.js(`(() => { const c = (a, b) => hkRead.contrast(a, b); return { panelCurrent: c(${JSON.stringify(panel)}, ${JSON.stringify(onCurrent.ground)}), panelOther: c(${JSON.stringify(panel)}, ${JSON.stringify(onOther.ground)}), currentOther: c(${JSON.stringify(onCurrent.ground)}, ${JSON.stringify(onOther.ground)}), currentPointer: c(${JSON.stringify(onCurrent.ground)}, ${JSON.stringify(underPointer.ground)}) }; })()`);
        const floor = 8;
        say(onOther.words >= floor, `${name}: words on another item under the pointer (7 %) clear ${floor}`, onOther.words);
        say(onCurrent.words >= floor, `${name}: words on the current item (12 %) clear ${floor}`, onCurrent.words);
        say(underPointer.words >= floor, `${name}: words on the current item under the pointer (16 %) clear ${floor}`, underPointer.words);
        say(apart.currentOther > 1.02 && apart.currentPointer > 1.02, `${name}: the shades read apart`, apart);
        console.log(`     sort button: ${JSON.stringify(sort)}`);
        await page.key('Escape');
    }
}

async function tipsPart() {
    for (const name of ['midnight', 'light-paper']) {
        await open('#screen=search&q=the', themes.find(t => t[0] === name)[1]);
        // A set filter's chip, so its value's tooltip is among them.
        const type = '.search-page hk-filter .hk-chip';
        await page.click(type); await wait(400);
        const facet = await page.js(`document.querySelector('[popover]:popover-open .hk-facet:not([aria-disabled="true"])')?.textContent.trim()`);
        await page.click('[popover]:popover-open .hk-facet:not([aria-disabled="true"])'); await wait(1200);
        await page.key('Escape'); await park();
        console.log(`-- ${name}: a filter set by ${facet}`);
        const kinds = await page.js(`(() => { const seen = new Map();
            const sign = e => e.tagName.toLowerCase() + '.' + [...e.classList].sort().join('.') + (e.getAttribute('aria-disabled') === 'true' ? ':greyed' : '');
            [...document.querySelectorAll('.search-page [data-tip], .search-page .hk-icon-button[aria-label], .search-page .hk-icons > button[aria-label]')].forEach((e, i) => {
                if (!e.checkVisibility() || seen.has(sign(e))) return; e.dataset.hkTipCase = i; seen.set(sign(e), { sel: '[data-hk-tip-case="' + i + '"]', sign: sign(e), want: e.getAttribute('data-tip') || e.getAttribute('aria-label') }); });
            return [...seen.values()]; })()`);
        say(kinds.length >= 4, `${name}: kinds of thing with a tooltip (a chip, a view's icon, a title, a link)`, kinds.length);
        const tipNow = `(() => { const t = document.querySelector('.hk-tooltip.shown'); if (!t || getComputedStyle(t).opacity !== '1') return null; const r = t.getBoundingClientRect(), g = hkRead.read(t);
            return { text: t.textContent, x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, words: g.words }; })()`;
        for (const k of kinds) {
            await park();
            const at = await hover(k.sel);
            await wait(250);
            const early = await page.js(tipNow);
            await wait(650);
            const tip = await page.js(tipNow);
            const el = await page.js(`(() => { const r = document.querySelector(${JSON.stringify(k.sel)}).getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; })()`);
            const inWindow = tip && tip.x >= 8 && tip.r <= 1392 && tip.y >= 8 && tip.b <= 992;
            const clear = tip && (tip.y >= el.bottom || tip.b <= el.top);
            say(!early && tip?.text === k.want && inWindow && clear && tip.words >= 8, `${name}: ${k.sign}`, { want: k.want, got: tip?.text, early: !!early, at: at && [Math.round(at.x), Math.round(at.y)], tip: tip && [Math.round(tip.x), Math.round(tip.y), Math.round(tip.w)], words: tip?.words });
        }
        await page.shot(join(shots, `tip-last-${name}.png`));

        // What takes it away.
        const first = kinds.find(k => k.sign.includes(':greyed')) ?? kinds[0];
        const showing = async () => { await park(); await hover(first.sel); await wait(900); return !!(await page.js(tipNow)); };
        say(await showing(), `${name}: shown before each way of taking it away`);
        await park(); say(!await page.js(tipNow), `${name}: the pointer leaving takes it away`);
        await showing(); await page.key('Escape'); await wait(100); say(!await page.js(tipNow), `${name}: Esc takes it away`);
        await showing(); await page.js(`window.scrollBy(0, 40)`); await wait(200); say(!await page.js(tipNow), `${name}: a scroll takes it away`);
        await page.js(`window.scrollTo(0, 0)`);
        await showing(); { const at = await page.centre(first.sel); await page.mouse('mousePressed', at.x, at.y); await wait(100); say(!await page.js(tipNow), `${name}: a press takes it away`); await page.mouse('mouseReleased', at.x, at.y); await wait(100); }

        // At the window's foot it stands above what it names.
        await park();
        const scrolled = await page.js(`(() => { const t = [...document.querySelectorAll('.search-page .hk-row-main[data-tip]')].find(e => e.getBoundingClientRect().bottom > innerHeight); if (!t) return false; t.dataset.hkFoot = 1;
            const by = t.getBoundingClientRect().bottom - innerHeight + 4; let s = t.parentElement; while (s && !(s.scrollHeight > s.clientHeight && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; (s ?? document.scrollingElement).scrollBy(0, by); return true; })()`);
        say(scrolled, `${name}: a row below the window's foot to bring to it`);
        await wait(400);
        const footAt = await page.js(`(() => { const r = document.querySelector('[data-hk-foot]').getBoundingClientRect(); return { x: r.x + 60, y: r.bottom - 8, top: r.top, bottom: r.bottom }; })()`);
        await page.mouse('mouseMoved', footAt.x, footAt.y, 'none'); await wait(900);
        const foot = await page.js(tipNow);
        say(foot && foot.b <= footAt.top && foot.b <= 992, `${name}: at the window's foot, above what it names`, { tipBottom: foot?.b, top: footAt.top });
        await park(); await open('#screen=search&q=the', themes.find(t => t[0] === name)[1]);

        // On keyboard focus: at once.
        await page.js(`document.querySelector('.search-page input')?.focus()`);
        let keyed = null;
        for (let i = 0; i < 12 && !keyed; i++) { await page.key('Tab'); await wait(120); keyed = await page.js(tipNow); }
        say(!!keyed, `${name}: Tab reaches something whose tooltip shows at once`, keyed?.text);
        await page.key('Escape');

        // Inside an open menu: a greyed item saying why (the sort's, then any filter's). The tooltip is
        // an ordinary element; an open popover stands above everything ordinary, so where the two
        // overlap it would be hidden.
        await page.js(`document.activeElement?.blur()`); await park();
        const greyedIn = `(() => { const e = document.querySelector('[popover]:popover-open [aria-disabled="true"][data-tip]'); if (!e) return null; e.dataset.hkReason = 1; return e.getAttribute('data-tip'); })()`;
        await page.click('.search-page .hk-sort-menu:not(.hk-sort-room)'); await wait(400);
        let reason = await page.js(greyedIn);
        if (!reason) { await page.key('Escape'); await wait(200); }
        const chips = await page.js(`document.querySelectorAll('.search-page hk-filter .hk-chip').length`);
        for (let i = 0; i < chips && !reason; i++) {
            await page.js(`document.querySelectorAll('.search-page hk-filter .hk-chip')[${i}].dataset.hkChip = ${i}`);
            await page.click(`[data-hk-chip="${i}"]`); await wait(400);
            reason = await page.js(greyedIn);
            if (!reason) { await page.key('Escape'); await wait(200); }
        }
        say(!!reason, `${name}: a greyed item in a menu to try`, reason);
        if (!reason) continue;
        await hover('[data-hk-reason]'); await wait(900);
        const inMenu = await page.js(`(() => { const t = document.querySelector('.hk-tooltip.shown'), m = document.querySelector('[popover]:popover-open'); if (!t) return null; const a = t.getBoundingClientRect(), b = m.getBoundingClientRect();
            const w = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)), h = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
            return { text: t.textContent, covered: Math.round(w * h / (a.width * a.height) * 100), topLayer: t.matches(':popover-open'), under: document.elementsFromPoint(a.left + a.width / 2, a.top + a.height / 2)[0]?.tagName }; })()`);
        await page.shot(join(shots, `tip-in-menu-${name}.png`));
        say(inMenu && (inMenu.topLayer || inMenu.covered === 0), `${name}: a greyed facet's reason can be read over its menu`, inMenu);
        await page.key('Escape');
    }
}

async function focusPart() {
    await open('#screen=library', { preset: 'midnight' });
    const rows = await page.js(`document.querySelectorAll('.hk-row, .hk-card, .hk-cover-card').length`);
    say(rows > 0, 'the library has rows', rows);
    await page.js(`window.hkLook = el => { const parts = [el, el.parentElement, el.closest('.hk-search, .hk-field, label')].filter(Boolean);
        return parts.map(e => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderTopColor, s.backgroundColor].join('|'); }).join(' / '); }`);
    await park();
    await page.js(`scrollTo(0, 0)`);
    const stops = new Map();
    let previous = null;
    for (let i = 0; i < 70; i++) {
        await page.key('Tab'); await wait(180);
        // The one just left, now without the focus, against how it looked with it.
        const now = await page.js(`(() => { const out = {}; if (window.hkLeft) { out.changed = hkLook(window.hkLeft) !== window.hkWas; }
            const e = document.activeElement; if (!e || e === document.body) { window.hkLeft = null; return out; }
            const s = getComputedStyle(e); window.hkLeft = e; window.hkWas = hkLook(e);
            out.sign = e.tagName.toLowerCase() + '.' + [...e.classList].sort().join('.') + (e.getAttribute('aria-label') ? '[' + e.getAttribute('aria-label').replace(/\\d+/g, 'N').slice(0, 24) + ']' : '');
            out.look = s.outlineStyle === 'none' || parseFloat(s.outlineWidth) === 0 ? (s.boxShadow === 'none' ? 'no ring on it' : 'shadow ' + s.boxShadow) : s.outlineWidth + ' ' + s.outlineColor;
            return out; })()`);
        if (previous && now.changed !== undefined) { const seen = stops.get(previous.sign); seen.times++; if (!now.changed) seen.unchanged++; }
        previous = now.sign ? now : null;
        if (now.sign && !stops.has(now.sign)) stops.set(now.sign, { look: now.look, times: 0, unchanged: 0 });
    }
    for (const [sign, s] of stops) say(s.times === 0 || s.unchanged === 0, sign, s);
    await page.shot(join(shots, 'library-focus.png'));
}

if (!only || only === 'themes') await themesPart();
if (!only || only === 'tips') await tipsPart();
if (!only || only === 'focus') await focusPart();
say(page.errors.length === 0, 'no page errors', page.errors.slice(0, 5));
await page.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
