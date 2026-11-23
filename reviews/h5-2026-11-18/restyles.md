# The restyling rules — the patterns' step 3, mapped

The rules of `kit/web/kit.css` (at 37377d8) where a larger part changes the look of a smaller
part that has its own entry, against `INTERFACE.md`, *The house kit* 2: a larger part picks a
smaller one's options, never restyles it. Mapped read-only; nothing edited. More than f90e694's
"about a dozen of 24": the smaller part's own `:is()` lists that make it small inside another
(159, 200, 546, 1291) count too.

## Restyles, and the option each becomes

| Line(s) | Larger → smaller | What it sets | Option |
|---|---|---|---|
| 159–160 | selection bar, state line, notice → button | 32 high, padding, radius, gap, icon 16 | exists: `.hk-button.small` |
| 200–201 | selection bar → icon button | 32, radius 8, icon 18 | exists: `.hk-icon-button.small` |
| 546–547 | selection bar → `hk-number` | 56 × 32, 13 px | exists: `hk-number.small` |
| 760 | list tools → quiet button | 32 high | done: *Clear filters* is `.hk-button.quiet.small` (the quiet look keeps its padding 10 and icon 14 over the small size's) |
| 1520 | top bar → icon button | lit ground and ink when current or open | exists in principle: the icon button's own state rule |
| 898, 510, 477, 1000 | state line, answer line, stacked row, list head → button, search, control | font size; in the head, spacing, case, colour | none: the smaller part sets its own type, the rules go; the stacked row's done last (11-22): pills, chips, the slider and the place picker set the body's type themselves, found by the restyles suite (its subject `:not(…)` named no part) |
| 1429–1430 | selection bar → button | no ground, ground under the pointer | new: `.hk-button.flat` |
| 1428 | selection bar → menu button's ⌄ | turned up | borderline: the opener told its menu opens upward |
| 904–905, 923–924 | warn state line, notice → button | a tint over its ground | new: a tint the button takes (`--hk-button-tint`) |
| 514, 864 | answer line, tools with a filter → search | input 32 | new: `.hk-search.small` |
| 1001 | list head → search | input 36 | folded into `.hk-search.small` (32), the head row 48 (the owner, 11-22, on seeing both) |
| 626 | colour → its field | 34 | borderline: a piece `hk-color` builds itself |
| 730 | facet menu → slider | reset arrow and value hidden; its inset | done: `hk-slider[bare]`, the track alone; the inset the slider's own padding, read from `--hk-slider-inset` (0), which the facet menu hands down (6 6 12 6, 30 left picking several) |
| 393–395 | chip → tick box | edge and ground follow the chip | done: `.hk-check.hk-in-control`, the box showing the state (`aria-pressed`, the pointer) of what holds it |
| 1037 | group head → tick box | heading size, raised onto the heading's letters | done: `.hk-check.hk-on-heading` |
| 735–740 | filter → chip | when set, the chosen chip's colours; icon 14 | done: the chip that opens a menu (`.hk-chip[data-menu]`, its words `.hk-chip-text` cut with …, the ⌄ 14) and `.hk-chosen` (the chosen look with no toggle, its ⌄'s room left to the ×); the filter's rule keeps only its place |
| 752–753 | filter in a panel → chip | padding 0, icon 16 | done: `.hk-chip.hk-icon-only` |
| 793 | list tools, More's panel → lone chip | its words at its start | done: the chip's own place already (`justify-content` normal), the rule keeps only the width |
| 754–755, 1288 | filter in a panel, cover → badge | accent ground; on a cover a shadow | done: More's is the badge on an icon (`.hk-on-icon`, its chip's icon alone), its place kept; a cover's `.hk-badge.hk-on-picture` |
| 1302–1305 | the badge on an icon | solid, 18 high | the badge's own already (`.hk-on-icon`); left as it is |
| 1291 | button, chip → badge | 18 high, 11 px | done: `.hk-badge.small` |
| 1232–1233 | cover → tick box | dark ground, white edge | done: `.hk-check.hk-on-picture`, its place kept |
| 1148–1153 | list while picking → tick box | faint at rest | borderline: picking's behaviour, said on the box's page |
| 1244–1255 | cover → status picker | its whole look: 22 high, 12 px 700, solid, no dot, + when empty | new: `hk-status.hk-on-picture`, picked by *On the corner* |
| 1339–1342 | list tools → sort menu | hover ground; outlined edge | partly exists: `.hk-outlined` on the menu itself |
| 1377–1381 | a list in a layer's group head → *Clear*, *See all* | 24 high, 12 px 600, muted | done: the heading-line form, `.hk-button.quiet.hk-on-heading` (its hover the strong hairline) and `.hk-see-all.hk-on-heading`; the check never saw this rule, its subject `:is(button, a)` naming no part |
| 1398–1402 | list foot → *See all* | full width, 40, 13 px 600 | done: the form at a foot, `.hk-see-all.hk-in-foot`; the foot's own `> a` rule now only for its other link (a count's), which the check did not see either |
| 1403–1404 | list foot → setting row | no least height, 13 px muted | done: `.hk-setting-row.hk-in-foot`, its padding 12 16 8 and, when not first, its hairline over it its own (padding is no placing in the check) |
| 1405–1406, 1027 | a list in a layer, a group → empty line | padding, faint | done: two forms, the looks differing: `.hk-empty.small` (a group's, 24 above and below) and `.hk-empty.hk-in-layer` (22 8 26, faint); the group's showed on no page, so `restyles.mjs` reads the fixture again with Seen cleared |
| 1555–1557 | a row's end → icon button | 32, round, raised, icon 14 | new: `.hk-icon-button.small.hk-round` |

About 28 rule groups: five need an option the part has, four only undo inheritance, about
fourteen new options, the rest borderline.

**Placement only, allowed:** 252, 476, 513, 719, 728–729, 758, 794, 859, 862, 926, 943, 991,
999, 1023, 1057, 1064, 1091–1095, 1243, 1293, 1301, 1306, 1324, 1418, 1426, 1541–1542, and the
places of 754 and 1232. **Left for the list split:** rules on a part's own pieces (the card's
picture and main line, `.hk-note`, `.hk-figures`, `.hk-count`, `.hk-swatch`).

