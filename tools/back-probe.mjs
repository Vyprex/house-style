// What a dialog's history entry and an open menu leave behind when the browser goes Back, Forward
// or reloads, on the checks' page in headless Chrome: a reading for STATUS.md § Next, *Back,
// audited*, no check (it fails nothing). Each line is the tab's history after one act: how many
// entries, which is shown, the dialogs the entry counts (layer) and those open, whether Forward is lit.
// Usage: node tools/back-probe.mjs

import { serveKit } from '../kit/web/test/server.mjs';
import { launch } from '../checks/browser.mjs';
import { waits } from '../kit/web/test/waits.mjs';

const { server, port } = await serveKit();
const p = await launch({ width: 1400, height: 900 });
const { settled } = waits(p);
const page = `http://localhost:${port}/web/test/fixture.html`;
const pause = ms => new Promise(r => setTimeout(r, ms));
const fresh = async () => { await p.load('about:blank'); await p.load(page); await p.drawn(); };
const at = () => p.js(`JSON.stringify({ entries: navigation.entries().length, shown: navigation.currentEntry.index, layer: history.state?.hkLayer ?? 0, dialogs: document.querySelectorAll('dialog[open]').length, forward: navigation.canGoForward, hash: location.hash })`);
const say = async what => console.log(what.padEnd(48), await at().catch(() => 'the page left'));
const open = async () => { await p.js(`document.querySelector('[data-dialog="d-rename"]').scrollIntoView({ block: 'center' })`); await p.click('[data-dialog="d-rename"]'); await settled(); };
const esc = async () => { await p.key('Escape'); await settled(); };
const go = async way => { try { await p.js(`history.${way}()`); await settled(); } catch { /* the page left */ } await pause(400); };

console.log('--- A: a dialog closed by Esc, then Forward');
await fresh();
await say('loaded');
await open(); await say('dialog open');
await esc(); await say('closed by Esc');
await go('forward'); await say('Forward');
await go('back'); await say('Back');
await go('forward'); await say('Forward again');
await open(); await say('a dialog opened on the left-over entry');
await esc(); await say('closed by Esc');
await go('back'); await say('Back once');
await go('back'); await say('Back twice');

console.log('--- B: a reload with a dialog open, then Back');
await fresh();
await open(); await say('dialog open');
await p.js('window.hkOld = true'); await p.send('Page.reload');
for (let i = 0; i < 50 && await p.js('window.hkOld === true').catch(() => true); i++) await pause(100);
await p.drawn(); await say('reloaded');
await go('back'); await say('Back once');
await go('back'); await say('Back twice');

console.log('--- C: an address written while a dialog is open, the dialog then closed');
await fresh();
await open();
await p.js(`history.replaceState(history.state, '', '#picked')`); await say('address written under the dialog');
await esc(); await say('closed by Esc');

console.log('--- D: the browser\'s Back with a dialog open, then Forward');
await fresh();
await open(); await say('dialog open');
await go('back'); await say('Back');
await go('forward'); await say('Forward');

console.log('--- E: a menu open, the browser going Back to the step before, the screen staying drawn');
await fresh();
// As startPlaces() leaves it: with the browser's own scroll memory on, its scroll closes the menu.
await p.js(`history.scrollRestoration = 'manual'; history.pushState({}, '', '#next')`);
await p.js(`document.querySelector('[data-menu="m-sort"]').scrollIntoView({ block: 'center' })`);
await p.click('[data-menu="m-sort"]'); await settled();
const menu = () => p.js(`document.getElementById('m-sort').matches(':popover-open')`);
console.log('menu open'.padEnd(48), await menu(), JSON.stringify(await p.js('location.hash')));
await go('back');
console.log('after Back'.padEnd(48), 'menu still open:', await menu(), JSON.stringify(await p.js('location.hash')));

await p.close();
server.kill();
