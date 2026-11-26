// The configurator (kit.html): each part of the kit on a page of its own, built from the catalogue
// (web/options.js) — the part live on a stage at the width its handle gives it, every option the
// house allows beside it, what a project fills in freely, what is fixed, and the markup shown.
//
// The state is in the address, kit.html#<part>?<option>=<value>&w=<stage width>, so what is on
// screen can be sent and the checks can open it. A part with a recipe (configurator/recipes/<id>.js)
// is drawn by configurator/stage.html from that state; a part without one yet frames its section
// of the checks' page (web/test/fixture.html?only=…) as it is, marked not yet configurable.

import { paletteOf, paint, themeStore, chosenPreset, choose, motionLevels, motionStore, setMotion } from '../web/theme.js';
import { fillIcons } from '../web/icons.js';
import '../web/controls.js';
import '../web/tooltip.js';
import '../web/layers.js';
import '../web/scrollbar.js';
import '../web/order.js';
import '../web/marker.js';
import { tiers, groups, parts, partOf, valuesOf, orderOf, isBuilt, laterOf, needsOf, needsOfValue, pickedOf, loading } from '../web/options.js';

/** The parts with a recipe, drawn from the catalogue's options: { markup(picked, { print }), setup }. */
const recipes = Object.fromEntries(await Promise.all(['list', 'badge', 'pills', 'search', 'button', 'field', 'answers', 'chips', 'notice', 'setting', 'slider', 'dialog', 'topbar', 'rail', 'shell', 'tick-boxes', 'switch', 'cycle', 'link', 'progress', 'stepper', 'colour', 'place-picker', 'icon-button', 'setting-group', 'settings', 'panel', 'message', 'key-editor', 'menu', 'themes', 'colours', 'type', 'space', 'motion', 'icons', 'scrollbar', 'empty', 'page-waiting', 'backdrop', 'facts', 'stats', 'tags', 'more', 'theme-picker'].map(async id => [id, (await import(`./recipes/${id}.js`)).default])));
const configurable = new Set(Object.keys(recipes));
/** A part with a recipe and options to pick on its side; one with a recipe and none is only drawn by it. */
const withOptions = p => configurable.has(p.id) && p.options?.length > 0;

const nav = document.getElementById('kc-nav');
const page = document.getElementById('kc-page');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// --- The state in the address -----------------------------------------------------------------

/** { part, picked: each option's value (its default unless the address names another), w }. */
function readAddress() {
    const [id, query = ''] = decodeURIComponent(location.hash.slice(1)).split('?');
    const part = partOf(id) ?? parts[0];
    const q = new URLSearchParams(query);
    const picked = pickedOf(part, o => q.get(o));
    const w = Number(q.get('w')) || null;
    return { part, picked, w };
}

/** The address of a state: only what differs from the defaults is named. */
function addressOf({ part, picked, w }) {
    const q = new URLSearchParams();
    for (const o of part.options ?? []) if (picked[o.id] !== o.default) q.set(o.id, picked[o.id]);
    if (w) q.set('w', w);
    const s = q.toString();
    return '#' + part.id + (s ? '?' + s : '');
}

// --- The top bar: what the app's user sets ----------------------------------------------------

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
motionPick.sync();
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

// The side navigation sits under the top bar, whatever its height: known before the first part is
// drawn, else the navigation reaches below the window and bringing its link into sight scrolls the page.
const top = document.querySelector('.kc-top');
const underTop = () => document.documentElement.style.setProperty('--kc-top', top.offsetHeight + 'px');
underTop();
new ResizeObserver(underTop).observe(top);

// --- The side navigation, in INTERFACE.md's order ---------------------------------------------

// The catalogue's tiers, the look, the parts and the patterns, each its heading over its groups'
// (a tier of one group its own heading alone). A part with options says so where the others are only
// built, so the few worth opening for their options are found among the many.
const navLink = p => p.state !== 'built'
    ? `<li><a href="#${p.id}" class="kc-agreed">${esc(p.name)}<small>${esc(laterOf(p).word)}</small></a></li>`
    : withOptions(p) ? `<li><a href="#${p.id}" class="kc-has-options">${esc(p.name)}<small>options</small></a></li>`
    : `<li><a href="#${p.id}">${esc(p.name)}</a></li>`;
