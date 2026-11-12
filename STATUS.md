# house-style — Status

## Now

**Round:** the kit, on any device; the round before it (private repositories, trimmed documents,
where knowledge lives) is closed (§ Done). Two devices: the **older** (the one with
`C:\Coding\Specs`) and the **newer** (first used 2026-11-06).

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
fail; batch (4), from the other projects, done (§ Done). **Build** (newer device, 2026-11-10,
at 4ed8c6b): all 304 faults caught, every suite clean (`faults.mjs`, 5934 s at 4 at once);
`tests/tooling.sh` 141 ok (3 min).

**Left on disk** (newer device): `../Manhwara-house-kit`, Manhwara's `main` `web/dist`; an older
`claude.exe` (2.1.303) behind WinGet's; `serve.mjs` on 5391 and 5393 (11-06), the owner's to close;
ten `house-faults-*` scratch folders of runs from 11-08 to 11-12 in the system's temporary folder.

**Search, second pass and the wheel: done and seen. Proposed, for the owner:** the filters joining,
the credits' column and the links in ink stay Manhwara's until a second project wants them (as with
the bar of fixed length); the kit's rule *a link is always the accent* then holds everywhere but there.

**Light themes are closed for now, on the owner's word** (2026-11-09, *"just judge it yourself
until it's alright enough and then continue"*): no more time unless a light theme ships.

**The Options plan: built** (8b0bd41, what was judged on the way in its message). The
configurator's *Turned off* line, two lines of words, is beyond `checks/align.mjs` (it judges
one-line things): not audited.

**The speed plan: stopped, on the owner's word (2026-11-12, *"go with that"*)**, after a day
and a half with no kit work (`LESSONS.md`). Its gain: every fault 5934 → 2646 s (316 of 317
caught at 4 at once, the 317th caught alone in 13 s: unsteady under load), every suite 83 s
(`all.mjs`), a change's faults by `--changed`. `faults-detached.mjs`'s run outlived `/clear`
(not shown: Claude Code closing). `tests/context-faults.sh` runs `tests/context.sh` alone, 4
minutes against 30. Dropped, not owed: the rest of step 4, 91c7c50's 7 faults.
**Kit work from here:** a change runs its own suite and, before its commit, `faults.mjs
--changed`; a whole fault run only at an `H<n>` tag, detached, waited on by no one.
**The kit's way changed (2026-11-12, the owner's word, *"you can go with it"*):** H2 now, on the
web kit as built; Manhwara merged onto it and back at its own Round 2; from then on a part is
built when a project's screen needs it, designed for every project, and asked for by the request
rule. Rounds 4–9 in § Next are superseded (why: `LESSONS.md`, 2026-11-12); round 4's `waiting()`
marks stay. The plan, its steps and the rule's draft: § Next, *Built when a project needs it*.
**Exact next step:** step 1(a) there — the request rule into `INTERFACE.md` and KIT.md step 3,
in one commit.

**The faint row stays at 60 %, on the owner's word** (2026-11-09, *"keep it at 60"*), knowing an
owner's own mid-tone background reads 3.68 (`node kit/measure/faint-row-contrast.mjs`).

**Waiting on the owner:** whether to make a Context7 account, the older
device's figures to help;
until then the newer device stays signed out, and its one message at a start is harmless.
Whether the pre-commit hook runs `faults.mjs --planted` when a commit touches `kit/`
(recommended, dd01256: under a second; it is house-style's hook, so the owner's call).

---

## Next

**Built when a project needs it — the plan (agreed 2026-11-12).** It replaces *The kit session —
the plan to H2* and *Rounds 4–9* below, which step 1(d) shortens. Why: `LESSONS.md`, 2026-11-12.
1. **In house-style:**
   a. *The request rule* (draft below) into `INTERFACE.md` (*How it changes*, *What each part may
      vary*), KIT.md step 3 pointing at it. Every project reads it through rule 14: no carry.
   b. `check-shared.sh` compares each project's kit copy with the kit at its tag (today it reads
      only the manifest line; no `H<n>` tag exists yet), its check seen to fail in
      `tests/tooling.sh`.
   c. `INTERFACE.md`: *The kits are still to be built … until then this file is the house
      interface* goes; H2 is the web kit alone, the reason said (no Android project in work;
      `kit/android/` starts with the first Android screen a project needs, likely Manhwara's
      Android reader in its Round 2); *Agreed for H2* becomes *agreed, built when a project
      needs it*; *Changes* gains H2.
   d. KIT.md step 5 and `INTERFACE.md` *How it changes* 3: a new `H<n>` is carried only into the
      project whose request it answers; every other takes the latest at its next interface
      Round. § Next shortened: each batch's concept into `reviews/<batch>/concept.md`, rounds
      4–9 into one list of what waits for a project; *What each project moves at H2* kept (each
      kit session designs for every project from it).
   e. Tag H2, push it with the tag; the whole fault run detached (`tools/faults-detached.mjs`).
