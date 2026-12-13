// A list's rows moved by hand (order.js), on the list's stage: the handle's look and place, the
// drag with its 4 px, its glide and its Esc, the keys, the menu, what is said aloud, a handle greyed,
// a group, a hidden row, a list that scrolls, and the tick boxes beside it.
// Usage: node kit/web/test/reorder.test.mjs. Exit status 1 when any check fails.

import { wait } from '../../../checks/browser.mjs';
import { p, ok, onStage, finish, until, settled, eased, slowed } from './suite.mjs';

const plain = 'order=on&sort=none&picks=off';
/** Shift, as p.key takes it (CDP's modifiers). */
const shift = 8;
const stage = async (query = plain, width) => {
    await onStage(query, width);
    await p.js(`window.moves = []; document.addEventListener('change', e => { if (e.target.matches('hk-handle')) moves.push(e.detail.value); });`);
};
const handleOf = n => `#stage .hk-row:nth-child(${n}) .hk-order-handle`;
const keys = async () => JSON.parse(await p.js(`JSON.stringify([...document.querySelectorAll('#stage .hk-row hk-handle')].map(h => h.value))`));
const moves = async () => JSON.parse(await p.js('JSON.stringify(moves)'));
const js = async expr => JSON.parse(await p.js(`JSON.stringify(${expr})`));
const token = name => p.js(`(() => { const s = document.createElement('span'); s.style.color = 'var(${name})'; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; })()`);
const menuOpen = () => p.js(`!!document.querySelector('#hk-order-menu:popover-open')`);
const focused = () => p.js(`document.activeElement.closest('hk-handle')?.value ?? null`);
const said = () => p.js(`document.querySelector('.hk-order-said')?.textContent ?? ''`);
// A move is said 100 ms after it, by a timer of the page: hush() empties what was said before an
// act, and spoken() waits for the words that act brings.
const hush = () => p.js(`(() => { const v = document.querySelector('.hk-order-said'); if (v) v.textContent = ''; })()`);
const spoken = () => until(`!!document.querySelector('.hk-order-said')?.textContent`);
const press = async at => { await p.mouse('mouseMoved', at.x, at.y, 'none'); await p.mouse('mousePressed', at.x, at.y, 'left', { buttons: 1 }); };
// 40 ms between a drag's moves: a person's pace, kept.
const drag = async (x, y) => { await p.mouse('mouseMoved', x, y, 'left', { buttons: 1 }); await wait(40); };
const release = async (x, y) => { await p.mouse('mouseReleased', x, y); await settled(); };
const rowLook = n => js(`(() => { const r = document.querySelector('#stage .hk-row:nth-child(${n})'), s = getComputedStyle(r), b = r.getBoundingClientRect(); return { lifted: r.classList.contains('hk-lifted'), bg: s.backgroundColor, shadow: s.boxShadow, z: s.zIndex, translate: r.style.translate, transition: s.transitionProperty + ' ' + s.transitionDuration, top: b.top, left: b.left, height: b.height }; })()`);

// --- Its look and place -------------------------------------------------------------------------
await stage();
const place = await js(`(() => { const row = document.querySelector('#stage .hk-row'), head = document.querySelector('#stage .hk-list-head'), b = row.querySelector('.hk-order-handle'), r = b.getBoundingClientRect(), cell = row.querySelector('hk-handle').getBoundingClientRect();
    const title = row.querySelector('hk-handle + *').getBoundingClientRect(), named = head.querySelector('.hk-order-room + *')?.getBoundingClientRect(), room = head.querySelector('.hk-order-room')?.getBoundingClientRect();
    return { w: r.width, h: r.height, cell: cell.width, gap: title.left - cell.right, roomW: room?.width, titleX: title.left, nameX: named?.left, grip: !!b.querySelector('svg.hk-icon'), label: b.getAttribute('aria-label'), name: row.querySelector('hk-handle').getAttribute('name'), popup: b.getAttribute('aria-haspopup'), colour: getComputedStyle(b).color }; })()`);
