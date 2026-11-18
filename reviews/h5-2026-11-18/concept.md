# Batch H5, the rest of Manhwara's built screens and moving around — the concept

**Measured 2026-11-18** (STATUS § Next, *One batch*, step 2); the proposal, step 3, comes next and
waits for the owner. The parts are those under *What waits for a project*, H5: Home, the series
page, Settings (its tabs and theme picker), the bell and New chapters, Back / Forward, the global
search, *See all*, and the screen patterns those show. Measured in Manhwara's built app (`main` at
66b3837, `web/dist` rebuilt the same day, its prototype data, read-only) by `node
kit/measure/manhwara-h5.mjs <Manhwara folder> [width] [picture folder]`, at 1400 on the dark base
(Midnight Blue); px throughout. Every state was seen in its picture; no page errors. Beside each, the
kit part it would join, for step 3 to settle.

## What Manhwara shows, measured

### The top bar (every screen but the reader)

- **The bar:** 60 high, sticky, padding 0 20, a grid of three: the start, the search (240 to 480,
  centred), the end; its ground the page's at 82 % over what scrolls under it, a hairline under.
- **The name** *Manhwara*: 16 px 700, padding 4 6, a button to Home.
- **The switch between Home and the Library** (`.place-switch`): a pill 38 high, padding 3, gap 2,
  `--surface-low`, a hairline border; each half 30 high, padding 0 14 0 11, an icon 16 and 7 apart
  the word, 14 px in the muted grey; the half shown `--surface-variant`, full ink, a shadow
  `0 1px 3px` and the words thickened by a 0.6 px shadow (never bolder, so nothing moves); under the
  pointer the other's words go full ink. Neither is shown on a series, the search or Settings. The
  kit's `hk-segmented` as a pill — but INTERFACE.md's desktop shell is the narrow rail, which this
  departs from (§ Next: *the narrow rail stays out*): step 3 says which the kit takes.
- **The icons at the end** (the bell, Downloads, Settings): 40 round, 4 apart, the icon 20 in the
  muted grey; under the pointer, and while their screen or list is shown, `--hairline-strong` and
  full ink. The kit's `hk-icon-button`, round.
- **The bell's count**: a pill 18 high, 18 wide at least, padding 0 5, the accent with
  `--on-accent`, 11 px 700, on the icon's top right corner (top 3, right 1). New in the kit: a count
  on an icon's corner.

### The bell's list

- **The panel:** a popover under the bell, its end at the bell's, 414 wide (400 inside, padding 6 +
  2), `--surface-high`, a `--hairline-strong` border, radius 12, the shadow.
- **Its heading line:** *New chapters* 15 px 650, padding 8 10 10, its count at the end 13 px 500
  in the faint grey, figures of one width.
- **Its rows** (`.notice`, 400 high at most, then its own scrollbar, room 12 for it): 72 high, radius
  12, no box around them; the cover 40 × 56 radius 8, 12 after it the title 14 px 600 (cut with …)
  over *Chapters 21–23* 12 px faint, 2 apart; at the end the time 11 px faint over the badge *+3*,
  5 apart, right-aligned. Under the pointer the row `--hairline`, its end fades out and a round
  *Mark read* button takes its place: 28, `--surface-variant`, a tick 14 in the muted grey (full ink
  under the pointer), 8 from the end, its tooltip *Mark read: the chapters stay unread*.
- **The badge** `+3` (`.new-count`, also on the continue cards and the New chapters page): a pill
  22 high, 30 wide at least, padding 0 7, `--accent-soft` with the accent, 12 px 700, figures of
  one width. On a continue card 18 high, 11 px, padding 0 6. The kit's `hk-badge`?
- **Its foot:** *See all* the whole width, 40 high, padding 10, a hairline above, 13 px 600 in the
  accent, `--hairline` under the pointer; then *Only series I'm caught up on* with its switch (40 ×
  24), 13 px muted, padding 12 10 8, a hairline above. Empty, the list says *You're up to date on
  everything you follow closely.* centred, faint, padding 22 10 26.

### The global search

- **The field:** the pill search field 480 × 38 (`--surface-high`, a hairline border, padding 0 14,
  the icon, 8 apart), its placeholder *Search Asura*; at its end the key sign *Ctrl K* (11 px faint,
  padding 0 6, radius 6, a `--hairline-strong` border); Ctrl K focuses it from anywhere. Focused,
  its border **the accent** (H3's search page's field turns grey: a difference for step 3).