2. **In Manhwara, its own session:** the kit at H2 copied into `house-kit` (`kit/copy-kit.sh`),
   its build and checks run, the branch merged into `main` (it merged clean on 2026-11-12: 32
   commits, `main` 7 ahead with house-rule carries only), the manifest line at H2. Its Round 2
   goes on from its own § Now, whose rules step now meets most of them in `INTERFACE.md`.
3. **From then on:** each Manhwara screen moves onto the kit when its session works on it, shown
   to the owner with before-and-after pictures at 1400 and 1100 (`kit/measure/`); a missing part
   is asked for by the rule, the screen using the closest kit part meanwhile (rule 14) and agreed
   once the part is in; a KIT.md session builds the requested parts for every project. First:
   round 4's batch (1), the controls Manhwara still draws on its three rebuilt screens. The
   rebuild on a side branch, its agent and its overlay page go.
   Known risks: the first Android screen starts `kit/android/` from nothing; the other projects'
   needs are read from the audit and their code, not seen running; a Manhwara screen may show a
   stand-in part between kit sessions.

*The request rule — draft, agreed in substance (2026-11-12):*
- **In a project, for each thing a screen shows:** (1) find the part — the catalogue
  (`kit.html`), then the screens showing the same kind of thing; (2) use it as it is, with its
  options, whenever it does the job: looking unlike the project's old screen is no reason to
  ask, the kit's look leads; (3) ask only for a gain named on that screen — with the closest part
  a frequent task takes a step more, something the owner needs to read or find cannot be shown,
  it invites a mistake, it breaks a rule of `INTERFACE.md`, or it does not fit the room — the
  request saying which, the screen, and the closest part used meanwhile; (4) a kind of thing no
  other app would show is the project's own part, from the kit's look and smaller parts, named
  in its manifest, with no request.
