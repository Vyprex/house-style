// A colour, as the checks' page showed it: the accent as a setting, its square, hue and typed value
// in its row, the reset arrow after it bringing back the shipped accent. No options on the stage.
// What it said at a drag's end, or brought back by the arrow, is written under it (a hex typed says
// input alone, as it goes); picking is the kit's.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="hk-setting-row" style="align-items: start; max-width: 360px"><hk-color id="app-accent" label="Accent" value="#6e9be8" default="#6e9be8" style="flex: 1"></hk-color><hk-reset for="app-accent"></hk-reset></div>`;
}

function setup(root, o, { said }) {
    root.querySelector('hk-color').addEventListener('change', e => { said.textContent = `The accent said change: ${e.detail?.value}`; });
}

export default { markup, setup };
