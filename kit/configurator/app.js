// The configurator (kit.html): each part of the kit on a page of its own, built from the catalogue
// (web/options.js) — the part live on a stage at the width its grip gives it, and beside it in tabs
// every option the house allows, the parts it places, what a project fills in and what is fixed,
// and the markup. One bar, then three columns each scrolling on its own; the page never scrolls
// (reviews/kit-html-2026-11-27).
//
// The state is in the address, kit.html#<part>?<option>=<value>&w=<stage width>, so what is on
// screen can be sent and the checks can open it. Each built part has a recipe
// (configurator/recipes/<id>.js), drawn by configurator/stage.html from that state.

import { paletteOf, paint, themeStore, chosenPreset, choose, motionLevels, motionStore, setMotion } from '../web/theme.js';
import { fillIcons } from '../web/icons.js';
import '../web/controls.js';
import '../web/tooltip.js';
import { say, openDialog, closeDialog, topLayer } from '../web/layers.js';
import '../web/scrollbar.js';
import '../web/order.js';
import '../web/marker.js';
import '../web/topbar.js';
import { settle, fold, unfold } from '../web/folding.js';
import { groups, parts, partOf, valuesOf, orderOf, isBuilt, laterOf, needsOf, needsOfValue, pickedOf, loading, version } from '../web/options.js';

/** Each built part's recipe, drawn from the catalogue's options: { markup(picked, { print }), setup }.
 *  Every built part has one (11-26): no list kept beside the catalogue. */
const recipes = Object.fromEntries(await Promise.all(parts.filter(p => p.state === 'built').map(async ({ id }) => [id, (await import(`./recipes/${id}.js`)).default])));
const configurable = new Set(Object.keys(recipes));

const nav = document.getElementById('kc-nav');
const navCol = document.getElementById('kc-nav-col');
const page = document.getElementById('kc-page');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Using the kit: a page of its own at the top of the parts, how a project loads the kit. */
const usingPage = { id: 'using', name: 'Using the kit', state: 'page' };
/** The group of the options that are the sample's content, not a project's choice: set on the stage's line, never counted nor reset. */
const stageGroup = 'On the stage only';
const onStage = o => o.group === stageGroup;

// --- The state in the address -----------------------------------------------------------------

/**
 * { part, picked: each option's value (its default unless the address names another), w, h, asked }:
 * `w`, the stage's width in px; `h`, the height of the window the stage is as in (700: as tall as
 * this page gives it in a window 700 high), from the width menu's windows; `asked`, each option the
 * address names at a built value its needs rule out ({ o, v }), which the options' notice says (a
 * link that would otherwise show nothing and say nothing).
 */
function readAddress() {
    const [id, query = ''] = decodeURIComponent(location.hash.slice(1)).split('?');
    // A bare kit.html, or a part no longer in the catalogue, opens Using the kit (the owner, 11-28).
    const part = partOf(id) ?? usingPage;
    const q = new URLSearchParams(query);
    const picked = pickedOf(part, o => q.get(o));
    const w = Number(q.get('w')) || null, h = Number(q.get('h')) || null;
    const asked = (part.options ?? []).filter(o => q.has(o.id) && picked[o.id] !== q.get(o.id) && valuesOf(o).some(v => v.id === q.get(o.id) && isBuilt(o, v)))
        .map(o => ({ o, v: q.get(o.id) }));
    return { part, picked, w, h, asked };
}

/** The address of a state: only what differs from the defaults is named. */
function addressOf({ part, picked, w, h }) {
    const q = new URLSearchParams();
    for (const o of part.options ?? []) if (picked[o.id] !== o.default) q.set(o.id, picked[o.id]);
    if (w) q.set('w', w);
    if (h) q.set('h', h);
    const s = q.toString();
    return '#' + part.id + (s ? '?' + s : '');
}

// --- The top bar: the version, Find a part, what the app's user sets ---------------------------

const versionSign = document.getElementById('kc-version');
versionSign.textContent = version.open ? `${version.tagged} · ${version.open} in progress` : version.tagged;
versionSign.dataset.tip = `INTERFACE.md, Changes: ${version.tagged} is the latest tag${version.open ? `; ${version.open} is committed piece by piece and waits for its tag` : ''}`;

const store = themeStore('house-kit');
let themes = store.load();
// The animations, kept by the kit's store: the level, and the kinds switched off on the Motion stage.
const motionKept = motionStore('house-kit');
let { level: motion, off: motionOff } = motionKept.load();
setMotion(motion, motionOff);
const themeMenu = document.getElementById('kc-theme');
const motionPick = document.getElementById('kc-motion');

function showThemes() {
    themeMenu.innerHTML = themes.presets.map(p => `<button data-value="${esc(p.id)}">${esc(p.name)}</button>`).join('');
    themeMenu.setAttribute('value', themes.chosen);
    themeMenu.sync?.();
}
/** Paints the stage as the page, in its frame and in its own window: the chosen theme and the animations. */
function paintStage() {
    const p = chosenPreset(themes);
    for (const root of [stageFrame()?.contentDocument, shownWindow()?.document].map(d => d?.documentElement).filter(Boolean)) {
        paint(paletteOf(p.background, p.accent), root);
        setMotion(motion, motionOff, root);
    }
}
themeMenu.addEventListener('change', e => { themes = choose(themes, e.detail.value); store.save(themes); paintStage(); });
// A theme chosen on the stage (the Themes part) reaches the page through the browser's storage.
addEventListener('storage', e => {
    if (e.key !== 'house-kit.theme') return;
    themes = store.load();
    const p = chosenPreset(themes);
    paint(paletteOf(p.background, p.accent));
    showThemes();
});
motionPick.innerHTML = motionLevels.map(m => `<button data-value="${m.id}">${m.label}</button>`).join('');
motionPick.setAttribute('value', motion);
motionPick.sync?.();
motionPick.addEventListener('change', e => {
    motion = e.detail.value; motionKept.save({ level: motion, off: motionOff }); setMotion(motion, motionOff); paintStage();
    stageFrame()?.contentWindow.postMessage({ motion, off: motionOff }, location.origin);
});
// The animations chosen on the stage (the Motion part) reach the top bar as a message, and the page shown in its own window.
addEventListener('message', e => {
    if (e.origin !== location.origin) return;
    if (e.data?.stageShown && e.source === shownWindow()) paintStage();
    if (!e.data?.motion) return;
    motion = e.data.motion; if (Array.isArray(e.data.off)) motionOff = e.data.off;
    motionPick.value = motion; setMotion(motion, motionOff); paintStage();
});
fillIcons(document.querySelector('.kc-top'));
fillIcons(document.getElementById('kc-find-popup'));
// The message after a pick (layers.js say) stands under the bar.
document.documentElement.style.setProperty('--hk-message-top', '64px');

// Under 1200 the parts fold into a button at the bar's start, opening them over the page; a part
// opened, a press outside or Esc closes them.
const partsButton = document.getElementById('kc-parts-button');
const showParts = open => { navCol.classList.toggle('kc-open', open); partsButton.setAttribute('aria-expanded', String(open)); if (open) showLink(); };
partsButton.addEventListener('click', () => showParts(!navCol.classList.contains('kc-open')));
document.addEventListener('pointerdown', e => { if (navCol.classList.contains('kc-open') && !e.target.closest?.('#kc-nav-col, #kc-parts-button')) showParts(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && navCol.classList.contains('kc-open') && !topLayer()) { showParts(false); partsButton.focus(); } });