nav.innerHTML = tiers.map(t => {
    const own = groups.filter(g => g.tier === t.id);
    return `<h2>${esc(t.name)}</h2>` + own.map(g => `${own.length > 1 ? `<h3>${esc(g.name)}</h3>` : ''}<ul>${parts.filter(p => p.group === g.id).map(navLink).join('')}</ul>`).join('');
}).join('');

// --- A part's page ----------------------------------------------------------------------------

let state = readAddress();
let shownPart = null;

const stageFrame = () => page.querySelector('.kc-stage iframe');

// The stage opened as a window of its own (Open as a window), for a part drawn by its recipe: as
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
/** A stage is never taller than the window shows it, from its top at the page's top to a gap above
 *  the window's foot (and never under 320): it is the app's window, what it holds scrolling inside
 *  it, so what floats at a window's foot (the selection bar) stands at the foot of the stage in sight. */
const stageRoom = frame => Math.max(320, Math.floor(innerHeight - (frame.getBoundingClientRect().top + scrollY) - 24));
/** Fits the shown stage to what it holds and the window's room; set as each stage loads. */
let fitStage = () => {};
addEventListener('resize', () => fitStage());

/** Where the stage's page is: the part's recipe, or its section of the checks' page. */
function stageUrl({ part, picked }) {
    if (configurable.has(part.id)) {
        const q = new URLSearchParams({ part: part.id, ...picked });
        return 'configurator/stage.html?' + q;
    }
    const q = new URLSearchParams({ only: part.fixture.section });
    for (const c of part.fixture.cards ?? []) q.append('card', c);
    return 'web/test/fixture.html?' + q;
}

/** The part's state in a word beside its heading, the sentence behind it in its tooltip. */
function stateHtml(part) {
    const [label, tip] = part.state !== 'built' ? [sentence(laterOf(part).word), laterOf(part).tip]
        : withOptions(part) ? ['Options', 'Built, with its options beside: each one changes the stage']
        : configurable.has(part.id) ? ['Built', 'Built, with no options: the stage draws it as an app does']
        : ['Built', 'Not yet configurable: the stage shows its section of the checks\' page as it is'];
    return `<span class="kc-state" id="kc-state" data-tip="${esc(tip)}">${esc(label)}</span>`;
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
 * on a configurable part a quiet button beside it setting that condition. Under one not built yet,
 * the round that builds it.
 */
function needsHtml(part, o, picked, live) {
    if (!isBuilt(o)) return `<p class="kc-needs">${esc(laterOf(o).says)}</p>`;
    return needsOf(o, picked).map(c => {
        const other = optionOf(part, c.option), to = live ? fixOf(part, picked, c) : null;
        const sets = esc(other.onoff ? `Turn ${other.name} ${to}` : `Set ${other.name} to ${valueName(other, to)}`);
        const button = to ? `<button class="hk-button quiet" data-fix="${c.option}" data-to="${esc(to)}" aria-label="${sets}" data-tip="${sets}">Set</button>` : '';
        return `<p class="kc-needs"><span data-tip="${esc(sentence(c.why))}">Needs ${esc(conditionText(part, c))}</span>${button}</p>`;
    }).join('');
}

/** What an option does, in one plain line; the markup that switches it on in its tooltip (the Markup section shows it whole). */
function saysHtml(o, picked) {
    const how = o.onoff ? o.how : valuesOf(o).find(v => v.id === picked[o.id])?.how;
    return `<p class="kc-says"${how ? ` data-tip="${esc('In the markup: ' + how)}"` : ''}>${esc(o.says)}</p>`;
}

/** One option of a part without a recipe: its name, its values (the picked one marked, the agreed ones dashed), what it does and needs. */
function optionHtml(part, o, picked) {
    const needs = needsOf(o, picked);
    const values = valuesOf(o).map(v => {
        const cls = !isBuilt(o, v) ? 'kc-agreed' : v.id === picked[o.id] ? 'kc-default' : '';
        const tip = !isBuilt(o, v) ? ` data-tip="${esc(laterOf(o, v).tip)}"` : '';
        return `<span class="kc-value ${cls}"${tip}>${esc(v.name)}</span>`;
    }).join('');
    return `<div class="kc-option${needs.length ? ' kc-off' : ''}" data-option="${o.id}"><span class="kc-option-name">${esc(o.name)}</span>
        <div class="kc-values">${values}</div>${saysHtml(o, picked)}${needsHtml(part, o, picked, false)}</div>`;
}

/**
 * One option of a configurable part as the kit's own control: a switch for on or off, pills for a
 * few short values, else a menu; greyed where it is agreed but not built or needs what is not picked,
 * a greyed value saying what it needs in its tooltip; the reset arrow while it is off its default,
 * on its open side — before a switch set right, after pills set left under their name (a menu has
 * none, as in the kit).
 */
function controlHtml(part, o, picked) {
    const id = 'opt-' + o.id, name = esc(o.name);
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
        control = `<div class="kc-control"><span class="kc-option-name" id="${id}-name">${name}</span><hk-reset for="${id}"></hk-reset></div>
            <div class="hk-list kc-order" id="${id}" data-value="${picked[o.id]}" data-default="${o.default}" role="group" aria-labelledby="${id}-name">${rows}</div>`;
    } else if (o.onoff) {
        control = `<div class="hk-setting-row"><span class="hk-setting-label">${name}</span><hk-reset for="${id}"></hk-reset>
            <hk-switch id="${id}" label="${name}" default="${o.default}"${picked[o.id] === 'on' ? ' checked' : ''}${tip ? ` disabled data-tip="${tip}"` : ''}></hk-switch></div>`;
    } else {
        const values = valuesOf(o);
        const items = values.map(v => {
            const sets = needsOfValue(v, picked);
            const later = !isBuilt(o, v) ? ` aria-disabled="true" data-tip="${esc(laterOf(o, v).tip)}"`
                : sets.length && !greyed ? ` aria-disabled="true" data-tip="${esc(needsTip(part, sets))}"` : greyed;
            return `<button data-value="${v.id}"${later}>${esc(v.name)}</button>`;
        }).join('');
        // Pills where every value fits one pill's width side by side in the column, else a menu.
        const short = values.length * Math.max(...values.map(v => v.name.length)) <= 30;
        control = `<span class="kc-option-name" id="${id}-name">${name}</span><div class="kc-control">` + (short
            ? `<hk-segmented id="${id}" value="${picked[o.id]}" default="${o.default}" aria-labelledby="${id}-name">${items}</hk-segmented><hk-reset for="${id}"></hk-reset>`
            : `<button class="hk-button" data-menu="${id}" id="${id}-open" aria-labelledby="${id}-name ${id}-open"${greyed}><hk-fit data-menu-value></hk-fit><svg class="hk-icon" data-icon="opens-here"></svg></button>
                <hk-menu id="${id}" label="${name}" value="${picked[o.id]}">${items}</hk-menu>`) + '</div>';
    }
    return `<div class="kc-option${needs.length ? ' kc-off' : ''}" data-option="${o.id}">${control}${saysHtml(o, picked)}${needsHtml(part, o, picked, true)}</div>`;
}

