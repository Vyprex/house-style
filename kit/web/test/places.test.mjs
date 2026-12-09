// Moving around (places.js) on its page (places.html), in headless Chrome: a new screen a step of
// its own at its top; Back, Forward and a reload each bringing a step back where it was left, held
// while the screen arranges itself and let go at the person's own scroll or after its time; one
// place a step, not an address; a variant switched replacing the step; a screen's own place kept by
// step, the latest 50. As measured on Manhwara (H5, item 7): Home left at 1600 comes back at 1600.
// And what it grew after (H8): a screen whose rows come late held until it reaches its place, a
// box's scroll alike, its scroll meanwhile not kept; what a screen holds kept by step; the latest 100.
// And a screen's own Back button (stepBack): one step back, or to the screen it belongs under.
// Usage: node kit/web/test/places.test.mjs. Exit status 1 when any check fails.

import { p, ok, base, until, settled, finish } from './suite.mjs';
import { wait } from '../../../checks/browser.mjs';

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

// A screen whose rows come as from the network, past that second (Manhwara's library let go after a
// second landed short, H8): held until it is tall enough to reach its place, and its box likewise.
const box = () => p.js(`document.getElementById('box').scrollTop`);
await follow('#library');
await scrolled(1800);
await p.js(`document.getElementById('box').scrollTop = 700`);
await p.drawn();
await follow('#series');
await back();
ok(await where() === 'library at 1800', `places: Back to the library, its rows come after 1.5 s: held until they reach its place, at 1800 (${await where()})`);
ok(await box() === 700, `places: Back to the library, its box's rows come after 1.5 s: its box held until they reach its place, at 700 (${await box()})`);

// While the screen is cut short of its place, the page's scroll is the screen arriving, not kept.
await follow('#series');
await p.js('history.back()');
await until(`document.getElementById('screen').dataset.screen === 'library' && !(${ready})`, 2000);
await p.js('new Promise(done => setTimeout(done, 300))');
const cut = await y();
await reload();
ok(cut < 1800 && await where() === 'library at 1800', `places: a reload while the screen is cut short of its place comes back to its place, not where it was cut (cut at ${cut}; ${await where()})`);

// Once it can reach its place, a scroll is the person's and kept, the hold still on: scrolled and
// left in one go, within the hold's 0.4 s after it was reached.
const holding = await p.js(`(() => { const on = document.scrollingElement.style.overflowAnchor; scrollTo(0, 2000); document.querySelector('a[href="#series"]').click(); return on; })()`);
await there();
await back();
ok(holding === 'none' && await where() === 'library at 2000', `places: a screen scrolled as soon as it reaches its place keeps where it was put (the hold on: "${holding}"; ${await where()})`);

// The wheel turned while the screen is cut short: the hold let go, and its scroll kept from then on.
await follow('#series');
await p.js('history.back()');
await until(`document.getElementById('screen').dataset.screen === 'library' && !(${ready})`, 2000);
await p.mouse('mouseWheel', 700, 900, 'none', { deltaX: 0, deltaY: -120 });
await there();
await scrolled(900);
await follow('#series');
await back();
ok(await where() === 'library at 900', `places: the wheel turned while the screen is cut short, its scroll kept from then on (${await where()})`);

// A step left at once keeps its place: the page's scroll event would come a frame later, the new step's.
await p.js(`(() => { scrollTo(0, 1300); document.querySelector('a[href="#series"]').click(); })()`);
await there();
await back();
ok(await where() === 'library at 1300', `places: a step left in the frame it was scrolled keeps that place (${await where()})`);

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

