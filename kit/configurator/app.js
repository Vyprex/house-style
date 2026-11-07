// The configurator (kit.html): each part of the kit on a page of its own, built from the catalogue
// (web/options.js) — the part live on a stage at the width its handle gives it, every option the
// house allows beside it, what a project fills in freely, what is fixed, and the markup shown.
//
// The state is in the address, kit.html#<part>?<option>=<value>&w=<stage width>, so what is on
// screen can be sent and the checks can open it. A part with a recipe (configurator/recipes/<id>.js)
// is drawn by configurator/stage.html from that state; a part without one yet frames its section
// of the checks' page (web/test/fixture.html?only=…) as it is, marked not yet configurable.

import { paletteOf, paint, themeStore, chosenPreset, choose, motionLevels, setMotion } from '../web/theme.js';
import { fillIcons } from '../web/icons.js';
import '../web/controls.js';
import '../web/tooltip.js';
import '../web/layers.js';
import '../web/scrollbar.js';
import { groups, parts, partOf, valuesOf, isBuilt, whyNot, whyNotValue, pickedOf, loading } from '../web/options.js';

/** The parts with a recipe, drawn from the catalogue's options: { markup(picked, { print }), setup }. */
const recipes = Object.fromEntries(await Promise.all(['list', 'badge', 'pills', 'search'].map(async id => [id, (await import(`./recipes/${id}.js`)).default])));
const configurable = new Set(Object.keys(recipes));

const nav = document.getElementById('kc-nav');
const page = document.getElementById('kc-page');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// An option's note as code, each piece with a hyphen kept whole: a line breaks only between pieces,
// never inside var(--hk-title).
const codeHtml = s => `<code>${esc(s).replace(/\S*-\S*/g, w => `<span class="kc-whole">${w}</span>`)}</code>`;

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
let motion = 'normal';
const themeMenu = document.getElementById('kc-theme');
const motionPick = document.getElementById('kc-motion');

function showThemes() {
    themeMenu.innerHTML = themes.presets.map(p => `<button data-value="${esc(p.id)}">${esc(p.name)}</button>`).join('');
    themeMenu.setAttribute('value', themes.chosen);
    themeMenu.sync?.();
}
/** Paints the stage as the page: the chosen theme and the animations. */
function paintStage() {
    const root = stageFrame()?.contentDocument?.documentElement;
    if (!root) return;
    const p = chosenPreset(themes);
    paint(paletteOf(p.background, p.accent), root);
    setMotion(motion, [], root);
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
motionPick.sync();
motionPick.addEventListener('change', e => {
    motion = e.detail.value; setMotion(motion); paintStage();
    stageFrame()?.contentWindow.postMessage({ motion }, location.origin);
});
// The animations chosen on the stage (the Motion part) reach the top bar as a message.
addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data?.motion) return;
    motion = e.data.motion; motionPick.value = motion; setMotion(motion);
});
fillIcons(document.querySelector('.kc-top'));

// The side navigation sits under the top bar, whatever its height: known before the first part is
// drawn, else the navigation reaches below the window and bringing its link into sight scrolls the page.
const top = document.querySelector('.kc-top');
const underTop = () => document.documentElement.style.setProperty('--kc-top', top.offsetHeight + 'px');
underTop();
new ResizeObserver(underTop).observe(top);

// --- The side navigation, in INTERFACE.md's order ---------------------------------------------

// A part with options says so where the others are only built, so the few worth opening for their
// options are found among the many.
nav.innerHTML = groups.map(g => `<h2>${esc(g.name)}</h2><ul>${parts.filter(p => p.group === g.id).map(p => p.state !== 'built'
    ? `<li><a href="#${p.id}" class="kc-agreed">${esc(p.name)}<small>round ${esc(p.round.split(',')[0])}</small></a></li>`
    : configurable.has(p.id) ? `<li><a href="#${p.id}" class="kc-has-options">${esc(p.name)}<small>options</small></a></li>`
    : `<li><a href="#${p.id}">${esc(p.name)}</a></li>`).join('')}</ul>`).join('');

// --- A part's page ----------------------------------------------------------------------------

let state = readAddress();
let shownPart = null;

const stageFrame = () => page.querySelector('.kc-stage iframe');
/** A stage holding a layer is at least this tall, in px: the tallest layer on any stage opens whole in it. */
const roomForLayers = 560;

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
    const [label, tip] = part.state !== 'built' ? [`Round ${part.round.split(',')[0]}`, `Agreed, not built yet: round ${part.round} builds it`]
        : configurable.has(part.id) ? ['Options', 'Built, with its options beside: each one changes the stage']
        : ['Built', 'Not yet configurable: the stage shows its section of the checks\' page as it is'];
    return `<span class="kc-state" id="kc-state" data-tip="${esc(tip)}">${esc(label)}</span>`;
}

