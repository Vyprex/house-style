# Manhwara's search page rebuilt from the house kit

The rebuild agent's report (2026-11-07), its main claims measured again in house-style (*What I
checked again*, at the end, and `index.html` beside this file). **Branch** `house-kit` of Manhwara,
kit stamped `house-style 35c9f9a` (copied in by 08c690b, unedited). **New:** the branch's `web/dist`
built from **aed354e**. **Old:** Manhwara's `main` `web/dist`, as built for the earlier reviews, not
rebuilt. The pictures kept here are the results and the sort menu at both widths and the Length
menu; the other states (Type set, Genres open, Creator with `an`) were taken and read, not kept.

## What was built (the agent's)

One commit on `house-kit`, pushed: `aed354e` *The search page is built from the house kit's list*,
on `08c690b`. `git diff 08c690b HEAD -- web/house-kit` is empty; Manhwara's hooks passed.

Files: `web/src/search/SearchPage.tsx` rewritten; `web/src/search/SiteSearch.tsx`, whose `Result`
(now only the top bar's panel's) loses its `large` variant and its `byCreator` / `byGenre` /
`byType` props (`Creators` and `Marked` kept: the series page and the panel use them);
`web/src/library/houseKit.tsx`, JSX types for `hk-filter`, `hk-sort-direction`, `hk-chips`,
`hk-slider` and an `oninput`; `web/src/kit/kit.css`, the rules only the old page used removed
(`.search-tools`, `.filter-*`, `.facet*`, `.result.large`, `.result-more`, `.result-genres`,
`.search-results`, `.screen-count`, `.clear-filters`; the home screen's `.sort-button.outlined`
and `.filter-text` kept), and Manhwara's global `button:focus-visible, input:focus-visible`
outline made `:where(button, input):focus-visible` — before, it beat the kit search field's
`outline: 0` (an accent ring in place of the kit's grey focus) and ringed the kit's menu items,
which have their own inset ring; it reaches the library's search field too;
`PROJECT_MANIFEST.md`, the `src/search/` line.

Kit parts and options, piece by piece:
- **Top:** `.hk-list-top` holding `.hk-list-title` (`h1.hk-title`, the count in `.hk-list-count`,
  option *count*), then `.hk-list-tools` with `--hk-filter-width: 148px`.
- **Filters (*filters: facets*):** six `<hk-filter menu label>`, each opening an
  `hk-menu[facets]`: Status, Type, Creator, Length and Added `facets="one"`; Genres
  `facets="several"`, an `.hk-menu-head` line over `.hk-menu-columns`. Every facet a
  `button[data-value]` ending in `.hk-count` (*detail*), `--hk-count-digits: 3` on the menu; a
  count of 0 greyed, `aria-disabled` with `data-tip` *Picked, it would leave no series*. *Hide
  bookmarked* a lone `hk-chips.hk-filter-width`; *Clear filters* `.hk-button.quiet`,
  `aria-disabled` with `data-tip="No filter is on"` while nothing is set.
- **Creator (*field*):** a `label.hk-search.hk-pill` at the menu's head, the names in
  `.hk-menu-list`, the picked first, then at most 8 found, most series first; the grey lines
  (*Type two letters…*, *No author or artist…*, *N more…*) `.hk-menu-head`.
- **Length and Added, a value of one's own:** a facet `data-value="own:N"` whose words and count
  follow an `hk-slider` under it, set when the slider is let go or typed in its box.
- **Sort (*sort: menu-direction*):** a `.hk-sort-group`, `button.hk-sort-menu[data-menu]` (with
  `hk-fit data-menu-value` and the opens-here sign), then `<hk-sort-direction menu>`, over
  `hk-menu[order]` whose items carry `data-first` and `data-orders`; Best match has one order.
- **Results (*kind: large*):** a `.hk-list` (no picks, no head row), `--hk-columns: minmax(0, 1fr)
  minmax(0, 340px) 128px`, holding `.hk-large`. Each row `.hk-row` > `button.hk-row-main`
  (*opens*) with `img.hk-picture` and `.hk-row-text` (the title by the kit's `markWords`, *marked*;
  then `.hk-secondary.hk-facts`); `.hk-large-more.hk-note` with names, type and genres as
  `a.hk-link.grey` (*grey*), each with the search's address, a click running the app's
  `byCreator` / `byGenre` / `byType`; `.hk-end.result-end`.
- **Loading (*loading: faint*):** `aria-busy` on `.hk-large` while a query runs again; an empty
  result `.hk-empty` with Clear filters when a filter is set.
- **Manhwara's own:** the status picker and *Bookmark* (round 4), the rating's amber and star
  (`.result-rating`), *#N this week* (`.result-rank`), the page scrollbar, `.screen`.
- **One app-side guard:** each facet menu handles `change` only when `e.target === e.currentTarget`
  (kit bug 26).

## Conditions, both sides

Headless Chrome through `checks/browser.mjs`, a fresh profile per state, device scale 1,
scrollbars hidden; 1400×900 and 1100×900; nothing stored (default theme); `window.setInterval` a
no-op before any script; after load `*{transition:none!important;animation:none!important}` and
`data-motion="off"`; the pointer at (5, 895); `#screen=search&q=the`. Menus opened and facets
picked by real clicks; the genre *Action*. Old: the Creator field clicked before typing `an` (it
needs a click); new: typed straight in (it takes focus on opening). A pixel differs where any
channel is more than 8 apart.

## Pixels

`pictures/<old|new|diff>-<state>-<width>.webp`; the diff is the new picture at 35 % with every
differing pixel magenta, at no shift. A best shift of −11: the new stands 11 px higher.

| state | width | differ | best shift | aligned |
|---|---|---|---|---|
| results | 1400 | 11.63 % | −11 | 8.63 % |
| Type = Manhwa | 1400 | 12.63 % | −11 | 9.30 % |
| Genres open, Action picked | 1400 | 13.87 % | −11 | 10.61 % |
| Creator open, `an` typed | 1400 | 13.34 % | −11 | 10.51 % |
| Sort open | 1400 | 19.49 % | −11 | 18.67 % |
| results | 1100 | 14.53 % | −11 | 10.64 % |
| Type = Manhwa | 1100 | 15.50 % | −11 | 11.29 % |
| Genres open, Action picked | 1100 | 16.90 % | −11 | 12.86 % |
| Creator open, `an` typed | 1100 | 15.71 % | −11 | 12.31 % |
| Sort open | 1100 | 16.06 % | −13 | 12.31 % |

No one shift fits a picture: the first row 11.2 px higher (216.5 against 227.7), each later one
1 px more (pitch 93 against 94); the page 208.2 px shorter (18743.5 against 18951.7). At 1400 the
sort state differs most: the sort menu opens at the right end of the tools' second line, the old
at its left.

## Figures, old against new (1000-high window; x, y · w×h)

| piece | old | new |
|---|---|---|
| heading `h1` | 28, 84 · 65.5×37.7 · 26/650 | 28, 84 · 65.4×32.5 · 26/650 |
| count | 117.5, 92.7 · 14px rgb(125) | 101.4, 90 · 18px rgb(168) |
| tools line | y 137.7, gap 8/8, 2 lines | y 128.5, gap 8/8, 2 lines |
| filter chip | 148×34, hairline-strong, pad 0 12, ⌄ 14×14 at 149 | 148×32, same line, pad 0 12, ⌄ 16×16 at 147 |
| set chip | accent-soft, × 22 at 303 (7 from the end), icon 13 | accent-soft, × 22 at 305 (5 from the end), icon 13 |
| Hide bookmarked | 964 · 148×34, words from 977 | 964 · 148×32, words from 982.5 (centred) |
| Clear filters, nothing set | hidden, room kept · 1120, 90 wide | greyed 0.38 · 1120 · 72×32, tip *No filter is on* |
| sort button, 1400 | 28, 179.7 (line 2, start) · 163.6×34; words from 41 | 1166.4, 168.5 (line 2, end) · 165.6×32; words from 1228.8 (set right) |
| sort button, 1100 | 868.4 (end of line 2) | 866.4 (end of line 2) |
| sort's ⌄ | 14×14 | 16×16 |
| direction button | 32×32, icon 18, greyed 0.3 at Best match | 32×32, icon 18, greyed 0.38 |
| first row | 28, 227.7 · 1344×92, r 12, no line, 2 apart | 28, 216.5 · 1344×93, r 8, 1 px hairline, 0 apart |
| row hover | rgba(255,255,255,.07) | rgb(27,27,27) (surface-low) |
| cover | 36, 234.7 · 56×78 · r 7 | 40, 224.5 · 56×78 · r 7 |
| title | 104, 251.7 · 16/600 | 108, 239.5 · 16/600 |
| title to facts | gap 2 | gap 6 |
| facts | 13px rgb(125), gap 12 | 13px rgb(168), gap 12 |
| rating, rank, marked word, hovered title | amber 600 + star 13; accent 600; accent 600 no ground; accent | the same |
| second column | 886 · 340, gap 2 | 884 · 340, gap 4 |
| creator name | 12/600 rgb(242) | 12/400 rgb(168), accent and underlined under the pointer |
| type and genre tags | 12px rgb(125), 10 apart | 12px rgb(168), 10 apart |
| end | 1236 · 128×30 | the same |
| Type menu | 184, 177.7 · 180×114 · pad 6 · r 12 | 184, 167 · 180×116 · same panel |
| facet | 166×32, 2 apart, pad 0 8, tick 16 | 166×34, 0 apart, pad 0 8, tick 16×14 |
| facet count | ends 349 · 19.4 wide | ends 349 · 35.4 wide (3 figures + 16 lead) |
| Genres menu | 278.7×243.4 | 310.7×277.4 |
| Genres set chip's tooltip | *Genres: Genres · 1* | *Genres: Action* |
| Creator menu | 254 wide; 98.8 high, 353.4 with `an` | 254 wide; 128.8, 383.4 |
| Creator field | 240×34, accent border focused; a click needed | 240×40, grey focus; focused on opening |
| Creator names | 32 high, 8 names, *42 more…* | 34 high, the same 8 in order, *42 more…* (25.4 high) |
| sort menu | 180×388, 11 × 34, current shaded | the same; at 1100 at 866 (old 852, end-aligned) |

Behaviour on both: a Type facet closes its menu, a genre keeps it open, a Creator name closes it
and the chip reads the name. New only: Rating, then the direction button, turns the first rating
from 9.9 to 7.0.

## Every difference, sorted (the agent's)

**Decided moves:** (1) chips 32 against 34 (point 1); (2) the Genres chip's tooltip names the
genre (point 1); (3) facets 34 and 0 apart against 32 and 2 (point 2); (4) the count's room 3
figures with a 16 lead, the Genres menu 32 wider (point 2); (5) the grey lines `.hk-menu-head`
(points 2, 9); (6) *Clear filters* greyed with its tooltip, 32 high (point 3); (7) the sort button
outlined at 32 (point 4); (8) the direction button 0.38 against 0.3, and the current sort picked
again turns round where Manhwara restarted it (point 4); (9) the sort group at the end of its line
(point 5); (10) rows 93 with a line against 92 and 2 apart (point 6); (11) row radius 8, hover
surface-low, padding 12 at the start (point 6); (12) the second column at 884, the list's gap 12
(point 6); (13) the facts muted (point 6); (14) the second column `.hk-note` with grey links
(point 6); (15) the kit's top: count 18 muted 8 after the title, title line height 1.25, tools 12
below, rows 16 below — together 11 px higher (point 6); (16) the Creator field focused on opening
(point 9); (17) the field 40 high with the kit's grey focus (point 9; INTERFACE.md); (18) a picked
Creator name picked again closes the menu (INTERFACE.md); (19) only cover, title and facts open a
result, `.hk-row-main` 442 wide against 848 (INTERFACE.md); (20) the sort menu opens from its
button's start where there is room (INTERFACE.md); (21) an empty result adds Clear filters
(INTERFACE.md *An empty list*).

**Not built yet:** (22) the status picker, *Bookmark* and the star icon (round 4); (23) the page
scrollbar.

**Missing option:** (24) a value of one's own under the presets of Length and Added: the kit has no
slider facet. As built the slider starts at the menu's padding (Manhwara indents it 24, to the
facets' words), shows its value box (Manhwara hides it), keeps its reset arrow's empty room; while
it is dragged after a value of one's own was set, the chip reads *Length* until it is let go.

**Kit bugs:** (25) every filter chip's ⌄ and the sort button's are 16×16 against the 14 the kit
writes: `[aria-haspopup] > .hk-icon:last-child` (0,3,0) outranks `hk-filter > .hk-chip > .hk-icon`
(0,2,1) and `.hk-sort-menu .hk-icon` (0,2,0). (26) `hk-menu[facets]` stops a held control's
`change` only for listeners added after its own; Preact adds its listener before the element
connects, so the Creator field's native `change` reached the handler and threw (*Cannot read
properties of undefined (reading 'value')*); an `hk-slider`'s would have set Length to 0. (27) an
`hk-slider` in a facet menu: its reset button is taken as a menu item (`hk-menu-item hk-facet`,
a tick); ↓ cannot pass it.

