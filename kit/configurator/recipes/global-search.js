// The global search, from the options picked (web/options.js, part `global-search`): Manhwara's top
// bar as the shell draws it (recipes/shell.js), its search a button opening the search popup. A
// press, Ctrl K or / opens it; Esc, a press outside or Back closes it, focus back on the button.
// Narrowed, the button gives way to its icon at the bar's end, which opens the same popup. What is
// typed is written under the stage.

import shell from './shell.js';

/** The shell's options as Manhwara's: a top bar, its search in the field, the kit's order below its least. */
const asManhwara = { kind: 'top', field: 'off', gives: 'words-more-search', fold: 'settings-downloads', middle: 'off' };

export default {
    markup: (o, how) => shell.markup({ ...asManhwara, ...o }, how),
    setup: (root, o, how) => shell.setup(root, { ...asManhwara, ...o }, how),
};