/**
 * Over a configurable part's options: how many are off their default, Reset all, Copy link (the
 * address is the state); and after a pick that put others back to their default, which and why,
 * with Undo. It stays in sight as the options scroll under it.
 */
function changedHtml(part, picked) {
    const n = (part.options ?? []).filter(o => picked[o.id] !== o.default).length;
    const none = n ? '' : ' aria-disabled="true" data-tip="Every option is at its default"';
    const undo = state.undo ? `<p class="kc-turned" id="kc-turned"><span>${esc(state.undo.said.join('; '))}</span><button class="hk-button quiet" id="kc-undo">Undo</button></p>` : '';
    return `<div class="kc-options-head"><div class="kc-changed"><span id="kc-changed">${n ? `${n} changed` : 'Nothing changed'}</span><span aria-hidden="true">·</span>
        <button class="hk-button quiet" id="kc-reset-all"${none}>Reset all</button><span aria-hidden="true">·</span>
        <button class="hk-button quiet" id="kc-copy-link">Copy link</button><span class="hk-note" id="kc-link-copied" role="status"></span></div>${undo}</div>`;
}

/** The options under their groups' headings, in the order the part reads; those not built yet last, under one. */
function optionsHtml(part, picked) {
    const one = o => (configurable.has(part.id) ? controlHtml : optionHtml)(part, o, picked);
    const options = part.options ?? [], now = options.filter(o => isBuilt(o)), later = options.filter(o => !isBuilt(o));
    return [...new Set(now.map(o => o.group))].map(g => `<h3>${esc(g)}</h3>${now.filter(o => o.group === g).map(one).join('')}`).join('')
        + (later.length ? `<h3>Not built yet</h3>${later.map(one).join('')}` : '');
}

