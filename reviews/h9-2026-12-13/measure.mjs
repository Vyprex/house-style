// What part-2-variants.md says was measured as 7, 8 and 11 to 14 were drawn in taste.html: the letters of
// code a line of each dialog holds, the heights of rows, answers and tags, and where a heading's action ends;
// with 15 and 17, where Settings' tabs and section stand in each window drawn, and the theme dialog's sizes.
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
    const z = 0.33, at = (w, e) => Math.round((e.getBoundingClientRect().left - w.getBoundingClientRect().left) / z - 3), wd = e => Math.round(e.getBoundingClientRect().width / z);
    const places = [...document.querySelectorAll('[data-place]')].map(b => [b.dataset.place, [...b.querySelectorAll('.win')].map(w => { const t = w.querySelector('.hk-tabs'), s = w.querySelector('.hk-settings-section');
      return { win: wd(w) - 6, tabs: [at(w, t), at(w, t) + wd(t)], section: [at(w, s), at(w, s) + wd(s)], offMiddle: Math.round(at(w, s) + wd(s) / 2 - (wd(w) - 6) / 2) }; })]);
    const colours = [...document.querySelectorAll('[data-colours]')].map(b => { const d = b.querySelector('dialog'), l = [...d.querySelectorAll('.hk-color-label')];
      return { dialog: [d.offsetWidth, d.offsetHeight], picker: [...d.querySelectorAll('hk-color')].map(c => c.offsetWidth), label: l.map(x => [x.scrollWidth, x.clientWidth]) }; });
    return { ds, off, ans, tags, h, places, colours };
  })()`), null, 1));
} finally { await page.close(); }
