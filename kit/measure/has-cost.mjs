// Which selectors, the :has() ones above all, a press on a long list still costs (H7, after the
// press's fixes, 2466d0b): unfold.mjs's list (the list's stage grown to about 500 rows, the CPU
// slowed 4×, a row near the top opened and closed by a real click), the kit as built, each press
// traced with Chrome's selector stats (the trace category DevTools' "Enable CSS selector stats"
// turns on). Prints, for opening and for closing, the style recalculations the press caused, the
// elements they styled and their time, and the selectors that took the most of it, each one's time
// (as timed with the stats on, which slows matching: the shares count, not the sums), how often it
// was tried and matched; :has() ones marked; and how many scrollbars' hidden the presses turned
// (a sub-rows box not drawn read 0/0, 2026-11-27). Read 2026-11-24: STATUS.md § Now.
// browser.mjs does not pass on the browser's events, so this finds its own Chrome's port (the one
// house-chrome- profile launch() made) and opens a second connection to the page for the trace.
// node kit/measure/has-cost.mjs   (about a minute)
// node kit/measure/has-cost.mjs '.hk-list):has(.hk-row-toggle)' ...   each rule whose selector holds
//   one of these words taken out of the kit's sheets first, to see what the press costs without it
// node kit/measure/has-cost.mjs --each   every :has() rule taken out but one, each in turn, the CPU
//   not slowed and no stats: how many elements one open and one close style with it alone (with
//   none, the opened group's; about five minutes)
// --short with any of these: the pressed row's sub-rows cut to three, so its box fits them, as a
//   series of few chapters does (every box on the stage holds 12 and scrolls)
import { readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const ROWS = 500, TIMES = 5, RATE = 4;
const args = process.argv.slice(2), short = args.includes('--short'), each = args.includes('--each');
const words = each ? [] : args.filter(a => a !== '--short'), TOP = words.length ? 6 : 25;
const profiles = () => readdirSync(tmpdir()).filter(n => n.startsWith('house-chrome-'));
const had = new Set(profiles());
const { server, port } = await serveKit();
const p = await launch({ width: 1400, height: 1000 });
let ws;
try {
    const made = profiles().filter(n => !had.has(n));
    if (made.length !== 1) throw new Error(`${made.length} new house-chrome- profiles, not 1: is another Chrome starting?`);
    const devPort = readFileSync(join(tmpdir(), made[0], 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0];
    const target = (await (await fetch(`http://127.0.0.1:${devPort}/json`)).json()).find(t => t.type === 'page');
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((ok, no) => { ws.addEventListener('open', ok); ws.addEventListener('error', no); });
    let id = 0, events = [], done = null;
    const pending = new Map();
    ws.addEventListener('message', m => {
        const d = JSON.parse(m.data);
        if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
        if (d.method === 'Tracing.dataCollected') events.push(...d.params.value);
        if (d.method === 'Tracing.tracingComplete') done?.();
    });
    const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

    // The list grown, the rules a selector of which holds one of `out` taken out but those in `kept`
    // (exact selectors), then `times` opens and closes, each traced; `stats`, the selectors timed too.
    async function press({ out = [], kept = [], times = TIMES, rate = RATE, stats = true }) {
        await p.load(`http://localhost:${port}/configurator/stage.html?part=list&sub-rows=on&picks=off&picture=cover&gap=24`);
        await wait(800);
        const rows = await p.js(`(() => {
            const groups = [...document.querySelectorAll('#stage .hk-row-group')], parent = groups[0].parentElement;
            let n = 0; while (parent.querySelectorAll(':scope > .hk-row-group, :scope > .hk-row').length < ${ROWS}) parent.append(groups[n++ % groups.length].cloneNode(true));
            const dropped = [], out = ${JSON.stringify(out)}, kept = ${JSON.stringify(kept)};
            for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch { continue; }
                const drop = (list, owner) => { for (let i = list.length - 1; i >= 0; i--) { const r = list[i];
                    if (r.cssRules && !r.selectorText) drop(r.cssRules, r);
                    else if (out.some(w => r.selectorText?.includes(w)) && !kept.includes(r.selectorText)) { dropped.push(r.selectorText); owner.deleteRule(i); } } };
                drop(rules, sheet); }
            return parent.querySelectorAll(':scope > .hk-row-group, :scope > .hk-row').length + ' rows, ' + document.querySelectorAll('#stage .hk-row').length + ' with the sub-rows'
                + (out.length && !kept.length ? '; taken out: ' + (dropped.join(' | ') || 'nothing') : ''); })()`);
        await wait(800);
        if (short) await p.js(`[...document.getElementById(document.querySelector('#stage .hk-row-toggle').getAttribute('aria-controls')).querySelectorAll('.hk-row')].slice(3).forEach(r => r.remove())`);
        await p.js(`document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)').scrollIntoView({ block: 'start' })`);
        await p.js(`(() => { window.hkFlips = 0; new MutationObserver(rs => { for (const r of rs) if (r.target.matches('hk-scrollbar')) window.hkFlips++; })
            .observe(document.getElementById('stage'), { attributes: true, attributeFilter: ['hidden'], subtree: true }); })()`);
        await p.send('Emulation.setCPUThrottlingRate', { rate });
        const ways = { rows, open: { recalcs: 0, elements: 0, ms: 0, flips: 0, selectors: new Map() }, close: { recalcs: 0, elements: 0, ms: 0, flips: 0, selectors: new Map() } };
        for (let i = 0; i < times * 2; i++) {
            const way = ways[i % 2 === 0 ? 'open' : 'close'];
            events = [];
            await send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', ...(stats ? ['disabled-by-default-blink.debug'] : [])] } });
            await wait(150);
            await p.js('window.hkFlips = 0');
            await p.click('#stage .hk-row-toggle');
            await wait(rate > 1 ? 2500 : 800);
            way.flips += await p.js('window.hkFlips');
            await new Promise(r => { done = r; send('Tracing.end'); });
            // The recalculations after the click (the trace's own clock), each one's elements and time.
            const click = events.find(e => e.name === 'EventDispatch' && e.args?.data?.type === 'click')?.ts ?? 0;
            for (const e of events) {
                if (e.ts < click) continue;
                if (e.name === 'UpdateLayoutTree' && e.ph === 'X') { way.recalcs++; way.elements += e.args?.elementCount ?? 0; way.ms += e.dur / 1000; }
                for (const s of e.name === 'SelectorStats' ? e.args?.selector_stats?.selector_timings ?? [] : []) {
                    const k = way.selectors.get(s.selector) ?? { us: 0, tried: 0, matched: 0 };
                    k.us += s['elapsed (us)']; k.tried += s.match_attempts; k.matched += s.match_count;
                    way.selectors.set(s.selector, k);
                }
            }
            await wait(200);
        }
        await p.send('Emulation.setCPUThrottlingRate', { rate: 1 });
        return ways;
    }

    console.log(`Chrome ${(await p.send('Browser.getVersion')).result.product}; ${ROWS} rows wanted, `
        + (each ? 'one open and one close each way, the CPU not slowed' : `CPU ${RATE}× slower, ${TIMES} presses each way`) + (short ? '; the pressed row\'s sub-rows cut to 3' : ''));
    if (each) {
        await p.load(`http://localhost:${port}/configurator/stage.html?part=list&sub-rows=on&picks=off&picture=cover&gap=24`);
        const all = await p.js(`(() => { const out = new Set();
            const walk = list => { for (const r of list) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.selectorText?.includes(':has(')) out.add(r.selectorText); } };
            for (const sheet of document.styleSheets) { try { walk(sheet.cssRules); } catch { /* not ours */ } }
            return [...out]; })()`);
        const line = (w, what) => console.log(`  open ${String(w.open.elements).padStart(5)}  close ${String(w.close.elements).padStart(5)}  bars ${w.open.flips}/${w.close.flips}  ${what}`);
        line(await press({ out: [':has('], times: 1, rate: 1, stats: false }), '(no :has() rule)');
        for (const s of all) line(await press({ out: [':has('], kept: [s], times: 1, rate: 1, stats: false }), s.slice(0, 150));
        line(await press({ times: 1, rate: 1, stats: false }), '(every rule, as built)');
    } else {
        const ways = await press({ out: words });
        console.log(ways.rows);
        for (const name of ['open', 'close']) {
            const w = ways[name], all = [...w.selectors].sort((a, b) => b[1].us - a[1].us), sum = all.reduce((n, [, k]) => n + k.us, 0);
            const has = all.filter(([s]) => s.includes(':has(')).reduce((n, [, k]) => n + k.us, 0);
            console.log(`\n${name}, ${TIMES} presses: ${w.recalcs} recalculations, ${w.elements} elements styled, ${Math.round(w.ms)} ms (stats on), ${w.flips} scrollbars' hidden turned; `
                + `${all.length} selectors timed, ${Math.round(sum / 1000)} ms, of it :has() ${Math.round(has / 1000)} ms (${Math.round(100 * has / (sum || 1))}%)`);
            for (const [s, k] of all.slice(0, TOP))
                console.log(`  ${(k.us / 1000).toFixed(1).padStart(7)} ms ${String(Math.round(100 * k.us / (sum || 1))).padStart(3)}%  tried ${String(k.tried).padStart(7)}  matched ${String(k.matched).padStart(6)}  ${s.includes(':has(') ? 'HAS ' : '    '}${s.slice(0, 140)}`);
        }
    }
    if (p.errors.length) console.log('\npage errors:', p.errors.slice(0, 5));
} finally { ws?.close(); await p.close(); server.kill(); }
