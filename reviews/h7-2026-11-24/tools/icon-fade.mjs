// Reads the icon's colour of the tab left, every 40 ms after a press, in each of taste.html's
// A panes: an icon that fades goes straight from the accent toward grey; one that snaps shows the
// full ink first (the flicker the owner saw, 11-24). Run: node reviews/h7-2026-11-24/tools/icon-fade.mjs
import { launch, wait } from '../../../checks/browser.mjs';
const b = await launch({ width: 1440, height: 1000 });
try {
    await b.load(new URL('../taste.html', import.meta.url).href);
    await wait(400);
    await b.js(`window.__s = []; for (const s of document.querySelectorAll('[data-a]')) { const t = s.querySelectorAll('.hk-tab'); const ic = t[0].querySelector('.hk-icon');
        t[2].click(); const kind = s.dataset.a, at = performance.now();
        const read = () => { window.__s.push([kind, Math.round(performance.now() - at), getComputedStyle(ic).color]); if (performance.now() - at < 300) setTimeout(read, 40); }; read(); }`);
    await wait(600);
    for (const [k, ms, c] of JSON.parse(await b.js('JSON.stringify(window.__s)'))) console.log(k.padEnd(4), String(ms).padStart(3), 'ms', c);
} finally { await b.close(); }
