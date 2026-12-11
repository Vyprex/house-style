// A group of settings, as the checks' page showed it: Strip on a page (the stage's ground, the
// page's), its pills, a field and a switch; the same group in a panel (.hk-in-layer), on the ground
// the checks' page drew it on (its card's, --surface-low); and Home's shelves in a group, each row
// moved by its handle or its ↑ ↓ and shown or not by its switch, a shelf switched off keeping its place, then
// Larger covers; Restore at its heading's end while the shelves differ from how they came, putting
// them back. No options on the stage. A move rewrites the rows in their new order, as an app
// writes them; what each said is written under them.

const shelves = [['continue', 'Continue reading', true], ['new', 'New chapters', true], ['popular', 'Popular this week', false], ['added', 'Recently added', true]];

/** Strip's rows; `at` tells one group's ids from the other's, `cursor` adds Hide the cursor. */
const strip = (at, cursor) => `
    <h3 class="hk-setting-group-head" id="app-${at}-head"><svg class="hk-icon" data-icon="view-rows"></svg>Strip</h3>
    <div class="hk-setting-row hk-stacked"><span class="hk-setting-label" id="app-${at}-gap-name">Gap between pages</span>
        <hk-segmented id="app-${at}-gap" value="8" aria-labelledby="app-${at}-gap-name"><button data-value="0">None</button><button data-value="8">Small</button><button data-value="24">Large</button></hk-segmented></div>
    <div class="hk-setting-row hk-stacked"><span class="hk-setting-label" id="app-${at}-folder-name">Folder</span>
        <hk-field id="app-${at}-folder"><input type="text" value="Documents › Manhwa" aria-labelledby="app-${at}-folder-name"></hk-field></div>${cursor ? `
    <div class="hk-setting-row"><span class="hk-setting-label">Hide the cursor</span>
        <hk-switch id="app-${at}-cursor" label="Hide the cursor" checked></hk-switch></div>` : ''}`;

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div style="display: grid; gap: var(--space-4); max-width: 400px">
<section class="hk-setting-group" id="app-group-page" aria-labelledby="app-page-head">${strip('page', true)}</section>
<div class="app-card"><section class="hk-setting-group hk-in-layer" id="app-group-panel" aria-labelledby="app-panel-head">${strip('panel', false)}</section></div>
<section class="hk-setting-group" id="app-group-list" aria-labelledby="app-list-head">
    <h3 class="hk-setting-group-head" id="app-list-head"><svg class="hk-icon" data-icon="home"></svg>Shelves</h3>
    <button class="hk-button quiet hk-on-heading" id="app-restore" data-tip="The usual order, every shelf as it came" hidden><svg class="hk-icon" data-icon="reset"></svg>Restore</button>
    <div class="hk-list" role="group" aria-labelledby="app-list-head" style="--hk-columns: 24px minmax(0, 1fr) 64px 40px">${shelves.map(([key, name, on]) => `
        <div class="hk-row" data-key="${key}"><hk-handle value="${key}" name="${name}"></hk-handle><span>${name}</span><hk-order-arrows></hk-order-arrows><hk-switch label="Show ${name}"${on ? ' checked' : ''}></hk-switch></div>`).join('')}</div>
    <div class="hk-setting-row"><span class="hk-setting-label">Larger covers</span>
        <hk-switch id="app-covers" label="Larger covers"></hk-switch></div>
</section>
</div>`;
}

function setup(root, o, { said }) {
    const list = root.querySelector('#app-group-list > .hk-list'), restore = root.querySelector('#app-restore');
    const now = () => [...list.children].map(r => [r.dataset.key, r.querySelector('hk-switch').checked]);
    const usual = shelves.map(([key, , on]) => [key, on]), same = () => JSON.stringify(now()) === JSON.stringify(usual);
    restore.addEventListener('click', () => {
        for (const [key, on] of usual) { const r = list.querySelector(`[data-key="${key}"]`); list.append(r); r.querySelector('hk-switch').checked = on; }
        restore.hidden = true;
        list.querySelector('.hk-order-handle').focus();
        said.textContent = 'Shelves: as they came';
    });
    root.addEventListener('change', e => {
        if (e.target.matches('hk-handle')) {
            for (const key of e.detail.value) list.append(list.querySelector(`[data-key="${key}"]`));
            restore.hidden = same();
            said.textContent = 'Shelves: ' + e.detail.value.join(', ');
            return;
        }
        if (list.contains(e.target)) restore.hidden = same();
        const named = e.target.getAttribute('aria-labelledby') ?? e.target.querySelector('[aria-labelledby]')?.getAttribute('aria-labelledby');
        const name = e.target.getAttribute('label') ?? (named && root.querySelector(`#${named}`)?.textContent) ?? 'The setting';
        said.textContent = `${name} said change: ${JSON.stringify(e.detail?.value)}`;
    });
}

export default { markup, setup };
