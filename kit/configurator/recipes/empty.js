// An empty list, as its card on the checks' page drew it: Downloads over its count, 0 at the grey
// line's size; the list's head row kept, Chapter and Size; where its rows would be, one centred line
// saying what would be there and how it gets there. No options on the stage: what the line says is
// the app's, and a button under it only where the how is one action (the list's Clear filters).

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-empty">
<div class="hk-list-title"><span class="hk-heading">Downloads</span><span class="hk-list-count" style="font-size: var(--type-secondary)">0</span></div>
<div class="hk-list" style="--hk-columns: 20px minmax(0, 1fr) 64px"><div class="hk-list-head"><span></span><span>Chapter</span><span class="hk-end">Size</span></div>
    <div class="hk-empty"><p>Nothing downloading: chapters you download wait here.</p></div></div>
</div>`;
}

export default { markup };
