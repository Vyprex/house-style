// What the FLIP's closing's heavy frames are (H7 item C, after 06e67f3): unfold.mjs's list (the
// list's stage grown to about 500 rows, the CPU slowed 4×), a row near the top opened untraced,
// then closed by a real click and traced (Chrome's timeline and its top-level tasks), each way of
// unfold.mjs named. Prints, for each close, the renderer's main-thread tasks after the click over
// LONG ms (ms from the click, their length) and what took them by self time (an event's length
// less the events inside it), the longest first; then, summed over the closes, the self time by
// name of every task after the click. Read 2026-11-25: STATUS.md § Now.
// Finds its own Chrome's port and opens a second connection for the trace, as has-cost.mjs.
// node kit/measure/flip-trace.mjs   (none, flip-both, flip-margin; about two minutes)
// node kit/measure/flip-trace.mjs flip-margin ...   those ways alone
import { readdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const ROWS = 500, TIMES = +(process.env.TIMES ?? 5), RATE = 4, LONG = 30, NAMES = 6;
const flip = await readFile(new URL('./flip-unfold.js', import.meta.url), 'utf8');
const all = {
    none: `{ const s = document.createElement('style'); s.textContent = '.hk-row-group[data-hk-unfolding] > .hk-sub-rows { animation: none; }'; document.head.append(s); }`,
    'flip-both': `globalThis.FLIP = { close: 'flip' };` + flip,
    'flip-margin': `globalThis.FLIP = { close: 'margin' };` + flip,
    'flip-open': `globalThis.FLIP = { close: 'none' };` + flip,
    'margin-still-rows': `globalThis.FLIP = { close: 'margin', still: 'rows' };` + flip,
    'margin-still-box': `globalThis.FLIP = { close: 'margin', still: 'box' };` + flip,
};
// Probes: a close as none, and the ten rows below the group given an animation of one property
// that changes nothing, ended after --motion, nothing else (what one such animation restyles).
for (const [k, frames] of [['translate', { translate: ['0 0', '0 0'] }], ['transform', { transform: ['none', 'none'] }], ['opacity', { opacity: [1, 1] }]])
    all['rows-' + k] = all.none + `document.addEventListener('click', e => { const g = e.target instanceof Element && e.target.closest('#stage .hk-row-toggle')?.closest('.hk-row-group'); if (!g) return;
        const rows = []; for (let n = g.nextElementSibling; n && rows.length < 10; n = n.nextElementSibling) rows.push(n);
        for (const r of rows) r.animate(${JSON.stringify(frames)}, 240); }, true);`;
// Closing at once, the pressed group changed at the press one way and changed back 300 ms later.
for (const [k, on, off] of [['folding', `g.setAttribute('data-folding', '')`, `g.removeAttribute('data-folding')`],
    ['margin', `g.style.marginBottom = '-10px'`, `g.style.marginBottom = ''`], ['other', `g.setAttribute('data-other', '')`, `g.removeAttribute('data-other')`]])
    all['set-' + k] = all['flip-open'] + `document.addEventListener('click', e => { const g = e.target instanceof Element && e.target.closest('#stage .hk-row-toggle')?.closest('.hk-row-group'); if (!g) return;
        if (g.querySelector('.hk-row-toggle').getAttribute('aria-expanded') === 'true') return; ${on}; setTimeout(() => { ${off}; }, 300); }, true);`;
// The same, the ten rows those below the window's foot (skipped by content-visibility: auto).
all['rows-below'] = all.none + `document.addEventListener('click', e => { const g = e.target instanceof Element && e.target.closest('#stage .hk-row-toggle')?.closest('.hk-row-group'); if (!g) return;
    const rows = []; for (let n = g.nextElementSibling; n && rows.length < 10; n = n.nextElementSibling) if (n.getBoundingClientRect().top > innerHeight) rows.push(n);
    for (const r of rows) r.animate({ translate: ['0 0', '0 0'] }, 240); }, true);`;
const ways = process.argv.length > 2 ? Object.fromEntries(process.argv.slice(2).map(w => [w, all[w]])) : { none: all.none, 'flip-both': all['flip-both'], 'flip-margin': all['flip-margin'] };
for (const [w, page] of Object.entries(ways)) if (!page) throw new Error(`no way ${w}; the ways: ${Object.keys(all).join(' ')}`);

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
    const categories = ['toplevel', 'devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink', 'cc', 'v8.execute',
        'disabled-by-default-devtools.timeline.invalidationTracking', ...(process.env.STATS ? ['disabled-by-default-blink.debug'] : [])];
    // STATS=1: a long task's selectors by how often they were tried (the stats slow the matching).
    const tried = t => { const m = new Map();
        for (const e of events) if (e.name === 'SelectorStats' && e.ts >= t.ts && e.ts <= t.ts + t.dur)
            for (const s of e.args?.selector_stats?.selector_timings ?? []) { const k = m.get(s.selector) ?? [0, 0]; k[0] += s.match_attempts; k[1] += s.match_count; m.set(s.selector, k); }
        const by = process.env.STATS === 'matched' ? 1 : 0;
        return [...m].sort((a, b) => b[1][by] - a[1][by]).slice(0, process.env.STATS === 'matched' ? 20 : 8).map(([s, [n, hit]]) => `\n      tried ${n}, matched ${hit}: ${s.slice(0, 130)}`).join(''); };
    // A long task's style invalidations: what was changed on which element, and why, the most first.
    const why = t => { const m = new Map();
        for (const e of events) if (/^Style.*InvalidationTracking$/.test(e.name) && e.ts >= t.ts - 50000 && e.ts <= t.ts + t.dur) {
            const d = e.args?.data ?? {}, k = `${e.name.replace('InvalidationTracking', '')} ${d.nodeName ?? ''} ${d.reason ?? ''} ${d.changedAttribute ?? d.changedClass ?? d.changedPseudo ?? d.changedId ?? d.extraData ?? ''}`.replace(/\s+/g, ' ');
            m.set(k, (m.get(k) ?? 0) + 1); }
        return [...m].sort((a, b) => b[1] - a[1]).slice(0, +(process.env.WHY ?? 14)).map(([k, n]) => `\n      ${n}× ${k.slice(0, 160)}`).join(''); };

    // The click's thread's complete events after the click, each one's self time.
    const tasks = () => {
        const click = events.find(e => e.name === 'EventDispatch' && e.args?.data?.type === 'click');
        if (!click) throw new Error('no click in the trace');
        const on = events.filter(e => e.ph === 'X' && e.pid === click.pid && e.tid === click.tid && e.ts + (e.dur ?? 0) >= click.ts)
            .sort((a, b) => a.ts - b.ts || b.dur - a.dur);
        // Nesting by time: each event's self time is its length less its children's.
        const stack = [];
        for (const e of on) {
            e.self = e.dur ?? 0; e.kids = [];
            while (stack.length && stack.at(-1).ts + stack.at(-1).dur <= e.ts) stack.pop();
            if (stack.length) { stack.at(-1).self -= e.dur ?? 0; e.top = stack[0]; } else e.top = e;
            stack.push(e);
        }
        const top = on.filter(e => e.top === e);
        for (const e of on) if (e.top !== e) e.top.kids.push(e);
        return { at: click.ts, top };
    };
    const selfs = (list, into = new Map()) => { for (const e of list) into.set(e.name, (into.get(e.name) ?? 0) + e.self); return into; };
    const show = m => [...m].sort((a, b) => b[1] - a[1]).slice(0, NAMES).filter(([, us]) => us >= 500).map(([n, us]) => `${n} ${Math.round(us / 1000)}`).join(', ');

    console.log(`Chrome ${(await p.send('Browser.getVersion')).result.product}; ${ROWS} rows wanted, CPU ${RATE}× slower, ${TIMES} closes each way; tasks over ${LONG} ms`);
    for (const [way, page] of Object.entries(ways)) {
        await p.load(`http://localhost:${port}/configurator/stage.html?part=list&sub-rows=on&picks=off&picture=cover&gap=24`);
        await wait(800);
        const rows = await p.js(`(() => {
            const groups = [...document.querySelectorAll('#stage .hk-row-group')], parent = groups[0].parentElement;
            let n = 0; while (parent.querySelectorAll(':scope > .hk-row-group, :scope > .hk-row').length < ${ROWS}) parent.append(groups[n++ % groups.length].cloneNode(true));
            // OUT='word|word': each kit rule whose selector holds one taken out first, as has-cost.mjs.
            // KEEP='a-b': of those rules, in the sheets' order, the a-th to the b-th (from 0) kept.
            const out = ${JSON.stringify(process.env.OUT?.split('|') ?? [])}, keep = ${JSON.stringify(process.env.KEEP?.split('-').map(Number) ?? null)}, dropped = [], found = [];
            const walk = (list, owner) => { for (let i = 0; i < list.length; i++) { const r = list[i];
                if (r.cssRules && !r.selectorText) walk(r.cssRules, r); else if (out.some(w => r.selectorText?.includes(w))) found.push([owner, r]); } };
            for (const sheet of document.styleSheets) { try { walk(sheet.cssRules, sheet); } catch { /* not ours */ } }
            found.forEach((f, n) => f.push(keep && n >= keep[0] && n <= keep[1]));
            for (const [owner, r, kept] of found.reverse()) if (kept) dropped.push('KEPT ' + r.selectorText); else { dropped.push(r.selectorText); owner.deleteRule([...owner.cssRules].indexOf(r)); }
            ${page}
            const top = parent.querySelectorAll(':scope > .hk-row-group, :scope > .hk-row');
            return top.length + ' rows, ' + document.querySelectorAll('#stage .hk-row').length + ' with the sub-rows, '
                + [...top].slice(1, 11).reduce((n, r) => n + r.querySelectorAll('*').length + 1, 0) + ' elements in the ten after the first, '
                + document.querySelector('#stage .hk-row-group:has(.hk-row-toggle) > .hk-sub-rows').querySelectorAll('*').length + ' in the pressed group\\'s sub-rows'
                + (out.length ? '; ' + found.length + ' rules found, ' + (keep ? dropped.filter(d => d.startsWith('KEPT')).join(' | ') : 'taken out: ' + dropped.join(' | ')).slice(0, 600) : ''); })()`);
        await wait(800);
        await p.js(`document.querySelector('#stage .hk-row-group:has(.hk-row-toggle)').scrollIntoView({ block: 'start' })`);
        await p.send('Emulation.setCPUThrottlingRate', { rate: RATE });
        console.log(`\n${way} (${rows})`);
        const sum = new Map();
        for (let i = 0; i < TIMES; i++) {
            await p.click('#stage .hk-row-toggle'); // open, untraced
            await wait(1500);
            events = [];
            await send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: categories } });
            await wait(150);
            await p.click('#stage .hk-row-toggle');
            await wait(2500);
            await new Promise(r => { done = r; send('Tracing.end'); });
            const { at, top } = tasks();
            selfs(top.flatMap(t => [t, ...t.kids]), sum);
            const long = top.filter(t => t.dur / 1000 > LONG);
            const styled = t => t.kids.filter(e => e.name === 'UpdateLayoutTree').map(e => e.args?.elementCount ?? '?').join('+') || 0;
            console.log(`  close ${i + 1}: ` + (long.map(t => `\n    +${Math.round((t.ts - at) / 1000)} ${Math.round(t.dur / 1000)} ms, ${styled(t)} elements styled: ${show(selfs([t, ...t.kids]))}${why(t)}${process.env.STATS ? tried(t) : ''}`).join('') || 'none'));
            await wait(200);
        }
        console.log(`  every task after the click, ${TIMES} closes: ${show(sum)}`);
        await p.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
    if (p.errors.length) console.log('\npage errors:', p.errors.slice(0, 5));
} finally { ws?.close(); await p.close(); server.kill(); }
