// A page waiting, as its card on the checks' page drew it: Manhwara's reader opening a chapter cold.
// The reader's column, 300 wide, holds the chapter's first page; Open a chapter, the stage's own
// button, sets the page waiting there at once, the reader's width and a page's height, the chapter's
// title and Loading… on it, its light passing; the first page comes back 2 s later, a later open
// winning. No options on the stage: the placeholder is the kit's, what it says the app's.
import { coverOf } from '../common.js';

const title = 'The Lantern Keeper';

/** The page itself; `print` names it as a file, for the markup shown to copy. */
const page = (print = false) => `<img src="${print ? 'pages/1.jpg' : coverOf(title)}" alt="Page 1">`;

/** The part's markup: the reader's column, its first page in it. */
function markup(o, { print = false } = {}) {
    return `<div class="app-reader" id="app-reader">${page(print)}</div>`;
}

function setup(root, o, { demo }) {
    const reader = root.querySelector('#app-reader');
    demo.innerHTML = '<button class="hk-button" id="open-chapter">Open a chapter</button>';
    let opens = 0;
    demo.querySelector('#open-chapter').addEventListener('click', () => {
        const n = ++opens;
        reader.innerHTML = `<div class="hk-waiting hk-page-waiting" role="status"><strong>${title} · Chapter 180</strong><span class="hk-note">Loading…</span></div>`;
        setTimeout(() => { if (n === opens) reader.innerHTML = page(); }, 2000);
    });
}

export default { markup, setup };
