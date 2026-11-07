// What a list's columns should be at a width, by INTERFACE.md's order (*A list of things*), worked
// out from the floors alone, apart from columns.js: the title's room past its longest title gives
// way first, then the columns to their floors, the gap to 12, the title to its floor (200, or its
// longest title where that is shorter); then the next rank hides and the order starts again.

/**
 * `room` the row's width inside its padding; `columns` the tracks but the title, each { floor,
 * rank } (no rank: it never hides); `words` how wide the title's cell must be for its longest
 * title; `lead` the space a tick box keeps before the title (its cell's margin is lead − the gap),
 * null with no tick box; `most` the list's own gap. Returns how many ranks hide, the gap, the least
 * the title's track may be, and which stage of the order the list is in.
 */
export function expectedFit({ room, columns, words, lead = null, floor = 200, most = 12 }) {
    const least = Math.min(12, most);
    const need = gap => words + (lead === null ? 0 : lead - gap);
    const ranks = [...new Set(columns.map(c => c.rank).filter(r => r !== undefined))].sort((a, b) => a - b);
    for (let n = 0; ; n++) {
        const kept = columns.filter(c => !ranks.slice(0, n).includes(c.rank));
        const floors = kept.reduce((sum, c) => sum + c.floor, 0);
        const total = (gap, title) => floors + title + kept.length * gap;
        if (total(most, need(most)) <= room) return { hidden: n, gap: most, title: need(most), stage: 'widths' };
        if (total(least, need(least)) <= room) {
            // floors + words + lead − gap + kept·gap = room, or without a tick box floors + words + kept·gap
            const gap = (room - floors - words - (lead ?? 0)) / (kept.length - (lead === null ? 0 : 1));
            return { hidden: n, gap, title: need(gap), stage: 'gap' };
        }
        const f = Math.min(floor, need(least));
        if (total(least, f) <= room) return { hidden: n, gap: least, title: f, stage: 'title' };
        if (n === ranks.length) return { hidden: n, gap: least, title: 0, stage: 'squeezed' };
    }
}

/**
 * Page-side source of a function (list, at) → how wide the title's cell must be for its longest
 * title: each row's title cell copied at max-content beside the page, outside every list, so the
 * kit's scripts see nothing written into one.
 */
export const wordsJs = `((list, at) => {
    const box = document.createElement('div'); box.className = 'hk-row'; box.style.cssText = 'position: absolute; left: 0; top: 0; display: block; visibility: hidden; height: auto';
    document.body.append(box);
    let most = 0;
    for (const row of list.querySelectorAll('.hk-row')) {
        if (row.closest('hk-picks, .hk-list') !== list) continue;
        const c = row.children[at].cloneNode(true); c.style.cssText += '; width: max-content; max-width: none; margin: 0';
        box.replaceChildren(c); most = Math.max(most, c.getBoundingClientRect().width);
    }
    box.remove(); return most; })`;
