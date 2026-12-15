// The themes' editor (hk-themes, themes.js) on its stage, the presets kept anew for each part: the ⋮
// and a right-click opening a card's menu, choosing it first; Duplicate, Delete and its Undo, the
// last theme kept; Reset to original on a shipped theme alone, greyed while it is as it shipped; the
// dialog that edits one, its colours side by side, painting the app as it changes while the cards stay
// as they were, put back by Cancel, Esc and Back, saying so once saved, with an Undo; a New theme made,
// cancelled and created; Bring back deleted themes; and the cards moved in their grid,
// by Shift and the arrows and by a drag (order.js, the stage narrowed to lines of 3). Its cards' look, the arrows and
// a choice by a click are suite controls'.
// Usage: node kit/web/test/themes.test.mjs. Exit status 1 when any check fails.

import { wait } from '../../../checks/browser.mjs';
import { p, ok, onStage, finish, settled, until } from './suite.mjs';
import { paletteOf } from '../theme.js';

const js = async expr => JSON.parse(await p.js(`JSON.stringify(${expr})`));
const el = `document.querySelector('#stage hk-themes')`;
/** The stage with the shipped presets, Midnight Blue on: the browser's kept themes cleared first. */
const fresh = async () => {
    await onStage('', 1400, 'themes');
    await p.js(`localStorage.clear()`);
    await onStage('', 1400, 'themes');
    // What it says, and anything else heard from it as input or change: words naming what said it.
    await p.js(`window.said = []; for (const t of ['change', 'input']) ${el}.addEventListener(t, e => said.push(t === 'change' && e.target === e.currentTarget ? e.detail.value : t + ' from ' + e.target.localName));`);
};
const cardOf = id => `#stage .hk-themes-card:has(> [data-value="${id}"])`;
const state = () => js(`${el}.themes`);
const said = () => js('said');
const menu = () => js(`(() => { const m = ${el}.menu; return { open: m.matches(':popover-open'), label: m.getAttribute('aria-label'),
    items: [...m.querySelectorAll(':scope > button')].map(b => ({ words: b.textContent.trim(), off: b.getAttribute('aria-disabled') === 'true', tip: b.dataset.tip ?? '' })) }; })()`);
const item = words => `[...${el}.menu.querySelectorAll(':scope > button')].find(b => b.textContent.trim() === ${JSON.stringify(words)})`;
const pointAt = async expr => Object.values(await js(`(() => { const r = (${expr}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`));
const choose = async words => { await p.clickAt(...await pointAt(item(words))); await settled(); };
// A message shown stands at the window's top middle, over the first row's middle card: set aside first.
const more = async id => { await p.js(`document.querySelector('.hk-message')?.remove()`); await p.click(`${cardOf(id)} > .hk-themes-more`); await settled(); };
const message = () => js(`(() => { const m = document.querySelector('.hk-message'); return m && { words: m.querySelector('.hk-message-text').textContent, undo: !!m.querySelector('.hk-message-undo') }; })()`);
const undo = async () => { await p.click('.hk-message-undo'); await settled(); };
const focused = () => js(`(() => { const a = document.activeElement; return a.dataset.value ?? a.getAttribute('aria-label') ?? a.textContent.trim(); })()`);
const accent = () => p.js(`getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()`);
const d = `${el}.dialog`;
const dialog = () => js(`(() => { const d = ${d}, act = a => d.querySelector('[data-act="' + a + '"]');
    return { open: d.open, title: d.querySelector('.hk-dialog-title').textContent, name: d.querySelector('hk-field input').value,
        background: d.querySelector('hk-color[id$="-background"]').value, accent: d.querySelector('hk-color[id$="-accent"]').value,
        resets: [...d.querySelectorAll('hk-reset')].map(r => r.hidden ? 'none' : r.querySelector('button')?.classList.contains('away') ? 'away' : 'shown'),
        reset: act('reset').hidden ? 'none' : act('reset').getAttribute('aria-disabled') === 'true' ? 'greyed' : 'on',
        cancel: !act('cancel').hidden, done: act('done').textContent,
        selected: document.activeElement === d.querySelector('hk-field input') && d.querySelector('hk-field input').selectionStart === 0
            && d.querySelector('hk-field input').selectionEnd === d.querySelector('hk-field input').value.length }; })()`);