ok(place.w === 24 && place.cell === 24 && place.grip, `order: the handle in a room of 24, its grip drawn (${JSON.stringify(place)})`);
ok(place.gap === 8, `order: 8 from the handle to what follows it (${place.gap})`);
ok(place.roomW === 24 && Math.abs(place.titleX - place.nameX) < 0.5, `order: the head row keeps the room, its name over the titles (${place.titleX}, ${place.nameX})`);
ok(place.label === `Move ${place.name}` && place.popup === 'menu', `order: the handle named for its row and says it opens a menu (${place.label}, ${place.popup})`);
ok(place.colour === await token('--text-faint'), `order: the handle faint at rest (${place.colour})`);
const unslow = await slowed(`document.querySelector('${handleOf(2)}')`); // the read that needs eased() (waits.mjs)
await p.mouse('mouseMoved', ...Object.values(await p.centre(handleOf(2))), 'none'); await eased();
ok(await p.js(`getComputedStyle(document.querySelector('${handleOf(2)}')).color`) === await token('--text'), 'order: the handle in full under the pointer');
await unslow();

// --- The drag -----------------------------------------------------------------------------------
await stage();
let start = await keys();
let at = await p.centre(handleOf(2));
const first = await rowLook(2), h = first.height;
await press(at);
await drag(at.x, at.y + 3);
ok(!(await rowLook(2)).lifted, 'order: a press moved under 4 px is no drag yet');
await drag(at.x, at.y + 4);
let look = await rowLook(2);
ok(look.lifted && look.bg === await token('--surface-high') && look.shadow !== 'none' && look.z === '1', `order: past 4 px the row lifts on the raised surface (${JSON.stringify(look)})`);
await drag(at.x + 120, at.y + h * 0.4);
look = await rowLook(2);
ok(look.left === first.left && Math.abs(look.top - (first.top + h * 0.4)) < 1, `order: it follows the pointer up and down only (${look.left}, ${look.top - first.top})`);
ok((await rowLook(3)).translate === '', 'order: a row not yet passed stays where it is');
await drag(at.x, at.y + h * 0.6);
let next = await rowLook(3);
ok(next.translate === `0px ${-h}px`, `order: a row makes way once the middle of the one lifted passes its middle (${next.translate})`);
ok(/translate 0\.12s/.test(next.transition), `order: the others glide (${next.transition})`);
await p.js(`document.documentElement.dataset.motion = 'off'`);
next = await rowLook(3);
ok(/translate 0s/.test(next.transition), `order: no glide with Animations off (${next.transition})`);
await p.js(`delete document.documentElement.dataset.motion`);
await drag(at.x, at.y + h * 0.3);
ok((await rowLook(3)).translate === '', 'order: back above its middle, the row returns');
await drag(at.x, at.y + h * 1.2);
await release(at.x, at.y + h * 1.2);
let after = await keys();
ok((await moves()).length === 1 && JSON.stringify((await moves())[0]) === JSON.stringify(after), `order: change said once on release, with the keys in their new order (${(await moves()).length})`);
ok(after[1] === start[2] && after[2] === start[1] && after[0] === start[0] && after[3] === start[3], `order: the row lands where it was let go (${after.slice(0, 4)})`);
look = await rowLook(3);
ok(!look.lifted && look.translate === '' && await p.js(`!document.documentElement.classList.contains('hk-ordering')`), 'order: on release nothing is left lifted');
ok(!await menuOpen(), 'order: the click that ends a drag opens no menu');
ok(await focused() === start[1], `order: focus stays on the handle after a drag (${await focused()})`);
await spoken();
ok(await said() === `Moved between ${await p.js(`document.querySelector('#stage .hk-row:nth-child(2) hk-handle').getAttribute('name')`)} and ${await p.js(`document.querySelector('#stage .hk-row:nth-child(4) hk-handle').getAttribute('name')`)}`, `order: a drag is said aloud (${await said()})`);
ok(await p.js(`document.querySelector('.hk-order-said')?.getAttribute('aria-live') ?? ''`) === 'polite', 'order: said politely');

