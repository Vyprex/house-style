// Buttons with words, from the options picked (web/options.js, part `button`): the main action, a
// plain one, a quiet one, one that destroys and a greyed one saying why, at the kit's size or its one
// small size, 32 high, beside a small icon button as they stand in a row; an action in a grey
// sentence under them; with the option, buttons that also say how far, each as wide as a row's
// cell; with the option, two as wide as a detail screen's first column. What was pressed is said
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
</div>
<p class="hk-secondary">Two chapters wait for the Asura login. <button class="hk-button inline">Log in</button></p>${o.progress === 'on' ? progress(c) : ''}${o.fill === 'on' ? fill(c) : ''}`;
}

/** Buttons as wide as their column, a detail screen's first: the main action, then the next. */
const fill = c => `
<div class="app-column">
    <button class="hk-button primary hk-fill${c}"><svg class="hk-icon" data-icon="resume"></svg>Continue · Ch. 56</button>
    <button class="hk-button hk-fill${c}">Bookmark</button>
</div>`;

/** Buttons that also say how far, each as wide as its cell: three new chapters, one half read, one not begun. */
const progress = c => `
<div class="app-buttons app-progress">
    <span class="app-cell"><button class="hk-button${c} hk-progress-button hk-fill new" style="--value: 0.979" aria-label="Read chapter 142, 3 new"><span>141 / 144</span><span class="hk-badge">+3</span><svg class="hk-icon" data-icon="next"></svg></button></span>
    <span class="app-cell"><button class="hk-button${c} hk-progress-button hk-fill" style="--value: 0.4" aria-label="Read chapter 25"><span>24 / 60</span><svg class="hk-icon" data-icon="next"></svg></button></span>
    <span class="app-cell"><button class="hk-button${c} hk-progress-button hk-fill" style="--value: 0" aria-label="Start reading"><span>Start</span><svg class="hk-icon" data-icon="next"></svg></button></span>
</div>`;

function setup(root, o, { said }) {
    root.addEventListener('click', e => {
        const b = e.target instanceof Element && e.target.closest('button');
        if (b && b.getAttribute('aria-disabled') !== 'true') said.textContent = `Pressed: ${b.textContent.trim() || b.getAttribute('aria-label')}`;
    });
}

export default { markup, setup };
