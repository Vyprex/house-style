// The notice bar, as Manhwara's library has it on arriving: above the screen's heading, the sync's
// questions waiting (plain, on the accent's tint), a source slow to answer (.warn, amber: it still
// works), a source's login run out (.danger, red: nothing syncs until the owner acts; H9), and the
// first sync running with its progress, stacked 8 apart. Answer says the questions are answered in
// place, so nothing below moves; what the other buttons did is said under it. No options: what a
// project gives a notice is its words, its sign, its buttons and whether it is a stop or a job.

import { esc, fillIcons } from '../common.js';

const notice = (kind, icon, words, buttons, progress = '') => `<div class="hk-notice${kind ? ' ' + kind : ''}"><svg class="hk-icon" data-icon="${icon}"></svg><span class="hk-notice-text" role="status">${esc(words)}</span>${progress}${buttons}</div>`;

/** The part's markup. */
function markup() {
    const bar = `<span class="hk-progress" role="progressbar" aria-label="First sync" aria-valuenow="30" aria-valuemin="0" aria-valuemax="100"><span style="--value: 0.3"></span></span>`;
    return `<div class="app-notices">
${notice('', 'needs-you', 'Sync has 17 questions about your library.', '<button class="hk-button small tint" id="answer">Answer</button>')}
${notice('warn', 'fault', 'Asura answers slowly: its series sync later than the others.', '<button class="hk-button small tint">Retry</button>')}
${notice('danger', 'fault', 'Your Asura login expired: its series are not synced until you log in again.', '<button class="hk-button small tint">Log in</button>')}
${notice('', 'syncing', 'First sync with AniList · 12 of 40 series', '<button class="hk-button small tint"><svg class="hk-icon" data-icon="pause"></svg>Pause</button>', bar)}
</div>
<h3 class="hk-heading" style="margin-top: var(--space-5)">Library</h3>`;
}

function setup(root, o, { said }) {
    root.querySelector('#answer').addEventListener('click', e => {
        const bar = e.currentTarget.parentElement;
        bar.querySelector(':scope > .hk-icon').outerHTML = '<svg class="hk-icon" data-icon="done"></svg>';
        bar.querySelector('.hk-notice-text').textContent = 'Every sync question is answered.';
        e.currentTarget.remove();
        fillIcons(bar);
    });
    for (const b of root.querySelectorAll('.hk-notice:not(:first-child) > .hk-button')) b.addEventListener('click', () => { said.textContent = `The notice's ${b.textContent} pressed`; });
}

export default { markup, setup };