/**
 * What the part places (options.js `places`; INTERFACE.md, The house kit 4): each line the part's
 * name, a link to its page with those options picked (the marks it sets in the link's tooltip, as
 * an option's markup is: no code on the side), then the picks in words and where it stands; what it
 * holds last. On a part with a recipe an entry needing other picks is left out; on one without, every
 * entry is listed. A part placing nothing has no section.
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
    return `<section id="kc-parts"><h2>Its parts</h2><ul>${shown.map(line).join('')}${part.holds ? `<li>${esc(part.holds.says)}</li>` : ''}</ul></section>`;
}

function sideHtml(part, picked) {
    const byGroup = optionsHtml(part, picked);
    const later = part.state === 'built' ? '' : `Written when ${esc(laterOf(part).when)}.`;
    const legend = configurable.has(part.id) ? changedHtml(part, picked) : '<p class="kc-how">Solid: the house\'s default · dashed: not built yet</p>';
    return `<section><h2>Options</h2>${byGroup ? legend + byGroup :`<p>${later || 'None: every project uses it as it is.'}</p>`}</section>
        ${partsHtml(part, picked)}
        <section><h2>Content</h2><p>${esc(part.content ?? '') || later || 'Nothing of its own beyond its words.'}</p></section>
        <section><h2>Fixed</h2>${part.fixed?.length ? `<ul>${part.fixed.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : `<p>${later || 'Nothing beyond the house\'s rules for every part.'}</p>`}</section>
        ${part.use?.length ? `<section><h2>Using it</h2><ul>${part.use.map(u => `<li>${esc(u)}</li>`).join('')}</ul></section>` : ''}
        <section><details><summary>Loading the kit</summary><ol>${loading.map(l => `<li>${esc(l)}</li>`).join('')}</ol></details></section>`;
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
 * Where the stage in sight is of the new part's kind (a recipe's, or the checks' page), the part is
 * drawn in that stage's page as it stands (keptFrame, ~70 and ~130 ms a page loaded anew, 11-25):
 * the page around it drawn unseen, apart, and put round the stage in the same frame as it is drawn.
 */
let coming = null;
/** Counts each part or pick asked for: a stage drawn in place for one asked before it is left as it is. */
let drawing = 0;

/** The stage in sight, where its page can draw `part` in place: stage.html's drawPart, fixture.html's showPart. */
function keptFrame(part) {
    if (part.state !== 'built') return null;
    const frame = page.querySelector(':scope > .kc-shown .kc-stage iframe'), w = frame?.contentWindow;
    return (configurable.has(part.id) ? w?.drawPart : w?.showPart) ? frame : null;
}
/** Asks `frame`'s page to draw the part at `url` in place: a promise of true once drawn, false where a later one came. */
function drawIn(frame, url) {
    const w = frame.contentWindow, search = url.slice(url.indexOf('?'));
    if (w.drawPart) return w.drawPart(search);
    w.showPart(search);
    return Promise.resolve(true);
}
/** Puts the page `next` round the stage kept in `shown`: all but the stage's row, which stays where it is (moved, its frame would load anew). */
function around(shown, next) {
    const keep = shown.querySelector('.kc-stage-row'), drop = next.querySelector('.kc-stage-row');
    const kids = [...drop.parentElement.children], at = kids.indexOf(drop);
    for (const c of [...keep.parentElement.children]) if (c !== keep) c.remove();
    keep.before(...kids.slice(0, at));
    keep.after(...kids.slice(at + 1));
    shown.querySelector('.kc-side-box').replaceWith(next.querySelector('.kc-side-box'));
}
/** The stage's own buttons: Open as a window, its width, Copy. */
function wireStage() {
    const asWindow = document.getElementById('kc-window');
    if (asWindow) asWindow.onclick = openStageWindow;
    wireWidth();
    document.getElementById('kc-copy').onclick = async () => {
        try { await navigator.clipboard.writeText(document.getElementById('kc-code').textContent); document.getElementById('kc-copied').textContent = 'Copied'; }
        catch { document.getElementById('kc-copied').textContent = 'The browser kept the clipboard closed: select the markup and copy it'; }
    };
}
let watchingStage = null;
/**
 * Once the stage is drawn: the stage as tall as what it holds, up to the window's room (stageRoom),
 * and where it holds a menu, a panel or a dialog, tall enough for that to open in (a layer stays
 * inside the stage's frame); the markup it shows written beside.
 */
