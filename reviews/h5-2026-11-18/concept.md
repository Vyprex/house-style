# Batch H5, the rest of Manhwara's built screens and moving around — the concept

**Measured 2026-11-18** (STATUS § Next, *One batch*, step 2); the proposal, step 3, at the end,
**agreed whole by the owner the same day**, its taste drawn in `taste.html` and the shell, each
project's on its own screen, in `shell.html`; items 1, 4, 6 and 15 stand as answered. The parts are those under *What waits for a project*, H5: Home, the series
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

## Noticed while measuring

- The series page's *More* shows when the description is two lines and nothing is cut: the kit's
  shows it only where the text is cut (item 13).
- The global search's focus is the accent, H3's search page's the grey: one field, two looks.
- *See all* has three looks for one act (a shelf's end muted, the search's section line muted and
  small, the bell's foot in the accent).

## The proposal: one design for every project

As in H3 and H4, the kit's figures where the two differ by a detail, Manhwara's where the kit has
nothing; **taste**, drawn side by side in `taste.html` (open it from the disk), is marked so, with
the pick recommended. What stays Manhwara's screen and no kit part: *Latest on Asura* (a series
with its three newest chapters), the comments, the AniList panel, Home's order of shelves. They
are made of kit parts (the cover, the status pill, menu-like rows, the badge).

### The shell and moving around

