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
        .hk-row-group[data-folding] > .hk-sub-rows { display: block; }
        .hk-row-group[data-folding] > .hk-row { background: var(--surface-low); }`;
    document.head.append(style);
    const root = getComputedStyle(document.documentElement);
    // Variants (unfold.mjs sets globalThis.FLIP before): reveal 'clip' (the box uncovered top down)
    // or 'fade' (its opacity, rule 2's own list); close 'slide' (run back) or 'none' (at once).
    const { reveal = 'clip', close = 'slide' } = globalThis.FLIP ?? {};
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
        if (open) {
            const h = room(box);
            for (const r of shown(group, 0)) r.animate({ translate: ['0 ' + -h + 'px', '0 0'] }, timing);
            box.animate({ [prop]: shows }, timing);
        } else if (close === 'slide') {
            group.setAttribute('data-folding', '');
            const h = room(box), all = shown(group, h).map(r => r.animate({ translate: ['0 0', '0 ' + -h + 'px'] }, { ...timing, fill: 'forwards' }));
            all.push(box.animate({ [prop]: [...shows].reverse() }, { ...timing, fill: 'forwards' }));
            Promise.all(all.map(a => a.finished)).then(() => { group.removeAttribute('data-folding'); for (const a of all) a.cancel(); }, () => {});
        }
    }, true);
}
