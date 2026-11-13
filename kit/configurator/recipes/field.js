// A field, from the options picked (web/options.js, part `field`): typing words, a preset's name,
// wrong while empty or over 24 letters; or, with a number, the number field in its two places: a
// setting at 40 (a wait in ms, never empty, its reset arrow), and small in a row beside a small icon
// button (Manhwara's rating, 1–10 by ½, empty while unrated). What each said is written under them.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    if (o.number === 'on') return `<div class="hk-setting-row"><span class="hk-setting-label">Wait between pages</span>
    <hk-reset for="app-wait"></hk-reset><hk-number id="app-wait" min="0" max="5000" step="50" value="1500" default="500" unit=" ms" label="Wait between pages" required style="--hk-number-width: 96px"></hk-number>
</div>
<div class="hk-list" style="--hk-columns: minmax(0, 1fr) 56px 32px">
    <div class="hk-row"><span class="hk-row-main"><span class="hk-row-text"><span>Solo Leveling</span><span class="hk-secondary">Read to chapter 141</span></span></span>
        <hk-number class="small" min="1" max="10" step="0.5" value="8" placeholder="Rate" label="Rating"></hk-number>
        <button class="hk-icon-button small" aria-label="More actions"><svg class="hk-icon" data-icon="more"></svg></button></div>
    <div class="hk-row"><span class="hk-row-main"><span class="hk-row-text"><span>The Lantern Keeper</span><span class="hk-secondary">Not started</span></span></span>
        <hk-number class="small" min="1" max="10" step="0.5" placeholder="Rate" label="Rating"></hk-number>
        <button class="hk-icon-button small" aria-label="More actions"><svg class="hk-icon" data-icon="more"></svg></button></div>
</div>`;
    return `<hk-field id="app-name" default="Midnight Blue" style="max-width: 420px"><label>Name of the preset</label><div class="hk-field-row"><input value="My blue"><hk-reset for="app-name"></hk-reset><button class="hk-button" data-confirm>Rename</button></div></hk-field>`;
}

function setup(root, o, { said }) {
    const name = root.querySelector('hk-field');
    if (name) name.check = v => (!v.trim() ? 'A preset needs a name' : v.length > 24 ? `${v.length} letters: at most 24` : '');
    for (const type of ['change', 'confirm', 'leave']) root.addEventListener(type, e => {
        const v = e.detail?.value;
        said.textContent = `${e.target.getAttribute('label') ?? 'The field'} said ${type}: ${v === null ? 'empty' : v}`;
    });
}

export default { markup, setup };
