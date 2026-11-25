// The trial, kept as the record: since 11-25 the kit unfolds by FLIP itself (picks.js, closing by
// margin), and this file run in a page holding it moves the rows twice.
// A row's sub-rows unfolded by FLIP (H7 item C, concept.md picks 5), not in the kit: the layout
// changed once, at the press; then only the rows in the window move, by translate (the
// compositor's), and the sub-rows' box is revealed by a clip, top down. Closing runs it back, the
// box kept shown (the group's data-folding, which the page's CSS shows it by) until the rows have
// slid up, then closed at once. Run in a page holding the kit, after picks.js (both listen on the
// document in the capture phase, picks.js first, so the toggle is turned already). Read by
// unfold.mjs (its flip way) and by flip.html (the owner's look); the time read at each press, so
// the look's slower setting holds.
{
    // The kit's fade off; a folding group's sub-rows and its row's ground kept until the fold ends.
    const style = document.createElement('style');
    style.textContent = `.hk-row-group[data-hk-unfolding] > .hk-sub-rows { animation: none; }
        /* Its own display kept (a box that scrolls is a flex column): as a block its area grows to
           all its rows, the bar finds nothing to scroll and hides, and that hidden, read by the
           kit's :has(... :not([hidden])) rules, restyles the whole list (flip-trace.mjs). */
        .hk-row-group[data-folding] > .hk-sub-rows { display: block; }
        .hk-row-group:is([data-folding], [data-folded]) > .hk-sub-rows.hk-scroll { display: flex; }
        .hk-row-group[data-folding] > .hk-row { background: var(--surface-low); }
        /* close 'flip': the box out of the flow, pinned where it was (the group its containing
           block, and not paint-contained, which would clip it, while it folds). */
        .hk-row-group[data-folded] { position: relative; content-visibility: visible; }
        .hk-row-group[data-folded] > .hk-row { background: var(--surface-low); }
        .hk-row-group[data-folded] > .hk-sub-rows:not(.hk-scroll) { display: block; }
        .hk-row-group[data-folded] > .hk-sub-rows { position: absolute; margin: 0;
            top: var(--fold-top); left: var(--fold-left); width: var(--fold-width); height: var(--fold-height); }`;
    document.head.append(style);
    // A fold under way, its animations, so a press on the group again ends it first.
    const folds = new WeakMap();
    const folded = group => { for (const a of folds.get(group) ?? []) a.cancel(); folds.delete(group);
        group.removeAttribute('data-folded'); group.removeAttribute('data-folding'); group.style.marginBottom = '';
        for (const k of ['top', 'left', 'width', 'height']) group.style.removeProperty('--fold-' + k); };
    const root = getComputedStyle(document.documentElement);
    // Variants (unfold.mjs sets globalThis.FLIP before): reveal 'clip' (the box uncovered top down)
    // or 'fade' (its opacity, rule 2's own list); close 'slide' (run back, the layout changed at its
    // end), 'flip' (the layout changed at the press, then the rows slid up from where they were) or
    // 'none' (at once).
    // 'still' (flip-trace.mjs's probes): closing 'margin' with the rows not moved ('rows') or the box
    // not uncovered ('box').
    const { reveal = 'clip', close = 'slide', still } = globalThis.FLIP ?? {};
    const shows = reveal === 'clip' ? ['inset(0 0 100% 0)', 'inset(0 0 0 0)'] : [0, 1], prop = reveal === 'clip' ? 'clipPath' : 'opacity';
    // The group's following rows from the window's top down to its foot and past it by 'extra'.
    const shown = (group, extra) => { const out = []; for (let n = group.nextElementSibling; n; n = n.nextElementSibling) {
        const r = n.getBoundingClientRect(); if (r.top > innerHeight + extra) break; if (r.bottom > 0) out.push(n); } return out; };
    const room = box => { const s = getComputedStyle(box); return box.getBoundingClientRect().height + parseFloat(s.marginTop) + parseFloat(s.marginBottom); };
    document.addEventListener('click', e => {
        const t = e.target instanceof Element && e.target.closest('#stage .hk-row-toggle'); if (!t) return;
        const group = t.closest('.hk-row-group'), box = group.querySelector(':scope > .hk-sub-rows');
        if (!box) return;
        // data-open set now, as picks.js's observer will after this task: the box measured shown.
        const open = t.getAttribute('aria-expanded') === 'true';
        group.toggleAttribute('data-open', open);
        const timing = { duration: parseFloat(root.getPropertyValue('--motion')) || 240, easing: root.getPropertyValue('--ease').trim() || 'ease' };
        if (folds.has(group)) folded(group);
        if (open) {
            const h = room(box);
            for (const r of shown(group, 0)) r.animate({ translate: ['0 ' + -h + 'px', '0 0'] }, timing);
            box.animate({ [prop]: shows }, timing);
        } else if (close === 'slide') {
            group.setAttribute('data-folding', '');
            const h = room(box), all = shown(group, h).map(r => r.animate({ translate: ['0 0', '0 ' + -h + 'px'] }, { ...timing, fill: 'forwards' }));
            all.push(box.animate({ [prop]: [...shows].reverse() }, { ...timing, fill: 'forwards' }));
            Promise.all(all.map(a => a.finished)).then(() => { group.removeAttribute('data-folding'); for (const a of all) a.cancel(); }, () => {});
        } else if (close === 'flip') {
            // First: where the box and the rows are, the box still in the flow.
            group.setAttribute('data-folding', '');
            const g = group.getBoundingClientRect(), b = box.getBoundingClientRect(), h = room(box), rows = shown(group, h);
            // Last: the box pinned where it was, out of the flow; the list laid out once, at the press.
            for (const [k, v] of [['top', b.top - g.top - group.clientTop], ['left', b.left - g.left - group.clientLeft], ['width', b.width], ['height', b.height]])
                group.style.setProperty('--fold-' + k, v + 'px');
            group.setAttribute('data-folded', ''); group.removeAttribute('data-folding');
            // Invert and play: the rows from where they were up to their place, the box uncovered
            // away bottom up with them; at its end only the pinned box goes.
            const all = rows.map(r => r.animate({ translate: ['0 ' + h + 'px', '0 0'] }, timing));
            const clip = box.animate({ [prop]: [...shows].reverse() }, { ...timing, fill: 'forwards' });
            folds.set(group, [...all, clip]);
            clip.finished.then(() => { if (folds.get(group)?.includes(clip)) folded(group); }, () => {});
        } else if (close === 'margin') {
            // The box kept in the flow and the group's room taken back by a margin of minus its
            // height: the rows below laid out once, at the press, and the group not changed (its
            // containment, its place); at the end the box and the margin go together, so nothing
            // below moves.
            group.setAttribute('data-folding', '');
            const h = room(box), rows = shown(group, h);
            group.style.marginBottom = parseFloat(getComputedStyle(group).marginBottom) - h + 'px';
            const all = still === 'rows' ? [] : rows.map(r => r.animate({ translate: ['0 ' + h + 'px', '0 0'] }, timing));
            const clip = box.animate(still === 'box' ? { [prop]: [shows[1], shows[1]] } : { [prop]: [...shows].reverse() }, { ...timing, fill: 'forwards' });
            folds.set(group, [...all, clip]);
            clip.finished.then(() => { if (folds.get(group)?.includes(clip)) folded(group); }, () => {});
        }
    }, true);
}
