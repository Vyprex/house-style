// The kit's catalogue: every part in INTERFACE.md's order, and the freedom each leaves a project.
// A project reads it to learn what it may pick; kit.html (the configurator) builds its pages and
// controls from it; the checks hold the kit to it (an option that changes nothing, or a class in
// kit.css that no option names, fails).
//
// A part: `id` (its page, kit.html#<id>), `name`, `group` (its tier the group's: a group of
// patterns holds patterns alone, each placing parts and owning no piece of its own, its CSS setting
// layout alone: INTERFACE.md, the screen patterns), `line` (where INTERFACE.md says it),
// `state` — 'built'; 'agreed', built when a project's screen needs it; or 'waiting', left until a
// project wants it, as no project shows it, `wants` naming that project where one is known — `options`,
// `content` (what a project fills in freely: words, how many, which), `fixed` (what no project
// changes), `classes` (the classes of its markup that no option names: what a project writes for
// the part itself, its pieces and the marks it sets on one of them, as .primary on a button), and,
// until the part has a recipe on the configurator, `fixture`: the section of web/test/fixture.html
// that shows it, with the headings of its cards where the section holds more; `use`: how an app
// works with it beyond its markup (its keys, events, what a framework must leave to the kit).
// `loading` below says how an app loads the kit.
//
// `internal` below names the classes the kit's own scripts put in place, which a project never
// writes. Every class in kit.css is an option's (in its `how`), a part's or internal; one that is
// none fails (web/test/catalogue.test.mjs).
//
// An option: `id` (its key in the address, kept when its name changes, so links keep working),
// `name` (what changes on the stage, in everyday words), `says` (one plain line of what it does,
// shown under its control), `group` (the heading it stands under on the configurator's side, the
// groups in the order the part reads, top to bottom, as are the options in a group; an option not
// built yet stands last whatever its group), `values` (each `{ id, name, how }`, its name the
// result, `how` the class, attribute or custom property that switches it on) or `onoff: true` with
// its own `how`, `default`, and `state` as a part's (on the option or on one value), `needs`
// (`{ option: [values] }`: shown only with those) and `why` (the house's reason when it is not
// shown; one per option needed, or one for all); a value may have its own `needs` and `why`
// (whyNotValue). needsOf and needsOfValue list every condition unmet.
//
// An option may instead be an order of the app's own content (INTERFACE.md, What each part may
// vary: the project's, in its markup, a kit default where it writes none): `order` its items, each
// `{ id, name }`, and `howOf(ids)` the markup for some of them in an order. Its values are every
// choice of them in every order, each id its items' ids joined by "-" ("none" for none), so the
// address names any of them; the configurator shows it as rows to drag and switch, not a list.

/** The catalogue's tiers (INTERFACE.md, the house kit): the look, the parts (the behaviour's among
 *  them) and the patterns, which place parts; the configurator's side lists each under its name, a
 *  tier of one group with no group heading of its own. */
export const tiers = [
    { id: 'look', name: 'The look' },
    { id: 'part', name: 'Parts' },
    { id: 'pattern', name: 'Patterns' },
];
/** The groups, each in one tier, a tier's groups together and the tiers in their order. */
export const groups = [
    { id: 'look', name: 'The look', tier: 'look' },
    { id: 'controls', name: 'Controls', tier: 'part' },
    { id: 'layers', name: 'Menus, panels and dialogs', tier: 'part' },
    { id: 'parts', name: 'The parts every app has', tier: 'part' },
    { id: 'rail', name: 'The bars and moving around', tier: 'part' },
    { id: 'shell', name: 'The shell and its layers', tier: 'pattern' },
    { id: 'screens', name: 'Screens', tier: 'pattern' },
];

const built = 'built';
/** Agreed in INTERFACE.md, built when a project's screen needs it (STATUS § Next, the 2026-11-12 plan). */
const agreed = () => ({ state: 'agreed' });
/** Left until a project wants it (the owner's word, 2026-11-10): no project shows it, so nothing to measure. */
const waiting = wants => ({ state: 'waiting', ...(wants ? { wants } : {}) });

// The top bar's ways below its least, and the stage's icons at its end in the bar's order (the
// shell's options; topbar.js).
// The list's kinds but the one in a layer, whose rows are a menu's: no head row, picking, filters
// or columns.
const notLayer = ['page', 'box', 'cards', 'covers'];
const shellWays = [{ id: 'words', name: 'The places\' words' }, { id: 'more', name: 'Icons into More' }, { id: 'search', name: 'The search into an icon' }];
const shellIcons = [{ id: 'bell', name: 'New chapters' }, { id: 'downloads', name: 'Downloads' }, { id: 'settings', name: 'Settings' }];
const withMore = orderIds(shellWays.map(w => w.id)).filter(id => id.split('-').includes('more'));
/** The bell's count on the stage of the top bar, the rail and the shell alike. */
const stageCount = { id: 'count', name: 'The bell\'s count', says: 'On the stage only, the app\'s own content: how many new chapters the bell counts.', group: 'On the stage only', default: '19', values: [
    { id: 'none', name: 'None' }, { id: '3', name: '3' }, { id: '19', name: '19' }, { id: '128', name: '128' }] };

