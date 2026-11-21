// The top bar, from the options picked (web/options.js, part `topbar`; H5, item 20): Manhwara's top
// bar as the shell draws it (recipes/shell.js), the window being the stage: the name, Home and the
// Library as one switch, the search centred (or an address and Load), the bell, Downloads and
// Settings at its end; below its least, what gives way in the order picked and the icons folding
// in theirs (topbar.js).

import shell from './shell.js';

const asTopBar = { kind: 'top' };

export default {
    markup: (o, how) => shell.markup({ ...o, ...asTopBar }, how),
    setup: (root, o, how) => shell.setup(root, { ...o, ...asTopBar }, how),
};
