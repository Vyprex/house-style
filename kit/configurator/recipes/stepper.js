// A stepper, as the checks' page showed it, each on a raised card as in a reader's panel: 300
// chapters, the 56th current (a long name), the middle opening them all with a search; and a week's,
// whose place the app keeps, with no week before this one. No options on the stage. What each said
// is written under them; the week's heading is the app's, written on each step.

const names = ['The Lantern Keeper', 'Ashes in the Rain', 'A Door Left Open', 'Night Market', 'What the River Took'];

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div style="display: grid; gap: var(--space-3); max-width: 360px">
<div class="app-raised"><hk-stepper id="app-chapter" step="chapter" value="56"></hk-stepper></div>
<div class="app-raised"><hk-stepper id="app-week" step="week" heading="This week" first></hk-stepper></div>
</div>`;
}

function setup(root, o, { said }) {
    const chapter = root.querySelector('#app-chapter'), week = root.querySelector('#app-week');
    chapter.items = Array.from({ length: 300 }, (_, i) => ({ value: String(i + 1), number: String(i + 1),
        name: i === 55 ? 'The long way round the mountain, where the old road ends and the snow begins' : names[i % 5] }));
    chapter.addEventListener('change', e => { said.textContent = `The chapters said change: ${e.detail?.value}`; });
    let at = 0;
    week.addEventListener('step', e => {
        at += e.detail.value;
        week.setAttribute('heading', at === 0 ? 'This week' : at === 1 ? 'Next week' : `In ${at} weeks`);
        week.toggleAttribute('first', at === 0);
        said.textContent = `The weeks said step: ${e.detail.value}`;
    });
}

export default { markup, setup };
