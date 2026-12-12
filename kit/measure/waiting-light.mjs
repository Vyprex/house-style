// What the waiting placeholder's light costs on rows out of view (Manhwara's re-audit, 12-12, fault
// 4: its stand-ins kept off .hk-waiting for it). The list's stage, as cards, covers or rows, grown to
// about 500 items, each made a placeholder (.hk-waiting), the window at the list's top; then for 3 s
// Chrome's timeline records the renderer's work: the time its main thread and its compositor spend
// in tasks, and the frames drawn. Each way: as built (a placeholder always laid out, every light
// running), as before the fix (a placeholder row skipped off screen as a row is), only the lights in
// the window running (the others' ::after with no animation), and none.
// Found, Chrome 159, 12-12: as before, rows cost the main thread ~900 ms in 3 s (a style, intersection
// and pre-paint pass each frame, for the lights in rows just out of view), as built ~4; the
// compositor ~250 against ~175 with only the lights in view; cards and covers level either way.
// node kit/measure/waiting-light.mjs   (about a minute)
import { readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const ITEMS = 500, SECONDS = 3, TIMES = 3;
const cases = [
    { name: 'cards', query: 'part=list&kind=cards', item: '.hk-card' },
    { name: 'covers', query: 'part=list&kind=covers', item: '.hk-cover-card' },
    { name: 'rows', query: 'part=list&gap=24', item: '.hk-row' },
];
const ways = ['as built', 'as before', 'only in view', 'no light'];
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

    async function measure(c, way) {
        await p.load(`http://localhost:${port}/configurator/stage.html?${c.query}`);
        await wait(800);
        const set = await p.js(`(() => {
            const items = [...document.querySelectorAll('#stage ${c.item}')], parent = items[0].parentElement;
            let n = 0; while (parent.querySelectorAll(':scope > ${c.item}').length < ${ITEMS}) parent.append(items[n++ % items.length].cloneNode(true));
            const all = [...parent.querySelectorAll(':scope > ${c.item}')], way = ${JSON.stringify(way)};
            for (const e of all) { if (way === 'as before' && getComputedStyle(e).contentVisibility === 'auto') e.dataset.skipped = '';
                e.classList.add('hk-waiting'); e.setAttribute('aria-hidden', 'true'); }
            scrollTo(0, 0); parent.scrollIntoView({ block: 'start' });
            const out = e => { const r = e.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; };
            const still = way === 'no light' ? all : way === 'only in view' ? all.filter(out) : [];
            for (const e of still) e.dataset.still = '';
            document.head.insertAdjacentHTML('beforeend', '<style>[data-still]::after { animation: none !important; } [data-skipped] { content-visibility: auto !important; }</style>');
            return { items: all.length, inView: all.filter(e => !out(e)).length,
                running: document.getAnimations().filter(a => a.animationName === 'hk-shimmer' && a.playState === 'running').length }; })()`);
        await wait(1000);
        events = [];
        await send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['toplevel', 'devtools.timeline', 'disabled-by-default-devtools.timeline.frame', '__metadata'] } });
        await wait(SECONDS * 1000);
        await new Promise(r => { done = r; send('Tracing.end'); });
        const names = new Map(events.filter(e => e.name === 'thread_name').map(e => [`${e.pid}:${e.tid}`, e.args.name]));
        const renderer = events.find(e => e.name === 'thread_name' && e.args.name === 'CrRendererMain')?.pid;
        const busy = thread => events.filter(e => e.pid === renderer && names.get(`${e.pid}:${e.tid}`) === thread && e.ph === 'X'
            && e.cat === 'toplevel' && /RunTask/.test(e.name)).reduce((n, e) => n + (e.dur ?? 0), 0) / 1000;
        const frames = events.filter(e => e.pid === renderer && e.name === 'DrawFrame').length;
        return { ...set, main: busy('CrRendererMain'), compositor: busy('Compositor'), frames };
    }

    console.log(`Chrome ${(await p.send('Browser.getVersion')).result.product}; ${ITEMS} placeholders, ${SECONDS} s traced, ${TIMES} times each way;`
        + ' ms busy on the renderer\'s main thread, on its compositor, frames drawn');
    for (const c of cases) {
        console.log(`\n${c.name} (${c.query})`);
        for (const way of ways) {
            const r = [];
            for (let i = 0; i < TIMES; i++) r.push(await measure(c, way));
            console.log(`  ${way.padEnd(12)} ${r[0].items} items, ${r[0].inView} in view, ${String(r[0].running).padStart(3)} lights started: main ${r.map(x => x.main.toFixed(0)).join(' ')}; compositor ${r.map(x => x.compositor.toFixed(0)).join(' ')}; frames ${r.map(x => x.frames).join(' ')}`);
        }
    }
    if (p.errors.length) console.log('\npage errors:', p.errors.slice(0, 5));
} finally { ws?.close(); await p.close(); server.kill(); }