function fitTo(frame) {
    const doc = frame.contentDocument;
    const content = doc.querySelector('.kp') ?? doc.body;
    const layered = [...doc.querySelectorAll('hk-menu, hk-popover, dialog')].some(l => !l.closest('[hidden]'));
    frame.style.minHeight = layered ? roomForLayers + 'px' : '';
    fitStage = () => { frame.style.height = Math.min(Math.ceil(content.getBoundingClientRect().height), stageRoom(frame)) + 'px'; };
    watchingStage?.disconnect();
    watchingStage = new ResizeObserver(fitStage);
    watchingStage.observe(content);
    fitStage();
    showMarkup();
}

function renderPart() {
    const { part, picked } = state;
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
        whole(true);
    };
    next.innerHTML = pageHtml(part, picked);
    fillIcons(next);
    wireOrders(next);
    underHead();
    markNav(part);
    if (part.state !== 'built') { shown(); return; }

    const frame = stageFrame();
    frame.addEventListener('load', () => {
        paintStage();
        const doc = frame.contentDocument;
        // The frame's first load, of nothing, before its address is set, says nothing.
        if (doc.URL === 'about:blank') return;
        // Fitted before it is shown, so it is seen at its height from its first frame; then the page whole.
        const fit = () => { fitTo(frame); shown(); };
        // Drawn once the stage says so: a recipe's stage says it itself, after this load where its
        // recipe came late; a section of the checks' page is drawn by the time it has loaded.
        const stage = doc.documentElement;
        if (!configurable.has(part.id) || stage.dataset.ready === 'true') fit();
        else new MutationObserver((_, o) => { o.disconnect(); fit(); }).observe(stage, { attributeFilter: ['data-ready'] });
    });
    frame.src = stageUrl(state);
    followStage();
    wireStage();
}

/** A part's page: its heading, its stage (or what it waits for), its options beside. */
function pageHtml(part, picked) {
    const stage = part.state === 'built'
        ? `<div class="kc-stage-bar"><span id="kc-width"></span>${reviewWindows.map(w => `<button class="hk-button quiet" data-window="${w}">As at ${w}</button>`).join('')}
           <button class="hk-button quiet" id="kc-full">Full width</button>${configurable.has(part.id)
        ? '<button class="hk-button quiet" id="kc-window" data-tip="The stage in a window of its own, as wide as here: narrow it as an app\'s window. It follows what is picked here.">Open as a window</button>' : ''}</div>
           <div class="kc-stage-row"><div class="kc-stage"><iframe title="${esc(part.name)}"></iframe></div>
           <div class="kc-handle" role="separator" aria-orientation="vertical" aria-label="The stage's width" tabindex="0"></div></div>
           <details class="kc-markup"><summary>Markup</summary><div class="kc-stage-bar" style="margin-top: var(--space-2)"><button class="hk-button" id="kc-copy">Copy</button>
           <span class="hk-note" id="kc-copied"></span></div><pre><code id="kc-code"></code></pre></details>`
        : `<div class="kc-unbuilt">${esc(laterOf(part).says)}${part.options ? ' Its options beside are agreed.' : ''}</div>`;
    return `<div class="kc-layout"><div class="kc-stage-wrap">
        <div class="kc-head"><h1 class="hk-title">${esc(part.name)}</h1>${stateHtml(part)}</div>
        <p class="kc-line">INTERFACE.md › ${esc(part.line)}</p>${stage}</div><div class="kc-side-box"><aside class="kc-side hk-scroll-area" id="kc-side">${sideHtml(part, picked)}</aside><hk-scrollbar></hk-scrollbar></div></div>`;
}

