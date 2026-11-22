# A page lists its parts — the patterns' step 4, mapped

`INTERFACE.md`, *The house kit* 4: "A pattern's page lists the parts it places and the options it
picks of each"; the build order's step 4 widens it to a larger part's page (*The house kit* 2: a
larger part places a smaller one and picks its options). Mapped read-only at e200664, nothing in
`kit/` edited: in headless Chrome, `kit.html`, the fixture and every recipe part's stage (its
defaults, then each option value alone, 1400 wide) were read for which kit part (`roots` in
`kit/web/test/parts-css.mjs`) stands inside which, and which stands on which part's stage:
`node kit/measure/parts-placed.mjs inside|stage <out.json>`.

## What was found

Two readings, neither alone the list:

- **Inside** (the nearest larger part's element holding the smaller): 50 pairs. Precise, but it
  misses what a part writes beside its root: the list's head row, tools, filters and selection
  bar stand outside `.hk-list`, so the list showed only its empty line; and the shell has no root.
- **On the stage**: 62 pairs. Whole, but with the stage's scenery: the badge's stage puts badges
  on a button, an icon button and a list; the field's stage stands a field in a list and a
  setting row; the slider's in a stacked setting row.

And some parts hold the app's own, any part it likes: a dialog's body (the fixture's holds a key
editor, a setting row, a menu), a panel's (the bell's), a setting row's control (switch, pills,
menu button, slider, number field, colour, place picker, chips, cycle — the app's pick).

## The lists, as the measures show them (placing, not content or scenery)

| Part | Places, with the options or marks it picks |
|---|---|
| The shell (pattern) | the top bar or the rail; the search as a button that opens a dialog (`.hk-search.hk-pill.hk-opens`); a dialog, Wider, At the top; the search field, Large; a list, in a layer; the bell: an icon button (top bar) or a place (rail), the badge on an icon, a panel holding the app's |
| The top bar | the icon buttons at its end (lit while their screen or panel is shown); the badge on an icon |
| The rail | its places; the badge on an icon |
| A list of things | tick boxes (plain; on a picture; on a heading); the search field (small, in the head row; the pill in a facet menu); chips (a filter's, the lone chip); menus (sort, filter); buttons (small and flat in the selection bar, one danger; small and quiet, *Clear filters*; quiet on a heading; small saying how far); the icon button, small (the bar's ×, a row's); the badge (small; on a picture's corner); the empty line (a group's, a layer's); pills (the view: icons, at the end, apart); progress; a number field, small (an action asking a value); a setting row at the foot; *See all* on a heading or at the foot; the slider, bare (a facet menu); the status picker |
| A dialog | its ×, a small icon button (with *Close*); its buttons (the main one, quiet ones, a danger one); and the app's body |
| A panel | the app's own alone |
| A setting | a control, the app's pick of any; its reset arrow, a small icon button |
| A slider, a field | the reset arrow, a small icon button |
| The notice bar | buttons, small and tinted; progress |
| Answer lines | a button, small; a number field, small; the search field, small |
| Chips | the tick box in a control (a chip with a picture) |
| A button (saying how far) | the badge, small |
| An icon button | the badge on an icon |
| An empty line | a button, quiet |
| A stepper | icon buttons (back, next); the search field, pill; the scrollbar |
| The facts | a number field, small |
| A colour | a field |
| The search field (opening a dialog) | a dialog, Wider, At the top |

The facet menu's chips, search and bare slider are the list's (its filters), though they stand in
a menu.

## The plan (the owner, 2026-11-22: *"sure"*)

1. **In `options.js`**, a part's `places`: each entry the part placed, the options it picks
   (`{ small: 'on' }`, in the option ids the address already uses) and its marks where they are
   content (`.quiet`, `.flat`, `.tint`), where it stands in a few words, and `needs` as an
   option's (shown only with those options: the head row's search with *Search*). A part holding
   the app's own says so in one line (`holds`): a dialog's body, a panel, a setting's control.
2. **On its page**, a section *Its parts* after *Options*: each line the part's name, a link to
   its page with those options picked, then the picks in words and where it stands; *holds* as
   its last line. A part placing nothing has no section.
3. **Checked**, in the configurator suite, in Chrome: on the pages and stages the suites open,
   every kit part inside another part's own elements (its root and every element under one of its
   own names, `ownName`, so the list's tools and bar count as the list) is on that part's
   `places`, unless it stands in what the part `holds`; and every entry is found at least once,
   at its picks where the option's `how` is a selector (`.hk-button.small`). The scenery of a
   stage is not inside the part, so it is not read as placed.

Rests on: the two measures above; `INTERFACE.md`'s wording ("lists the parts it places and the
options it picks of each"); a part's page already listing *Options*, *Content* and *Fixed* from
`options.js`, the same source a project reads.

Alternatives weighed: **the list written in each part's *Fixed* lines** (several already say
"A dialog: Wider, At the top") — no link, and no check could tell it from other words; **the list
derived from the stage alone, nothing declared** — the scenery would be listed, and a project
reading `options.js` would find nothing; **checked in Node from the recipes' markup** — the
recipes write strings, but the kit's components (`hk-chips`, `hk-filter`) add their parts only in
the page, and the fixture is no recipe.

## Built (2026-11-22)

**In `options.js`:** 18 parts place others, 67 entries in all (the list 32, the shell 7, the
menu 4; the others 1 to 3); 4 say what they hold (the panel, the dialog, the setting row, the top
bar). **In the configurator** (`kit/configurator/app.js`), a part's page has *Its parts* after
*Options*, each entry a link to its part's page at its picks, those the page's picks allow
(`needs`), *holds* last. **The check**, `kit/web/test/placed.mjs` in the configurator suite: 1b
reads every stage that suite draws, `kit.html` and the fixture; 12b a page's list. Found in the
building: the list writes its picking list (`hk-picks`) and selection bar under names not built on
its root, so `parts-css.mjs` names them its `pieces`, and `ownName` counts them; the fixture's
loading card has two buttons of its own in the list's top line, read as scenery; the look's parts
(a badge, an icon) own nothing. Seen failing first on each of its 8 plants (`faults.mjs "parts:"`:
8 ran, 8 caught, 0 missed); configurator 224 ok, catalogue 114, restyles 6.
