// Manhwara's own patterns, the shelf and the detail screen (group 'screens', patterns step 2a), the
// bell's list and the global search (group 'shell', step 2b): their entries as they stood in the
// kit's web/options.js until they left the kit. What each places and which options of the kit's
// parts it picks; at Manhwara's H5 carry, its own record of them (README.md). The options marked On
// the stage only drove the configurator's stage (recipes/). Of the global search's, the button, the
// dialog, its field and keys stay the kit's, now in its shell's entry; what it finds is Manhwara's.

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
    { id: 'bell', name: 'The bell', group: 'shell', state: built, line: 'On the desktop',
        content: 'What the list is of (its heading, the bell\'s name); each row\'s picture, title and grey line, its time and its badge; the act its end gives way to, its icon and its tooltip; the foot\'s link and setting, where it has them; the empty line\'s words.',
        fixed: ['One bell, with its count on its corner (the shell\'s), opening one list where each item has the button that deals with it', 'A panel 400 inside, 6 around, under the bell with its end at the bell\'s in a top bar, beside the rail with its top at the bell\'s',
            'In it a list in a layer (the list\'s kind): its heading line with the count; its rows a menu\'s, 64 high with one grey line, the cover 36 × 50, in their own scroll (Rows in their own scroll); at each row\'s end the time over the badge, giving way to Mark read (At a row\'s end: What it says, giving way to one action); its foot See all and the app\'s setting; empty, its one faint line',
            'Esc, Back, a press outside close it, focus back on the bell'],
        classes: ['hk-bell-list'],
        use: ['A pattern: it places the shell\'s icon button, the badge on its corner, a panel and a list in a layer, and sets nothing of their look.',
            'The bell a button with data-menu="<id>" (the shell\'s .hk-icon-button at the top bar\'s end, or a .hk-place at the rail\'s foot), opening <hk-popover id="<id>" class="hk-bell-list" label="New chapters">, which holds one <div class="hk-list hk-in-layer">, written as the list part says for its kind Rows in a layer with Rows in their own scroll, At a row\'s end What it says, giving way to one action (the time, then the .hk-badge; Mark read, its data-tip "Mark read: the chapters stay unread"), the foot See all and Setting at the foot: its .hk-list-title (an <h2>, then the .hk-list-count, none while nothing is new), its rows in their .hk-scroll or with none its .hk-empty, its .hk-list-foot.',
            'layers.js places it and closes it by the layers\' rule; the app closes it (close from layers.js) when a row or See all opens its screen. A row\'s act done, the app takes the row away, updates the count on the bell, its name and the heading line, and puts focus on the next row, or on the list once none is left.'],
        options: [
            { id: 'kind', name: 'The shell', says: 'On the stage only, the project\'s pick: the bell at a top bar\'s end, or at a rail\'s foot.', group: 'On the stage only', default: 'top', values: [
                { id: 'top', name: 'A top bar' }, { id: 'rail', name: 'A narrow rail' }] },
            { id: 'count', name: 'New chapters', says: 'On the stage only, the app\'s own content: how many new chapters there are, in as many rows as make them up.', group: 'On the stage only', default: '19', values: [
                { id: 'none', name: 'None' }, { id: '3', name: '3, one row' }, { id: '19', name: '19, ten rows' }, { id: '128', name: '128' }] },
        ] },
    { id: 'global-search', name: 'The global search', group: 'shell', state: built, line: 'On the desktop',
        content: 'What is searched (the button\'s aria-label, the popup\'s field placeholder and label); the button\'s words (Search); its key sign\'s words (Ctrl K, ⌘K on a Mac); what the popup finds: its groups while empty (Recent, Trending) and their actions, and with 5 in all, Recent first, that number; each result\'s grey lines and what stands at its end, how many results it shows, the foot\'s words.',
        fixed: ['A popup over the dimmed screen, not a panel under a field: the same beside a rail and in a top bar', 'In the shell the pill search field drawn as a button (The search field: A button that opens a dialog), its key sign at its end',
            'A press, Ctrl K, or / where nothing takes the keys opens it from any screen with the shell; never over another layer', 'A dialog at the top, 560 wide (A dialog: Wider, At the top); its field large, 48 high (The search field: Large), its head 8 in, focused as it opens',
            'Esc, Back, a press outside close it; focus back on the button', 'As the bar narrows the button gives way to its icon, which opens the same popup: nothing unfolds across the bar',
            'Under the field a list in a layer (the list\'s kind), 6 in: its groups with their heading lines and one action, or the typed results with the foot, how many and a link to them all; its rows in their own scroll; too short or nothing found, its empty line; at a row\'s end the app\'s choice; the typed words in the accent',
            'The field keeps focus: ↓ ↑ choose a row, never wrapping (↓ stays on the last, ↑ from the first back to the field, none chosen), the chosen one shaded with ↵ at its end; Enter opens it, or the first with none chosen',
            'A late answer never paints over a newer one'],
        classes: ['hk-search-popup'],
        options: [
            { id: 'empty', name: 'While empty', says: 'Each group whole, or a number of rows in all with Recent first and the rest Trending.', group: 'What it finds', default: 'whole', values: [
                { id: 'whole', name: 'Each group whole', how: 'every group the app has, each with all its rows' },
                { id: 'recent-first', name: '5 in all, Recent first', how: 'Recent up to the app\'s number (Manhwara\'s 5), Trending the rest; a group with none left out with its heading line' }] },
            { id: 'end', name: 'At each row\'s end', says: 'What stands at a result\'s end: its status or Bookmark, nothing, or one action as a picker.', group: 'What it finds', default: 'status', values: [
                { id: 'status', name: 'Status, or Bookmark', how: 'the list\'s At a row\'s end: the status pill (hk-status) or, not in the library, a small button Bookmark' },
                { id: 'none', name: 'Nothing', how: 'the list\'s At a row\'s end Nothing: the row\'s main part alone' },
                { id: 'picker', name: 'One action, as a picker', how: 'each row\'s main part a <div>, not a link, and its one action at the row\'s end marked data-hk-act, which Enter presses in place of opening (chikari\'s Download a series)' }] },
            { id: 'recent', name: 'Recent', says: 'On the stage only, the app\'s own content: how many searches were made lately.', group: 'On the stage only', default: '2', values: [
                { id: 'none', name: 'None' }, { id: '2', name: '2' }, { id: '5', name: '5' }, { id: '7', name: '7' }] },
        ],
        use: ['A pattern: it places the search field drawn as a button, a dialog at the top, the large field as its head and a list in a layer under it, and sets nothing of their look.',
            'In the .hk-topbar-field a <button class="hk-search hk-pill hk-opens" data-dialog="<id>" aria-label="Search …" aria-keyshortcuts="Control+K /"> as the search field\'s A button that opens a dialog says (Search, then <kbd class="hk-key-sign">Ctrl K</kbd>); outside the field (it is hidden as it gives way), after the bar, <dialog class="hk-dialog hk-wide hk-top hk-search-popup" id="<id>" aria-label="Search …"> holding a <label class="hk-search hk-large"> (its input autofocus) and one <div class="hk-list hk-in-layer">, empty and gone until the app fills it.',
            'topbar.js opens it on Ctrl K (⌘K) and / from any screen whose bar is shown; the reader, with no bar, has none. It closes by the layers\' rule (closeDialog when a result is opened); leave when the owner closes it, the typed words kept for the app to keep or empty.',
            'What it finds, written into the list as the list part says for its kind Rows in a layer with Rows in their own scroll: while empty its groups (each a section.hk-group, its .hk-group-head an <h3> and one action: a button.hk-button.quiet that acts here, or <a class="hk-see-all" href> that goes, over a <div role="listbox" aria-labelledby="<its h3>">); typed, one <div role="listbox" aria-label="Results">, then the .hk-list-foot with <a href><span>199 results</span> · Open with filter</a>; each result a <div class="hk-row" role="option" aria-selected="false"> holding an <a class="hk-row-main" href> (the img.hk-picture alt="", a .hk-row-text with the title, the typed words in <mark>, and one or two .hk-note.hk-faint lines) and, unless the row ends in nothing, a .hk-row-end. Too short or nothing found, the list\'s .hk-empty with its one line.',
            'topbar.js makes the field a field over a list (choosing.js), a combobox keeping focus: ↓ ↑ choose a row, never wrapping, Enter clicks the chosen row\'s [data-hk-act] or .hk-row-main (the first row\'s with none chosen); the app opens it there and calls closeDialog. The app drops an answer that comes back after a newer one was asked.'] },
];
