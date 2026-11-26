// The type, as its card on the checks' page drew it: each step of the scale named with its size and
// weight beside a line set in it, then two counts changing every 700 ms, one in figures of one width
// (.hk-figures) whose box holds still, one without whose box shifts. No options on the stage: the
// scale is the kit's. The heading is named 18, as kit.css sets it since 482d1bf (the card still says 16).

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-scale">
    <div><code>figure · 34 / 700</code><span class="hk-figure">1,250</span></div>
    <div><code>large · 26 / 700</code><span style="font: var(--weight-title) var(--type-large)/1.2 var(--font-display)">Choose a folder</span></div>
    <div><code>title · 26 / 650</code><span class="hk-title">Library</span></div>
    <div><code>heading · 18 / 600</code><span class="hk-heading">Reading</span></div>
    <div><code>body · 14 / 400</code><span>Delete 5 chapters</span></div>
    <div><code>secondary · 13 / 400</code><span class="hk-secondary">Chapter 56 · 3 h ago</span></div>
    <div><code>secondary, full ink</code><span class="hk-secondary hk-ink">Page 17 of 31</span></div>
    <div><code>small · 12 / 400</code><span class="hk-note">Waiting for the connection</span></div>
    <div><code>caption · 11 / 600</code><span style="font-size:var(--type-caption);font-weight:var(--weight-strong)">+12</span></div>
    <div><code>figures of one width</code><span class="app-counts"><span class="app-counter hk-figures" id="app-count-even">0</span><span class="hk-note">with <code>.hk-figures</code></span>
        <span class="app-counter" id="app-count-plain">0</span><span class="hk-note">without: the box shifts</span></span></div>
</div>`;
}

function setup(root) {
    const counts = [root.querySelector('#app-count-even'), root.querySelector('#app-count-plain')];
    let n = 0;
    // Kept to this stage: a stage drawn anew empties root, and the counts with it.
    const tick = setInterval(() => {
        if (!counts[0].isConnected) { clearInterval(tick); return; }
        n = (n * 7 + 13) % 1200;
        for (const c of counts) c.textContent = n.toLocaleString('en');
    }, 700);
}

export default { markup, setup };