/** The part's link in the navigation marked as the page shown, and brought into sight. */
function markNav(part) {
    for (const a of nav.querySelectorAll('a')) if (a.hash === '#' + part.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    showLink();
}

/**
 * The part's own link in sight in the side navigation, scrolling the navigation alone, never the
 * page. A link already whole in sight stays where it is, so a click there moves nothing under the
 * pointer; else its group's heading comes to the top with it, or, in a group too long for that, the
 * link to the middle.
 */
function showLink() {
    const a = nav.querySelector('a[aria-current]');
    if (!a) return;
    const n = nav.getBoundingClientRect(), bottom = Math.min(n.bottom, innerHeight);
    // Its group's heading, or its tier's where the group has none; with neither, the list's top.
    const list = a.closest('ul'), link = a.getBoundingClientRect(), heading = (list.previousElementSibling ?? list).getBoundingClientRect();
    if (link.top >= n.top && link.bottom <= bottom) return;
    const gap = 8;
    nav.scrollTop += link.bottom - heading.top + 2 * gap <= bottom - n.top
        ? heading.top - n.top - gap
        : (link.top + link.bottom) / 2 - (n.top + bottom) / 2;
}

/** The markup as text, each piece with a hyphen kept whole, so a line breaks between attributes, never inside a class. */
const markupHtml = s => esc(s).replace(/\S*-\S*/g, w => `<span class="kc-whole">${w}</span>`);

/** The markup of exactly what the stage shows: the recipe's, or the framed section without what it hides. */
function showMarkup() {
    const doc = stageFrame()?.contentDocument;
    const code = document.getElementById('kc-code');
    if (!doc || !code) return;
    if (configurable.has(shownPart.id)) {
        code.innerHTML = markupHtml('<!-- Each svg[data-icon] is iconSvg(<its name>) from web/icons.js; the rows are the app\'s, written from its data. -->\n'
            + recipes[shownPart.id].markup(state.picked, { print: true }));
        return;
    }
    const shown = doc.getElementById('stage') ?? doc.getElementById(shownPart.fixture?.section);
    if (!shown) { code.textContent = ''; return; }
    const copy = shown.cloneNode(true);
    for (const h of copy.querySelectorAll('[hidden]')) h.remove();
    code.innerHTML = markupHtml((copy.id === 'stage' ? copy.innerHTML : copy.outerHTML).trim());
}

// --- The stage's width ------------------------------------------------------------------------

const narrowest = 320;
/** The windows the reviews look at: one click sets the stage as wide as this page gives it in such a window. */
const reviewWindows = [1100, 1400];
/** The side's column and its gap, beside the stage from a 1100 window up (kit.html's .kc-layout). */
const sideColumn = 320 + 24, twoColumns = 1100;
let watchingWidth = null;
function wireWidth() {
    const row = page.querySelector('.kc-stage-row'), stage = page.querySelector('.kc-stage'), handle = page.querySelector('.kc-handle');
    const label = document.getElementById('kc-width');
    const room = () => row.clientWidth - handle.offsetWidth;
    // The stage's room in another window: the page's own room, what the window adds, and the side's
    // column where one of the two windows has it beside the stage and the other under it.
    const windowWidth = () => document.documentElement.clientWidth;
    const roomAt = w => room() + (w - windowWidth()) - ((w >= twoColumns) - (windowWidth() >= twoColumns)) * sideColumn;
    const presets = [...page.querySelectorAll('[data-window]')];
    const apply = () => {
        const w = state.w ? Math.min(Math.max(state.w, narrowest), room()) : room();
        stage.style.width = w + 'px';
        handle.setAttribute('aria-valuenow', String(w));
        handle.setAttribute('aria-valuemin', String(narrowest));
        handle.setAttribute('aria-valuemax', String(room()));
        const as = reviewWindows.find(x => roomAt(x) === w);
        label.textContent = `${w} px wide${as ? ` · as in a ${as} window` : ''}${state.w ? '' : ' · the full width'}`;
        full.hidden = w >= room();
        for (const b of presets) {
            const at = roomAt(Number(b.dataset.window));
            const tip = at > room() ? `Wider than the stage's room here (${room()} px): the window is narrower than ${b.dataset.window}`
                : `The stage as this page gives it in a ${b.dataset.window} px window: ${at} px`;
            b.dataset.tip = tip;
            if (at > room()) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
            b.onclick = () => { if (at <= room()) set(at, true); };
        }
    };
    const full = document.getElementById('kc-full');
    const set = (w, keep) => {
        state.w = w >= room() ? null : Math.max(narrowest, Math.round(w));
        apply();
        if (keep) history.replaceState(null, '', addressOf(state));
    };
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
    // Gone once used, so the focus goes on to the handle, which now stands at the stage's edge.
    full.onclick = () => { set(Infinity, true); handle.focus(); };
    watchingWidth?.disconnect();
    watchingWidth = new ResizeObserver(apply);
    watchingWidth.observe(row);
}

// --- Going between states ---------------------------------------------------------------------

/** What is brought into sight on the side (a control focused, a check's click) comes out from under the line that stays over the options. */
function underHead() {
    const side = document.getElementById('kc-side'), head = side?.querySelector('.kc-options-head');
    if (side) side.style.scrollPaddingTop = head ? head.offsetHeight + 'px' : '';
}

/** The selector of an option's own control on the side. */
const controlOf = id => `[data-option="${id}"] :is(hk-segmented button[aria-checked="true"], .hk-setting-row hk-switch button, [data-menu], .kc-order > .hk-row:first-child hk-handle button)`;

/**
 * What a pick of `changed` put back to its default beside it, each in words with what it needs:
 * "Turned off: Rows that open (needs Tick boxes off)".
 */
function putBack(part, before, after, changed) {
    return part.options.filter(o => !changed.includes(o.id) && before[o.id] !== o.default && after[o.id] === o.default).map(o => {
        const own = needsOf(o, after);
        const needs = setsText(part, own.length ? [own] : needsOfValue(valuesOf(o).find(v => v.id === before[o.id]), after));
        return (o.onoff ? `Turned ${o.default}: ${o.name}` : `Set back: ${o.name} to ${valueName(o, o.default)}`) + ` (needs ${needs})`;
    });
}

/**
 * New options picked: the address and the stage follow, the side is written again, `focus` the
 * control focused after. Where `changed` (the options the owner set) put others back to their
 * default, the side says which, and Undo restores the whole state before.
 */
function repick(picked, focus, changed) {
    const before = state.picked;
    const said = changed ? putBack(state.part, before, picked, changed) : [];
    state.undo = said.length ? { before, said, focus } : null;
    state.picked = picked;
    history.replaceState(null, '', addressOf(state));
    const side = document.getElementById('kc-side');
    // The control focused after stays where it was on the screen, whatever lines came or went above it.
    const was = side.querySelector(focus)?.getBoundingClientRect().top;
    side.innerHTML = sideHtml(state.part, state.picked);
    fillIcons(side);
    wireOrders(side);
    underHead();
    const now = side.querySelector(focus);
    if (now && was !== undefined) side.scrollTop += now.getBoundingClientRect().top - was;
    now?.focus({ preventScroll: true });
    whole(false);
    // Drawn in the stage's page as it stands (a page loaded anew: ~70 ms, 11-25); loaded anew only
    // where its page cannot yet, its load then fitting it as a part's first.
    const asked = ++drawing, frame = stageFrame();
    if (frame.contentWindow?.drawPart) drawIn(frame, stageUrl(state)).then(drawn => { if (drawn && asked === drawing) { fitTo(frame); whole(true); } });
    else frame.src = stageUrl(state);
    followStage();
}

// An option picked: focus kept on the option's control. In an order, a row moved (the handle says
// the keys in their new order) or switched: those switched on, in the rows' order, are its value;
// focus stays on the handle or the switch that changed, in its row wherever the row now stands.
page.addEventListener('change', e => {
    const row = e.target.closest?.('#kc-side [data-option]');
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

// A condition's button sets what a greyed option needs; the focus goes back to that option, where the
// owner was. Undo restores the state before the last pick that put others back.
page.addEventListener('click', e => {
    const fix = e.target.closest?.('#kc-side [data-fix]');
    if (fix) {
        const wanted = fix.closest('[data-option]').dataset.option, before = state.picked;
        repick(pickedOf(state.part, id => (id === fix.dataset.fix ? fix.dataset.to : before[id])), controlOf(wanted), [fix.dataset.fix]);
    } else if (e.target.closest?.('#kc-undo')) repick(state.undo.before, state.undo.focus);
});

// Reset all puts every option at its default, the stage's width kept; Copy link copies the address.
page.addEventListener('click', async e => {
    const b = e.target.closest?.('#kc-reset-all, #kc-copy-link');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    if (b.id === 'kc-reset-all') { repick(pickedOf(state.part, () => null), '#kc-reset-all'); return; }
    const said = document.getElementById('kc-link-copied');
    try { await navigator.clipboard.writeText(location.href); said.textContent = 'Copied'; }
    catch { said.textContent = 'The browser kept the clipboard closed: copy the address bar'; }
});

addEventListener('hashchange', () => {
    state = readAddress();
    renderPart();
});

showThemes();
renderPart();
