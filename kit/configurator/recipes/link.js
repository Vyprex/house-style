// Links, as the checks' page showed them: one within the app (Settings › Accounts), one leaving it
// with its ↗ (lucide.dev, opened in a tab of its own); two among a line's grey words (a series' by
// and art by); See all, the one link in the quiet look, at a shelf's end. No options on the stage:
// where See all stands (a heading's line, a list's foot) is shown by the parts that place it. A link
// within the app goes where the app routes it; here what it would open is written under them.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div style="display: grid; gap: var(--space-3); max-width: 360px">
<div class="app-buttons"><a class="hk-link" href="#accounts">Settings › Accounts</a><a class="hk-link" href="https://lucide.dev" target="_blank" rel="noopener">lucide.dev<svg class="hk-icon" data-icon="leaves-app"></svg></a></div>
<p class="hk-note">By <a class="hk-link" href="#creator">Blue Lantern</a> · art by <a class="hk-link" href="#creator">Jang Yun</a></p>
<div class="app-buttons"><a class="hk-see-all" href="#shelf">See all<svg class="hk-icon" data-icon="next"></svg></a></div>
</div>`;
}

function setup(root, o, { said }) {
    for (const a of root.querySelectorAll('a[href^="#"]')) a.addEventListener('click', e => { e.preventDefault(); said.textContent = `The link would open: ${a.textContent}`; });
}

export default { markup, setup };
