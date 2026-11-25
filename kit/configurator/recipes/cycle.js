// A cycle button, as the checks' page showed it: two settings in their rows, each pressed to the
// next of its modes; the first with a default to return to, so its reset arrow shows once off it,
// the second with none worth returning to, so no arrow. No options on the stage. What each said is
// written under them; cycling is the kit's.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div style="display: grid; gap: var(--space-4); max-width: 360px">
<div class="hk-setting-row"><span class="hk-setting-label">Push to talk</span>
    <hk-reset for="app-key"></hk-reset><hk-cycle id="app-key" modes="Hold|Toggle" value="Hold" default="Hold" label="Push to talk"></hk-cycle></div>
<div class="hk-setting-row"><span class="hk-setting-label">Settings shown</span>
    <hk-cycle modes="Simple|Expert" value="Simple" label="Settings shown"></hk-cycle></div>
</div>`;
}

function setup(root, o, { said }) {
    root.addEventListener('change', e => { said.textContent = `${e.target.getAttribute('label')} said change: ${e.detail?.value}`; });
}

export default { markup, setup };