// --- Find a part: the kit's search popup over every part --------------------------------------

const findButton = document.getElementById('kc-find');
const findPopup = document.getElementById('kc-find-popup');
const findField = findPopup.querySelector('.hk-search > input');
const found = document.getElementById('kc-found');
const groupName = p => (p === usingPage ? '' : p.state !== 'built' ? 'Not built yet' : groups.find(g => g.id === p.group)?.name ?? '');
/** Every part the words find (all of them with none), Using the kit first; each a row of the popup's list, opening its page. */
function showFound() {
    const words = findField.value.trim().toLowerCase();
    const all = [usingPage, ...parts.filter(p => p.state === 'built'), ...parts.filter(p => p.state !== 'built')];
    const hits = all.filter(p => !words || p.name.toLowerCase().includes(words) || groupName(p).toLowerCase().includes(words));
    const row = p => `<div class="hk-row" role="option" aria-selected="false"><a class="hk-row-main" href="#${p.id}"><span class="hk-row-text"><span>${esc(p.name)}</span><span>${esc(groupName(p))}</span></span></a></div>`;
    found.innerHTML = hits.length
        ? `<div class="hk-scroll"><div class="hk-scroll-area"><div role="listbox" aria-label="Parts">${hits.map(row).join('')}</div></div><hk-scrollbar></hk-scrollbar></div>`
        : '<div class="hk-empty hk-in-layer">No part by that name</div>';
}
function openFind() {
    findField.value = '';
    showFound();
    openDialog(findPopup, findButton);
}
findButton.addEventListener('click', openFind);
findField.addEventListener('input', showFound);
// A part opened from the list closes the popup and goes there. The popup's history entry becomes the
// part's (its address, no layer: layers.js's hkLayer), so closing takes nothing back: left to the
// link, the layer's Back came after it and returned to the part before (a row clicked with the
// pointer went nowhere, 11-27). Back then returns to the part before. With a key held, the browser's.
found.addEventListener('click', e => {
    const link = e.target.closest?.('a.hk-row-main');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const moved = link.hash !== location.hash;
    history.replaceState({ ...history.state, hkLayer: 0 }, '', link.hash);
    closeDialog(findPopup, 'pick');
    if (moved) { state = readAddress(); renderPart(); }
});
// Ctrl K (⌘K) opens it, over no other layer (topbar.js keeps it in the field once open).
addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.shiftKey || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k' || topLayer()) return;
    e.preventDefault();
    openFind();
});

// --- The parts column: Using the kit, each group under its heading, Not built yet --------------

/**
 * The groups folded by hand, kept for the viewer in the browser's storage (a convenience: lost,
 * every group is open again). Every group opens at first but Not built yet (the owner, 11-27).
 */
const foldedKey = 'house-kit.folded';
let folded;
try { folded = new Set(JSON.parse(localStorage.getItem(foldedKey) ?? '["later"]')); } catch { folded = new Set(['later']); }
const keepFolded = () => { try { localStorage.setItem(foldedKey, JSON.stringify([...folded])); } catch { /* kept for this visit only */ } };

const groupOf = p => (p.state !== 'built' ? 'later' : p.group);
function drawNav() {
    const link = p => `<li><a href="#${p.id}">${esc(p.name)}</a></li>`;
    // A group starting another kind (the look, the parts, the patterns; Not built yet) stands under a rule.
    const group = (id, name, icon, list, later, kind) => `<section class="kc-group${later ? ' kc-later' : ''}${kind ? ' kc-kind' : ''}" data-group="${id}">
        <h2 class="kc-group-head"><button type="button" aria-expanded="true" aria-controls="kc-g-${id}"><svg class="hk-icon" data-icon="${icon}"></svg><span>${esc(name)}</span><svg class="hk-icon kc-chevron" data-icon="next"></svg></button></h2>
        <ul id="kc-g-${id}">${list.map(link).join('')}</ul></section>`;
    const later = parts.filter(p => p.state !== 'built');
    nav.innerHTML = `<ul class="kc-using">${link(usingPage)}</ul>`
        + groups.map((g, i) => group(g.id, g.name, g.icon, parts.filter(p => p.group === g.id && p.state === 'built'), false, i > 0 && g.tier !== groups[i - 1].tier)).join('')
        + (later.length ? group('later', `Not built yet · ${later.length}`, 'waiting', later, true) : '');
    fillIcons(nav);
}
/**
 * Each group open or folded by hand, the one holding the part shown too (the owner, 11-28); folded,
 * that one's heading is marked as holding it, and says which in its tooltip. One turned against its
 * fold under way (going to a part of a group folding) ends the fold, so it shows as it is drawn.
 */
function showGroups() {
    const shownGroup = state.part === usingPage ? null : groupOf(state.part);
    for (const s of nav.querySelectorAll('.kc-group')) {
        const id = s.dataset.group, b = s.querySelector('.kc-group-head > button'), open = !folded.has(id);
        if (String(open) !== b.getAttribute('aria-expanded')) settle(s);
        b.setAttribute('aria-expanded', String(open));
        if (!open && id === shownGroup) { b.dataset.holdsShown = ''; b.dataset.tip = `It holds the part shown, ${state.part.name}`; }
        else { delete b.dataset.holdsShown; delete b.dataset.tip; }
    }
}
/** Going to a part, by a link from outside too, opens its group, were it folded. */
function unfoldFor(part) {
    if (part === usingPage || !folded.delete(groupOf(part))) return;
    keepFolded();
}
nav.addEventListener('click', e => {
    const b = e.target.closest?.('.kc-group-head > button');
    if (b) {
        // Folded and opened as a list's sub-rows are (folding.js), in the same time.
        const s = b.closest('.kc-group'), id = s.dataset.group, open = folded.has(id);
        if (open) folded.delete(id); else folded.add(id);
        keepFolded();
        showGroups();
        (open ? unfold : fold)(s, s.querySelector(':scope > ul'));
        return;
    }
    if (e.target.closest?.('a')) showParts(false);
});

// --- A part's page ----------------------------------------------------------------------------

let state = readAddress();
let shownPart = null;
/** The tab shown beside the stage; a part opened anew opens on Options. */
let tab = 'options';
/** The Options tab's scroll, kept for each part, so a part opened again is where it was left. */
const optionsScroll = new Map();

const stageFrame = () => page.querySelector('.kc-stage iframe');

