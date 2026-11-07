# Manhwara's Downloads rebuilt from the house kit, and the library moved to the kit's column order

The rebuild agent's report (2026-11-07), its main claims measured again in house-style (*What I
checked again*, at the end, and `index.html` beside this file). **Branch** `house-kit` of Manhwara,
kit stamped `house-style d3cd095` (copied in by bd90624, unedited). **New:** the branch's `web/dist`
built from **46e85c5** (Downloads) over **d9109b5** (the library). **Old:** Manhwara's `main`
`web/dist`, as built for batch (1)'s review, not rebuilt.

## Conditions, both sides

Headless Chrome through `checks/browser.mjs`, a fresh profile per run, device scale 1, scrollbars
hidden; 1400×900 and 1100×900; nothing stored, so the default theme (Midnight Blue); after load
`*{transition:none!important;animation:none!important}` injected and `data-motion="off"` on the
root; `window.setInterval` made a no-op before any script (the prototype's queue otherwise moves
3 pages every 400 ms; frozen, both show the seed, chapter 56 at page 17 of 31); the pointer at
(5, 895). Opened: the first queue row's toggle clicked at its centre with real mouse events, the
page scrolled back to the top. A pixel differs where any channel is more than 8 apart.

## Pictures

`pictures/<old|new|diff>-<state>-<width>.webp`, the 900-high window. `diff` is the new picture
dimmed, every differing pixel in magenta; for the library, after moving the new picture 4 px (its
heading line, so since batch (1)). Pixels that differ:

| state | width | differ | best shift | aligned |
|---|---|---|---|---|
| Downloads closed | 1400 | 6.29 % | 0 | — |
| Downloads closed | 1100 | 7.07 % | 0 | — |
| Downloads, first row opened | 1400 | 5.59 % | 0 | — |
| Downloads, first row opened | 1100 | 6.04 % | 0 | — |
| Library table | 1400 | 11.43 % | +4 | 6.23 % |
| Library table | 1100 | 15.77 % | +4 | 10.27 % |

