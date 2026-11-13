// Buttons with words, from the options picked (web/options.js, part `button`): the main action, a
// plain one, a quiet one, one that destroys and a greyed one saying why, at the kit's size or its one
// small size, 32 high, beside a small icon button as they stand in a row. What was pressed is said
// under them. The selection bar's buttons are small by the bar itself: the list's stage shows them.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    const c = o.small === 'on' ? ' small' : '';
    return `<div class="app-buttons">
    <button class="hk-button primary${c}">Download 5 chapters</button>
    <button class="hk-button${c}">Mark read</button>
    <button class="hk-button quiet${c}"><svg class="hk-icon" data-icon="close"></svg>Clear filters</button>
    <button class="hk-button danger${c}"><svg class="hk-icon" data-icon="delete"></svg>Delete 5 chapters</button>
    <button class="hk-button${c}" aria-disabled="true" data-tip="Nothing is picked">Move</button>
    <button class="hk-icon-button small" aria-label="More actions"><svg class="hk-icon" data-icon="more"></svg></button>
</div>`;
}

function setup(root, o, { said }) {
    root.addEventListener('click', e => {
        const b = e.target instanceof Element && e.target.closest('button');
        if (b && b.getAttribute('aria-disabled') !== 'true') said.textContent = `Pressed: ${b.textContent.trim() || b.getAttribute('aria-label')}`;
    });
}

export default { markup, setup };
