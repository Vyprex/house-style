// What Chrome sends for the menu key and Shift+F10, pressed, held and pressed again, on a row with a
// context menu (data-context-menu, kit/web/layers.js): each event in its order, what it landed on and
// whether the kit kept it from the browser, then whether the row's menu is open and what has focus.
// A contextmenu the browser is left with is its own menu, drawn over the kit's. Headless, on the
// checks' page (kit/web/test/fixture.html).
// Usage: node tools/menukey-probe.mjs

import { serveKit } from '../kit/web/test/server.mjs';
import { launch } from '../checks/browser.mjs';

const { server, port } = await serveKit();
const p = await launch({ width: 1400, height: 900 });
await p.load(`http://localhost:${port}/web/test/fixture.html`);
await p.drawn();
const wait = ms => new Promise(r => setTimeout(r, ms));
await p.js(`window.seen = []; for (const t of ['keydown', 'keyup', 'contextmenu']) addEventListener(t, e => seen.push([t, e.repeat ? 'held' : '',
    'on ' + (e.target.id || e.target.className || e.target.localName), e.defaultPrevented ? 'KEPT' : "the browser's"].filter(Boolean).join(' ')))`);
// The real virtual codes: the checks' p.key knows neither key's, so it sends no contextmenu.
const send = (type, key, code, modifiers, autoRepeat = false) => p.send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code, modifiers, autoRepeat });
const now = () => p.js(`(document.getElementById('m-row').matches(':popover-open') ? 'open  ' : 'closed') + ' focus on ' + (document.activeElement.id || document.activeElement.className) + ' | ' + seen.splice(0).join('; ')`);
for (const [name, key, code, modifiers] of [['menu key', 'ContextMenu', 93, 0], ['Shift+F10', 'F10', 121, 8]]) {
    await p.js(`(() => { const r = document.querySelector('.kp-layer-row[data-context-menu]'); r.scrollIntoView({ block: 'center' }); r.focus(); seen.length = 0; })()`);
    await wait(200);
    for (const press of [1, 2]) {
        await send('rawKeyDown', key, code, modifiers); await wait(200);
        console.log(`${name}, press ${press}, down: ${await now()}`);
        await send('rawKeyDown', key, code, modifiers, true); await wait(200);
        console.log(`${name}, press ${press}, held: ${await now()}`);
        await send('keyUp', key, code, modifiers); await wait(300);
        console.log(`${name}, press ${press}, up:   ${await now()}`);
    }
    await p.key('Escape'); await wait(300);
}
await p.close();
server.kill();