// The stage opened as a window of its own (Open in a window), for a part drawn by its recipe: as
// wide as the stage, then a real window to narrow and widen, what gives way at the window's edge
// seen as an app shows it. It follows the page: each pick, and each part with a recipe, is shown
// in it too; painted by the page as the frame is (the stage says when it is shown).
const stageWindowName = 'house-kit-stage';
let stageWindow = null;
const shownWindow = () => (stageWindow && !stageWindow.closed ? stageWindow : null);
function openStageWindow() {
    const frame = stageFrame();
    const size = `width=${frame.offsetWidth},height=${Math.max(frame.offsetHeight, roomForLayers)}`;
    stageWindow = open(stageUrl(state), stageWindowName, `popup,${size}`);
    stageWindow?.focus();
}
/** The window, where it is open, shown what the frame shows. */
function followStage() {
    if (shownWindow() && configurable.has(state.part.id)) stageWindow.location.replace(new URL(stageUrl(state), location.href));
}
/** A stage holding a layer is at least this tall, in px: the tallest layer on any stage opens whole in it. */
const roomForLayers = 560;
/** A stage is never taller than its column shows it, from its top to a gap above the column's foot
 *  (and never under 320): it is the app's window, what it holds scrolling inside it, so what floats
 *  at a window's foot (the selection bar) stands at the foot of the stage in sight. In a window
 *  `high` px high, the room is what this page gives the stage there: the column grows or shrinks
 *  with the window, the stage's top stays. */
function stageRoom(frame, high = document.documentElement.clientHeight) {
    const work = frame.closest('.kc-work');
    const top = frame.getBoundingClientRect().top - work.getBoundingClientRect().top + work.scrollTop;
    return Math.max(320, Math.floor(work.clientHeight + high - document.documentElement.clientHeight - top - 24));
}
/** Fits the shown stage to what it holds and the column's room; set as each stage loads. */
let fitStage = () => {};
addEventListener('resize', () => fitStage());

/** Where the stage's page is: stage.html, drawing the part's recipe. */
function stageUrl({ part, picked }) {
    return 'configurator/stage.html?' + new URLSearchParams({ part: part.id, ...picked });
}

// --- What an option needs, in words ------------------------------------------------------------