const act = async a => { await p.clickAt(...await pointAt(`${d}.querySelector('[data-act="${a}"]')`)); await settled(); };
/** Types into the field focused, as a person does, after selecting what it holds. */
const typeOver = async text => { await p.js(`document.activeElement.select()`); await p.send('Input.insertText', { text }); await settled(); };
const focusIn = async sel => { await p.js(`${d}.querySelector('${sel}').focus()`); await settled(); };

// --- The ⋮ ----------------------------------------------------------------------------------------
await fresh();
const dots = await js(`[...document.querySelectorAll('#stage .hk-themes-more')].map(b => [b.getAttribute('aria-label'), b.tabIndex])`);
ok(dots.length === 8 && dots[0][0] === 'More for Midnight Blue' && dots[1][0] === 'More for Slate' && dots.filter(b => b[1] === 0).length === 1 && dots[0][1] === 0,
    `⋮: one on each card, named for its theme, the chosen card's alone in the Tab order (${JSON.stringify(dots.slice(0, 2))}, ${dots.filter(b => b[1] === 0).length})`);
await more('slate');
let m = await menu();
ok((await state()).chosen === 'slate' && JSON.stringify((await said()).map(s => s.chosen)) === '["slate"]' && m.open,
    `⋮: a press chooses its card, said once, and opens its menu (${(await state()).chosen}, ${JSON.stringify((await said()).map(s => s.chosen))}, ${m.open})`);
ok(m.label === 'More for Slate' && JSON.stringify(m.items.map(i => i.words)) === '["Edit…","Duplicate","Reset to original","Delete"]',
    `menu: named for the theme on; Edit…, Duplicate, Reset to original, Delete (${m.label}, ${JSON.stringify(m.items.map(i => i.words))})`);
ok(m.items[2].off && m.items[2].tip === 'Slate is as it shipped' && !m.items[3].off && !m.items[0].off && !m.items[1].off,
    `menu: Reset to original greyed while it is as it shipped, saying why; the others not (${JSON.stringify(m.items)})`);
ok(await accent() === paletteOf('#141414', '#8ab4c8')['--accent'], `menu: the theme on painting the stage (${await accent()})`);
await p.key('Escape'); await settled();
ok(!(await menu()).open && await focused() === 'More for Slate', `menu: Esc closes it, focus back on the ⋮ (${await focused()})`);

// --- A right-click --------------------------------------------------------------------------------
await fresh();
const forest = await p.centre(`${cardOf('forest')} > [role="radio"]`);
await p.mouse('mouseMoved', forest.x, forest.y, 'none');
await p.mouse('mousePressed', forest.x, forest.y, 'right');
await p.mouse('mouseReleased', forest.x, forest.y, 'right');
await settled();
m = await menu();
const at = await js(`(() => { const r = ${el}.menu.getBoundingClientRect(); return [r.left, r.top]; })()`);
ok(m.open && m.label === 'More for Forest' && (await state()).chosen === 'forest' && JSON.stringify((await said()).map(s => s.chosen)) === '["forest"]',
    `right-click: on a card it chooses it, said, and opens its menu (${m.open}, ${m.label}, ${(await state()).chosen})`);
ok(Math.abs(at[0] - forest.x) < 8 && Math.abs(at[1] - forest.y) < 8, `right-click: the menu at the pointer (${at}, ${forest.x}, ${forest.y})`);
await p.key('Escape'); await settled();
ok(await focused() === 'forest', `right-click: Esc gives focus back to the card (${await focused()})`);
// The menu key on the card chosen opens it too.
await p.key('F10', 8); await settled();
ok((await menu()).open && (await menu()).label === 'More for Forest', 'right-click: Shift+F10 on a card opens its menu');
await p.key('Escape'); await settled();
// Where a press does not focus a button (Safari), the right-click alone: focus nowhere, the event on the card.
await p.js(`(() => { document.activeElement.blur(); const r = document.querySelector('${cardOf('lime')} > [role="radio"]'), b = r.getBoundingClientRect();
    r.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 })); })()`);
await settled();
const limeOpen = (await menu()).open && (await menu()).label === 'More for Lime';
await p.key('Escape'); await settled();
ok(limeOpen && await focused() === 'lime', `right-click: with no focus before, the card focused, so Esc gives it back there (${limeOpen}, ${await focused()})`);

