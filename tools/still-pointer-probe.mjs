// Does the browser itself mark what a moving layer brings under a still pointer (H9, part 1, 9)? A
// panel slides 300 px in from the window's side in 300 ms, its button ending under a pointer that
// never moves, and out again, five times: when the slide ended and when the button had, or lost,
// its :hover, in ms. Headless Chrome on the checks' page, opened through the kit's stack.
// Usage: node tools/still-pointer-probe.mjs

import { serveKit } from '../kit/web/test/server.mjs';
import { launch, wait } from '../checks/browser.mjs';

const { port } = await serveKit();
const p = await launch({ width: 1400, height: 900 });
try {
    await p.load(`http://localhost:${port}/web/test/fixture.html`); await p.drawn();
    await p.js(`(() => { document.body.insertAdjacentHTML('beforeend', '<style>#side{position:fixed;inset:0 0 0 auto;width:300px;height:100%;margin:0;border:0;transition:translate .3s,opacity .3s,display .3s allow-discrete,overlay .3s allow-discrete;translate:300px 0}#side:popover-open{translate:0 0}@starting-style{#side:popover-open{translate:300px 0}}</style><div id="side"><button id="sb" class="hk-button" style="position:absolute;top:10px;right:10px;width:100px">Close</button></div>');
        import('/web/layers.js').then(m => window.L = m); })()`);
    await wait(300);
    await p.mouse('mouseMoved', 1340, 30, 'none'); await wait(300);
    const when = (act, test) => p.js(`new Promise(done => { const t0 = performance.now(); let end = null; const el = document.getElementById('side');
        el.addEventListener('transitionend', e => { if (e.propertyName === 'translate') end = Math.round(performance.now() - t0); }, { once: true });
        ${act}; const f = () => { const t = performance.now() - t0; if (${test}) done({ slideEnded: end, marked: Math.round(t) }); else if (t > 4000) done({ slideEnded: end, marked: null }); else requestAnimationFrame(f); }; f(); })`);
    for (let i = 0; i < 5; i++) {
        console.log('opened', JSON.stringify(await when(`L.open(el)`, `document.getElementById('sb').matches(':hover')`)));
        await wait(700);
        console.log('closed', JSON.stringify(await when(`L.close(el)`, `!document.getElementById('sb').matches(':hover') && document.querySelectorAll(':hover').length > 1`)));
        await wait(700);
    }
} finally { await p.close?.(); process.exit(0); }