const optionOf = (part, id) => part.options.find(o => o.id === id);
const valueName = (o, id) => valuesOf(o).find(v => v.id === id)?.name ?? id;
const either = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`;
const sentence = s => s ? s[0].toUpperCase() + s.slice(1) : '';
/** A condition as the side names it: "Tick boxes off", "Layout: Rows on the page, Cards or Cover grid". */
function conditionText(part, c) {
    const o = optionOf(part, c.option);
    // An order: the items every allowed value switches on, "Icons into More on in What gives way".
    const all = o.order?.filter(i => c.allowed.every(v => v.split('-').includes(i.id)));
    if (all?.length) return `${either(all.map(i => i.name))} on in ${o.name}`;
    return o.onoff ? `${o.name} ${c.allowed[0]}` : `${o.name}: ${either(c.allowed.map(v => valueName(o, v)))}`;
}
/** needsOfValue's sets in words: each set's conditions joined by "and", the sets by "or". */
const setsText = (part, sets) => sets.map(s => s.map(c => conditionText(part, c)).join(' and ')).join(', or ');
/** A greyed control's tooltip: what it needs, then the house's reasons. */
const needsTip = (part, sets) => `Needs ${setsText(part, sets)}: ${[...new Set(sets.flat().map(c => c.why).filter(Boolean))].join('; ')}`;

/**
 * The value a condition's button sets: the other option's default where that will do, else the first
 * built value that will; none where the other option could not hold it with the rest picked.
 */
function fixOf(part, picked, c) {
    const o = optionOf(part, c.option);
    const to = c.allowed.includes(o.default) ? o.default : c.allowed.find(v => isBuilt(o, valuesOf(o).find(x => x.id === v)));
    return to && pickedOf(part, id => (id === o.id ? to : picked[id]))[o.id] === to ? to : null;
}

/**
 * Under a greyed option, every condition it needs, one line each, the house's reason in its tooltip;
 * on a configurable part a quiet Set beside it setting that condition.
 */
function needsHtml(part, o, picked, live) {
    if (!isBuilt(o)) return '';
    return needsOf(o, picked).map(c => {
        const other = optionOf(part, c.option), to = live ? fixOf(part, picked, c) : null;
        const sets = esc(other.onoff ? `Turn ${other.name} ${to}` : `Set ${other.name} to ${valueName(other, to)}`);
        const button = to ? `<button class="hk-button quiet" data-fix="${c.option}" data-to="${esc(to)}" aria-label="${sets}" data-tip="${sets}">Set</button>` : '';
        return `<p class="kc-needs"><span data-tip="${esc(sentence(c.why))}">Needs ${esc(conditionText(part, c))}</span>${button}</p>`;
    }).join('');
}

/** What an option does, said in its name's tooltip, with the markup that switches it on (the Markup tab shows it whole). */
function saysTip(o, picked) {
    const how = o.onoff ? o.how : valuesOf(o).find(v => v.id === picked[o.id])?.how;
    return o.says + (how ? ` In the markup: ${how}` : '');
}

/** One option of a part without a recipe: its name, its values (the picked one marked, the agreed ones dashed), what it needs. */
function optionHtml(part, o, picked) {
    const needs = needsOf(o, picked);
    const values = valuesOf(o).map(v => {
        const cls = !isBuilt(o, v) ? 'kc-agreed' : v.id === picked[o.id] ? 'kc-default' : '';
        const tip = !isBuilt(o, v) ? ` data-tip="${esc(laterOf(o, v).tip)}"` : '';
        return `<span class="kc-value ${cls}"${tip}>${esc(v.name)}</span>`;
    }).join('');
    return `<div class="kc-option${needs.length ? ' kc-off' : ''}" data-option="${o.id}"><span class="kc-option-name" data-tip="${esc(saysTip(o, picked))}">${esc(o.name)}</span>
        <div class="kc-values">${values}</div>${needsHtml(part, o, picked, false)}</div>`;
}

/** Whether an option of values is drawn as pills: two to four values, and (once measured, fitPills) they fit. */
const asMenu = new Set();
const pillsFor = (part, o) => !asMenu.has(part.id + ' ' + o.id) && valuesOf(o).length <= 4;

/**
 * One option of a configurable part as the kit's own control, compact: its name, what it does in the
 * name's tooltip; a switch the setting row's; pills under the name, their reset arrow after them;
 * else a menu at the line's end (a menu has no reset arrow, as in the kit). Greyed where it is
 * agreed but not built or needs what is not picked, a greyed value saying what it needs in its
 * tooltip.
 */
function controlHtml(part, o, picked) {
    const id = 'opt-' + o.id, name = esc(o.name), says = esc(saysTip(o, picked));
    const needs = needsOf(o, picked);
    const tip = needs.length ? esc(needsTip(part, [needs])) : !isBuilt(o) ? esc(laterOf(o).tip) : '';
    const greyed = tip ? ` aria-disabled="true" data-tip="${tip}"` : '';
    let control;
    if (o.order) {
        // The app's own order, as the kit's list moved by hand: a row for each item, its handle, its
        // name and a switch; those switched on first, in their order, those off faint after them,
        // their handles greyed, as they are in no order. Greyed whole where the option is.
        const off = tip ? ` disabled data-tip="${tip}"` : '';
        const rows = orderOf(o, picked[o.id]).map(i => `<div class="hk-row" data-key="${i.id}"><hk-handle value="${i.id}" name="${esc(i.name)}"${off || (i.on ? '' : ' disabled data-tip="Switched off: in no order"')}></hk-handle>
            <span>${esc(i.name)}</span><hk-switch label="${esc(i.name)}"${i.on ? ' checked' : ''}${off}></hk-switch></div>`).join('');
        control = `<span class="kc-option-name" id="${id}-name" data-tip="${says}">${name}</span><hk-reset for="${id}"></hk-reset>
            <div class="hk-list kc-order" id="${id}" data-value="${picked[o.id]}" data-default="${o.default}" role="group" aria-labelledby="${id}-name">${rows}</div>`;
    } else if (o.onoff) {
        control = `<div class="hk-setting-row"><span class="hk-setting-label" data-tip="${says}">${name}</span><hk-reset for="${id}"></hk-reset>
            <hk-switch id="${id}" label="${name}" default="${o.default}"${picked[o.id] === 'on' ? ' checked' : ''}${tip ? ` disabled data-tip="${tip}"` : ''}></hk-switch></div>`;
    } else {
        const items = valuesOf(o).map(v => {
            const sets = needsOfValue(v, picked);
            const later = !isBuilt(o, v) ? ` aria-disabled="true" data-tip="${esc(laterOf(o, v).tip)}"`
                : sets.length && !greyed ? ` aria-disabled="true" data-tip="${esc(needsTip(part, sets))}"` : greyed;
            return `<button data-value="${v.id}"${later}>${esc(v.name)}</button>`;
        }).join('');
        const label = `<span class="kc-option-name" id="${id}-name" data-tip="${says}">${name}</span>`;
        control = pillsFor(part, o)
            ? `${label}<div class="kc-control kc-stack"><hk-segmented id="${id}" value="${picked[o.id]}" default="${o.default}" aria-labelledby="${id}-name">${items}</hk-segmented><hk-reset for="${id}"></hk-reset></div>`
            : `${label}<div class="kc-control"><button class="hk-button small" data-menu="${id}" id="${id}-open" aria-labelledby="${id}-name ${id}-open"${greyed}><hk-fit data-menu-value></hk-fit><svg class="hk-icon" data-icon="opens-here"></svg></button>
                <hk-menu id="${id}" label="${name}" value="${picked[o.id]}">${items}</hk-menu></div>`;
    }
    return `<div class="kc-option${needs.length ? ' kc-off' : ''}" data-option="${o.id}">${control}${needsHtml(part, o, picked, true)}</div>`;
}

/**
 * Pills or a menu, measured, not counted: pills whose words do not fit their column become the
 * menu, and stay one for that part. Measured once the options are laid out.
 */
function fitPills(side) {
    if (!side?.clientWidth) return;
    let changed = false;
    for (const seg of side.querySelectorAll('.kc-option > .kc-stack > hk-segmented')) {
        const over = seg.scrollWidth > seg.clientWidth + 1 || [...seg.querySelectorAll('button')].some(b => b.scrollWidth > b.clientWidth + 1);
        if (!over) continue;
        asMenu.add(state.part.id + ' ' + seg.closest('[data-option]').dataset.option);
        changed = true;
    }
    if (!changed) return;
    const top = side.scrollTop;
    writeOptions(side);
    side.scrollTop = top;
}

/** The stage's own content (the options On the stage only): small controls on the stage's line, never counted nor reset. */
function onStageHtml(part, picked) {
    const own = configurable.has(part.id) ? (part.options ?? []).filter(onStage) : [];
    if (!own.length) return '';
    const one = o => {
        const id = 'opt-' + o.id, needs = needsOf(o, picked);
        const tip = needs.length ? ` disabled data-tip="${esc(needsTip(part, [needs]))}"` : '';
        if (o.onoff) return `<div data-option="${o.id}"${needs.length ? ' class="kc-off"' : ''}><span data-tip="${esc(o.says)}">${esc(o.name)}</span><hk-switch id="${id}" label="${esc(o.name)}"${picked[o.id] === 'on' ? ' checked' : ''}${tip}></hk-switch></div>`;
        return `<div data-option="${o.id}"><span id="${id}-name" data-tip="${esc(o.says)}">${esc(o.name)}</span><hk-segmented id="${id}" value="${picked[o.id]}" aria-labelledby="${id}-name">${valuesOf(o).map(v => `<button data-value="${v.id}">${esc(v.name)}</button>`).join('')}</hk-segmented></div>`;
    };
    return `<div class="kc-on-stage" id="kc-on-stage" data-tip="What the app puts on the screen, not a project's choice: never counted as changed, never reset">${own.map(one).join('')}</div>`;
}

/** The options a project picks: all but the stage's own content. */
const choices = part => (part.options ?? []).filter(o => !onStage(o));

/**
 * Over a configurable part's options, in sight as they scroll: how many are off their default,
 * Reset all, Copy link (the address is the state); and where the link asked for a value its needs
 * rule out, the notice saying so, with Set.
 */
function changedHtml(part, picked) {
    const n = choices(part).filter(o => picked[o.id] !== o.default).length;
    const none = n ? '' : ' aria-disabled="true" data-tip="Every option is at its default"';
    const asked = (state.asked ?? []).map(({ o, v }) => {
        const what = o.onoff ? o.name : `${o.name}: ${valueName(o, v)}`;
        const own = needsOf(o, picked), sets = own.length ? [own] : needsOfValue(valuesOf(o).find(x => x.id === v), picked);
        return `<div class="hk-notice warn" data-asked="${o.id}"><svg class="hk-icon" data-icon="info"></svg><span class="hk-notice-text">The link asked for ${esc(what)}: it needs ${esc(setsText(part, sets.slice(0, 1)))}.</span>
            <button class="hk-button small tint" data-asked-set="${o.id}" data-to="${esc(v)}">Set</button></div>`;
    }).join('');
    return `<div class="kc-options-head"><div class="kc-changed"><span id="kc-changed">${n ? `${n} changed` : 'Nothing changed'}</span>
        <button class="hk-button quiet" id="kc-reset-all"${none}>Reset all</button>
        <button class="hk-button quiet" id="kc-copy-link" data-tip="Copy the link to this part with these options">Copy link</button><span class="hk-note" id="kc-link-copied" role="status"></span></div>${asked}</div>`;
}

/** The options under their groups' headings, in the order the part reads; those not built yet last, folded under one. */
function optionsHtml(part, picked) {
    const one = o => (configurable.has(part.id) ? controlHtml : optionHtml)(part, o, picked);
    const options = configurable.has(part.id) ? choices(part) : part.options ?? [];
    const now = options.filter(o => isBuilt(o)), later = options.filter(o => !isBuilt(o));
    return [...new Set(now.map(o => o.group))].map(g => `<h3>${esc(g)}</h3>${now.filter(o => o.group === g).map(one).join('')}`).join('')
        + (later.length ? `<details class="kc-not-built"><summary>Not built yet · ${later.length}</summary>${later.map(one).join('')}</details>` : '');
}

/** The Options tab. */
function optionsPaneHtml(part, picked) {
    const byGroup = optionsHtml(part, picked);
    if (!byGroup) return `<p class="kc-empty">${part.state === 'built' ? 'None: every project uses it as it is.' : esc(laterOf(part).says)}</p>`;
    const legend = configurable.has(part.id) ? changedHtml(part, picked) : '<p class="kc-how">Solid: the house\'s default · dashed: not built yet</p>';
    return legend + byGroup;
}

/**
 * What the part places (options.js `places`; INTERFACE.md, The house kit 4): each line the part's
 * name, a link to its page with those options picked (the marks it sets in the link's tooltip),
 * then the picks in words and where it stands; what it holds last. On a part with a recipe an entry
 * needing other picks is left out; on one without, every entry is listed. A part placing nothing
 * has no such tab.
 */
function partsHtml(part, picked) {
    const picks = configurable.has(part.id);
    const shown = (part.places ?? []).filter(e => !picks || needsOf({ needs: e.needs }, picked).length === 0);
    if (!shown.length && !part.holds) return '';
    const picksText = e => Object.entries(e.picks ?? {}).map(([id, v]) => { const o = optionOf(partOf(e.part), id); return o.onoff ? o.name : `${o.name}: ${valueName(o, v)}`; });
    const line = e => {
        const to = partOf(e.part), q = new URLSearchParams(e.picks ?? {}).toString();
        const tip = e.marks?.length ? ` data-tip="${esc(`In the markup: ${e.marks.join('')}`)}"` : '';
        const what = picksText(e).join(', ');
        return `<li><a class="hk-link" href="#${to.id}${q ? '?' + q : ''}"${tip}>${esc(to.name)}</a>${what ? `: ${esc(what)}` : ''} — ${esc(e.where)}</li>`;
    };
    return `<section id="kc-parts"><p class="kc-lead">The kit's parts it places; each opens its page.</p><ul>${shown.map(line).join('')}${part.holds ? `<li>${esc(part.holds.says)}</li>` : ''}</ul></section>`;
}