// --- Duplicate, Delete and its Undo ---------------------------------------------------------------
await fresh();
await more('forest');
await choose('Duplicate');
let s = await state();
const copy = s.presets[4];
ok(copy?.name === 'Forest copy' && s.chosen === copy.id && copy.accent === '#7fc08a' && s.presets.length === 9 && !await message(),
    `Duplicate: a copy after it, named Forest copy, chosen, nothing said over it (${JSON.stringify(copy)}, ${s.chosen}, ${JSON.stringify(await message())})`);
ok(await p.js(`!!document.querySelector('${cardOf(copy.id)} > [aria-checked="true"]')`) && (await said()).length === 2, 'Duplicate: its card drawn, on, the state said');
await more(copy.id);
m = await menu();
ok(m.label === 'More for Forest copy' && JSON.stringify(m.items.map(i => i.words)) === '["Edit…","Duplicate","Delete"]',
    `menu: no Reset to original on a theme of one's own (${JSON.stringify(m.items.map(i => i.words))})`);
await choose('Delete');
s = await state();
ok(s.presets.length === 8 && !s.presets.some(t => t.id === copy.id) && s.chosen === 'forest',
    `Delete: the card gone, the choice on the one before it (${s.presets.length}, ${s.chosen})`);
ok(JSON.stringify(await message()) === '{"words":"Deleted Forest copy","undo":true}', `Delete: said, with an Undo (${JSON.stringify(await message())})`);
await undo();
s = await state();
ok(s.presets.length === 9 && s.presets[4].id === copy.id && s.chosen === copy.id && !await message(),
    `Delete: Undo brings it back in its place, chosen again, the message gone (${s.presets.map(t => t.name)}, ${s.chosen})`);

// The last theme stays: Delete greyed, saying why, and doing nothing.
await fresh();
await p.js(`(() => { const t = ${el}; t.themes = { presets: t.themes.presets.slice(0, 1), chosen: 'midnight' }; })()`);
await more('midnight');
m = await menu();
ok(m.items.at(-1).words === 'Delete' && m.items.at(-1).off && m.items.at(-1).tip === 'The last theme stays: the app is always in one',
    `Delete: greyed on the last theme, saying why (${JSON.stringify(m.items.at(-1))})`);
await choose('Delete');
ok((await state()).presets.length === 1 && (await menu()).open && !await message(), 'Delete: greyed, a press does nothing, the menu left open');
await p.key('Escape'); await settled();

// --- Bring back deleted themes --------------------------------------------------------------------
await fresh();
await p.js(`document.getElementById('stage').insertAdjacentHTML('afterbegin', '<h2 class="hk-heading">Themes <hk-themes-bring-back for="app-themes"></hk-themes-bring-back></h2>')`);
await settled();
const back = `document.querySelector('hk-themes-bring-back')`;
ok(await p.js(`${back}.hidden`), 'bring back: away while every shipped theme is kept');
for (const id of ['teal', 'slate']) { await more(id); await choose('Delete'); }
s = await state();
ok(s.presets.length === 6 && !await p.js(`${back}.hidden`) && await p.js(`${back}.textContent.trim()`) === 'Bring back deleted themes',
    `bring back: there once one is deleted (${s.presets.map(t => t.id)}, ${await p.js(`${back}.hidden`)})`);
const chosenBefore = s.chosen;
await p.click('hk-themes-bring-back button'); await settled();
s = await state();
ok(JSON.stringify(s.presets.map(t => t.id)) === '["midnight","slate","purple","forest","teal","lime","rose","amber"]' && s.chosen === chosenBefore,
    `bring back: each in its place, the choice kept (${s.presets.map(t => t.id)}, ${s.chosen})`);
ok(JSON.stringify(await message()) === '{"words":"The deleted themes are back","undo":true}' && await p.js(`${back}.hidden`) && await focused() === chosenBefore,
    `bring back: said, with an Undo; the button away, focus on the theme on (${JSON.stringify(await message())}, ${await focused()})`);
await undo();
ok((await state()).presets.length === 6 && !await p.js(`${back}.hidden`), 'bring back: Undo deletes them again, the button back');

