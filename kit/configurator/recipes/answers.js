// Answer lines, from the options picked (web/options.js, part `answers`): one of Manhwara's sync
// questions, a series read further on the other device, whose answers apply at once on a press;
// with the options, each answer's grey line of detail beside its words, and the answer that
// destroys in the danger red. Under them, the same answers picked and then confirmed, a radio
// group, as a page of steps has them. What was answered is said under them.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    const detail = text => (o.detail === 'on' ? `<span class="hk-note">${text}</span>` : '');
    const danger = o.danger === 'on' ? `
    <button class="hk-answer danger">Delete 7 chapters${detail('1.2 GB on this PC')}</button>` : '';
    return `<div class="hk-answers" id="answer-now" aria-label="The Lantern Keeper: read further elsewhere">
    <button class="hk-answer">Keep 56${detail('This PC · read up to chapter 56')}</button>
    <button class="hk-answer">Keep 61${detail('AniList · read up to chapter 61 on 12 November')}</button>
    <button class="hk-answer">Leave it for now${detail('Asked again at the next sync')}</button>${danger}
</div>
<p class="hk-note">Picked, then confirmed, as on a page of steps:</p>
<div class="hk-answers" role="radiogroup" aria-label="Which reading to keep">
    <button class="hk-answer" role="radio" aria-checked="true">Keep 56${detail('This PC')}</button>
    <button class="hk-answer" role="radio" aria-checked="false">Keep 61${detail('AniList')}</button>
</div>`;
}

function setup(root, o, { said }) {
    for (const a of root.querySelectorAll('#answer-now .hk-answer')) a.addEventListener('click', () => { said.textContent = `Answered: ${a.firstChild.textContent}`; });
    const radios = [...root.querySelectorAll('[role="radio"]')];
    for (const r of radios) r.addEventListener('click', () => { for (const s of radios) s.setAttribute('aria-checked', String(s === r)); });
}

export default { markup, setup };
