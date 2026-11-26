// The key editor, as the checks' page showed it: in a dialog with a title and ×, 560 wide, opened by
// Shortcuts…; Manhwara's reader's five actions, Fullscreen with no key yet. The app holds the map
// and writes it back on each change; Reset all to default puts its own back. The app's own
// shortcuts, heard on the window while the dialog is open: a key the editor takes never reaches
// them. No options on the stage: the actions and their keys are the app's. What each said is
// written under the button.

import { keyOf } from '../../web/controls.js';
import { closeDialog } from '../../web/layers.js';

const actions = [{ value: 'next', name: 'Next page' }, { value: 'previous', name: 'Previous page' }, { value: 'controls', name: 'Show or hide the controls' },
    { value: 'settings', name: 'Settings' }, { value: 'fullscreen', name: 'Fullscreen' }];
const byDefault = { next: ['ArrowRight', 'Space'], previous: ['ArrowLeft', 'Shift+Space'], controls: ['H'], settings: ['S'], fullscreen: [] };

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<button class="hk-button" data-dialog="app-keys">Shortcuts…</button>
<dialog class="hk-dialog hk-wide" id="app-keys" aria-labelledby="app-keys-title" aria-describedby="app-keys-hint">
    <div class="hk-dialog-body">
        <div class="hk-dialog-head"><h3 class="hk-dialog-title" id="app-keys-title">Keyboard shortcuts</h3>
            <button class="hk-icon-button small" data-close aria-label="Close"><svg class="hk-icon" data-icon="close"></svg></button>
            <p class="hk-dialog-hint" id="app-keys-hint">Click a key to change it.</p></div>
        <hk-keys id="app-keys-editor"></hk-keys>
        <div class="hk-dialog-actions"><button class="hk-button quiet" id="app-reset">Reset all to default</button><button class="hk-button primary" id="app-done">Done</button></div>
    </div>
</dialog>`;
}

function setup(root, o, { said }) {
    const dialog = root.querySelector('#app-keys'), keys = root.querySelector('#app-keys-editor');
    keys.actions = actions;
    keys.value = byDefault;
    keys.addEventListener('change', e => { keys.value = e.detail.value; said.textContent = `Keys: ${JSON.stringify(e.detail.value)}`; });
    root.querySelector('#app-done').addEventListener('click', () => { closeDialog(dialog); said.textContent = 'Shortcuts done'; });
    root.querySelector('#app-reset').addEventListener('click', () => { keys.value = byDefault; said.textContent = 'Shortcuts reset to default'; });
    // Heard on the stage's window, kept to this stage: a stage drawn anew empties root, and the dialog with it.
    const acted = e => {
        if (!dialog.isConnected) { removeEventListener('keydown', acted); return; }
        if (dialog.open && Object.values(keys.value).flat().includes(keyOf(e))) said.textContent = `Acted on ${keyOf(e)}`;
    };
    addEventListener('keydown', acted);
}

export default { markup, setup };