// Both written at once, the button before its picker (H9; Agora's Settings, by innerHTML): the picker is
// not yet defined as the button looks for it, which throws nothing and waits. In a group of settings just
// after its heading, it stands as any action there: on the heading's line, its words ending with the rows'.
{
    await fresh();
    const before = p.errors.length;
    await p.js(`(() => { const s = document.getElementById('stage'); s.insertAdjacentHTML('afterbegin', '<section class="hk-setting-group" id="late-group"><h3 class="hk-setting-group-head">Presets</h3><hk-themes-bring-back for="late-themes"></hk-themes-bring-back><hk-themes id="late-themes" label="Late"></hk-themes>'
        + '<div class="hk-setting-row"><span class="hk-setting-label">Animations</span><hk-switch label="Animations"></hk-switch></div></section>'); })()`);
    await settled(); await p.drawn();
    const late = `document.querySelector('#late-group hk-themes-bring-back')`;
    const empty = await p.js(`${late}.hidden`), thrown = p.errors.length - before;
    const read = () => js(`(() => { const g = document.getElementById('late-group'), r1 = n => Math.round(n * 10) / 10, h = g.querySelector('.hk-setting-group-head').getBoundingClientRect(), b = g.querySelector('hk-themes-bring-back button').getBoundingClientRect(),
        w = document.createRange(); w.selectNodeContents(g.querySelector('hk-themes-bring-back span')); const cards = g.querySelector('hk-themes').getBoundingClientRect();
        return { height: b.height, middle: r1((b.top + b.bottom - h.top - h.bottom) / 2), after: r1(b.left - h.right), words: r1(w.getBoundingClientRect().right - g.querySelector('hk-switch').getBoundingClientRect().right), head: r1(h.height), cards: r1(cards.top - h.top), wide: r1(cards.width) }; })()`);
    await p.js(`document.getElementById('late-themes').themes = { presets: document.getElementById('app-themes').themes.presets, chosen: 'midnight' }`); await settled();
    const whole = await read(), away = await p.js(`${late}.hidden`);
    await p.js(`(() => { const t = document.getElementById('late-themes'); t.themes = { presets: t.themes.presets.slice(1), chosen: 'teal' }; })()`); await settled();
    const there = await read(), shown = !await p.js(`${late}.hidden`);
    ok(thrown === 0 && empty && away && shown, `bring back: written before its picker, it throws nothing and comes once a shipped theme is gone (${JSON.stringify({ thrown, empty, away, shown })})`);
    ok(there.height === 32 && Math.abs(there.middle) <= 0.5 && there.after === 12 && there.words === 0 && there.head === whole.head && there.cards === whole.cards && there.wide === whole.wide,
        `bring back: after a group's heading, on its line, 12 after it, its words ending with the rows', moving nothing as it comes (${JSON.stringify({ there, whole })})`);
}

// --- The dialog: an edit --------------------------------------------------------------------------
await fresh();
await more('forest');
await choose('Edit…');
let o = await dialog();
ok(o.open && o.title === 'Edit theme' && o.name === 'Forest' && o.background === '#141414' && o.accent === '#7fc08a',
    `edit: the dialog on the theme on, its name and colours (${JSON.stringify(o)})`);
ok(o.cancel && o.done === 'Save' && o.reset === 'greyed' && o.resets.every(r => r === 'away'),
    `edit: Cancel and Save; Reset to original greyed, the reset arrows kept away while it is as it shipped (${JSON.stringify(o)})`);
// Its two colours side by side (H9 item 17), 660 wide; each picker its column's width, its reset arrow on its
// line before the hex, centred on it.
const laid = await js(`(() => { const d = ${d}, box = e => e.getBoundingClientRect(), cs = [...d.querySelectorAll('hk-color')];
    return { wide: d.offsetWidth, tops: cs.map(c => Math.round(box(c).top)), lefts: cs.map(c => Math.round(box(c).left)),
        full: cs.map(c => Math.round(box(c.querySelector('.hk-color-square')).width - box(c.parentElement).width)),
        arrows: cs.map(c => { const r = d.querySelector('hk-reset[for="' + c.id + '"]'), hex = c.querySelector('.hk-color-head input'), a = box(r), h = box(hex);
            return r.parentElement.matches('.hk-color-head') && r.nextElementSibling?.localName === 'hk-field' && a.right <= h.left && Math.abs((a.top + a.bottom) / 2 - (h.top + h.bottom) / 2) <= 0.5; }) }; })()`);
