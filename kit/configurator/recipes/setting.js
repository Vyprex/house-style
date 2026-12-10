// A setting, from the options picked (web/options.js, part `setting`): three of Manhwara's reader
// panel, 360 wide. Beside, as the kit's row stands, the name at the start and the control at the
// end, its reset arrow before it; stacked, the name over the control at the whole width, the arrow
// at the name line's end, and the slider's value and arrow there too, its bar the row's whole width;
// the value in words of the row's own (the cache kept now) follows the name. A switch stays
// beside either way, as Manhwara's does. The gap starts off its default, so its arrow shows. What
// each said is written under them.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    const stacked = o.stacked === 'on', row = `hk-setting-row${stacked ? ' hk-stacked' : ''}`;
    const kept = '1.2 GB kept now';
    return `<div style="display: grid; gap: var(--space-4); max-width: 360px">
<div class="hk-setting-row"><span class="hk-setting-label">Hide the cursor</span>
    <hk-reset for="app-cursor"></hk-reset><hk-switch id="app-cursor" label="Hide the cursor" default="off"></hk-switch></div>
<div class="${row}"><span class="hk-setting-label" id="app-gap-name">Gap between pages</span>
    <hk-reset for="app-gap"></hk-reset><hk-segmented id="app-gap" value="24" default="8" aria-labelledby="app-gap-name"><button data-value="0">None</button><button data-value="8">Small</button><button data-value="24">Large</button></hk-segmented></div>
<div class="${row}">${stacked
        ? `<span class="hk-setting-label">Kept up to</span><span class="hk-setting-value">${kept}</span>`
        : `<span class="hk-setting-label">Kept up to<span class="hk-note">${kept}</span></span>`}
    <hk-slider min="1" max="10" step="1" value="2" default="2" unit=" GB" label="Kept up to"${stacked ? '' : ' style="flex: 1"'}></hk-slider></div>
</div>`;
}

function setup(root, o, { said }) {
    root.addEventListener('change', e => {
        const name = e.target.getAttribute('label') ?? root.querySelector(`#${e.target.getAttribute('aria-labelledby')}`)?.textContent ?? 'The setting';
        said.textContent = `${name} said change: ${e.detail?.value}`;
    });
}

export default { markup, setup };