// Let go where it began: nothing said.
await stage();
at = await p.centre(handleOf(2));
await press(at); await drag(at.x, at.y + 20); await drag(at.x, at.y); await release(at.x, at.y);
ok((await moves()).length === 0 && !await menuOpen(), 'order: dragged and let go where it began, nothing is said and no menu opens');

// Esc puts it back; its release opens nothing.
await stage();
start = await keys();
at = await p.centre(handleOf(2));
await press(at); await drag(at.x, at.y + h * 1.2); await p.key('Escape'); await settled();
look = await rowLook(2);
ok(!look.lifted && look.translate === '' && (await rowLook(3)).translate === '', `order: Esc puts the row back (${JSON.stringify(look)})`);
await drag(at.x, at.y + h * 2);
ok((await rowLook(2)).translate === '', 'order: after Esc the pointer moves nothing');
// Let go on the handle, so a click does land on it.
await drag(at.x, at.y);
await release(at.x, at.y);
ok((await moves()).length === 0 && JSON.stringify(await keys()) === JSON.stringify(start), 'order: after Esc the order stands, nothing said');
ok(!await menuOpen(), 'order: after Esc the release opens no menu');

// The ends: held in the rows beside it.
await stage();
at = await p.centre(handleOf(2));
await press(at); await drag(at.x, at.y - h * 4); look = await rowLook(2);
ok(Math.abs(look.top - (first.top - h)) < 1, `order: the row goes no higher than the first (${look.top - first.top})`);
await release(at.x, at.y - h * 4);

// --- The keys -----------------------------------------------------------------------------------
await stage();
start = await keys();
await p.js(`document.querySelector('${handleOf(2)}').focus()`);
await p.key('ArrowUp'); await settled();
after = await keys();
ok(after[0] === start[1] && after[1] === start[0], `order: ↑ moves the row up one (${after.slice(0, 2)})`);
ok(await focused() === start[1] && await p.js(`document.activeElement.matches(':focus-visible')`), `order: focus stays on the handle, its ring shown (${await focused()})`);
await spoken();
ok(await said() === 'Moved to the top', `order: to the top, said (${await said()})`);
await p.key('ArrowUp'); await settled();
ok((await moves()).length === 1, 'order: ↑ on the first row does nothing');
await hush();
await p.key('ArrowDown'); await settled();
ok(JSON.stringify(await keys()) === JSON.stringify(start) && (await moves()).length === 2, 'order: ↓ moves it back, one change for each key');
// ← → move a card in a grid alone (order.js, keyTo): in a list, with Shift or without, nothing.
for (const [k, m] of [['ArrowLeft', 0], ['ArrowRight', 0], ['ArrowLeft', shift], ['ArrowRight', shift]]) { await p.key(k, m); await settled(); }
ok(JSON.stringify(await keys()) === JSON.stringify(start) && (await moves()).length === 2, `order: ← → in a list move nothing, with Shift or without (${(await moves()).length})`);
await p.key('ArrowDown', shift); await settled();
after = await keys();
ok(after[1] === start[2] && after[2] === start[1] && await focused() === start[1], `order: Shift+↓ on the handle moves it too, as on a row with none (${after.slice(0, 3)})`);
await p.key('ArrowUp', shift); await settled();
const names = await js(`[...document.querySelectorAll('#stage .hk-row hk-handle')].slice(0, 4).map(h => h.getAttribute('name'))`);
await spoken();
ok(await said() === `Moved between ${names[0]} and ${names[2]}`, `order: between two, said (${await said()})`);
const quick = JSON.parse(await p.js(`(async () => {
    const h = document.querySelector('${handleOf(2)}'), press = () => h.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })), voice = document.querySelector('.hk-order-said');
    voice.textContent = ''; press(); await new Promise(r => setTimeout(r, 20)); press(); const soon = voice.textContent; await new Promise(r => setTimeout(r, 60)); const after60 = voice.textContent; await new Promise(r => setTimeout(r, 120)); return JSON.stringify([soon, after60, voice.textContent]); })()`));
