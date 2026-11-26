// The art across a screen's top, as its card on the checks' page drew it: Manhwara's series page,
// a box 300 high that isolates it, the picture's art behind it blurred to a wash, fading down, and
// the series' title over it 120 from the top. No options on the stage: which picture is the app's,
// the wash the kit's.
import { coverOf } from '../common.js';

const title = 'The Lantern Keeper';

/** The part's markup: the screen that isolates it, the art first in it, the title over it; `print`
 *  names the picture as a file, as covers are. */
function markup(o, { print = false } = {}) {
    const art = print ? 'covers/lantern-keeper.jpg' : coverOf(title);
    return `<div class="app-detail">
<span class="hk-backdrop" style="--hk-art: url('${art}')"></span>
<h4 class="hk-heading">${title}</h4>
</div>`;
}

export default { markup };
