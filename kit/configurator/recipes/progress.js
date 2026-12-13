// Progress, as the checks' page showed it: a bar with its figures, a bar halted (amber, where it
// stopped) with why; then a ring, a ring halted and a ranked bar (nothing behind it); then small rings
// in lines of words, grey and amber with them (Agora's limits, H9). No options on
// the stage: a bar in a row's cell or along a button's foot is shown by the parts that place it.
// Nothing here is pressed; the app sets each one's --value, or the ring's value. The ranked bar takes its
// share of the box it is in, so its own width is never set; the box's width is the app's, 120 here
// by a rule of the stage's (.app-rank), never in the markup to copy (the owner, 11-27).

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div style="display: grid; gap: var(--space-3); max-width: 360px">
<div class="app-buttons" style="flex-wrap: nowrap"><span class="hk-progress"><span style="--value: .42"></span></span><span class="hk-secondary hk-figures">42%</span></div>
<div class="app-buttons" style="flex-wrap: nowrap"><span class="hk-progress halted"><span style="--value: .7"></span></span><span class="hk-note" style="color: var(--warn)">Stopped: the disk is full</span></div>
<div class="app-buttons"><hk-ring value="0.65"></hk-ring><hk-ring value="0.3" halted></hk-ring><span class="app-rank"><span class="hk-rank" style="--value: .5"></span></span><span class="hk-note">ring · halted · ranked bar</span></div>
<div class="app-buttons"><span class="hk-note"><hk-ring class="small" value="0.4"></hk-ring> 40 of 100 requests this hour</span><span class="hk-note" style="color: var(--warn)"><hk-ring class="small" value="0.92" halted></hk-ring> 92 of 100: slowing down</span></div>
</div>`;
}

export default { markup };