ok(quick[0] === '' && quick[1] === '' && quick[2] !== '', `order: a run of moves is said once, 100 ms after the last (${JSON.stringify(quick)})`);

// --- The menu -----------------------------------------------------------------------------------
await stage();
start = await keys();
await p.click(handleOf(1)); await settled();
const items =() => js(`[...document.querySelectorAll('#hk-order-menu [data-move]')].map(b => [b.textContent, b.getAttribute('aria-disabled'), b.dataset.tip ?? null])`);
let list = await items();
ok(await menuOpen(), 'order: a click on the handle opens the menu');
ok(JSON.stringify(list.map(i => i[0])) === JSON.stringify(['Move up', 'Move down', 'Move to top', 'Move to bottom']), `order: the menu holds the four moves (${list.map(i => i[0])})`);
ok(list[0][1] === 'true' && list[0][2] === 'Already first' && list[2][1] === 'true' && list[2][2] === 'Already first' && list[1][1] === null && list[3][1] === null, `order: on the first row, up and to top greyed with the reason (${JSON.stringify(list)})`);
await p.click('#hk-order-menu [data-move="0"]'); await settled();
ok((await moves()).length === 0, 'order: a greyed item moves nothing');
if (await menuOpen()) { await p.key('Escape'); await settled(); }
const lastRow = (await keys()).length;
await p.click(handleOf(lastRow)); await settled();
list = await items();
ok(list[1][1] === 'true' && list[1][2] === 'Already last' && list[3][1] === 'true' && list[0][1] === null, `order: on the last row, down and to bottom greyed with the reason (${JSON.stringify(list)})`);
await p.key('Escape'); await settled();
await p.click(handleOf(1)); await settled();
await p.click('#hk-order-menu [data-move="3"]'); await settled();
after = await keys();
ok(after.at(-1) === start[0] && !await menuOpen() && (await moves()).length === 1, `order: Move to bottom sends the row to the end and the menu closes (${after.at(-1)})`);
ok(await focused() === start[0], `order: focus back on the handle after the menu (${await focused()})`);
await stage();
start = await keys();
await p.click(handleOf(3)); await settled();
await p.click('#hk-order-menu [data-move="2"]'); await settled();
ok((await keys())[0] === start[2], 'order: Move to top');
await p.click(handleOf(2)); await settled();
await p.click('#hk-order-menu [data-move="1"]'); await settled();
ok((await keys())[2] === start[0], 'order: Move down');
await p.click(handleOf(3)); await settled();
await p.click('#hk-order-menu [data-move="0"]'); await settled();
ok((await keys())[1] === start[0], 'order: Move up');
// Enter on the handle opens it from the keys.
await p.js(`document.querySelector('${handleOf(2)}').focus()`);
await p.key('Enter'); await settled();
ok(await menuOpen() && await p.js(`document.activeElement.matches('#hk-order-menu [data-move]')`), 'order: Enter opens the menu, focus on its first item');
await p.key('Escape'); await settled();

