// A dialog, from the options picked (web/options.js, part `dialog`): Manhwara's keyboard shortcuts
// from its reader panel, opened by its button. Its title with ×: the title, the small × at its end
// closing it as Cancel does, and the hint under them; without it, the title alone and the hint a
// line of the dialog. Wider: 560 in place of 440, as a table of keys asks. The foot either way:
// Reset all to default at its start, Done at its end. What it said is written under the button;
// the keys here are plain buttons, the key editor's own being H4's next part.

import { closeDialog } from '../../web/layers.js';

const rows = [['Next page', ['→', 'Space']], ['Previous page', ['←', 'Shift Space']], ['Show or hide the controls', ['H']], ['Settings', ['S']]];

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    const head = o.close === 'on', hint = 'Click a key to change it.';
    const title = '<h3 class="hk-dialog-title" id="app-keys-title">Keyboard shortcuts</h3>';
    return `<button class="hk-button" data-dialog="app-keys">Shortcuts…</button>
<dialog class="hk-dialog${o.width === 'on' ? ' hk-wide' : ''}" id="app-keys" aria-labelledby="app-keys-title"${head ? ' aria-describedby="app-keys-hint"' : ''}>
    <div class="hk-dialog-body">
        ${head ? `<div class="hk-dialog-head">${title}
            <button class="hk-icon-button small" data-close aria-label="Close"><svg class="hk-icon" data-icon="close"></svg></button>
            <p class="hk-dialog-hint" id="app-keys-hint">${hint}</p></div>` : `${title}
        <p>${hint}</p>`}
${rows.map(([action, keys]) => `        <div class="hk-setting-row"><span class="hk-setting-label">${action}</span><span class="app-buttons">${keys.map(k => `<button class="hk-button small">${k}</button>`).join('')}</span></div>`).join('\n')}
        <div class="hk-dialog-actions"><button class="hk-button quiet" id="app-reset">Reset all to default</button><button class="hk-button primary" id="app-done">Done</button></div>
    </div>
</dialog>`;
}

function setup(root, o, { said }) {
    const dialog = root.querySelector('#app-keys');
    root.querySelector('#app-done').addEventListener('click', () => { closeDialog(dialog); said.textContent = 'Done pressed'; });
    root.querySelector('#app-reset').addEventListener('click', () => { said.textContent = 'Reset all to default pressed'; });
    dialog.addEventListener('leave', e => { said.textContent = `The dialog said leave: ${e.detail.value}`; });
}

export default { markup, setup };
