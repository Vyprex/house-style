// Moving around (places.js) on its page (places.html), in headless Chrome: a new screen a step of
// its own at its top; Back, Forward and a reload each bringing a step back where it was left, held
// while the screen arranges itself and let go at the person's own scroll or after its time; one
// place a step, not an address; a variant switched replacing the step; a screen's own place kept by
// step, the latest 50. As measured on Manhwara (H5, item 7): Home left at 1600 comes back at 1600.
// Usage: node kit/web/test/places.test.mjs. Exit status 1 when any check fails.

import { p, ok, base, until, settled, finish } from './suite.mjs';

const y = () => p.js('scrollY');
const shown = () => p.js(`document.getElementById('screen').dataset.screen`);
const ready = `document.documentElement.dataset.ready === 'true'`;
/** After a move: the popstate answered, the screen arranged, two frames drawn. */
const there = async () => { await settled(); await until(ready); await p.drawn(); };
/** The page's own link followed, as a click on it: never scrolled into sight first. */
const follow = async href => { await p.js(`document.querySelector('a[href="${href}"]').click()`); await there(); };
const scrolled = async to => { await p.js(`scrollTo(0, ${to})`); await p.drawn(); };
const back = async () => { await p.js('history.back()'); await there(); };
const forward = async () => { await p.js('history.forward()'); await there(); };
/** A reload, waited for by the new document: the old one says it is ready until it goes. */
const reload = async () => { await p.js('window.hkOld = true'); await p.send('Page.reload'); await until(`!window.hkOld && ${ready}`); await p.drawn(); };
const where = async () => `${await shown()} at ${await y()}`;

// Opened at #home, the address its Home link gives, so Home's two steps below share one address.
await p.load(`${base}/web/test/places.html#home`);
await there();
ok(await p.js(`history.scrollRestoration`) === 'manual', "places: the browser's own memory of places off");

// Home left at 1600; a new screen opens at its top, a step of its own.
await scrolled(1600);
const steps = await p.js('history.length');
await follow('#series');
ok(await where() === 'series at 0' && await p.js('history.length') === steps + 1, `places: a new screen a step of its own, at its top (${await where()})`);
await scrolled(500);

// Back, Forward and a reload, each where it was left; Home's covers coming as it arrives.
await back();
ok(await where() === 'home at 1600', `places: Back to Home, left at 1600, at 1600 as its covers come (${await where()})`);
await forward();
ok(await where() === 'series at 500', `places: Forward to the series, left at 500, at 500 (${await where()})`);
await reload();
ok(await where() === 'series at 500', `places: a reload, the series at 500 (${await where()})`);
await back();
ok(await where() === 'home at 1600', `places: Back after a reload, Home at 1600 (${await where()})`);

// One place a step, not an address: Home again, a step of its own at its top, the first kept.
await follow('#home');
ok(await where() === 'home at 0', `places: Home again from Home, a new step at its top (${await where()})`);
await back();
ok(await where() === 'home at 1600', `places: the same address twice, each step its own place: Back, the first Home at 1600 (${await where()})`);

// A variant switched (a Settings tab) replaces the step, its place kept; Back leaves the step.
await follow('#settings/look');
await scrolled(300);
const before = await p.js('history.length');
await p.js(`document.querySelector('a[href="#settings/reading"]').click()`);
await p.drawn();
ok(await p.js('location.hash') === '#settings/reading' && await p.js('history.length') === before && await y() === 300,
    `places: a variant switched replaces the step, its place kept (${await p.js('location.hash')}, ${await p.js('history.length') - before} steps more, at ${await y()})`);
await back();
ok(await where() === 'home at 1600', `places: Back from a variant leaves its step, not its tab (${await where()})`);
await forward();
ok(await where() === 'settings at 300' && await p.js('location.hash') === '#settings/reading', `places: Forward to the variant, at its place (${await where()}, ${await p.js('location.hash')})`);

// The hold lets go at the person's own scroll: Back to Home, the wheel turned as its covers come.
await p.js('history.back()');
await until(`document.getElementById('screen').dataset.screen === 'home' && !(${ready})`, 2000);
await p.mouse('mouseWheel', 700, 500, 'none', { deltaX: 0, deltaY: -120 });
await there();
ok(await shown() === 'home' && await y() < 1600, `places: the wheel turned as a screen arrives, it stays where the person put it, not pulled back to 1600 (${await where()})`);

// And after its time: a change a second on is the screen's own, not its arrival.
await follow('#series');
await p.js(`(() => { window.hkLetGo = hkPlaces.settle(400); return document.scrollingElement.style.overflowAnchor; })()`).then(a =>
    ok(a === 'none', `places: the browser's scroll anchoring off while a place is held ("${a}")`));
await p.js('new Promise(done => setTimeout(done, 1200))');
await scrolled(200);
await p.js(`document.getElementById('screen').insertAdjacentHTML('beforeend', '<div class="kp-row">Later</div>')`);
await p.drawn();
ok(await y() === 200 && await p.js('document.scrollingElement.style.overflowAnchor') === '', `places: a second on, the hold let go: a later change leaves the place, anchoring back (${await y()})`);

// A screen scrolling within its own box (a reader): its place by step, kept for a reload, the latest 50.
await p.js(`hkPlaces.keepOwnPlace({ page: 7 })`);
await follow('#home');
ok(await p.js('hkPlaces.ownPlaceOfStep()') === undefined, 'places: a new step has no place of its own kept');
await back();
ok(await p.js('hkPlaces.ownPlaceOfStep()?.page') === 7, `places: Back, the step's own place kept (${await p.js('JSON.stringify(hkPlaces.ownPlaceOfStep())')})`);
await reload();
ok(await p.js('hkPlaces.ownPlaceOfStep()?.page') === 7, `places: a reload, the step's own place kept (${await p.js('JSON.stringify(hkPlaces.ownPlaceOfStep())')})`);
await p.js(`(() => { for (let i = 0; i < 60; i++) { hkPlaces.stepTo('#series'); hkPlaces.keepOwnPlace({ page: i }); } })()`);
await reload();
const kept = await p.js(`JSON.parse(sessionStorage.getItem('house-kit.ownPlaces') ?? '[]').map(([, v]) => v.page).join()`);
ok(kept === Array.from({ length: 50 }, (_, i) => i + 10).join(), `places: a screen's own places, the latest 50 kept in the tab under the app's name (${kept.slice(0, 40)}…)`);

await finish();
