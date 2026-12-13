// Tags, as their card on the checks' page drew them: a series' type, a divider, then its genres (H9), each a link drawn as a pill
// going to a search by it. No options on the stage: which tags are the app's. Where each would go
// is written under them.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="hk-tags"><a class="hk-tag" href="#manhwa">Manhwa</a><span class="hk-divider" role="separator"></span><a class="hk-tag" href="#action">Action</a><a class="hk-tag" href="#fantasy">Fantasy</a><a class="hk-tag" href="#martial-arts">Martial arts</a><a class="hk-tag" href="#regression">Regression</a></div>`;
}

function setup(root, o, { said }) {
    for (const a of root.querySelectorAll('a[href^="#"]')) a.addEventListener('click', e => { e.preventDefault(); said.textContent = `The link would open: a search by ${a.textContent}`; });
}

export default { markup, setup };
