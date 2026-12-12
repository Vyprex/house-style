// End-to-end checks for tools/compare.mjs using headless Chrome (checks/browser.mjs) on two
// temporary static build folders: isolated origins/localStorage, untouched files on disk,
// visibility: hidden mounting with live ResizeObserver across width changes, Old/New toggle
// and Alt+X flip hotkey (blocking Alt+X from reaching the app while letting normal keys and
// AltGr through), route/scroll sync without feedback loops, Sync toggle, Open New alone
// native Back/Forward with dormant bridge, and HTTP guards (403 traversal, 404 assets, SPA).
//
// Usage: node tests/compare.test.mjs

import { createHash } from 'node:crypto';
import { request as httpRequest } from 'node:http';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, wait } from '../checks/browser.mjs';
import { startCompare } from '../tools/compare.mjs';

let failures = 0;
const pass = (what) => console.log(`ok    ${what}`);
const fail = (what, detail = '') => { failures++; console.log(`FAIL  ${what}${detail ? `: ${detail}` : ''}`); };
const check = (cond, what, detail = '') => (cond ? pass(what) : fail(what, detail));

function fixtureHtml(tag) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<title>${tag}</title>
<style>
  html, body { margin: 0; padding: 0; }
  body { min-height: 2600px; font: 14px sans-serif; }
  #box { width: 100%; height: 80px; }
</style>
</head>
<body>
<div id="box">${tag}</div>
<a id="link-downloads" href="#screen=downloads">Downloads</a>
<input id="search" type="text" value="">
<script>
window.__tag = ${JSON.stringify(tag)};
window.__keys = [];
window.__popstates = 0;
window.__hashchanges = 0;
window.__resizeWidths = [];
window.__nativePushRef = history.pushState;

new ResizeObserver(entries => {
  for (const e of entries) window.__resizeWidths.push(Math.round(e.contentRect.width));
}).observe(document.getElementById('box'));

window.addEventListener('keydown', e => {
  window.__keys.push({ code: e.code, key: e.key, alt: e.altKey, ctrl: e.ctrlKey });
});
window.addEventListener('popstate', () => { window.__popstates++; });
window.addEventListener('hashchange', () => { window.__hashchanges++; });

