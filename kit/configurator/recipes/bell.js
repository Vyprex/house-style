// The bell, from the options picked (web/options.js, part `bell`; H5, item 5): Manhwara's top bar or
// the rail as the shell draws them (recipes/shell.js), the bell opening its list: under the bell,
// its end at the bell's, in a top bar; beside the rail, its top at the bell's. Its rows as many as
// make up the count (the stage's pick), none its empty line; under the pointer, or with a key's
// focus in it, a row's end gives way to Mark read, which takes the row away and the count with it.
// A row or See all opens its screen and closes the list. What is pressed is written under the stage.

import shell from './shell.js';

/** The shell's options as Manhwara's, but the kind, the stage's pick here. */
const asManhwara = { field: 'off', gives: 'words-more-search', fold: 'settings-downloads', middle: 'off' };

export default {
    markup: (o, how) => shell.markup({ ...asManhwara, ...o }, how),
    setup: (root, o, how) => shell.setup(root, { ...asManhwara, ...o }, how),
};