**Manhwara's own:** (28) the rating's amber and the rank's accent; (29) the global focus outline
now `:where()`, which also turns the library's search field focus grey; (30) *N more* now counts
the found names apart from the picked one (one too many before); (31) links and the title carry
`data-tip`, where Manhwara used `title`.

**Unclear:** (32) the outlined sort's words set right against its sign, 62 in against Manhwara's
13; (33) *Hide bookmarked*'s words centred in its 148; (34) the set chip's × 5 from its end, against
7; (35) in large results the title-to-facts gap 6 (Manhwara 2) and names-to-tags 4 (2).

**Gaps where it stopped rather than write CSS:** the slider's arrangement (24); the 16 px signs
(25); the sort's words set right (32); the × at 5 (34).

## What was awkward (the agent's)

- `hk-filter` and `hk-sort-direction` expose `menu`, and `hk-menu` `facets`, as getters with no
  setter: Preact sees the property, assigning it throws, and it falls back to `setAttribute`.
- Nothing in the catalogue says a listener on `hk-menu[facets]` also receives the change of what
  the menu holds (26).
- `hk-filter` shows only an existing item's words, so a slider value needs an item whose
  `data-value` follows the slider; nothing in the kit covers a slider facet.
- Found only in the configurator's recipe (`kit/configurator/recipes/list.js`), not in the
  catalogue's `how` / `use`: the large kind's columns and its end `.hk-end`; the facts
  `.hk-secondary.hk-facts`; `--hk-count-digits` on a menu; a field menu's grey lines inside
  `.hk-menu-list`; Clear filters' *No filter is on*; the reason for a count of 0.