ok(laid.wide === 660 && laid.tops[0] === laid.tops[1] && laid.lefts[1] - laid.lefts[0] > 280 && laid.full.every(w => w === 0) && laid.arrows.every(Boolean),
    `edit: 660 wide, Background and Accent side by side, each picker its column's width, its arrow before the hex on its line (${JSON.stringify(laid)})`);
const cardAccent = () => p.js(`getComputedStyle(document.querySelector('${cardOf('forest')}')).getPropertyValue('--hk-theme-accent').trim()`);
const cardBefore = await cardAccent();
await p.js(`document.querySelector('${cardOf('forest')}').dataset.mark = 'before'`);
await focusIn('hk-color[id$="-accent"] input');
await typeOver('#e07050');
await focusIn('hk-field.hk-themes-name-field input');
ok((await said()).every(x => Array.isArray(x?.presets)), `edit: its fields' own input and change never heard from it (${JSON.stringify((await said()).map(x => x?.presets ? 'state' : x))})`);
s = await state();
ok(s.presets[3].accent === '#e07050' && await accent() !== '#7fc08a' && (await said()).at(-1)?.presets[3].accent === '#e07050' && !await message(),
    `edit: a hex typed is the theme's at once, said and painting the stage, nothing said over it yet (${s.presets[3].accent}, ${await accent()})`);
ok(await cardAccent() === cardBefore && await p.js(`document.querySelector('${cardOf('forest')}').dataset.mark`) === 'before',
    `edit: its card stays as it was while the dialog is open, not drawn anew (${await cardAccent()}, ${cardBefore})`);
o = await dialog();
ok(o.reset === 'on' && o.resets[1] === 'shown' && o.resets[0] === 'away', `edit: Reset to original and the accent's reset arrow there, as it differs (${JSON.stringify(o)})`);
await focusIn('hk-field.hk-themes-name-field input');
await typeOver('Ember');
await p.key('Enter'); await settled();
ok((await state()).presets[3].name === 'Ember' && (await dialog()).open && await p.js(`${el}.menu.getAttribute('aria-label')`) === 'More for Forest'
    && await p.js(`document.querySelector('${cardOf('forest')} .hk-themes-name').textContent`) === 'Forest',
    `edit: the name kept on Enter, the dialog left open; the card and its menu keep the name saved (${(await state()).presets[3].name})`);
await act('done');
ok(!(await dialog()).open && JSON.stringify(await message()) === '{"words":"Forest changed","undo":true}' && await cardAccent() !== cardBefore
    && await p.js(`document.querySelector('${cardOf('forest')} .hk-themes-name').textContent`) === 'Ember',
    `edit: Save closes it, the card drawn as saved, saying so under its old name, with an Undo (${JSON.stringify(await message())})`);
ok(await focused() === 'More for Ember', `edit: focus back where the menu was opened from (${await focused()})`);
await undo();
s = await state();
ok(s.presets[3].name === 'Forest' && s.presets[3].accent === '#7fc08a', `edit: Undo puts the theme back as before the dialog (${JSON.stringify(s.presets[3])})`);

// A name emptied is not kept: leaving the field shows the one kept.
await more('forest'); await choose('Edit…');
await focusIn('hk-field.hk-themes-name-field input');
await typeOver(' ');
await focusIn('hk-color[id$="-accent"] input');
ok((await dialog()).name === 'Forest' && (await state()).presets[3].name === 'Forest', `edit: a name emptied is not kept, the field shows it again on leaving (${(await dialog()).name})`);
// The dialog's Reset to original, and the reset arrow.
await typeOver('#e07050');
await p.js(`${d}.querySelectorAll('hk-reset button')[1]?.click()`); await settled();
ok((await state()).presets[3].accent === '#7fc08a' && (await dialog()).accent === '#7fc08a', `edit: the accent's reset arrow puts its colour back (${(await state()).presets[3].accent})`);
await focusIn('hk-color[id$="-background"] input');
await typeOver('#202830');
await act('reset');
o = await dialog();
ok((await state()).presets[3].background === '#141414' && o.background === '#141414' && o.reset === 'greyed' && o.open,
    `edit: Reset to original puts it back as it shipped, the dialog left open, greyed after (${JSON.stringify(o)})`);
