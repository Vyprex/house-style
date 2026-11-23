# Manhwara's own patterns

The shelf (H5, items 8 and 11; Manhwara's Home) and the detail screen (H5, item 12; its series
page), taken out of the kit in the patterns' step 2a; the bell's list (H5, items 5 and 20) and
what the global search finds (items 3 and 20), in step 2b. All were built in the kit in H5: a
pattern is the kit's only where the owner decides it, for a kind several projects show or screens
the owner wants alike, never because they show one kind (the owner's word, 2026-11-21;
`INTERFACE.md`, *The house kit* 4). These are Manhwara's alone. They wait here for its H5 carry.
The shell keeps its bell and the top search dialog (the owner's word): the kit's shell still has
the bell with its count, the panel it opens and where it stands, the search button, the dialog,
its field and keys; what the panel holds and what the dialog finds are the app's.

- `patterns.css` — their rules, as they stood in `kit.css` (§ 6, and the bell's list's).
  Layout alone.
- `options.js` — their entries, as they stood in the kit's `web/options.js` (groups *Screens*
  and *The shell and its layers*).
- `recipes/` — their stages in the configurator, as they stood (their imports the configurator's
  `common.js`, and for the bell and the search its `shell.js`, which takes an app's own panel
  and `finds: false`).
- `checks.mjs` — their checks, as they stood in `configurator.test.mjs` and `list-options.test.mjs`.
- `faults.mjs` — the 26 faults the kit planted in their rules and recipes for those checks (ten
  in 2a, sixteen in 2b).

None of it runs here. The parts they place are checked on their own stages in the kit, and stay
so: the art across the top and the facts on their cards in controls; the large cover, the large
status picker and the button as wide as its column on the button's stage; one row, the status on
the cover and the continue button on the list's; a list in a layer, its rows in their own scroll
and a row's end giving way on the list's (*kind* Rows in a layer); the bell's count, its panel's
place, the search popup and the key model over its rows on the shell's.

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
- under it the status picker at a button's size (`hk-status.hk-fill.hk-large`), *+ Bookmark*
  (`value=""`, `placeholder="Bookmark"`, `heading="Bookmark as"`) until the series is in the
  library, its status once it is: never a *Bookmark* button (H5, item 19b; the owner,
  2026-11-23). `SeriesPage.tsx` 129–131 draws a Bookmark button today and changes at the carry;
- the facts (`dl.hk-facts`): a small number field (*Your rating*), a menu's opener (*AniList*,
  ⌄ then its words, so every value keeps the box's end edge: item 19a), words.

Its second column is the app's; since H5 item 13 (2026-11-22) it places the kit's parts, 70
down, as `patterns.css` lays them out:

- the title, `h1.hk-title`, split evenly on two lines;
- a line of figures (`p.hk-stats`): the score as its lead figure (`.hk-stat-lead`, the `score`
  icon, *12K votes* its `small`), bookmarks, views, the type a `.hk-link`, the week's rank a
  `strong`;
- the makers' line, `p.hk-secondary`, *By* … *· art by* …, each name an `.hk-link`;
- the genres as tags (`.hk-tags` of `.hk-tag`), each going to a search by it;
- the description, `hk-more`, which shows *More* only where it cuts the text.

Manhwara's own: the stand-ins that hold the facts' room before the site answers.

**The bell's list** places, in the panel the shell's bell opens (`hk-popover.hk-bell-list`, 400
inside, 6 around):

- the list, *kind* Rows in a layer, *Rows in their own scroll*, *At a row's end* What it says,
  giving way to one action (the time over the `.hk-badge`; *Mark read*, its tooltip *Mark read:
  the chapters stay unread*), the foot *See all* and *Setting at the foot*;
- its heading line (`h2`, then the `.hk-list-count`, none while nothing is new); empty, the
  list's `.hk-empty` line.

A row's act done, the app takes the row away, updates the count on the bell, its name and the
heading line, and puts focus on the next row, or on the list once none is left.