- It did not open `kit.html`; it learnt the kit from `options.js`, `elements.d.ts`, `layers.js`,
  `controls.js`, `kit.css` and the recipe.

## Checks (the agent's)

`npm run build` clean. `checks/align.mjs` on the search page at 1600×1000: 3172 pairs, 0 off (old:
1 off, 5.3 px, the heading against its count). `checks/tokens.mjs` against the copied `kit.css`: 53
tokens, 0 defined again. A drive of the built page, each step as expected: rows at 0.5 while a
filter's query runs; the Length slider setting *230+ chapters*, the menu open; Hide bookmarked and
Clear filters; a chip's ×; Rating and the direction button; a creator link opening
`#screen=search&q=&creator=Yoon+Jae` with the chip set; the empty list; filters from the address
(`added=60&status=finished&hide=1`). The page threw no errors.

Not done or not checked, as it said: aed354e's body says the results sit "1 px a row lower"; it is
1 px a row **higher** (pushed, not rewritten). One mechanical edit (six `onchange` handlers wrapped
in `picked(...)`) was made by a node one-off, not the editor tools; type-checked and built. Not
checked: other themes and widths, tooltips showing, keys beyond ↓ in the Length menu, the Added
slider by hand, the library after the focus change, the top bar's panel.

## What I checked again

