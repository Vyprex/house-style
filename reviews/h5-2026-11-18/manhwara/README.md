# Manhwara's own patterns

The shelf (H5, items 8 and 11; Manhwara's Home) and the detail screen (H5, item 12; its series
page), built in the kit in H5 and taken out of it in the patterns' step 2a: a pattern is the kit's
only where the owner decides it, for a kind several projects show or screens the owner wants
alike, never because they show one kind (the owner's word, 2026-11-21; `INTERFACE.md`, *The house
kit* 4). These are Manhwara's screens alone. They wait here for its H5 carry.

- `patterns.css` — their rules, as they stood in `kit.css` § 6. Layout alone.
- `options.js` — their entries, as they stood in the kit's `web/options.js` (group *Screens*).
- `recipes/` — their stages in the configurator, as they stood (their imports the configurator's
  `common.js`).
- `checks.mjs` — their checks, as they stood in `configurator.test.mjs` and `list-options.test.mjs`.
- `faults.mjs` — the ten faults the kit planted in their rules for those checks.

None of it runs here. The parts they place are checked on their own stages in the kit, and stay
so: the art across the top and the facts on their cards in controls; the large cover, the large
status picker and the button as wide as its column on the button's stage; one row, the status on
the cover and the continue button on the list's.

## What each places, and what it picks

**A shelf** places the list's top and a list of covers or cards:

- the list (*kind* covers, or cards), *One row*, the app's cover width (`--hk-cover-width`, 120)
  or card width (`--hk-card-width`, 340); covers with *Status on the cover* *On the corner*
  (*+ Bookmark*, *Bookmark as* where not in the library); cards with *Continue button on each
  item* (the progress button, never under 144); *While loading* as the list says;
- the list's top on one line: its heading (`h2.hk-heading`), *See all* at its end;
- after the heading, where it has one, a row of pills (`hk-segmented`) or a filter's chip
  (`hk-filter`) opening a menu of one facet (`hk-menu facets="one"`).

**A detail screen** places, in its first column:

- the art across its top (`.hk-backdrop`);
- the button's *Cover above* (the cover large, a sign at its corner);
- the main action, `.hk-button.primary` *As wide as its column*, the resume icon before its words;
- under it *Bookmark*, a button *As wide as its column*, or the button's *In the library*: the
  status picker at a button's size in its place (`hk-status.hk-fill.hk-large`);
- the facts (`dl.hk-facts`): a small number field (*Your rating*), a menu's opener (*AniList*),
  words.

Its second column is the app's.

## As `INTERFACE.md` said them

Taken out of its list of parts and patterns with this move:

- **A shelf**, a pattern, built (H5, items 8 and 11; Manhwara's Home): a list of covers or cards in one row
  under the list's top on one line — the heading, its switch after it where it has one (a row of
  pills, or a filter's chip opening a menu), *See all* at the end going to the shelf's own query.
  The line at least 40 high, so a shelf with no switch stands as one with one, its words on one
  baseline (centred one by one, two sizes stand apart); the row 16 under
  it, as under every list's top; shelves 40 apart. A screen of shelves is the app's: which, in what
  order. Reason: a shelf shows a few of a longer list, so it never wraps; *See all* is the rest.
- **A detail screen**, a pattern, built (H5, item 12; Manhwara's series page): the art across its
  top; two columns, 260 and the rest, 36 apart, 120 from the shell's top. The first stays in
  place as the page scrolls, 24 under the bar that stays at the window's top, 10 between its
  parts: the cover large (the column's width, 18 corners, the kit's deep shadow; a grid's 12 stay
  the grid's), 18 after it the main action as wide as the column, the next under it (*Bookmark*,
  then the status picker in its place), and 20 down the facts. Reason: what one does with the
  thing stays in reach however far its chapters scroll. The second column is the app's.

## At the carry

At Manhwara's H5 carry these become its own patterns (`INTERFACE.md`, *Working*: a pattern of
the project's own, saved in the project):

1. The rules of `patterns.css` go into Manhwara's own stylesheet, after its copy of `kit.css`,
   the classes renamed to its own where it likes; what they place stays the kit's parts, picked
   by their options, never restyled.
2. The two paragraphs above go into its interface rules, the figures as they are unless the
   owner says otherwise there; its screens are measured against them.
3. The checks of `checks.mjs` are made on its Home and series page, and each fault of
   `faults.mjs` planted in its stylesheet and seen caught before its check is trusted.
4. Manhwara's own record names what it took from here.
