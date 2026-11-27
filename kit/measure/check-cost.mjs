// What a tick box's press and a row's switch cost on a long list (H7's "not yet measured": the
// kit's :has() rules over aria-checked). The list's stage grown to about 500 rows (or cards, or
// covers), one row ticked first so the list's own "one is ticked" state stays put, then a second
// row's box pressed on and off by real clicks, each press traced with Chrome's timeline: the style
// recalculations it caused and the elements they styled. The same with the :has() rules over
// aria-checked taken out, and with every :has() rule taken out, beside it: what a press costs as
// built against what it would without them. The row's own subtree is what a press must style.
// node kit/measure/check-cost.mjs   (about two minutes)
import { readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const ROWS = 500, TIMES = 4;
const cases = [
    { name: 'rows, tick box', query: 'part=list&picks=on&gap=24', item: '.hk-row', press: '.hk-check' },
    { name: 'rows, switch', query: 'part=list&picks=on&switch=on&gap=24', item: '.hk-row', press: 'hk-switch:not([disabled]) button' },
    { name: 'cards, tick box', query: 'part=list&picks=on&kind=cards', item: '.hk-card', press: '.hk-check' },
    { name: 'covers, tick box', query: 'part=list&picks=on&kind=covers', item: '.hk-cover-card', press: '.hk-check' },
];
// --each: the rules over aria-checked taken out but one, each in turn (a rule as kit.css writes it,
// found by its line's start).
const kept = ['.hk-row:has(.hk-check', '.hk-row:is([aria-disabled', 'hk-picks :is(.hk-row, .hk-card, .hk-cover-card):is(:hover', '.hk-card-list > .hk-card:has(.hk-check', '.hk-cover-card:has(.hk-check'];
const ways = process.argv[2] === '--each' ? [['none of them', 'checked'], ...kept.map(k => [`only ${k.slice(0, 26)}`, 'checked', k])]
    : [['as built', null], ['no :has() over aria-checked', 'checked'], ['no :has() at all', 'all']];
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

    async function measure(c, out, keep = '') {
        await p.load(`http://localhost:${port}/configurator/stage.html?${c.query}`);
        await wait(800);
        const set = await p.js(`(() => {
            const items = [...document.querySelectorAll('#stage ${c.item}')].filter(e => e.querySelector('${c.press}')), parent = items[0].parentElement;
            let n = 0; while (parent.querySelectorAll(':scope > ${c.item}').length < ${ROWS}) parent.append(items[n++ % items.length].cloneNode(true));
            let dropped = 0;
            const out = ${JSON.stringify(out)}, keep = ${JSON.stringify(keep)};
            const drops = s => out === 'all' ? s.includes(':has(') : out === 'checked' && /:has\\([^{]*aria-checked/.test(s) && !(keep && s.startsWith(keep));
            for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch { continue; }
                const drop = (list, owner) => { for (let i = list.length - 1; i >= 0; i--) { const r = list[i];
                    if (r.cssRules && !r.selectorText) drop(r.cssRules, r);
                    else if (out && r.selectorText && drops(r.selectorText)) { dropped++; owner.deleteRule(i); } } };
                drop(rules, sheet); }
            const all = [...parent.querySelectorAll(':scope > ${c.item}')], mine = all.filter(e => e.querySelector('${c.press}'));
            mine[1].querySelector('${c.press}').dataset.m = 'first'; mine[3].querySelector('${c.press}').dataset.m = 'pressed';
            mine[3].scrollIntoView({ block: 'center' });
            return { items: all.length, elements: document.querySelectorAll('#stage *').length, own: mine[3].querySelectorAll('*').length + 1, dropped }; })()`);
        await wait(500);
        if (c.press === '.hk-check') await p.click('[data-m="first"]');
        await wait(500);
        const per = [];
        for (let i = 0; i < TIMES * 2; i++) {
            events = [];
            await send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline'] } });
            await wait(150);
            await p.click('[data-m="pressed"]');
            await wait(700);
            await new Promise(r => { done = r; send('Tracing.end'); });
            const click = events.find(e => e.name === 'EventDispatch' && e.args?.data?.type === 'click')?.ts ?? 0;
            per.push(events.filter(e => e.ts >= click && e.name === 'UpdateLayoutTree' && e.ph === 'X').reduce((n, e) => n + (e.args?.elementCount ?? 0), 0));
            await wait(150);
        }
        return { ...set, per, checked: await p.js(`document.querySelector('[data-m="pressed"]').getAttribute('aria-checked')`) };
    }

    console.log(`Chrome ${(await p.send('Browser.getVersion')).result.product}; ${ROWS} items wanted, ${TIMES} presses each way, elements styled per press`);
    for (const c of cases) {
        console.log(`\n${c.name} (${c.query})`);
        for (const [name, out, keep] of ways) {
            const r = await measure(c, out, keep);
            console.log(`  ${name.padEnd(28)} ${String(r.items).padStart(4)} items, ${r.elements} elements, the pressed one ${r.own}${out ? `, ${r.dropped} rules out` : ''}: ${r.per.join(' ')}`);
        }
    }
    if (p.errors.length) console.log('\npage errors:', p.errors.slice(0, 5));
} finally { ws?.close(); await p.close(); server.kill(); }
