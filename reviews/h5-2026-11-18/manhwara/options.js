// Manhwara's own patterns, the shelf and the detail screen: their entries as they stood in the kit's
// web/options.js (group 'screens') until they left the kit (patterns step 2a). What each places and
// which options of the kit's parts it picks; at Manhwara's H5 carry, its own record of them
// (README.md). The options marked On the stage only drove the configurator's stage (recipes/).

const built = 'built';

export const patterns = [
    { id: 'shelf', name: 'A shelf', group: 'screens', state: built, line: 'What each part may vary, a shelf',
        content: 'Its heading; its switch where it has one, which and its words; the covers or cards it holds, their width (--hk-cover-width, Manhwara\'s 120; --hk-card-width, 340) and what each says; where See all goes.',
        fixed: ['A list of covers or cards in one row, as many as fit, the rest not drawn (the list\'s One row); a card\'s own controls under its text', 'Over it the list\'s top on one line: the heading, its switch after it, See all at the end',
            'The line at least 40 high, so a shelf with no switch stands as one with one; the row 16 under it; shelves 40 apart'],
        classes: ['hk-shelf'],
        use: ['A pattern: it places the list\'s top on one line and its covers or cards in one row, and sets nothing of their look.',
            '<section class="hk-shelf" aria-labelledby="<its heading\'s id>"> holding a <div class="hk-list-top hk-one-line">: its <div class="hk-list-title"> with an <h2 class="hk-heading">, its switch where it has one, then <a class="hk-see-all hk-end" href> (its words, then svg.hk-icon data-icon="next") going to the shelf\'s own query; then a <div class="hk-cover-grid hk-one-row"> of .hk-cover-card, or a <div class="hk-card-list hk-one-row"> of .hk-card, as the list part says for covers and for cards in one row. Shelves one after another.',
            'While a shelf\'s list is on its way, the list\'s While loading: placeholders (.hk-waiting) in as many places as fit, or the last covers kept, faint (aria-busy="true" on the grid).'],
        options: [
            { id: 'switch', name: 'Its switch', says: 'What follows the heading: nothing, a row of pills (Week · Month · All time), or a filter\'s chip opening a menu (a genre).', group: 'Its top', default: 'none', values: [
                { id: 'none', name: 'None' },
                { id: 'pills', name: 'A row of pills', how: 'hk-segmented after the heading\'s box, at its 40' },
                { id: 'menu', name: 'A filter\'s chip', how: '<hk-filter menu="<its id>" label="<its name>"> after the heading\'s box, opening an hk-menu facets="one"' }] },
            { id: 'items', name: 'Covers', says: 'On the stage only, the app\'s own content: more covers than fit, or fewer, which keep their width.', group: 'On the stage only', default: 'many', values: [
                { id: 'many', name: '24' }, { id: 'few', name: '3' }] },
        ] },
    { id: 'detail', name: 'A detail screen', group: 'screens', state: built, line: 'What each part may vary, a detail screen',
        content: 'The picture and its art; the main action\'s words (Start reading, Continue · Ch. 56, Read again); what stands under it (Bookmark, then the status picker); which facts. Its second column, the app\'s.',
        fixed: ['The art across its top (the backdrop part)', 'Two columns, 260 and the rest, 36 apart, 120 from the shell\'s top',
            'The first stays in place as the page scrolls, 24 under the bar that stays at the window\'s top; 10 between its parts, 18 after the cover, 20 before the facts'],
        classes: ['hk-detail', 'hk-detail-side', 'hk-detail-main'],
        use: ['A pattern: it places the backdrop, the large cover, the buttons and the facts, and sets nothing of their look.',
            '<div class="hk-detail"> holding <span class="hk-backdrop" style="--hk-art: url(…)">; <div class="hk-detail-side"> with the cover (<div class="hk-cover"><div class="hk-cover-picture hk-large"><img alt=""></div>, a sign at its corner where it has one), the main action button.hk-button.primary.hk-fill (svg data-icon="resume" before its words), the next action button.hk-button.hk-fill (Bookmark) or, once in the library, hk-status.hk-fill.hk-large in its place, then a dl.hk-facts; then <div class="hk-detail-main"> holding the rest.'],
        options: [
            { id: 'library', name: 'In the library', says: 'On the stage only, the app\'s own state: not yet in the library, Bookmark under the main action; in it, the status picker in its place.', group: 'On the stage only', default: 'out', values: [
                { id: 'out', name: 'Not yet' }, { id: 'in', name: 'In it' }] },
        ] },
];