1. **The desktop shell, each project's pick** (agreed on `shell.html`, which drew each project
   with a desktop form on its own main screen in both): Manhwara **the top bar**, Vocara **the
   rail**, Novara **the top bar**; the Android three have none. INTERFACE.md's *On the desktop*
   takes `shell.html`'s rule in place of *a narrow rail*: the shell named in the manifest; the
   rail where the app has three to five places of one weight or a state that must stay in sight,
   the top bar where it has at most two places and a field is its first act; never a wide
   sidebar or tabs across the top for the main places. The kit builds both, two recipes:
   - **The rail** (`.hk-rail`): 80 wide at the window's start, the page's ground, a hairline at
     its end; the places as blocks 64 × 56, radius 12, 4 apart, the icon 22 over the word 12 px
     600, 4 apart, in the muted grey; the place shown lit as one block, `--surface-high`, full
     ink thickened, **its icon in the accent** (item 15); under the pointer `--hover` and full
     ink. What must stay in sight (Vocara's Mute) a block of its own at its foot. Beside it a top
     line only where the app has a search, holding just that. Its places in the middle
     (`.hk-middle`, the owner's second look) are centred in the window's height, not between the
     top and the foot, at least 24 above the foot; as the window shortens they rise, down to the
     rail's own height, the window's least.
   - **The top bar** (`.hk-topbar`): 60 high, sticky, the ground at 82 % over what scrolls under,
     a hairline under; a grid of three: at the start the name (16 px 700, a link to the start)
     and the places as one switch of two at most (Manhwara's pill, 38 high, padding 3, halves 30
     high with an icon 16; the place shown `--surface-variant`, full ink thickened, a shadow), the
     field centred (a search 240 to 480, an address wider), at the end the icon buttons (item 4).
     Below its least (the owner's second look), what the app names on the bar gives way in its
     order, each way whole (`data-hk-give-way`, measured by `topbar.js`): `words`, the switch's
     icons alone, each word its tooltip; `more`, the end's icons into a More (⋮), the last first,
     one marked `data-hk-stay` (the bell with its count) never; `search`, the field an icon first
     at the end, opening it across the bar until Esc or focus leaves. The stage tries each order.
   Manhwara keeps the top bar it chose over a rail on 2026-11-03 (its manifest); its search, bell
   and Downloads keep their looks inside it, on the kit's figures (items 2 to 5).
2. **The search in the shell, a popup** (`hk-search-popup`, new; **replaces the field with a
   panel under it**, on the owner's answer to D1 of `reviews/chikari-2026-11-18/weighed.html`,
   2026-11-19): in the bar a button drawn as the kit's pill search field (H3's) at 40 (Manhwara
   38), 480 at most: the search icon, *Search* in the faint grey, *Ctrl K* at its end as a key
   sign (new, `.hk-key.small`: 20 high, 11 px in the faint grey, padding 0 6, radius 6, the strong
   hairline). A press, Ctrl K or `/` from any screen but the reader opens a dialog (`role=dialog`,
   the kit's layer and scrim, Esc and a press outside closing it by the layers' rule) about 576
   wide, 12 vh from the window's top; focus goes to its field (48 high, its clear at its end) and
   comes back to the button on closing; its motion the kit's dialog's, under the Animations
   setting. As the bar narrows, its `search` way of giving way is the button shrinking to its
   icon: nothing unfolds across the bar any more (item 1). **Its focus, agreed:** the kit's, the
   border in the muted grey, as every field (H3's search page too): *a field with focus: never
   the accent; the caret says where*, and one field, one look (Manhwara's accent gives way).
   **Told to Manhwara:** its manifest's *not taken: a window over a dimmed page* is reversed.
3. **Its panel, inside the popup** (as agreed for the panel under the field, now under the
   popup's field and its width), in its own scroll. Empty: section lines 30 high, 12 px 600 in the faint grey, an action at the end
   (*Clear* a quiet button, small: it acts here; *See all* item 6). A result a row of the kit's
   list on the page (rounded, no lines between: a layer's rows are a menu's), 64 high with one
   grey line under the title, 76 with two; the cover 36 × 50 radius 8 (7); the typed words in the
   accent (new: what matched, as Manhwara); the status pill or *Bookmark* at its end. ↓ ↑ move the
   chosen row (`--hover`, as a menu's), wrapping at the ends, the chosen row showing ↵ at its end
   (from chikari); Enter opens it, or the first result with none chosen. **As a picker** (new
   option): each row ends in one action instead of opening (chikari's *Download a series*).
   Typed: at the foot *199 results · open with filter*, a link line 40 high, a
   hairline above. Too short or nothing found: one line in the faint grey. A late answer never
   paints over a newer one (INTERFACE.md).
4. **The bell and the shell's icons:** in the top bar (Manhwara's: the bell, Downloads,
   Settings), `hk-icon-button` at 40 with the kit's radius 12, 4 apart (Manhwara's round give
   way), lit while their screen or list is shown as under the pointer; in a rail, a block like the
   places, at its foot. **The
   count on its corner** (the badge's new option, `.hk-badge.hk-on-icon`): 18 high, 18 at least,
   padding 0 5, the accent itself with `--on-accent` (the badge's rule on a picture), 11 px 700,
   figures of one width; its top right at the icon's (top 3, right 1 on a button of 40).
5. **The bell's list** (a popover, `hk-popover` with a list): 400 inside, its end at the bell's
   end (beside the rail, its top at the bell's top). Its heading line: *New chapters* 14 px 600
   (the kit has no heading in a layer yet, and no weight 650: Manhwara's 15 650 gives way to the
   body's size at the kit's strong weight), its count at the
   end 13 px in the faint grey. Its rows rounded with no line between, as the suggestions' (item
   3), 72 high, 400 at most then their own scroll: the cover 40 × 56 radius 8, 12 after it the
   title 14 px 600 cut with … over *Chapters 21–23* 12 px faint; at the end the time 11 px faint
   over the badge (`hk-badge` as built: Manhwara's `+3` is it to the pixel). **Its end gives way
   under the pointer** (new, `.hk-row-end-swap`) to one small round icon button, 8 from the end:
   the kit's small is 32 (Manhwara 28); its tooltip *Mark read: the chapters stay unread* where
   that is so. With the keyboard the button is in the Tab order of its row and shows on its
   row's focus too, so the pointer is never the only way. Its foot: *See all* (item 6) the whole
   width, 40 high, a hairline above; under it the setting row small (`hk-setting-row`, 13 px, the
   switch) *Only series I'm caught up on*. Empty: the empty list's one centred line.
6. **See all, agreed:** Manhwara's quiet look in all three places, the bell's foot too (one act,
   one look): the muted grey with › 14 after it, 4 apart; under the pointer a ground,
   `--hairline-strong`, and full ink. At a shelf's end 32 high, padding 0 8 0 12, radius 8, 14
   px; in the search's section line 24 high, padding 0 8, radius 8, 12 px 600; at the bell's
   foot the whole width, 40 high, 13 px 600, a hairline above. Still a real link (`<a href>`, a
   middle click a new tab: *everything that leads somewhere is a real link*). **An exception to
   *a link is the accent*,** written so in INTERFACE.md's rule 9: the owner preferred Home grey
   (eight shelves gave eight accent words, drawn on `shell.html`), and a look given once is given
   in every place. The quiet button keeps acting here; *See all* alone borrows its look.
7. **Moving around** (`kit/web/places.js`, from Manhwara's `places.ts`): each step of history
   keeps its own place, not one per address; held while the screen arranges itself (as covers
   come), then put back; the browser's own memory off (`history.scrollRestoration = 'manual'`); a
   variant switched in place (a Settings tab, a list's view) replaces the step. Home left at 1600
   comes back at 1600 by Back, Forward and a reload, as measured. A recipe and its check, no look.

### Home: the shelf

8. **The shelf** (new, `.hk-shelf`): its head line 40 high, gap 12: the heading (the kit's 18 px
   600; Manhwara 20 650 gives way), after it its switch if it has one (`hk-segmented` at its 40,
   or a menu button at 34 as a filter's), at the end *See all* (item 6). 12 under it **one row of
   covers** (`.hk-cover-grid.hk-one-row`): as many cells as fit at the app's cover width (Manhwara
   120 at least, `--hk-cover-width`), 20 apart, the rest not drawn; the cover card as built (H3).
   Shelves 40 apart (`--space-7` is 48: Manhwara's 40 kept, as `--shelf-gap`). Until its list
   comes, the places stand waiting (`.hk-waiting`); a list being replaced stays, faded (as built).
   **Sorted by KIT.md step 3** (2026-11-21, before building; *g.w.* gives way):
   - *Parts as they are:* a shelf is a list of things of the kind *covers* (the list part), its
     top on one line (`.hk-list-top.hk-one-line`): the heading `.hk-heading`, 18 px 600 (20 650
     g.w.); its switch `hk-segmented` at 40 (38 g.w.) or a filter's chip `hk-filter` at 32 (the
     outlined pill button 34 g.w.); `a.hk-see-all.hk-end` at the line's end; the cover card as
     built; the list's *While loading* (placeholders, the last covers faint).
   - *Figures named:* the list top's 16 above the list (Manhwara's 12 g.w.: one list top, one gap);
     the one line's 24 between the heading and what follows it (Manhwara's 12 g.w.).
   - *The list's new option* **One row** (`.hk-one-row` on the `.hk-cover-grid`, for covers): as
     many cells as fit at `--hk-cover-width`, 20 apart as the grid's, the rest not drawn and out
     of the Tab order. CSS cannot know how many fit, so `columns.js` measures it, as Manhwara's
     `OneRow` does (`--hk-cells` on the grid, `data-hk-past` on each cell past the last).
   - *A pattern* **A shelf** (`.hk-shelf`, the catalogue's *Screens*): places the list's top and
     its one row; the top at least 40 high, so a shelf with no switch stands as one with one;
     shelves 40 apart (`.hk-shelf + .hk-shelf`, a figure of the pattern's alone, so no token:
     `--space-7`'s 48 is not taken). Layout alone, checked as every pattern's.
9. **A ranked cover** (new, `.hk-cover-rank`): its place's figure on the cover at its foot left
   (left 8, bottom 6), 34 px 800 white with a dark shadow, the same on every theme, as the sign is.
   **Declined** (the owner, 2026-11-21, before building: *"something I wanted to remove from
   Manhwara anyway because I just think it's unecessary"*): only Manhwara's Home numbers covers,
   and Manhwara drops it; INTERFACE.md *Declined*.
10. **On a cover:** in the library, its status picker as a chip at the top left (H3's
    `hk-status-pill`, 20 high, 11 px 700, opening the statuses); not in it, *+ Bookmark* there,
    dark (the sign's black at 60 %), shown under the pointer and on the card's focus.
    **Sorted by KIT.md step 3** (agreed by the owner 2026-11-21, *"sure"*, before building;
    *g.w.* gives way):
    - *Parts as they are:* the status picker `hk-status`, one `hk-menu` for every picker on the
      screen; its empty state (`value=""`, a `placeholder`, H4) is *+ Bookmark*.
    - *A status picker on a cover is drawn as a chip*, as a badge on a cover is drawn solid
      (`.hk-cover .hk-badge`): coloured, solid in the status's hue (`--hk-swatch`) with the dark
      words on a colour (`--on-accent`; Manhwara's `#10131a` g.w.), no dot; with no status, the
      sign's black at 60 %, white words, a + icon, shown only under the pointer, on the card's
      focus or while its menu is open.
    - *Figures named:* the cover badge's: 22 high, 12 px 700, 8 in, the badge's shadow (Manhwara's
      20, 11 px, 7 in g.w.), so its middle is 19 down, as the tick box's and the badge's.
    - *A corner's new place* `.hk-corner.hk-start`, the top left (the top right the badge's, the
      bottom right the sign's).
    - *The list's new option* **Status on the cover** (covers): under the title (H3, the default)
      or on the corner; on the corner not with picking, the tick box holding that corner.
    - *The menu,* opened from a picker with no status: the picker's heading over the statuses
      (*Bookmark as*, the app's words) and no *Remove* (nothing to remove; greyed was weighed: it
      never applies from there).
    - No project changes (the option off by default); the shelf's page shows it on both shelves,
      some covers in the library, some not.
11. **Continue reading:** `hk-card` with `hk-card-art` and H3's continue button, as built; the
    cards 340 at least, 20 apart. Nothing new.
    **Measured** (2026-11-21, before building): not as built. Manhwara's row is its `OneRow` (min
    340), the shelf's: 3 at 1400, each 434.7 × 133.4. The kit's `.hk-card-list` is one card a
    line (1288 wide at that stage), `.hk-one-row` is the cover grid's alone, and a `.hk-card` in a
    grid loses its layout (block, 156 high: its rules are `.hk-card-list > .hk-card`). A built card
    434.7 wide keeps the continue button in a column at its end (144), so the title has 156.7 and
    takes two lines; Manhwara's stands under the grey line (150 × 30), the title 316.7 wide.
    **Sorted by KIT.md step 3** (agreed by the owner 2026-11-21, *"sure"*, after a preview;
    *g.w.* gives way):
    - *Parts as they are:* the card `hk-card` with `hk-card-art` (Manhwara's `.banner-art` the same
      rule, figure for figure); its title 16 px 650, two lines; the grey line `.hk-secondary`;
      the continue button `hk-progress-button` (H3).
    - *The list's option* **One row** for cards too (`.hk-card-list.hk-one-row`): the cards side by
      side, as many as fit at `--hk-card-width` (Manhwara 340), 20 apart as the cover grid's across,
      the rest not drawn; `columns.js` counts the tracks as for covers.
    - *How, settled before building* (11-21): a button cannot stand in the `a.hk-row-main` that
      holds picture and text, so a card in one row is written as a cover card is: the picture and
      the title each an opener (`.hk-cover-picture`'s way, the options' *opens* line), and the
      `.hk-row-text` holding the title, the grey line and the card's own controls, 6 apart; the
      card's grid then the picture and the text alone. Weighed: the controls in the card's cell
      over the text, pulled up by a padding the text reserves: off by 4.5 with a one-line title.
    - *In one row a card's own controls stand under its text*, the title then the line's width
      (recommended: a card a third of the line wide has no room for an end column). Weighed: an
      option of its own (*Controls under the text*), declined, as no list of one card a line needs
      it and it would be one more combination to check.
    - *Figures named, giving way to the card's as built* (as the library's did in H3): 116 high at
      least (133.4), padding 12 18 12 16 (14), the picture 64 × 90 (72 × 101), 18 after it (16),
      the continue button 144 × 32 as small (150 × 30), 6 under the line (10).
    - *The continue button's width, in every list* (the owner's rule, from the preview, where 144
      cut *Chapter 142 +3* to *Chapter … +3*): a list's continue buttons share one width, what the
      widest needs for its words, the 8 before its count, the count and the icon; never under the
      width the app gives (Manhwara's 144), and a column's floor (136) never cuts one. CSS cannot
      compare buttons in separate cards, so `columns.js` measures them, as it does titles
      (`--hk-continue` on the list). A button stays its list's width: none grows alone.
    - Projects: the option off by default; Manhwara's library's continue column widens only where
      a chapter would be cut today. The shelf's page shows a row of cards over its shelves.

### The series page: the detail screen

12. **The detail screen** (the pattern, `.hk-detail`): the picture's art blurred across the top
    (new, `.hk-detail-art`, the way `hk-card-art` is drawn, blurred 40, 420 high,
    fading down); two columns, 260 and the rest, 36 apart, 120 under
    the shell's top; **the first stays in place** as the page scrolls (sticky), gap 10: the large
    picture (radius 18, `--radius-large`), the main action `hk-button.primary` the column's width
    (*Start reading*, *Continue · Ch. 56*), the next action the same width (Manhwara: *Bookmark*,
    then the status picker at 40), and **the facts** (new, `.hk-facts`, a `<dl>`): padding 14 16,
    radius 12, `--surface-low`, 13 px, each fact's name in the faint grey at the start, its value
    full ink at the end, 6 apart; a value may be a control (H3's number field, small).
    **Sorted by KIT.md step 3** (2026-11-21, before building, against Manhwara's `kit.css` *Series
    page*; agreed by the owner the same day, *"sure"*; *g.w.* gives way):
    - *Parts as they are:* the main action `hk-button.primary` (40, ▷ before its words), the
      cover's sign at its corner (`.hk-corner.hk-bottom`, the sync mark), *Bookmark* a
      `hk-button`, the kit's `--shadow` (Manhwara's `.cover.large` the same).
    - *Options of parts:* the plain button as wide as its cell (`.hk-button.hk-fill`, as the
      progress button and the status picker have it); the cover large (`.hk-cover-picture.hk-large`:
      the column's width, radius 18, `--shadow`; the grid's 12 and its shadow stay the grid's); the
      status picker at a button's size (`hk-status.hk-large`: 40 high, radius 12, 14 px, padding 0
      14 0 16, Manhwara's), standing in *Bookmark*'s place so nothing under it moves.
    - *New parts:* **the art across a screen's top** (`.hk-backdrop`): the picture's art, 420
      high, fading down from 40 %, blurred 40 (a page-wide wash at the card's 28 shows the
      picture's shapes), saturated 140 % and dimmed `--art-dim`, at `--art-fade` as the card art
      (Manhwara's 130 % and +0.05 g.w.). Weighed: an option of `hk-card-art`, declined, as it
      stands in no card. **The facts** (`.hk-facts`, a `<dl>`): a grid of the name and its value,
      6 apart down and 14 across, padding 14 16, radius 12, `--surface-low`, 13 px, the name faint
      at the start, the value full ink at its end; a value text, `hk-number.small` (32; Manhwara's
      30 g.w.), or a menu's opener drawn as its words and ⌄, no ground.
    - *The pattern* `.hk-detail` (layout alone): two columns, 260 and the rest, 36 apart, 120 from
      the shell's top; the first sticky 24 under the bar that stays at the window's top (84 under
      the top bar, 24 beside the rail), gap 10, 18 after the cover, 20 before the facts; the
      backdrop at its top. The pattern check allows `isolation` beside the layout properties, so
      the backdrop stands behind the page. The second column, item 13; the chapters, item 14.
13. **Its second column:** the title (the kit's title, 26 px 700; Manhwara 30 gives way:
    *Settings* and *New chapters* are 26 already); a line of figures 13 px muted, 18 apart; the
    makers' names links (in the accent, by the kit's rule — Manhwara's are ink until the pointer:
    § Now's proposal on links in ink holds it Manhwara's if the owner keeps that); the genres as
    pills, links, 24 high (23), 12 px muted on `--surface-high`, the accent on its tint under the
    pointer. **The description** (new, `.hk-more`): 14 px muted, 820 at most, cut at three lines,
    *More* / *Less* the inline button after it, **shown only when the text is cut** (Noticed).
    **Sorted by KIT.md step 3** (2026-11-22, against Manhwara's `kit.css` *Series page* and its
    figures and makers' rules; agreed by the owner the same day, *"sounds good"*, each choice as
    recommended; *g.w.* gives way). The detail screen is Manhwara's own since the patterns' step 2,
    its second column the app's: the parts below are the kit's, checked on their own cards; the
    column's spacing (70 down; 10 after the title, 12 after the figures and the makers, 14 after
    the tags) goes to `manhwara/patterns.css` for its carry.
    - *Parts as they are:* the title `.hk-title` (26, 650, 1.25; Manhwara's 30 700 1.2 g.w.); the
      makers' line `.hk-secondary`, the names `.hk-link`, in the accent by *Which control for
      what* 9 (Manhwara's ink 600 until the pointer g.w.); *More* / *Less* `.hk-button.inline`.
    - *Options of parts:* none. `.hk-title` takes `text-wrap: balance` for all (Manhwara's): a
      title on two lines splits evenly; one on one line is as it was.
    - *New parts:* **a line of figures** (`.hk-stats`): 13 muted, wrapping, 6 down and 18 across,
      figures of one width; an item words, a link (the type), or the lead figure
      (`.hk-stat-lead`: 15 px 600, the score's star 16 before it, a faint 12 px note after it,
      *12K votes*). Its gold a new colour, **`--score`** (Manhwara's `#e8b84a`), a score's figure
      and its star alone, held to the status colours' floor; the star Lucide's `star` in the
      icons' table, drawn as every icon is, an outline (Manhwara's filled star g.w.); the week's
      rank in ink 600 (Manhwara's accent g.w.: the accent says it acts). **Tags** (`.hk-tags`,
      `.hk-tag`, the genres): links as pills, 24 high (23 g.w.), padding 0 10, 12 px muted on
      `--surface-high`, 6 apart; under the pointer the accent on its tint, never underlined: a
      link's second look (*Which control for what* 9), a row of accent words being as loud as
      the shelves were; a chip declined, a chip chooses. **The description** (`hk-more`): 14
      muted, 820 at most; a text of six lines or more cut at three, *More* / *Less* under it, a
      shorter one whole and no button, so *More* never hides a line or two (Manhwara's `from` 6).
14. **The chapters:** `hk-list` in a box (H3) with its head line (the tick for all, the count as
    heading, the pill search field small, the segmented, the order's icon button); the box 620 high
    in its own scroll. Comments are Manhwara's.

### Settings

15. **Upright tabs** (new, `hk-tabs.hk-upright`, `role=tablist`, the arrow keys moving): each 40
    high, padding 0 12, radius 8, an icon 18 and 12 apart the word 14 px muted, 2 apart; the shown
    one `--surface-high`, full ink thickened (0.6 px shadow, nothing moves); under the pointer
    `--hover` and full ink. **The shown tab's icon, agreed:** Manhwara's, in the accent, one sign
    of where one is in a column of grey (the segmented's chosen half stays grey: it chooses, a tab
    is a place); the rail's place shown takes the same (item 1), so the two lists of places are
    one look. Tabs across (a screen's sections on the other apps) wait for a project that shows
    them.
    **Sorted by KIT.md step 3** (2026-11-22, against Manhwara's `Settings.tsx` and the kit's rail;
    agreed by the owner the same day, *"yes, ever page should be a link, middle click and things
    like that need to work"*). *A new part* (`INTERFACE.md`: every app's Settings is tabs on one
    screen, so case 5, designed for all): `nav.hk-tabs.hk-upright` of `a.hk-tab`, its upright kind
    alone built. Each tab's figures its own (the menu item's 16, 10, 34 and 13 px are a layer's
    actions; a tab is a place on the page at body size). The one shown and under the pointer:
    the rail's place's rules, one rule for both (`:is(.hk-place, .hk-tab)`). **Each tab a link**
    to its section's address, the one shown `aria-current="page"`, Tab moving between them, as the
    rail; not `role=tablist` with the arrow keys (this item's first words, and Manhwara's buttons
    with `role=tab` and no arrow keys): a section has an address, and a middle click must open it.
    Picking one, scrolled to the top and the step replaced, is the Settings pattern's (item 16;
    `places.js` `replaceWith`). Manhwara's buttons become links at its carry.
16. **The Settings pattern:** the title 26 and the tabs in a column 230, sticky, 44 to the section
    (820 at most); a tab picked scrolls to the top and replaces the step (item 7). The section's
    heading 18 (Manhwara 20 650 gives way, as item 8), its boxes H4's setting sections.
    **Read for its sorting** (2026-11-22, not yet sorted): Manhwara's `web/src/settings/Settings.tsx`
    (315–340), `web/src/kit/kit.css` 1425–1444: `.settings` a grid 230 | minmax(0, 820), 44
    apart, 1180 at most; the side (the title 26 650 over the tabs, 14 apart) sticky at 84; the
    section's `h2` 20 650, 14 under it; its groups cards (`.setting-section`, padding 18 20,
    `--surface-low`), 12 apart; a tab picked `scrollTo(0, 0)`, then opened. Vocara's
    `concept/app.js` 505–640 (`settingsPage`), `concept/kit.css` 326–333: the title 22 600 across
    the top, held over both; the tabs (`.subnav`) 170 wide, 22 from the section, sticky at 54,
    padding 8 12, radius 10, **no icons**; the section's head a label 12 px 600 in capitals, its
    rows one card (`.rows`, 10 16, hairlines between). Where they part: the title's place, 230 and
    44 against 170 and 22, a heading 20 against a 12 px label, icons or none (upright tabs fix an
    icon 18). The kit's: `.hk-title` 26, `.hk-heading` 18, `.hk-setting-row`, upright tabs;
    `options.js` holds `settings` agreed (group `screens`).
    **Sorted by KIT.md step 3** (2026-11-22; agreed by the owner the same day, *"go"*). *The
    pattern* (`settings`, layout alone): the side (the title over the tabs, 14 apart) 230, sticky,
    44 to the section, 820 at most, 1180 the whole; the section's groups 12 apart. The side sticks
    at the shell's height, not Manhwara's 84: under the top bar its 60 and the screen's 24 above,
    beside a rail the 24 alone. Vocara's title across the top, 170 and 22, gives way: upright tabs
    fix an icon 18, which 170 has no room for. *Used as they are:* `.hk-title` 26, its line 40 so
    it stands level with the section's heading line; upright tabs (item 15); `.hk-heading` 18, its
    line 40, 14 under it (Manhwara's 20 gives way, as item 8); `.hk-setting-row` and
    `.hk-stacked`, whose least 48 stands (Manhwara's Settings rows 40 give way). *A new part* (case
    5; H4 left Manhwara's box its own): **a group of settings** (`.hk-setting-group`), Manhwara's
    box (padding 18 20, radius 12, its heading inside, 13 px 600, an icon 16 and 8 apart, 16 under
    it), its ground the low surface on a page and the high one in a panel, so the reader's panel's
    cards are the same part; the heading's words and icon the app's. Vocara's caps label over a
    box, its rows 10 16, gives way. **Taste, picked** (2026-11-22, `taste.html` *Item 16*): the
    rows **16 apart** (*"go with space apart"*; Vocara's hairlines, the key list's, turned down)
    and the heading's icon **in the accent** (*"go with in the accent"*; the muted grey turned
    down). In the box (the low surface) the pills' bar had the box's own ground, only its outline
    showing: **raised one step** (2026-11-22, `taste.html` *Item 16 · The pills' bar in a box*,
    *"One step up"*), the bar on `--surface`, one above the box as it is one above the page; the
    box sets the custom property the pills read (`--hk-pills-ground`), never their look. In a panel
    (the high surface) the bar keeps the low one, darker than its card, as now; the box's own and
    sunk turned down. A field's ground in the box (the low surface too, its outline strong) is not
    yet shown to the owner. **Binds every
    app's Settings** to the title and tabs in a column beside one section, an icon on every tab,
    each group of settings the kit's box. Manhwara's own `.settings` and `.setting-section` give
    way at its carry; Vocara's title moves into the side, its sections take icons, its rows the box.
17. **The theme picker** (`hk-themes`, agreed in INTERFACE.md): a grid of cards 168 at least, 12
    apart; each 117 high, padding 12, radius 12, gap 10, drawn in **its own theme's colours** (its
    ground, the strong hairline, the name 13 px 700 in its accent; a small screen: a cover 26 × 36
    radius 4, two lines 6 high, the second 60 % and muted; two pills 34 × 14, its accent and a
    surface). The theme on: the app's accent as its border and a 1 px ring, a tick 16 at the
    pills' end. **Under the pointer** (Manhwara has none; INTERFACE.md: *a hover marks what will
    act*): its border in the muted grey. A radio group, the arrow keys moving and choosing.
    *Custom* opens under the grid a box with `hk-color` fields, 24 apart, as Manhwara's. Editing,
    renaming and duplicating a theme are presets', built in their batch.
    **Sorted** (KIT.md step 3) **and agreed** (the owner, 2026-11-22, *"sure"*): a new part,
    `<hk-themes>` in `controls.js`, given the app's presets (`.presets`, `theme.js`'s) and the one
    on (`value`), drawing each card itself by `paletteOf` and saying `change`; nothing in a card
    the app's. A radio group: ← → a card, ↓ ↑ a row, as `hk-place`'s grid; each move picks. A
    figure named and kept: `hk-place` shows its choice by a 1 px accent border on the tint; a
    theme card's ground is what it shows, so 2 px of accent and no tint. Under the pointer its
    border, never the hover's shade (it would change the colours shown). **No Custom card**
    (INTERFACE.md: *no separate Custom slot*): the grid shows whatever presets the app keeps. At
    Manhwara's carry its custom colours, if set, become a preset *Custom*, a card like the
    others, its two colour fields staying its own under the grid, editing that preset, until
    presets' batch gives the shared editing; bringing that editing into item 17 turned down (it
    would decide for themes alone how every preset is edited). `kit.html`'s own theme chooser
    (`kp-themes`) gives way to the part. Vocara takes it at its next Round on its interface; the
    Android projects nothing before `kit/android/`. **Taste, picked** (2026-11-22, `taste.html` *Item 17*,
    *"go with a"*): under the pointer the border **muted grey** (`--text-muted`); the app's accent
    at half strength turned down. **Built** (2026-11-22): `<hk-themes>` in `controls.js`, its
    cards' colours as `--hk-theme-*` from `paletteOf`, its pieces `.hk-themes-*`; the fixture's
    Themes section is the part (`kp-themes` gone), the configurator's checks read it. Named in
    building: ↓ ↑ wrap within the column (from the first row ↑ to the column's foot), and a move
    that stays (a column of one) says no change; the same presets written back keep the cards.
19. **Home's shelves ordered and hidden by the owner** (D2 of the chikari review, agreed
    2026-11-19; settles Manhwara's open point 3): in Settings › Home the shelves as the kit's
    *Order* list, with a new option, **an eye per row** (`aria-pressed`) hiding it, a hidden row
    faint as a row switched off. A hidden shelf never loads.
    **Sorted** (KIT.md step 3) **and agreed** (the owner, 2026-11-22, *"go with the switch"*):
    parts as they are, the list with two of its options, *Drag to reorder* and *Switch on each
    row*; **no eye**: it would be a second figure for what the row's switch already says (the row
    faint by itself), the only one not a switch on a screen of switches, and the configurator
    already draws an app's own order as rows with a handle and a switch. **New, a placing:** a
    group of settings holds a list (`places` gains `list`), its rows in the group with no box of
    their own, the group's ground under them. A switched-off row keeps its place and its handle
    (the app keeps the order and the hidden ones apart), so a shelf shown again comes back where
    it was; the configurator's own order, whose value is the switched-on ones in order, keeps
    putting the off ones last. No project changes now (both options off by default, the placing
    new); Manhwara takes it at its carry, Settings › Home a group *Shelves* holding the list.
    Turned down: the eye, as D2 first had it; the list as a box of its own among the groups (a
    box unlike them, with no group's heading).
    **Built** (2026-11-22): the group hands its list rows of 48 (a setting row's least) and the
    faint ink under the pointer (`--hk-row-hover`, new: a page list's hover is the low surface,
    the group's own ground), and pulls it 12 and 8 into its padding, the rows' own, so a row's
    handle starts on the heading's line and its switch ends with the setting rows'. No head row;
    the list keeps its own line at each row's top. The fixture's *A group of settings, holding a
    list*: Home's shelves, one off.
20. **Parts and patterns apart** (the owner's word, 2026-11-20, *"I'll trust you about it"*, on
    the plan in `STATUS.md` cf9be00 and `LESSONS.md` 11-20; built next, before item 7, so items
    7–19 are sorted by its step). In `INTERFACE.md` and the catalogue, two tiers. A **part** has
    its own look or behaviour and its options. A **pattern** owns only where its parts stand, its
    layout, and never a piece; a figure it needs is a part's option. Checked: CSS under a
    pattern's classes sets layout properties only, faults planted. **The list's new kind *in a
    layer*** (a menu's rows: rounded, no line between, the shade under the pointer): 64 high with
    one grey line, 76 with two, the cover 36 × 50 at radius 8 (the bell's 72 and 40 × 56 give
    way); the list's heading with its count (the bell's `hk-bell-head`), its group headings with
    one action (the search's `hk-found-head`), its foot (*See all*, *199 results*), its empty
    line, a row's end (`.hk-row-end-swap`, the status, one action). The bell and the global
    search become patterns over it, no `hk-bell-*` or `hk-found-*` piece left; the search popup a
    dialog's option. **The shell** splits: the top bar and the rail are parts (their options,
    `topbar.js`), the shell a pattern. **`KIT.md` step 3** sorts each piece of an item first: a part
    as it is, a part's new option or kind, or a new part named for what it is; a measured figure
    unlike an existing part's for the same kind is named, then the part's for all or given way.
    **Sorted by KIT.md step 3** (2026-11-20, before building; *g.w.* gives way):
    - *Parts as they are:* the panel (`hk-popover`), the dialog, the icon button, the badge's
      `.hk-on-icon`, the search field, the switch, *See all* (`.hk-see-all`), the empty list
      (`.hk-empty`), the box's scroll and bar, the status picker, the small button, the row's
      pieces (`.hk-row-main`, `.hk-row-text`, `.hk-picture`, `mark`), the key sign.
    - *The list, a new kind* `layer` (`.hk-in-layer` on the list; options.js `kind`): rows a
      menu's, 64 / 76, cover 36 × 50 radius 8 (the bell's 72 and 40 × 56 g.w.); the shade under
      the pointer and on the chosen row (`aria-selected`), ↵ at its end. Its heading line, the
      list title in a layer, 14 px 600 with `.hk-list-count` 13 px faint (`hk-bell-head` g.w.).
      Its groups, the list's groups (`data-pick-group`) in a layer: the heading line 30, 12 px
      600 faint, one action 24 (`hk-found-head` g.w.). Its foot (`.hk-list-foot`, new piece):
      40 high, a hairline above, the whole width, holding a link in its own look (*See all*
      quiet, *199 results · Open with filter* the accent) and under it a setting row. Its empty
      line: the empty list's one centred line, faint in a layer (the search's left note, 40
      high, g.w.). A row's end: `.hk-row-end` (new piece, `hk-found-end` g.w.), or
      `.hk-row-end-swap` as built.
    - *Options of other parts:* the setting row `.small` (13 px muted); the search field drawn as
      a button opening a dialog (`.hk-search.hk-opens`, `hk-search-button` g.w.) and large
      (`.hk-large`, 48); the dialog at the top (`.hk-dialog.hk-top`, 12 vh down, the wide
      dialog's 560: Manhwara's 576 g.w.), its field its head.
    - *Parts, from the shell:* the top bar (`.hk-topbar`, its pieces, `.hk-place-switch`,
      `topbar.js`; options wide, gives, fold) and the rail (`.hk-rail`, `.hk-place`,
      `.hk-middle`), each its own catalogue page.
    - *Patterns* (a catalogue tier of their own, the screen patterns beside them): the shell
      (`.hk-shell`: which bar, where the main column stands), the bell (the icon button, its
      count, a panel 400 wide holding a list in a layer), the global search (the button in the
      bar's field, a dialog at the top holding the large field over a list in a layer). Their
      CSS sets only layout (display, grid, flex, gap, sizes, margin, padding, position, inset,
      order, alignment, overflow, box-sizing): `catalogue.test.mjs` checks it, a colour and a
      font planted under a pattern's class seen to fail.
    - *Order of building:* INTERFACE.md's two tiers and the check (with its faults); the list in
      a layer; the bell over it; the search over it; the shell split; the catalogue's tier. Each
      a commit with its suites; the gate before each.
21. **One key model for a field over a list in a layer** (the same word): the field keeps focus,
    ↓ ↑ choose a row (`aria-activedescendant`, never wrapping, ↑ from the first back to the field),
    Enter acts, typing refines, as the global search (item 3). The menu's search over its facets
    and the stepper's list, which move focus into the rows today, follow.

### The New chapters page

18. `hk-list` on the page in groups (*New*, *Seen*), each group's heading line 18 with its meta
    13 px faint 20 after it, the pick-all as INTERFACE.md has it; rows the kit's 64 (Manhwara 66),
    radius 8, `--hover` under the pointer (Manhwara `--surface-low`); *Read 21* a small button (32;
    34); Seen's *Clear* a quiet button (it acts here; Manhwara's link gives way); the selection bar
    as Downloads'. The head's switch a setting row at the line's end. Nothing new beyond item 5.

**Recipes:** the two shells (the rail, the top bar), the search popup, the bell and its list, the
shelf, the detail screen, the Settings pattern with upright tabs, the theme
picker, moving around. **In the catalogue:** each built option *built*; INTERFACE.md's *Changes*
gains H5's paragraph. **Checks:** each part's figures above in its suite, every new check seen to
fail on a planted fault; moving around by its own (Back, Forward, a reload, a variant replaced).
**Told to Manhwara**, at its carry: its top bar on the kit's figures (the icon buttons at radius
12, the search's grey focus), *See all* one look in three places, the series page as the detail
screen, and the figures that give way (the title 26, the headings 18, the rows 64, the small 32).
**Told to Vocara and Novara**, at their next interface Round: the shell each picked (Vocara the
rail, its 92 and 72 giving way to 80 and 64, its places in the middle, `.hk-middle`; Novara the
top bar with its address field). Manhwara and Novara, with the top bar: which ways give way and in
what order, and the window's minimum width past the last of them, or where the field reaches its
least if none (INTERFACE.md, *On the desktop*; the owner's two looks at item 1).