/** The About tab: what a project fills in, what is fixed, using it, and its place in INTERFACE.md. */
function aboutHtml(part) {
    const later = part.state === 'built' ? '' : `Written when ${esc(laterOf(part).when)}.`;
    return `<h2>What a project fills in</h2><p>${esc(part.content ?? '') || later || 'Nothing of its own beyond its words.'}</p>
        <h2>Fixed</h2>${part.fixed?.length ? `<ul>${part.fixed.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : `<p>${later || 'Nothing beyond the house\'s rules for every part.'}</p>`}
        ${part.use?.length ? `<h2>Using it</h2><ul>${part.use.map(u => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}
        <h2>In INTERFACE.md</h2><p><span data-tip="interface/INTERFACE.md, outside the kit this page serves">${esc(part.line)}</span></p>`;
}

/** The Markup tab: the markup of exactly what the stage shows, with Copy. */
const markupPaneHtml = () => `<div class="kc-markup-head"><span>As the options draw it</span><span class="hk-note" id="kc-copied" role="status"></span><button class="hk-button small" id="kc-copy">Copy</button></div>
    <pre><code id="kc-code"></code></pre>`;

/** The tabs a part has: Options and About always, Its parts where it places something, Markup where a recipe draws it. */
function tabsOf(part, picked) {
    return [['options', 'Options'], ...(partsHtml(part, picked) ? [['parts', 'Its parts']] : []), ['about', 'About'], ...(configurable.has(part.id) ? [['markup', 'Markup']] : [])];
}
const tabsHtml = (part, picked, shown) => `<hk-segmented id="kc-tab" value="${shown}" aria-label="Beside the stage">${tabsOf(part, picked).map(([id, name]) => `<button data-value="${id}">${name}</button>`).join('')}</hk-segmented>`;
const pane = (id, html, shown, own = '') => `<div class="kc-col kc-pane" data-pane="${id}"${id === shown ? '' : ' hidden'}><div class="kc-side hk-scroll-area"${own}>${html}</div><hk-scrollbar></hk-scrollbar></div>`;

/** The right column: the tabs, then each tab's own scroll. */
function sideBoxHtml(part, picked, shown) {
    const placed = partsHtml(part, picked);
    return `<div class="kc-side-box"><div class="kc-tabs" id="kc-tabs">${tabsHtml(part, picked, shown)}</div>
        ${pane('options', optionsPaneHtml(part, picked), shown, ' id="kc-side"')}
        ${placed ? pane('parts', placed, shown) : ''}
        ${pane('about', aboutHtml(part), shown)}
        ${configurable.has(part.id) ? pane('markup', markupPaneHtml(), shown) : ''}</div>`;
}

/**
 * The page says when a part's page is whole, as the stage's own page does: data-ready on its root,
 * taken away while a part or its stage is being drawn. A check waits for it and no longer.
 */
const whole = is => { if (is) document.documentElement.dataset.ready = 'true'; else delete document.documentElement.dataset.ready; };

/**
 * A part's page drawn unseen (.kc-coming, kit.html), laid out where it will stand, while the page
 * before stays in sight, set aside (inert); once the new one is whole (its stage drawn), it takes
 * the place of the page before in one frame: a part's tab never shows an empty stage, nor one
 * growing to its height (the owner, 11-25). Pressed again meanwhile, the page coming is dropped.
 * Drawn first, it is the first .kc-stage, #kc-side… of the document, which the code below reads.
 * Where the stage in sight can draw a part, the new part is drawn in that stage's page as it stands
 * (keptFrame, ~70 ms a page loaded anew, 11-25): the page around it drawn unseen, apart, and put
 * round the stage in the same frame as it is drawn. A stage gone to another page (back's link to
 * places.html) is loaded anew.
 */
let coming = null;
/** Counts each part or pick asked for: a stage drawn in place for one asked before it is left as it is. */
let drawing = 0;

/** The stage in sight, where its page can draw `part` in place: stage.html's drawPart. */
function keptFrame(part) {
    if (part.state !== 'built') return null;
    const frame = page.querySelector(':scope > .kc-shown .kc-stage iframe');
    return frame?.contentWindow?.drawPart ? frame : null;
}
/** Asks `frame`'s page to draw the part at `url` in place: a promise of true once drawn, false where a later one came. */
function drawIn(frame, url) {
    return frame.contentWindow.drawPart(url.slice(url.indexOf('?')));
}
/** Puts the page `next` round the stage kept in `shown`: all but the stage's row, which stays where it is (moved, its frame would load anew). */
function around(shown, next) {
    const keep = shown.querySelector('.kc-stage-row'), drop = next.querySelector('.kc-stage-row');
    const kids = [...drop.parentElement.children], at = kids.indexOf(drop);
    for (const c of [...keep.parentElement.children]) if (c !== keep) c.remove();
    keep.before(...kids.slice(0, at));
    keep.after(...kids.slice(at + 1));
    keep.closest('.kc-work').scrollTop = 0;
    shown.querySelector('.kc-side-box').replaceWith(next.querySelector('.kc-side-box'));
}
/** The stage's own buttons: Open in a window, its width, Copy; the options measured. */
function wireStage() {
    const asWindow = document.getElementById('kc-window');
    if (asWindow) asWindow.onclick = openStageWindow;
    wireWidth();
    const copy = document.getElementById('kc-copy');
    if (copy) copy.onclick = async () => {
        try { await navigator.clipboard.writeText(document.getElementById('kc-code').textContent); document.getElementById('kc-copied').textContent = 'Copied'; }
        catch { document.getElementById('kc-copied').textContent = 'The browser kept the clipboard closed: select the markup and copy it'; }
    };
}
/** The options written into the Options tab, wired, their icons filled. */
function writeOptions(side) {
    side.innerHTML = optionsPaneHtml(state.part, state.picked);
    fillIcons(side);
    wireOrders(side);
    underHead();
}
let watchingStage = null;
/**
 * Once the stage is drawn: the stage as tall as what it holds, up to the column's room (stageRoom),
 * and where it holds a menu, a panel or a dialog, tall enough for that to open in (a layer stays
 * inside the stage's frame); the markup it shows written beside. As in a window of a set height
 * (`state.h`, the width menu's windows), the room is that window's, never grown for a layer, and a
 * stage holding one is that whole room: what scrolls or flips in such a window does so here.
 */
function fitTo(frame) {
    const doc = frame.contentDocument;
    const content = doc.querySelector('.kp') ?? doc.body;
    const layered = [...doc.querySelectorAll('hk-menu, hk-popover, dialog')].some(l => !l.closest('[hidden]'));
    fitStage = () => {
        if (!frame.isConnected) return;
        const tall = Math.ceil(content.getBoundingClientRect().height);
        frame.style.minHeight = layered && !state.h ? roomForLayers + 'px' : '';
        const room = stageRoom(frame, state.h ?? undefined);
        frame.style.height = (state.h && layered ? room : Math.min(tall, room)) + 'px';
    };
    watchingStage?.disconnect();
    watchingStage = new ResizeObserver(fitStage);
    watchingStage.observe(content);
    fitStage(); showMarkup();
}

/** The Options tab's scroll kept for the part shown, before another is drawn. */
function keepScroll() {
    const side = document.getElementById('kc-side');
    if (side && shownPart) optionsScroll.set(shownPart.id, side.scrollTop);
}
/** The Options tab where it was left for this part, once the page is in sight. */
const restoreScroll = () => { const side = document.getElementById('kc-side'); if (side) side.scrollTop = optionsScroll.get(state.part.id) ?? 0; };

function renderPart() {
    const { part, picked } = state;
    keepScroll();
    if (shownPart !== part) { tab = 'options'; unfoldFor(part); }
    shownPart = part;
    whole(false);
    const asked = ++drawing;
    coming?.remove();
    coming = null;
    const kept = keptFrame(part);
    if (kept) {
        const shownPage = kept.closest('.kc-shown'), next = document.createElement('div');
        next.innerHTML = pageHtml(part, picked);
        fillIcons(next);
        shownPage.inert = true;
        markNav(part);
        drawIn(kept, stageUrl(state)).then(drawn => {
            if (!drawn || asked !== drawing) return;
            around(shownPage, next);
            shownPage.inert = false;
            kept.title = part.name;
            wireOrders(shownPage);
            underHead();
            wireStage();
            fitPills(document.getElementById('kc-side'));
            restoreScroll();
            fitTo(kept);
            whole(true);
        });
        followStage();
        return;
    }
    const next = coming = document.createElement('div');
    next.className = 'kc-coming';
    for (const before of page.children) before.inert = true;
    page.prepend(next);
    const shown = () => {
        if (!next.isConnected) return;
        if (coming === next) {
            for (const before of [...page.children]) if (before !== next) before.remove();
            next.className = 'kc-shown';
            coming = null;
        }
        restoreScroll();
        whole(true);
    };
    next.innerHTML = pageHtml(part, picked);
    fillIcons(next);
    wireOrders(next);
    underHead();
    markNav(part);
    fitPills(next.querySelector('#kc-side'));
    if (part.state !== 'built') { shown(); return; }

    const frame = stageFrame();
    frame.addEventListener('load', () => {
        paintStage();
        const doc = frame.contentDocument;
        // The frame's first load, of nothing, before its address is set, says nothing.
        if (doc.URL === 'about:blank') return;
        // Fitted before it is shown, so it is seen at its height from its first frame; then the page whole.
        const fit = () => { fitTo(frame); shown(); };
        // Drawn once the stage says so, after this load where its recipe came late (places.html,
        // opened by back's link, says so too, once its screen has arranged itself).
        const stage = doc.documentElement;
        if (stage.dataset.ready === 'true') fit();
        else new MutationObserver((_, o) => { o.disconnect(); fit(); }).observe(stage, { attributeFilter: ['data-ready'] });
    });
    frame.src = stageUrl(state);
    followStage();
    wireStage();
}

/** A part's page: its heading, the stage's line and the stage (or what it waits for); the tabs beside. */
function pageHtml(part, picked) {
    if (part === usingPage) {
        return `<div class="kc-layout kc-alone"><div class="kc-col kc-work-col"><div class="kc-work hk-scroll-area"><h1 class="hk-title">${esc(part.name)}</h1>
            <p class="kc-lead">How a project loads the kit, in this order; a project copies web/ by kit/copy-kit.sh and never edits it.</p>
            <ol class="kc-loading">${loading.map(l => `<li>${esc(l)}</li>`).join('')}</ol></div><hk-scrollbar></hk-scrollbar></div></div>`;
    }
    const stage = part.state === 'built'
        ? `<div class="kc-stage-line">
               <button class="hk-button small" data-menu="kc-width-menu" id="kc-width" data-tip="The stage's size: as this page gives it in a window that size, or its width dragged by its grip"><span id="kc-width-label"></span><svg class="hk-icon" data-icon="opens-here"></svg></button>
               <hk-menu id="kc-width-menu" label="The stage's size" value="full"><button data-value="full"></button>${reviewWindows.map(x => `<button data-value="${x.w}"></button>`).join('')}<button data-value="custom" aria-disabled="true" data-tip="Dragged by the stage's grip">Custom</button></hk-menu>
               <button class="hk-icon-button small" id="kc-window" aria-label="Open in a window" data-tip="The stage in a window of its own, as wide as here: narrow it as an app's window. It follows what is picked here."><svg class="hk-icon" data-icon="leaves-app"></svg></button>
               ${onStageHtml(part, picked)}</div>
           <div class="kc-stage-row"><div class="kc-stage"><iframe title="${esc(part.name)}"></iframe></div>
           <div class="kc-handle" role="separator" aria-orientation="vertical" aria-label="The stage's width" tabindex="0" data-tip="Drag to set the stage's width; ← → move it by 10, with Shift by 100"><svg class="hk-icon" data-icon="move-handle"></svg></div></div>`
        : `<div class="kc-unbuilt">${esc(laterOf(part).says)}${part.options ? ' Its options beside are agreed.' : ''}</div>`;
    return `<div class="kc-layout"><div class="kc-col kc-work-col"><div class="kc-work hk-scroll-area"><h1 class="hk-title">${esc(part.name)}</h1>${stage}</div><hk-scrollbar></hk-scrollbar></div>
        ${sideBoxHtml(part, picked, tab)}</div>`;
}

/** The part's link in the parts column marked as the page shown, its group open, and brought into sight. */
function markNav(part) {
    for (const a of nav.querySelectorAll('a')) if (a.hash === '#' + part.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    showGroups();
    showLink();
}

/**
 * The part's own link in sight in the parts column, scrolling the column alone. A link already
 * whole in sight stays where it is, so a click there moves nothing under the pointer; else its
 * group's heading comes to the top with it, or, in a group too long for that, the link to the middle.
 */
function showLink() {
    const a = nav.querySelector('a[aria-current]');
    if (!a || !nav.clientHeight) return;
    const n = nav.getBoundingClientRect(), bottom = Math.min(n.bottom, innerHeight);
    const list = a.closest('ul'), link = a.getBoundingClientRect(), heading = (list.previousElementSibling ?? list).getBoundingClientRect();
    if (link.top >= n.top && link.bottom <= bottom) return;
    const gap = 8;
    nav.scrollTop += link.bottom - heading.top + 2 * gap <= bottom - n.top
        ? heading.top - n.top - gap
        : (link.top + link.bottom) / 2 - (n.top + bottom) / 2;
}

/** The markup as text, each piece with a hyphen kept whole, so a line breaks between attributes, never inside a class. */
const markupHtml = s => esc(s).replace(/\S*-\S*/g, w => `<span class="kc-whole">${w}</span>`);

/** The markup of exactly what the stage shows: the recipe's. */
function showMarkup() {
    const code = document.getElementById('kc-code');
    if (!code) return;
    code.innerHTML = markupHtml('<!-- Each svg[data-icon] is iconSvg(<its name>) from web/icons.js; the rows are the app\'s, written from its data. -->\n'
        + recipes[shownPart.id].markup(state.picked, { print: true }));
}

// --- The stage's width ------------------------------------------------------------------------

const narrowest = 320;
/**
 * The windows the reviews look at: one pick sets the stage as wide and as tall as this page gives it
 * in such a window. Their heights, where a part scrolls or flips (the list, the screen patterns,
 * dialogs, a menu opening up): 700 a laptop's short window, 900 the reviews' own.
 */
const reviewWindows = [{ w: 1100, h: 700 }, { w: 1400, h: 900 }];
/** The columns beside the stage in a window `x` wide (kit.html): the parts (folded under 1200) and the side. */
const besideAt = x => (x >= 1200 ? 248 + 360 : 340);
let watchingWidth = null;
function wireWidth() {
    const row = page.querySelector('.kc-stage-row'), stage = page.querySelector('.kc-stage'), handle = page.querySelector('.kc-handle');
    if (!row) return;
    const frame = stage.querySelector('iframe');
    const button = document.getElementById('kc-width'), label = document.getElementById('kc-width-label'), menu = document.getElementById('kc-width-menu');
    // The part's window is the frame inside the stage's edge: its width is what the stage is set to, the edge beside it.
    const edge = () => stage.offsetWidth - stage.clientWidth;
    const room = () => row.clientWidth - handle.offsetWidth - edge();
    // The stage's room in another window: the page's own room, what the window adds, less what the
    // columns beside the stage take there more than here.
    const windowWidth = () => document.documentElement.clientWidth;
    const roomAt = w => room() + (w - windowWidth()) - (besideAt(w) - besideAt(windowWidth()));
    const item = v => menu.querySelector(`[data-value="${v}"]`);
    const apply = () => {
        const w = state.w ? Math.min(Math.max(state.w, narrowest), room()) : room();
        stage.style.width = w + edge() + 'px';
        handle.setAttribute('aria-valuenow', String(w));
        handle.setAttribute('aria-valuemin', String(narrowest));
        handle.setAttribute('aria-valuemax', String(room()));
        // A window picked is its width and its height; the grip then sets the width alone, the height kept.
        const as = reviewWindows.find(x => roomAt(x.w) === w && x.h === state.h);
        const now = !state.h && (!state.w || w >= room()) ? 'full' : as ? String(as.w) : 'custom';
        label.textContent = now === 'full' ? `Full width · ${w} px` : as ? `As in a ${as.w} × ${as.h} window · ${w} px` : `Custom · ${w} px${state.h ? ` · ${state.h} high` : ''}`;
        button.setAttribute('aria-label', `The stage's size: ${label.textContent}`);
        item('full').textContent = `Full width · ${room()} px`;
        for (const x of reviewWindows) {
            const at = roomAt(x.w), b = item(x.w);
            b.textContent = `As in a ${x.w} × ${x.h} window · ${at} × ${stageRoom(frame, x.h)} px`;
            if (at > room()) { b.setAttribute('aria-disabled', 'true'); b.dataset.tip = `Wider than the stage's room here (${room()} px): the window is narrower than ${x.w}`; }
            else { b.removeAttribute('aria-disabled'); b.dataset.tip = `The stage as this page gives it in a ${x.w} × ${x.h} window: what scrolls or flips there does here`; }
        }
        item('custom').textContent = now === 'custom' ? label.textContent : 'Custom: drag the grip';
        menu.setAttribute('value', now);
        fitStage();
    };
    const set = (w, keep, h = state.h) => {
        state.w = w >= room() ? null : Math.max(narrowest, Math.round(w));
        state.h = h;
        apply();
        if (keep) history.replaceState(null, '', addressOf(state));
    };
    menu.addEventListener('change', e => {
        const v = e.detail.value, x = reviewWindows.find(x => String(x.w) === v);
        if (v === 'full') set(Infinity, true, null);
        else if (x) set(roomAt(x.w), true, x.h);
    });
    handle.onpointerdown = e => {
        handle.setPointerCapture(e.pointerId);
        document.body.classList.add('kc-dragging');
        const left = stage.getBoundingClientRect().left;
        handle.onpointermove = m => set(m.clientX - left - handle.offsetWidth / 2, false);
        handle.onpointerup = handle.onpointercancel = () => {
            handle.onpointermove = handle.onpointerup = handle.onpointercancel = null;
            document.body.classList.remove('kc-dragging');
            history.replaceState(null, '', addressOf(state));
        };
    };
    handle.onkeydown = e => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!step) return;
        e.preventDefault();
        set((state.w ?? room()) + step * (e.shiftKey ? 100 : 10), true);
    };
    watchingWidth?.disconnect();
    watchingWidth = new ResizeObserver(apply);
    watchingWidth.observe(row);
}