- **Its panel**, on focus, 8 under the field and its width: `--surface-high`, a `--hairline-strong`
  border, radius 18, padding 6, the shadow; its list scrolls inside, room 12 for its bar.
  - Empty: section lines (*Recent* with *Clear*, *Trending on Asura* with *See all*): 30 high,
    padding 0 8, 12 px 600 in the faint grey; the action at the end 24 high, padding 0 8, radius 8,
    12 px 600 muted, `--hairline-strong` and full ink under the pointer.
  - A result: 75 high (64 with one line under), radius 12, the cover 36 × 50 radius 7, 12 after it
    the title 14 px 600, the words typed in the accent; under it 12 px faint lines (the rating in
    gold, bookmarks, chapters, the week's rank); at the end the status pill or *Bookmark*. Under the
    pointer, or chosen by ↓ ↑, `--hairline`.
  - Typed: the results, and at the foot *199 results · open with filter*, 38 high, the whole width,
    a hairline above, muted; nothing found or too short says so in a grey line.
  - The kit's `hk-search` with a panel of suggestions: new.

### Home

- **The screen:** padding 24 28 80; its shelves one under another, **40 apart**.
- **A shelf's head** (`.shelf-head`): 40 high, gap 12: the heading 20 px 650; its switch after it
  where it has one (*Week · Month · All time*, the segmented control 38 high; the Spotlight's genre,
  an outlined pill button 34 high with ⌄); at the end **See all ›**: 32 high, padding 0 8 0 12,
  radius 8, 14 px muted, the arrow 14, 4 apart; under the pointer `--hairline-strong` and full ink.
  *See all* opens the search page with the shelf's own query. The kit's `hk-heading` line with a
  quiet button? It goes somewhere: § Next says no quiet button.
- **A row of covers** (`.tiles`, 9 at 1400): one row only, as many cells of 120 at least as fit, 20
  apart; a cover 131 × 184 (5 : 7), radius 12, `--surface-high` under it, a shadow `0 6px 18px` at
  35 %; under the pointer the picture grows 3 %. 6 under it the title 14 px 600 / 18.2, two lines
  cut with …; under that one line 12 px faint (the genres shared, *Added 3 days ago*, the rating in
  gold 600 with its star, a bookmark count 600 muted).
  - Ranked rows (Popular, Trending, Most bookmarked…) number each cover: 34 px 800 white at its foot
    left (left 8, bottom 6), a dark shadow.
  - On a cover in the library its status as a chip at the top left (11 px 700 on the status's hue,
    dark words, 20 high, ⌄, opening the statuses); on any other a *+ Bookmark* chip there, dark, shown
    only under the pointer. H3's status picker on a cover.
  - Until the list comes, its places stand empty; a list being replaced stays, faded.
  - The kit's `hk-cover-card` in one row: `hk-cover-grid` wraps, a shelf never does.
- **Continue reading** (3 cards at 1400, 340 at least each, 20 apart): a card 133 high, padding 14,
  radius 18, `--surface-low`, a hairline border, the cover's art blurred behind (`.banner-art`,
  85 %, fading to the right); the cover 72 × 101 radius 9 with a shadow, 16 after it the title 16
  px 650 (two lines), *Read today* 12 px muted, and H3's continue button (*Chapter 142* +3 ›, 150 ×
  30, its line of progress) 6 apart. The kit's `hk-card` with `hk-card-art` (H3, the library's cards).
- **Latest on Asura**, the longest, last: two columns 28 apart; each series a line 153 high,
  padding 14 0, a hairline under: the cover 84 × 118 radius 9, 14 after it the title 15 px 650 with
  its status pill or *Bookmark* (30 high) at the end, then its three newest chapters as rows 28
  high, padding 0 8, radius 8: *Chapter 23* 14 px 600 and *28 min ago* 12 px faint; a chapter read
  is faint; under the pointer `--hairline-strong`. New in the kit.

### The series page (the detail screen)

