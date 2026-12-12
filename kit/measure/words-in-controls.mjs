// Where the words of a control of one height are drawn, in pixels: the middle of an H's ink against
// the middle of the ground it stands on, in device px, at every twentieth of a px of the screen and
// at four scales. What is read is the picture, not the layout: both are rounded as they are drawn,
// and a word starting at a part of a px rounds apart from its ground at some heights.
// Usage: node kit/measure/words-in-controls.mjs. For each scale and part, how often each offset came.

import { serveKit } from '../web/test/server.mjs';
import { launch } from '../../checks/browser.mjs';

const pills = more => `<hk-segmented class="${more}" value="b" aria-label="x"><button data-value="a">H</button><button data-value="b">zz</button></hk-segmented>`;
const parts = {
    pills: pills(''), 'pills apart': pills('hk-apart'), button: '<button class="hk-button">H</button>', 'button small': '<button class="hk-button small">H</button>',
    chip: '<button class="hk-chip">H</button>', 'see all': '<a class="hk-see-all">H</a>', tab: '<a class="hk-tab">H</a>', tag: '<span class="hk-tag">H</span>',
    'status pill': '<button class="hk-status-pill">H</button>', badge: '<span class="hk-badge">H</span>', 'badge small': '<span class="hk-badge small">H</span>',
};

const { server, port } = await serveKit();
const p = await launch();
try {
    await p.load(`http://localhost:${port}/web/test/fixture.html`);
    await p.drawn();
    await p.js(`(() => { const s = document.createElement('style'); s.textContent = '#ink { position: fixed; inset: 0; z-index: 99999; background: #000; } #ink > div { position: absolute; } #ink * { transition: none !important; }';
        const d = document.createElement('div'); d.id = 'ink'; document.head.append(s); document.body.append(d); })()`);
    const html = Object.entries(parts).flatMap(([name, part], i) => Array.from({ length: 20 }, (_, n) =>
        `<div data-part="${name}" style="left: ${10 + n * 115}px; top: ${(10 + i * 60 + n / 20).toFixed(2)}px">${part}</div>`)).join('');
    for (const scale of [1, 1.25, 1.5, 2]) {
        await p.send('Emulation.setDeviceMetricsOverride', { width: 2400, height: 800, deviceScaleFactor: scale, mobile: false });
        await p.js(`document.getElementById('ink').innerHTML = ${JSON.stringify(html)}`);
        await p.drawn(4);
        const shot = (await p.send('Page.captureScreenshot', { format: 'png' })).result.data;
        const read = await p.js(`(async () => { const im = new Image(); im.src = 'data:image/png;base64,${shot}'; await im.decode();
            const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
            return [...document.querySelectorAll('#ink > div')].map(d => { const e = d.querySelector('[data-value="a"]') ?? d.firstElementChild, b = e.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(e);
                const w = rg.getBoundingClientRect(), top = Math.round(b.top * ${scale}), end = Math.round(b.bottom * ${scale}), x = Math.floor(w.left * ${scale}), wide = Math.ceil(w.right * ${scale}) - x, high = end - top - 4;
                const px = g.getImageData(x, top + 2, wide, high).data, light = i => px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2];
                const rows = Array.from({ length: high }, (_, y) => Math.max(...Array.from({ length: wide }, (_, n) => light(y * wide + n)))), low = Math.min(...rows), span = Math.max(...rows) - low;
                const inked = rows.map(v => (v - low) / span > 0.4), first = inked.indexOf(true), last = inked.lastIndexOf(true) + 1;
                return [d.dataset.part, (first + last - high) / 2]; }); })()`);
        for (const name of Object.keys(parts)) {
            const came = new Map();
            for (const [part, off] of read) if (part === name) came.set(off, (came.get(off) ?? 0) + 1);
            console.log(`scale ${scale}`.padEnd(12) + name.padEnd(14) + [...came].sort((a, b) => a[0] - b[0]).map(([off, n]) => `${off} × ${n}`).join(', '));
        }
    }
} finally { await p.close(); server.kill(); }
process.exit(0);
