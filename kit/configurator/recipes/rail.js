// The rail, from the options picked (web/options.js, part `rail`; H5, item 20): Manhwara's places in
// the rail as the shell draws it (recipes/shell.js), the window being the stage: Home and the
// Library as places, the bell, Downloads and Settings at its foot, at its top or in the middle.

import shell from './shell.js';

const asRail = { kind: 'rail' };

export default {
    markup: (o, how) => shell.markup({ ...o, ...asRail }, how),
    setup: (root, o, how) => shell.setup(root, { ...o, ...asRail }, how),
};
