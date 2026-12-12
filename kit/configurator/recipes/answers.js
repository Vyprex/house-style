// Answer lines, from the options picked (web/options.js, part `answers`): one of Manhwara's sync
// questions, a series read further on the other device, whose answers apply at once on a press;
// with the options, each answer's grey line of detail beside its words, the answer that destroys in
// the danger red, and one's own answer last, a chapter typed and set; with it, a status changed on
// both sides, another status picked as one's own. Then, with the grid, a series to match on
// AniList: its candidates two to a line, and with one's own answer a search under them.
// Under them, the same answers picked and then confirmed, a radio group, as a page of steps has them.
// What was answered is said under them.

import { coverOf, esc } from '../common.js';

/** The part's markup; `print` names the covers as files, for the markup shown to copy. */
function markup(o, { print = false } = {}) {
    const detail = text => (o.detail === 'on' ? `<span class="hk-note">${text}</span>` : '');
    const danger = o.danger === 'on' ? `
    <button class="hk-answer danger">Delete 7 chapters${detail('1.2 GB on this PC')}</button>` : '';
    const own = o.own === 'on' ? `
    <div class="hk-answer hk-own" id="own-chapter" role="group" aria-labelledby="own-chapter-name"><span id="own-chapter-name">Another chapter${detail('One neither device has')}</span>
        Read up to <hk-number class="small" min="0" max="91" placeholder="—" label="Chapter read up to"></hk-number> of 91 <button class="hk-button small" aria-disabled="true" data-tip="Nothing typed yet">Set</button></div>` : '';
    const status = own ? `
<p class="hk-note">Reading on this PC, Completed on AniList:</p>
<div class="hk-answers" id="answer-status" aria-label="The Lantern Keeper: a status changed on both sides">
    <button class="hk-answer">Keep Reading${detail('This PC')}</button>
    <button class="hk-answer">Keep Completed${detail('AniList')}</button>
    <div class="hk-answer hk-own" role="group" aria-labelledby="own-status-name"><span id="own-status-name">Another status${detail('One neither side has')}</span>
        <hk-status menu="own-statuses" value="" placeholder="Pick a status"></hk-status></div>
</div>
<hk-menu id="own-statuses" label="Status" value="">
    <button data-value="planning" style="--hk-swatch: #9a8cf0"><span class="hk-swatch"></span>Plan to read</button>
    <button data-value="paused" style="--hk-swatch: #dba24a"><span class="hk-swatch"></span>On hold</button>
    <button data-value="dropped" style="--hk-swatch: #df6d66"><span class="hk-swatch"></span>Dropped</button>
</hk-menu>` : '';
    const candidates = [['The Lantern Keeper', 'Manhua · China · 2020 · 233 chapters', 'lantern-keeper'],
        ['Lantern Keeper: The Return of the Last Keeper of the Western Gate', 'Manhwa · Korea · 2022 · 91 chapters', 'lantern-keeper-return'],
        ['Keeper of Lanterns', 'Novel · Japan · 2018', 'keeper-of-lanterns']];
    const cover = ([title, , file]) => (print ? `covers/${file}.jpg` : coverOf(title));
    const search = label => `<div class="hk-search hk-pill small"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="${label}" aria-label="${label}"><button class="hk-search-clear" aria-label="Clear"><svg class="hk-icon" data-icon="close"></svg></button></div>`;
    const grid = o.grid === 'on' ? `
<p class="hk-note">A series to match on AniList:</p>
<div class="hk-answers" id="answer-match" aria-label="Which series on AniList">
    <div class="hk-answers hk-grid">
${candidates.map(c => `        <button class="hk-answer"><img class="hk-picture" src="${cover(c)}" alt=""><span class="hk-row-text"><span>${esc(c[0])}</span><span class="hk-note">${c[1]}</span></span></button>`).join('\n')}
    </div>${o.own === 'on' ? `
    <div class="hk-answer hk-own" role="group" aria-labelledby="own-find-name"><span id="own-find-name">Find it yourself</span>
        ${search('Search AniList')}
        ${search('Or paste a link')}</div>` : ''}
</div>` : '';
    return `<div class="hk-answers" id="answer-now" aria-label="The Lantern Keeper: read further elsewhere">
    <button class="hk-answer">Keep 56${detail('This PC · read up to chapter 56')}</button>
    <button class="hk-answer">Keep 61${detail('AniList · read up to chapter 61 on 12 November')}</button>
    <button class="hk-answer">Leave it for now${detail('Asked again at the next sync')}</button>${danger}${own}
</div>${status}${grid}
<p class="hk-note">Picked, then confirmed, as on a page of steps:</p>
<div class="hk-answers" role="radiogroup" aria-label="Which reading to keep">
    <button class="hk-answer" role="radio" aria-checked="true">Keep 56${detail('This PC')}</button>
    <button class="hk-answer" role="radio" aria-checked="false" tabindex="-1">Keep 61${detail('AniList')}</button>
</div>`;
}

function setup(root, o, { said }) {
    for (const a of root.querySelectorAll(':is(#answer-now, #answer-status) > button.hk-answer')) a.addEventListener('click', () => { said.textContent = `Answered: ${a.firstChild.textContent}`; });
    for (const a of root.querySelectorAll('.hk-grid > .hk-answer')) a.addEventListener('click', () => { said.textContent = `Answered: ${a.querySelector('.hk-row-text > span').textContent}`; });
    // Another status: a pick answers at once, said by the picker.
    root.querySelector('#answer-status hk-status')?.addEventListener('change', e => { said.textContent = `Answered: ${e.target.querySelector('.hk-status-name').textContent}`; });
    const radios = [...root.querySelectorAll('[role="radio"]')];
    // The pick and the tab stop are the app's; the arrows press the next answer (controls.js).
    for (const r of radios) r.addEventListener('click', () => { for (const s of radios) { s.setAttribute('aria-checked', String(s === r)); s.tabIndex = s === r ? 0 : -1; } });
    // One's own answer, as an app has it: Set greyed while what is typed is no chapter of the range,
    // the detail (with that option) saying why; Set or Enter answers, Enter on a wrong one doing
    // nothing. What is typed is read in capture, before the number field keeps it to itself.
    const own = root.querySelector('#own-chapter');
    if (!own) return;
    const num = own.querySelector('hk-number'), set = own.querySelector('.hk-button'), why = own.querySelector('.hk-note');
    const typed = () => { const t = num.querySelector('input').value.trim(); return /^\d+$/.test(t) ? Number(t) : t === '' ? null : NaN; };
    const check = () => {
        const n = typed(), right = Number.isInteger(n) && n >= 0 && n <= 91;
        if (why) why.textContent = right || n === null ? 'One neither device has' : 'A chapter from 0 to 91';
        if (right) { set.removeAttribute('aria-disabled'); delete set.dataset.tip; } else { set.setAttribute('aria-disabled', 'true'); set.dataset.tip = n === null ? 'Nothing typed yet' : 'A chapter from 0 to 91'; }
        return right;
    };
    own.addEventListener('input', check, true);
    own.addEventListener('keydown', e => { if (e.key === 'Enter' && !check()) { e.preventDefault(); e.stopPropagation(); } }, true);
    num.addEventListener('confirm', () => { said.textContent = `Answered: read up to ${num.value}`; });
    set.addEventListener('click', () => { if (check()) { num.querySelector('input').blur(); said.textContent = `Answered: read up to ${typed()}`; } });
}

export default { markup, setup };
