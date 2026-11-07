// A list's columns as it narrows (INTERFACE.md, *A list of things*): what gives way, in order —
// the title's room past its longest title; the other columns, to their floors; the gap between
// columns, to 12; the title, to its floor (200 px, or its longest title where that is shorter);
// then a column hides, in the order of importance the app gives them, the least important first,
// and the order starts again on the columns left, so the gaps and the title take back its room
// first. The title never hides, and goes below its floor only once nothing that can hide is left.
// CSS cannot know when floors stop fitting, nor how long the titles are, so this measures it.
//
// The app writes the title's track var(--hk-title) in the list's --hk-columns, set on the list
// itself (kit.css), and every other track minmax(its floor, its width) or a length, in px; it
// marks each column that may hide on its name and on its cells: data-hk-hide="1" for the first to
// hide, "2" the next, and so on (up to 6). This writes on the list --hk-gap-shown, the gap in use,
// and --hk-columns-shown, its columns as shown; data-hk-hiding names the ranks hidden, and
// data-hk-squeezed says the title is below its floor. Every list on the page (hk-picks, .hk-list)
// is fitted again when its width changes; its titles are measured again when rows are written into
// it and when fonts load. An app that changes a list's --hk-columns without writing rows calls
// fitColumns(list).

const lists = 'hk-picks, .hk-list';
const ownedBy = list => e => e.closest(lists) === list;
/** The gap's floor. */
const leastGap = 12;

/** A grid template split into its tracks: at spaces outside parentheses. */
function tracksOf(template) {
    const out = [];
    let depth = 0, track = '';
    for (const c of template.trim()) {
        if (c === '(') depth++;
        else if (c === ')') depth--;
        if (depth === 0 && /\s/.test(c)) { if (track) out.push(track); track = ''; } else track += c;
    }
    if (track) out.push(track);
    return out;
}

/** A track's floor in px: minmax(floor, width)'s first, or the length itself. */
const floorOf = track => parseFloat(/^minmax\((.*),.*\)$/.exec(track)?.[1] ?? track) || 0;

/**
 * How wide the title's cell must be for the longest title in the list's rows: from the cell's start
 * to the furthest end of its words and pictures, whether or not they are cut now. 0 with no rows.
 */
function longestTitle(list, at) {
    const range = document.createRange();
    let most = 0;
    for (const row of list.querySelectorAll('.hk-row')) {
        const cell = row.children[at];
        if (!cell || !ownedBy(list)(row)) continue;
        const start = cell.getBoundingClientRect().left;
        const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
            let end;
            if (n.nodeType === Node.TEXT_NODE) {
                if (!n.data.trim()) continue;
                range.selectNodeContents(n);
                end = range.getBoundingClientRect().right;
            } else if (n.matches('img, svg, .hk-picture')) end = n.getBoundingClientRect().right;
            else continue;
            most = Math.max(most, end - start);
        }
    }
    return Math.ceil(most);
}

/** Each list's longest title, kept between resizes. */
const longest = new WeakMap();