// Esc closes it as Cancel; nothing changed in the end, nothing said.
await p.key('Escape'); await settled();
ok(!(await dialog()).open && !await message(), `edit: Esc closes it; back as it was, nothing said (${JSON.stringify(await message())})`);

// Esc after a change puts it back (H9 item 18): the state before said again, the stage painted in it.
await more('forest'); await choose('Edit…');
await focusIn('hk-color[id$="-accent"] input');
await typeOver('#e07050');
await p.key('Escape'); await settled();
s = await state();
ok(!(await dialog()).open && s.presets[3].accent === '#7fc08a' && (await said()).at(-1)?.presets[3].accent === '#7fc08a'
    && await accent() === paletteOf('#141414', '#7fc08a')['--accent'] && !await message(),
    `edit: Esc after a change puts the colours back, said and painted, nothing said over it (${s.presets[3].accent}, ${await accent()}, ${JSON.stringify(await message())})`);
ok(await focused() === 'More for Forest', `edit: Esc gives focus back to the ⋮ (${await focused()})`);
// Cancel the same.
await more('forest'); await choose('Edit…');
await focusIn('hk-color[id$="-accent"] input');
await typeOver('#e07050');
await act('cancel');
ok(!(await dialog()).open && (await state()).presets[3].accent === '#7fc08a' && !await message(), `edit: Cancel puts the colours back (${(await state()).presets[3].accent})`);
// Saved with nothing changed: nothing said.
await more('forest'); await choose('Edit…');
await act('done');
ok(!(await dialog()).open && !await message(), `edit: Save with nothing changed says nothing (${JSON.stringify(await message())})`);
// Saved, for the menu's Reset to original.
await more('forest'); await choose('Edit…');
await focusIn('hk-color[id$="-accent"] input');
await typeOver('#e07050');
await act('done');
ok(await focused() === 'More for Forest', `edit: Save gives focus back to the ⋮ on the card drawn anew (${await focused()})`);
// Reset to original from the menu, on the theme changed.
await more('forest');
m = await menu();
ok(m.open && m.items[2]?.words === 'Reset to original' && !m.items[2].off, `menu: Reset to original there once a shipped theme is changed (${JSON.stringify(m)})`);
await choose('Reset to original');
ok((await state()).presets[3].accent === '#7fc08a' && JSON.stringify(await message()) === '{"words":"Forest is back as it shipped","undo":true}',
    `menu: Reset to original puts it back, saying so with an Undo (${JSON.stringify(await message())})`);
await undo();
ok((await state()).presets[3].accent === '#e07050', 'menu: its Undo brings the change back');

// A theme of one's own: no reset arrows, no Reset to original.
await fresh();
await more('forest'); await choose('Duplicate');
const own = (await state()).chosen;
await more(own); await choose('Edit…');
o = await dialog();
ok(o.reset === 'none' && o.resets.every(r => r === 'none') && o.name === 'Forest copy', `edit: on one's own theme no reset arrows and no Reset to original (${JSON.stringify(o)})`);
await p.key('Escape'); await settled();

// Closed by Back with the name still being typed: cancelled, the name not kept.
await fresh();
await more('forest'); await choose('Edit…');
await focusIn('hk-field.hk-themes-name-field input');
await typeOver('Ember');
await p.key('ArrowLeft', 1); await settled();
ok(!(await dialog()).open && (await state()).presets[3].name === 'Forest' && !await message(),
    `edit: Alt+← with the name typed closes it as Cancel, the name not kept (${(await dialog()).open}, ${(await state()).presets[3].name}, ${JSON.stringify(await message())})`);
// Save pressed with focus left in the name field, as a screen reader's press (or Safari's) leaves it.
await more('forest'); await choose('Edit…');
await focusIn('hk-field.hk-themes-name-field input');
await typeOver('Dusk');
await p.js(`${d}.querySelector('[data-act="done"]').click()`); await settled();
ok(!(await dialog()).open && (await state()).presets[3].name === 'Dusk', `edit: Save pressed with focus in the name field keeps the name typed (${(await state()).presets[3].name})`);

// --- New theme ------------------------------------------------------------------------------------
await fresh();
const before = await state();
await p.click('#stage .hk-themes-new'); await settled();
s = await state();
const made = s.presets.at(-1);
o = await dialog();
ok(s.presets.length === 9 && made.name === 'New theme' && s.chosen === made.id && (await said()).length === 1,
    `new theme: one made after the others, chosen and said (${JSON.stringify(made)})`);
