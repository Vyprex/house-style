// Tick boxes, as the checks' page showed them: one in each state, unticked, ticked and some of a
// set (aria-checked false, true, mixed). No options on the stage: where a tick box stands (in a
// chip, on a heading, on a picture) is shown by the parts that place it. A press ticks or unticks
// it, as the app's own code sets its state; a tick box is markup alone.

const states = [['false', 'Pick'], ['true', 'Pick'], ['mixed', 'Pick all']];

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-buttons">
${states.map(([checked, label]) => `    <button class="hk-check" role="checkbox" aria-checked="${checked}" aria-label="${label}"><svg class="hk-icon hk-tick" data-icon="done"></svg><svg class="hk-icon hk-some" data-icon="some"></svg></button>`).join('\n')}
    <span class="hk-note">off · on · some</span>
</div>`;
}

function setup(root, o, { said }) {
    for (const c of root.querySelectorAll('.hk-check')) c.addEventListener('click', () => {
        c.setAttribute('aria-checked', c.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
        said.textContent = `The tick box said ${c.getAttribute('aria-checked') === 'true' ? 'ticked' : 'unticked'}`;
    });
}

export default { markup, setup };
