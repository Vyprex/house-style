// Progress, as the checks' page showed it: a bar with its figures, a bar halted (amber, where it
// stopped) with why; then a ring, a ring halted and a ranked bar (nothing behind it). No options on
// the stage: a bar in a row's cell or along a button's foot is shown by the parts that place it.
// Nothing here is pressed; the app sets each one's --value, or the ring's value. The ranked bar takes its
// share of the room it is given (120 here), so its own width is never set (the checks' page sets it,
// drawing the bar whole whatever its value).

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div style="display: grid; gap: var(--space-3); max-width: 360px">
<div class="app-buttons" style="flex-wrap: nowrap"><span class="hk-progress"><span style="--value: .42"></span></span><span class="hk-secondary hk-figures">42%</span></div>
<div class="app-buttons" style="flex-wrap: nowrap"><span class="hk-progress halted"><span style="--value: .7"></span></span><span class="hk-note" style="color: var(--warn)">Stopped: the disk is full</span></div>
<div class="app-buttons"><hk-ring value="0.65"></hk-ring><hk-ring value="0.3" halted></hk-ring><span style="width: 120px"><span class="hk-rank" style="--value: .5"></span></span><span class="hk-note">ring · halted · ranked bar</span></div>
</div>`;
}

export default { markup };
