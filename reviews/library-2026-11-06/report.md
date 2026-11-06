# Manhwara's library rebuilt from the house kit — old against new

The rebuild agent's report (2026-11-06), the main claims measured again in house-style (`index.html`
beside this file, *What I checked again*). **Branch** `house-kit` of Manhwara, kit stamped
`house-style 1221980`. **Old:** Manhwara's `main` (23d691a), `web/dist`. **New:** the branch's
`web/dist` at `4609d45` (code; `c117d23` adds a manifest line only).

**Conditions, both sides:** headless Chrome, 1400×900 and 1100×900, device scale 1, a fresh profile
per run; the default theme (neither app had one stored, so Manhwara's `manhwara.theme` gave Midnight
Blue on both); transitions and animations off by an injected `transition:none; animation:none` and
`data-motion="off"`; the view set by `manhwara.library.view`, then a reload; the same prototype
data. "Picks": the first three tick boxes clicked, the pointer parked at (5, 895).

## Pictures

`pictures/<old|new|diff>-<view>-<width>[-picks].webp`. `diff` is the new picture dimmed to 30 %,
every pixel that differs from the old in magenta, after setting the new list (from y 126) 12 px
lower onto the old (from y 138). Pixels that differ:

| state | whole picture | list aligned |
|---|---|---|
| table 1400 | 17.6 % | 4.7 % |
| table 1400 picks | 21.2 % | 7.2 % |
| table 1100 | 27.1 % | 17.5 % (Updated kept, M-1) |
| table 1100 picks | 29.9 % | 19.1 % |
| banners 1400 | 53.3 % | 15.2 % |
| banners 1400 picks | 53.0 % | 18.2 % |
| banners 1100 | 56.4 % | 16.5 % |
| banners 1100 picks | 55.5 % | 19.9 % |
| covers 1400 | 65.4 % | 11.1 % |
| covers 1400 picks | 64.2 % | 14.3 % |
| covers 1100 | 65.8 % | 6.9 % |
| covers 1100 picks | 64.0 % | 11.2 % |

Most of the aligned magenta over banners and covers is sub-pixel: the list moved 11.7 px against a
12 px shift, and the blurred art is resampled. The art is the same: card 1's mean colour
40.8/37.6/41.9 old, 40.7/37.6/41.9 new; card 2's 48.8/31.3/43.2 and 48.5/30.9/42.9.

## What the new screen is made of

`Library.tsx`, inside Manhwara's own `main.screen` column:
- **Top:** `.hk-list-top.hk-one-line` holding `h1.hk-title`, the pills `hk-segmented.hk-apart`
  (`.hk-swatch`, `.hk-count`, `--hk-count-digits: 3`) and the view switch
  `hk-segmented.hk-icons.hk-end`.
- **List:** `hk-picks#library-list[main]`: `.hk-list-head` (the pick-all; `.hk-head-cell` with the
  Title and `label.hk-search.hk-pill`, 260 px; the `hk-sort` names, each with `first`; Updated as
  `.hk-drop`; `.hk-sort-menu` over cards and covers); `[data-rows]` holding the `.hk-row`s,
  `.hk-card-list > .hk-card` or `.hk-cover-grid > .hk-cover-card`; `.hk-empty`.
- **Bar:** `hk-selection-bar` with `.hk-selection-count`, `.hk-bar-gap`, a plain `.hk-button`,
  `.hk-button.danger[data-ask]` and `[data-pick-none]`. **Sort menu:** `hk-menu[order]`.
- **Options set:** `--hk-columns`, `--hk-columns-narrow`, `--hk-column-gap: 24px`,
  `--hk-tick-to-picture: 28px`; the date columns `hk-secondary hk-faint`.
- **Beside it:** `houseKit.tsx` imports `controls.js`, `tooltip.js`, `layers.js`, `picks.js`, draws
  icons from `iconSvg`, writes the tick box and declares the elements for JSX; `main.tsx` imports
  `house-kit/kit.css` before Manhwara's `kit.css`; `tsconfig` gains `allowJs`. No CSS of its own.
