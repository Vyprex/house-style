// A line of figures, as its card on the checks' page drew it: Manhwara's series page, the series'
// title over what is counted of it, 420 at most, so the title splits evenly over two lines. The
// score first in its gold with its votes, bookmarks and views, the type a link, the week's rank in
// ink; under it the score as a search result's grey line has it, and as a note (H9). No options on
// the stage: which figures are the app's. Where the type would go is written
// under it.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-stats">
<h4 class="hk-title">The Last Lantern Keeper of the Drowned Hall</h4>
<p class="hk-stats"><span class="hk-stat-lead"><svg class="hk-icon" data-icon="score"></svg>4.9<small>12K votes</small></span>
    <span>38K bookmarks</span><span>1.2M views</span><a class="hk-link" href="#manhwa">Manhwa</a><strong>#3 this week</strong></p>
</div>
<div class="app-ratings">
<p class="hk-secondary"><span class="hk-rating"><svg class="hk-icon" data-icon="score"></svg>4.9</span> · Manhwa · 142 chapters</p>
<p class="hk-note"><span class="hk-rating"><svg class="hk-icon" data-icon="score"></svg>4.7</span> · Asura · updated 2 h ago</p>
</div>`;
}

function setup(root, o, { said }) {
    for (const a of root.querySelectorAll('a[href^="#"]')) a.addEventListener('click', e => { e.preventDefault(); said.textContent = `The link would open: ${a.textContent}`; });
}

export default { markup, setup };
