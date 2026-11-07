// Reads the chapter words of the first queue row, opened, in Manhwara's Downloads as rebuilt from
// the kit (the house-kit branch's built app), read-only: each one's classes, colour, size and place.
// Usage: node kit/measure/house-kit-queue-words.mjs <Manhwara house-kit folder> [width]
// (its web/dist built first: npm run build in its web/.)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { launch, wait } from '../../checks/browser.mjs';

const [folder, w = '1400'] = process.argv.slice(2);
if (!folder) { console.error('usage: house-kit-queue-words.mjs <Manhwara house-kit folder> [width]'); process.exit(2); }
const page = await launch({ width: Number(w), height: 1000 });
await page.open(pathToFileURL(join(folder, 'web', 'dist', 'index.html')).href + '#screen=downloads', 1500);
await page.js(`document.querySelector('.hk-row-toggle').click()`);
await wait(600);
console.log(await page.js(`JSON.stringify([...document.querySelectorAll('.hk-sub-rows .dl-words')].slice(0, 4).map(e => {
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    return { cls: e.className, text: e.textContent, color: s.color, size: s.fontSize, x: +r.x.toFixed(1), w: +r.width.toFixed(1) }; }), null, 1)`));
console.log('page errors:', page.errors.length ? page.errors : 'none');
process.exit(0);