// --- Going between states ---------------------------------------------------------------------

/** What is brought into sight in the Options tab (a control focused, a check's click) comes out from under the line that stays over the options. */
function underHead() {
    const side = document.getElementById('kc-side'), head = side?.querySelector('.kc-options-head');
    if (side) side.style.scrollPaddingTop = head ? head.offsetHeight + 'px' : '';
}

/** The selector of an option's own control, in the Options tab or on the stage's line. */
const controlOf = id => `[data-option="${id}"] :is(hk-segmented button[aria-checked="true"], hk-switch button, [data-menu], .kc-order > .hk-row:first-child hk-handle button)`;

/**
 * What a pick of `changed` put back to its default beside it, each in words with what it needs:
 * "Rows that open turned off: it needs Tick boxes off".
 */
function putBack(part, before, after, changed) {
    return part.options.filter(o => !changed.includes(o.id) && before[o.id] !== o.default && after[o.id] === o.default).map(o => {
        const own = needsOf(o, after);
        const needs = setsText(part, own.length ? [own] : needsOfValue(valuesOf(o).find(v => v.id === before[o.id]), after));
        return (o.onoff ? `${o.name} turned ${o.default}` : `${o.name} set back to ${valueName(o, o.default)}`) + `: it needs ${needs}`;
    });
}

