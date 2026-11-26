// Icons and signs, as its two cards on the checks' page drew them: every house icon in a grid, each
// on --surface-low with the meaning it is named for and, under it, Lucide's own name; then an icon in
// a line of words, a grey line's and a small line's, each beside the same line without one, so the
// line is seen no higher for it. No options on the stage: the icons are the kit's.

import { iconNames, lucideNames } from '../../web/icons.js';

const place = (id, name, body) => `<section class="app-place" aria-labelledby="${id}"><h3 class="hk-heading" id="${id}">${name}</h3>
${body}
</section>`;

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return [place('app-icons-name', 'Icons', `<p class="hk-note">Lucide, stroke 1.8, one meaning each. The name is the meaning; the small line is Lucide's own name.</p>
<div class="app-icons" id="app-icons">
${iconNames.map(n => `    <div><svg class="hk-icon" data-icon="${n}"></svg><span><b>${n}</b><code>${lucideNames[n]}</code></span></div>`).join('\n')}
</div>`),
    place('app-words-name', 'An icon in a line of words', `<div class="app-card app-words">
    <div class="hk-secondary" id="app-words-secondary"><svg class="hk-icon" data-icon="locked"></svg>Early access: waits for the Asura login</div>
    <div class="hk-secondary" id="app-words-secondary-plain">Waiting</div>
    <div class="hk-note" id="app-words-note"><svg class="hk-icon" data-icon="syncing"></svg>Waits to sync with AniList</div>
    <div class="hk-note" id="app-words-note-plain">Synced</div>
    <p class="hk-note">The words' size a step up, in their colour, before them: 15 beside 13 px, 14 beside 12.</p>
</div>`)].join('\n');
}

export default { markup };