- **Its ground:** the cover's art blurred (40 px) across the top, 420 high, fading downwards.
- **Two columns**, 260 and the rest, 36 apart, 120 from the bar; the left one **stays in place**
  as the page scrolls (sticky at 84), gap 10:
  - the cover 260 × 364, radius 18, its sync mark (H3) on it;
  - the main action, a filled button the column's width, 40 high: *Start reading*, *Continue · Ch.
    56*, *Read again*, a ▷ before it;
  - being in the library: *Bookmark* (a button of the same width) until pressed, then the status
    picker the same width and 40 high, radius 12 (H3's, its menu ending in *Remove*);
  - the facts in a box (`<dl>`), padding 14 16, radius 12, `--surface-low`, 13 px, the name faint at
    the start and the value full ink at the end, 6 apart: *Your rating* (H3's number field 56 × 30),
    *Progress 56 of 300*, *On the site*, *Latest*, *Downloaded*, *AniList ⌄ Linked* (opens a panel).
- **The right column**, 70 from its top: the title 30 px 700 / 36 (two lines here); a line of
  figures 13 px muted, 18 apart (the rating 15 px 600 in gold with *12K votes* 12 px faint after
  it, bookmarks, views, the type as a link, the week's rank); *By Blue Lantern · art by Inkwell
  Studio*, the names 600 and links; the genres as pills 23 high, padding 3 10, 12 px muted on
  `--surface-high`; under the pointer a genre goes accent on `--accent-soft`, a name or the type
  goes accent. The description 14 px muted, 820 at most, **cut at three lines** with *More* /
  *Less* after it (14 px 600 accent). Noticed: *More* shows even when the text is two lines and
  nothing is hidden.
- **The chapters:** a head 38 high (the tick for all, *300 chapters* 18 px 600, the pill search
  field 300 × 34 *Number, title or 50-60*, then at the end the segmented *All · Unread · Read* and
  the order's icon button); under it the rows in a box of their own height 620, `--surface-low`,
  scrolling inside: rows 46 high, a hairline between, *Chapter 297* 14 px 600 and its title 14 px
  muted, at the end the date 13 px faint, the read mark and the download icon button; under the
  pointer `--hairline`. The kit's `hk-list` (H3).
- **Comments** under it, a heading 18 px 600: Manhwara's own.

### Settings

- **Two columns** (`.settings`, 1180 at most): 230 for the title and the tabs, 44 apart, then the
  section, 820 at most. The left one stays in place (sticky at 84) so a tab picked moves nothing.
- **The title** *Settings* 26 px 650, 40 high; 14 under it **the tabs, upright** (`role=tablist`):
  each 40 high, padding 0 12, radius 8, an icon 18 and 12 apart the word, 14 px muted, 2 apart;
  the tab shown `--surface-high`, full ink thickened (0.6 px shadow), its icon in the accent;
  under the pointer `--hairline` and full ink. Picking one scrolls to the top and replaces the
  address (no step for Back).
- **The section:** its heading 20 px 650, 40 high, 14 under it the body, its parts 12 apart, each
  a box padding 18 20, radius 12, `--surface-low` (H4's setting sections).
- **The theme picker** (Themes): a grid of cards, 168 at least, 12 apart (4 a row at 820); each
  card 196 × 117, padding 12, radius 12, gap 10, drawn in **its own theme's colours**: its ground,
  a `--hairline-strong` border, the name 13 px 700 in its accent; a small screen (a cover 26 × 36
  radius 4, two lines 6 high, the second 60 % and muted); two pills 34 × 14 (the accent, a surface).
  The theme on: its border and a 1 px ring in the app's accent, a tick 16 at the pills' end. No
  look under the pointer. *Custom* opens under the grid a box (padding 18 20, radius 12,
  `--surface-low`) *Your own colours* with two colour fields (the kit's `hk-color`), 24 apart.
  New in the kit: the theme picker.

### The New chapters page

- **Its head:** *New chapters* 26 px 650, at the end *Only series I'm caught up on* with its switch.
- **Two sections, New and Seen,** each a heading line (18 px 650, then 20 apart the meta *19
  chapters in 10 series* 13 px faint; Seen's *Clear* a link at the end) over rows 66 high, padding
  0 10 0 12, radius 8, gap 20: the tick, the cover 36 × 50 radius 6 with the title 14 px 600 over
  *Chapters 21–23* 13 px muted, the badge +3, the time 13 px faint, *Read 21* a button 34 high
  radius 12; under the pointer `--surface-low`. The selection bar as Downloads'. The kit's `hk-list`
  with Downloads' rows (H3).

### Moving around (`places.ts`)

Measured on Home → a series → Back → Forward → a reload: Home left at 1600 returns at 1600; a
series opens at 0, is left at 500, returns at 500 after Forward and after a reload. Each step keeps
its own place (not one per address), held while the screen arranges itself, the browser's own
memory switched off; a variant switched (a Settings tab) replaces the step. As INTERFACE.md,
*Moving around*: a behaviour for the kit's pages and a recipe, not a look.