// --- A handle greyed ----------------------------------------------------------------------------
await stage();
start = await keys();
await p.js(`(() => { const h = document.querySelector('#stage .hk-row:nth-child(2) hk-handle'); h.setAttribute('disabled', ''); h.dataset.tip = 'Sorted by title: clear the sort to move rows'; })()`);
await eased();
const off =await js(`(() => { const b = document.querySelector('${handleOf(2)}'); return { off: b.getAttribute('aria-disabled'), tip: b.dataset.tip, menu: b.dataset.menu ?? null, popup: b.getAttribute('aria-haspopup'), opacity: getComputedStyle(b).opacity }; })()`);
ok(off.off === 'true' && off.tip?.startsWith('Sorted by') && off.opacity === '0.38' && off.menu === null && off.popup === null, `order: a handle greyed, saying why, no menu (${JSON.stringify(off)})`);
at = await p.centre(handleOf(2));
await press(at); await drag(at.x, at.y + h * 1.2);
ok(!(await rowLook(2)).lifted, 'order: a greyed handle does not drag');
await release(at.x, at.y + h * 1.2);
await p.click(handleOf(2)); await settled();
ok(!await menuOpen(), 'order: a greyed handle opens no menu');
await p.js(`document.querySelector('${handleOf(2)}').focus()`);
await p.key('ArrowUp'); await settled();
ok((await moves()).length === 0 && JSON.stringify(await keys()) === JSON.stringify(start), 'order: a greyed handle takes no key');
await p.js(`document.querySelector('#stage .hk-row:nth-child(2) hk-handle').removeAttribute('disabled')`);
ok(await p.js(`document.querySelector('${handleOf(2)}').dataset.menu`) === 'hk-order-menu', 'order: no longer greyed, it opens the menu again');

// --- A row hidden keeps its place ----------------------------------------------------------------
await stage();
start = await keys();
await p.js(`document.querySelector('#stage .hk-row:nth-child(2)').hidden = true`);
await p.js(`document.querySelector('${handleOf(1)}').focus()`);
await p.key('ArrowDown'); await settled();
const hidden =(await moves())[0];
ok(hidden && hidden.indexOf(start[1]) === 0 && hidden.indexOf(start[0]) === 2 && hidden.indexOf(start[2]) === 1, `order: a row moved past a hidden one, the hidden row keeps its place (${hidden?.slice(0, 4)})`);

// --- A group's rows stay in it ------------------------------------------------------------------
await stage('order=on&sort=none&picks=off&groups=on');
const group = await js(`(() => { const g = [...document.querySelectorAll('#stage [data-rows]')].find(h => h.querySelectorAll('.hk-row').length >= 2), i = [...document.querySelectorAll('#stage [data-rows]')].indexOf(g); return { n: g.querySelectorAll('.hk-row').length, i, keys: [...g.querySelectorAll('hk-handle')].map(h => h.value), all: document.querySelectorAll('#stage .hk-row').length }; })()`);
await p.js(`document.querySelectorAll('#stage [data-rows]')[${group.i}].dataset.here = ''`);
const here = n => `#stage [data-here] .hk-row:nth-child(${n}) .hk-order-handle`;
await p.click(here(group.n)); await settled();
list = await items();
ok(group.n < group.all && list[1][1] === 'true' && list[1][2] === 'Already last', `order: the last row of a group goes no further, though rows follow (${JSON.stringify(list[1])})`);
await p.key('Escape'); await settled();
await p.js(`document.querySelector('${here(group.n)}').focus()`);
await p.key('ArrowUp'); await settled();
const groupMove = (await moves())[0];
ok(groupMove?.length === group.n && [...groupMove].sort().join() === [...group.keys].sort().join() && groupMove[group.n - 2] === group.keys[group.n - 1], `order: a move in a group says that group's keys (${groupMove?.length} of ${group.all})`);