- **In a kit session, for each request, the first that holds:** (1) the kit does it already —
  point to it, *Declined* with that reason; (2) no gain named (taste, the old look) — declined;
  (3) the part as it is serves every app worse — the part changes for all, no option; (4) some
  apps need it and others not — an option, the defaults kept, said in one line without naming
  the project; (5) a kind of thing other apps have too (the audit, their code) — a new part
  designed for all of them; (6) only this app has it — back to the project as its own part.
  Throughout, a better default beats an option: each option is built, catalogued, in the
  configurator and checked, and every project picks it or not.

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
under two minutes a suite. Every suite in one command: `node kit/web/test/all.mjs` (`<suite> …`
for those; `--times <n>`, each n times; `--at-once <n>`), each run from a scratch copy as a
fault's is (`runs.mjs`), a run that passed kept as that suite's clean pass for `faults.mjs`.
`node kit/web/test/faults.mjs` plants every fault, half the logical cores
at once by default, 4 on the newer device (`--at-once <n>`; 1 for one at a time), each in its own scratch copy: the 38 in 461 s (the 29 in 288 s; 6 at once 323 s, 8 at once 348 s, each with one suite thrown); the 51 in 1519 s at 2 at once, for the system's memory with the kit servers up; 99 now, so a whole run
goes in the background (107 since the configurator; the 289 in 4676 s at 4 at once), and a change reruns only the faults it bears on: before its commit `faults.mjs --changed` (those planted in a file that differs from the last commit, and every fault of a suite such a file is part of, as a change to how a suite waits or reads), or by name (`faults.mjs <name> …`; the method in `LESSONS.md`; a suite's, `bash tools/suite-faults.sh <suite>`). A clean pass that passed is kept by the content of `kit/` and `checks/` and not run again (`--fresh` runs it). After a change to `faults.mjs`, `runs.mjs` or `all.mjs`: `faults.mjs --proof`, then `bash tests/faults-tool-faults.sh` and `bash tests/all-suites-faults.sh`, which plant faults in the tools for their proofs to find. Each suite takes a free port for its server and its Chrome. `bash tests/tooling.sh`; `node checks/align.mjs <url>`; `node
checks/tokens.mjs <url> [<kit.css>]`. `kit.html` for the owner: `node kit/web/tools/serve.mjs` →
http://localhost:5178/kit.html. Node 22 or later and Chrome (`CHROME` where it is not in its
Windows place); no `npm install`.

**The configurator for its one user: built (2026-11-07),** the four steps in their commit.
Left out, as weighed: a start page, a filter over the links, unbuilt parts hidden, plainer notes,
narrow windows. `checks/align.mjs`'s 63 off on `kit.html#scrollbar`, all in the markup's
`<pre>`, were the check's false reading, fixed in it (4ed8c6b).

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
- **Left of the configurator: done.** `checks/align.mjs` over every page of `kit.html` in
  `configurator` (4ed8c6b); the other built parts' recipes go with their options in round 4 (the
  owner's word, 2026-11-10), the parts without options keeping their checks' page section; `list`'s *wheel: the
  owner's recorded turns, replayed* made steady (steady since b574f60: 80 of 80 on 2026-11-10,
  alone and under load; *groups: a group's pick-all* and *faint: hover as any row*, which failed
  on timing instead, now wait for what they read, § Now); the Options on the right made clearer, on the owner's word (2026-11-10: *"the
  organization in general, sometimes the name of a option doesn't properly describe what it
  does, the compatibility of options in a element isn't shown well and things like that"*):
  gone through on the list's page (28 options; the side 4811 high, Options 2798 of it, the
  markup notes 432); **built** (see the commit), **the plan, the owner's to trust (2026-11-10, *"I'll trust you about it"*):**
  1. *Names* say what changes on the stage, in everyday words, each value naming the result
     (*Its kind* → *Layout*: Rows on the page · Rows in a scrolling box · Cards · Cover grid; *The
     picture and title open the thing* → *Title opens the item*; *The typed words marked* →
     *Highlight search matches*; *Columns apart* → *Space between columns*: 12 px · 24 px). The
     ids, the address's keys, stay: links kept. No check reads an option's name.
  2. *A sentence each:* a new field `says` on every option in `options.js`, one plain line of
     what it does, shown under the control where the `how` is now; the `how` goes into a tooltip
     on that line (the Markup section shows the code itself). A catalogue check: every option has
     one. The side's length stays about the same (the notes are 432 of 2798): clarity, not length.
  3. *What goes together, both ways:* a greyed option says what it needs, every unmet condition
     (`whyNot` gives only the first today; a `needsOf` listing all), e.g. *Needs: Tick boxes off*,
     with a quiet button setting it, focus then on that control; the house's reason (`why`) in its
     tooltip. A greyed value in a menu says the same in its tooltip (a menu item holds no button).
     A pick that puts other options back to their default (`pickedOf` does it silently now, e.g.
     Tick boxes on resets Sub-rows) says so on a line over the options, *Turned off: Sub-rows
     (needs Tick boxes off)*, with Undo restoring the whole state before it.
  4. *Grouped as the list reads, top to bottom:* Layout (kind, views); Above the list (count,
     state line, one line, search, filters, More, sort, sort outlined); Header row (head, sticking);
     Selecting rows (picks, pick menu, bar menu); Rows (picture,
     grey line, opens, bar, switch, unavailable, sub-rows, highlight, handle); Columns (gap, hide);
     Groups and loading. The options not built yet last, under one heading, still greyed with
     their round. Only `group` in `options.js` changes (nothing else reads it) and its comment;
     `INTERFACE.md`'s prose stays as it is.
  The same on every part's page (pills, menu, the read-only ones). Each new check seen to fail
  (`faults.mjs`). Weighed and left: renaming alone (the owner's second complaint stays); a table
  of what goes together (one more place, no help at the click); hiding what does not apply (moves
  the panel under the pointer, and the kit greys, never hides).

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
   fixed length with words after it, set left, once a second project wants it. Each part given
   options here gets its recipe then (place picker, chips, field, slider, answer lines, button,
   icon button, setting row, menu, dialog), written once.
   **The plan, agreed (2026-11-10, the owner trusting it; read from Manhwara's source and the
   other projects').** Each batch as round 3's: concept measured in the running app and shown,
   built, each fault seen caught, the screen rebuilt on `house-kit`, a review in `reviews/`; a
   part's recipe in the batch that first gives it options.
   - **(0) Icons:** every meaning above, each a Lucide name, at the kit's Lucide version.
   - **(1) The rebuilt screens finished — library, search, Downloads:** the small button; the
     selection bar's action opening a menu upward or turning into a field (`Library.tsx` *Set
     status*, the rating); the number field (`kit/score.tsx`'s box: ↑ ↓ by ½, 1–10; `kit.html`'s
     *stepped by keys alone*); the status picker (`kit/status.tsx`: a coloured pill opening the
     statuses, *Remove from library* under them; rows, cards, search results), the continue
     button with its bar (`.continue` in `kit.css`), the rating box — each sorted at the concept
     into a kit part as it is, a new option, or Manhwara's own; the message with Undo
     (`App.tsx`'s toast); the sync mark on a cover; Downloads' state line beside its heading,
     the warning badge, the icon at a grey line's size, *Log in* in running text (`.dl-foot`);
     the pill search field's grey focus. Recipes: button, icon button, menu, field.
   - **(2) Sync questions** (`sync/answers.tsx`, `SyncPage.tsx`, `proto/SyncSwitcher.tsx` for its
     states): answer lines' detail, danger, own answer typed, grid of pictures; chips with a
     picture and a tick; the number field in a sentence; the notice bar. Recipes: answer lines,
     chips, notice bar.
   - **(3) The reader and its panel** (`reader/SettingsPanel.tsx`, `KeyEditor.tsx`): the stacked
     setting row (Manhwara's `Setting`) and the place picker; the slider's value as a word
     (*The end*, the cache's sizes in Settings) and its mark at the default; the stepper (the
     chapter switcher ‹ *Chapter 12* ⌄ ›, its middle opening a list with a search); the key
     editor in a dialog with a title and ×, 560. Recipes: setting row, place picker, slider,
     stepper, dialog.
   - **(4) From the other projects,** measured where they run, no rebuild: the several-lines and
     code fields (Novara, `novara/web`), the slider's words at its ends and presets (Vocara,
     `concept/looks.html`, `app.js`), the theme picker (Manhwara's Settings `ThemeCard`; its
     screen in round 6).
   - **Left until a project wants them (the owner's word, 2026-11-10, as the chips' count in
     round 3):** no web project shows them, so nothing to measure — chips with a count, chips
     with a swatch, the reset for a group, the busy icon button, the tile (Sonora, Ventura: round
     8), the head row's toolbar (once marked round 3, never built). They stay greyed in the
     catalogue, marked *waiting* there (2026-11-12), the tile naming its projects.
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
  From batch (4): a row faint while off, its words at 60 % and its grey line untouched (P's
  `OFF_ALPHA` 0.5, S's text rules unfaded); rows moved by the handle, dragged, by keys or from
  its menu (S's and Vc's ↑ ↓ buttons go into it; P's and S's volumes, drag only, gain it); the
  pick menu on the head row's box (N's five buttons over the table).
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

- **2026-11-10 — Batch (4), from the other projects:** the faint row (13ade70, Manhwara
  5a4eaf0), rows moved by a handle (1c0e516), the pick menu (98e8909); decided in
  `INTERFACE.md`, reasoned in the commits, each project's share under *What … moves at H2*.
- **2026-11-06 — Private repositories, trimmed documents, where knowledge lives:** rule 4 and
  the pre-commit hook on private repositories, STATUS to a budget, auto memory off, rule 15 and
  the start-of-session check, all carried into all nine, with the debug key.
- **2026-11-05 — The fifth collection:** the house interface (H1), rule 14, `KIT.md`, rules 4,
  9, 10, 11 and the handover at about 200k, carried into all nine projects.
