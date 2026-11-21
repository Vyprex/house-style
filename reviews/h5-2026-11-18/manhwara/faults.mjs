// Manhwara's own patterns, the shelf and the detail screen (patterns step 2a), the bell's list and
// what the global search finds (step 2b): the faults the kit's faults.mjs planted in them until they
// left the kit, each in kit.css (now patterns.css here) or in their recipe (now recipes/ here) for the
// check named (now checks.mjs here) in the suite named. Not run here. At Manhwara's H5 carry, each
// planted in its own stylesheet or code for its own check, and seen caught before that check is
// trusted (README.md). Those for the catalogue's check that CSS under a pattern's classes sets layout
// alone go to Manhwara's own such check, as its rules are its own.

const css = 'kit/web/kit.css', lo = 'list-options';

export const faults = [
    // A shelf (H5, item 8).
    { name: 'shelf top low', file: css, text: '.hk-shelf > .hk-list-top { min-height: var(--control-height); }', with: '', suite: lo, check: 'shelf: its top 40 high' },
    { name: 'shelf top centred', file: css, text: '.hk-shelf > .hk-list-top:has(> .hk-list-title + .hk-end) { align-items: baseline; align-content: center; }', with: '', suite: 'configurator', check: 'shelf: items=few changes what the stage shows' },
    { name: 'shelves 48 apart', file: css, text: '.hk-shelf + .hk-shelf { margin-top: 40px; }', with: '.hk-shelf + .hk-shelf { margin-top: var(--space-7); }', suite: lo, check: 'shelf: its top 40 high' },
    { name: 'shelf dressed', file: css, text: '.hk-shelf + .hk-shelf { margin-top: 40px; }', with: '.hk-shelf + .hk-shelf { margin-top: 40px; color: var(--accent); }', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    // A detail screen (H5, item 12).
    { name: 'detail not isolated', file: css, text: '.hk-detail { position: relative; isolation: isolate;', with: '.hk-detail { position: relative;', suite: 'configurator', check: 'detail stage: the art across its top' },
    { name: 'detail side scrolls away', file: css, text: '.hk-detail-side { position: sticky; top: 24px;', with: '.hk-detail-side { position: static; top: 24px;', suite: 'configurator', check: 'detail stage: two columns' },
    { name: 'detail columns 32 apart', file: css, text: 'grid-template-columns: 260px minmax(0, 1fr); gap: 36px; padding-top: 120px; }', with: 'grid-template-columns: 260px minmax(0, 1fr); gap: var(--space-6); padding-top: 120px; }', suite: 'configurator', check: 'detail stage: two columns' },
    { name: 'detail cover close', file: css, text: '.hk-detail-side > .hk-cover { margin-bottom: 8px; }', with: '', suite: 'configurator', check: "detail stage: the cover the column's width" },
    { name: 'detail facts close', file: css, text: '.hk-detail-side > .hk-facts { margin-top: 10px; }', with: '', suite: 'configurator', check: "detail stage: the cover the column's width" },
    { name: 'detail dressed', file: css, text: '.hk-detail-main { min-width: 0; }', with: '.hk-detail-main { min-width: 0; color: var(--accent); }', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    // The bell's list (H5, items 5 and 20; patterns step 2b).
    { name: 'bell list 400 wide', file: css, text: '.hk-popover.hk-bell-list[popover] { width: 414px;', with: '.hk-popover.hk-bell-list[popover] { width: 400px;', suite: 'configurator', check: 'bell stage, top bar: the list under the bell' },
    { name: 'bell list on the screen\'s figures', file: 'kit/configurator/recipes/bell.js', text: 'class="hk-bell-list" label="New chapters"><div class="hk-list hk-in-layer">', with: 'class="hk-bell-list" label="New chapters"><div class="hk-list">', suite: 'configurator', check: 'bell stage, top bar: the list under the bell' },
    { name: 'bell See all the kit\'s link', file: 'kit/configurator/recipes/bell.js', text: '<a class="hk-see-all" href="#new-chapters">', with: '<a class="hk-link" href="#new-chapters">', suite: 'configurator', check: 'bell stage, top bar: a row rounded' },
    { name: 'bell row kept once read', file: 'kit/configurator/recipes/bell.js', text: 'row.remove();', with: '', suite: 'configurator', check: 'bell stage, by the keys' },
    { name: 'bell focus lost once read', file: 'kit/configurator/recipes/bell.js', text: "if (next) next.querySelector('.hk-row-main').focus(); else", with: 'if (false) ; else', suite: 'configurator', check: 'bell stage, by the keys' },
    { name: 'bell list open on a row pressed', file: 'kit/configurator/recipes/bell.js', text: 'close(list);', with: '', suite: 'configurator', check: 'bell stage: a row pressed' },
    { name: 'a colour under the bell', file: css, text: '.hk-popover.hk-bell-list[popover] { width: 414px; box-sizing: border-box; padding: 6px; }', with: '.hk-popover.hk-bell-list[popover] { width: 414px; box-sizing: border-box; padding: 6px; color: var(--text-muted); }', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    { name: 'a font under the bell', file: css, text: '.hk-bell-list > .hk-in-layer { display: flex;', with: '.hk-bell-list > .hk-in-layer { font-size: var(--type-secondary); display: flex;', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    // What the global search finds (H5, items 3 and 20; patterns step 2b).
    { name: 'found See all the kit\'s link', file: 'kit/configurator/recipes/global-search.js', text: '<a class="hk-see-all" href="#search?sort=trending">', with: '<a class="hk-link" href="#search?sort=trending">', suite: 'configurator', check: 'global search, See all in its heading line' },
    { name: 'found foot not the list\'s', file: 'kit/configurator/recipes/global-search.js', text: '+ `<div class="hk-list-foot"><a href="#search?q=', with: '+ `<div><a href="#search?q=', suite: 'configurator', check: 'global search, typed:' },
    { name: 'found note not the empty line', file: 'kit/configurator/recipes/global-search.js', text: 'const emptyLine = words => `<div class="hk-empty"><p>${words}</p></div>`;', with: 'const emptyLine = words => `<div class="hk-empty"><p style="text-align: left; width: 100%">${words}</p></div>`;', suite: 'configurator', check: 'global search: too short' },
    { name: 'found nothing at the end keeps it', file: 'kit/configurator/recipes/global-search.js', text: "if (o.end === 'none') return", with: 'if (false) return', suite: 'configurator', check: 'global search, nothing at the end' },
    { name: 'found 5 in all keeps Recent whole', file: 'kit/configurator/recipes/global-search.js', text: 'recent.slice(0, inAll)', with: 'recent', suite: 'configurator', check: 'global search, while empty' },
    { name: 'found 5 in all keeps Trending whole', file: 'kit/configurator/recipes/global-search.js', text: 'trending.slice(0, inAll - lately.length)', with: 'trending', suite: 'configurator', check: 'global search, while empty' },
    { name: 'found a group with none keeps its heading', file: 'kit/configurator/recipes/global-search.js', text: '(hot.length ? group(', with: '(true ? group(', suite: 'configurator', check: 'global search, while empty' },
    { name: 'found Recent on the stage dead', file: 'kit/configurator/recipes/global-search.js', text: "searched.slice(0, o.recent === 'none' ? 0 : Number(o.recent))", with: 'searched.slice(0, 2)', suite: 'configurator', check: 'global-search: recent=none' },
];
