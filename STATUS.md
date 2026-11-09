# house-style — Status

## Now

**Round:** the kit, on any device; the round before it (private repositories, trimmed documents,
where knowledge lives) is closed (§ Done). Two devices: the **older** (the one with
`C:\Coding\Specs`) and the **newer** (first used 2026-11-06).

**The handover by relevance** (rules 10 and 11, `context.mjs`, `tools/sessions.mjs`): built and
carried into all nine projects (8ba4b0d; why in `LESSONS.md`). `context-faults.sh` takes 30
minutes, each fault rerunning all of `tooling.sh`: let it run the context section alone.

**The older device, at its next session, before anything else:** pull everything (house-style
and every clone), then `node tools/check-device.mjs`. The owner is not sure it has everything,
and the check was only ever run on the newer device. What fails is set up as `README.md`, *A new
device*, says, and the owner has said anything needed may be installed; a value that differs from
the block is asked of the owner. The settings the newer device sets beyond the block
(`autoCompactEnabled`, `verbose`, `editorMode`, `pluginConfigs`) stay out of it, on the owner's
word. Also, for Context7, whose account the owner is deciding on: signed out, it offers a session
only `authenticate` and `complete_authentication`, so no lookup can happen, and not being used
does not show it would not help. See in `/mcp` whether that device is signed in, run `node
tools/lookups.mjs` (the projects' transcripts are there; the newer device has none), and tell the
owner how many of the web lookups were for a library's or framework's documentation, and, where
the commits or `LESSONS.md` show it, what an outdated API cost. And run `node tools/sessions.mjs`
(and with `40000`) on the projects' sessions there: if the replay differs from house-style's
(`LESSONS.md`, 2026-11-07), tell the owner, with a recommendation for rule 11's 50k and 150k.
The owner's question (2026-11-07): `context.mjs` speaks only with an owner's message, so should a
hook after each tool (`PostToolUse`) tell a turn its size too? From the same transcripts, count
the turns (owner message to the next) that grew past ~150k, by how much; recommend for or against
(8ba4b0d turned it down unmeasured: the handover waits for the owner anyway).
Then this paragraph leaves § Now.

**The kit, where it stands:** parts (1)–(4) built in `kit/web/`, `kit/kit.html` the
configurator over `kit/web/options.js`. Round 3: batches (1), the library, and (2), Downloads,
done (§ Next says where everything went); batch (3), search, built in the kit (to 7af0c13),
rebuilt on `house-kit` (6b849c8), reviewed (`reviews/search-2026-11-07/`), each check seen to
fail. **Build** (newer device, `main` at e64d168): every kit suite passes; all 178 faults
plant; `kit.html` aligns 134 0 off, tokens 54 0; `tests/tooling.sh` last at 4b.

**Left on disk** (newer device): `../Manhwara-house-kit`, Manhwara's `main` `web/dist`; an older
`claude.exe` (2.1.303) behind WinGet's; `serve.mjs` on 5391 and 5393 (11-06), the owner's to close.

**Search, second pass** (sessions 21–24, 2026-11-08; why in their commits): the concept in
`INTERFACE.md` (*The tools' lines*), the sample `list-options`' `second`; 203 faults plant; every
kit suite passes, beside the others too. **The wheel** (thirty-first session; why in `LESSONS.md`,
*Motion is checked by what happened*): a turn Chrome will not let be stopped is the browser's, a
glide's first frame no step back, and list's wheel checks read a record kept in the page, not the
box at fixed times; four faults, each caught by its check; list passed 8 of 8, four at once. Manhwara's `house-kit` has the kit at
a5ef9ef and the search page on it. **The wide screen the owner agreed** is built (Manhwara
0666660, what and why in its commit); `kit/measure/manhwara-search-page.mjs` drives it, passing
at 1536, 1400, 1250 and 1000. **Proposed, for the owner:** the filters joining, the credits'
column and the links in ink stay Manhwara's until a second project wants them (as with the bar
of fixed length); the kit's rule *a link is always the accent* then holds everywhere but there. **Done and seen** (sessions 26–30, *"looks good"*; what and why in the commits): the owner's
four points, the covers view's three things, the cover title as a button (kit 88e3a7b) and the grey
line following it (Manhwara 5fab149), each with driver steps passing at the four widths.

**What the search's review left unlooked at: looked at** (a5ef9ef, its three fixes in its body;
Manhwara 49052d1; `kit/measure/manhwara-themes-tips-focus.mjs` passes). **Not run:** `faults.mjs`
whole (the three new ones only), `tests/tooling.sh`; a tooltip over a dialog. **Left:** on a custom
background paler than `#141414` a current item under the pointer reaches 6.19 even in full ink;
into `groundsOf`, it would move `--text` in every theme and Android's table, for one hover state.
**Light themes are closed for now, on the owner's word** (2026-11-09: *"idrc about white mode, we
don't even have a default theme for it, I do not want to put too much time into it, just judge it
yourself until it's alright enough and then continue"*): judged alright enough from the rebuilt
picture, the words reading over the art; the rating's amber, weak on pale art and Manhwara's own,
left. No more time goes to them unless a light theme ships.
**Exact next step:** build Round 3's batch (4). The concept in § Next (*Batch (4)*, the three
numbered points *Revised after the owner's…*) is **agreed by the owner as revised** (2026-11-09,
*"sounds good"*), nothing of it built; start with point 1, then 2, then 3, the *Then* line there
saying what each needs. Its contrast figures come from `node kit/measure/faint-row-contrast.mjs`.
The kit's options stand unbuilt in `kit/web/options.js` (`switch`, `pick-menu`, `order`), and
`interface/INTERFACE.md` wants its *Its rows* and *Order* lines brought to the concept (the
strength, the words on an unavailable row, the handle's menu).

**Waiting on the owner:** whether to make a Context7 account, the older device's figures to help;
until then the newer device stays signed out, and its one message at a start is harmless.
Whether the pre-commit hook runs `faults.mjs --planted` when a commit touches `kit/`
(recommended, dd01256: under a second; it is house-style's hook, so the owner's call).

---

## Next

**The kit session — the plan to H2 (`KIT.md`; agreed in shape 2026-11-05, the configurator
2026-11-06).** The decisions and each part's options stand in `interface/INTERFACE.md`, which
runs ahead of the kit (no *Changes* entry until H2); what is built is in `kit/` and its checks.

**How the session works** (the owner's word, 2026-11-05 and 06):
- **Manhwara is the test:** rebuilt from the kit's parts and options alone, it looks basically
  as it does now; `kit.html` need not look as Manhwara, the kit must be able to. A part taken
  from Manhwara is measured in its running app — `web/dist` on its prototype data, served
  read-only (not in git: `npm ci` and `npm run build` in `Manhwara/web`) — copying the look it
  uses in that very place (it often has two for one thing; say which screen each comes from),
  and the checks hold those figures. Built from its code or the nearest kit part, the look came
  out wrong twice.
- **Its general look leads, not its every figure:** where the kit and Manhwara differ in a
  detail, each is judged on its merits and its fit with the kit's tokens, scale and
  consistency, and the kit keeps its own where it is as good. Where Manhwara departs from
  `INTERFACE.md` (Lucide, the narrow rail, editable presets), the kit follows `INTERFACE.md`.
- **One round gathered from every project**, the kit built once, each project rebuilt in its
  own round. Rounds 1 (the audit) and 2 (the decisions) done 2026-11-05.
- **An option is done** when it is built, in the catalogue, in the configurator and checked.
  `kit.html` is the owner's catalogue of each part and of a project's freedom (options picked,
  content free, what is fixed), the place a look is agreed, and the usage reference for project
  sessions, which copy only `kit/web/`. Which projects use an option: not shown, for now.
- **Part-by-part checks prove the parts, not a whole screen** (by eye the owner saw "bigger
  banners" where the cards measured the same, while the screen title's real gap had no check):
  hence the rebuild. **The rhythm (the owner's pick):** after each batch an agent rebuilds the
  Manhwara screen that batch was for, once most of its parts exist; the frame and its icons wait
  for round 5. It works in a worktree, `../Manhwara-house-kit` on the branch `house-kit` (beside
  house-style, so `check-shared.sh` does not take it for a project; on another device clone
  Manhwara, check out `house-kit`, `npm ci` in `web/`; Manhwara is not worked on in parallel),
  pushed after every commit. The kit is copied in by `kit/copy-kit.sh <folder>`, never edited
  there. Its rules: kit parts and the catalogue's options only; Manhwara's own only content,
  arrangement and the parts `INTERFACE.md` leaves to a project; no CSS that changes a kit part's
  look — where it would need one, it stops and writes a gap; it learns the kit from the
  configurator and the catalogue. Its report per screen: old and new at 1400 and 1100 wide, same
  data and theme, side by side and an overlay of the pixels that differ; each difference sorted
  as a decided move, not built yet, a missing option, a kit bug, Manhwara's own, or unclear;
  what was awkward to use. I re-measure its claims, decide what analysis settles, and give the
  owner a page in `reviews/<screen>-<date>/` with what is theirs. At H2 the branch takes the
  tagged kit and merges: Manhwara's H2 round, mostly done.

**How a part is built:** a control's state is in its ARIA attributes and the styles read only
those; an element with behaviour is `hk-*`, no shadow DOM, `display: inline-flex` or block; a
greyed action is `aria-disabled` with a `data-tip` saying why; events are `change` / `input` /
`confirm` / `leave` (and `sort`) with `detail.value`, said only for the owner's acts, never when
a script sets a value. Each part gets a recipe in `kit/configurator/recipes/`, its options and
`use` in the catalogue, checks in a `kit/web/test/*.test.mjs` that starts its own server; a new
check is seen to fail on a planted fault (a scratch script planting each in turn and putting the
file back; `controls.js` has CRLF ends). A complaint about feel is measured before it is fixed
(rule 13): the wheel was recorded in the owner's Chrome by a small server with a logger.

**To run:** in `kit/web/test/`, `node theme.test.mjs`, `controls`, `layers`, `catalogue` (no
browser), `list`, `configurator`, `list-options` (the first four and `list` check `fixture.html`);
under two minutes a suite. `node kit/web/test/faults.mjs` plants every fault, half the logical cores
at once by default, 4 on the newer device (`--at-once <n>`; 1 for one at a time), each in its own scratch copy: the 38 in 461 s (the 29 in 288 s; 6 at once 323 s, 8 at once 348 s, each with one suite thrown); the 51 in 1519 s at 2 at once, for the system's memory with the kit servers up; 99 now, so a whole run
goes in the background (107 since the configurator), and a fix reruns only its own faults by name (`faults.mjs <name> …`; the method in `LESSONS.md`). Each suite takes a free port for its server and its Chrome. `bash tests/tooling.sh`; `node checks/align.mjs <url>`; `node
checks/tokens.mjs <url> [<kit.css>]`. `kit.html` for the owner: `node kit/web/tools/serve.mjs` →
http://localhost:5178/kit.html. Node 22 or later and Chrome (`CHROME` where it is not in its
Windows place); no `npm install`.

**The configurator for its one user: built (2026-11-07),** the four steps in their commit.
Left out, as weighed: a start page, a filter over the links, unbuilt parts hidden, plainer notes,
narrow windows. Found: `checks/align.mjs` on `kit.html#scrollbar` 63 off, all in the markup's
`<pre>`, as before the build (a check's false reading or a real fault: not yet looked at).

**Round 3 — the list's options, by Manhwara screen** (a batch shown as one screen judged
against the real one). Batch (1), the library, built.
- **Batch (2), Downloads, done (2026-11-07):** built (d3cd095), rebuilt on `house-kit`,
  reviewed (`reviews/downloads-2026-11-07/`), the answers built (482d1bf, `.hk-ink` f66cfcf) and
  on the branch (71ca31d, e32287b). Its plan left § Next; the fault tool's method is in
  `LESSONS.md`, how it is run in *To run* above, the steps in the commits.
- **Batch (2), Downloads — the concept (2026-11-06), built (d3cd095).** What the kit does is in
  `INTERFACE.md` (*A list of things*), the catalogue's `bar` and `sub-rows` with the list's
  `use`, and the checks in `list-options`, `list` and `configurator`. What they do not say:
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
  - **For the owner when shown (step 8's review):** where the kit differs from Manhwara: the box
    starting where the title does (the toggle's 32 and the written gap; Manhwara's at 52, its
    words 6 right of the cover), 8 below it (the kit's scale; Manhwara 10), its rows 44 as every
    box's (42), the sign turning 90° rather than swapped; Manhwara's 20 column gap (the kit offers
    12 or 24, narrowing to 12 before anything hides; the sample uses 24); a list whose rows open
    ends its rows 24 in, so the rows' last column and the sub-rows' end on one line. And: an
    opened row and a hovered one look alike (`--surface-low` both); a row closed at the page's
    very end moves down by what the page loses, and nothing can help.
- **Batch (3), the search page — the concept (2026-11-07), shown to the owner, nothing built.**
  - **Manhwara's search page, measured** in its built app by `node kit/measure/manhwara-search.mjs
    <Manhwara folder> [width] [query] [picture.png]` (its `main` `web/dist`, `#screen=search&q=the`;
    the screen `web/src/search/SearchPage.tsx`, its rows `Result` in `SiteSearch.tsx`, the CSS
    `.search-tools`, `.filter-*`, `.facet*`, `.result*` in `web/src/kit/kit.css`). At 1400: the
    title 26/650 (*“the”*), its count 24 right in 14 px faint (*199 series*); the tools 16 below,
    8 apart both ways; the results 14 below them.
    *The filter buttons:* pills 148 × 34, one width for all so nothing moves when one is set, a
    line of `--hairline-strong`, muted words, ⌄ 14 at the end; set, `--accent-soft` under accent
    words, the value in place of the name (*Manhwa*, *Genres · 2*, *50+ chapters*; tooltip *Type:
    Manhwa*), a round × 22 (icon 13) 7 from the end in the ⌄'s place, clearing that one. *Hide
    bookmarked* the same pill, pressed on and off; *Clear filters* an accent word button 600, 90
    wide, hidden (its room kept) while nothing is set.
    *A filter's menu:* the panel as every menu (6 in, radius 12, `--surface-high`), as wide as its
    widest facet (Type 180); facets 32 high, 2 apart, radius 8, padding 0 8: a tick room 16 (✓ 14),
    the name, at the end the count of series picking it would leave (12 px faint, one width);
    picked, ✓ and accent words; a count of 0 greyed (35 %, no reason). A one-of filter (Status,
    Type) closes on a pick; the genres, several, stay open, two columns (2 × max-content, 2 6
    apart) under a grey line (*A series must have every genre picked*). Length and Added end in a
    slider with its own count.
    *The Creator filter* (measured in the fifteenth session; 1400 and 1100 alike): its menu 254
    wide whatever it holds, a search field 240 × 34 at its head (a pill, `--hairline` line,
    placeholder *Find an author or artist*, not focused on opening: the field must be clicked), the
    names 8 below it, facets as the others (32, 2 apart, the count at the end). Until two letters
    are typed, a grey line (*Type two letters of a name: the site has 234 authors and artists*, two
    lines at 224); then at most eight names, most series first (*an*: Blue Lantern 11, Jang
    Se-young 3, …), under them *42 more; type more of the name*; none, *No author or artist is
    called that*. A name picked closes the menu and empties the field; the button set reads
    *Creator: Blue Lantern* in its tooltip, and reopened the name stands first, ticked, over the
    grey line. A result's author or artist link (*By* … *· art by* …) sets the same filter.
    *The sort:* an outlined pill 34 as the filter buttons (Manhwara's reason: its ⌄ reads apart
    from the direction's), as wide as its longest name (164); its menu 180, 11 items 34 high, the
    current shaded; then a small icon button 32 (icon 18), ⌄ or ⌃, its tooltip the order and the
    other (*Highest rated: press for lowest rated*), greyed at *Best match* (30 %, *Best match has
    one order*); a new sort starts in its first order. The button alone orders a series' chapters
    (`SeriesPage.tsx`, *Newest first: press for oldest first*; the same `IconButton`, not measured
    there).
    *A large result:* 92 high (cover 56 × 78, radius 7, 7 above and below, 8 in), 2 apart, no
    line, radius 12, hovered `--hairline`; the title 16 px 600, 12 from the cover, accent under the
    pointer; a facts line 13 px faint, 12 apart (the rating amber 600 with a star 13, bookmarks,
    chapters, Ongoing, *#10 this week* accent 600); a second column, at most 340 (x 886), 12 px:
    *By* name *· art by* name, muted, the names full ink 600, each a link to a search by them;
    under it the type and genres, faint, 10 apart, links (accent, underlined, under the pointer);
    the end 128, the status picker or *Bookmark* (30 high, round 4's, Manhwara's own in the
    rebuild). At 1100 the title is cut with …, the second column keeps 340.
    *The typed words marked:* every place a typed word stands in the title, any case: accent
    words, no ground, the weight kept, so the title keeps its width. *While a query runs again:*
    the last results at 50 % — the kit's *The last rows kept, faint*.
    *Found:* the tools wrap, and the sort's place depends on the width: at 1400 the sort and its
    button go alone to a second line set left (the spring stays on the first); at 1100 *Hide
    bookmarked* and *Clear filters* wrap with them and the sort stands at the end.
  - **What the kit does — agreed by the owner (2026-11-07) as recommended, 6 and 8 as said there:**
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
       built) — over the very results it narrows; and a one-of filter
       costs two presses more (open, pick, close) where its own menu closes on the pick. Chips show
       each set value in place, each with its ×, and open only what is asked. The panel's place:
       where the chips no longer fit one line (a narrow screen), they fold into one *Filters · 2*
       button opening the panel with the same facets — the pills' rule (*past that, a menu*); not
       in this batch, Manhwara has no narrow screen.
    2. *Facets* are `hk-menu` items that tick (`menuitemcheckbox`, ✓ in a 16 room), 34 high as
       every menu item (Manhwara 32), the count at the end — round 4's *a count at an item's end*,
       brought into this batch; a count of 0 greyed with the app's reason in `data-tip`, as every
       greyed thing; columns by a custom property; the grey line `.hk-menu-head`. The slider and
       the creator field in a menu stay Manhwara's arrangement of kit parts (a gap if they need CSS).
    3. *Clear filters* greyed while nothing is set, saying so, not hidden (*greyed, never
       hidden*); a quiet button at the chips' height (it is 40 now; the Downloads review met the
       same, round 4's small button).
    4. *The sort with a direction button:* the menu's button outlined as the chips when the button
       follows it (`opens-here` and `sorted` are one ⌄); the direction an `hk-icon-button.small`
       showing `sorted` / `sorted-reverse` as `hk-sort-sign` does, its tooltip from the item's two
       orders' words (`data-orders`), greyed on an item with one order; the button says `sort` as
       the menu does; picking the current item again still turns it round (the menu's fixed rule). *The
       direction button alone* is that button with no menu.
       *Outlined or the kit's menu button (the owner's question):* outlined, 32, on a line with
       chips: the kit's menu button (40, filled `--surface-high`) beside 32 pills and the 32
       direction button makes the one line of tools two heights and two weights. Where no chips
       share its line, the sort keeps the kit's menu button.
       *The direction button's side (the owner's word, 2026-11-07, corrected at the search
       review):* the group mirrored at a line's end — the direction button first, then the
       menu's button, sign before words, words at the line's end; at a line's start the reverse.
       A fixed rule of the part, held by a check at both ends.
    5. *The sort at the end of its line, on whichever line:* the sort group pushed to the end by
       its own margin, not a spring, so it never sets left on a line of its own.
    6. *Large results* as a list kind: rows 92 with the cover 56 × 78; the line between rows kept
       (every list's; Manhwara none, 2 apart); the facts `.hk-secondary` (13, muted: faint is for
       what is read last, these are read); the second column `.hk-note` with grey links — new: a
       link in grey words, accent and underlined under the pointer; the title 16, a step the scale
       (11 12 13 14 18 26) lacks: the owner's choice, a new step 16 for it (not 18). The rating's
       amber is Manhwara's own.
       The kit keeps its own top: the count 18 muted, the tools 12 below the title, the rows 16
       below the tools.
    7. *The typed words marked:* `mark` in a row's title, accent, no ground, the weight kept; and
       a function in the kit splitting a title by the typed words, so no project writes its own
       (Novara and Prospera take `hk-search` at H2; whether they mark words, not checked).
    8. *Chips with a count:* no Manhwara screen has them now (the audit names no screen; likely
       the library's status filter, now pills with a count, batch (1), not checked): built as the pills' `.hk-count`, its room
       kept, nothing to measure; or left until a project wants them — the owner's choice: left.
    9. *A field over the facets* (the Creator filter): an option of the facet menu, for a set too
       long to list (234 names): `hk-search` at the menu's head, the menu's width fixed so it does
       not jump as names come and go; focused on opening, ↓ into the names (Manhwara needs a
       click: the kit's menus are worked from the keyboard); the picked ones first, ticked; at
       most a number of names the app gives (Manhwara 8), most series first, then a grey line
       for the rest; a grey line before enough is typed and when nothing is found (the app's
       words, `.hk-menu-head`'s look). Replaces point 2's *the creator field … Manhwara's own*.
  - **Then:** each option built, in the catalogue and the configurator, its figures held in
    `list-options` and `controls`, each check seen to fail (`faults.mjs`), the tools line read at
    1400 and 1100; the search screen rebuilt on `house-kit`; its review as Downloads'.
- **Batch (4), from the other projects:** a switch in a row, the row faint while off (S P),
  reorder by a handle or ↑ / ↓ (S P Vc), the pick menu on the head row's tick box (N). From the
  Downloads review (point 6): a row faint while its thing is unavailable (Manhwara's *No folder*:
  title, count and size at 45 %), with the row faint while off.
  **The concept (2026-11-09), proposed to the owner, nothing built.** Figures read from each
  project's source, none measured in a running app.
  - **What the projects have.** *Switch in a row:* P `SwitchListRow` (`Kit.kt`): the title and a
    trailing figure at `OFF_ALPHA` 0.5, the second line and the switch untouched, a tap on the row
    opens it, the switch apart; `enabled = false` when something else holds it off. S
    `TextRulesScreen` has the switch and no fading at all. *Unavailable:* Manhwara
    `.dl-rows.unavailable` (`kit.css:1253`) 0.45 on title, count and size, the cover not; Delete
    greyed with its reason. *Reorder:* P `ReorderableColumn`, ⋮⋮ in 32 at the row's start, the
    lifted row on a higher surface, the rest making way as it passes the middle of each, the order
    handed over once on release, cancel puts it back, within one group. S volumes the same by
    `DragDropState`; S rules ↑ ↓ icon buttons at the row's end, beside the switch. Vc profiles ↑ ↓
    icon buttons, greyed at the ends (`concept/app.js:624`; the order is the priority). M (not on
    the batch's list) `rowdrag.py`, 4 px before a press is a drag, the model changed once on
    release, the list scrolling itself within 20 of its edge, 5 a tick; the others do not. *Pick menu:* N has no menu: five buttons over the
    table (*All, None, Invert, New since last export, Not yet cached*) and a separate tick-all.
  - **A faint row's contrast, every theme and row ground** (the lowest of `--bg`, `--surface-low`,
    `--surface` and the accent's tint over each). Ink `--text` at 0.38 / 0.45 / 0.5 / 0.6: shipped
    themes at worst 2.98 / 3.57 / 4.04 / 5.09, a pale `#f4f4f4` 2.40 / 2.91 / 3.36 / 4.55. Muted
    words faded at any of them stay under the 3:1 floor (at worst 1.98 to 2.87; pale 1.67 to 2.36).
  - **Proposed.**
    **Revised after the owner's *is this how it is usually done* (2026-11-09); 1 and 2 changed.**
    1. *One faint row, for off and for unavailable:* words in full ink at 60 %, grey words left
       as they are; the picture, switch, handle and buttons untouched, hover as any row. WCAG
       1.4.3 excuses only what cannot be operated, and a row switched off still opens and switches
       back, so its words need 4.5:1: 60 % is the one tried that clears it everywhere (5.09 shipped,
       4.55 pale; 50 % is 4.04; Material's 38 % is for disabled controls, 2.98). `--text-faint`
       is 3.59 at worst, so the first idea of moving grey words to it would have lowered them;
       `--text-muted` stands at 5.21 untouched (P leaves its second line; GNOME's row fading a
       grey line went unreadable). The look alone must not carry the state (1.4.1): off has the
       switch's knob; an unavailable row must say so in words (Manhwara's *Unavailable until the
       folder is back*). Off follows the switch by itself (`:has(.hk-switch[aria-checked="false"])`,
       no app code); unavailable is `aria-disabled="true"` on the row, its greyed controls each
       with their reason. A switch held off by something else: `hk-switch` greyed with `data-tip`.
       No source found on fading a row with a switch; Apple's page would not load.
    2. *Reorder, a handle that drags and opens a menu:* WCAG 2.5.7 (AA) wants anything dragged
       doable by clicks with no drag, and keyboard support does not count; P's and S's volumes,
       drag only, fall short. A click on the handle opens an `hk-menu`: *Move up, Move down, Move
       to top, Move to bottom*, greyed with the reason at the ends (2.5.7's own examples are controls
       or a menu shown after a click; visible all the time is not required). The kit's row keeps
       its room, and no stray click moves a row (WordPress's ↑ ↓ did). GitHub's sortable list has
       the same three ways, its third a Move dialog with a position, for long lists: left until
       a list needs it. GitHub's screen-reader users found arrow keys taken by the reader; they
       needed `role=application`, which the menu spares us, the arrows staying a keyboard shortcut.
       `grip-vertical` in a room 24 at the row's start, after a tick
       box where there is one, seen at rest (faint ink, full under the pointer), the head row
       keeping its room. Dragged after 4 px: the row lifted on `--surface-high`, following the
       pointer up and down only, the others gliding out of the way at its middle (no glide with
       Animations off), the list scrolling within 20 of its edge (M's; S and P do not, and a list
       longer than the window needs it). Esc puts it back. `change` once on release, `detail.value` the keys in
       order, not if nothing moved. On the keyboard the handle takes ↑ ↓, one row each, focus
       staying on it; each move said aloud, *Moved between X and Y*, debounced 100 ms (GitHub's,
       tested with users: undebounced, the announcements lagged). Only within a group; in a list
       sorted by another order the handle is greyed saying why. S's and Vc's visible ↑ ↓ buttons
       go at their H2, into the menu; P's and S's volumes gain it.
       Weighed: ↑ ↓ buttons on every row: 64 wide, and stray clicks reorder.
    3. *The pick menu (the research confirms it: PatternFly's bulk selector is this, a tick box
       and a caret, its menu holding rules like *Running VMs*; *Invert* it does not have, N's, kept):*
       the tick box keeps its click (every row or none); a ⌄ (14 in a room 16,
       the head's 40 high) beside it opens an `hk-menu`: *All · None · Invert*, a line, the app's
       own rules, one greyed with its reason where it would pick nothing. The list's first column
       goes from 20 to 36, head and rows together, so names and titles stay on one line and nothing
       moves; only a list with this option pays its 16. Weighed: the ⌄ in the 12 between box and
       title (12 wide, too small to hit); right-click on the box alone (nothing shows it is there);
       the first name moved right in the head only (the head off the rows' line).
  - **Then, on the owner's go:** each built, in the catalogue and the configurator, its figures
    held in `list-options` and `controls`, each check seen to fail. No Manhwara screen uses
    reorder or the pick menu, so those have no rebuild; the faint row goes on Downloads.
- **Left of the configurator:** `checks/align.mjs` over `kit.html` itself in a suite (0 off by
  hand on #list, #pills, #place-picker); recipes for the other built parts; `list`'s *wheel: the
  owner's recorded turns, replayed* made steady (it failed now and then on timing, one rest at
  419 or 420).

**Rounds 4–9:**
4. **The smaller parts' options and the missing parts** (`INTERFACE.md`, *What each part may
   vary* and the list after it): the small button (the selection bar's buttons wait for it), the
   stacked setting row and with it the place picker (Manhwara's reader *Label position*,
   `PlacePicker` in its `kit/controls.tsx`), the answer lines, the selection bar's menu and
   field, the state line; the controls in a library row Manhwara still draws itself (the
   continue button with its bar, the status picker, the rating box: kept in both rebuilds, in
   no batch until 2026-11-07); the toast with Undo, the notice bar, the key editor, the theme picker;
   a dialog's width, from Manhwara's measured widths (440, the kit's default, and 560 for the
   keys); on `kit.html`, the number field stepped by keys alone, the slider's mark at its
   default, the pill-shaped search field's grey focus. The icon table's new meanings: Manhwara's
   (star, bookmark, book, play / pause, library, account, folder, keyboard, upload, pin, heart,
   flag, chat, sync — `.hk-bottom`, its sync mark on a cover, waits for it), microphone, mic off,
   volume, mute, mixer, push-to-talk (Vc), pause / resume / cancel a job, already on disk (N),
   map, journal, statistics, route, fog, tree, record / stop, centre on me, the activities,
   permissions (Vt), reports, accounts, bank, category, recurring, prices, backup / restore (P),
   animations (Vt P). Manhwara's Sync questions page tests the answer lines (with a picture: its
   grid of candidates), chips with pictures and the number field in a sentence; its strip of
   covers stays its own until a second project shows a queue of pictures. From the Downloads
   review (point 6, 2026-11-07): a warning badge (Manhwara's amber *Chapter 57 updated on the
   site*, 11 px; the kit has only the accent's); an icon at a grey line's size (the lock 15
   beside 13 px words, the kit's 20); an action in running text, with the state line (*Log in*
   as a quiet button makes its line 40 high, Manhwara's about 19). And, from point 5, a bar of
   fixed length with words after it, set left, once a second project wants it.
5. **The rail and navigation:** the narrow rail, Back / Forward and a reload keeping each place's
   scroll (Manhwara's `places.ts`), the global search, the bell. The bell's list (read from
   Manhwara's `web/src/kit/shell.tsx`, not measured) needs beyond today's kit: the bell with its
   count on the icon's corner, a panel's heading line with its count, a row whose end (the time
   over the badge) gives way under the pointer to a round *Mark read* button, rounded rows in a
   box, the foot's *See all*, its smaller type (13 px, 11 px time). Manhwara's *See all* goes
   somewhere, so it is no quiet button: at a home shelf's end (`.shelf-all`, muted with ›, 32
   high), in the site search's section line (`.search-section-action`, 12 px, 24 high), at the
   bell list's foot (`.notices-all`, full width, accent, 13 px 600, a hairline above).
6. **The screen patterns:** tabs, settings, a detail screen (Manhwara's large cover beside a
   question goes there), a page of steps, the editor, the page of figures (the tile, the ranked
   bar), the library and its views as the pattern the other lists follow.
7. **H2:** the house checks in `checks/` seen to fail in `tests/tooling.sh`; `INTERFACE.md`
   *Changes* H2; the tag, pushed; `check-shared.sh` compares a project's kit copy with the kit at
   its `H<n>` tag.
8. **Kit session 2 — the Android kit**, towards Manhwara's design, compared side by side on the
   emulator and `kit.html`, `kit/theme-table.json` matched. Candidates: the theme engine (S
   `domain/theme/AppTheme.kt`, P `paletteOf` / `ensureContrast`, Vt `AppPalette`), the slider (S
   and Vt `SettingSlider`), animations (S Vt `LocalAnimations`), the colour field and sheet (S P
   Vt), sheets (S `SheetScroll` for a sheet holding a scrolling list, P `SheetHost` given a
   stack), settings rows (S Vt P `SwitchRow`, `HubRow`), P `EditorScreen`,
   `ReorderableColumn`, `CalendarSheet`, `keepsSwipe`, S `ProgressBar` and `RankBar`, Vt and S
   `StatTile`, S `OnboardingOverlay`. To decide there: Android's way to pick every row, the
   slider's typed value in a dialog (S Vt) or in place, the add button (S P). Android Studio and
   its SDK are on the newer device, adb runs and an emulator image is there, not yet started.
9. **Every project rebuilt with H2** (`KIT.md` Step 5): Manhwara first (its `house-kit` branch),
   the other web projects, then Sonora, Prospera and Ventura after kit session 2 — each taking
   its entries of the list below as what moves. Later, when an app needs a screen reader: ARIA
   table roles for lists with columns (`hk-sort` carries `columnheader` and `aria-sort`).

**What each project moves at H2** (the round 1 audit, 2026-11-05: M Manhwara, N Novara, Vc
Vocara, S Sonora, P Prospera, Vt Ventura; what the house already covers):
- **The look:** Lucide for Material (Vc S P Vt) and hand-drawn icons (N); own palettes and radii
  (N's tinted base, Vc, P's surface steps, Vt 28 / 16); faults amber, red only for destroying (S
  P Vt; Vt's "not sure" in the accent); English number form whatever the phone's language (S P
  Vt; N lacks the thousands comma); figures of one width (Vt's clock, P); the accent only to act
  on (N's headings); the themes and Animations in every app (N Vc Vt have none; Vt's Slow ×1.75,
  the kit's ×1.6); the eight presets kept, OLED Black and the Custom slot gone (M S P; Vt's and
  Vc's "nine shipped" is stale); icon clashes — bell for system sounds (Vc), `Refresh` for reset
  (Vt P), × to cancel a job (N); Vt's word *Look* for the map's look; Vc's engine-drawn overlays
  read `kit/theme-table.json`. A chart palette waits for a second app that charts (P's own, four
  hues held to 4.5:1, and its green for money, until then).
- **The controls:** a switch in a setting row, not tick boxes (N); menus, not native selects
  (N); segmented for two to four, a menu from five, not chips (Vc S P Vt; P's own rule yields);
  the reset arrow on every setting (S Vt N; N's *Reset to the default* always shown); one filled
  button per screen (N three, Vt one per Permissions row); greyed with a reason, never hidden or
  a toast (N, S's master switch hiding, Vt's Fog and Trees); a field's error on its own line, its
  button greyed till right (N, S on Save, Vt's hex line); `tooltip.js` (N's `title`); answer
  lines (S's radio buttons, Vc's ✓ rows); a cycle button (Vt's ScopePill); the Android slider by
  distance (S's page scrubber); `hk-search` (N P). S's whole-screen *Reset to defaults* goes.
- **The layers:** Undo, asking only where Undo cannot reach, the button naming it (N deletes from
  disk unasked; Vt P S ask for one; Vc's *Forget all*); one stack (Vt's own Back handlers, P's
  sheet replacing a sheet); a bottom sheet on Android (Vt's dialogs, S's dropdowns); the main
  action last (P); a picker is the list (Vc's bare menu of programs, P's picker screen);
  `hk-scrollbar` (N, Vc's webkit rules).
- **The list:** its top where the list has use for it (Vt's backlog wants search later);
  `hk-picks` (N: no Shift, drag or Ctrl+A, its pick-all takes hidden rows); the selection bar
  at the foot (S at the top); the head row (N, Vc's sentence case); a status icon, not a footnote
  (N); no tick box for a row's own state (S's volumes); rows of one height (Vt P); the heading
  with count (Vc's section label). Manhwara: the pick-all greyed with a reason, not hidden; the
  empty page's paragraph and Previous / Next greyed with no reason (Sync questions) go.
- **Navigation and screens:** the narrow rail (N's top tabs, M's top bar); Back, Forward and a
  reload keep tab and scroll (N loses the novel on reload, Vt its Journal's scroll); no help
  paragraphs or footnotes (N Vc Vt); every setting in Settings, no Save (N's build form behind a
  profile's Save); tabs or segmented, not chips, for a screen's sections (S's Stats and reader
  sheets, Vt's Journal).
- **Open, Prospera:** its `STATUS.md` says the owner tried its prototype on the phone "from the
  published page"; the owner used no artifact — Prospera's next session checks that line.

**Named checks the closed round left, each waiting for its first real use:**
- Rule 15 in use: a project session writing a `**For the house rules:**` entry.
- The start-of-session check in the four carried projects: each asks once to trust its hook at
  its first session there.

**Left by the closed round:**
- **Found by the trims, for each project's own next session**:
  Manhwara's *Non-goals* still list comments, which its reader decision now has; Sonora's
  STATUS preamble says § Done is one line each; Prospera's check 6 (a savings plan booking
  itself on 2 November) is past its date; Ventura's piece length (25 m or 10 m) undecided
  since Round 6; Vocara's `DEVELOPMENT.md` names Rust 1.99.1, but no `rust-toolchain.toml`
  pins it, so another device builds with whatever stable rustup installs (`target/`, 9.6 GB
  here, is rebuilt there by Cargo; `cargo clean` frees it at no cost but a rebuild). From the
  manifests' read: Novara's `core/jobs.py` docstrings (:233, :259) give other waits than its
  `_HOLD_WAITS` (60, 180, 300 s), which the manifest states; skyblocktorei's
  `ItemStackBuilder.java:185` comment still compares with 1.21.11; justmymodig's manifest keeps
  a few 1.21 names (row 3's `InputUtil`/`Mouse`,
  `getOrCreateCategory(Text)`, `Mouse.releaseMouse`); Manhwara's *Non-goals* "Comments" waits
  for their build, as its STATUS says.
- **The pre-commit hook is slow under Git Bash** (the owner asked why the checks take so long,
  2026-11-06; measured): a process starts in about
  68 ms under Git Bash here, and the pre-commit hook starts about 30, so a commit through the
  hooks takes 2.4 s against 0.2 s, and `tests/tooling.sh` about 4½ minutes. Fewer processes in
  the hook (one `awk` for what `sed`, `tr` and `grep` do now) would cut both — measured first.
- **Separately, later: spending context with care** — measured on how sessions in the projects
   spend it, each habit's cost weighed (a part of a file read can miss what explains the code,
   rule 2; trimmed output hides what was not asked; a subagent's summary loses detail) before
   any rule is proposed.

---

## Done

- **2026-11-06 — Private repositories, trimmed documents, where knowledge lives:** rule 4 and
  the pre-commit hook on private repositories, STATUS to a budget, auto memory off, rule 15 and
  the start-of-session check, all carried into all nine, with the debug key.
- **2026-11-05 — The fifth collection:** the house interface (H1), rule 14, `KIT.md`, rules 4,
  9, 10, 11 and the handover at about 200k, carried into all nine projects.
