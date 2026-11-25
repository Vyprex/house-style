// A switch, as the checks' page showed it: a setting of Manhwara's library in its row, the name at
// the start, the switch at the end, on and so off its default, its reset arrow before it. No options
// on the stage. What the switch said is written under it; switching is the kit's.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="hk-setting-row" style="max-width: 360px"><span class="hk-setting-label">Only series I'm caught up on</span>
    <hk-reset for="app-caught"></hk-reset><hk-switch id="app-caught" label="Only series I'm caught up on" default="off" checked></hk-switch></div>`;
}

function setup(root, o, { said }) {
    root.querySelector('hk-switch').addEventListener('change', e => { said.textContent = `The switch said change: ${e.detail?.value}`; });
}

export default { markup, setup };