window.addEventListener('message', e => {
  const d = e.data;
  if (!d || d.type !== 'test:cmd') return;
  let result;
  if (d.op === 'state') {
    result = {
      tag: window.__tag,
      origin: location.origin,
      route: location.pathname + location.search + location.hash,
      scrollX: Math.round(window.scrollX),
      scrollY: Math.round(window.scrollY),
      innerWidth: window.innerWidth,
      boxWidth: Math.round(document.getElementById('box').getBoundingClientRect().width),
      resizeWidths: window.__resizeWidths.slice(),
      keys: window.__keys.slice(),
      popstates: window.__popstates,
      hashchanges: window.__hashchanges,
      historyLength: history.length,
      storage: Object.assign({}, localStorage),
    };
  } else if (d.op === 'set-storage') {
    localStorage.setItem(d.key, d.value);
    result = localStorage.getItem(d.key);
  } else if (d.op === 'push') {
    history.pushState({ step: d.route }, '', d.route);
    result = location.pathname + location.search + location.hash;
  } else if (d.op === 'replace') {
    history.replaceState(history.state, '', d.route);
    result = location.pathname + location.search + location.hash;
  } else if (d.op === 'click-link') {
    document.getElementById('link-downloads').click();
    result = location.hash;
  } else if (d.op === 'scroll') {
    window.scrollTo(0, d.y);
    result = Math.round(window.scrollY);
  } else if (d.op === 'reset-keys') {
    window.__keys = [];
    result = true;
  }
  e.source.postMessage({ type: 'test:reply', id: d.id, result }, e.origin);
});
</script>
</body>
</html>`;
}

function hashFile(file) {
    return createHash('sha256').update(readFileSync(file)).digest('hex');
}

const tmp = mkdtempSync(join(tmpdir(), 'house-compare-test-'));
const oldDir = join(tmp, 'old');
const newDir = join(tmp, 'new');
let started;
let page;

try {
    const { mkdirSync } = await import('node:fs');
    mkdirSync(oldDir);
    mkdirSync(newDir);
    const oldIndex = join(oldDir, 'index.html');
    const newIndex = join(newDir, 'index.html');
    const oldBundle = join(oldDir, 'app.js');
    const newBundle = join(newDir, 'app.js');
    const sampleBundle = 'var fromApp = location.protocol === "http:" || location.protocol === "https:";\n';
    writeFileSync(oldIndex, fixtureHtml('OLD'), 'utf8');
    writeFileSync(newIndex, fixtureHtml('NEW'), 'utf8');
    writeFileSync(oldBundle, sampleBundle, 'utf8');
    writeFileSync(newBundle, sampleBundle, 'utf8');
    writeFileSync(join(oldDir, 'asset.txt'), 'old-asset', 'utf8');
    writeFileSync(join(newDir, 'asset.txt'), 'new-asset', 'utf8');

    const beforeOldHash = hashFile(oldIndex);
    const beforeNewHash = hashFile(newIndex);
    const beforeBundleHash = hashFile(oldBundle);

    started = await startCompare({ oldDir, newDir, port: 0, oldLabel: 'Old', newLabel: 'New' });

    // 1. Separate ports & HTTP guards
    check(
        started.wrapperPort !== started.oldPort &&
        started.wrapperPort !== started.newPort &&
        started.oldPort !== started.newPort,
        'wrapper, Old and New listen on three distinct ports',
        `${started.wrapperPort}, ${started.oldPort}, ${started.newPort}`
    );

    const oldHtmlRes = await fetch(started.oldUrl);
    const oldHtmlBody = await oldHtmlRes.text();
    check(oldHtmlRes.status === 200 && oldHtmlBody.includes('data-compare-bridge'), 'Old HTML injects bridge in memory');
    check(hashFile(oldIndex) === beforeOldHash && hashFile(newIndex) === beforeNewHash, 'files on disk are untouched');

    const traversalStatus = await new Promise((resolve, reject) => {
        const req = httpRequest({ host: '127.0.0.1', port: started.oldPort, path: '/%2e%2e/new/asset.txt', method: 'GET' }, res => {
            res.resume();
            resolve(res.statusCode);
        });
        req.on('error', reject);
        req.end();
    });
    check(traversalStatus === 403, 'path traversal returns 403', `got ${traversalStatus}`);

    const missingAssetRes = await fetch(`${started.newUrl}missing.js`);
    check(missingAssetRes.status === 404, 'missing file with extension returns 404', `got ${missingAssetRes.status}`);

    const spaRes = await fetch(`${started.newUrl}some/spa/screen`, { headers: { accept: 'text/html' } });
    const spaText = await spaRes.text();
    check(spaRes.status === 200 && spaText.includes('data-compare-bridge'), 'extensionless SPA navigation falls back to index.html');

    const apiRes = await fetch(`${started.newUrl}api/library`, { headers: { accept: '*/*' } });
    check(apiRes.status === 404, 'extensionless API fetch returns 404, not index.html', `got ${apiRes.status}`);

    const defaultJs = await (await fetch(`${started.oldUrl}app.js`)).text();
    check(defaultJs === sampleBundle, 'with proto off (default), served JS is untouched');

    const protoServer = await startCompare({ oldDir, newDir, port: 0, proto: true });
    try {
        const protoOldJs = await (await fetch(`${protoServer.oldUrl}app.js`)).text();
        const protoNewJs = await (await fetch(`${protoServer.newUrl}app.js`)).text();
        check(protoOldJs === 'var fromApp = false;\n' && protoNewJs === 'var fromApp = false;\n', 'with proto on, HTTP protocol check is rewritten to false in memory', JSON.stringify({ old: protoOldJs, new: protoNewJs }));
        check(hashFile(oldBundle) === beforeBundleHash, 'proto rewrite does not touch JS files on disk');
    } finally {
        await protoServer.close();
    }

    // 2. Launch Chrome and open the wrapper
    page = await launch({ width: 1600, height: 1000 });
    await page.load(started.url);
    await wait(300);

    // Helper in wrapper page to query or command an iframe via postMessage.
    const askFrame = (side, payload) => page.js(`new Promise((resolve, reject) => {
        const frame = document.getElementById(${JSON.stringify('frame-' + side)});
        const id = 't-' + Math.random().toString(36).slice(2);
        const timer = setTimeout(() => reject(new Error('timeout waiting for ' + ${JSON.stringify(side)})), 5000);
        const onMsg = e => {
            if (e.data && e.data.type === 'test:reply' && e.data.id === id) {
                clearTimeout(timer);
                window.removeEventListener('message', onMsg);
                resolve(e.data.result);
            }
        };
        window.addEventListener('message', onMsg);
        frame.contentWindow.postMessage(Object.assign({ type: 'test:cmd', id }, ${JSON.stringify(payload)}), '*');
    })`);

    // 3. Initial mounting: both iframes mounted, hidden uses visibility: hidden (not display: none)
    const mount = await page.js(`(() => {
        const fo = getComputedStyle(document.getElementById('frame-old'));
        const fn = getComputedStyle(document.getElementById('frame-new'));
        return {
            oldDisplay: fo.display, oldVis: fo.visibility, oldPE: fo.pointerEvents,
            newDisplay: fn.display, newVis: fn.visibility, newPE: fn.pointerEvents,
            oldRect: document.getElementById('frame-old').getBoundingClientRect().width,
            newRect: document.getElementById('frame-new').getBoundingClientRect().width,
        };
    })()`);
    check(mount.oldDisplay !== 'none' && mount.oldVis === 'hidden' && mount.oldPE === 'none', 'hidden Old iframe uses visibility: hidden, not display: none', JSON.stringify(mount));
    check(mount.newDisplay !== 'none' && mount.newVis === 'visible' && mount.newPE === 'auto', 'active New iframe is visible and interactive', JSON.stringify(mount));
    check(mount.oldRect === 1600 && mount.newRect === 1600, 'both iframes mount at full 1600 px width', `${mount.oldRect}/${mount.newRect}`);
    const rootLabel = await page.js(`(() => { const l = document.getElementById('route-label'); return { text: l.textContent, title: l.title }; })()`);
    check(rootLabel.text === '' && rootLabel.title === '', "top bar shows no address at an app's root (no bare /)", JSON.stringify(rootLabel));

    // 4. Isolated localStorage between Old and New
    await askFrame('old', { op: 'set-storage', key: 'theme', value: 'old-theme' });
    await askFrame('new', { op: 'set-storage', key: 'theme', value: 'new-theme' });
    const oldState0 = await askFrame('old', { op: 'state' });
    const newState0 = await askFrame('new', { op: 'state' });
    check(oldState0.origin !== newState0.origin, 'Old and New run on distinct origins', `${oldState0.origin} vs ${newState0.origin}`);
    check(oldState0.storage.theme === 'old-theme' && newState0.storage.theme === 'new-theme', 'localStorage stays isolated between Old and New', JSON.stringify({ old: oldState0.storage, new: newState0.storage }));

    // 5. Width buttons (1400, 1100, Full) update BOTH visible and hidden iframes' ResizeObserver
    await page.click('[data-width="1400"]');
    await page.drawn(4);
    await wait(80);
    let oldS = await askFrame('old', { op: 'state' });
    let newS = await askFrame('new', { op: 'state' });
    check(oldS.innerWidth === 1400 && newS.innerWidth === 1400, '1400 width button resizes both visible and hidden iframes to exact 1400 px', `${oldS.innerWidth}/${newS.innerWidth}`);
    check(oldS.resizeWidths.includes(1400) && newS.resizeWidths.includes(1400), 'ResizeObserver fires at 1400 px in hidden iframe too', JSON.stringify({ old: oldS.resizeWidths, new: newS.resizeWidths }));

    await page.click('[data-width="1100"]');
    await page.drawn(4);
    await wait(80);
    oldS = await askFrame('old', { op: 'state' });
    newS = await askFrame('new', { op: 'state' });
    check(oldS.innerWidth === 1100 && newS.innerWidth === 1100, '1100 width button resizes both iframes to exact 1100 px', `${oldS.innerWidth}/${newS.innerWidth}`);
    check(oldS.resizeWidths.includes(1100) && newS.resizeWidths.includes(1100), 'ResizeObserver fires at 1100 px in hidden iframe too');

    await page.click('[data-width="full"]');
    await page.drawn(4);
    await wait(80);
    oldS = await askFrame('old', { op: 'state' });
    newS = await askFrame('new', { op: 'state' });
    check(oldS.innerWidth === 1600 && newS.innerWidth === 1600, 'Full width button restores full 1600 px width', `${oldS.innerWidth}/${newS.innerWidth}`);

    // 6. Route sync: pushState, replaceState, link hashchange, and no extra history entry in target
    const histBeforePush = oldS.historyLength;
    await askFrame('new', { op: 'push', route: '#screen=library' });
    await wait(100);
    oldS = await askFrame('old', { op: 'state' });
    check(oldS.route === '/#screen=library' && oldS.popstates >= 1, 'pushState in active New syncs route and fires popstate in hidden Old', JSON.stringify({ route: oldS.route, pop: oldS.popstates }));
    // Tab history is joint across frames: New's pushState adds 1; Old's sync must add 0 (total +1, not +2).
    check(oldS.historyLength === histBeforePush + 1, 'synced route uses replaceState and adds no extra history entry', `${histBeforePush} -> ${oldS.historyLength}`);

    const histBeforeReplace = oldS.historyLength;
    await askFrame('new', { op: 'replace', route: '#screen=library&tab=grid' });
    await wait(100);
    oldS = await askFrame('old', { op: 'state' });
    check(oldS.route === '/#screen=library&tab=grid' && oldS.historyLength === histBeforeReplace, 'replaceState syncs route with 0 history growth', `${oldS.route} (${histBeforeReplace} -> ${oldS.historyLength})`);

    await askFrame('new', { op: 'click-link' });
    await wait(100);
    oldS = await askFrame('old', { op: 'state' });
    const openHref = await page.js(`document.getElementById('open-new').href`);
    check(oldS.route === '/#screen=downloads', 'hash link click syncs to hidden Old', oldS.route);
    check(openHref === `${started.newUrl}#screen=downloads`, 'Open New alone link tracks New origin + active route', openHref);
    const deepLabel = await page.js(`document.getElementById('route-label').textContent`);
    check(deepLabel === '/#screen=downloads', 'top bar shows the synced address away from the root', deepLabel);

    // 7. Scroll sync from active to hidden, and no feedback loop from hidden to active
    await askFrame('new', { op: 'scroll', y: 480 });
    await wait(150);
    oldS = await askFrame('old', { op: 'state' });
    check(oldS.scrollY === 480, 'scroll in active New syncs to hidden Old', `old scrollY=${oldS.scrollY}`);

    // Hidden Old navigating or scrolling must NOT clobber active New
    await askFrame('old', { op: 'push', route: '#screen=rogue' });
    await askFrame('old', { op: 'scroll', y: 50 });
    await wait(120);
    newS = await askFrame('new', { op: 'state' });
    check(newS.route === '/#screen=downloads' && newS.scrollY === 480, 'hidden frame route/scroll changes never overwrite active frame', JSON.stringify({ route: newS.route, y: newS.scrollY }));

    // 8. Flip via Alt+X from inside cross-origin iframe, back and forth, and non-conflict with app keys
    await askFrame('new', { op: 'reset-keys' });
    await askFrame('old', { op: 'reset-keys' });
    // Click inside New iframe to move real browser focus into the cross-origin iframe
    await page.clickAt(400, 200);
    await wait(50);
    // Normal key 's' reaches the app and does not flip
    await page.key('s', 0);
    // AltGr-like Ctrl+Alt+X (modifiers: Alt=1 | Ctrl=2 = 3) must NOT flip
    await page.key('x', 3);
    await wait(80);
    let activeNow = await page.js(`document.getElementById('frame-new').dataset.active === 'true' ? 'new' : 'old'`);
    newS = await askFrame('new', { op: 'state' });
    check(activeNow === 'new', 'normal keys and Ctrl+Alt+X do not trigger flip', activeNow);
    check(newS.keys.some(k => k.code === 'KeyS'), 'normal key reaches the focused app', JSON.stringify(newS.keys));

    // Real Alt+X (modifiers: Alt = 1) flips New -> Old and is blocked from reaching the app
    await page.key('x', 1);
    await wait(150);
    activeNow = await page.js(`document.getElementById('frame-new').dataset.active === 'true' ? 'new' : 'old'`);
    newS = await askFrame('new', { op: 'state' });
    oldS = await askFrame('old', { op: 'state' });
    check(activeNow === 'old', 'Alt+X inside New iframe flips to Old', activeNow);
    check(!newS.keys.some(k => k.code === 'KeyX' && k.alt && !k.ctrl), 'Alt+X is swallowed and never reaches app keydown handler', JSON.stringify(newS.keys));
    check(oldS.route === '/#screen=downloads' && oldS.scrollY === 480, 'flipping to Old syncs it back to New route and scroll', JSON.stringify({ route: oldS.route, y: oldS.scrollY }));

    // Press Alt+X a second time right away (focus moved to Old on flip) -> flips back to New
    await page.key('x', 1);
    await wait(120);
    activeNow = await page.js(`document.getElementById('frame-new').dataset.active === 'true' ? 'new' : 'old'`);
    check(activeNow === 'new', 'second Alt+X flips back to New without refocussing manually', activeNow);

    // 9. Sync toggle off pauses syncing
    await page.click('#btn-sync');
    await wait(50);
    await askFrame('new', { op: 'push', route: '#screen=settings' });
    await wait(100);
    oldS = await askFrame('old', { op: 'state' });
    check(oldS.route === '/#screen=downloads', 'with Sync off, route changes stay on active side only', oldS.route);

    // Turning Sync back on catches the other side up
    await page.click('#btn-sync');
    await wait(120);
    oldS = await askFrame('old', { op: 'state' });
    check(oldS.route === '/#screen=settings', 'turning Sync back on catches hidden side up', oldS.route);

    // 10. Open New alone: top-level load has dormant bridge and native Back/Forward
    await page.load(openHref);
    await wait(150);
    const alone = await page.js(`(() => {
        const startRoute = location.hash;
        const pushWrapped = history.pushState.toString().indexOf('[native code]') === -1;
        history.pushState({ step: 2 }, '', '#screen=series');
        return { startRoute, afterPush: location.hash, pushWrapped };
    })()`);
    check(alone.startRoute === '#screen=downloads' && alone.afterPush === '#screen=series', 'Open New alone opens at current route and pushes native history', JSON.stringify(alone));
    check(!alone.pushWrapped, 'Open New alone leaves history.pushState completely unwrapped (bridge dormant)');

    await page.js(`history.back()`);
    await wait(150);
    const backHash = await page.js(`location.hash`);
    check(backHash === '#screen=downloads', 'native Back works in Open New alone', backHash);

    await page.js(`history.forward()`);
    await wait(150);
    const fwdHash = await page.js(`location.hash`);
    check(fwdHash === '#screen=series', 'native Forward works in Open New alone', fwdHash);

    // Alt+X in Open New alone is NOT swallowed by the bridge
    await page.js(`window.__keys = []`);
    await page.key('x', 1);
    await wait(80);
    const aloneKeys = await page.js(`window.__keys`);
    check(aloneKeys.some(k => k.code === 'KeyX' && k.alt), 'bridge does not intercept Alt+X when opened alone', JSON.stringify(aloneKeys));

    // 11. The wrapper opened as localhost (Manhwara's DEVELOPMENT gave it): sent on to the printed
    // address, whose frames post to it alone, so Alt+X from inside the app flips there too.
    await page.load(started.url.replace('127.0.0.1', 'localhost'));
    await wait(300);
    const landedAt = await page.js(`location.href`);
    await page.clickAt(400, 200);
    await wait(50);
    await page.key('x', 1);
    await wait(150);
    activeNow = await page.js(`document.getElementById('frame-new').dataset.active === 'true' ? 'new' : 'old'`);
    check(landedAt === started.url && activeNow === 'old', 'opened as localhost, sent on to the printed address, Alt+X inside New flips', `${landedAt}, ${activeNow}`);

    check(page.errors.length === 0, 'zero browser console or runtime errors', page.errors.join(' | '));
} finally {
    if (page) await page.close();
    if (started) await started.close();
    rmSync(tmp, { recursive: true, force: true });
}

if (failures > 0) {
    console.error(`\n${failures} check(s) failed.`);
    process.exit(1);
}
console.log('\nAll compare.mjs checks passed.');
