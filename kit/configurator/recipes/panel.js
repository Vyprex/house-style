// A panel, as the checks' page showed it: Filters, its button with the filter sign and the opens-here
// arrow, opening a panel that holds the Status chips, Reading pressed. It holds anything, applying at
// once, and a press inside it leaves it open. No options on the stage: what a panel holds is the
// app's. What it said is written under the button.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<button class="hk-button" data-menu="app-filters"><svg class="hk-icon" data-icon="filter"></svg>Filters<svg class="hk-icon" data-icon="opens-here"></svg></button>
<hk-popover id="app-filters" label="Filters">
    <div class="app-filters"><span class="hk-heading">Status</span>
        <hk-chips><button data-value="reading" aria-pressed="true">Reading</button><button data-value="planning">Planning</button><button data-value="paused">Paused</button></hk-chips></div>
</hk-popover>`;
}

function setup(root, o, { said }) {
    const panel = root.querySelector('#app-filters');
    panel.addEventListener('change', e => { if (e.target.matches('hk-chips')) said.textContent = `The chips said change: ${[e.detail?.value].flat().join(', ')}`; });
    panel.addEventListener('leave', e => { said.textContent = `The panel said leave: ${e.detail?.value}`; });
}

export default { markup, setup };
