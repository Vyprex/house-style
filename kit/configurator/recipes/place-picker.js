// A place picker, as the checks' page showed it: Label position, a setting stacked, at Bottom right
// and so off its default (Bottom centre), its name in the row's value and the reset arrow before it.
// No options on the stage. What it said is written under it; the six places and their keys are the
// kit's.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="hk-setting-row hk-stacked" style="max-width: 360px"><span class="hk-setting-label" id="app-place-name">Label position</span><hk-reset for="app-place"></hk-reset><span class="hk-setting-value"></span>
    <hk-place id="app-place" value="br" default="bc" aria-labelledby="app-place-name"></hk-place></div>`;
}

function setup(root, o, { said }) {
    root.querySelector('hk-place').addEventListener('change', e => { said.textContent = `Label position said change: ${e.detail?.value}`; });
}

export default { markup, setup };
