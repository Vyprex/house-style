# Round 3, batch (3), the search page — the concept

Shown to the owner 2026-11-07 and agreed as below; built in the kit (to 7af0c13), rebuilt on
`house-kit` (6b849c8), reviewed here (`report.md`). Moved here from `STATUS.md § Next` on
2026-11-12, when the rounds gave way to *Built when a project needs it*.

## Manhwara's search page, measured

In its built app by `node kit/measure/manhwara-search.mjs <Manhwara folder> [width] [query]
[picture.png]` (its `main` `web/dist`, `#screen=search&q=the`; the screen
`web/src/search/SearchPage.tsx`, its rows `Result` in `SiteSearch.tsx`, the CSS `.search-tools`,
`.filter-*`, `.facet*`, `.result*` in `web/src/kit/kit.css`). At 1400: the title 26/650
(*“the”*), its count 24 right in 14 px faint (*199 series*); the tools 16 below, 8 apart both
ways; the results 14 below them.

*The filter buttons:* pills 148 × 34, one width for all so nothing moves when one is set, a line
of `--hairline-strong`, muted words, ⌄ 14 at the end; set, `--accent-soft` under accent words,
the value in place of the name (*Manhwa*, *Genres · 2*, *50+ chapters*; tooltip *Type: Manhwa*),
a round × 22 (icon 13) 7 from the end in the ⌄'s place, clearing that one. *Hide bookmarked* the
same pill, pressed on and off; *Clear filters* an accent word button 600, 90 wide, hidden (its
room kept) while nothing is set.

*A filter's menu:* the panel as every menu (6 in, radius 12, `--surface-high`), as wide as its
widest facet (Type 180); facets 32 high, 2 apart, radius 8, padding 0 8: a tick room 16 (✓ 14),
the name, at the end the count of series picking it would leave (12 px faint, one width); picked,
✓ and accent words; a count of 0 greyed (35 %, no reason). A one-of filter (Status, Type) closes
on a pick; the genres, several, stay open, two columns (2 × max-content, 2 6 apart) under a grey
line (*A series must have every genre picked*). Length and Added end in a slider with its own
count.

*The Creator filter* (measured in the fifteenth session; 1400 and 1100 alike): its menu 254 wide
whatever it holds, a search field 240 × 34 at its head (a pill, `--hairline` line, placeholder
*Find an author or artist*, not focused on opening: the field must be clicked), the names 8 below
it, facets as the others (32, 2 apart, the count at the end). Until two letters are typed, a grey
line (*Type two letters of a name: the site has 234 authors and artists*, two lines at 224); then
at most eight names, most series first (*an*: Blue Lantern 11, Jang Se-young 3, …), under them
*42 more; type more of the name*; none, *No author or artist is called that*. A name picked
closes the menu and empties the field; the button set reads *Creator: Blue Lantern* in its
tooltip, and reopened the name stands first, ticked, over the grey line. A result's author or
artist link (*By* … *· art by* …) sets the same filter.

*The sort:* an outlined pill 34 as the filter buttons (Manhwara's reason: its ⌄ reads apart from
the direction's), as wide as its longest name (164); its menu 180, 11 items 34 high, the current
shaded; then a small icon button 32 (icon 18), ⌄ or ⌃, its tooltip the order and the other
(*Highest rated: press for lowest rated*), greyed at *Best match* (30 %, *Best match has one
order*); a new sort starts in its first order. The button alone orders a series' chapters
(`SeriesPage.tsx`, *Newest first: press for oldest first*; the same `IconButton`, not measured
there).

*A large result:* 92 high (cover 56 × 78, radius 7, 7 above and below, 8 in), 2 apart, no line,
radius 12, hovered `--hairline`; the title 16 px 600, 12 from the cover, accent under the
pointer; a facts line 13 px faint, 12 apart (the rating amber 600 with a star 13, bookmarks,
chapters, Ongoing, *#10 this week* accent 600); a second column, at most 340 (x 886), 12 px: *By*
name *· art by* name, muted, the names full ink 600, each a link to a search by them; under it
the type and genres, faint, 10 apart, links (accent, underlined, under the pointer); the end 128,
the status picker or *Bookmark* (30 high, round 4's, Manhwara's own in the rebuild). At 1100 the
title is cut with …, the second column keeps 340.

*The typed words marked:* every place a typed word stands in the title, any case: accent words,
no ground, the weight kept, so the title keeps its width. *While a query runs again:* the last
results at 50 % — the kit's *The last rows kept, faint*.

*Found:* the tools wrap, and the sort's place depends on the width: at 1400 the sort and its
button go alone to a second line set left (the spring stays on the first); at 1100 *Hide
bookmarked* and *Clear filters* wrap with them and the sort stands at the end.

## What the kit does — agreed by the owner (2026-11-07) as recommended, 6 and 8 as said there

1. *Filter buttons are chips:* the kit's chip has the look (pill, line, muted, accent-soft set);
   with `aria-haspopup` it opens facets, plain it is *Hide bookmarked*. 32 high, the chip's
   (Manhwara 34). One width for the chips in the tools, set by the list (Manhwara 148), a value
   cut with … whole in the tooltip.
   *Chips or the kit's panel (the owner's question, answered in the fifteenth session):* chips.
   The panel (`#layers`: one *Filters* button, 40 and filled, opening an `hk-popover` of chip
   groups) holds every filter behind one press, so the ones set are out of sight unless a row of
   them is added under it (*the active ones in sight*, INTERFACE.md); it would hold six filters
   at once — measured menus: the genres 243 high, Type 114, Creator 99 to 353 as names come;
   stacked with Status, Length and Added, about the window's height (1000; estimated, not
   built) — over the very results it narrows; and a one-of filter costs two presses more (open,
   pick, close) where its own menu closes on the pick. Chips show each set value in place, each
   with its ×, and open only what is asked. The panel's place: where the chips no longer fit one
   line (a narrow screen), they fold into one *Filters · 2* button opening the panel with the
   same facets — the pills' rule (*past that, a menu*); not in this batch, Manhwara has no narrow
   screen.
