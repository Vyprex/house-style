// The pick menu on a list's head row (picks.js), on the list's stage: the ⌄'s look and place and the
// column it widens, the box keeping its click, All, None and Invert, the app's rules, each greyed
// with its reason, the line under the kit's three, the keyboard, and a list with nothing to pick.
// Usage: node kit/web/test/pick-menu.test.mjs. Exit status 1 when any check fails.

import { p, ok, onStage, finish, settled } from './suite.mjs';

const plain = 'pick-menu=on';
const stage = async (query = plain, width) => {
    await onStage(query, width);
    await p.js(`window.said = []; document.querySelector('#stage hk-picks').addEventListener('change', e => { if (e.target.matches('hk-picks')) said.push(e.detail.value); });`);
};
const js = async expr => JSON.parse(await p.js(`JSON.stringify(${expr})`));
const token = name => p.js(`(() => { const s = document.createElement('span'); s.style.color = 'var(${name})'; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; })()`);
const opener = '#stage .hk-list-head .hk-pick-menu';
const menuOpen = () => p.js(`!!document.querySelector('#list-picks:popover-open')`);
const picked = () => js(`document.querySelector('#stage hk-picks').value`);
const shown = () => js(`document.querySelector('#stage hk-picks').keys`);
const said = () => js('said');
/** Each item of the menu: its words, greyed or not, its reason; a line as '—'. */
const items = () => js(`[...document.querySelectorAll('#list-picks > :is(button, hr)')].map(b => b.localName === 'hr' ? '—' : { words: b.textContent.trim(), off: b.getAttribute('aria-disabled') === 'true', tip: b.dataset.tip ?? '' })`);
const item = words => `[...document.querySelectorAll('#list-picks > button')].find(b => b.textContent.trim() === ${JSON.stringify(words)})`;
const choose = async words => { await p.clickAt(...Object.values(await js(`(() => { const r = ${item(words)}.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`))); await settled(); };
// At rest, not eased: the menu comes in over 4 px, and no check here reads its place; an item
// 34 high is pressed at its middle wherever on that way it stands. Nor does the ⌄'s colour ease.
const openMenu = async () => { await p.click(opener); await settled(); };
/** Where the box, the ⌄ and the first name stand in the head row, and the box and title in a row. */
const places = () => js(`(() => {
    const head = document.querySelector('#stage .hk-list-head'), row = document.querySelector('#stage .hk-row');
    const box = head.querySelector('.hk-check').getBoundingClientRect(), m = head.querySelector('.hk-pick-menu')?.getBoundingClientRect(), icon = head.querySelector('.hk-pick-menu svg')?.getBoundingClientRect();
    const name = head.querySelector(':scope > .hk-check ~ :not(.hk-pick-menu)').getBoundingClientRect();
    const rowBox = row.querySelector('.hk-check').getBoundingClientRect(), title = row.querySelector('.hk-check ~ *').getBoundingClientRect();
    const titleText = row.querySelector('.hk-row-text, .hk-row-main').getBoundingClientRect();
    return { box: box.left, boxMid: box.top + box.height / 2, m: m && { left: m.left, right: m.right, w: m.width, h: m.height, mid: m.top + m.height / 2 }, icon: icon && icon.width,
        name: name.left, rowBox: rowBox.left, title: title.left, text: titleText.left };
})()`);

// --- Its look and place ---------------------------------------------------------------------------
await stage();
let at = await places();
ok(at.m && at.m.w === 16 && at.m.h === 40 && at.icon === 14, `pick menu: the ⌄ 14 in a room 16, 40 high (${JSON.stringify(at.m)}, ${at.icon})`);
ok(at.m.left === at.box + 20 && at.m.right === at.box + 36, `pick menu: the ⌄ straight after the box, ending its column of 36 (${at.m.left - at.box}, ${at.m.right - at.box})`);
ok(Math.abs(at.m.mid - at.boxMid) < 0.5, `pick menu: the ⌄ on the box's middle (${at.m.mid}, ${at.boxMid})`);
ok(at.rowBox === at.box && at.title - at.rowBox === 48, `pick menu: the rows' box column 36 too, 12 to the title (${at.title - at.rowBox})`);
ok(Math.abs(at.name - at.title) < 0.5, `pick menu: the first name over the titles (${at.name}, ${at.title})`);
const look = await js(`(() => { const b = document.querySelector('${opener}'); return { colour: getComputedStyle(b).color, label: b.getAttribute('aria-label'), popup: b.getAttribute('aria-haspopup'), controls: b.getAttribute('aria-controls'), sign: !!b.querySelector('svg.hk-icon') }; })()`);
ok(look.label === 'Ways to pick' && look.popup === 'menu' && look.controls === 'list-picks' && look.sign, `pick menu: the ⌄ drawn and named by the kit, saying it opens a menu (${JSON.stringify(look)})`);
ok(look.colour === await token('--text-muted'), `pick menu: the ⌄ grey at rest (${look.colour})`);
await p.mouse('mouseMoved', ...Object.values(await p.centre(opener)), 'none'); await settled();
ok(await p.js(`getComputedStyle(document.querySelector('${opener}')).color`) === await token('--text'), 'pick menu: the ⌄ in full under the pointer');

