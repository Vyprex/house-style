// What a list's columns should be at a width, by INTERFACE.md's order (*A list of things*), worked
// out from the floors alone, apart from columns.js: the title's room past its longest title gives
// way first, then the columns to their floors; the gap towards 12, only as far as that brings whole
// a title cut at the written gap; the title to its floor (200, or its longest title where that is
// shorter); the gap to 12, so the title keeps its floor; then the next rank hides and the order
// starts again.

/**
 * `room` the row's width inside its padding; `columns` the tracks but the title, each { floor,
 * rank } (no rank: it never hides); `words` how wide the title's cell must be for each title (or
 * one number, the longest); `lead` the space a tick box or a toggle keeps before the title (its
 * cell's margin is lead − the gap), null with neither; `most` the list's own gap. Returns how many
 * ranks hide, the gap, the least the title's track may be, which title is whole that would be cut
 * at the written gap (`whole`, its width, or null), and which stage of the order the list is in:
 * widths (every title whole at the written gap), gap (narrowed to bring a title whole), title (a
 * title cut, the gap as written), floor (narrowed for the title's floor), squeezed.
 */
export function expectedFit({ room, columns, words, lead = null, floor = 200, most = 12 }) {
    const least = Math.min(12, most);
    const titles = [].concat(words).sort((a, b) => b - a);
    const need = (w, gap) => w + (lead === null ? 0 : lead - gap);
    const ranks = [...new Set(columns.map(c => c.rank).filter(r => r !== undefined))].sort((a, b) => a - b);
    for (let n = 0; ; n++) {
        const kept = columns.filter(c => !ranks.slice(0, n).includes(c.rank));
        const floors = kept.reduce((sum, c) => sum + c.floor, 0);
        // The title's track at a gap, every other column at its floor.
        const titleRoom = gap => room - floors - kept.length * gap;
        if (need(titles[0], most) <= titleRoom(most)) return { hidden: n, gap: most, title: need(titles[0], most), whole: null, stage: 'widths' };
        const f = Math.min(floor, need(titles[0], least));
        if (f <= titleRoom(least)) {
            // The gap where the title's track is `t` (fixed), or where a title's need meets it (the
            // margin falling as the gap grows: floors + w + lead − gap + kept·gap = room).
            const gapFor = t => (room - floors - t) / kept.length;
            const gapWhole = w => lead === null ? gapFor(w) : (room - floors - w - lead) / (kept.length - 1);
            const whole = titles.find(w => need(w, most) > titleRoom(most) && need(w, least) <= titleRoom(least)) ?? null;
            let gap = most, stage = 'title';
            if (titleRoom(most) < f) { gap = gapFor(f); stage = 'floor'; }
            if (whole !== null && gapWhole(whole) < gap) { gap = gapWhole(whole); stage = 'gap'; }
            return { hidden: n, gap, title: Math.max(f, whole === null ? 0 : need(whole, gap)), whole, stage };
        }
        if (n === ranks.length) return { hidden: n, gap: least, title: 0, whole: null, stage: 'squeezed' };
    }
}

/**
 * Page-side source of a function (list, at) → how wide the title's cell must be for each title,
 * one width a row: each row's title cell copied at max-content beside the page, outside every list,
 * so the kit's scripts see nothing written into one.
 */
export const wordsJs = `((list, at) => {
    const box = document.createElement('div'); box.className = 'hk-row'; box.style.cssText = 'position: absolute; left: 0; top: 0; display: block; visibility: hidden; height: auto';
    document.body.append(box);
    const widths = [];
    for (const row of list.querySelectorAll('.hk-row')) {
        if (row.closest('hk-picks, .hk-list') !== list) continue;
        const c = row.children[at].cloneNode(true); c.style.cssText += '; width: max-content; max-width: none; margin: 0';
        box.replaceChildren(c); widths.push(c.getBoundingClientRect().width);
    }
    box.remove(); return widths; })`;
