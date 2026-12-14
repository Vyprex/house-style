// Tick boxes, as the checks' page showed them: one in each state, unticked, ticked and some of a
// set (aria-checked false, true, mixed). No options on the stage: where a tick box stands (in a
// chip, on a heading, on a picture) is shown by the parts that place it. A press ticks or unticks
// it, as the app's own code sets its state; a tick box is markup alone. Under them two with words
// of their own (.hk-tick-line, H9; Manhwara's library dialog), choices that go with an answer about
// to be confirmed: one to press, one greyed whose grey line says why.

const states = [['false', 'Pick'], ['true', 'Pick'], ['mixed', 'Pick all']];
const box = '<span class="hk-check hk-in-control" aria-hidden="true"><svg class="hk-icon hk-tick" data-icon="done"></svg></span>';

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-buttons">
${states.map(([checked, label]) => `    <button class="hk-check" role="checkbox" aria-checked="${checked}" aria-label="${label}"><svg class="hk-icon hk-tick" data-icon="done"></svg><svg class="hk-icon hk-some" data-icon="some"></svg></button>`).join('\n')}
    <span class="hk-note">off · on · some</span>
</div>
<div style="display: grid; gap: var(--space-3); max-width: 440px; margin-top: var(--space-5)">
    <button class="hk-tick-line" id="app-send-first" aria-pressed="true">${box}<span>Send the 12 changes waiting first</span></button>
    <button class="hk-tick-line" id="app-downloads-too" aria-pressed="false" aria-disabled="true">${box}<span>Delete the downloads too · 1.2 GB</span><span class="hk-note">Nothing is downloaded on this PC</span></button>
</div>`;
}

function setup(root, o, { said }) {
    for (const c of root.querySelectorAll('.hk-check:not(.hk-in-control)')) c.addEventListener('click', () => {
        c.setAttribute('aria-checked', c.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
        said.textContent = `The tick box said ${c.getAttribute('aria-checked') === 'true' ? 'ticked' : 'unticked'}`;
    });
    // A greyed line's press never reaches here: the kit stops a click on aria-disabled first (controls.js).
    for (const l of root.querySelectorAll('.hk-tick-line')) l.addEventListener('click', () => {
        l.setAttribute('aria-pressed', String(l.getAttribute('aria-pressed') !== 'true'));
        said.textContent = `${l.querySelector('.hk-check + span').textContent}: ${l.getAttribute('aria-pressed') === 'true' ? 'ticked' : 'unticked'}`;
    });
}

export default { markup, setup };
