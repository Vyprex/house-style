// What inside a layer changes its look as the layer closes (Agora's dialog field, 12-12): each menu,
// panel and dialog of the checks' page opened by its button, focus put in its text field where it
// has one, closed by Esc, and the looks of everything in it read in the first frames of the fade
// against those before it. Prints, for each, what had focus and what changed.
// node kit/measure/closing-looks.mjs
import { launch } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const { server, port } = await serveKit();
const p = await launch({ width: 1400, height: 900 });
try {
    await p.load(`http://localhost:${port}/web/test/fixture.html`);
    await p.drawn();
    const all = JSON.parse(await p.js(`JSON.stringify([...document.querySelectorAll('[data-menu], [data-dialog]')].map(b => [b.dataset.menu ? 'menu' : 'dialog', b.dataset.menu || b.dataset.dialog]))`));
    const seen = new Set();
    for (const [kind, id] of all) {
        if (seen.has(id)) continue;
        seen.add(id);
        const r = await p.js(`(async () => {
            const wait = ms => new Promise(r => setTimeout(r, ms));
            const layer = document.getElementById(${JSON.stringify(id)});
            if (!layer) return 'not there';
            const opener = document.querySelector('[data-${kind}="${id}"]');
            opener.scrollIntoView({ block: 'center' }); opener.click(); await wait(450);
            const open = () => layer.open === true || layer.matches(':popover-open');
            if (!open()) return 'did not open';
            const field = [...layer.querySelectorAll('input:not([type=checkbox]):not([type=range]), textarea')].find(f => f.checkVisibility());
            field?.focus(); await wait(300);
            const props = ['backgroundColor', 'borderTopColor', 'outlineStyle', 'outlineColor', 'boxShadow', 'color', 'opacity'];
            const els = [...layer.querySelectorAll('*')].filter(e => e.checkVisibility());
            const read = () => els.map(e => { const c = getComputedStyle(e); return props.map(k => c[k]); });
            const was = read(), had = document.activeElement;
            // A field may spend the first Esc on itself.
            for (let i = 0; i < 2 && open(); i++) document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
            if (open()) return 'still open';
            const out = new Set();
            let frames = 0;
            for (let i = 0; i < 12; i++) {
                await new Promise(r => requestAnimationFrame(r));
                if (!layer.checkVisibility()) break;
                frames++;
                read().forEach((look, n) => look.forEach((v, k) => {
                    if (v !== was[n][k]) out.add((els[n] === had ? 'the one with focus: ' : els[n].localName + '.' + els[n].getAttribute('class') + ': ') + props[k]);
                }));
            }
            await wait(300);
            return 'focus on ' + had.localName + ', ' + frames + ' frames: ' + ([...out].join(' | ') || 'nothing');
        })()`);
        console.log(`${kind} ${id}: ${r}`);
        await p.key('Escape'); await p.key('Escape');
    }
} finally {
    await p.close();
    server.kill();
}