With my own script (`checks/browser.mjs`, 1400×900, old and new): the first filter chip (28, 128.5
· 148×32 against 34) and its sign 16×16 (14 old); Clear filters greyed 0.38, 72×32, shown (old
hidden, 90 wide); the sort button at 1166.4, 168.5 on line 2's end (old 28, 179.7) and its sign
16×16; the first row 28, 216.5 · 1344×93 (old 227.7 · 92); the heading 32.5 high (37.7); Hide
bookmarked's words from 982.5 in a box from 964. All as reported. The Length menu's items listed
live: the five facets and, sixth, *Reset to default* with `hk-menu-item hk-facet` (27). In the
code: 25 by the three selectors' specificity (`kit.css` 436, 452, 807); 26 at `layers.js` 360, the
stop added on the menu itself when it connects, so an earlier listener on the menu runs first; 27
at `layers.js` 374, `items` taking every `button` outside `.hk-search`; 32 at `kit.css` 809
(`.hk-sort-menu hk-fit[data-menu-value] { text-align: right }`), 33 at the lone chip's
`justify-content: center`, 34 at `.hk-filter-clear`'s `right: 5px` beside the comment *its × in the
⌄'s place*. That `web/house-kit` is unedited: `git diff 08c690b aed354e -- web/house-kit` empty.
By eye, the results and the Length menu at 1400, old and new. Not checked by anyone: other themes,
tooltips, keys beyond the agent's.
