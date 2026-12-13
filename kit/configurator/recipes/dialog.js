// A dialog, from the options picked (web/options.js, part `dialog`): Manhwara's keyboard shortcuts
// from its reader panel, opened by its button, its keys the key editor (hk-keys). Its title with ×:
// the title, the small × at its end closing it as Cancel does, and the hint under them; without it,
// the title alone and the hint a line of the dialog (the editor's own words while it listens either
// way). Its width: 440; 560, as a table of keys asks; 920, for code (H9). At the top: 12 % of the window's
// height down, a column (the global search's frame). The foot either way: Reset all to
// default at its start, Done at its end. What it said is written under the button.

import { closeDialog } from '../../web/layers.js';

const actions = [{ value: 'next', name: 'Next page' }, { value: 'previous', name: 'Previous page' }, { value: 'controls', name: 'Show or hide the controls' }, { value: 'settings', name: 'Settings' }];
const byDefault = { next: ['ArrowRight', 'Space'], previous: ['ArrowLeft', 'Shift+Space'], controls: ['H'], settings: ['S'] };

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    const head = o.close === 'on', hint = 'Click a key to change it.';
    const title = '<h3 class="hk-dialog-title" id="app-keys-title">Keyboard shortcuts</h3>';
    return `<button class="hk-button" data-dialog="app-keys">Shortcuts…</button>
<dialog class="hk-dialog${o.width === 'on' ? ' hk-wide' : ''}${o.width === 'extra' ? ' hk-extra-wide' : ''}${o.top === 'on' ? ' hk-top' : ''}" id="app-keys" aria-labelledby="app-keys-title" aria-describedby="app-keys-hint">
    <div class="hk-dialog-body">
        ${head ? `<div class="hk-dialog-head">${title}
            <button class="hk-icon-button small" data-close aria-label="Close"><svg class="hk-icon" data-icon="close"></svg></button>
            <p class="hk-dialog-hint" id="app-keys-hint">${hint}</p></div>` : `${title}
        <p id="app-keys-hint">${hint}</p>`}
        <hk-keys id="app-keys-editor"></hk-keys>
        <div class="hk-dialog-actions"><button class="hk-button quiet" id="app-reset">Reset all to default</button><button class="hk-button primary" id="app-done">Done</button></div>
    </div>
</dialog>`;
}

function setup(root, o, { said }) {
    const dialog = root.querySelector('#app-keys'), keys = root.querySelector('#app-keys-editor');
    keys.actions = actions;
    keys.value = byDefault;
    keys.addEventListener('change', e => { keys.value = e.detail.value; said.textContent = `The keys said change: ${Object.values(e.detail.value).flat().length} keys`; });
    root.querySelector('#app-done').addEventListener('click', () => { closeDialog(dialog); said.textContent = 'Done pressed'; });
    root.querySelector('#app-reset').addEventListener('click', () => { keys.value = byDefault; said.textContent = 'Reset all to default pressed'; });
    dialog.addEventListener('leave', e => { said.textContent = `The dialog said leave: ${e.detail.value}`; });
}

export default { markup, setup };
