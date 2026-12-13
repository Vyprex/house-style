// What a text cut short and a whole one say of themselves (scrollWidth / clientWidth, scrollHeight /
// clientHeight), on the checks' page in headless Chrome: one line and two clamped at line heights from
// normal to 1.45, a box a part of a px narrower than its words, and the kit's own titles. For the
// tooltip of a text cut short (reviews/h9-2026-12-13/part-4-words.md, 2).
// Usage: node kit/measure/cut-short.mjs

import { launch } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const { server, port } = await serveKit();
const p = await launch({ width: 1400, height: 900 });
try {
 await p.load(`http://localhost:${port}/web/test/fixture.html`); await p.drawn();
 console.log(await p.js(`(() => { const out = [];
  const box = document.createElement('div'); box.style.cssText='position:fixed;top:0;left:0;z-index:99'; document.body.append(box);
  const m = (name, el) => out.push(name + ': w ' + el.scrollWidth + '/' + el.clientWidth + ' h ' + el.scrollHeight + '/' + el.clientHeight);
  const one = (css, t) => { const d = document.createElement('div'); d.style.cssText = css; d.textContent = t; box.append(d); return d; };
  const nw = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
  for (const lh of ['normal','1','1.1','1.2','1.3','1.45']) m('whole one line lh ' + lh, one(nw + 'width:300px;line-height:' + lh, 'Ågjpqy whole'));
  const clamp = 'overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;width:120px;';
  for (const lh of ['normal','1','1.1','1.2','1.3','1.45']) { m('clamp whole lh ' + lh, one(clamp + 'line-height:' + lh, 'Ågjpqy whole')); m('clamp cut lh ' + lh, one(clamp + 'line-height:' + lh, 'Ågjpqy whole and much more of it, over two lines for certain, gjpq')); }
  const r = document.createRange(), probe = one('white-space:nowrap;display:inline-block', 'Subpixel words here'); const w = probe.getBoundingClientRect().width;
  for (const d of [-0.1,-0.3,-0.5,-0.7,-1,0,0.2]) { const e = one(nw + 'width:' + (w + d) + 'px', 'Subpixel words here'); r.selectNodeContents(e); m('sub ' + d + ' (text ' + w.toFixed(2) + ', range ' + r.getBoundingClientRect().width.toFixed(2) + ', box ' + e.getBoundingClientRect().width.toFixed(2) + ')', e); }
  const inl = document.createElement('span'); inl.textContent = 'inline'; box.append(inl); m('inline', inl);
  box.remove();
  for (const s of ['.hk-cover-title', '.hk-cover-title > span', '.hk-row-text > *', '.hk-status-name']) { const es = [...document.querySelectorAll(s)].filter(e => e.clientWidth); for (const e of es.slice(0, 4)) m(s + ' <' + e.localName + '> ' + e.textContent.trim().slice(0, 25), e); }
  return out.join('\\n'); })()`));
} finally { await p.close(); server.kill(); }
process.exit(0);