## The check

`kit/web/test/catalogue.test.mjs` § 8 holds a pattern's classes to layout; its layout set counts
height and padding as layout ("how big"), so it would pass the size restyles above. **§ 10**
(built 11-21) holds the parts: each part's root names (`roots`); a rule whose subject is a part,
under another part's name, sets only where it stands (margin, position, inset, translate, order,
a flex or grid item's place, its own alignment, a width, display, opacity, visibility, a custom
property it reads) and nothing of its pieces; a sibling after it is the larger part's own;
`:is()` lists holding a combinator are spread. Seen failing on 54 selectors (52 distinct), then
those listed in `stillToGo`, which must equal what is found. The status picker and the selection
bar are the list's own pieces (no entry of their own): their rules wait for the list split.

It reads a part only where a rule's subject names it, so it never saw the group head's
`:is(button, a)`, the foot's `> a` or the stacked row's `> :not(…)`. **The restyles suite**
(`kit/web/test/restyles.test.mjs`, built 11-22, the owner's choice over a hand-kept list or
leaving it) is the other half. In Chrome, on kit.html, the fixture (also with Seen cleared), the
top bar's stage and a layer's list with its foot (the gate found the foot's See all on no page
else), it asks every selector whose subject names no part's root what it reaches.
A part reached under another part's name is held as above, and it has a `stillToGo` of its own.
Both halves share `parts-css.mjs`. Its placing also counts where a part stops when scrolled to
(`scroll-margin`, the row's `*`) and a least height or width of 0 (the top dialog's `> *`).
Listed there until 11-23: the search popup's `> .hk-in-layer` (the shell pattern) set the list's
padding and direction, which check 8 counted as a pattern's layout and this one as the list's
own. **The owner's word (walk-through item 7, 11-23): "give it the inset".** A list in a layer
is a column of its own, set in by `--hk-list-inset` (its padding, 0 by itself), as the slider's;
the popup sets that alone, and the list still to go is empty.

## How a batch goes

One smaller part at a time: its option in `kit.css` (the same declarations), its entry in
`options.js`, every place that used the restyled form given the option (scripts, recipes,
`kit.html`, the fixture), the old rule gone, its lines off `stillToGo`. Every figure is kept:
`node kit/measure/restyles.mjs` before and after, then the two compared, must show 0 elements
differ (seen catching a 1 % colour change). It sees only what its pages show: before a batch,
make sure a page shows each form it converts (the tools' quiet *Clear filters* showed on none).
Then the suites the batch touches, the gate, the commit.