// Without the option the column stays 20: only a list with the menu pays its 16.
await stage('pick-menu=off');
at = await places();
ok(!at.m && at.title - at.rowBox === 32 && Math.abs(at.name - at.title) < 0.5, `pick menu: without it the box's column 20 (${at.title - at.rowBox})`);

// --- The box keeps its click ----------------------------------------------------------------------
await stage();
await p.click('#stage .hk-list-head .hk-check'); await settled();
ok((await picked()).length === (await shown()).length && !await menuOpen(), `pick menu: the box still picks every row, opening nothing (${(await picked()).length})`);
await p.click('#stage .hk-list-head .hk-check'); await settled();

// --- The menu -------------------------------------------------------------------------------------
await stage();
await openMenu();
ok(await menuOpen(), 'pick menu: a click on the ⌄ opens it');
let list = await items();
ok(JSON.stringify(list.map(i => i.words ?? i)) === JSON.stringify(['All', 'None', 'Invert', '—', 'With new chapters', 'On hold or dropped']), `pick menu: All, None, Invert, a line, the app's rules (${JSON.stringify(list.map(i => i.words ?? i))})`);
ok(!list[0].off && list[1].off && list[1].tip === 'No row is picked' && !list[2].off, `pick menu: None greyed with nothing picked, saying why (${JSON.stringify(list.slice(0, 3))})`);
await choose('All');
const keys = await shown();
ok(!await menuOpen() && JSON.stringify(await picked()) === JSON.stringify(keys), `pick menu: All picks every row shown and closes it (${(await picked()).length} of ${keys.length})`);
ok((await said()).length === 1, `pick menu: All says change once (${(await said()).length})`);
await openMenu();
list = await items();
ok(list[0].off && list[0].tip === 'Every row is picked' && !list[1].off, `pick menu: All greyed with every row picked, saying why (${JSON.stringify(list.slice(0, 2))})`);
await choose('All');
ok(await menuOpen() && (await said()).length === 1, 'pick menu: a greyed item does nothing, the menu left open');
await choose('None');
ok((await picked()).length === 0 && (await said()).length === 2, `pick menu: None picks none (${(await picked()).length})`);

// Invert: the rows not picked, and only them.
await p.click('#stage .hk-row:nth-child(1) .hk-check'); await p.click('#stage .hk-row:nth-child(3) .hk-check'); await settled();
const before = await picked();
await openMenu();
await choose('Invert');
const inverted = await picked();
ok(inverted.length === keys.length - 2 && !inverted.some(k => before.includes(k)), `pick menu: Invert picks the others alone (${inverted.length} of ${keys.length}, ${before})`);

// The app's rules: the rows that fit, and only them, whatever was picked before.
const fresh = await js(`[...document.querySelectorAll('#stage [data-pick]')].filter(r => (r.dataset.rules ?? '').split(' ').includes('fresh')).map(r => r.dataset.pick)`);
await openMenu();
await choose('With new chapters');
ok(fresh.length > 0 && JSON.stringify(await picked()) === JSON.stringify(fresh), `pick menu: a rule picks the rows that fit it, and only them (${(await picked()).length}, ${fresh.length})`);
// A rule no row shown fits: greyed, the app's reason.
await p.js(`for (const r of document.querySelectorAll('#stage [data-pick]')) if (r.dataset.rules?.includes('fresh')) r.hidden = true;`); await settled();
await openMenu();
list = await items();
const rule = list.find(i => i.words === 'With new chapters');
ok(rule.off && rule.tip === 'No series shown has new chapters', `pick menu: a rule no row shown fits greyed, with the app's reason (${JSON.stringify(rule)})`);
ok(!list.find(i => i.words === 'On hold or dropped').off, 'pick menu: a rule some row fits is not greyed');
await p.key('Escape'); await settled();
// Without the app's reason, the kit's.
await p.js(`delete document.querySelector('#list-picks [data-rule="fresh"]').dataset.none`);
await openMenu();
ok((await items()).find(i => i.words === 'With new chapters').tip === 'No row shown is one', 'pick menu: without the app\'s reason, the kit\'s');
await p.key('Escape'); await settled();