// --- A list that scrolls ------------------------------------------------------------------------
await stage('order=on&sort=none&picks=off&kind=box');
const box = await js(`(() => { const a = document.querySelector('#stage .hk-scroll-area'), r = a.getBoundingClientRect(); return { bottom: r.bottom, scrolled: a.scrollTop, can: a.scrollHeight > a.clientHeight }; })()`);
start = await keys();
at = await p.centre(handleOf(2));
const scrolledNow = () => p.js(`document.querySelector('#stage .hk-scroll-area').scrollTop`);
// A list that scrolls under a held drag moves at least 1 px in each frame drawn: where it must
// stay, it is read after frames in which it would have moved.
await press(at); await drag(at.x, box.bottom - 40); await p.drawn(6);
ok(box.can && await scrolledNow() === box.scrolled, `order: more than 20 from the edge the list stays (${await scrolledNow()})`);
await drag(at.x, box.bottom - 10); await until(`document.querySelector('#stage .hk-scroll-area').scrollTop > ${box.scrolled + 40}`);
const rolled = await scrolledNow();
ok(rolled > box.scrolled + 40, `order: within 20 of its edge the list scrolls (${rolled})`);
const dragged = await rowLook(2);
ok(Math.abs(dragged.top + dragged.height / 2 - (box.bottom - 10)) < dragged.height, `order: the row stays under the pointer as the list scrolls (${dragged.top + dragged.height / 2}, ${box.bottom - 10})`);
await drag(at.x, box.bottom - 40); await p.drawn();
const stopped = await scrolledNow();
await p.drawn(6);
ok(await scrolledNow() === stopped, 'order: back from the edge it stops scrolling');
await release(at.x, box.bottom - 40);
ok((await keys()).indexOf(start[1]) > 3, `order: let go after a scroll, the row lands past those it scrolled by (${(await keys()).indexOf(start[1])})`);

// The rows straight in the box that scrolls, their own parent (H9).
await stage('order=on&sort=none&picks=off&kind=box');
await p.js(`(() => { const a = document.querySelector('#stage .hk-scroll-area'), rows = document.querySelector('#stage .hk-row').parentElement, foot = a.getBoundingClientRect().bottom;
    a.style.overflow = 'visible'; rows.id = 'own-scroll'; rows.style.cssText = 'display: block; overflow-y: auto; height: ' + Math.round(foot - rows.getBoundingClientRect().top - 8) + 'px'; })()`); await settled();
const own = await js(`(() => { const e = document.getElementById('own-scroll'); return { bottom: e.getBoundingClientRect().bottom, can: e.scrollHeight > e.clientHeight, page: scrollY }; })()`);
at = await p.centre(handleOf(2));
await press(at); await drag(at.x, own.bottom - 40); await drag(at.x, own.bottom - 10);
await until(`document.getElementById('own-scroll').scrollTop > 40`);
const ownOn = await js(`({ scrolled: document.getElementById('own-scroll').scrollTop, page: scrollY })`);
await release(at.x, own.bottom - 40);
ok(own.can && ownOn.scrolled > 40 && ownOn.page === own.page, `order: the rows straight in the box that scrolls, it scrolls, the page still (${JSON.stringify({ own, ownOn })})`);

// --- Beside the tick boxes ----------------------------------------------------------------------
await stage('order=on&sort=none&picks=on');
const beside = await js(`(() => { const row = document.querySelector('#stage .hk-row'), c = row.querySelector('.hk-check').getBoundingClientRect(), h = row.querySelector('hk-handle').getBoundingClientRect(); return { gap: h.left - c.right, first: row.firstElementChild.matches('.hk-check') }; })()`);
ok(beside.first && beside.gap === 12, `order: the handle after the tick box, 12 from it (${JSON.stringify(beside)})`);
start = await keys();
await p.click('#stage .hk-row:nth-child(2) .hk-check'); await settled();
at = await p.centre(handleOf(2));
await press(at); await drag(at.x, at.y + h * 1.2);
ok(await p.js(`document.getElementById('list').value.length`) === 1, 'order: a drag on the handle ticks nothing');
await release(at.x, at.y + h * 1.2);
ok(await p.js(`document.querySelector('#stage .hk-row:nth-child(3) .hk-check').getAttribute('aria-checked')`) === 'true' && (await keys())[2] === start[1], 'order: a picked row moved stays picked');

