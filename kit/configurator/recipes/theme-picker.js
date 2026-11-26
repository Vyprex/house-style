// The theme picker, as its card on the checks' page drew it: the Themes section, the picker holding
// the presets the configurator keeps, each card in its own theme, the one on with its tick. Themes'
// recipe draws it (recipes/themes.js): a card chosen, by the pointer or the arrows, kept and said,
// painting the stage and the configurator's top bar, and the top bar's choice the one on here.

import themes from './themes.js';

export default { markup: themes.markup, setup: themes.setup };