No one shift fits the whole Downloads page: the offset grows down it (1400, closed): the queue's
first row −3.2 px (180.5 against 183.7), *Finished*'s −8.2, *On this PC*'s −13.2; the page 48 px
shorter (3286 against 3334). The whole-page pictures (in the agent's scratch folder, not kept)
differ 10–12 %, 8.5–10 % at the best shift of 12–14.

## The queue, row by row (1400)

Old from `kit/measure/manhwara-downloads.mjs`; new the same readings of the kit's classes, the
same 1000-high window. At 1100 every x is 110 less on both sides; the title track 532 old, 548 new.

| old | old figures | new | new figures |
|---|---|---|---|
| `.dl-group .dl-row` | 138, 183.7 · 1124×66 · pad 0 10 · cols 32 612 220 80 80 · gap 20 | first `.hk-row` | 138, 180.5 · 1124×67 · pad 0 24 0 12 · cols 32 628 220 80 80 · gap 12 |
| `.dl-row .icon-button` | 148, 200.7 · 32×32 | `.hk-row-toggle` | 150, 198.5 · 32×32 |
| its svg | 155, 207.7 · 18×18 | its svg | 157, 205.5 · 18×18 · turned 90° when open |
| `.dl-title` | 200 · 612×66 · pad 8 0 · gap 14 | `.hk-row-main` | 206 · 616×66 · pad 8 0 · gap 14 |
| img | 200, 191.7 · 36×50 · r 6 | `.hk-picture` | 206, 189.5 · 36×50 · r 6 |
| `.dl-series` | 250, 196.1 · 14px 600 | title | 256, 193.9 · 14px 600 |
| `.dl-sub` | 250, 218.4 · 13px | `.hk-secondary` | 256, 216.2 · 13px |
| `.dl-progress` | 832 · 220 wide · gap 12 | `.hk-row-bar` | 834 · 220 wide · gap 12 |
| `.progress-bar` | 832, 214.7 · 132×4 · rgba(255,255,255,.12) | `.hk-progress` | 834, 212.5 · 132×4 · same |
| `.dl-count` | 976 · 76 wide | `.hk-figures` | 978 · 76 wide |
| `.dl-size` | 1072 · 80 wide · text ends 1152 | `.hk-end` | 1102.3 · 43.7 wide · text ends 1146 |
| `.dl-actions` | 1172 · 80×32 · ends 1252 | `.dl-actions` | 1158 · 80×32 · ends 1238 |
| row moved on opening | 0 | | 0 |
| opened row's ground | rgb(27,27,27) | | rgb(27,27,27) |
| `.dl-chapters` | 190, 253.7 · 1072×360 · r 12 | `.hk-sub-rows` | 194, 251.5 · 1068×360 · r 12 |
| `.dl-chapter` | 1072×42 · pad 0 14 0 16 · cols 140 730 80 32 · gap 20 | chapter `.hk-row` | 1068×44 · pad 0 24 0 12 · cols 140 120 612 80 32 · gap 12 |
| chapter name | 206, 264.5 · 14px 600 | | 206, 263.3 · 14px 600 |
| chapter bar | 366 · 120×4 | `.hk-progress` | 358 · 120×4 |
| live chapter's words | 498 · rgb(242,242,242) | `.dl-words` | 490 · rgb(168,168,168) |
| words with no bar | 366 | `.dl-words.dl-state-wide` | 358 · 744 wide |
| chapter size | 1116 · 80 wide · ends 1196 | `.hk-end` | 1157.3 · 36.7 wide · ends 1194 |
| chapter × | 1216 | | 1206 |
| next row | y 623.7, 10 below the box | | y 619.5, 8 below; the box 4 below its row on both |

## The library as the window narrows

- **Old (main):** Updated hidden at 1150 and below (a media query); Last read 104 → 100 there; gap 24 at every width.
- **The branch before (bd90624):** Updated never hides (1500 down to 1000): the kit's `hk-drop` was gone.
- **New, d9109b5:** `var(--hk-title)` in the columns, `data-hk-hide="1"` on Updated, `--hk-title-floor: 480px`: Updated hidden at 1146 and below, shown at 1148; the gap 23.4 at 1400 and 12 from about 1300 down; Last read 100.06 at 1400; the title below its 480 from 1030 down.
- **With the kit's own floor of 200 (tried, not committed):** Updated hidden only at about 860 and below.

| width | old tracks, gap | new tracks, gap |
|---|---|---|
| 1400 | 36 638 118 122 56 104 104, gap 24 | 20 663.6 118 122 56 100.06 104, gap 23.4 |
| 1100 | 36 470 118 122 56 100, gap 24 | 20 548 118 122 56 100, gap 12 |

## Checks (the agent's)

`npm run build` (tsc and esbuild) clean; Manhwara has no web tests. `checks/align.mjs` on the new
Downloads, 1400 and 1100, closed and opened: 154 / 316 pairs, 0 off each time (old: 3 off in every
state, 2.4 px, a heading against its facts line). The library 1558 pairs 0 off at 1600 and 1400,
1412 pairs 0 off at 1100 (main: 1 off, 5.3 px, from before batch (1)). `checks/tokens.mjs` 52, 0
defined again. Driving the built page, no page errors: a toggle opens its row to 40 chapters, the
labels swap, a second row opens beside it, closing removes the box; logged out, the early-access
words (213 px) stand whole with the lock; paused, the first chapter keeps its bar and *Stopped at
page 17 of 31*; *No folder* greys Delete with its reason; the delete menu has two items, the
read-chapters one greyed, *Delete all* marked danger; *Empty* keeps each heading with its line.

## What the new screen is made of

- **List:** one `.hk-list` (picks off, head none, search none, sort none) holding three
  `section.hk-group` (Queue, Finished, On this PC) on one grid: `.hk-group-head` >
  `.hk-group-title` with `h2.hk-heading` and `.hk-note`, *Clear* a `.hk-button.quiet` in the
  head's action column. Rows: `picture: cover`, `secondary`, `opens` (`button.hk-row-main`),
  `bar: progress`, `sub-rows` (`.hk-row-group`, `.hk-row-toggle` answered on the kit's `change`,
  `.hk-sub-rows.hk-scroll` > `.hk-scroll-area` > `.hk-list` with `hk-scrollbar`, drawn only while
  open; a row with nothing to open keeps an empty first cell), `gap: 24`.
- **Other kit parts:** `.hk-title`, `.hk-end`, `.hk-faint`, `.hk-figures`, `.hk-empty`,
  `.hk-badge`, `.hk-icon-button.small` (greyed by `aria-disabled` with its reason in `data-tip`),
  `hk-menu` with a `data-menu` opener and a `.danger` item; icons next, close, delete, download,
  done, locked. `houseKit.tsx` now loads `scrollbar.js`; `hk-scrollbar` typed for JSX.
- **Set:** the list `--hk-columns: 32px var(--hk-title) 220px 80px 80px; --hk-column-gap: 24px`;
  each chapters list `--hk-columns: 140px 120px minmax(0, 1fr) 80px 32px; --hk-column-gap: 12px`.
- **Manhwara's own (arrangement):** `.screen-head`, `.dl-actions`, `.dl-state-wide` (span 2),
  `.dl-words` and `.dl-tagged` (flex, ellipsis), `.dl-foot` (margin 56).
- **Kept, not built in the kit yet:** `.dl-state` with its warning, retries and *Pause all* /
  *Resume*; icons up, pause, play, clock, alert, folder (`up` in a kit button through a new
  `class` prop on `Icon`); the ring (`DownloadsButton`); the Switcher.
- **Removed from Manhwara's `src/kit/kit.css`:** the Downloads-only `.dl-*` rules; those New
  chapters, Sync and Settings use are kept.

## The chapter's state beside its bar (the one to watch)

The words are 44 to 290 px: *Waiting* 44, *Page 17 of 31* 78.3, *Stopped at page 17 of 31* 145.5,
*Early access: waits for the Asura login* 213, *Updated on the site: replaces the downloaded one*
289.8. `.hk-row-bar`'s count room is 76, set right: not even *Page 17 of 31* fits; raising
`--hk-bar-count` to 146 fits the bar's states but not the long ones, and sets them right. Arranged
instead, no gap written: the chapter rows have a 120 track holding a bare `.hk-progress`, then a
track for the words; a state without a bar spans both (`.dl-state-wide`), so its words start where
the bar would. Within 8 px of the old (the gap's difference). A `bar` value *a bar of fixed length,
words after it, set left* would make it a kit option.

## Every difference, sorted (the agent's)

**Decided moves:** (1) gap 12, not 20: the longest title (*The Sword Saint Who Read Every Manual
Twice Before Breakfast and Still Came Late to the Duel*) never has room, so the gap gives way at
1400, 1100 and 1900; (2) after the toggle the written 24, so the cover at 206 (200), the words at
256 (250); (3) a list whose rows open padded 12 / 24 (10 / 10): toggle 150 (148), actions end 1238
(1252), size 1146 (1152); (4) the box at 194 (190), its names at 206 on both, 8 below (10), rows 44
(42), padding 12 / 24 (16 / 14), gap 12 (20): bar 358 (366), × 1206 (1216); (5) the sign turns 90°,
Lucide's chevron; (6) a line over the first row too, 67 high (66); (7) headings `.hk-heading` 16 px
600 (18 px 650) in a 48 head padded 12 (x 150, old 138), groups 24 apart: rows −3.2, −8.2, −13.2
px, the page 48 shorter; (8) the title's line height 1.25 (32.5 high, 37.7): *Downloads* 3 px
higher; (9) the facts `.hk-note` 12 px muted rgb(168) (13 px faint rgb(125)); (10) *Clear* 40
high, words ending 1254 (1262); (11) Lucide glyphs, trash now `delete`; (12) greyed at 0.38 (0.3);
(13) `.hk-empty` centred, no surface; (14) the size cell as wide as its words, set right; (15)
heading and facts on one baseline (2.4 off); (16) the library: the gap and Last read give way
before Updated hides; at 1100 its columns about 38 px right of main's.

**Not built yet:** (17) the state line with Pause and retries (x 209.8 against 206.9); (18) icons
up, pause, play, folder, clock, alert; (19) the ring, the Switcher.

**Missing options:** (20) a warn badge: old amber 11 px 600, 17.9 high, 171.3 wide; new the accent
rgb(110,155,232), 12 px 700, 22 high, 188.9 wide; (21) the live chapter's words in full ink
(rgb(242) against 168); (22) a row faint while its folder is unreachable (old 0.45 on title, count
and size; Delete greyed instead); (23) an icon at a grey line's size: the lock 20 (15); (24) an
action in running text: *Log in* as a quiet button makes the note's line 40 high (about 19); (25) a
bar with words after it, if read as a gap; (26) `--hk-title-floor` not in the catalogue.

**Kit bug:** (27) a sub-list's own `--hk-column-gap` is overridden by the outer list's inherited
`--hk-gap-shown` (written 24 and 30 on the inner list, it stayed 12).

**Manhwara's own:** (28) the column widths, `.dl-state-wide`, `.dl-words`, `.dl-tagged`,
`.dl-actions`, `.dl-foot` at 56 (52); (29) the *when* cell loses tabular figures, because
`.hk-row .hk-figures` (muted) beats `.hk-faint`.

**Unclear:** (30) the library's other differences from main (4 px heading, tick-box column 20
against 36) predate this work; (31) not checked: an `hk-menu` item added after the first render,
tooltips, keys, other themes, other widths for Downloads.

## What was awkward (the agent's)

- **The configurator** needs a server and an iframe, so it was learnt through `pictures.mjs`; its
  printed markup the most useful thing, and that gives no hint that a sub-list's gap comes from the
  outer list.
- **The catalogue:** `groups` says *each with its pick-all*, yet it is the only way to put three
  headed parts on one grid without picking; `.hk-note` as the facts line and the group head's
  action column are only in `kit.css`'s comments and the printed markup; `--hk-title-floor`
  missing; `bar` speaks of figures, not words.
- **Narrowing:** one long title pins the gap at 12 at every width, so the 24 never shows on this data.
- **Markup in Preact:** the toggle's `change` a CustomEvent on a `<button>` (a type cast);
  `hk-scrollbar` added to the JSX types; `.hk-row-group:first-child` misses under a group head;
  `aria-disabled` means every `onClick` checks it itself, menu items included; an icon of the app's
  own in a kit button must be `svg.hk-icon`, so `Icon` took a `class`.
- **Measuring:** the measure script's class names mapped to the kit's by hand.

## What I checked again

With my own script against the branch's `web/dist`, rebuilt from 46e85c5 (clean): at 1100 the first
queue row `32 548 220 80 80`, gap 12, padding `0 24 0 12`, toggle 40, cover 96, bar 644, count
788 (each the agent's 1400 figure less 110); opened, the box at 84, 988 × 360, sub-rows 44 high,
`140 120 532 80 32`, the chapter bar at 248; no page errors. The library as committed: Updated
shown at 1150 and 1148, hidden at 1146 and 1100; gap 23.4 at 1400, 12 at 1150. With the floor set
to 200 (the list's width nudged so `columns.js` measures again): shown at 1100 and 900, hidden at
862, 860, 858. In `kit.css`: `--hk-columns-shown: initial` on every list but no such reset of
`--hk-gap-shown` (27, a kit bug); `.hk-row .hk-figures` outranks `.hk-faint` (29, a kit bug, not
Manhwara's); every `.hk-row` has its line, only a sub-rows box's first row none (6, the kit's look).
The muted live words (21) are the rebuild's own: it gave `.dl-words` the `hk-secondary` class, so
Manhwara's full ink needs no option. The kit has no warn badge (20): only `.hk-badge.seen`. By eye,
the opened queue at 1400, old and new: one screen; the *Queue* heading 12 px right of *Downloads*,
the live words grey.