export const parts = [
    // --- The look ---------------------------------------------------------------------------
    { id: 'themes', name: 'Themes', group: 'look', state: built, line: 'The look',
        content: 'The presets the owner keeps: any number, each a name, a background and an accent.',
        fixed: ['Eight shipped presets, Midnight Blue first', 'Every other colour derived from the two', 'Restore the shipped presets', 'Painted before the first frame'],
        fixture: { section: 'themes' } },
    { id: 'colours', name: 'Colours', group: 'look', state: built, line: 'The look',
        fixed: ['Surfaces neutral grey steps, never tinted', 'The accent marks what to act on, never a surface', 'Contrast floors: text 8:1, muted, accent and status 4.5:1, faint and outlines 3:1', 'Status colours for statuses alone'],
        fixture: { section: 'colours' } },
    { id: 'type', name: 'Type', group: 'look', state: built, line: 'The look',
        classes: ['hk-title', 'hk-heading', 'hk-note', 'hk-faint', 'hk-ink', 'hk-figure', 'hk-figures'],
        use: ['.hk-title a screen\'s heading, .hk-heading a section\'s; .hk-secondary a grey line in the body\'s size less one, .hk-note small and grey; .hk-faint the faint ink, for what is read last beside what matters (a date in a row); .hk-ink full ink, over a row\'s grey figures and over .hk-secondary\'s or .hk-note\'s grey (their size kept), for the one line that moves among grey ones (the chapter downloading); .hk-figure the one large number; .hk-figures figures of one width.'],
        fixed: ['The system font', 'Sizes 11 to 34 on one scale', 'Figures of one width wherever they change'],
        fixture: { section: 'type' } },
    { id: 'space', name: 'Space and radii', group: 'look', state: built, line: 'The look',
        fixed: ['Seven steps of space, 4 to 48', 'Large cards 18, controls 12, small parts 8'],
        fixture: { section: 'space' } },
    { id: 'motion', name: 'Motion', group: 'look', state: built, line: 'The look',
        content: 'A switch for each kind of movement the app has.',
        fixed: ['One setting, Off · Fast · Normal · Slow', 'Off overrides every switch'],
        fixture: { section: 'motion' } },
    { id: 'icons', name: 'Icons and signs', group: 'look', state: built, line: 'Icons and signs',
        fixed: ['Lucide, stroke 1.8, round ends', 'One icon, one meaning, in every app', 'A sign on the open side of its words',
            'In a line of words their size a step up, 15 beside 13 px, 14 beside 12, in their colour, before them'],
        classes: ['hk-icon'],
        use: ['iconSvg(name) from icons.js gives an icon as markup, for a framework that writes markup; fillIcons(root) draws each <svg data-icon="<name>"> under root, its classes kept. An icon stands in a kit part as the part\'s own svg.hk-icon, never wrapped in another element.'],
        fixture: { section: 'icons' } },

    // --- Controls ---------------------------------------------------------------------------
    { id: 'tick-boxes', name: 'Tick boxes', group: 'controls', state: built, line: 'Which control for what, 1',
        fixed: ['Only to pick rows of a list, or several of a set in one answer', 'Never for a setting'],
        classes: ['hk-check', 'hk-tick', 'hk-some'],
        fixture: { section: 'controls', cards: ['1 · Tick boxes'] } },
    { id: 'switch', name: 'A switch', group: 'controls', state: built, line: 'Which control for what, 2',
        content: 'Its words.',
        fixed: ['Applies at once', 'Its words toggle it, never the space around them', 'The reset arrow on its open side while off its default'],
        fixture: { section: 'controls', cards: ['2 · A switch'] } },
    { id: 'pills', name: 'A row of pills', group: 'controls', state: built, line: 'Which control for what, 3',
        content: 'The choices and their words, as many as fit one line at the narrowest width.',
        fixed: ['The chosen pill grey unless the project says why the accent', 'Nothing moves when another is chosen'],
        options: [
            { id: 'look', name: 'Pill style', says: 'One shared grey bar, or apart with the chosen filled.', group: 'Shape', default: 'joined', values: [
                { id: 'joined', name: 'Joined in one bar', how: 'hk-segmented' },
                { id: 'apart', name: 'Separate pills', how: 'hk-segmented.hk-apart' }] },
            { id: 'widths', name: 'Pill widths', says: 'All as wide as the longest word, or each its own.', group: 'Shape', default: 'one', values: [
                { id: 'one', name: 'All as wide as the longest', how: 'hk-segmented' },
                { id: 'own', name: 'Each fits its word', how: '.hk-own-widths' }],
                needs: { look: ['joined'], icons: ['off'] }, why: { look: 'pills apart are each their own word\'s width', icons: 'icon pills are each 34 wide' } },
            { id: 'icons', name: 'Icons instead of words', says: 'An icon in each pill, its word in a tooltip.', group: 'Shape', onoff: true, default: 'off', how: 'hk-segmented.hk-icons, each button\'s aria-label its tooltip',
                needs: { look: ['joined'] }, why: 'built so far on the joined ground (a list\'s view switch)' },
            { id: 'count', name: 'Count in each pill', says: 'A number after each pill\'s word: how many it shows.', group: 'In each pill', onoff: true, default: 'off', how: '.hk-count in each pill, --hk-count-digits on the row',
                needs: { icons: ['off'] }, why: 'a count stands after a pill\'s word' },
            { id: 'swatch', name: 'Colour dot in each pill', says: 'A dot of colour before each pill\'s word.', group: 'In each pill', onoff: true, default: 'off', how: '.hk-swatch in each pill, --hk-swatch on it',
                needs: { icons: ['off'] }, why: 'a swatch stands before a pill\'s word' },
        ] },
    { id: 'cycle', name: 'A cycle button', group: 'controls', state: built, line: 'Which control for what, 4',
        content: 'Its two modes and its label.',
        fixture: { section: 'controls', cards: ['4 · A cycle button'] } },
    { id: 'chips', name: 'Chips', group: 'controls', state: built, line: 'Which control for what, 5',
        content: 'The set and its words.',
        fixed: ['A chosen chip marked in the accent, unless choosing it removes the thing: then the danger red\'s tint (hk-chips.danger)'],
        options: [
            { id: 'count', name: 'Count on each chip', says: 'A number after each chip\'s word.', group: 'In each chip', onoff: true, default: 'off', ...waiting() },
            { id: 'swatch', name: 'Colour dot on each chip', says: 'A dot of colour before each chip\'s word.', group: 'In each chip', onoff: true, default: 'off', ...waiting() },
            { id: 'picture', name: 'Picture and tick on each chip', says: 'A small picture on each chip, ticked while it is chosen.', group: 'In each chip', onoff: true, default: 'off',
                how: 'an img.hk-picture (alt="") and a <span> of its title in each chip\'s button; hk-chips draws the tick box before the picture, ticked while the chip is chosen, a press anywhere on the chip ticking it. 280 at most, the title cut with …; hk-chips.danger where ticking removes the thing' },
        ],
        fixture: { section: 'controls', cards: ['5 · Chips'] } },
    { id: 'menu', name: 'A menu', group: 'controls', state: built, line: 'Which control for what, 6',
        content: 'Its items, and the actions on a row.',
        fixed: ['Opened from a button showing the current value', 'The current item shaded, no tick', 'A sort menu: the sorts, then the two orders of the one chosen', 'A sort picked comes in its own order; the current one picked again stays', 'Opens where there is room'],
        classes: ['hk-menu-head', 'hk-sort-sign', 'danger'],
        use: [
            'A facet\'s count: the .hk-count last in it, its figure the app\'s (what picking it would leave); the menu sets --hk-count-digits (2 when not set) to the most figures a count can have, so the facets\' words keep one room whatever the counts. A count of 0: the facet aria-disabled="true" with its reason in data-tip ("Picked, it would leave no series"), unless it is picked, so it can still be taken off.',
            'In a menu of one of many, a button with no data-value is an action beside the choices, under an <hr> (Remove from library under the statuses): it closes the menu and changes no value.',
            'A field over the facets: what it finds the app writes into the .hk-menu-list under it, the picked first, then as many as it gives; a grey line there (what to type, nothing found, how many more) is a p.hk-menu-head in that .hk-menu-list, after the facets.',
        ],
        options: [
            { id: 'order', name: 'Sort menu', says: 'Ways to sort, then the two directions of the chosen.', group: 'What it is for', onoff: true, default: 'off', how: 'hk-menu[order], data-first on an item; data-orders its two orders\' words, its own first (else Ascending and Descending; one word, one order); its button a .hk-sort-sign, the value, then ⌄' },
            { id: 'facets', name: 'Filter choices', says: 'A filter\'s choices, opened from its chip over a list.', group: 'What it is for', default: 'none', values: [
                { id: 'none', name: 'Not a filter' },
                { id: 'one', name: 'Pick one, the menu closes', how: 'hk-menu[facets="one"] opened from an hk-filter' },
                { id: 'several', name: 'Pick several, the menu stays open', how: 'hk-menu[facets="several"] opened from an hk-filter' }] },
            { id: 'columns', name: 'Choices in columns', says: 'A long set of choices laid out in two columns.', group: 'The choices', onoff: true, default: 'off', how: '.hk-menu-columns around the facets, --hk-menu-columns its count (2)',
                needs: { facets: ['several'] }, why: 'columns hold several picked at once' },
            { id: 'field', name: 'Search box over the choices', says: 'A box at the top finds a choice in a long set.', group: 'The choices', onoff: true, default: 'off', how: 'label.hk-search first in the menu, the facets found in a .hk-menu-list under it; the menu --hk-menu-width (254). The field keeps focus, a field over a list: ↓ ↑ choose a facet, never wrapping, Enter picks it, or the first',
                needs: { facets: ['one', 'several'] }, why: 'a field finds facets in a set too long to list' },
            { id: 'own', name: 'Slider for a value of one\'s own', says: 'A slider under the choices for a value of one\'s own.', group: 'The choices', onoff: true, default: 'off',
                how: 'a facet button[data-own="{n}+ chapters"] holding only its .hk-count, then an hk-slider; the menu writes the facet\'s words and value ("own:{n}") as the slider moves and says slide (detail: { value: n }) for the app to write the count; let go, it is picked and the menu stays open; the menu\'s value set to "own:{n}" moves the slider there',
                needs: { facets: ['one', 'several'] }, why: 'a value of one\'s own is a filter\'s, beside its facets' },
            { id: 'detail', name: 'Count at an item\'s end', says: 'A number at an item\'s end: how many it would leave.', group: 'Each item', onoff: true, default: 'off', how: '.hk-count last in the item' },
        ],
        fixture: { section: 'layers', cards: ['6 · A menu, one of many', 'Actions on a row: its ⋮, or a right-click', 'A status picker', 'Facets of a filter'] } },
    { id: 'button', name: 'A button with words', group: 'controls', state: built, line: 'Which control for what, 7',
        content: 'Its words, and which button each is: plain, the main action (.primary), a minor action beside others (.quiet), one that destroys (.danger), an action in running text (.inline).',
        fixed: ['At most one filled accent button on a screen', 'Greyed, never hidden, saying why', 'A quiet button: its icon and words muted, no ground but under the pointer',
            'An action in running text: the accent, 600, the line\'s height, underlined under the pointer'],
        classes: ['hk-button', 'primary', 'quiet', 'danger', 'inline'],
        options: [
            { id: 'small', name: 'Smaller size', says: 'A button 32 high, for the selection bar and beside a row\'s small controls.', group: 'Size', onoff: true, default: 'off',
                how: '.hk-button.small; a button in an hk-selection-bar is small without it' },
            { id: 'progress', name: 'Saying how far', says: 'A button that also says how far: a line along its foot, its words at its start, a count of what is new.', group: 'How far', onoff: true, default: 'off',
                how: '.hk-button.hk-progress-button (.small in a row, .hk-fill as wide as its cell) with style="--value: <0–1>": its words in a span first, then an .hk-badge where something is new, then an icon; .new puts the line in the accent' },
            { id: 'fill', name: 'As wide as its column', says: 'A button as wide as the column it stands in, as a detail screen\'s main action and the one under it.', group: 'Size', onoff: true, default: 'off',
                how: '.hk-button.hk-fill: as wide as its cell, its words centred' },
            { id: 'cover', name: 'Cover above', says: 'On the stage only, what the app places: the cover large over the column, as a detail screen\'s; its width, 18 corners, the kit\'s deep shadow, and opening nothing, it keeps its size under the pointer.', group: 'On the stage only', onoff: true, default: 'off',
                how: '<div class="hk-cover"><div class="hk-cover-picture hk-large"><img alt=""></div></div>, as wide as what holds it', needs: { fill: ['on'] }, why: 'it stands over the column the buttons fill' },
            { id: 'library', name: 'In the library', says: 'On the stage only, the app\'s own state: not yet in the library, Bookmark under the main action; in it, the status picker at a button\'s size in its place, so nothing under it moves.', group: 'On the stage only', onoff: true, default: 'off',
                how: 'hk-status.hk-fill.hk-large in the button\'s place: 40 high, 12 corners, 14 px', needs: { fill: ['on'] }, why: 'it stands in the column the buttons fill' },
        ],
        use: ['The kit has one small size, 32 high: the small button, the small icon button and every control set in a row. In the selection bar every button and its × are small by the bar itself; elsewhere .small is for a button on one line with small controls, never to fit more in.',
            'A progress button names what it does in its aria-label (Read chapter 142, 3 new), its words being only figures; its --value is what is done, 0 to 1, the app\'s to set.',
            'An action in a sentence (Log in, where a line says what waits for it): button.hk-button.inline among the words, taking their size; one that goes somewhere is a link instead.'] },
    { id: 'icon-button', name: 'An icon button', group: 'controls', state: built, line: 'Which control for what, 8',
        fixed: ['A tooltip on the desktop'],
        options: [
            { id: 'small', name: 'Smaller size', says: 'A smaller icon button, for actions inside a row.', group: 'Size', onoff: true, default: 'off', how: '.hk-icon-button.small' },
            { id: 'busy', name: 'Turning while busy', says: 'The icon turns while what it started is still running.', group: 'State', onoff: true, default: 'off', ...waiting() },
        ],
        fixture: { section: 'controls', cards: ['8 · Icon buttons, with tooltips'] } },
    { id: 'link', name: 'A link', group: 'controls', state: built, line: 'Which control for what, 9',
        fixed: ['In the accent, among grey words too', 'Underlined under the pointer', '↗ where it leaves the app',
            'See all alone in the quiet look: the muted grey with › 14, under the pointer the strong hairline and full ink; 32 high at a shelf\'s end, 24 in a heading line, the whole width at a list\'s foot'],
        classes: ['hk-link', 'hk-see-all'],
        fixture: { section: 'controls', cards: ['9 · Links'] } },
    { id: 'slider', name: 'A slider', group: 'controls', state: built, line: 'Which control for what, 10',
        fixed: ['Its value beside it, typed when tapped, clamped, not snapped', 'The reset arrow on the value\'s open side'],
        options: [
            { id: 'ends', name: 'Words at both ends', says: 'A word at each end of the track, such as Slow and Fast.', group: 'Around the track', onoff: true, default: 'off', ...agreed() },
            { id: 'word', name: 'Value as a word', says: 'The value beside it said as a word, such as Medium, in place of a number.', group: 'Around the track', onoff: true, default: 'off',
                how: 'words="100:The end" names values (value:word, joined by |), the others their figures and unit, typed as before, a word too; stops="256:256 MB|512:512 MB|…" a slider of stops, its value the stop\'s own, shown not typed, stepped by ← and →. The value\'s room (.hk-slider-room) its longest word\'s, 64 at least' },
            { id: 'mark', name: 'Mark at the default', says: 'A small mark on the track where its default is.', group: 'Around the track', onoff: true, default: 'off',
                how: 'mark (with default): a line 2 × 10 in the faint grey across the track, the track over its middle, where the thumb stands at the default and under it there; for stops, at the default stop' },
        ],
        fixture: { section: 'controls', cards: ['10 · A slider', 'A slider in words'] } },
    { id: 'answers', name: 'Answer lines', group: 'controls', state: built, line: 'Which control for what, 11',
        content: 'The question\'s answers, their words and details; whether a press acts at once or picks one to confirm.',
        fixed: ['Full width, one height', 'A press acts at once and leaves no checked state; picked then confirmed, a radio group', 'The grey shade under the pointer, never the accent'],
        classes: ['hk-answers', 'hk-answer'],
        options: [
            { id: 'detail', name: 'Grey line of detail', says: 'A smaller grey line beside an answer\'s words, cut short where the line is.', group: 'The answers', onoff: true, default: 'off',
                how: 'an .hk-note after the answer\'s words' },
            { id: 'danger', name: 'One answer in red', says: 'An answer that destroys something, its words in the danger red.', group: 'The answers', onoff: true, default: 'off',
                how: '.hk-answer.danger' },
            { id: 'own', name: 'Typing one\'s own answer', says: 'A last line holding its own controls, for an answer none of the others gives: a number to set, a search, or a status to pick.', group: 'The answers', onoff: true, default: 'off',
                how: '.hk-answer.hk-own (a group, last): its name first, an .hk-note inside it; then its words and small controls (hk-number.small and a small button that sets, greyed while what is typed is wrong, the detail saying why; or two .hk-search.hk-pill; or an hk-status value="" placeholder="Pick a status" with its own hk-menu, its change answering); nothing found an .hk-note after it' },
            { id: 'grid', name: 'Grid of pictures', says: 'The answers as a grid of pictures to choose among, two to a line.', group: 'The answers', onoff: true, default: 'off',
                how: '.hk-answers.hk-grid holding the answers, each an .hk-picture and an .hk-row-text (the title, then an .hk-note); grid-template-columns for an app\'s own grid' },
        ] },
    { id: 'field', name: 'A field', group: 'controls', state: built, line: 'Which control for what, 12',
        fixed: ['Enter confirms, Esc leaves', 'A wrong value says why on its own line, its button greyed', 'Grey focus', 'Its caption does not take the caret'],
        classes: ['hk-field-row', 'hk-input'],
        options: [
            { id: 'number', name: 'Number with its unit', says: 'A number with its unit after it, typed or stepped by the ↑ and ↓ keys within its range.', group: 'What it takes', onoff: true, default: 'off',
                how: 'hk-number (min, max, step, decimals, unit, placeholder, label, required); .small in a row, in an hk-selection-bar small by the bar' },
            { id: 'lines', name: 'Several lines', says: 'A taller field for text of several lines.', group: 'What it takes', onoff: true, default: 'off', ...agreed() },
            { id: 'mono', name: 'Code type', says: 'Letters of one width, for code or keys.', group: 'What it takes', onoff: true, default: 'off', ...agreed() },
        ],
        use: ["A number: hk-number, its value a number or null (empty, unless required); change for each value kept and each step, confirm on Enter, leave on Esc, never for a value a script sets. Its width is 80, 56 small; --hk-number-width where its figures and unit want more. The decimals it keeps are the step's unless decimals says; format (a property) writes the value otherwise; an app's own rounding stays its own (Manhwara's whole points for Asura)."] },
    { id: 'search', name: 'The search field', group: 'controls', state: built, line: 'What each part may vary, the search field',
        content: 'Its placeholder, saying what is searched; its width (300 in a list\'s tools); what the app does with the words.',
        fixed: ['Its × empties it and changes nothing else', 'Esc leaves it, the text kept', 'Grey focus'],
        classes: ['hk-search-clear'],
        options: [
            { id: 'shape', name: 'Shape', says: 'Rounded corners as other fields have, or round ends.', group: 'Shape', default: 'field', values: [
                { id: 'field', name: 'Box', how: 'label.hk-search' },
                { id: 'pill', name: 'Pill', how: 'label.hk-search.hk-pill' }] },
            { id: 'large', name: 'Large', says: 'A field 48 high, as the head of a dialog that searches.', group: 'Shape', onoff: true, default: 'off', how: '.hk-search.hk-large' },
            { id: 'opens', name: 'A button that opens a dialog', says: 'Drawn as the field, it opens a dialog where the searching is done; a key sign at its end.', group: 'What it does', onoff: true, default: 'off',
                how: 'button.hk-search.hk-opens (.hk-pill for the pill) with data-dialog naming the dialog, aria-label, aria-keyshortcuts: svg.hk-icon data-icon="search", a <span> with its words, then kbd.hk-key-sign with its keys (Ctrl K)' },
        ] },
    { id: 'colour', name: 'A colour', group: 'controls', state: built, line: 'The parts every app has, a setting',
        fixture: { section: 'controls', cards: ['A colour'] } },
    { id: 'progress', name: 'Progress and the ranked bar', group: 'controls', state: built, line: 'The parts every app has, progress',
        fixed: ['A bar with no mark at its end', 'A ranked bar has nothing behind it'],
        classes: ['hk-progress', 'hk-rank', 'halted'],
        fixture: { section: 'controls', cards: ['Progress'] } },
    { id: 'place-picker', name: 'A place picker', group: 'controls', state: built, line: 'What each part may vary, a place picker',
        fixed: ['Six places, top and bottom, each left, centre or right', 'The chosen one\'s mark in the accent: it is what is being placed'],
        use: ['hk-place value="bc" (tl tc tr bl bc br) with label or aria-labelledby, and default for its reset arrow; it builds its own six buttons, each named in its tooltip. A radio group: ← → move through the six, ↑ ↓ between top and bottom, each move choosing; change with detail.value. In a .hk-setting-row.hk-stacked its name (Bottom centre, also el.name) is written into the row\'s .hk-setting-value'],
        fixture: { section: 'controls', cards: ['A place picker'] } },
    { id: 'stepper', name: 'A stepper', group: 'controls', state: built, line: 'What each part may vary',
        fixed: ['An arrow with no step that way greyed, its tooltip saying why', 'The list under the middle, not over the screen: a pill search, the current row shaded as in a menu'],
        use: ['hk-stepper step="chapter" value="56" with el.items = [{ value, number, name, heading }] (heading by default Chapter 56): the arrows step through them, the middle opens them all with a search (placeholder, empty for its words; Find a chapter, No chapter matches by default), a field over a list (choosing.js): it keeps focus, ↓ ↑ choose a step, never wrapping, Enter picks it, or the first found; change with detail.value. On a raised card (--surface-high), as its shade under the pointer is --surface-low',
            'Without items the app keeps the place: heading, line, first and last; each arrow says step (detail.value -1 or 1), a click on the middle is the app\'s'],
        fixture: { section: 'controls', cards: ['A stepper'] } },
    { id: 'tile', name: 'The tile', group: 'controls', ...waiting('Sonora and Ventura'), line: 'What each part may vary' },

    // --- Menus, panels and dialogs ----------------------------------------------------------
    { id: 'panel', name: 'A panel', group: 'layers', state: built, line: 'Stillness and layout',
        fixed: ['Esc, Back, a click outside close the topmost layer alone', 'Focus back to what opened it', 'Opens where there is room, never off the screen', 'Fits what it holds'],
        fixture: { section: 'layers', cards: ['A panel'] } },
    { id: 'dialog', name: 'A dialog', group: 'layers', state: built, line: 'The parts every app has, ask first',
        content: 'Its question, one sentence of what will happen; its button naming it.',
        fixed: ['Never OK', 'A layer over it closes first'],
        classes: ['hk-dialog', 'hk-dialog-body', 'hk-dialog-title', 'hk-dialog-actions'],
        options: [
            { id: 'close', name: 'Title with ×', says: 'A title line at the top, with a × that closes the dialog.', group: 'Its frame', onoff: true, default: 'off',
                how: '.hk-dialog-head holding the .hk-dialog-title, then button.hk-icon-button.small[data-close] (aria-label Close, the close icon), then where wanted p.hk-dialog-hint (aria-describedby); the × closes it as Cancel does, and focus starts past it. Its foot\'s reset, where it has one, the first .hk-button.quiet in .hk-dialog-actions, at the start' },
            { id: 'width', name: 'Wider dialog', says: 'A dialog 560 wide in place of 440, for wide content such as a table of keys.', group: 'Its frame', onoff: true, default: 'off',
                how: '.hk-dialog.hk-wide' },
            { id: 'top', name: 'At the top', says: 'The dialog 12 % of the window\'s height from its top, a column whose parts shorten as the window does, as a dialog that searches is.', group: 'Its frame', onoff: true, default: 'off',
                how: '.hk-dialog.hk-top: its children a column, each able to shrink (a list in a layer with its rows in their own scroll does); the dialog itself never scrolls' },
        ],
        fixture: { section: 'layers', cards: ['A dialog, and a layer over it', 'A dialog with a title and ×, wide'] } },
    { id: 'scrollbar', name: 'The scrollbar', group: 'layers', state: built, line: 'Stillness and layout',
        fixed: ['Never snaps a scroll'],
        fixture: { section: 'scrolling', cards: ['A box that scrolls', 'Nothing to scroll'] } },

    // --- The parts every app has ------------------------------------------------------------
    { id: 'list', name: 'A list of things', group: 'parts', state: built, line: 'The parts every app has, a list of things',
        content: 'The heading\'s words, the columns and their widths (the title var(--hk-title), each other minmax(its floor, its width) in px), the rows\' words, the actions in the selection bar, the filters and their words.',
        fixed: [
            'Rows of one height in a list', 'A line at each row\'s top, none under the last',
            'As the list narrows, what gives way: the title\'s room past its longest title, the columns to their floors, the gaps toward 12 only as far as that brings a cut title whole, the title to its floor (200, or its longest title), the gaps to 12 to keep that floor, then a column hides',
            'A list whose rows open ends its rows 24 in, as its sub-rows',
            'The head row lower than a row, its names small, capital, faint',
            'Tick boxes 20, 12 from the list\'s edge, faint until hovered or one is ticked',
            'Shift-click, a drag over tick boxes, Ctrl+A, Esc', 'The selection bar at the window\'s foot: the count, the actions, × last',
            'An action that must ask asks inside the bar, one asking for a value too', 'A menu from the bar opens above it', 'In a box, the wheel moves by whole rows; nothing snaps',
        ],
        classes: ['hk-list-title', 'hk-row', 'hk-group-title', 'hk-card-art',
            'hk-cover', 'hk-cover-picture', 'hk-cover-title', 'hk-corner', 'hk-bottom', 'hk-start', 'hk-sign', 'hk-state', 'hk-state-text', 'warn', 'hk-selection-count', 'hk-bar-gap'],
        use: [
            'The rows are the app\'s: it writes them from its data, and hides or removes them to filter; picks of rows hidden or removed go quietly.',
            'Each row (card, cover card) carries its key in data-pick; hk-picks\' value is the picked keys, as strings — an app with numeric ids turns them back.',
            'hk-picks says change (detail.value) only for the owner\'s own acts, as an input does: a value set from a script says nothing, the app that set it knows.',
            'The bar: <hk-selection-bar for="<the list\'s id>" hidden>; .hk-selection-count with data-count="{n} picked"; the actions; [data-pick-none], the ×, last (its icon and label filled in).',
            'An action that asks first: data-ask="Delete {n} series?", data-ask-one for one, and a value; the bar asks inside itself, and its answer — the action pressed again — says confirm from that button, bubbling through the bar, detail.value the button\'s value: one listener on the bar tells the actions apart by it.',
            'An action that asks for a value: data-field="<a template\'s id>", the template holding its field (an hk-number, small by the bar), data-ask its words (data-ask-one for one) and a value; the field comes focused, the action greyed while it is empty, and Enter or the action says confirm from that button, detail.value the button\'s value and detail.answer the field\'s; Esc or Cancel leaves it unanswered. An action opening a menu: data-menu, the opens-here icon last, which the bar turns up as its menu opens above.',
            'Sorting: hk-sort in the head row and hk-menu[order] both say sort (detail { value, order }); first="descending" (data-first on a menu item) where a sort starts newest or largest first.',
            'Sub-rows: the toggle carries aria-expanded, aria-controls naming its box, its aria-label for the state it is in and data-other-label for the other; a row with nothing to open keeps the column with an empty cell. The box holds .hk-scroll-area > .hk-list with its own --hk-columns, then hk-scrollbar. A click is the kit\'s: it turns aria-expanded, swaps the labels and says change from the toggle, detail.value true when opened. The app answers change, not the click: one that draws the sub-rows only when open draws them then, and a framework setting aria-expanded after its render sets the same value.',
            `A status picker: <hk-status class="hk-fill" menu="<the menu's id>" value="reading">, one hk-menu value="" for every picker on the screen. Its statuses' colours are the app's (a category's own hues, INTERFACE.md), on each item as --hk-swatch, the kit's var(--good), var(--warn) and var(--danger) among them; none, grey. The menu opens with the picker's value; a status picked says change from the picker (detail.value), never from the menu, and the app saves it; the action under the hairline (value="remove") says confirm from the picker, detail.value its value, the picker keeping its status until the app removes the thing or sets value. With no status yet (one's own answer, H4; a cover not in the library, H5), value="" and a placeholder, said in grey; heading="<the app's words>" (Bookmark as) heads the menu opened from it, which then shows no action under the statuses, there being nothing to act on. On a cover: class="hk-corner hk-start" in its .hk-cover, as a chip; with no status, placeholder="Bookmark", the kit drawing + before it and showing it only under the pointer, on the card's focus or while its menu is open. At a button's size, class="hk-fill hk-large" (40 high, 12 corners, 14 px): in a detail screen's first column, standing in Bookmark's place once the thing is in the library.`,
            'A greyed action, a button or a menu item: aria-disabled="true" and its reason in data-tip. The kit stops its click before any listener of the app\'s, so a handler need not check it.',
            'The title\'s floor is 200 unless the list sets --hk-title-floor (px): raise it only where shorter titles would not read, since a column hides sooner for it.',
            'value, order and aria-checked are the kit\'s to write once the element is drawn; a framework sets them as properties after its render, and an opener, a sign or an hk-fit it draws later the kit fills in itself.',
            'A sign on a cover, for a state of the thing that has no column on a cover (Manhwara\'s change waiting to sync): <span class="hk-sign hk-corner hk-bottom" role="img" aria-label="<its words>"> in the .hk-cover, holding its svg.hk-icon; the kit shows the label as its tooltip. Its icon means the state, by the icons\' table. In a grey line (a banner\'s) the same state is that icon alone, an svg.hk-icon before the words in the .hk-secondary, sized by them.',
            'A state line beside the heading, for the state of the work the list holds (Manhwara\'s download queue): <div class="hk-state"> after the heading in its .hk-list-title, then its words in <span class="hk-state-text" role="status">, its sign before them where the state has one (paused, a fault), its buttons after them, small by the line. .warn for a stop the owner did not ask for (a full disk, no connection). The app rewrites the words, sign and buttons as the state changes; the line keeps its height, so nothing below moves. The line is as wide as what it holds; its words cut short, only when the room runs out, rather than wrap: they say the state in one line.',
            'Clear filters, a .hk-button.quiet among the tools, greyed while nothing is set: the app writes aria-disabled="true" and data-tip="No filter is on" as the filters change, and takes both off once one is set. The one in an empty list\'s .hk-empty is never greyed: a filter is set there.',
            'More: <hk-filter menu="<panel id>" label="More filters"> opening <hk-popover id="<panel id>" class="hk-filter-panel"> that holds the rarer filters\' <hk-filter> chips and a lone hk-chips.hk-filter-width, --hk-filter-width on the panel as on the tools. The kit draws More as the filter icon alone, 32 square, its label its name and tooltip, and counts the chips set in the panel (a set hk-filter, a pressed chip) into a badge on its corner and into its tooltip, following them as the app sets them; their menus open over the panel, and a press in the panel closes only the menu.',
        ],
        options: [
            // --- Layout
            { id: 'kind', name: 'Layout', says: 'Rows, rows in a box of their own, rows in a layer, cards or covers.', group: 'Layout', default: 'page', values: [
                { id: 'page', name: 'Rows on the page', how: 'hk-picks on the page: rounded rows, the hover a surface, 64 px' },
                { id: 'box', name: 'Rows in a scrolling box', how: '.hk-scroll > .hk-scroll-area around it, hk-scrollbar: square rows, the faint-ink hover, 44 px' },
                { id: 'layer', name: 'Rows in a layer', how: '.hk-in-layer on the list, in a panel or a dialog, its heading line (.hk-list-title), its groups and its foot inside it: a menu\'s rows, rounded with no line between, 64 px, 76 with two grey lines; rows chosen from a field are role="option" in a role="listbox", the chosen one aria-selected="true", shaded with ↵ at its end' },
                { id: 'cards', name: 'Cards', how: '.hk-card-list of .hk-card' },
                { id: 'covers', name: 'Cover grid', how: '.hk-cover-grid of .hk-cover-card' }] },
            { id: 'views', name: 'View switch', says: 'Icons by the heading switch rows, cards and covers.', group: 'Layout', onoff: true, default: 'off', how: 'hk-segmented.hk-icons.hk-end in .hk-list-top, at the end of the heading\'s line, whether its filters share that line or not; the views the app offers (here rows where the list starts as rows, then cards and covers)',
                needs: { kind: ['page', 'cards', 'covers'] }, why: { kind: 'a list in a box keeps one kind' } },
            { id: 'one-row', name: 'One row', says: 'One line of covers or cards, as many as fit; the rest not drawn, as on a shelf.', group: 'Layout', onoff: true, default: 'off',
                how: '.hk-one-row on the .hk-cover-grid or the .hk-card-list: its first line alone, as many as fit at --hk-cover-width or --hk-card-width (340 by default), 20 apart, at their width whether the line is full or not; those past it not drawn and out of the Tab order (the columns script marks them data-hk-past). A card there: the picture and the title each an opener (<a class="hk-picture" href> holding its img, then an <a href> first in the .hk-row-text), the grey line and the card\'s own controls under the title in the same .hk-row-text',
                needs: { kind: ['cards', 'covers'], views: ['off'], groups: ['off'] }, why: { kind: 'it lays out covers or cards', views: 'a row keeps one view', groups: 'a row is one line, not groups' } },
            // --- Above the list
            { id: 'count', name: 'Count by the heading', says: 'How many items the list holds, beside its heading.', group: 'Above the list', onoff: true, default: 'off', how: '.hk-list-count' },
            { id: 'state-line', name: 'Status line by the heading', says: 'A line by the heading saying how the list\'s work goes, such as when it synced; amber where it stopped.', group: 'Above the list', default: 'off', values: [
                { id: 'off', name: 'None' },
                { id: 'on', name: 'Grey', how: 'div.hk-state after the heading in its .hk-list-title: its words in span.hk-state-text role="status", an icon before them where there is one, its buttons at its end (small by the line)' },
                { id: 'warn', name: 'Amber, stopped', how: 'div.hk-state.warn, for a stop the owner did not ask for: its sign first' }],
                needs: { kind: notLayer }, why: 'a list in a layer says no state of its own' },
            { id: 'one-line', name: 'Filters on the heading\'s line', says: 'The filters share the heading\'s line, not one under it.', group: 'Above the list', onoff: true, default: 'off', how: '.hk-list-top.hk-one-line',
                needs: { kind: notLayer }, why: 'a list in a layer has no filters' },
            { id: 'search', name: 'Search field', says: 'Where the field that searches the list stands.', group: 'Above the list', default: 'top', values: [
                { id: 'none', name: 'None' },
                { id: 'top', name: 'Above the list', how: 'label.hk-search in .hk-list-tools' },
                { id: 'fill', name: 'Above the list, filling its line', how: 'label.hk-search.hk-fill first in .hk-list-tools: it takes the room the filters leave, down to 200 before they wrap; Clear filters and the sort in a second .hk-list-tools under it, 8 below' },
                { id: 'head', name: 'In the header row', how: '.hk-head-cell holding the first name and label.hk-search' }],
                needs: { kind: notLayer }, why: 'in a layer the field, where there is one, is the layer\'s' },
            { id: 'filters', name: 'Filters', says: 'How the owner narrows what the list shows.', group: 'Above the list', default: 'none', values: [
                { id: 'none', name: 'None' },
                { id: 'pills', name: 'Pills, pick one', how: 'hk-segmented in .hk-list-top' },
                { id: 'chips', name: 'Chips, pick several', how: 'hk-chips in .hk-list-tools' },
                { id: 'facets', name: 'Chips that open a menu', how: 'an <hk-filter menu label> for each, opening its hk-menu[facets]; --hk-filter-width on .hk-list-tools (148), hk-chips.hk-filter-width for a lone chip among them' }],
                needs: { kind: notLayer }, why: 'a list in a layer has no filters' },
            { id: 'more', name: 'More, for the rarer filters', says: 'A More button holding the filters used less often.', group: 'Above the list', onoff: true, default: 'off',
                how: '<hk-filter menu="<the panel\'s id>" label="More filters"> last among the chips, opening an hk-popover.hk-filter-panel that holds the rarer filters\' hk-filter chips and the lone chip; --hk-filter-width on the panel too. More counts those set in a badge',
                needs: { filters: ['facets'] }, why: 'More holds chips opening facets' },
            { id: 'sort', name: 'Sorting', says: 'How the owner sorts the list.', group: 'Above the list', default: 'names', values: [
                { id: 'none', name: 'None' },
                { id: 'names', name: 'Click a column\'s name', how: 'hk-sort in .hk-list-head; over cards and covers, or with no head row, where no names stand, the menu' },
                { id: 'menu', name: 'A sort menu', how: 'hk-menu[order] from a .hk-sort-menu button: at the head row\'s end over cards and covers; over rows in a .hk-sort-group, last in .hk-list-tools' },
                { id: 'menu-tools', name: 'A sort menu after the filters', how: 'hk-menu[order] from a .hk-sort-menu button in a .hk-sort-group, last in .hk-list-tools over any kind of list (the menu keeps the group\'s room, the longest name\'s); .hk-start where the group starts a line' },
                { id: 'direction', name: 'Only a direction button', how: '<hk-sort-direction order first orders="Newest first|Oldest first"> in a .hk-sort-group' }],
                needs: { kind: notLayer }, why: 'a list in a layer keeps the app\'s order' },
            { id: 'sort-outlined', name: 'Sort button outlined', says: 'The sort\'s button outlined as the chips beside it.', group: 'Above the list', onoff: true, default: 'off',
                how: '.hk-outlined on the .hk-sort-group: its menu\'s button outlined as the chips are, at their height; without, its own look, unoutlined as Clear filters is (it orders the list, the chips narrow it)',
                needs: { sort: ['menu-tools'], filters: ['chips', 'facets'] },
                why: { sort: 'it is the menu\'s button among the tools that is outlined', filters: 'it is outlined as the chips beside it' } },
            // --- Header row
            { id: 'head', name: 'Header row', says: 'What the row over the items holds, if there is one.', group: 'Header row', default: 'names', values: [
                { id: 'names', name: 'Column names', how: '.hk-list-head, its first cell the pick-all' },
                { id: 'toolbar', name: 'A toolbar', ...waiting() },
                { id: 'none', name: 'None', how: 'no .hk-list-head; the sort, if any, by the menu over the list',
                    needs: [{ groups: ['on'], search: ['none', 'top', 'fill'] }, { picks: ['off'], search: ['none', 'top', 'fill'] }],
                    why: 'with no head row the pick-all stands in each group\'s heading line, and the search field over the list: it needs groups (or no picking) and the search not in the head row' }],
                needs: { kind: notLayer }, why: 'a menu\'s rows have no head row' },
            { id: 'head-top', name: 'Header sticks under the top bar', says: 'The header row stays in sight under the app\'s top bar.', group: 'Header row', onoff: true, default: 'off', how: '--hk-head-top on the list: the height of the bar that stays at the window\'s top',
                needs: { kind: ['page', 'cards', 'covers'], head: ['names'] }, why: { kind: 'a list in a box scrolls inside it, under no bar', head: 'there is no head row' } },
            // --- Selecting rows
            { id: 'picks', name: 'Tick boxes', says: 'Tick boxes pick rows; a bar at the foot acts on them.', group: 'Selecting rows', onoff: true, default: 'on', how: 'hk-picks around the rows, hk-selection-bar for it; without, .hk-list',
                needs: { kind: notLayer }, why: 'a menu\'s rows are not picked' },
            { id: 'pick-menu', name: 'Select menu in the header', says: 'A menu by the header\'s tick box: All, None, Invert.', group: 'Selecting rows', onoff: true, default: 'off',
                how: 'button.hk-pick-menu data-menu="<its id>" after the head row\'s tick box, opening an hk-menu of the app\'s: the kit writes All, None and Invert first; the app\'s own rules under a line, each a button data-rule="word" (data-none its reason where it picks nothing), picking the rows whose data-rules holds the word. The box\'s column 36, head and rows alike',
                needs: { kind: notLayer, picks: ['on'], head: ['names'] }, why: { kind: 'a menu\'s rows are not picked', picks: 'it picks rows', head: 'it stands beside the head row\'s tick box' } },
            { id: 'bar-menu', name: 'Bar action with a menu', says: 'An action in the selection bar opening a menu or field.', group: 'Selecting rows', onoff: true, default: 'off',
                how: 'a bar button with data-menu and the opens-here icon last (turned up in the bar), opening an hk-menu of the app\'s above the bar; or one with data-field naming a <template> that holds its field (an hk-number), data-ask its words and a value', needs: { kind: notLayer, picks: ['on'] }, why: { kind: 'a menu\'s rows are not picked', picks: 'it acts on the picked rows' } },
            // --- Rows
            { id: 'picture', name: 'Picture at a row\'s start', says: 'A small picture before each row\'s title.', group: 'Rows', default: 'none', values: [
                { id: 'none', name: 'None' },
                { id: 'cover', name: 'Cover', how: 'img.hk-picture in .hk-row-main; --hk-tick-to-picture on the list' },
                { id: 'letter', name: 'Letter in a circle', how: '.hk-letter in .hk-row-main' }], needs: { kind: ['page', 'box', 'layer'] }, why: 'cards and covers are pictures already' },
            { id: 'status', name: 'Status picker on each item', says: `A pill in each item's status colour, opening the statuses to pick another.`, group: 'Rows', onoff: true, default: 'off',
                how: `hk-status.hk-fill (menu, value) in a row's Status cell, at a card's end, under a cover's title; one hk-menu with a value for them all, each status a button data-value with style="--hk-swatch: <its colour>" holding a span.hk-swatch; under an <hr> the action on the thing, a button.danger with a value`,
                needs: { kind: notLayer }, why: 'in a layer what stands at a row\'s end is At a row\'s end' },
            { id: 'status-place', name: 'Status on the cover', says: 'The status picker under a cover\'s title, or on the cover itself as a chip at its top left.', group: 'Rows', default: 'under', values: [
                { id: 'under', name: 'Under the title', how: 'hk-status.hk-fill under the .hk-cover-title' },
                { id: 'corner', name: 'On the corner', how: 'hk-status.hk-corner.hk-start in the .hk-cover, after the picture: a chip in the status\'s hue; with no status (not in the library), placeholder="Bookmark" and heading="Bookmark as", seen under the pointer' }],
                needs: { kind: ['covers'], status: ['on'], picks: ['off'] }, why: { kind: 'it places the status on a cover', status: 'it places the status picker', picks: 'the tick box holds that corner' } },
            { id: 'continue', name: 'Continue button on each item', says: 'A button going on where the owner left off, a line along its foot as far as read.', group: 'Rows', onoff: true, default: 'off',
                how: 'button.hk-button.small.hk-progress-button.hk-fill (style="--value: <0–1>", .new where something is new; its words in a span, then an .hk-badge with the new count, then the next icon) in a row\'s column of its own in place of the figures, at a card\'s end before the status, under a cover\'s title across the card (no badge there: the cover\'s corner has it). A list\'s buttons share one width, what the widest needs for its words, its count and its icon, never under the width the app gives: the columns script writes that need on the list as --hk-continue and widens a row\'s column to it, floor and width; at a card\'s end, or under its text in one row, the app writes the button\'s room max(<its width>, var(--hk-continue, 0px))',
                needs: { kind: notLayer }, why: 'in a layer what stands at a row\'s end is At a row\'s end' },
            { id: 'rating', name: 'Rating on each item', says: 'A small number field on each item holding the owner\'s rating.', group: 'Rows', onoff: true, default: 'off',
                how: 'hk-number.small (min, max, step, value, placeholder, label) in a row\'s column of its own, 56, after the status; at a card\'s end after the status; under a cover, on the status\'s line at its end',
                needs: { kind: notLayer }, why: 'in a layer what stands at a row\'s end is At a row\'s end' },
            { id: 'secondary', name: 'Grey line under the title', says: 'A second, grey line of detail under each title.', group: 'Rows', onoff: true, default: 'off', how: '.hk-secondary in .hk-row-text' },
            { id: 'opens', name: 'Title opens the item', says: 'The picture and the title open the item.', group: 'Rows', onoff: true, default: 'off',
                how: 'a.hk-row-main (a button where the thing has no address) holding the picture and the title; on a cover, the .hk-cover-picture and the .hk-cover-title each, a button title\'s words in a span' },
            { id: 'bar', name: 'Bar in a column', says: 'A bar in a column of its own, its figures after it.', group: 'Rows', default: 'none', values: [
                { id: 'none', name: 'None' },
                { id: 'progress', name: 'Progress', how: '.hk-row-bar in a row\'s cell holding .hk-progress (.halted amber where it stopped), then its figures, .hk-secondary.hk-figures, in a room of --hk-bar-count (76px by default)' },
                { id: 'share', name: 'Share of the largest', how: '.hk-row-bar in a row\'s cell holding .hk-rank, --value the share of the largest, then its figures, .hk-secondary.hk-figures' }],
                needs: { kind: ['page', 'box'], continue: ['off'] }, why: { kind: 'cards and covers have no columns', continue: 'the continue button stands in that column, its line saying how far' } },
            { id: 'switch', name: 'Switch on each row', says: 'A switch at each row\'s end; off, the row goes faint.', group: 'Rows', onoff: true, default: 'off',
                how: 'hk-switch in a cell of its own at the row\'s end, the column 40 wide, its head cell empty; the row goes faint by itself while it is off. Held off by something else: disabled and data-tip saying what holds it',
                needs: { kind: ['page', 'box'] }, why: 'cards and covers have no rows to go faint' },
            { id: 'unavailable', name: 'Faint while unavailable', says: 'A row that cannot be used now goes faint, saying why.', group: 'Rows', onoff: true, default: 'off',
                how: 'aria-disabled="true" on the .hk-row, the row saying so in words of its own (the look alone must not carry it); what it holds still works unless greyed, each greyed control with its data-tip',
                needs: { kind: ['page', 'box'] }, why: 'cards and covers have no rows to go faint' },
            { id: 'sub-rows', name: 'Rows that open', says: 'An arrow opens a row in place, its own rows under it.', group: 'Rows', onoff: true, default: 'off',
                how: '.hk-row-group holding the .hk-row and its .hk-sub-rows.hk-scroll; the row\'s first cell button.hk-icon-button.small.hk-row-toggle; --hk-sub-rows-height on the list (360px by default)',
                needs: { kind: ['page'], picks: ['off'] }, why: { kind: 'built so far for a list on the page', picks: 'built so far for a list that does not pick: the toggle stands where the tick box would' } },
            { id: 'marked', name: 'Highlight search matches', says: 'The words typed are highlighted in each title.', group: 'Rows', onoff: true, default: 'off', how: 'markWords(title, query), from the controls module: <mark> in the title',
                needs: { kind: notLayer, search: ['top', 'fill', 'head'] }, why: { kind: 'in a layer the field, and what marks its words, is the layer\'s', search: 'with no search field nothing is typed to mark' } },
            { id: 'order', name: 'Drag to reorder', says: 'A handle at each row\'s start drags it to a new place.', group: 'Rows', onoff: true, default: 'off',
                how: '<hk-handle value="key" name="What the row is"> in a column of 24 at the row\'s start, after the tick box where there is one, the head row keeping the room with a span.hk-order-room; each row a direct child of what holds the rows it moves among, so a group\'s stay in it. It says change from the hk-handle with the keys in their new order, and the app writes the rows so. Where the rows are in another order than their own: disabled and data-tip saying why',
                needs: { kind: ['page', 'box'], sort: ['none'], 'sub-rows': ['off'] },
                why: { kind: 'cards and covers have no rows to move', sort: 'a list sorted by something else has no order of its own to move', 'sub-rows': 'built so far for rows that do not open' } },
            // --- Columns
            { id: 'gap', name: 'Space between columns', says: 'The space between columns while the list has room.', group: 'Columns', default: '24', values: [
                { id: '12', name: '12 px', how: '--hk-column-gap: 12px' },
                { id: '24', name: '24 px', how: '--hk-column-gap: 24px' }], needs: { kind: ['page', 'box'] }, why: 'cards and covers have no columns' },
            { id: 'hide', name: 'Which column hides first', says: 'The order columns hide in as the list gets narrower.', group: 'Columns', default: 'updated', values: [
                { id: 'updated', name: 'Updated, Status, then Read', how: 'data-hk-hide="1" on Updated\'s name and cells, "2" on Status\', "3" on Read\'s; the title var(--hk-title) in --hk-columns, set on the list; the kit\'s script measures the width (the columns script, loaded with the picking one)' },
                { id: 'status', name: 'Status, Updated, then Read', how: 'data-hk-hide="1" on Status\' name and cells, "2" on Updated\'s, "3" on Read\'s' }],
                needs: { kind: ['page', 'box'] }, why: 'cards and covers have no columns' },
            // --- Groups and loading
            { id: 'groups', name: 'Groups under headings', says: 'The items split into groups, each under a heading.', group: 'Groups and loading', onoff: true, default: 'off',
                how: '.hk-group[data-pick-group] on one grid, each with .hk-group-head: its tick box first, data-pick-all, where the list picks; .hk-group-title holding .hk-heading and a .hk-note of facts on its baseline; the group\'s own actions (a .hk-button.quiet) after it, at the end. Without picking, groups still share one grid, the heading at the list\'s edge' },
            { id: 'loading', name: 'While loading', says: 'What the list shows while its items are on their way.', group: 'Groups and loading', default: 'none', values: [
                { id: 'none', name: 'Nothing' },
                { id: 'placeholders', name: 'Placeholder rows', how: '.hk-waiting on a row, card or cover card' },
                { id: 'faint', name: 'The last rows, faint', how: 'aria-busy="true" on what holds the rows' }],
                needs: { kind: notLayer }, why: 'built so far for a list on the screen' },
            // --- In a layer
            { id: 'row-end', name: 'At a row\'s end', says: 'What stands at the end of each row in a layer: its status, one action, what it says giving way to one action, or nothing.', group: 'In a layer', default: 'none', values: [
                { id: 'none', name: 'Nothing', how: 'no .hk-row-end: the .hk-row-main alone' },
                { id: 'status', name: 'Status picker', how: 'div.hk-row-end holding hk-status (menu, value), one hk-menu for them all as on the screen' },
                { id: 'action', name: 'One action', how: 'div.hk-row-end holding one button.hk-button.small, its aria-label naming the thing' },
                { id: 'swap', name: 'What it says, giving way to one action', how: 'div.hk-row-end-swap last in the row: a span.hk-row-end-words (its first words in a span, as when, then the .hk-badge) and the button.hk-icon-button it gives way to under the pointer or with a key\'s focus in the row, its aria-label its name and, where the act is not what the name would say, a data-tip saying so' }],
                needs: { kind: ['layer'] }, why: 'on the screen each column has its own option' },
            { id: 'scroll', name: 'Rows in their own scroll', says: 'The rows show 400 at most, then scroll on their own under the heading line, the foot staying in sight.', group: 'In a layer', onoff: true, default: 'off',
                how: '.hk-scroll around the rows (or their groups): a .hk-scroll-area holding them, then hk-scrollbar; 400 at most, 12 kept for the bar while it is there; where the layer is a column (display: flex), a short window shortens them further',
                needs: { kind: ['layer'] }, why: 'a list on the screen scrolls with the screen, or in a box of its own (Rows in a scrolling box)' },
            { id: 'foot', name: 'Link at the foot', says: 'A link under the rows, the layer\'s whole width: See all, or how many there are and a link to them all.', group: 'In a layer', default: 'none', values: [
                { id: 'none', name: 'None' },
                { id: 'see-all', name: 'See all', how: 'div.hk-list-foot last in the list, holding a.hk-see-all (its words, then svg.hk-icon data-icon="next")' },
                { id: 'count', name: 'How many, and a link to them all', how: 'div.hk-list-foot last in the list, holding an <a href>: the count in a span, then its words, in the accent' }],
                needs: { kind: ['layer'] }, why: 'a list on the screen ends where its rows do' },
            { id: 'foot-setting', name: 'Setting at the foot', says: 'A setting of the list\'s own under its rows, such as which series it shows.', group: 'In a layer', onoff: true, default: 'off',
                how: '.hk-setting-row (its .hk-setting-label, its control) in the .hk-list-foot, after the link where there is one', needs: { kind: ['layer'] }, why: 'a list on the screen has its settings in Settings' },
            { id: 'items', name: 'Items', says: 'On the stage only, the app\'s own content: the list with its items, or with none, its empty line.', group: 'On the stage only', default: 'some', values: [
                { id: 'some', name: 'Some' }, { id: 'none', name: 'None' }], needs: { kind: ['layer'] }, why: 'a list on the screen shows its empty line when a search or a filter leaves nothing' },
        ],
        fixture: { section: 'lists' } },
    { id: 'picker', name: 'A picker', group: 'parts', ...agreed(), line: 'The parts every app has, a picker is that list' },
    { id: 'empty', name: 'An empty list', group: 'parts', state: built, line: 'The parts every app has, an empty list',
        content: 'What would be there and how it gets there; the button where the how is one action.',
        fixed: ['The heading kept', 'One centred line'],
        classes: ['hk-empty'],
        fixture: { section: 'lists', cards: ['An empty list'] } },
    { id: 'setting', name: 'A setting and its reset arrow', group: 'parts', state: built, line: 'The parts every app has, a setting',
        fixed: ['Applies at once, no Save', 'Its row says what it holds', 'The reset arrow on the control\'s open side while off its default (before it set right, after it set left), its place kept'],
        classes: ['hk-setting-row', 'hk-setting-label', 'hk-stacked', 'hk-setting-value'],
        options: [
            { id: 'stacked', name: 'Label above the control', says: 'The label and value stand over the control, not beside it.', group: 'The row', onoff: true, default: 'off',
                how: '.hk-stacked on the .hk-setting-row: the .hk-setting-label first, then where there is one the value in words (.hk-setting-value, 1.2 GB kept now), then the hk-reset, then the control, which takes the row\'s whole width 8 under them. The name 13 px muted, the value faint at the line\'s end, the arrow after it on that line; a slider keeps its own arrow beside its value' },
            { id: 'group-reset', name: 'Reset for a group', says: 'One reset arrow for a group of settings that has a default of its own.', group: 'The row', onoff: true, default: 'off', ...waiting() },
        ],
        fixture: { section: 'controls', cards: ['2 · A switch', '3 · A row of pills', '4 · A cycle button', 'A setting, stacked'] } },
    { id: 'presets', name: 'Presets', group: 'parts', ...agreed(), line: 'The parts every app has, presets',
        options: [
            { id: 'keep', name: 'How a change is kept', says: 'Whether a change to a preset holds at once, with Undo, or waits for Save.', group: 'Keeping changes', default: 'undo', values: [
                { id: 'undo', name: 'At once, with Undo' }, { id: 'save', name: 'With Save, in a bar at the foot' }] },
        ] },
    { id: 'message', name: 'A message', group: 'parts', state: built, line: 'The parts every app has, a change',
        content: 'Its words, one line: what, then what happened (Marked read: Solo Leveling); whether it offers Undo; whether it is a fault.',
        fixed: ['At the top of the window, centred, one at a time: a new one takes the place of the one shown', 'A pill on the raised grey, with the shadow; Undo in the accent, 600, 16 after the words',
            'Gone after 6 s with Undo, 2.4 s without; held while the pointer or focus is on it', 'A fault: its sign in the danger colour before the words, staying until its ×', 'Said aloud as it comes, never taking focus'],
        use: ['say(text, { undo, fault }) from layers.js: `undo` a function, called once Undo is pressed and the message gone; `fault: true` for something gone wrong. It returns a function that takes the message away while it is still the one shown. The app cuts a long name at 40 characters itself.',
            '--hk-message-top on the root puts it under the app\'s own bar (Manhwara\'s 60); by default 16 from the top.'],
        fixture: { section: 'layers', cards: ['A message'] } },
    { id: 'notice', name: 'The notice bar', group: 'parts', state: built, line: 'What each part may vary',
        content: 'Its words, read on arriving (Sync has 17 questions about your library.); its sign; its buttons; whether it is a stop the owner did not ask for (.warn); a running job\'s progress; once answered, what it says then.',
        fixed: ['At the screen\'s whole width, above its heading; several stack 8 apart', '40 high at least, padding 4 4 4 12, radius 12; its sign 18, 12 before the words',
            'On the accent\'s tint, its sign the accent; .warn the state line\'s amber, its sign amber', 'Its words 14 px in ink, wrapping rather than cut: a notice is read',
            'Small buttons at its end, the bar\'s tint over their own ground', 'A running job\'s progress 160 wide between the words and the buttons',
            'Answered, it says so in place and stays while the screen is looked at, so nothing below moves'],
        use: ['<div class="hk-notice"> (.warn for a stop the owner did not ask for): its sign first, an <svg class="hk-icon">; its words in <span class="hk-notice-text" role="status">; for a running job an .hk-progress after them; its buttons last, small by the bar. Several in one block, one after another.',
            'Answered, the app rewrites its words and sign (done) and takes its buttons away, keeping the bar where it is until the screen is left.'],
        classes: ['hk-notice', 'hk-notice-text', 'warn', 'hk-progress'],
        fixture: { section: 'lists', cards: ['A notice bar'] } },
    { id: 'badge', name: 'The badge', group: 'parts', state: built, line: 'What each part may vary',
        content: 'Its count, as +3, or a short word; on a thing, where it stands (a row\'s column of its own, its grey line, a button); on a picture, the corner; on an icon, its corner (.hk-on-icon: the bell\'s count, none while there is nothing); whether it is seen (.seen), as the app knows; amber (.warn) for a change the owner did not make that asks a look (Manhwara\'s chapter updated on the site), not on a picture.',
        fixed: ['22 high, its ends round, at least 30 wide; the figures of one width', 'On a thing the accent\'s tint; on a picture the accent itself, with a shadow',
            'In a button or a grey line 18 high, 11 px, the button or the line keeping its height', 'Seen: grey, the hairline\'s colour under the faint text\'s',
            'Amber: the amber on its tint, as the accent is on its own',
            'On an icon\'s corner 18 high, at least 18 wide, 11 px, the accent itself with no shadow: 7 above the icon, its end 9 past the icon\'s (top 3, right 1 on a button of 40), growing over the icon'],
        classes: ['hk-badge', 'seen', 'warn', 'hk-on-icon'],
        use: ['On an icon: <span class="hk-badge hk-on-icon"> last in the .hk-icon-button, or in the rail\'s .hk-place, its words the count; the button\'s aria-label says it too ("New chapters, 19"), as its tooltip does. With nothing to count the badge is left out and the label is the name alone.'] },
    { id: 'backdrop', name: 'The art across a screen\'s top', group: 'parts', state: built, line: 'What each part may vary, the art across a screen\'s top',
        content: 'The picture whose art it is (--hk-art).',
        fixed: ['420 high, fading down from 40 %, behind what the screen shows', 'Blurred 40, dimmed and saturated as a card\'s art, kept bright and faded on a light theme'],
        classes: ['hk-backdrop'],
        use: ['<span class="hk-backdrop" style="--hk-art: url(\'<the picture>\')"></span> first in the screen that isolates it (a detail screen\'s .hk-detail); it takes no pointer.'],
        fixture: { section: 'lists', cards: ['The art across a screen\'s top'] } },
    { id: 'facts', name: 'The facts', group: 'parts', state: built, line: 'What each part may vary, the facts',
        content: 'Which facts, their names and their values; which value is a control.',
        fixed: ['A box, the low surface, 13 px: each name faint at the start, its value full ink at its end, 6 apart',
            'A value is words, a small number field, or a menu\'s opener drawn as its words and ⌄, the accent under the pointer'],
        classes: ['hk-facts'],
        use: ['<dl class="hk-facts"> of <dt> and <dd> pairs; a value that is a control holds hk-number.small, or a <button data-menu="<its menu>"> with no class holding its words and svg.hk-icon data-icon="opens-here".'],
        fixture: { section: 'lists', cards: ['The facts'] } },
    { id: 'key-editor', name: 'The key editor', group: 'parts', state: built, line: 'What each part may vary',
        fixed: ['Up to two keys an action, each changed by pressing its cap and then the new key; Esc cancels', 'A key another action had moves, and a note under the rows says from where',
            'While it listens the key pressed is taken, never acted on'],
        use: ['<hk-keys> in a .hk-dialog.hk-wide with a title and × (its hint the editor\'s own while it listens), with el.actions = [{ value, name }] and el.value = { [action]: [key, …] }, the keys as keyOf(event) from controls.js writes them (ArrowRight, Space, Shift+Space, H); change with the whole map, which the app keeps and writes back. The foot\'s Reset all to default writes the defaults into el.value. most="1" for one key an action',
            'The app\'s shortcuts compare keyOf(event) with the map, and keyName(key) says a key as its cap does (Shift Space, →)'],
        fixture: { section: 'layers', cards: ['A dialog with a title and ×, wide'] } },
    { id: 'theme-picker', name: 'The theme picker', group: 'parts', ...agreed(), line: 'What each part may vary' },

    // --- The bars and moving around --------------------------------------------------------
    // The top bar and the rail are parts, each with its options; the shell, a pattern, places one
    // of them and the main column (H5, item 20).
    { id: 'topbar', name: 'The top bar', group: 'rail', state: built, line: 'On the desktop',
        content: 'The app\'s name; its places, two at most, each a name and an icon; the field, where it has one; the icons at its end, the bell\'s count; below its least, what gives way and in what order, and which icons fold first or stay (the kit\'s order where it writes none).',
        fixed: ['The places are links; the place shown says so (aria-current)', 'The name in ink leading to the start, the places one switch, the icons at the end 40, 4 apart',
            '60 high, staying at the top, its field centred while there is room, 24 from each side\'s content; then it narrows, never under its least; then what the app names gives way, each way whole, never cut'],
        classes: ['hk-topbar', 'hk-topbar-start', 'hk-topbar-field', 'hk-topbar-end', 'hk-app-name', 'hk-place-switch'],
        use: ['<header class="hk-topbar"> first in the main column, holding .hk-topbar-start (an <a class="hk-app-name" href> to the start, then a <nav class="hk-place-switch" aria-label="Places"> of two <a> places at most, each an <svg class="hk-icon"> then its word), .hk-topbar-field and .hk-topbar-end (.hk-icon-button each, with its aria-label). Beside a rail it holds its .hk-topbar-field alone (the shell).',
            'The app sets aria-current="page" on the place shown, and on an icon whose screen is shown; aria-expanded="true" on one whose list is open; either lights it as under the pointer. The bell\'s count on its corner: the badge\'s .hk-on-icon, last in the button, its aria-label saying the count too.',
            'Below the least, the app\'s own order, the kit\'s where it writes none: data-hk-give-way on the .hk-topbar naming some of words, more and search in its order ("words more search" unwritten, "none" for nothing); data-hk-fold="1" on the icon at the end to fold first, "2" the next, those without one after them, the last first; data-hk-stay on an icon that never folds into More (the bell with its count). topbar.js, imported once, fits each top bar as its width changes; an app that changes what the bar holds calls fitTopBar(bar). An item picked in More acts as its icon pressed; one opening a list here (data-menu) opens it beside More.'],
        options: [
            { id: 'field', name: 'An address in the field', says: 'The field in the middle takes an address, wider than a search.', group: 'Its field', onoff: true, default: 'off',
                how: '.hk-wide on the .hk-topbar: its middle 320 to 640 in place of 240 to 480' },
            { id: 'gives', name: 'What gives way', says: 'Below the bar\'s least, those switched on, top first, each whole: the places\' words (their icons alone), the icons at the end into More, the search into its icon opening the popup (an address opening across the bar). All off, the window\'s least is the whole bar\'s.',
                group: 'Below its least', default: 'words-more-search', order: shellWays,
                howOf: ids => (ids.join(' ') === 'words more search' ? 'no data-hk-give-way: the kit\'s order'
                    : `data-hk-give-way="${ids.length ? ids.join(' ') : 'none'}"${ids.length ? '' : ': the window\'s least width is the whole bar\'s'}`) },
            { id: 'fold', name: 'Which icons fold first', says: 'The icons at the end that fold into More, top first, two at the first step; one switched off stays in sight, as the bell with its count.',
                group: 'Below its least', default: 'settings-downloads', order: shellIcons,
                howOf: ids => {
                    const stay = shellIcons.filter(i => !ids.includes(i.id)).map(i => `data-hk-stay on ${i.name}`);
                    // The kit's turn, where no icon has one: the last first, of those that fold.
                    const kits = shellIcons.filter(i => ids.includes(i.id)).map(i => i.id).reverse().join();
                    const turns = ids.join() === kits ? ['no data-hk-fold: the last folds first'] : ids.map((id, n) => `data-hk-fold="${n + 1}" on ${shellIcons.find(i => i.id === id).name}`);
                    return [...turns, ...stay].join('; ');
                },
                needs: { gives: withMore }, why: 'the icons fold only where More gives way' },
            stageCount,
        ] },
    { id: 'rail', name: 'The rail', group: 'rail', state: built, line: 'On the desktop',
        content: 'Its places, three to five, each a name and an icon; at its foot what stays in sight and what is no place, the bell\'s count.',
        fixed: ['The places are links; the place shown says so (aria-current)', '80 wide, the window\'s whole height, staying as the page scrolls; its places 64 × 56, 4 apart, the place shown with its icon in the accent',
            'Its places in the middle centred in the window\'s height, at least 24 above the foot'],
        classes: ['hk-rail', 'hk-rail-places', 'hk-rail-foot', 'hk-place'],
        use: ['<nav class="hk-rail" aria-label="Places"> first in the .hk-shell, holding a <div class="hk-rail-places"> with an <a class="hk-place" href> for each place (an <svg class="hk-icon"> then its word), then its foot a <div class="hk-rail-foot"> of .hk-place blocks (a button where it opens a list here).',
            'The app sets aria-current="page" on the place shown; aria-expanded="true" on a block whose list is open; either lights it. The bell\'s count on its icon\'s corner, as in a top bar: the badge\'s .hk-on-icon, last in the block, its aria-label saying the count too.'],
        options: [
            { id: 'middle', name: 'Places in the middle', says: 'The rail\'s places centred in the window\'s height, its foot staying at the foot, at least 24 between.', group: 'Its places', onoff: true, default: 'off',
                how: '.hk-middle on the .hk-rail' },
            { id: 'state', name: 'App-wide state at the foot', says: 'A line at the rail\'s foot for a state of the whole app, such as syncing.', group: 'Its foot', onoff: true, default: 'off', ...agreed() },
            stageCount,
        ] },
    { id: 'back', name: 'Back, Forward and a reload', group: 'rail', state: built, line: 'Moving around',
        content: 'Which moves are a new screen and which a variant of the one shown (a Settings tab, a list\'s view).',
        fixed: ['A new screen opens at its top; Back, Forward and a reload bring each step back where it was left, one place a step, not an address',
            'The place held while the screen arranges itself (its covers coming), let go at the person\'s own scroll, click or key, or after a second',
            'The browser\'s own memory of places off; a variant switched replaces the step and keeps its place'],
        use: ['places.js, no look: startPlaces(app) before the first screen is drawn, naming the app as data-app does; stepTo(address) for a new screen, then settle(0); replaceWith(address) for a variant, nothing scrolled.',
            'On loading, and on each popstate once the screen it names is drawn: settle(placeOfStep()), keeping what it returns to let go early when another screen comes first.',
            'A screen scrolling within a box of its own (a reader): keepOwnPlace(place) as it moves, ownPlaceOfStep() as it arrives, undefined on a new step; the latest 50 steps kept.'],
        fixture: { section: 'scrolling', cards: ['Back, Forward and a reload'] } },
    { id: 'tabs', name: 'Tabs', group: 'rail', ...agreed(), line: 'Moving around' },

    // --- Patterns: the shell and its layers -------------------------------------------------
    { id: 'shell', name: 'The shell', group: 'shell', state: built, line: 'On the desktop',
        content: 'Which of the two, named in the project\'s manifest; the main column\'s screens.',
        fixed: ['The project\'s pick, named in its manifest', 'Beside a rail the main column\'s top line is a top bar holding the field alone, where the app has one',
            'A wide sidebar and tabs across the top are not used for the main places'],
        classes: ['hk-shell'],
        use: ['A pattern: it places the top bar or the rail and the main column, and sets nothing of their look.',
            '<div class="hk-shell"> holding the window: for a rail, first the rail (its <nav class="hk-rail">), then the main column, a <div> whose first child, where the app has a search, is the top bar (its <header class="hk-topbar">) holding its field alone; for a top bar, the main column alone, the top bar first in it.'],
        options: [
            { id: 'kind', name: 'The shell', says: 'A rail of places at the window\'s start, or a bar along its top.', group: 'Its kind', default: 'top', values: [
                { id: 'top', name: 'A top bar', how: 'the main column alone in the .hk-shell, the top bar first in it' },
                { id: 'rail', name: 'A narrow rail', how: 'the rail first in the .hk-shell, the main column beside it' }] },
            stageCount,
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

    // --- Patterns: screens ------------------------------------------------------------------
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
    { id: 'settings', name: 'Settings', group: 'screens', ...agreed(), line: 'The parts every app has, a setting' },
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
    { id: 'steps', name: 'A page of steps', group: 'screens', ...agreed(), line: 'What each part may vary' },
    { id: 'editor', name: 'The editor', group: 'screens', ...agreed(), line: 'What each part may vary' },
    { id: 'figures', name: 'A page of figures', group: 'screens', ...agreed(), line: 'What each part may vary' },
];

/** How an app loads the kit, in this order (a project copies web/ by kit/copy-kit.sh, never edits it). */
export const loading = [
    'theme-early.js as a classic script at the top of <head>, data-app naming the app: it paints the kept theme before the first frame.',
    'kit.css before the app\'s own stylesheet. The app styles its own content and arrangement, never a kit part, and never defines a kit token (--motion, --accent …) again: checks/tokens.mjs finds one.',
    'The modules before the app\'s first render, each defining its elements: controls.js, tooltip.js, layers.js, scrollbar.js, picks.js; icons.js for iconSvg and fillIcons.',
    'elements.d.ts for TypeScript: each element\'s properties, its attributes for a framework\'s JSX (HkAttributes), its events.',
    'topbar.js where the app has a top bar: it fits the bar to its width, what gives way below its least.',
    'places.js for moving around: startPlaces(app) before the first screen is drawn; each step of history keeps its own place (Back, Forward and a reload).',
    'theme.js for the theme: themeStore(app) keeps the chosen preset and paint() writes its palette — every colour the kit uses, the app\'s own included. The app keeps no theme code of its own.',
];

/** The classes the kit's scripts put in place, each with the script that does; a project never writes them. */
export const internal = {
    'hk-switch': 'controls.js', 'hk-cycle': 'controls.js', 'hk-chip': 'controls.js', 'hk-slider-value': 'controls.js', 'hk-slider-room': 'controls.js',
    'hk-reset': 'controls.js', 'away': 'controls.js', 'hk-fit-shown': 'controls.js', 'hk-field-error': 'controls.js',
    'hk-ring-track': 'controls.js', 'hk-ring-fill': 'controls.js',
    'hk-color-head': 'controls.js', 'hk-color-swatch': 'controls.js', 'hk-color-label': 'controls.js',
    'hk-color-square': 'controls.js', 'hk-color-hues': 'controls.js', 'hk-color-marker': 'controls.js',
    'hk-stepper-row': 'controls.js', 'hk-stepper-middle': 'controls.js', 'hk-stepper-words': 'controls.js', 'hk-stepper-heading': 'controls.js',
    'hk-stepper-line': 'controls.js', 'hk-two-lines': 'controls.js', 'hk-opens': 'controls.js', 'hk-stepper-box': 'controls.js',
    'hk-stepper-list': 'controls.js', 'hk-stepper-number': 'controls.js', 'hk-stepper-name': 'controls.js', 'hk-stepper-empty': 'controls.js',
    'hk-keys-list': 'controls.js', 'hk-keys-row': 'controls.js', 'hk-keys-action': 'controls.js', 'hk-keys-caps': 'controls.js', 'hk-key': 'controls.js',
    'hk-key-main': 'controls.js', 'hk-key-remove': 'controls.js', 'hk-key-add': 'controls.js', 'hk-listening': 'controls.js', 'hk-keys-note': 'controls.js',
    'hk-popover': 'layers.js', 'hk-menu-item': 'layers.js', 'hk-facet': 'layers.js', 'hk-facet-tick': 'layers.js',
    'hk-filter-text': 'layers.js', 'hk-filter-clear': 'layers.js', 'hk-sort-orders': 'layers.js', 'hk-sort-room': 'layers.js',
    'hk-status-pill': 'layers.js', 'hk-status-name': 'layers.js', 'hk-status-add': 'layers.js',
    'hk-messages': 'layers.js', 'hk-message': 'layers.js', 'hk-message-text': 'layers.js', 'hk-message-undo': 'layers.js', 'hk-message-close': 'layers.js', 'fault': 'layers.js',
    'hk-picking': 'picks.js', 'hk-bar-question': 'picks.js', 'hk-bar-ask': 'picks.js',
    'hk-order-handle': 'order.js', 'hk-ordering': 'order.js', 'hk-lifted': 'order.js', 'hk-order-said': 'order.js',
    'hk-own-scroll': 'scrollbar.js', 'hk-scroll-track': 'scrollbar.js', 'hk-scroll-handle': 'scrollbar.js',
    'hk-scroll-arrow': 'scrollbar.js', 'down': 'scrollbar.js', 'dragging': 'scrollbar.js',
    'hk-tooltip': 'tooltip.js', 'shown': 'tooltip.js',
};

/** The part with that id, or undefined. */
export const partOf = id => parts.find(p => p.id === id);
/** A part's tier, its group's: 'look', 'part' or 'pattern'. */
export const tierOf = part => groups.find(g => g.id === part.group)?.tier;

/** An option's values, an on/off option's as two, an order's as every choice of its items in every order. */
export const valuesOf = option => option.values ?? (option.order ? orderValues(option) : [{ id: 'off', name: 'Off' }, { id: 'on', name: 'On', how: option.how }]);

/** Every choice of some of `ids` in every order, as the ids of an order option's values: "none" first. */
function orderIds(ids) {
    const out = [];
    const grow = (taken, left) => {
        out.push(taken.length ? taken.join('-') : 'none');
        left.forEach((id, i) => grow([...taken, id], left.filter((_, j) => j !== i)));
    };
    grow([], ids);
    return out;
}

/** An order option's items, in the order a value names them, then those it leaves out: [{ ...item, on }]. */
export function orderOf(option, value) {
    const on = value === 'none' ? [] : String(value).split('-');
    return [...on.map(id => option.order.find(i => i.id === id)), ...option.order.filter(i => !on.includes(i.id))]
        .filter(Boolean).map(i => ({ ...i, on: on.includes(i.id) }));
}

const ordered = new WeakMap();
function orderValues(option) {
    if (!ordered.has(option)) {
        ordered.set(option, orderIds(option.order.map(i => i.id)).map(id => {
            const items = orderOf(option, id).filter(i => i.on);
            return { id, name: items.length ? items.map(i => i.name).join(', ') : 'Nothing', how: option.howOf(items.map(i => i.id)) };
        }));
    }
    return ordered.get(option);
}

/** Whether an option, or one of its values, is in the kit now. */
export const isBuilt = (option, value) => (value?.state ?? option.state ?? 'built') === 'built';

/**
 * When a part, an option or one of its values not built yet comes: `word` beside its name
 * ("agreed", "waiting"), `when` ending a sentence ("a project needs it", "a project wants it"),
 * `says` a sentence of its own, `tip` its tooltip.
 */
export function laterOf(thing, value) {
    const t = value?.state ? value : thing;
    if (t.state === 'waiting') {
        const when = `a project wants it${t.wants ? ` (${t.wants})` : ''}`;
        return { word: 'waiting', when, says: `Not built: waiting until ${when}.`, tip: `Waiting, not built: built when ${when}` };
    }
    const when = 'a project needs it';
    return { word: 'agreed', when, says: `Not built yet: built when ${when}.`, tip: `Agreed, not built yet: built when ${when}` };
}

/**
 * Each option of a part as `get(optionId)` names it, where that value is built, else its default;
 * an option not allowed with the others picked (`needs`) is at its default too.
 */
export function pickedOf(part, get) {
    const picked = {};
    for (const o of part.options ?? []) {
        const v = get(o.id);
        picked[o.id] = valuesOf(o).some(x => x.id === v && isBuilt(o, x)) ? v : o.default;
    }
    for (const o of part.options ?? []) if (whyNot(o, picked) || whyNotValue(valuesOf(o).find(v => v.id === picked[o.id]), picked)) picked[o.id] = o.default;
    return picked;
}

/**
 * Why one value of an option is not shown with the others picked, or '' when it is. A value's
 * `needs` is one set of conditions as an option's, or a list of sets any one of which will do;
 * its `why` the house's reason.
 */
export function whyNotValue(value, picked) {
    if (!value?.needs) return '';
    const met = set => Object.entries(set).every(([other, allowed]) => allowed.includes(picked[other]));
    return [value.needs].flat().some(met) ? '' : value.why ?? 'not with these';
}

/**
 * Every condition of an option's `needs` the others picked do not meet, each `{ option, allowed,
 * why }`: the other option's id, the values it would need, the house's reason. [] when shown.
 */
export function needsOf(option, picked) {
    return Object.entries(option.needs ?? {}).filter(([other, allowed]) => !allowed.includes(picked[other]))
        .map(([other, allowed]) => ({ option: other, allowed, why: (typeof option.why === 'object' ? option.why[other] : option.why) ?? '' }));
}

/**
 * A value's unmet conditions, as needsOf's, one list for each of its sets (any one set will do,
 * the value's `why` on each); [] when the value is shown.
 */
export function needsOfValue(value, picked) {
    if (!value?.needs) return [];
    const sets = [value.needs].flat().map(set => needsOf({ needs: set, why: value.why }, picked));
    return sets.some(s => s.length === 0) ? [] : sets;
}

/** Why an option is not shown with the others picked, or '' when it is. */
export function whyNot(option, picked) {
    for (const [other, allowed] of Object.entries(option.needs ?? {})) {
        if (!allowed.includes(picked[other])) return (typeof option.why === 'object' ? option.why[other] : option.why) ?? 'not with ' + other;
    }
    return '';
}