ok(await p.js(`document.querySelectorAll('#stage .hk-themes-card').length`) === 8 && await p.js(`!!document.querySelector('${cardOf(before.chosen)} > [aria-checked="true"]')`),
    'new theme: no card for it while the dialog is open, the theme on before still lit');
ok(o.open && o.title === 'New theme' && o.name === 'New theme' && o.selected && o.cancel && o.done === 'Create' && o.reset === 'none',
    `new theme: the dialog on it, its name selected; Cancel and Create (${JSON.stringify(o)})`);
await typeOver('Dusk');
await act('cancel');
s = await state();
ok(!(await dialog()).open && JSON.stringify(s) === JSON.stringify(before) && !await message() && await focused() === 'New theme',
    `new theme: Cancel takes it away, the state as before, nothing said, focus on New theme (${s.presets.length}, ${s.chosen}, ${await focused()})`);
await p.click('#stage .hk-themes-new'); await settled();
await p.key('Escape'); await settled();
ok(!(await dialog()).open && JSON.stringify(await state()) === JSON.stringify(before), 'new theme: Esc cancels it too');
await p.click('#stage .hk-themes-new'); await settled();
await typeOver('Dusk');
await act('done');
s = await state();
ok(!(await dialog()).open && s.presets.length === 9 && s.presets.at(-1).name === 'Dusk' && s.chosen === s.presets.at(-1).id && !await message(),
    `new theme: Create keeps it, the name typed taken, nothing said over it (${JSON.stringify(s.presets.at(-1))}, ${JSON.stringify(await message())})`);
ok(await p.js(`!!document.querySelector('${cardOf(s.chosen)} > [aria-checked="true"]')`) && await p.js(`${el}.lastElementChild === ${d} && ${el}.children[1].matches('.hk-themes-new')`),
    'new theme: its card drawn, on; the New theme card after the cards');
await p.click('#stage .hk-themes-new'); await settled();
ok((await state()).presets.at(-1).name === 'New theme', `new theme: a second, its name the first free (${(await state()).presets.at(-1).name})`);
await act('cancel');

// --- Moved (order.js, in a grid) ------------------------------------------------------------------
const shift = 8;
const ids = async () => (await state()).presets.map(t => t.id);
const voice = () => p.js(`document.querySelector('.hk-order-said')?.textContent ?? ''`);
const hush = () => p.js(`(() => { const v = document.querySelector('.hk-order-said'); if (v) v.textContent = ''; })()`);
const spoken = () => until(`!!document.querySelector('.hk-order-said')?.textContent`);
const nameIn = (list, i) => s.presets.find(t => t.id === list[i]).name;
/** The stage, the picker 560 wide: lines of 3, the last of 2. */
const narrow = async () => { await fresh(); await p.js(`${el}.style.width = '560px'`); await settled(); };
await narrow();
const order = await ids();
const across = await p.js(`getComputedStyle(${el}).gridTemplateColumns.split(' ').length`);
const handle = await js(`(() => { const h = document.querySelector('${cardOf(order[0])} > hk-handle'); return h && { grip: h.getAttribute('grip'), name: h.getAttribute('name'), last: h === h.parentElement.lastElementChild, width: h.getBoundingClientRect().width }; })()`);
ok(across > 2 && order.length > across + 1 && handle?.grip === 'row' && handle.name === 'Midnight Blue' && handle.last && handle.width === 0,
    `moved: each card holds its handle, last and not drawn, in lines of ${across} (${JSON.stringify(handle)})`);
await p.js(`document.querySelector('${cardOf(order[0])} > [role="radio"]').focus()`);
await p.key('ArrowRight', shift); await settled();
s = await state();
let heard = await said();
ok(s.presets[0].id === order[1] && s.presets[1].id === order[0] && s.chosen === order[0] && heard.length === 1 && JSON.stringify(heard[0]) === JSON.stringify(s),
    `moved: Shift+→ moves the card a place on, said once as the whole state, the theme on as it was (${JSON.stringify(await ids())}, ${JSON.stringify(heard)})`);
