// A message, as the checks' page showed it: three buttons, each saying a change as an app says it at
// the top of the window, one at a time. Mark read with Undo (6 s), Copy link without (2.4 s), held
// while the pointer or focus is on it; Sync now a fault, staying until its ×. No options on the
// stage: what a message says is the app's. Undo pressed is written under the buttons.

import { say } from '../../web/layers.js';

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-buttons"><button class="hk-button" id="app-say-undo">Mark read</button><button class="hk-button" id="app-say-plain">Copy link</button><button class="hk-button" id="app-say-fault">Sync now</button></div>`;
}

function setup(root, o, { said }) {
    root.querySelector('#app-say-undo').addEventListener('click', () => say('Marked read: Solo Leveling, chapter 56', { undo: () => { said.textContent = 'Undone: Solo Leveling, chapter 56'; } }));
    root.querySelector('#app-say-plain').addEventListener('click', () => say('Link copied'));
    root.querySelector('#app-say-fault').addEventListener('click', () => say('Sync failed: the server did not answer', { fault: true }));
}

export default { markup, setup };