/**
 * New options picked: the address and the stage follow, the options are written again, `focus` the
 * control focused after. Where `changed` (the options the owner set) put others back to their
 * default, the message says which and why, with Undo restoring the whole state before; `said`, a
 * message of the caller's own (Reset all's), with that Undo too.
 */
function repick(picked, focus, changed, said) {
    const before = state.picked;
    const back = changed ? putBack(state.part, before, picked, changed) : [];
    state.picked = picked;
    state.asked = [];
    history.replaceState(null, '', addressOf(state));
    const words = said ?? (back.length ? back.join('; ') : '');
    if (words) say(words, { undo: () => repick(before, focus) });
    const side = document.getElementById('kc-side');
    // The control focused after stays where it was on the screen, whatever lines came or went above it.
    const was = document.querySelector(focus)?.getBoundingClientRect().top;
    writeOptions(side);
    fitPills(side);
    const onStageLine = document.getElementById('kc-on-stage');
    if (onStageLine) { const fresh = document.createElement('div'); fresh.innerHTML = onStageHtml(state.part, picked); onStageLine.replaceWith(fresh.firstElementChild); }
    // Its parts follow the picks: an entry needing other picks comes and goes, and the tab with it.
    const box = side.closest('.kc-side-box'), placed = partsHtml(state.part, picked), partsPane = box.querySelector('[data-pane="parts"]');
    if (!placed && tab === 'parts') tab = 'options';
    if (Boolean(placed) !== Boolean(partsPane)) {
        partsPane?.remove();
        if (placed) box.querySelector('[data-pane="options"]').insertAdjacentHTML('afterend', pane('parts', placed, tab));
        document.getElementById('kc-tabs').innerHTML = tabsHtml(state.part, picked, tab);
    } else if (placed) partsPane.querySelector('.kc-side').innerHTML = placed;
    showTab(tab);
    const now = document.querySelector(focus);
    if (now && was !== undefined && side.contains(now)) side.scrollTop += now.getBoundingClientRect().top - was;
    now?.focus({ preventScroll: true });
    whole(false);
    // Drawn in the stage's page as it stands (a page loaded anew: ~70 ms, 11-25); loaded anew only
    // where its page cannot yet, its load then fitting it as a part's first.
    const asked = ++drawing, frame = stageFrame();
    if (frame.contentWindow?.drawPart) drawIn(frame, stageUrl(state)).then(drawn => { if (drawn && asked === drawing) { fitTo(frame); whole(true); } });
    else frame.src = stageUrl(state);
    followStage();
}