// --- No handle: the row itself (grip="row") -----------------------------------------------------
// Where the title starts and how wide it is: a column kept for no handle would squeeze it.
const titleX = async () => p.js(`(() => { const b = document.querySelector('#stage .hk-row .hk-row-main').getBoundingClientRect(); return Math.round(b.left) + ' ' + Math.round(b.width); })()`);
await stage('order=off&sort=none&picks=on&opens=on');
const unordered = await titleX();
const bare = 'order=on&grip=row&sort=none&picks=on&opens=on';
await stage(bare);
const drawn = await js(`({ buttons: document.querySelectorAll('#stage .hk-order-handle').length, room: !!document.querySelector('#stage .hk-order-room'), menu: !!document.getElementById('hk-order-menu'), box: document.querySelector('#stage .hk-row hk-handle').getBoundingClientRect().width, select: getComputedStyle(document.querySelector('#stage .hk-row')).userSelect })`);
ok(drawn.buttons === 0 && !drawn.room && drawn.box === 0 && await titleX() === unordered, `order, no handle: nothing drawn and no column kept (${JSON.stringify(drawn)}, ${await titleX()} against ${unordered})`);
ok(drawn.select === 'none', `order, no handle: the row pressed selects no text (${drawn.select})`);
const mainOf = n => `#stage .hk-row:nth-child(${n}) .hk-row-main`;
start = await keys();
const opened = () => p.js(`document.getElementById('said')?.textContent ?? ''`);
await p.js(`document.getElementById('said').textContent = ''`);
at = await p.centre(mainOf(2));
await press(at); await drag(at.x, at.y + 3);
ok(!(await rowLook(2)).lifted, 'order, no handle: a press on the row moved under 4 px is no drag yet');
await drag(at.x, at.y + h * 1.2);
ok((await rowLook(2)).lifted, 'order, no handle: past 4 px the row pressed lifts');
// Chrome driven so starts no drag of its own: one is sent to the row's link, as a person's would be.
ok(await p.js(`!document.querySelector('${mainOf(2)}').dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true }))`), "order, no handle: while pressed, a link's own drag is stopped");
await release(at.x, at.y + h * 1.2);
after = await keys();
ok(after[1] === start[2] && after[2] === start[1] && (await moves()).length === 1, `order, no handle: the row dragged lands where it was let go (${after.slice(0, 3)})`);
ok(!/Opened/.test(await opened()), `order, no handle: the click that ends a drag does not follow the row's link (${await opened()})`);
await p.click(mainOf(3)); await settled();
ok(/^Opened: /.test(await opened()), `order, no handle: a click on the row still does what the row does (${await opened()})`);
// A finger dragged scrolls: pointer events as a touch screen sends them, a row's height down.
await stage(bare);
start = await keys();
const fingered = JSON.parse(await p.js(`(async () => {
    const t = document.querySelector('${mainOf(2)}'), b = t.getBoundingClientRect(), x = b.left + 10, y = b.top + b.height / 2;
    const at = (type, dy) => new PointerEvent(type, { pointerType: 'touch', pointerId: 7, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y + dy, bubbles: true });
    t.dispatchEvent(at('pointerdown', 0)); t.dispatchEvent(at('pointermove', ${h * 1.2})); await new Promise(r => requestAnimationFrame(r));
    const lifted = t.closest('.hk-row').classList.contains('hk-lifted'); t.dispatchEvent(at('pointerup', ${h * 1.2})); await new Promise(r => setTimeout(r, 50));
    return JSON.stringify(lifted); })()`));
ok(!fingered && JSON.stringify(await keys()) === JSON.stringify(start) && (await moves()).length === 0, `order, no handle: a finger dragged lifts no row and moves none (${fingered})`);

