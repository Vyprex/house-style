// Moving around (INTERFACE.md): where each step in the browser's history was scrolled to and what
// its screen held, so Back, Forward and a reload return a screen to the place and the controls it
// was left with while a new screen opens fresh at the top. The browser's own memory of it is switched
// off: it keeps one place per address, not per step, restores before a screen is drawn tall enough
// to reach it, and gives a new screen whatever the last one was scrolled to. Taken from Manhwara's
// places.ts (H5, item 7), and what it grew after (H8): a step's visit state, a box's scroll, the
// wait for a screen still drawing. A behaviour, no look.
//
//   startPlaces('manhwara')          before the first screen is drawn, naming the app (its keys
//                                    in the tab's sessionStorage, for a reload)
//   stepTo(address)                  a new screen: a step of its own; then settle(0)
//   replaceWith(address)             a variant switched in place (a Settings tab, a list's view):
//                                    the same step, its place kept, nothing scrolled
//   stepBack(under)                  a screen's own Back button: one step back where the app made
//                                    the step shown, else a new step to the screen it belongs under
//                                    (false then: drawn as after stepTo); never out of the app
//   settle(placeOfStep())            on loading, and on each popstate (Back, Forward) once the
//                                    screen it names is drawn: put back and held while it arranges itself
//   currentStepKey()                 the step shown, which a screen takes as it is drawn, so what it
//                                    keeps as it is left goes to its own step
//   keepVisitState(slot, value), visitStateOf(slot), clearVisitState(slot)
//                                    what a screen holds by step (a filter, a search, rows opened),
//                                    the latest 100 steps'; each takes the step last, the shown one unsaid
//   keepBoxScroll(id, y), boxScrollOf(id), settleBox(el, y)
//                                    a box scrolling within the screen (a list of its own height): its
//                                    place by step, and put back and held as settle() does the page's
//   keepOwnPlace(p), ownPlaceOfStep()  a screen scrolling within a box of its own (a reader), its
//                                    place by step as it describes it, the latest 50 kept

/** Each step's place, by the key held in its history state; kept in the tab for a reload. */
const places = new Map();
const placesKept = 100;
/** The place of a screen that scrolls within a box of its own, by step: the latest steps' only. */
const ownPlaces = new Map();
const ownKept = 50;
/** What each step's screen holds, by step and then by the screen's own name for it (its slot). */
const visits = new Map();
const visitsKept = 100;
let storeKey = 'house.places', ownStoreKey = 'house.ownPlaces', visitStoreKey = 'house.visitStates';
/**
 * How long a place is held once the screen reaches it, in ms: at the top, `settleFor`, as a screen
 * reaches its height in a few frames; further down, `settleAfterReach` after it has grown tall
 * enough to be scrolled there, waited for up to `settleWait` (a list whose rows come from the
 * network: Manhwara's library let go after a second landed short, H8). Anything later is the screen
 * changing, not arriving.
 */
const settleFor = 1000;
const settleWait = 4000;
const settleAfterReach = 400;
/** How many places are being put back: the page's scroll meanwhile is the screen's arriving, not kept. */
let settling = 0;

const newKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const keyOf = state => (state && typeof state === 'object' && typeof state.place === 'string' ? state.place : null);
/** Kept as the latest, the oldest let go past `limit`. */
function keep(map, key, value, limit) {
    map.delete(key);
    map.set(key, value);
    while (map.size > limit) map.delete(map.keys().next().value);
}

/** The key of the step shown, given one if it has none: the first load, or an address typed. */
export function currentStepKey() {
    const known = keyOf(history.state);
    if (known) return known;
    const key = newKey();
    history.replaceState({ ...(history.state ?? {}), place: key }, '');
    return key;
}

/** Each kept from the tab's storage as it was left, what is not a pair of a key and a `fit` value dropped. */
function restore(map, key, fit) {
    try {
        const saved = JSON.parse(sessionStorage.getItem(key) ?? '[]');
        if (Array.isArray(saved)) for (const item of saved) if (Array.isArray(item) && typeof item[0] === 'string' && fit(item[1])) map.set(item[0], item[1]);
    } catch { /* storage unavailable or spoilt: places last this visit */ }
}
function store() {
    try {
        sessionStorage.setItem(storeKey, JSON.stringify([...places]));
        sessionStorage.setItem(ownStoreKey, JSON.stringify([...ownPlaces]));
        sessionStorage.setItem(visitStoreKey, JSON.stringify([...visits]));
    } catch { /* storage unavailable: a reload opens at the top */ }
}

/** Starts remembering, before the first screen is drawn; `app` names its keys in the tab's storage. */
export function startPlaces(app) {
    storeKey = `${app}.places`;
    ownStoreKey = `${app}.ownPlaces`;
    visitStoreKey = `${app}.visitStates`;
    history.scrollRestoration = 'manual';
    restore(places, storeKey, y => typeof y === 'number');
    restore(ownPlaces, ownStoreKey, () => true);
    restore(visits, visitStoreKey, v => v !== null && typeof v === 'object');
    addEventListener('scroll', () => { if (settling === 0) keep(places, currentStepKey(), scrollY, placesKept); }, { passive: true });
    // Kept as the tab is left or hidden: a phone's browser may end a hidden tab without a pagehide.
    addEventListener('pagehide', store);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') store(); });
}

/** Where the step shown was left by a screen scrolling within its own box; undefined for a new step. */
export function ownPlaceOfStep() {
    return ownPlaces.get(currentStepKey());
}