/** The tab `id` shown beside the stage, the others hidden. */
function showTab(id) {
    tab = id;
    for (const p of page.querySelectorAll(':scope > .kc-shown .kc-pane')) p.hidden = p.dataset.pane !== id;
    const tabs = document.getElementById('kc-tab');
    if (tabs && tabs.value !== id) tabs.value = id;
    if (id === 'options') fitPills(document.getElementById('kc-side'));
}

// An option picked: focus kept on the option's control. In an order, a row moved (the handle says
// the keys in their new order) or switched: those switched on, in the rows' order, are its value;
// focus stays on the handle or the switch that changed, in its row wherever the row now stands.
// A tab picked shows it.
page.addEventListener('change', e => {
    if (e.target.id === 'kc-tab') { showTab(e.detail.value); return; }
    const row = e.target.closest?.('#kc-side [data-option], #kc-on-stage [data-option]');
    if (!row || !configurable.has(state.part.id)) return;
    const o = state.part.options.find(x => x.id === row.dataset.option);
    let v = o.onoff ? e.target.value : e.detail?.value, focus = controlOf(o.id);
    if (o.order && !e.target.matches('.kc-order')) {
        const rows = [...row.querySelectorAll('.kc-order > .hk-row')];
        const on = new Set(rows.filter(r => r.querySelector('hk-switch').value === 'on').map(r => r.dataset.key));
        const keys = e.target.localName === 'hk-handle' ? e.detail.value : rows.map(r => r.dataset.key);
        v = keys.filter(k => on.has(k)).join('-') || 'none';
        const key = e.target.closest('.hk-row').dataset.key;
        focus = `[data-option="${o.id}"] [data-key="${key}"] ${e.target.localName === 'hk-handle' ? 'hk-handle button' : 'hk-switch button'}`;
    }
    const before = state.picked;
    repick(pickedOf(state.part, id => (id === o.id ? v : before[id])), focus, [o.id]);
});

/**
 * An order's list answers its reset arrow as a control does: at its default or not, put back to it
 * (saying change with the default as its value), the default named in the arrow's label.
 */
function wireOrders(side) {
    for (const list of side.querySelectorAll('.kc-order')) {
        const o = state.part.options.find(x => x.id === list.closest('[data-option]').dataset.option);
        list.atDefault = () => list.dataset.value === list.dataset.default;
        list.defaultLabel = () => valueName(o, o.default);
        list.resetToDefault = () => list.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: o.default } }));
    }
}

// A condition's Set sets what a greyed option needs; the focus goes back to that option, where the
// owner was. The notice's Set sets what the link asked for and what it needs.
page.addEventListener('click', e => {
    const fix = e.target.closest?.('#kc-side [data-fix]');
    if (fix) {
        const wanted = fix.closest('[data-option]').dataset.option, before = state.picked;
        repick(pickedOf(state.part, id => (id === fix.dataset.fix ? fix.dataset.to : before[id])), controlOf(wanted), [fix.dataset.fix]);
        return;
    }
    const askedSet = e.target.closest?.('#kc-side [data-asked-set]');
    if (askedSet) {
        const part = state.part, o = optionOf(part, askedSet.dataset.askedSet), v = askedSet.dataset.to, before = state.picked;
        const own = needsOf(o, before), sets = own.length ? [own] : needsOfValue(valuesOf(o).find(x => x.id === v), before);
        const fixes = Object.fromEntries((sets[0] ?? []).map(c => [c.option, fixOf(part, before, c)]).filter(([, to]) => to));
        repick(pickedOf(part, id => (id === o.id ? v : fixes[id] ?? before[id])), controlOf(o.id), [o.id, ...Object.keys(fixes)]);
    }
});

// Reset all puts every option a project picks at its default, the stage's width and content kept,
// said with Undo; Copy link copies the address.
page.addEventListener('click', async e => {
    const b = e.target.closest?.('#kc-reset-all, #kc-copy-link');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    if (b.id === 'kc-reset-all') {
        const before = state.picked;
        repick(pickedOf(state.part, id => (onStage(optionOf(state.part, id)) ? before[id] : null)), '#kc-reset-all', null, 'Every option back to its default');
        return;
    }
    const said = document.getElementById('kc-link-copied');
    try { await navigator.clipboard.writeText(location.href); said.textContent = 'Copied'; }
    catch { said.textContent = 'The browser kept the clipboard closed: copy the address bar'; }
});

addEventListener('hashchange', () => {
    state = readAddress();
    renderPart();
});

drawNav();
showThemes();
renderPart();
