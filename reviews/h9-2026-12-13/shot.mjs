// Pictures of taste.html's sections, to look at each part as it is drawn: each section's, one file a
// section, and what runs over its width or fails in the page.
// Usage: node reviews/h9-2026-12-13/shot.mjs <folder for the pictures> [dark|white] [first] [last] [width]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';

const [out, theme = 'dark', first = '1', last = '99', width = '1440'] = process.argv.slice(2);
if (!out) throw new Error('Name a folder for the pictures');
mkdirSync(out, { recursive: true });
const page = await launch({ width: +width, height: 1000 });
try {
    await page.load(new URL('taste.html', import.meta.url).href);
    await page.drawn();
    if (theme === 'white') { await page.click('#look'); await wait(500); }
    const all = await page.js(`[...document.querySelectorAll('section')].map(s => { const r = s.getBoundingClientRect();
        return { n: parseInt(s.querySelector('h2').textContent), y: r.y + scrollY - 8, height: r.height + 16, over: s.scrollWidth > s.clientWidth }; })`);
    const shown = all.filter(b => b.n >= +first && b.n <= +last);
    for (const b of shown) {
        const r = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: b.y, width: +width, height: b.height, scale: 1 } });
        const file = join(out, `${theme}-${b.n}.png`);
        writeFileSync(file, Buffer.from(r.result.data, 'base64'));
        console.log(`${file}  ${Math.round(b.height)} high${b.over ? '  RUNS OVER ITS WIDTH' : ''}`);
    }
    console.log(`${shown.length} of ${all.length} sections, ${page.errors.length} errors${page.errors.length ? ': ' + page.errors.join(' | ') : ''}`);
} finally { await page.close(); }