/** One option: its name, its values (the default marked, the agreed ones dashed), how it is switched on. */
function optionHtml(o, picked) {
    const why = whyNot(o, picked);
    const current = valuesOf(o).find(v => v.id === picked[o.id]);
    const values = valuesOf(o).map(v => {
        const cls = !isBuilt(o, v) ? 'kc-agreed' : v.id === picked[o.id] ? 'kc-default' : '';
        const tip = !isBuilt(o, v) ? ` data-tip="Agreed, not built yet: round ${esc(v.state ? v.round : o.round)}"` : '';
        return `<span class="kc-value ${cls}"${tip}>${esc(v.name)}</span>`;
    }).join('');
    const how = why ? `Not here: ${esc(why)}.` : !isBuilt(o) ? `Agreed, not built yet — round ${esc(o.round)}.`
        : current?.how ? codeHtml(current.how) : '';
    return `<div class="kc-option${why ? ' kc-off' : ''}" data-option="${o.id}"><span class="kc-option-name">${esc(o.name)}</span>
        <div class="kc-values">${values}</div>${how ? `<span class="kc-how">${how}</span>` : ''}</div>`;
}

/**
 * One option of a configurable part as the kit's own control: a switch for on or off, pills for a
 * few short values, else a menu; greyed with the reason where it is agreed but not built or not
 * here; the reset arrow while it is off its default, on its open side — before a switch set
 * right, after pills set left under their name (a menu has none, as in the kit).
 */
function controlHtml(o, picked) {
    const id = 'opt-' + o.id, name = esc(o.name);
    const why = whyNot(o, picked);
    const tip = why ? `Not here: ${esc(why)}` : !isBuilt(o) ? `Agreed, not built yet: round ${esc(o.round)}` : '';
    const greyed = tip ? ` aria-disabled="true" data-tip="${tip}"` : '';
    const current = valuesOf(o).find(v => v.id === picked[o.id]);
    const how = why ? `Not here: ${esc(why)}.` : !isBuilt(o) ? `Agreed, not built yet — round ${esc(o.round)}.` : current?.how ? codeHtml(current.how) : '';
    let control;
    if (o.onoff) {
        control = `<div class="hk-setting-row"><span class="hk-setting-label">${name}</span><hk-reset for="${id}"></hk-reset>
            <hk-switch id="${id}" label="${name}" default="${o.default}"${picked[o.id] === 'on' ? ' checked' : ''}${tip ? ` disabled data-tip="${tip}"` : ''}></hk-switch></div>`;
    } else {
        const values = valuesOf(o);
        const items = values.map(v => {
            const no = whyNotValue(v, picked);
            const later = !isBuilt(o, v) ? ` aria-disabled="true" data-tip="Agreed, not built yet: round ${esc(v.round)}"`
                : no && !greyed ? ` aria-disabled="true" data-tip="Not here: ${esc(no)}"` : greyed;
            return `<button data-value="${v.id}"${later}>${esc(v.name)}</button>`;
        }).join('');
        // Pills where every value fits one pill's width side by side in the column, else a menu.
        const short = values.length * Math.max(...values.map(v => v.name.length)) <= 30;
        control = `<span class="kc-option-name" id="${id}-name">${name}</span><div class="kc-control">` + (short
            ? `<hk-segmented id="${id}" value="${picked[o.id]}" default="${o.default}" aria-labelledby="${id}-name">${items}</hk-segmented><hk-reset for="${id}"></hk-reset>`
            : `<button class="hk-button" data-menu="${id}" id="${id}-open" aria-labelledby="${id}-name ${id}-open"${greyed}><hk-fit data-menu-value></hk-fit><svg class="hk-icon" data-icon="opens-here"></svg></button>
                <hk-menu id="${id}" label="${name}" value="${picked[o.id]}">${items}</hk-menu>`) + '</div>';
    }
    return `<div class="kc-option${why ? ' kc-off' : ''}" data-option="${o.id}">${control}${how ? `<span class="kc-how">${how}</span>` : ''}</div>`;
}

/** Over a configurable part's options: how many are off their default, Reset all, Copy link (the address is the state). */
function changedHtml(part, picked) {
    const n = (part.options ?? []).filter(o => picked[o.id] !== o.default).length;
    const none = n ? '' : ' aria-disabled="true" data-tip="Every option is at its default"';
    return `<div class="kc-changed"><span id="kc-changed">${n ? `${n} changed` : 'Nothing changed'}</span><span aria-hidden="true">·</span>
        <button class="hk-button quiet" id="kc-reset-all"${none}>Reset all</button><span aria-hidden="true">·</span>
        <button class="hk-button quiet" id="kc-copy-link">Copy link</button><span class="hk-note" id="kc-link-copied" role="status"></span></div>`;
}

