// What part-2-variants.md says was measured as 7, 8 and 11 to 14 were drawn in taste.html: the letters of
// code a line of each dialog holds, the heights of rows, answers and tags, and where a heading's action ends.
// Usage: node reviews/h9-2026-12-13/measure.mjs
import { launch } from '../../checks/browser.mjs';
const page = await launch({ width: 1440, height: 1000 });
try {
  await page.load(new URL('taste.html', import.meta.url).href); await page.drawn();
  console.log(JSON.stringify(await page.js(`(() => {
    const r = e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(v => Math.round(v * 10) / 10); };
    const ds = [...document.querySelectorAll('.diff-dialog')].map(d => { const s = d.querySelector('.diff .add span'), g = document.createRange(); g.selectNodeContents(s);
      return { dialog: d.offsetWidth, letters: (d.querySelector('.diff').clientWidth - 44) / (s.offsetWidth / s.textContent.length) }; });
    const off = [...document.querySelectorAll('[data-off]')].map(b => ({ rows: [...b.querySelectorAll('.hk-setting-row')].map(x => x.offsetHeight), op: [...b.querySelectorAll('[inert]')].map(e => getComputedStyle(e).opacity) }));
    const ans = [...document.querySelectorAll('[data-answers]')].map(b => [...b.querySelectorAll('.hk-answer')].map(a => a.offsetHeight));
    const tags = [...document.querySelectorAll('.hk-tags')].map(x => x.offsetHeight);
    const h = [...document.querySelectorAll('.heading-own, .heading-kit')].map(x => ({ h: x.offsetHeight, end: x.getBoundingClientRect().right - x.querySelector('.hk-button span').getBoundingClientRect().right }));
    return { ds, off, ans, tags, h };
  })()`), null, 1));
} finally { await page.close(); }
