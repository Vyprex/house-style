// What columns.js costs a list filled in steps (H9, Manhwara's request of 12-12: the Library's 150
// rows, 24 a frame, took 70 to 200 ms a step, growing with the rows already drawn). On the list's
// stage, stand-in rows with no cells are replaced by rows 24 a frame, as Manhwara's fill does; for
// each step, in ms: the layout the rows themselves need, then what hearing of them costs (every
// observer of the page, columns.js nearly all of it), run in the microtask after the write. Each
// title and button its own words, as in a library.
// Usage: node kit/measure/fill-in-steps.mjs [rows, 150] [a step, 24]
import { onStage, p, settled, finish } from '../web/test/suite.mjs';

const rows = +(process.argv[2] ?? 150), step = +(process.argv[3] ?? 24);
for (const [name, query] of [['plain', 'picks=off&gap=24&picture=cover'], ['with continue buttons', 'picks=off&gap=24&picture=cover&continue=on']]) {
    const runs = [];
    for (let run = 0; run < 3; run++) {
        await onStage(query); await settled();
        runs.push(JSON.parse(await p.js(`(async () => {
            const list = document.getElementById('list'), from = [...list.querySelectorAll('.hk-row')], into = from[0].parentElement;
            const frame = () => new Promise(r => requestAnimationFrame(r));
            const made = Array.from({ length: ${rows} }, (_, i) => { const r = from[i % from.length].cloneNode(true);
                r.querySelector('.hk-row-text > :first-child').append(' ' + i);
                r.querySelector('.hk-progress-button > span:first-child')?.append(' ' + i % 7); return r; });
            // The first row kept drawn: before H9 a first row with no cells threw.
            const stand = made.map((_, i) => i ? Object.assign(document.createElement('div'), { className: 'hk-row', style: 'height: 67px' }) : made[0]);
            into.replaceChildren(...stand); await frame(); await frame(); await frame();
            const out = [];
            for (let at = 1; at < made.length; at += ${step}) {
                await frame();
                for (let i = at; i < Math.min(made.length, at + ${step}); i++) stand[i].replaceWith(made[i]);
                const t0 = performance.now(); document.body.offsetWidth; const t1 = performance.now();
                await new Promise(r => queueMicrotask(r));
                out.push([t1 - t0, performance.now() - t1]);
            }
            return JSON.stringify(out); })()`)));
    }
    // Each step's middle of the three runs.
    const mid = (s, k) => runs.map(r => r[s][k]).sort((a, b) => a - b)[1];
    const steps = runs[0].map((_, s) => [mid(s, 0), mid(s, 1)]);
    console.log(`${name}: heard ${steps.map(s => Math.round(s[1])).join(' ')} = ${Math.round(steps.reduce((n, s) => n + s[1], 0))} ms; the rows' own layout ${steps.map(s => Math.round(s[0])).join(' ')} = ${Math.round(steps.reduce((n, s) => n + s[0], 0))} ms`);
}
await finish();
