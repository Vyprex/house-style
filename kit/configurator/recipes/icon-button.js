// Icon buttons, from the options picked (web/options.js, part `icon-button`), as the checks' page
// showed them: Edit, Download, Filter lit (its panel's open look, aria-pressed), Delete in the red,
// More actions at the small size, and Sync greyed saying why under the pointer; each named by its
// tooltip. With the option, all of them at the small size, as inside a row. What was pressed is
// said under them; a greyed one says nothing, its press stopped by the kit before this hears it.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    const c = o.small === 'on' ? ' small' : '';
    return `<div class="app-buttons">
    <button class="hk-icon-button${c}" aria-label="Edit"><svg class="hk-icon" data-icon="edit"></svg></button>
    <button class="hk-icon-button${c}" aria-label="Download"><svg class="hk-icon" data-icon="download"></svg></button>
    <button class="hk-icon-button${c}" aria-label="Filter" aria-pressed="true"><svg class="hk-icon" data-icon="filter"></svg></button>
    <button class="hk-icon-button danger${c}" aria-label="Delete"><svg class="hk-icon" data-icon="delete"></svg></button>
    <button class="hk-icon-button small" aria-label="More actions"><svg class="hk-icon" data-icon="more"></svg></button>
    <button class="hk-icon-button${c}" aria-label="Sync" aria-disabled="true" data-tip="Sync: waiting for the connection"><svg class="hk-icon" data-icon="syncing"></svg></button>
</div>`;
}

function setup(root, o, { said }) {
    root.addEventListener('click', e => {
        const b = e.target instanceof Element && e.target.closest('.hk-icon-button');
        if (b) said.textContent = `Pressed: ${b.getAttribute('aria-label')}`;
    });
}

export default { markup, setup };