**What the global search finds** places, in the shell's search popup's list (`.hk-in-layer`):

- while empty, its groups (`section.hk-group`, a `.hk-group-head` with an `h3` and one action:
  *Clear*, a `button.hk-button.quiet`, or *See all*, `a.hk-see-all`), each whole or 5 in all,
  Recent first;
- typed, the results (`role="option"` rows, the typed words in `mark`), the `.hk-list-foot`
  with how many and *Open with filter*; too short or nothing found, the `.hk-empty` line;
- at a row's end the list's *At a row's end*: the status picker (*+ Bookmark* where the series
  is not in the library, item 19b; never a *Bookmark* button), nothing, or as a picker one
  action marked `data-hk-act`.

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
  the grid's), 18 after it the main action as wide as the column, the status picker under it
  (*+ Bookmark* until the thing is in the library; item 19b), and 20 down the facts. Reason: what one does with the
  thing stays in reach however far its chapters scroll. The second column is the app's.

Taken out with step 2b, the kit keeping the first half of the global search's paragraph (the
button, the dialog, its field and keys) and the bell's panel's place:

- **What it finds** (H5, item 3), the list's groups, rows, foot and empty line at the list's
  figures: empty, the app's groups (Manhwara's *Recent* with *Clear*, *Trending* with *See
  all*, the one action of each heading line), each whole or, the app's choice, so many rows in
  all, Recent first: Recent up to that number (Manhwara's 5), Trending the rest, a group with
  none left out with its heading. The typed words in the accent; at a row's end the app's choice:
  the status picker (*+ Bookmark* until in the library, item 19b), nothing, or as a picker one
  action (below). Its field is a
  field over a list (*Keyboard*, below), the chosen row shaded with ↵ at its end as the list's
  chosen rows are; Enter opens it. Typed: at the list's foot how many and a
  link to them all (*199 results · Open with filter*); too short or nothing found, the list's
  empty line, centred (the left-hand line 40 high gives way). As a picker (chikari's *Download a
  series*) each row ends in one action, which Enter presses, in place of opening.
- **The bell's list** (H5, items 5 and 20; *What needs the owner*), a pattern: a panel 400
  inside, under the bell with its end at the bell's in a top bar, beside the rail with its top at
  the bell's (its foot at the bell's foot where there is no room below), holding a list in a
  layer (*A list of things*) and nothing of its own. Its heading line with the count; its rows
  64 high with their one grey line, the cover 36 × 50, in their own scroll (Manhwara's 72 and
  40 × 56 give way); at a row's end the time over the badge (Manhwara's *+3* is the badge to the
  pixel), giving way to *Mark read*; done, the row goes, the count with it, focus on the next row.
  Its foot *See all* in its quiet look (*Which control for what*, 9), then the app's setting
  where it has one. Empty: the list's one faint line.

## At the carry

At Manhwara's H5 carry these become its own patterns (`INTERFACE.md`, *Working*: a pattern of
the project's own, saved in the project):

1. The rules of `patterns.css` go into Manhwara's own stylesheet, after its copy of `kit.css`,
   the classes renamed to its own where it likes; what they place stays the kit's parts, picked
   by their options, never restyled.
2. The four paragraphs above go into its interface rules, the figures as they are unless the
   owner says otherwise there; its screens are measured against them.
3. The checks of `checks.mjs` are made on its Home, series page, bell and search, and each fault
   of `faults.mjs` planted in its stylesheet or code and seen caught before its check is trusted.
   Its bell's list fills the panel the kit's shell places, and what its search finds the kit's
   search popup's list.
4. Manhwara's own record names what it took from here.
5. Its Bookmark buttons give way to the empty status picker (item 19b): the series page's
   (`SeriesPage.tsx` 129–131) and the search row's end, whose pill 128 wide
   `kit/measure/manhwara-search-page.mjs` measures (*Bookmark a pill 128 wide*); that measure is
   changed with them.
