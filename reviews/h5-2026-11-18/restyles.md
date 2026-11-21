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
| 760 | list tools → quiet button | 32 high | exists: `.quiet.small` |
| 1520 | top bar → icon button | lit ground and ink when current or open | exists in principle: the icon button's own state rule |
| 898, 510, 477, 1000 | state line, answer line, stacked row, list head → button, search, control | font size; in the head, spacing, case, colour | none: the smaller part sets its own type, the rules go |
| 1429–1430 | selection bar → button | no ground, ground under the pointer | new: `.hk-button.flat` |
| 1428 | selection bar → menu button's ⌄ | turned up | borderline: the opener told its menu opens upward |
| 904–905, 923–924 | warn state line, notice → button | a tint over its ground | new: a tint the button takes (`--hk-button-tint`) |
| 514, 864 | answer line, tools with a filter → search | input 32 | new: `.hk-search.small` |
| 1001 | list head → search | input 36 | new: a 36 search, or folded into small (32) |
| 626 | colour → its field | 34 | borderline: a piece `hk-color` builds itself |
| 730 | facet menu → slider | reset arrow and value hidden | new: `hk-slider[bare]` |
| 393–395 | chip → tick box | edge and ground follow the chip | borderline: the box's own checked look |
| 735–740 | filter → chip | when set, the chosen chip's colours; icon 14 | mostly exists: the chip's chosen look |
| 752–753 | filter in a panel → chip | padding 0, icon 16 | new: `.hk-chip.hk-icon-only` |
| 754–755, 1288 | filter in a panel, cover → badge | accent ground; on a cover a shadow | new: `.hk-badge.solid` |
| 1302–1305 | the badge on an icon | solid, 18 high | the badge's `.solid.small` and its place |
| 1291 | button, chip → badge | 18 high, 11 px | new: `.hk-badge.small` |
| 1232–1233 | cover → tick box | dark ground, white edge | new: `.hk-check.hk-on-picture` |
| 1148–1153 | list while picking → tick box | faint at rest | borderline: picking's behaviour, said on the box's page |
| 1244–1255 | cover → status picker | its whole look: 22 high, 12 px 700, solid, no dot, + when empty | new: `hk-status.hk-on-picture`, picked by *On the corner* |
| 1339–1342 | list tools → sort menu | hover ground; outlined edge | partly exists: `.hk-outlined` on the menu itself |
| 1377–1381 | a list in a layer's group head → *Clear*, *See all* | 24 high, 12 px 600, muted | new: a 24 size of the quiet button and *See all* |
| 1398–1402 | list foot → *See all* | full width, 40, 13 px 600 | new: `.hk-see-all.hk-fill` |
| 1403–1404 | list foot → setting row | no least height, 13 px muted | new: `.hk-setting-row.small` |
| 1405–1406, 1027 | a list in a layer, a group → empty line | padding, faint | new: `.hk-empty.small` |
| 1555–1557 | a row's end → icon button | 32, round, raised, icon 14 | new: `.hk-icon-button.small.hk-round` |

About 28 rule groups: five need an option the part has, four only undo inheritance, about
fourteen new options, the rest borderline.

**Placement only, allowed:** 252, 476, 513, 719, 728–729, 758, 794, 859, 862, 926, 943, 991,
999, 1023, 1057, 1064, 1091–1095, 1243, 1293, 1301, 1306, 1324, 1418, 1426, 1541–1542, and the
places of 754 and 1232. **Left for the list split:** rules on a part's own pieces (the card's
picture and main line, `.hk-note`, `.hk-figures`, `.hk-count`, `.hk-swatch`).

## The check

`kit/web/test/catalogue.test.mjs` § 8 holds a pattern's classes to layout (`faults.mjs:524`
plants its fault). Its layout set counts height and padding as layout ("how big"), so carried to
larger parts as it is it would pass the size restyles above. Its extension: for every part, a
rule naming one of its classes whose subject (the rightmost compound) is another part's sets only
placement — margin, position, inset, order, a flex or grid item's place, its own alignment, a
width filling a cell, an opacity or visibility for a swap. The smaller parts' `:is()` lists are
split first, or they read as the part's own rules.