ok(await focused() === order[0] && await p.js(`document.activeElement.matches(':focus-visible')`), `moved: focus stays on the card moved (${await focused()})`);
await hush();
await p.key('ArrowDown', shift); await settled();
let now = await ids();
await spoken();
ok(now[1 + across] === order[0] && now.indexOf(order[1]) === 0 && (await said()).length === 2, `moved: Shift+↓ moves it a line down, under where it stood (${JSON.stringify(now)})`);
ok(await voice() === `Moved between ${nameIn(now, across)} and ${nameIn(now, across + 2)}`, `moved: said aloud between the two beside it (${await voice()})`);
await p.key('ArrowUp', shift); await settled();
await p.key('ArrowLeft', shift); await settled();
await hush();
await p.key('ArrowLeft', shift); await settled();
ok(JSON.stringify(await ids()) === JSON.stringify(order) && (await said()).length === 4, `moved: Shift+↑ a line up, Shift+← a place back; at the start Shift+← moves nothing (${(await said()).length})`);
await p.key('ArrowRight', shift); await settled();
await p.key('ArrowLeft', shift); await settled();
await spoken();
ok(await voice() === 'Moved to the start' && await focused() === order[0], `moved: at the start, said so (${await voice()})`);
// The last line shorter: Shift+↓ from the line above's last place, over none, goes to the last place.
if (order.length % across) {
    const over = (Math.ceil(order.length / across) - 1) * across - 1;
    await p.js(`document.querySelector('${cardOf(order[over])} > [role="radio"]').focus()`);
    await p.key('ArrowDown', shift); await settled();
    now = await ids();
    ok(now.at(-1) === order[over], `moved: Shift+↓ over no place below goes to the last (${JSON.stringify(now)})`);
}

// A drag: the card follows the pointer every way, the others shift a place each; the theme on stays.
await narrow();
const card = n => `#stage .hk-themes-card:nth-child(${n})`;
const box = n => js(`(() => { const c = document.querySelector('${card(n)}'), b = c.getBoundingClientRect(), s = getComputedStyle(c);
    return { left: b.left, top: b.top, translate: c.style.translate, lifted: c.classList.contains('hk-lifted'), bg: s.backgroundColor, shadow: s.boxShadow, radius: s.borderRadius }; })()`);
const a = await box(2), aim = await box(across + 2), grab = await p.centre(`${card(2)} > [role="radio"]`);
await p.mouse('mouseMoved', grab.x, grab.y, 'none');
await p.mouse('mousePressed', grab.x, grab.y, 'left', { buttons: 1 });
const step = async (x, y) => { await p.mouse('mouseMoved', x, y, 'left', { buttons: 1 }); await wait(40); };
await step(grab.x + 3, grab.y);
ok(!(await box(2)).lifted, 'moved: a card pressed and moved under 4 px is no drag yet');
await step(grab.x + 4, grab.y);
let look = await box(2);
ok(look.lifted && look.bg === 'rgba(0, 0, 0, 0)' && look.shadow !== 'none' && look.radius === '12px', `moved: past 4 across it lifts, its shadow round its corners, on its own ground (${JSON.stringify(look)})`);
await step(grab.x + 30, grab.y + 20);
look = await box(2);
ok(Math.abs(look.left - a.left - 30) < 1 && Math.abs(look.top - a.top - 20) < 1, `moved: it follows the pointer every way (${look.left - a.left}, ${look.top - a.top})`);
await step(grab.x + aim.left - a.left, grab.y + aim.top - a.top);
const landing = await box(across + 2), passed = await box(3), after = order.length > across + 2 ? (await box(across + 3)).translate : '';
ok(passed.translate !== '' && landing.translate !== '' && (await box(1)).translate === '' && after === '',
    `moved: the cards between make room, a place each; those before and after stay (${passed.translate}, ${landing.translate}, ${after})`);
await p.mouse('mouseReleased', grab.x + aim.left - a.left, grab.y + aim.top - a.top); await settled();
now = await ids();
s = await state();
ok(now[across + 1] === order[1] && now[across] === order[across + 1] && now[1] === order[2] && s.chosen === order[0] && (await said()).length === 1,
    `moved: let go, it lands in the place it was over; the click ending it chooses nothing (${JSON.stringify(now)}, ${s.chosen})`);
ok(await p.js(`!document.documentElement.classList.contains('hk-ordering') && !document.querySelector('#stage .hk-lifted')`), 'moved: on release nothing is left lifted');

await finish();
