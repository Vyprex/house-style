// One tooltip for the whole page. Anything with `data-tip` shows it, and an icon button or a sign
// on a picture its aria-label: after a moment under the pointer, at once on keyboard focus. It stands below what
// it names, above it where there is no room, and never off the window; a press, a scroll, Esc or
// the pointer leaving takes it away; the scroll that brings in a thing reached by a key, only until
// that scroll is over. A greyed action says why in its data-tip.

const delay = 500;
const tip = document.createElement('div');
tip.className = 'hk-tooltip';
tip.setAttribute('role', 'tooltip');
tip.id = 'hk-tooltip';
// In the top layer: an ordinary element, whatever its z-index, stands under an open menu or dialog,
// and a greyed item's reason falls on the menu itself (98 % hidden, measured 2026-11-09).
tip.popover = 'manual';
let shownFor = null, timer = 0;
// What a key put focus on, until the owner's next act: a scroll before that is the one focus brought.
let byKey = null;

// An icon alone, its words its aria-label: an icon button, and a sign on a picture (.hk-sign).
const iconOnly = '.hk-icon-button, .hk-icons > button, .hk-sign';
const textOf = el => el.getAttribute('data-tip') || (el.matches(iconOnly) ? el.getAttribute('aria-label') : '') || '';
const target = node => (node instanceof Element ? node.closest('[data-tip], .hk-icon-button[aria-label], .hk-icons > button[aria-label], .hk-sign[aria-label]') : null);

// What opened a menu or panel that is open: its tooltip would stand on the layer under it (H9). Read
// as it would show, so one opened by a key during the delay counts. A toggle (a row's sub-rows) is
// expanded with no aria-haspopup, and keeps its own.
const ownLayerOpen = '[aria-haspopup][aria-expanded="true"]';

function show(el) {
    const text = textOf(el);
    if (!text || el.matches(ownLayerOpen)) return;
    if (!tip.isConnected) document.body.append(tip);
    tip.textContent = text;
    // Shown anew each time, so it is the last in, over a menu opened since the last tooltip.
    if (tip.matches(':popover-open')) tip.hidePopover();
    tip.showPopover();
    tip.style.left = '0px'; tip.style.top = '0px';
    const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), gap = 6, edge = 8;
    const below = r.bottom + gap + t.height <= innerHeight - edge;
    tip.style.top = (below ? r.bottom + gap : Math.max(edge, r.top - gap - t.height)) + 'px';
    tip.style.left = Math.max(edge, Math.min(innerWidth - edge - t.width, r.left + r.width / 2 - t.width / 2)) + 'px';
    tip.classList.add('shown');
    el.setAttribute('aria-describedby', tip.id);
    shownFor = el;
}
function hide() {
    clearTimeout(timer);
    tip.classList.remove('shown');
    if (shownFor?.getAttribute('aria-describedby') === tip.id) shownFor.removeAttribute('aria-describedby');
    shownFor = null;
}

document.addEventListener('pointerover', e => {
    const el = target(e.target);
    if (el === shownFor) return;
    hide();
    if (el && e.pointerType !== 'touch') timer = setTimeout(() => show(el), delay);
});
document.addEventListener('pointerout', e => { if (shownFor && !shownFor.contains(e.relatedTarget)) hide(); else if (!shownFor) clearTimeout(timer); });
// Focus put back quietly (layers.js quietFocus) has no tooltip, as it has no ring. Asked once the act
// that moved the focus is done: a dialog opening focuses its first control before it is made quiet,
// and its × before what is past its head.
const focusedByKey = el => el.contains(document.activeElement) && el.matches(':focus-visible:not([data-hk-quiet])');
document.addEventListener('focusin', e => {
    const el = target(e.target);
    hide();
    if (el) queueMicrotask(() => { if (focusedByKey(el)) { byKey = el; show(el); } });
});
document.addEventListener('focusout', () => { byKey = null; hide(); });
document.addEventListener('pointerdown', hide, true);
document.addEventListener('scroll', hide, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && shownFor) hide(); }, true);
// A thing off the window reached by a key (H9; Manhwara's Latest titles): focus scrolls it in, and the
// scroll takes its tooltip away; over, it shows again where the thing now stands. A pointer resting on
// the page has by then been told of what the scroll brought under it (measured: before scrollend, at
// once or smooth, with no pointermove), whose tooltip is not waited for.
for (const act of ['keydown', 'pointerdown', 'pointermove', 'wheel']) document.addEventListener(act, () => { byKey = null; }, { capture: true, passive: true });
document.addEventListener('scrollend', e => {
    if (!byKey || !focusedByKey(byKey)) return;
    // Scrolled out of sight by the app instead: none.
    const r = byKey.getBoundingClientRect(), box = e.target instanceof Element ? e.target.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    if (r.bottom <= box.top || r.top >= box.bottom) return;
    clearTimeout(timer); show(byKey);
}, true);