/** Fits a list's columns to its width; `measure` measures its titles again. */
export function fitColumns(list, measure = false) {
    if (!list.isConnected || list.getBoundingClientRect().width === 0) return;
    const row = [...list.querySelectorAll('.hk-list-head, .hk-row')].find(ownedBy(list));
    // Read before anything is written, so the list is laid out once.
    const rs = row && getComputedStyle(row);
    const room = row ? row.clientWidth - parseFloat(rs.paddingLeft) - parseFloat(rs.paddingRight) : 0;
    const set = (name, value) => (value === undefined ? list.style.removeProperty(name) : list.style.setProperty(name, value));
    set('--hk-gap-shown'); set('--hk-columns-shown');
    delete list.dataset.hkHiding;
    list.removeAttribute('data-hk-squeezed');
    if (!row) return;
    const ls = getComputedStyle(list);
    const tracks = tracksOf(ls.getPropertyValue('--hk-columns'));
    const title = tracks.indexOf(ls.getPropertyValue('--hk-title').trim());
    if (title < 0) return;
    if (measure || !longest.has(list)) longest.set(list, longestTitle(list, title));
    const words = longest.get(list);
    const rankOf = i => row.children[i]?.dataset.hkHide;
    const order = [...new Set([...list.querySelectorAll('[data-hk-hide]')].filter(ownedBy(list)).map(e => e.dataset.hkHide))].sort((a, b) => a - b);
    const mostGap = parseFloat(ls.getPropertyValue('--hk-gap')) || leastGap;
    const least = Math.min(leastGap, mostGap);
    const floorWritten = parseFloat(ls.getPropertyValue('--hk-title-floor')) || 200;
    // The title's track for its longest title, at a gap: its cell's margins follow the gap where a
    // tick box or a toggle stands before it (kit.css), read on a row as the titles were. Rows not yet measured:
    // the floor.
    const titleCell = ([...list.querySelectorAll('.hk-row')].find(ownedBy(list)) ?? row).children[title];
    const needAt = gap => {
        if (!words) return floorWritten;
        set('--hk-gap-shown', gap + 'px');
        const c = getComputedStyle(titleCell);
        return words + parseFloat(c.marginLeft) + parseFloat(c.marginRight);
    };
    for (let n = 0; ; n++) {
        const hidden = order.slice(0, n);
        const shown = tracks.map((_, i) => i).filter(i => !hidden.includes(rankOf(i)));
        const floors = shown.filter(i => i !== title).reduce((sum, i) => sum + floorOf(tracks[i]), 0);
        const total = (gap, titleWidth) => floors + titleWidth + (shown.length - 1) * gap;
        const write = (gap, titleTrack, atFloors) => {
            set('--hk-gap-shown', gap + 'px');
            set('--hk-columns-shown', shown.map(i => (i === title ? titleTrack : atFloors ? floorOf(tracks[i]) + 'px' : tracks[i])).join(' '));
            if (hidden.length) list.dataset.hkHiding = hidden.join(' ');
        };
        const wide = needAt(mostGap), close = needAt(least);
        // The columns between their floors and widths, the title past its longest title.
        if (total(mostGap, wide) <= room) return write(mostGap, `minmax(${wide}px, 1fr)`, false);
        // The columns at their floors, the gap between 12 and the list's own (the total is a line in it).
        if (total(least, close) <= room) {
            const a = total(least, close), b = total(mostGap, wide);
            const gap = Math.floor((least + (room - a) * (mostGap - least) / (b - a)) * 100) / 100;
            return write(gap, `minmax(${needAt(gap)}px, 1fr)`, false);
        }
        // The gap at 12, the title between its floor and its longest title.
        const floor = Math.min(floorWritten, close);
        if (total(least, floor) <= room) return write(least, `minmax(${floor}px, 1fr)`, true);
        if (n === order.length) {
            write(least, 'minmax(0, 1fr)', true);
            list.setAttribute('data-hk-squeezed', '');
            return;
        }
    }
}

const watched = new WeakSet();
const resized = new ResizeObserver(entries => { for (const e of entries) fitColumns(e.target); });
function watchAll() {
    for (const list of document.querySelectorAll(lists)) if (!watched.has(list)) { watched.add(list); resized.observe(list); }
}
// Rows written into a list: its titles measured and the list fitted again (a new list is fitted by
// its first resize).
const written = new MutationObserver(records => {
    watchAll();
    const touched = new Set();
    for (const r of records) {
        const list = (r.target instanceof Element ? r.target : r.target.parentElement)?.closest(lists);
        if (list && watched.has(list)) touched.add(list);
    }
    for (const list of touched) fitColumns(list, true);
});
// Fonts loaded: every title measured again, in the font it is drawn in.
const remeasure = () => { for (const list of document.querySelectorAll(lists)) if (watched.has(list)) fitColumns(list, true); };
function start() {
    watchAll();
    written.observe(document.documentElement, { childList: true, subtree: true });
    document.fonts?.addEventListener('loadingdone', remeasure);
    document.fonts?.ready.then(remeasure);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