// What a screen holds, by step and slot (a filter, a search, rows opened): Back and a reload bring
// it back, a new step holds none of it, a slot cleared is gone.
const left = await p.js('hkPlaces.currentStepKey()');
await p.js(`(() => { hkPlaces.keepVisitState('filter', 'unread'); hkPlaces.keepVisitState('find', 'sol'); })()`);
await follow('#home');
ok(await p.js(`hkPlaces.visitStateOf('filter')`) === undefined, 'places: a new step holds nothing of the one left');
await p.js(`hkPlaces.keepVisitState('opened', [3, 5], '${left}')`);
const held = () => p.js(`JSON.stringify(['filter', 'find', 'opened'].map(s => hkPlaces.visitStateOf(s)))`);
await back();
ok(await held() === '["unread","sol",[3,5]]', `places: Back, what the step's screen held, by slot, what was kept for it by name as it was left too (${await held()})`);
await reload();
ok(await held() === '["unread","sol",[3,5]]', `places: a reload, what the step's screen held (${await held()})`);
await p.js(`hkPlaces.clearVisitState('find')`);
ok(await held() === '["unread",null,[3,5]]', `places: a slot cleared, the others kept (${await held()})`);
await p.js(`(() => { hkPlaces.clearVisitState('filter'); hkPlaces.clearVisitState('opened'); })()`);
ok(await held() === '[null,null,null]', `places: every slot cleared, the step holds nothing (${await held()})`);

// Kept in the tab as it is hidden too (a phone's browser may end a hidden tab with no pagehide); the
// latest 100 steps' places and what their screens held.
await p.js(`(() => { for (let i = 0; i < 120; i++) { hkPlaces.stepTo('#series'); hkPlaces.keepVisitState('n', i); } })()`);
await p.js(`(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState; })()`);
const visitsKept = await p.js(`JSON.parse(sessionStorage.getItem('house-kit.visitStates') ?? '[]').map(([, v]) => v.n).join()`);
ok(visitsKept.endsWith(',119'), `places: a tab hidden, what its screens held kept in the tab under the app's name (…${visitsKept.slice(-12)})`);
ok(visitsKept === Array.from({ length: 100 }, (_, i) => i + 20).join(), `places: what screens held, the latest 100 steps' (${visitsKept.slice(0, 24)}…)`);
const placesKept = await p.js(`JSON.parse(sessionStorage.getItem('house-kit.places') ?? '[]').length`);
ok(placesKept === 100, `places: the latest 100 steps' places (${placesKept})`);

// A screen's own Back button (stepBack). The series opened by its address, no step of the app's
// before it: a new step to the library it belongs under, never out of the app (the blank page is
// the step before it here), and the browser's Back returns to the series.
// A Back out of the app (the fault) takes the document away mid-read: a read is asked again until a
// document answers, and the button is pressed once the read pressing it has returned.
const answer = async expr => { for (const end = Date.now() + 4000; ; await wait(25)) try { return await p.js(expr); } catch (e) { if (Date.now() > end) throw e; } };
const at = () => answer(`(document.getElementById('screen')?.dataset.screen ?? location.href) + ' at ' + scrollY`);
const ownBack = async () => {
    await p.js(`setTimeout(() => document.getElementById('own-back')?.click())`);
    try { await there(); } catch (e) { if (await answer(`'hkPlaces' in window`)) throw e; }
};
await p.load('about:blank');
await p.load(`${base}/web/test/places.html#series`);
await there();
await ownBack();
const under = await at();
const thenBack = under === 'library at 0' ? (await back(), await at()) : 'not taken';
ok(under === 'library at 0' && thenBack === 'series at 0', `places: a screen's own Back, the screen opened by its address: a step to the screen it belongs under, never out of the app (${under}; the browser's Back then, ${thenBack})`);
// Reached from inside the app: one step back, the screen before it where it was left, and no new
// step, Forward still the screen left.
await forward();
await scrolled(700);
await follow('#series');
await scrolled(300);
await ownBack();
const stepBefore = await at();
await forward();
ok(stepBefore === 'library at 700' && await at() === 'series at 300', `places: a screen's own Back, a step of the app's before it: one step back, where it was left, no new step (${stepBefore}; Forward then, ${await at()})`);

// A place the screen never grows to reach is held its wait, past the second, and let go after it:
// settled as the app arrives, the hold before it let go first (two holds on the page are never on).
const anchoring = () => p.js('document.scrollingElement.style.overflowAnchor');
await p.js(`hkArrive(99999)`);
await p.js('new Promise(done => setTimeout(done, 3500))');
const at35 = await anchoring();
await p.js('new Promise(done => setTimeout(done, 800))');
ok(at35 === 'none' && await anchoring() === '', `places: a place the screen never reaches, held past a second and let go after 4 s (at 3.5 s "${at35}", at 4.3 s "${await anchoring()}")`);

await finish();
