# Round 3, batch (2), Downloads — the concept

Agreed 2026-11-06, built in d3cd095; moved here from `STATUS.md § Next` on 2026-11-12, when the
rounds gave way to *Built when a project needs it*. What the kit does is in `INTERFACE.md` (*A
list of things*), the catalogue's `bar` and `sub-rows` with the list's `use`, and the checks in
`list-options`, `list` and `configurator`. What they do not say:

- **Manhwara's queue, measured** in its built app by `node kit/measure/manhwara-downloads.mjs
  <Manhwara folder> [width] [picture.png]` (its `main` `web/dist`; the screen `Downloads.tsx`,
  its CSS `.dl-*` in `web/src/kit/kit.css`). At 1400: a row 66 (67 with its line), padding 0
  10, columns `32 1fr 220 80 80`, 20 apart; the toggle a small icon button 32 (icon 18) 10 in,
  › swapped for ⌄, *Show / Hide its chapters*; the cover as the library's (36 × 50, 14 to the
  title, 600); the bar 4 high on `--hairline-strong`, its count (*1 of 40*, 13 px muted) 12
  apart in a room 76 set right; the opened row on `--surface-low`; its chapters 4 below in a
  scroll box (radius 12, `--surface-low`, at most 360, 52 in, 10 above the next row), rows 42,
  padding 0 14 0 16, columns `140 1fr 80 32` (the name 600, a grey state with a 120 bar where
  one runs, the size, ×); opening moved the row by 0.
- **For the owner when shown (the review, `report.md` here):** where the kit differs from
  Manhwara: the box starting where the title does (the toggle's 32 and the written gap;
  Manhwara's at 52, its words 6 right of the cover), 8 below it (the kit's scale; Manhwara 10),
  its rows 44 as every box's (42), the sign turning 90° rather than swapped; Manhwara's 20 column
  gap (the kit offers 12 or 24, narrowing to 12 before anything hides; the sample uses 24); a list
  whose rows open ends its rows 24 in, so the rows' last column and the sub-rows' end on one
  line. And: an opened row and a hovered one look alike (`--surface-low` both); a row closed at
  the page's very end moves down by what the page loses, and nothing can help.
