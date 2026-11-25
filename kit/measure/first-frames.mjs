// The two flashes the owner saw opening a part's tab (11-25): what kit.html and its stage draw in
// the frames after a part's link is pressed. kit.html loaded at one part, then each part's link
// pressed in turn; for each frame until the page is whole and 30 frames on, a recorder in kit.html
// notes the stage's address and what it draws: an hk-menu or hk-popover rendered while not open
// (with its opacity), and kit.html's own heading (The house kit) anywhere in the stage. Prints, for
// each part, the frames where either was seen.
// node kit/measure/first-frames.mjs [part …]
import { launch } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const { server, port } = await serveKit();
const base = `http://localhost:${port}`;
const p = await launch({ width: 1400, height: 1000 });
try {
    await p.load(`${base}/kit.html`);
    await p.js(`new Promise(r => { const t = () => document.documentElement.dataset.ready === 'true' ? r() : setTimeout(t, 20); t(); })`);
    const all = await p.js(`[...document.querySelectorAll('#kc-nav a')].map(a => a.hash.slice(1))`);
    const parts = process.argv.length > 2 ? process.argv.slice(2) : all;
    let seen = 0;
    for (const id of parts) {
        const r = await p.js(`new Promise(done => {
            const log = [];
            let n = 0, after = -1;
            const look = () => {
                const f = document.querySelector('.kc-stage iframe'), d = f?.contentDocument;
                const shown = [];
                if (d) for (const l of d.querySelectorAll('hk-menu, hk-popover')) {
                    if (l.matches(':popover-open')) continue;
                    const box = l.getBoundingClientRect(), s = getComputedStyle(l);
                    if (box.width && box.height && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0)
                        shown.push((l.id || l.localName) + (l.hasAttribute('popover') ? '' : ' (no popover)') + ' ' + (+s.opacity).toFixed(2));
                }
                const heading = d?.body && /The house kit/.test(d.body.innerText) ? 'heading in the stage' : '';
                log.push({ n, url: d ? d.URL.replace(location.origin, '') : '(no frame)', shown, heading });
                if (after < 0 && document.documentElement.dataset.ready === 'true') after = n;
                if (after >= 0 && n - after >= 30) return done(log);
                n++; requestAnimationFrame(look);
            };
            document.querySelector('#kc-nav a[href="#${id}"]').click();
            look();
        })`);
        const bad = r.filter(f => f.shown.length || f.heading);
        console.log(`${id}: ${r.length} frames; ${bad.length ? bad.length + ' with a flash:' : 'nothing seen'}`);
        for (const f of bad.slice(0, 12)) console.log(`   frame ${f.n} ${f.url}: ${[...f.shown, f.heading].filter(Boolean).join('; ')}`);
        seen++;
    }
    console.log(`${seen} parts pressed`);
} finally {
    await p.close();
    server.kill();
}