2. *Facets* are `hk-menu` items that tick (`menuitemcheckbox`, ✓ in a 16 room), 34 high as every
   menu item (Manhwara 32), the count at the end — round 4's *a count at an item's end*, brought
   into this batch; a count of 0 greyed with the app's reason in `data-tip`, as every greyed
   thing; columns by a custom property; the grey line `.hk-menu-head`. The slider and the creator
   field in a menu stay Manhwara's arrangement of kit parts (a gap if they need CSS).
3. *Clear filters* greyed while nothing is set, saying so, not hidden (*greyed, never hidden*); a
   quiet button at the chips' height (it is 40 now; the Downloads review met the same, round 4's
   small button).
4. *The sort with a direction button:* the menu's button outlined as the chips when the button
   follows it (`opens-here` and `sorted` are one ⌄); the direction an `hk-icon-button.small`
   showing `sorted` / `sorted-reverse` as `hk-sort-sign` does, its tooltip from the item's two
   orders' words (`data-orders`), greyed on an item with one order; the button says `sort` as the
   menu does; picking the current item again still turns it round (the menu's fixed rule). *The
   direction button alone* is that button with no menu.
   *Outlined or the kit's menu button (the owner's question):* outlined, 32, on a line with chips:
   the kit's menu button (40, filled `--surface-high`) beside 32 pills and the 32 direction button
   makes the one line of tools two heights and two weights. Where no chips share its line, the
   sort keeps the kit's menu button.
   *The direction button's side (the owner's word, 2026-11-07, corrected at the search review):*
   the group mirrored at a line's end — the direction button first, then the menu's button, sign
   before words, words at the line's end; at a line's start the reverse. A fixed rule of the
   part, held by a check at both ends.
5. *The sort at the end of its line, on whichever line:* the sort group pushed to the end by its
   own margin, not a spring, so it never sets left on a line of its own.
6. *Large results* as a list kind: rows 92 with the cover 56 × 78; the line between rows kept
   (every list's; Manhwara none, 2 apart); the facts `.hk-secondary` (13, muted: faint is for
   what is read last, these are read); the second column `.hk-note` with grey links — new: a link
   in grey words, accent and underlined under the pointer; the title 16, a step the scale (11 12
   13 14 18 26) lacks: the owner's choice, a new step 16 for it (not 18). The rating's amber is
   Manhwara's own.
   The kit keeps its own top: the count 18 muted, the tools 12 below the title, the rows 16 below
   the tools.
7. *The typed words marked:* `mark` in a row's title, accent, no ground, the weight kept; and a
   function in the kit splitting a title by the typed words, so no project writes its own
   (Novara and Prospera take `hk-search` at H2; whether they mark words, not checked).
8. *Chips with a count:* no Manhwara screen has them now (the audit names no screen; likely the
   library's status filter, now pills with a count, batch (1), not checked): built as the pills'
   `.hk-count`, its room kept, nothing to measure; or left until a project wants them — the
   owner's choice: left.
9. *A field over the facets* (the Creator filter): an option of the facet menu, for a set too
   long to list (234 names): `hk-search` at the menu's head, the menu's width fixed so it does not
   jump as names come and go; focused on opening, ↓ into the names (Manhwara needs a click: the
   kit's menus are worked from the keyboard); the picked ones first, ticked; at most a number of
   names the app gives (Manhwara 8), most series first, then a grey line for the rest; a grey line
   before enough is typed and when nothing is found (the app's words, `.hk-menu-head`'s look).
   Replaces point 2's *the creator field … Manhwara's own*.

**Then:** each option built, in the catalogue and the configurator, its figures held in
`list-options` and `controls`, each check seen to fail (`faults.mjs`), the tools line read at
1400 and 1100; the search screen rebuilt on `house-kit`; its review as Downloads'.