- **Kept as Manhwara's:** the continue button, status picker, rating box, sync mark, the bar's Set
  status and Rate. Manhwara's library has no loading state (its data is local): nothing compared.

## Differences (old → new, 1400 unless noted)

**Decided move**
- D-1 **Title's letters**, 26/650 on both: old capitals y 95–112, the baseline 5.3 px below the
  pills' (`align.mjs` flags 2 pairs in every view); new capitals y 88–105, on the pills' baseline.
- D-2 **Card title**: 17 px, line 21.25 → 16 px, line 20 (decision (a)). Weight 650 both.
- D-3 **View switch**: 112×36, rgba(0,0,0,.28), no edge → 114×38, #1b1b1b, 1 px edge
  rgba(255,255,255,.07) (decision (b)).
- D-4 **Pill counts**: each its own width (Reading's 12.9) → 3 digits' room (19.4); Reading pill
  113.2 → 119.6, the row 701.8 → 734.1.
- D-5 **Sorted name** (Last read): 13 px, spacing .52, 88.8 wide → 12 px, .48, 83.4.
- D-6 **Title over cards and covers**: a sort button → plain words, sorted by the menu.
- D-7 **Leaving the bar**: Clear, words, first (55.4×36 at x 490) → × last (40×40 at x 962).
- D-8 **Question buttons**: Keep · Remove → Cancel · Remove; Manhwara's sentence kept.

**Not built yet**
- N-1 **Bar buttons**: 36 high, padding 12, radius 8, gap 6, icon 16 → 40, 16, 12, 8, 18 (round 4,
  the small button).
- N-2 **Bar**: 608.2×54, 22 above the foot → 622.4×58, 24 above.
- N-3 **Set status and Rate**: Manhwara's `.bar-button`s, 36 high beside 40-high kit buttons
  (round 4, the bar's menu or field).
- N-4 **Continue, status picker, rating box**: unchanged; a bar in a row is batch (2).

**Missing option**
- M-1 **Where Updated drops**: old under a 1096 list (window 1150), the title column 482 with 5
  columns at 1100; new only under 700 (window 754), the title 352 with 6 columns at 1100, 8 px
  wide at a 756 window.
- M-2 **Head row after a scroll of 800**: old sticks at y 60 (its Title at 73); new at y 0, under
  `header.top-bar` (`elementFromPoint` at y 30 and 56).
- M-3 **Opening the series**: old title and cover are `<button>`s, pointer cursor, reachable by
  Tab; new a click handler on `.hk-row-main`, `.hk-cover-picture`, `.hk-cover-title` spans.

**Kit bug**
- B-1 **Picked cover**: the tick box (20 high) and the badge (22 high), both 8 in, miss a shared
  middle by 1 px, as in Manhwara; `align.mjs` flags 10 pairs a width, the only flags on the new
  screen.
- B-2 **A sort button drawn after the menu**: its `hk-fit` stays empty, 26×32, no words (opened on
  the table, switched to banners). The menu fills openers only in its `sync()`. Worked around by
  one keyed button in every view, hidden over the table: 96×32, "Last read".
- B-3 **The empty line**: 48 under the head row over rows, 56 over covers (the empty grid keeps
  its 8).

**Manhwara's own**
- O-1 **Sort button over banners and covers at 1100**: old 0×0 (its known H2 item) → 96×32.
- O-2 **Words kept**: Filter the library; Select every row shown; {n} selected; Table, Banners,
  Covers (now tooltips); the Remove question; the column names.

**Unclear**
- U-1 **Everything under the heading 11.7 px higher**: heading row 38 (line 37.7) + 16 → head row
  at 137.7; new `.hk-list-top` 34 + 8 → 126.
- U-2 **Search pill**: #2c2c2c, edge .07, icon 18 faint, 15 in, text 41 in → #1b1b1b, edge .12,
  icon 16 muted, 12 in, text 36 in; same size.
- U-3 **Row's end padding**: 10 → 8, the columns +2 px (762 → 764 …).
- U-4 **Tick box edge at rest** (opacity .35 both): #7d7d7d → #636363.
- U-5 **View switch, icons not chosen**: #7d7d7d → #a8a8a8.
- U-6 **Bar count**: weight 700 → 600, width 65.6 → 79.3.
- U-7 **Remove's red**: #ef8a84 → #df6d66.
- U-8 **Empty line**: faint, 14 px, 54 under the head row → muted, 48 or 56.

**The same on both sides:** rows 67 high; tick box at 40, 20×20; cover 36×50 at 88; title at 138;
dates 13 px faint; the head's Title at 88 in every view. Cards 1344×116; art −11 / 1422×194; tick
box 45; picture 64×90 at 81; the grey line; controls at 1037. Covers 207.3×408.7 (192.8×388.3 at
1100); badge 30×22. Pills 34 high, swatches 8; All 69.2 wide; the picked colours; the sort button
95.8×32.

## Gaps (stopped instead of writing CSS)

1. M-2: the sticky offset would need `top: 60px` on `.hk-list-head`.
2. M-1: the drop width would need a container query of the app's own.
3. U-2: the search pill's ground, edge and icon.
4. U-1: the list top's height and its gap to the head row.
5. U-3 to U-8, B-3, N-1/N-2: each a kit part's look.
6. M-3: no button or link for a row's main.

## Clashes

- **`--motion`**: Manhwara's is `240ms cubic-bezier(0.2,0,0,1)` and wins on `:root`; the kit's is a
  duration alone, so each kit rule written `var(--motion) var(--ease)` is invalid. Pills, the view
  switch, the tick box and the search field compute `transition: all 0s`; 11 kit declarations use
  `--motion`; a row's hover (0.12 s) and the bar still move. In the reverse import order Manhwara's
  own transitions would lose their easing (not measured).
- **Shared colours**: written inline by Manhwara's `applyTheme`, equal in Midnight Blue. The kit's
  own `--outline`, `--good`, `--warn`, `--danger`, `--hover`, `--ease` stay Midnight Blue under
  other themes: two theme stores (not measured).
- **Global element rules**: 0 of about 3,500 elements change on Home, the series page, Search,
  Downloads, New chapters, Settings and Sync.
- **Scrollbar**: no visible change. **Storage**: both apps on `file://` share one localStorage.

## Awkward to use

1. No type declarations: `allowJs` and loose JSX declarations, so a misspelt attribute passes `tsc`.
2. Icons: the `data-icon` filler is the configurator's; `<hk-icon>` is uncatalogued and its
   wrapper breaks the kit's selectors. A `KitIcon` from `iconSvg` instead.
3. Loading the kit: the script order and `theme-early.js` learnt only from `stage.html` and the
   scripts' header comments; the scripts must run before the first render.
4. Events: Preact's `onchange` catches the input's native `change` bubbling up; `onsort` and
   `onconfirm` work in lower case.
5. Values owned twice: `value`, `order`, `aria-checked` written by the kit and by Preact; it works
   only as Preact diffs against its last render, and an element Preact writes anew loses what the
   kit filled in (B-2).
6. Picked keys are strings against Manhwara's numeric ids; `list.value = []` fires no `change`.
7. The bar's protocol (`data-count`, `data-ask`, `data-ask-one`, `value`, `data-pick-none`,
   `confirm`) only in a recipe; which button a `confirm` answers is not stated.
8. Read from the kit's insides: what `hk-faint` does, the variables `kit.css` defines.
9. Sort directions: Manhwara's "column, reversed" mapped onto the kit's `first` and `order`.

## What was run

`npm run build` after every change, no warning. `align.mjs` over 3 views × 2 widths × plain and
picks: new 0 off in 10 of 12 states, covers with picks 10 a width (B-1); old 1 off everywhere
(D-1), 11 in covers with picks. A behaviour check, no script error: the On hold pill shows 21
rows; the names sort and turn round; "knight" leaves 15 rows, × gives 150 back, Esc keeps the
text; the view switch keeps the view; the menu sorts by Rating; the bar shows on picks, Remove asks
in the bar and removes 3 (150 → 147); ×, Esc and Ctrl+A work. Each commit pushed after a clean
pre-push search.

**Not measured:** picks across a view switch; hover and focus; other themes; the Android form;
drag-picking; menu placement; the old screen's Esc in its search field.