// The line only while the app has rules.
await stage();
await p.js(`for (const b of document.querySelectorAll('#list-picks [data-rule]')) b.remove();`);
await openMenu();
ok(JSON.stringify((await items()).map(i => i.words ?? i)) === JSON.stringify(['All', 'None', 'Invert']), `pick menu: no line without the app's rules (${JSON.stringify((await items()).map(i => i.words ?? i))})`);
await p.key('Escape'); await settled();
await p.js(`document.querySelector('#list-picks').insertAdjacentHTML('beforeend', '<button data-rule="stopped">On hold or dropped</button>')`);
await openMenu();
ok(JSON.stringify((await items()).map(i => i.words ?? i)) === JSON.stringify(['All', 'None', 'Invert', '—', 'On hold or dropped']), 'pick menu: a rule added later comes under the line');
ok(await p.js(`[...document.querySelectorAll('#list-picks > button')].every(b => b.matches('.hk-menu-item[role="menuitem"]') && b.tabIndex === -1)`), 'pick menu: its items, the kit\'s and a rule added later, the menu\'s own');
await p.key('Escape'); await settled();
await p.js(`document.querySelector('#list-picks [data-rule]').remove()`);
await openMenu();
ok(JSON.stringify((await items()).map(i => i.words ?? i)) === JSON.stringify(['All', 'None', 'Invert']), 'pick menu: the line goes with the last rule');
await p.key('Escape'); await settled();

// --- The keyboard ---------------------------------------------------------------------------------
await stage();
await p.js(`document.querySelector('${opener}').focus()`);
await p.key('Enter'); await settled();
ok(await menuOpen() && await p.js(`document.activeElement.textContent.trim()`) === 'All', `pick menu: Enter opens it, focus on its first item (${await p.js('document.activeElement.textContent.trim()')})`);
await p.key('Enter'); await settled();
ok((await picked()).length === (await shown()).length && await p.js(`document.activeElement.matches('${opener}')`), 'pick menu: Enter on All picks every row, focus back on the ⌄');

// --- Nothing to pick ------------------------------------------------------------------------------
await stage();
await p.js(`for (const r of document.querySelectorAll('#stage [data-pick]')) r.hidden = true;`); await settled();
const off =await js(`(() => { const b = document.querySelector('${opener}'); return { off: b.getAttribute('aria-disabled'), tip: b.dataset.tip }; })()`);
ok(off.off === 'true' && off.tip === 'Nothing here to pick', `pick menu: with no row to pick the ⌄ greyed, saying why (${JSON.stringify(off)})`);
await p.click(opener); await settled();
ok(!await menuOpen(), 'pick menu: a greyed ⌄ opens nothing');
await p.js(`for (const r of document.querySelectorAll('#stage [data-pick]')) r.hidden = false;`); await settled();
ok(await p.js(`document.querySelector('${opener}').getAttribute('aria-disabled')`) === 'false' && await p.js(`!('tip' in document.querySelector('${opener}').dataset)`), 'pick menu: rows back, the ⌄ back, its reason gone');

// --- With the list's other columns ----------------------------------------------------------------
// A cover at the row's start, the gap 24, the handle and the search in the head: the name stays over the title.
for (const query of ['pick-menu=on&picture=cover', 'pick-menu=on&gap=24', 'pick-menu=on&order=on&sort=none', 'pick-menu=on&search=head']) {
    await stage(query);
    at = await places();
    const over = await js(`(() => { const head = document.querySelector('#stage .hk-list-head'), row = document.querySelector('#stage .hk-row');
        const name = head.querySelector(':scope > .hk-check ~ :not(.hk-pick-menu, .hk-order-room)').getBoundingClientRect().left;
        const title = row.querySelector(':scope > :is(.hk-row-main, .hk-row-text)').getBoundingClientRect().left;
        return { name, title }; })()`);
    ok(Math.abs(over.name - over.title) < 0.5 && at.m.left === at.box + 20 && Math.abs(at.m.mid - at.boxMid) < 0.5, `pick menu: ${query.slice(13)}: the name over the title, the ⌄ in its place (${JSON.stringify(over)}, ${at.m.left - at.box})`);
}

await finish();
