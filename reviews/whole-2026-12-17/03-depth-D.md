# Area D — The kit against stock (DRAFT — Turn 6 part 2 evidence)

> **Status:** Evidence draft from Turn 6 part 2 (Neon, `agy`, High, 2026-12-19; handed over at 151k per rule 11).
> **Turn 6 part 3 (Neon, `agy`)** completes the 29-element code & stock/library comparison, exact 83-entry H8/H9/H10 & cross-app overlap tally, B1/B3 kit-vs-override-vs-project share and Manhwara `options.js` check, and replaces this draft with the final `<= 12 KB` findings (`D1–D10`), D2 verdict, and *What could not be seen*.

**Author:** Neon (`agy`, High), 2026-12-19. **Scope:** S1, S14 (kit), D2 (B4, `interface/INTERFACE.md`).
**Disclosures:** I authored `03-design-neon.md` (Neon A–C, which are candidates in D2) and built most of Agora (`agy`). Checker: Codex (turn 10, which also opens D2's three external sources). Figures below are *read* from repo files, git histories, and `data/`.

## 1. The 29 `hk-*` elements — definitions and verified app usage

`kit/web/` totals 28 files / 9,790 lines / 739,305 B (`data/checks-and-gates.json`); `kit/web/test/` is 28 files / 16,123 lines / 1,843,240 B (2.49× bytes, 1.65× lines). Runtime JS + CSS breakdown (`kit/web/`): `kit.css` 2,172L (183,388 B), `controls.js` 1,242L, `layers.js` 1,228L, `options.js` 1,001L (145,694 B — catalogue; copied into `Agora/ui/house-kit/options.js`, 0 `git grep` hits in `Agora/ui`; check Manhwara in part 3), `picks.js` 566L, `order.js` 438L, `theme.js` 435L, `themes.js` 356L, `topbar.js` 323L, `columns.js` 301L, `scrollbar.js` 288L, `places.js` 237L, `icons.js` 133L, `tooltip.js` 111L, `choosing.js` 96L, `marker.js` 81L, `folding.js` 60L, `time.js` 50L, `theme-early.js` 14L.

Stack split: Agora, Novara (`web/`), Vocara (`concept/`) are vanilla JS/HTML/CSS; Manhwara (`web/src/`) is Preact/TS. Of 29 `define('hk-…')` elements (excluding `house-kit/`): **17** used in both Agora and Manhwara, **10** in Manhwara only, **1** internal (`hk-color`), **1** unused (`hk-cycle`).

| Element | Defined | Agora hits (files) | Manhwara hits (files) | Kit-other | Group |
|---|---|---:|---:|---:|---|
| `hk-segmented` | `controls.js:144` | 65 (8) | 35 (10) | 8 (2) | Both |
| `hk-switch` | `controls.js:603` | 60 (6) | 8 (4) | 2 (1) | Both |
| `hk-fit` | `controls.js:624` | 58 (8) | 12 (10) | 10 (3) | Both |
| `hk-number` | `controls.js:972` | 6 (1) | 6 (3) | 12 (3) | Both |
| `hk-field` | `controls.js:1053` | 51 (7) | 4 (1) | 7 (1) | Both |
| `hk-reset` | `controls.js:1197` | 40 (1) | 2 (1) | 9 (2) | Both |
| `hk-sort` | `controls.js:1241` | 25 (1) | 2 (1) | 3 (1) | Both |
| `hk-icon` | `icons.js:132` | 100 (4) | 43 (13) | 21 (4) | Both |
| `hk-popover` | `layers.js:478` | 54 (9) | 9 (4) | 8 (2) | Both |
| `hk-menu` | `layers.js:869` | 90 (12) | 34 (8) | 23 (6) | Both |
| `hk-filter` | `layers.js:1068` | 9 (1) | 10 (2) | 12 (1) | Both |
| `hk-order-arrows` | `order.js:255` | 2 (1) | 2 (2) | 2 (1) | Both |
| `hk-handle` | `order.js:412` | 10 (3) | 1 (1) | 10 (2) | Both |
| `hk-picks` | `picks.js:275` | 5 (1) | 14 (5) | 10 (4) | Both |
| `hk-scrollbar` | `scrollbar.js:287` | 79 (12) | 14 (7) | 7 (2) | Both |
| `hk-themes` | `themes.js:321` | 3 (1) | 7 (3) | 4 (3) | Both |
| `hk-themes-bring-back` | `themes.js:355` | 4 (2) | 2 (2) | 3 (1) | Both |
| `hk-place` | `controls.js:212` | 0 | 2 (2) | 6 (1) | Manhwara only |
| `hk-stepper` | `controls.js:370` | 0 | 8 (4) | 1 (1) | Manhwara only |
| `hk-keys` | `controls.js:522` | 0 | 2 (1) | 1 (1) | Manhwara only |
| `hk-chips` | `controls.js:564` | 0 | 10 (5) | 9 (2) | Manhwara only |
| `hk-more` | `controls.js:681` | 0 | 5 (3) | 2 (1) | Manhwara only |
| `hk-slider` | `controls.js:857` | 0 | 3 (2) | 11 (2) | Manhwara only |
| `hk-ring` | `controls.js:1071` | 0 | 4 (2) | 2 (1) | Manhwara only (Agora requested 15 px in H9, `Agora/STATUS.md:149`) |
| `hk-status` | `layers.js:931` | 0 | 6 (3) | 7 (1) | Manhwara only |
| `hk-sort-direction` | `layers.js:1106` | 0 | 1 (1) | 2 (1) | Manhwara only |
| `hk-selection-bar` | `picks.js:565` | 0 | 5 (3) | 3 (1) | Manhwara only |
| `hk-color` | `controls.js:1145` | 0 | 0 | 3 (1) | Internal (`themes.js`) |
| `hk-cycle` | `controls.js:717` | 0 | 0 | 1 (1) | Unused (designed for Ventura `ScopePill`) |

*Part 3 TODO:* inspect implementations in `controls.js`, `layers.js`, `picks.js`, `order.js`, `scrollbar.js`, `themes.js`, `icons.js` and `interface/INTERFACE.md` owner-named wishes to classify all 29 against stock HTML/CSS and maintained libraries (vanilla JS / Web Components vs Preact/TS).

## 2. Waiting entries (83 in `reviews-and-lessons.json` `pendingEntries.interface`)

Raw counts: Agora 23, Manhwara 55, Sonora 2, Novara 1, Prospera 1, Ventura 1, Vocara 0 (total 83; 6 carry boilerplate lines — 1 each in Agora L124, Manhwara L808, Novara L20, Prospera L298, Sonora L416, Ventura L309 — leaving 77 real requests: Manhwara 54, Agora 22, Sonora 1).

Read from `Agora/docs/carry-H9.md`, `Manhwara/docs/carry-H9.md`, and `reviews/h9-2026-12-13/sorting.md`:
- **Agora (22 real):** 16 answered by H9 (`b39da9a`), **6 open for H10** (multi-line field, code/diff block, nested flyouts in scrolling menu, prototype bar, shell without top bar, `.hk-progress` reference mark).
- **Manhwara (54 real):** mixes H8-already-answered (still listed in `STATUS.md`), H9-answered, 3 still open/patched (`a:hover` underline, layer row click target, order-handle cursor flicker), 3 unchecked (`hk-status` placeholder, `hk-stepper` 4 items, `hk-filter` default facet), and 3 H10 (`MissedNote`, failed reader page, `wait.ts` short-wait-unshown).
- **Sonora (1 real):** `Sonora/STATUS.md:422` (one-value dialog opens focused & selected; filled-form dialog raises no keyboard).

*Part 3 TODO:* exact counts of Manhwara's 54 (H8-answered vs H9-answered vs H10/open) and complete list of cross-app wishes appearing in 2+ apps (already visible: few descriptions [Agora L145, Manhwara L739, Sonora `22ac84c`, Prospera `261be1c`], few tooltips [Agora L143, Manhwara L915/re-audit], icons [Agora L166, Manhwara L718/L725], Settings tab heading action [Agora, Manhwara L862], Settings centring [Agora L207, Manhwara L1095], stacked described `.hk-answer` [Agora L184, Manhwara library dialog], prototype bar [Agora L161, Manhwara `Switcher.tsx`, Vocara `concept/`], multi-line & code fields [Agora L151/L156, Novara/Vocara waiting list in `STATUS.md:330–332`]).

## 3. Compose apps (`Prospera`, `Sonora`, `Ventura`) — duplication vs separate mends

`Manhwara`'s 94 `.kt` files are `core/` only (no Android UI yet). Across the 3 Android Compose apps (all H0, untouched in code since 2026-11-06):
- **Manual copy-paste reuse without a shared library, frozen at pre-H1 look:**
  - `SettingSlider.kt`: `Sonora` (`688ca02`, `e712b72` on 09-26, 313L) → copied into `Ventura` (`a66b5b7` on 09-26, 292L); **161 shared trimmed lines (Jaccard 0.61)**; 0 post-copy separate mends.
  - `AppTheme.kt`: `Sonora` (`688ca02`, `c07d683` on 09-26, 295L) → copied into `Prospera` (`e47e377` on 10-23, 216L); **94 shared lines (Jaccard 0.35)**; both still keep OLED Black and `#E890A8`. `Ventura` has separate `AppPalette.kt` (59L, `a9c06c9`/`62c6fc5`) with its own `ensureContrast`.
  - `AppAnimations.kt`: `Sonora` (54L, `688ca02`), `Prospera` (36L, `e47e377`), `Ventura` (41L, `224da61`); all three keep `0.5f / 1.75f` (vs kit's `1.6`).
- **Separate cross-app UI mends (behaviour/rules, not shared-widget bugs):**
  - Removing standing descriptions/footnotes: `Sonora@22ac84c` (09-26) and `Prospera@261be1c` (11-03) — then requested again in Agora/Manhwara for H9.
  - First-frame stillness (no initial jump/wrong title): `Sonora@90d784c` (10-16, Bookmarks at end) and `Prospera@5fdecb3` (10-24, assigning title).
  - Horizontal drag vs scroll/tab-swipe conflict: `Sonora@e712b72` (09-26, sliders sideways-only) and `Prospera@6c31916` (11-04, card/chip swipe vs tab).

## 4. Today-only interface artifacts — verified footprint & use

- **Configurator (`kit/configurator/` + `kit/kit.html` + `kit/web/options.js`):**
  - `kit/configurator/`: 50 files (47 recipes, `app.js` 955L, `stage.html` 195L), 3,459 lines / 243,635 B, **143 commits**. `kit/kit.html`: 199L (35 commits). `kit/web/options.js`: 1,001L / 145,694 B (159 commits).
  - Test & gate cost: `kit/web/test/configurator.test.mjs` is 2,185L / 231,151 B with **464 planted faults** (**22.5%** of all 2,059 kit faults; 4 of 11 low-memory flaky tests in `STATUS.md`).
  - Downstream mentions in project git logs: `configurator` 0 Agora / 2 Manhwara; `kit.html` 0 Agora / 1 Manhwara. In `03-depth-G.md`, 1 of 2 real bugs found across 74 gate misses was internal to `kit/configurator/app.js` (`f9fa42e`/`90e8778`), not shipped to apps.
- **Looks/variants & side-by-side comparisons:**
  - `reviews/` holds 8 `taste.html` / `weighed.html` + 4 screen comparison `index.html` packs + `sizes.html`/`shell.html`/`layer-list.html`/`peek.html` across H3–H9. `tools/compare.mjs` (4 house-style commits) is cited in **37 Manhwara** and **4 Agora** commits for Old/New visual checks.
- **`interface/INTERFACE.md`:**
  - 1,452 lines / 127,418 B (3.25× growth since H2), **215 house-style commits**, **46 `ownerWords`** entries (`reviews-and-lessons.json`), cited in 7 Manhwara and 6 Agora commits.

*Part 3 TODO:* finish B1/B3 kit-vs-override-vs-project fault tally (with `03-check-B.md` & `03-check-C.md` C2–3), check Manhwara `options.js` usage, finish 29-element & 83-entry tables, write final `D1–D10` findings + D2 verdict (`<= 12 KB`).
