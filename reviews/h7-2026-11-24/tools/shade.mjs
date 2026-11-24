// Reads, every frame, the ground of an upright tab in the checks' page's #tabs-upright as the pointer comes
// onto it and leaves: is the shade's 120 ms seen, or does it arrive in ~25 (11-24, unexplained)?
// Needs serve.mjs on 5394. Run: node reviews/h7-2026-11-24/tools/shade.mjs
import { launch, wait } from '../../../checks/browser.mjs';
const b = await launch({ width: 1440, height: 1000 });
try {
    await b.load('http://localhost:5394/web/test/fixture.html');
    await wait(600);
    const sel = '#tabs-upright > .hk-tab:nth-child(2)';
    await b.js(`document.querySelector('${sel}').scrollIntoView({ block: 'center' })`);
    await wait(300);
    const at = await b.centre(sel);
    const log = `window.__s = []; { const t = document.querySelector('${sel}'), t0 = performance.now();
        const read = () => { const s = getComputedStyle(t); window.__s.push([Math.round(performance.now() - t0), s.backgroundColor, s.transitionProperty + ' / ' + s.transitionDuration]); if (performance.now() - t0 < 250) requestAnimationFrame(read); }; read(); }`;
    await b.mouse('mouseMoved', 5, 5);
    await wait(300);
    for (const [name, x, y] of [['in', at.x, at.y], ['out', 5, 5]]) {
        await b.js(log);
        await b.mouse('mouseMoved', x, y);
        await wait(400);
        console.log('— pointer', name);
        for (const [ms, c, tr] of JSON.parse(await b.js('JSON.stringify(window.__s)'))) console.log(String(ms).padStart(4), 'ms', c, ' ', tr);
    }
} finally { await b.close(); }