function sideHtml(part, picked) {
    const options = part.options ?? [];
    const one = configurable.has(part.id) ? controlHtml : optionHtml;
    const byGroup = [...new Set(options.map(o => o.group))].map(g =>
        `<h3>${esc(g)}</h3>${options.filter(o => o.group === g).map(o => one(o, picked)).join('')}`).join('');
    const later = part.state === 'built' ? '' : `Written when round ${esc(part.round)} builds it.`;
    const legend = configurable.has(part.id) ? changedHtml(part, picked) : '<p class="kc-how">Solid: the house\'s default · dashed: agreed, not built yet</p>';
    return `<section><h2>Options</h2>${byGroup ? legend + byGroup :`<p>${later || 'None: every project uses it as it is.'}</p>`}</section>
        <section><h2>Content</h2><p>${esc(part.content ?? '') || later || 'Nothing of its own beyond its words.'}</p></section>
        <section><h2>Fixed</h2>${part.fixed?.length ? `<ul>${part.fixed.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : `<p>${later || 'Nothing beyond the house\'s rules for every part.'}</p>`}</section>
        ${part.use?.length ? `<section><h2>Using it</h2><ul>${part.use.map(u => `<li>${esc(u)}</li>`).join('')}</ul></section>` : ''}
        <section><details><summary>Loading the kit</summary><ol>${loading.map(l => `<li>${esc(l)}</li>`).join('')}</ol></details></section>`;
}

function renderPart() {
    const { part, picked } = state;
    shownPart = part;
    const stage = part.state === 'built'
        ? `<div class="kc-stage-bar"><span id="kc-width"></span>${reviewWindows.map(w => `<button class="hk-button quiet" data-window="${w}">As at ${w}</button>`).join('')}
           <button class="hk-button quiet" id="kc-full">Full width</button></div>
           <div class="kc-stage-row"><div class="kc-stage"><iframe title="${esc(part.name)}"></iframe></div>
           <div class="kc-handle" role="separator" aria-orientation="vertical" aria-label="The stage's width" tabindex="0"></div></div>
           <details class="kc-markup"><summary>Markup</summary><div class="kc-stage-bar" style="margin-top: var(--space-2)"><button class="hk-button" id="kc-copy">Copy</button>
           <span class="hk-note" id="kc-copied"></span></div><pre><code id="kc-code"></code></pre></details>`
        : `<div class="kc-unbuilt">Not in the kit yet: round ${esc(part.round)} builds it.${part.options ? ' Its options beside are agreed.' : ''}</div>`;
    page.innerHTML = `<div class="kc-layout"><div class="kc-stage-wrap">
        <div class="kc-head"><h1 class="hk-title">${esc(part.name)}</h1>${stateHtml(part)}</div>
        <p class="kc-line">INTERFACE.md › ${esc(part.line)}</p>${stage}</div><div class="kc-side-box"><aside class="kc-side hk-scroll-area" id="kc-side">${sideHtml(part, picked)}</aside><hk-scrollbar></hk-scrollbar></div></div>`;
    fillIcons(page);
    for (const a of nav.querySelectorAll('a')) if (a.hash === '#' + part.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    showLink();
    if (part.state !== 'built') return;

    const frame = stageFrame();
    frame.addEventListener('load', () => {
        paintStage();
        const doc = frame.contentDocument;
        // The stage as tall as what it holds, and where it holds a menu, a panel or a dialog, tall
        // enough for that to open in: a layer stays inside the stage's frame.
        const content = doc.querySelector('.kp') ?? doc.body;
        const layered = [...doc.querySelectorAll('hk-menu, hk-popover, dialog')].some(l => !l.closest('[hidden]'));
        frame.style.minHeight = layered ? roomForLayers + 'px' : '';
        new ResizeObserver(() => { frame.style.height = Math.ceil(content.getBoundingClientRect().height) + 'px'; }).observe(content);
        showMarkup();
    });
    frame.src = stageUrl(state);
    wireWidth();
    document.getElementById('kc-copy').onclick = async () => {
        try { await navigator.clipboard.writeText(document.getElementById('kc-code').textContent); document.getElementById('kc-copied').textContent = 'Copied'; }
        catch { document.getElementById('kc-copied').textContent = 'The browser kept the clipboard closed: select the markup and copy it'; }
    };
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
    const link = a.getBoundingClientRect(), heading = a.closest('ul').previousElementSibling.getBoundingClientRect();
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

/** New options picked: the address and the stage follow, the side is written again, `focus` the control focused after. */
function repick(picked, focus) {
    state.picked = picked;
    history.replaceState(null, '', addressOf(state));
    const side = document.getElementById('kc-side');
    side.innerHTML = sideHtml(state.part, state.picked);
    fillIcons(side);
    side.querySelector(focus)?.focus({ preventScroll: true });
    stageFrame().src = stageUrl(state);
}

// An option picked: focus kept on the option's control.
page.addEventListener('change', e => {
    const row = e.target.closest?.('#kc-side [data-option]');
    if (!row || !configurable.has(state.part.id)) return;
    const o = state.part.options.find(x => x.id === row.dataset.option);
    const v = o.onoff ? e.target.value : e.detail.value;
    const before = state.picked;
    repick(pickedOf(state.part, id => (id === o.id ? v : before[id])),
        `[data-option="${o.id}"] :is(hk-segmented button[aria-checked="true"], hk-switch button, [data-menu])`);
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
