// The facts, as their card on the checks' page drew them: Manhwara's series page, a column 260 wide
// as a detail screen's first one, holding the box of names and values. Your rating a small number
// field; Progress and Latest words; AniList a menu's opener, ⌄ then Linked, opening Open on AniList
// and Unlink. No options on the stage: which facts are the app's. What each said is written under it.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-facts">
<dl class="hk-facts">
    <dt>Your rating</dt><dd><hk-number class="small" min="1" max="10" step="0.5" value="8.5" label="Your rating"></hk-number></dd>
    <dt>Progress</dt><dd>56 of 200</dd>
    <dt>Latest</dt><dd>2 d ago</dd>
    <dt>AniList</dt><dd><button data-menu="app-anilist"><svg class="hk-icon" data-icon="opens-here"></svg>Linked</button></dd>
</dl>
<hk-menu id="app-anilist" label="AniList"><button value="open"><svg class="hk-icon" data-icon="leaves-app"></svg>Open on AniList</button><button value="unlink">Unlink</button></hk-menu>
</div>`;
}

function setup(root, o, { said }) {
    const say = words => { said.textContent = words; };
    root.addEventListener('change', e => { if (e.target.localName === 'hk-number') say(`Your rating said change: ${e.detail.value}`); });
    for (const b of root.querySelectorAll('#app-anilist > button')) b.addEventListener('click', () => say(`Pressed: ${b.textContent}`));
}

export default { markup, setup };