await stage(bare);
start = await keys();
at = await p.centre('#stage .hk-row:nth-child(2) .hk-check');
await press(at); await drag(at.x, at.y + h * 1.2);
ok(!(await rowLook(2)).lifted, 'order, no handle: a press on a tick box ticks over rows and lifts none');
await release(at.x, at.y + h * 1.2);
ok(JSON.stringify(await keys()) === JSON.stringify(start) && await p.js(`document.getElementById('list').value.length`) >= 2, 'order, no handle: the tick boxes dragged over tick, the order stands');

await stage(bare);
start = await keys();
await p.js(`document.querySelector('${mainOf(2)}').focus()`);
await p.key('ArrowUp'); await settled();
ok(JSON.stringify(await keys()) === JSON.stringify(start), 'order, no handle: ↑ alone moves nothing');
await p.key('ArrowUp', shift); await settled();
after = await keys();
ok(after[0] === start[1] && after[1] === start[0], `order, no handle: Shift+↑ moves the row up one (${after.slice(0, 2)})`);
ok(await p.js(`document.activeElement.closest('.hk-row')?.querySelector('hk-handle')?.value ?? null`) === start[1], 'order, no handle: focus back in the row moved');
await p.key('ArrowDown', shift); await settled();
ok(JSON.stringify(await keys()) === JSON.stringify(start), 'order, no handle: Shift+↓ moves it back down');
await p.js(`document.querySelector('#stage .hk-row:nth-child(2) hk-handle').setAttribute('disabled', '')`);
await p.js(`document.querySelector('${mainOf(2)}').focus()`);
await p.key('ArrowUp', shift); await settled();
at = await p.centre(mainOf(2));
await press(at); await drag(at.x, at.y + h * 1.2);
ok(!(await rowLook(2)).lifted, 'order, no handle: greyed, the row does not lift');
await release(at.x, at.y + h * 1.2);
ok(JSON.stringify(await keys()) === JSON.stringify(start), 'order, no handle: greyed, neither keys nor a drag move it');

// What moves needs not be a list's row: cards of the app's, each pressed by its .hk-grip alone.
await stage(plain);
await p.js(`(() => { const box = document.createElement('div'); box.id = 'cards'; box.style.cssText = 'position: fixed; left: 40px; top: 40px; width: 300px; z-index: 9; background: var(--bg)';
    box.innerHTML = ['a', 'b', 'c'].map(k => '<section data-card="' + k + '"><hk-handle grip="row" value="' + k + '" name="Card ' + k + '"></hk-handle><div class="hk-grip"><button>Card ' + k + '</button></div><p style="height: 60px; margin: 0">Body ' + k + '</p></section>').join('');
    document.body.append(box); window.cardMoves = []; box.addEventListener('change', e => cardMoves.push(e.detail.value)); })()`);
const cardMoves = () => js('cardMoves');
const unpicked = await js(`[getComputedStyle(document.querySelector('[data-card="a"] .hk-grip')).userSelect, getComputedStyle(document.querySelector('[data-card="a"] p')).userSelect]`);
ok(unpicked[0] === 'none' && unpicked[1] !== 'none', `order, no handle: its .hk-grip selects no text, the rest of the card does (${unpicked})`);
at = await p.centre('[data-card="a"] p');
await press(at); await drag(at.x, at.y + 120); await release(at.x, at.y + 120);
ok((await cardMoves()).length === 0, 'order, no handle: a press outside the .hk-grip drags nothing');
at = await p.centre('[data-card="a"] button');
await press(at); await drag(at.x, at.y + 4);
ok(await p.js(`document.querySelector('[data-card="a"]').classList.contains('hk-lifted')`), 'order, no handle: a card of the app\'s lifts by its .hk-grip');
await drag(at.x, at.y + 130); await release(at.x, at.y + 130);
ok(JSON.stringify((await cardMoves())[0]) === JSON.stringify(['b', 'c', 'a']), `order, no handle: the card lands where it was let go (${JSON.stringify(await cardMoves())})`);

await finish();