/** Keeps the place of a screen scrolling within its own box, for the step shown. */
export function keepOwnPlace(place) {
    keep(ownPlaces, currentStepKey(), place, ownKept);
}

/** What a step's screen kept under `slot` (the step shown unless named); undefined if nothing. */
export function visitStateOf(slot, step = currentStepKey()) {
    return visits.get(step)?.[slot];
}

/** Keeps what a step's screen holds under `slot`, for the step shown unless named. */
export function keepVisitState(slot, value, step = currentStepKey()) {
    keep(visits, step, { ...visits.get(step), [slot]: value }, visitsKept);
}

/** Lets go what a step's screen kept under `slot`: the screen as a new step would show it. */
export function clearVisitState(slot, step = currentStepKey()) {
    const held = visits.get(step);
    if (!held || !(slot in held)) return;
    const { [slot]: _, ...rest } = held;
    if (Object.keys(rest).length) keep(visits, step, rest, visitsKept);
    else visits.delete(step);
}

/** Where a box `id` of a step's screen was scrolled to; undefined if it was not. */
export function boxScrollOf(id, step = currentStepKey()) {
    const y = visitStateOf(`scroll:${id}`, step);
    return typeof y === 'number' && Number.isFinite(y) ? y : undefined;
}

/** Keeps where a box `id` of a step's screen is scrolled to. */
export function keepBoxScroll(id, y, step = currentStepKey()) {
    keepVisitState(`scroll:${id}`, y, step);
}

/**
 * A new screen: a step of its own, opening at the top; the one left keeps its place. The step
 * says the app made it (`stepped`), so the one before it is the app's too (stepBack).
 */
export function stepTo(address) {
    if (settling === 0) keep(places, currentStepKey(), scrollY, placesKept);
    history.pushState({ place: newKey(), stepped: true }, '', address);
}

/**
 * A screen's own Back button (INTERFACE.md, Moving around): one step back where the app made the
 * step shown, a step of its own before it; else (the screen opened by its address: a new tab, a
 * link from outside) a new step to `under`, the screen it belongs under, never out of the app.
 * True where it went back, the screen coming with the popstate; false where it stepped to `under`,
 * which the caller draws as after any stepTo.
 */
export function stepBack(under) {
    if (history.state?.stepped === true) { history.back(); return true; }
    stepTo(under);
    return false;
}

/** A variant switched: the same step, its place kept. */
export function replaceWith(address) {
    history.replaceState({ ...(history.state ?? {}), place: currentStepKey() }, '', address);
}

/** Where the step shown was left: on loading, and on Back or Forward before the screen is drawn. */
export function placeOfStep() {
    return places.get(currentStepKey()) ?? 0;
}

/**
 * Puts `el` (the page's scrolling root, or a box) at `y` and holds it there while what it holds
 * arranges itself; let go when the person scrolls, clicks or types in it (`on`), or once it has been
 * reached and held (above). The browser's scroll anchoring is off meanwhile: a row drawn above the
 * place would otherwise carry it down (Manhwara: Back to Home, left at 600 px, landed at 1693).
 * `reachedThen` once it can be scrolled there, `done` once let go.
 */
function hold(el, y, put, on, watched, done, reachedThen = () => {}) {
    el.style.overflowAnchor = 'none';
    const inputs = ['wheel', 'pointerdown', 'keydown', 'touchstart'];
    let timer = 0, reached = false, stopped = false;
    const apply = () => {
        if (stopped) return;
        put();
        if (!reached && (y <= 0 || el.scrollHeight - el.clientHeight >= y - 2)) {
            reached = true;
            clearTimeout(timer);
            timer = setTimeout(stop, y <= 0 ? settleFor : settleAfterReach);
            reachedThen();
        }
    };
    const grown = new ResizeObserver(apply);
    function stop() {
        if (stopped) return;
        stopped = true;
        grown.disconnect();
        clearTimeout(timer);
        for (const i of inputs) on.removeEventListener(i, stop, true);
        el.style.overflowAnchor = '';
        done();
    }
    timer = setTimeout(stop, y > 0 ? settleWait : settleFor);
    apply();
    for (const w of watched()) grown.observe(w);
    for (const i of inputs) on.addEventListener(i, stop, true);
    return { stop, grown, apply };
}

/**
 * Scrolls the page to `y` and holds it there while the screen arranges itself (above). Until the
 * screen is tall enough to reach `y`, the page's scroll is cut short of it, and is not kept as the
 * step's place; from then on it is, as at the top: a screen scrolled as it arrives keeps that place.
 * Returns what lets go.
 */
export function settle(y) {
    const root = document.scrollingElement;
    let short = y > 0;
    if (short) settling++;
    const reached = () => { if (short) { short = false; settling--; } };
    return hold(root, y, () => scrollTo(0, y), window, () => [root, document.body].filter(Boolean), reached, reached).stop;
}

/**
 * Scrolls a box `el` to `y` and holds it there while its rows come (above), each row written in
 * watched as it grows; `done` once let go, after which its own scroll is the person's again.
 * Returns what lets go.
 */
export function settleBox(el, y, done = () => {}) {
    let rows = null;
    const h = hold(el, y, () => { el.scrollTop = y; }, el, () => [el, ...el.children], () => { rows?.disconnect(); done(); });
    rows = new MutationObserver(() => { for (const c of el.children) h.grown.observe(c); h.apply(); });
    rows.observe(el, { childList: true, subtree: true });
    return h.stop;
}
