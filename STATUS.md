# house-style — Status

## Now

**Round:** the kit, on any device; the round before it (private repositories, trimmed documents,
where knowledge lives) is closed (§ Done). Two devices: the **older** (the one with
`C:\Coding\Specs`) and the **newer** (first used 2026-11-06).

**The handover by relevance, built in house-style (fifth session, 2026-11-07), carried into all
nine projects (sixth, one commit each, pushed, `check-shared.sh` all in sync):** shared rule 10 (one recommended plan; the better way unasked) and rule 11 (hand over
at a point where the session returns to the owner, grown ~50k and a new subject, or from ~150k;
`/compact` not used), `templates/claude/hooks/context.mjs` on `UserPromptSubmit`,
`check-shared.sh` comparing it, `tools/statusline.js` yellow and red (copied to `~/.claude/` on
the newer device), `COLLECT.md` step 4, `tools/sessions.mjs`; why in `LESSONS.md`, checks in
8ba4b0d. `context-faults.sh` takes 30 minutes, each fault rerunning all of `tooling.sh`: let it
run the context section alone.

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

**The kit, where it stands:** parts (1)–(4) built in `kit/web/`; `kit/kit.html` is the
configurator over the catalogue `kit/web/options.js`; round 3 in flight — batch (1), Manhwara's
library, built, the library rebuilt from it on Manhwara's `house-kit` branch, the owner's
answers to its review built (1d789c5 and the branch). Batch (2), Downloads, is built, its faults
fixed and every check seen to fail, but **not committed**: follow *Batch (2) — the plan to finish
it* in § Next, steps 1–4b done and step 5's two answers built (5a).

**Build:** on the newer device, 2026-11-07 (seventh session), with batch (2) in the working tree:
every kit suite one at a time all pass (`theme`, `catalogue`, `controls` 10 s, `layers` 20 s,
`list` 61 s, `configurator` 72 s, `list-options` 53 s); `checks/align.mjs` on `kit.html` 32 pairs
0 off, `checks/tokens.mjs` 52 tokens 0 again; the faults as 5a says. `bash tests/tooling.sh`
last at 4b (`checks/` and the hooks unchanged since). `node tools/check-device.mjs` passes there.
No project's own build run on this device, and no project's own dependencies set up beyond
MacroManager's.

**In flight (newer device, uncommitted, this device only):** batch (2) and the fault work, every
file `git status` shows (`columns.js`, `pictures.mjs`, `narrowing.mjs`, `list-options.test.mjs`,
`suite.mjs`, `server.mjs`, `order.mjs` new); since 4b the markup's empty line gone, hyphenated
code kept whole (`codeHtml`, `.kc-whole`), and 5a. All nine projects pushed.

**Left on disk:** on the older device, nothing of Manhwara's `local/` (the owner deleted it,
2026-11-06; the token is in the password manager). Every house memory folder there is empty,
only the two outside the house left alone. On the newer device the worktree
`../Manhwara-house-kit` and Manhwara's `main` `web/dist`, built as the old picture
(git-ignored; `npm run build` in its `web/`); an older `claude.exe` (2.1.303) in `~/.local/bin`,
behind the WinGet one on `PATH`; two `serve.mjs` from 2026-11-06 on ports 5391 and 5393, not
started by the 2026-11-07 session, harmless, left for the owner to close.

**Exact next step:** the 51 faults all caught (eighth session); the cover moving left, found by
the owner, fixed (5b in § Next). The owner looks again at the queue in `kit.html` (`node
kit/web/tools/serve.mjs 0`, then `#list?sub-rows=on&picks=off&picture=cover&head=none&search=none&sort=none&bar=progress&gap=24`,
narrowing the window or the stage's handle), told 5a's finding (the same columns hide at 1300,
1200 and 1100 as before, the gain at 1000 and 900). On the owner's word, step 6 (commit and
push, the kit in one commit with `INTERFACE.md`).

**Waiting on the owner:** whether to make a Context7 account, the older device's figures to help;
until then the newer device stays signed out, and its one message at a start is harmless.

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
at once by default, 4 on the newer device (`--at-once <n>`; 1 for one at a time), each in its own scratch copy: the 38 in 461 s (the 29 in 288 s; 6 at once 323 s, 8 at once 348 s, each with one suite thrown), so it
goes in the background. Each suite takes a free port for its server and its Chrome. `bash tests/tooling.sh`; `node checks/align.mjs <url>`; `node
checks/tokens.mjs <url> [<kit.css>]`. `kit.html` for the owner: `node kit/web/tools/serve.mjs` →
http://localhost:5178/kit.html. Node 22 or later and Chrome (`CHROME` where it is not in its
Windows place); no `npm install`.

**Round 3 — the list's options, by Manhwara screen** (a batch shown as one screen judged
against the real one). Batch (1), the library, built.
- **Batch (2) — the plan to finish it (2026-11-07).** Built in the working tree from the concept
  below. A run of 14 planted faults against the whole `configurator` suite: 12 caught, about 90 s
  each, 21 minutes with the kit's files unusable meanwhile. Each step ends in something proved.
  **Where it stands (2026-11-07, second session):** steps 1–4 done (what follows each step says
  how). `configurator` timed by section: the sweep 35.6 s, section 5 13.3 s, 10 and 11 together
  17.5 s, the whole 89 s. Sections 10 and 11 are now `list-options.test.mjs` (28 s with the new
  checks); `configurator` 71 s. The faults: 29, all caught, 28 s each, about 14 minutes in all,
  the working files usable meanwhile; one fault rerun about a minute with its clean pass. The
  owner asked why a whole run still takes so long: each fault reruns its whole suite, one at a
  time, and the list doubled. Done in step 4: the toggle listens in the capture phase (the
  double flip proven by a real click first); the row-top correction removed (five cases measured
  with and without it, all alike: a row closed at the page's very end moves down by what the
  page loses, and nothing can help, for the owner when shown); the group heading without picking
  has its room (its note was 0 wide); the opened-ground check parks the pointer first (an opened
  row and a hovered one look alike, for the owner when shown); checks for the real queue's shape,
  the rows' columns (`alignAudit` reads middles, never columns), the keys, the box's scrollbar
  and wheel, the outer list's values stopping at the box, the box fading while loading.
  - **4a. Done (third session): faults at once, measured.** `faults.mjs --at-once <n>`, each run
    in its own scratch copy. Headless Chrome's debugging port was drawn at random, so runs at
    once could drive another's browser: `checks/browser.mjs` now takes port 0 and reads it back
    (`LESSONS.md`). Four at once: `--proof` all as they should be (45 s); the 29 all caught, as
    one at a time, each 29–36 s, 288 s in all against about 14 minutes; the default is now half
    the logical cores (the owner's word), 4 here.
    Passing runs at once sometimes leave processes (1–15) that the tool ends: Chrome's children
    still closing, likely, not looked into. Then every suite one at a time, all passed: `theme`,
    `catalogue`, `controls` 10 s, `layers` 19 s, `list` 61 s, `configurator` 72 s, `list-options`
    28 s; `checks/align.mjs` on `kit.html` 32 pairs 0 off, `checks/tokens.mjs` 52 tokens 0 again.
    The scratch script for step 5's pictures, written in the second session, is gone: write it
    again from step 5.
  - **4b. Done (third and fourth sessions): the list narrower than its floors.** Step 5's first
    pictures (`kit.html#list`, the queue's shape and bar with sub-rows, picks off, closed and
    opened, 1400 and 1100, Midnight Blue and Amber, beside Manhwara at 1400): at 1400 both read
    as Manhwara's queue; at 1100 (the stage 450 wide) the title column was 0 (`minmax(0, 1fr)`,
    the only column with no floor; measured `32 0 140 100 84`), the bar over the cover and the
    time cut. The owner's answers, both to the recommendation: the title's floor measured on
    Manhwara's real titles, not guessed; and a project gives its columns an order of importance,
    the kit hiding the least important while the floors do not fit, the title never hiding and
    alone going below its floor (not a project's choice), in place of `drop`. The title's floor,
    measured: **200 px**, the pick (twelve of Manhwara's titles from `web/src/proto/library.ts`
    and `data.ts`; cover and gap take 50: at 120, 7–10 characters; at 160, 14–15, the generated
    titles cut where they differ; at 200, 18–21, every title told apart). Built in the working
    tree: `INTERFACE.md` first (floor 200; *Columns:* the order of importance), then
    `kit/web/columns.js` (imported by `picks.js`) watching each list's width and rows; an app
    marks a column that may hide `data-hk-hide="1"`, `"2"`, … and writes the title's track
    `var(--hk-title)` in `--hk-columns` on the list; while the floors overflow, the next rank
    hides (`data-hk-hiding`, `--hk-columns-shown`), and only with all hidden does
    `data-hk-squeezed` let the title below 200. `drop`, `drop-at`, `.hk-drop*`,
    `--hk-columns-narrow` gone; the catalogue's `hide` is the order. Manhwara's `house-kit` branch
    still uses `hk-drop-1100`: it moves over when that branch is next worked on. Checks:
    `list-options` (what hides at seven widths for each order, from the floors alone; rows after
    the measure), `list` (Updated standing at 652, hiding at 532, the title below its floor at
    392 only), `configurator` (`w=500`); ten new faults, each caught (*rows written unseen* first
    missed, then caught with a list of set height). Every suite one at a time passed (`theme`,
    `catalogue`, `controls` 10 s, `layers` 20 s, `list` 62 s, `configurator` 69 s,
    `list-options` 31 s); the 38 faults all caught, 461 s at 4 at once; `--proof` as it should
    be (49 s); `bash tests/tooling.sh` all pass. Faults beyond 4 at once: 6 at once 323 s, 8 at
    once 348 s against 4's 288 s, each losing one fault to a suite thrown under the load: half
    the logical cores stays the default. The pictures to show the owner with the 200 are taken
    by setting the stage's `--hk-columns` title to the width.
  1. **Look first.** `git status` as *In flight* says; `node kit/web/test/configurator.test.mjs`
     on the clean tree. Time each section (`console.time` in a scratch copy, the file untouched),
     and the sweep apart, so the tool's gain below is a measured figure.
  2. **The fault tool, its own commit, before anything rests on it:** `kit/web/test/faults.mjs`
     (`copy-kit.sh` leaves `test/` out, so no project takes it). It copies `kit/` and `checks/` to
     a scratch folder (the suites run from a copy unchanged) and plants there, never in the
     working files. A clean pass first, which must find nothing. Each fault names its file, a
     one-line text found exactly once (CRLF: never across lines), the suite, and the check that
     must fail: another check failing is not *caught*. A run with no closing summary line is
     *did not run*, never caught or missed. On a timeout it kills the process tree (`taskkill
     /T /F`), since a suite that throws leaves its server and Chrome running (no suite has a
     `finally`). One at a time: suites at once time out, and a false failure must not read as
     caught. Arguments rerun one fault or the faults of one check, so a fixed check does not
     rerun the list. Proved on: a fault that breaks nothing (missed), one tripping only another
     check (not caught), a suite that throws (did not run).
  3. **Shorter runs, by the step 1 figures.** No filter inside the suites: `list`, `layers` and
     `controls` run on one page whose state carries from section to section, so a section alone
     does not hold there. Instead split what is costly and independent: `configurator`'s sections
     10 and 11 into a suite of their own (`list-options.test.mjs`) with `onStage` in a shared
     helper, the sweep staying where it is. Done only if the figures show a real gain. Fixed
     waits are left: a separate job, weighed against flakiness.
  4. **The kit's faults, each check seen to fail first:**
     - **The toggle may flip twice in Manhwara (expected from its code, not yet seen).** Preact
       renders in a microtask, which runs between listeners on a real click: an app's `onClick`
       sets `aria-expanded` to true before the kit's listener on `document` reads it, and the kit
       turns it back. Prove it with a real click (`p.click`) on a toggle whose own listener sets
       the attribute in a microtask. The likely fix: the kit's listener in the capture phase.
       `use` then tells apps to answer `change`, and `kit.html` shows it.
     - **The row-top correction in `picks.js` was never shown to do anything** (*top not kept*
       missed: a row 20 off the top held anyway; Chrome anchors on it). Look for a case it fixes:
       sub-rows drawn after `change` (the correction runs before that render, so it may need a
       frame later), closing at the page's end (the scroll is clamped, so perhaps nothing can
       help). A case found gets a check; none found, the code goes, and the owner is told a row
       closed at the page's very end moves down.
     - **The check for the opened ground proved nothing** (*opened ground* missed): the pointer
       still on the row, and hover is the same `--surface-low`. Park the pointer first. Say to
       the owner that an opened row and a hovered one look alike.
     - **The real queue's shape is unchecked:** Manhwara's queue has no head row and no search,
       sort or picking, and shares its grid with *Finished* and *On this PC*, whose rows keep an
       empty first cell. Check `head=none&picks=off&search=none&sort=none` with both options, and
       the search field in the head row with sub-rows; `checks/align.mjs` 0 off on each.
     - **A group's heading without picking** looks squeezed: `.hk-group-head`'s first column is
       20 px and holds the title when there is no tick box (read in the CSS, not yet seen). See
       `groups=on&picks=off`; if so, fix and check.
     - **Unchecked behaviour:** after opening, `hk-scrollbar` shows with a handle (the box started
       hidden); the wheel moves by rows inside the box and goes on to the page at its end; Enter
       and Space on the toggle, focus staying on it; the margins 4 and 8 alone; `--hk-head-top`
       and `--hk-columns-narrow` reset on the box (`drop=on&head-top=on`); `aria-busy` fading a
       `.hk-row-group`.
     - **The fault list** in the tool: the 14 already run (bar gap, count room, share length, sign
       not turned, opened ground, box always shown, box height, box start, line over first, first
       cell weight, labels not swapped, change not said, change says the old, top not kept), one
       for each check above, and all caught.
  5. **By eye, before the commit:** `kit.html#list` with both options, closed, opened and at a
     narrow width, in two themes, beside `node kit/measure/manhwara-downloads.mjs <Manhwara
     folder> 1400 <picture>`. The side's new controls and the printed markup looked at too.
     - **5a. Done (seventh session): the owner's two answers built.** `INTERFACE.md` first (*A
       list of things*: what gives way, in order; *Columns:* the gap narrowing, the rows' end).
       (a) A list whose rows open ends its rows and head row 24 in (`kit.css`, `:has(.hk-row-toggle)`):
       the rows' last column ends on the sub-rows' at every width. (b) `columns.js` measures the
       longest title (text ranges, every row: a cut title's whole words count) when rows are
       written and fonts load, and writes on the list `--hk-gap-shown` (the gap in use, which the
       tick box's, picture's and sub-rows' margins follow through `--hk-gap`) and
       `--hk-columns-shown`: the title `minmax(its longest, 1fr)` beside the columns as written
       (`minmax(floor, width)`, `cqi` and the list's `container` gone, `contain: inline-size`
       kept so a list is never as wide as its floors); else the gap between 12 and the list's
       own; else the gap 12, the columns at their floors, the title `minmax(min(200, longest),
       1fr)`; else the next rank hides and all of it starts again; with nothing left, squeezed.
       Readings (`narrowing.mjs`, now reading every row and the right list), the queue in
       `kit.html`, before → after: 1400 none → none; 1300 one → one; 1200 two → two; 1100 three
       → three; 1000 one → none (gap 18.75); 900 two → one (gap 19.66); 800 two → two. The plan
       expected 1300–1100 to keep one more: it read the first row's title, 124 + the cover's 50 =
       174; the longest, *Under the Ninth Moon*, is 145 + 50 = 195 (`LESSONS.md`). Checks:
       `order.mjs` works out the stage each width should be in from the floors, the titles
       measured by a max-content copy apart from `columns.js`; `list-options` judges 48 widths
       (two looks, two orders) and that every stage is reached, a list whose rows come late (a
       one-letter row first, so it must measure again), fonts loaded (titles grown by a style,
       judged at 560 and wider again), the rows' end, the sub-rows' start with the gap narrowed;
       `list` six stages on the fixture's library and the tick box's 28 with the gap narrowed;
       `configurator`'s stage width at 440 (at 500 nothing hides now). 22 faults new or changed,
       each caught (*cut words measured as shown* first missed: no sample title is longer than
       200, so only titles grown and measured while cut show it). The whole list (51) not yet
       run since: started 4 at once in the background, it was stopped by Claude Code for the
       system's low memory after its clean passes and 4 faults (all caught), with the two kit
       servers; rerun at `--at-once 2` (eighth session): all 51 caught, 1519 s.
     - **5b. Done (eighth session): the cover kept in place.** The owner, looking, saw the cover
       and title move left at some widths: the gap after the toggle's column followed the
       narrowed gap. `INTERFACE.md` first (never the gap after a tick box or a toggle); `kit.css`:
       what follows the toggle keeps the written gap, in the rows and the head row, and the
       sub-rows' box starts at the written gap. A check in `list-options` (24 after the toggle at
       600); three faults new or changed, with *box start*, all caught, run alone (the owner: the
       whole run need not be redone for a simple fix). `list-options`, `list`, `configurator`
       pass; `align.mjs` 0 off on `kit.html`, and on the queue's view 0 in the list (5 in the
       side's notes, wrapped text). The queue hides as before; at 1000 and 900 the gap 17 and 17.5.
  6. **Commit and push.** Every suite one at a time, `checks/align.mjs` and `checks/tokens.mjs` on
     `kit.html`, `bash tests/tooling.sh` if the hooks or `checks/` changed. The kit in one commit
     with `INTERFACE.md`. The concept below shrinks to what the code does not say. Nothing is
     tagged: H2 is step 7 of the rounds.
  7. **The rebuild, by an agent, as *How the session works* says:** `bash kit/copy-kit.sh
     ../Manhwara-house-kit/web/house-kit`, committed and pushed on `house-kit`. The agent's brief
     is those rules and its report's form. It should not be surprised by what is not built yet:
     the state line beside a heading and its pause and retry (round 4), the icons `up`, `pause`,
     `play`, `folder` (round 4), the top bar's ring (round 5), Manhwara's prototype `Switcher`
     (its own). **The one to watch:** a chapter's state beside its 120 bar. Words as long as
     *Early access: waits for the Asura login* do not fit `.hk-row-bar`'s 76 room, so it writes
     a gap or arranges them itself; which is right is decided on its report, not assumed.
  8. **The review:** I re-measure the agent's claims, decide what analysis settles, and write
     `reviews/downloads-<date>/` for the owner: what is theirs, with the differences kept from
     the concept's *For the owner when shown*. Waiting on the owner's answers, the kit's fixes
     and a copy again, as for the library.
  9. **What is learnt:** the method under *Open* in `LESSONS.md`, for the next collection to lift
     into *Testing practice* (the shared template is not changed by hand); *To run* above says
     how the tool is run and its measured figures; this plan leaves.
- **Batch (2), Downloads — the concept, ready to build (2026-11-06).** Measured in Manhwara's
  built app by `node kit/measure/manhwara-downloads.mjs <Manhwara folder> [width] [picture.png]`
  (its `main` `web/dist`; the screen is `Downloads.tsx`, its CSS `.dl-*` in `web/src/kit/kit.css`).
  At 1400: a queue row 66 (67 with its line), padding 0 10, columns `32 1fr 220 80 80`, 20 apart;
  the toggle a small icon button 32 (icon 18) 10 in, › (`next`) swapped for ⌄ (`down`), its label
  *Show / Hide its chapters*; the cover as the library's (36 × 50, 14 to the title, 600); the bar
  cell 220: the bar 4 high on `--hairline-strong`, the accent, then 12 apart its count (*1 of
  40*, 13 px muted, figures of one width) in a room 76 wide set right, so the bar never changes
  length; the opened row on `--surface-low`; under it, 4 below, its chapters in a scroll box of
  their own (radius 12, `--surface-low`, at most 360 high, 52 in from the list's edge, 10 above
  the next row), chapter rows 42 high, padding 0 14 0 16, columns `140 1fr 80 32` (the name 600,
  a grey state with a 120 bar where one is running, the size, ×), no line over the first;
  opening moved the row by 0.
  - **`bar`** (Rows) becomes values *none · progress · share*: `.hk-row-bar` in a row's cell
    holds the kit's `.hk-progress` (`.halted` amber) or `.hk-rank` (nothing behind it, `width:
    calc(var(--value) * (100% − the count's room − 12px))`), then its figures
    `.hk-secondary.hk-figures`, 12 apart, in `--hk-bar-count` (76px by default) set right. The
    configurator's sample: the Read column becomes the bar cell (`clamp(140px, 22cqi, 220px)`),
    progress *57 of 120* (a total of chapters added to `common.js`'s library), a share the read
    count against the most read.
  - **`sub-rows`** (Rows), needs kind *page* and picks *off* (the reason: built so far for a
    list that does not pick, as Manhwara's queue: the toggle stands where the tick box would).
    Markup: a `.hk-row-group` per row holding the `.hk-row` and its `.hk-sub-rows.hk-scroll` (its
    `.hk-scroll-area` > `.hk-list` with its own `--hk-columns`, and `hk-scrollbar`); the row's
    first cell `button.hk-icon-button.small.hk-row-toggle` with `aria-expanded`,
    `aria-controls`, its `aria-label` for the state it is in and `data-other-label` for the
    other; a row with nothing to open keeps the column with an empty cell. Kit (in `picks.js`, a
    document click listener): a click turns `aria-expanded`, swaps the two labels, keeps the
    row's top where it was (scrolling back by any shift it can) and says `change` from the
    toggle, `detail.value` true when opened — an app that draws the sub-rows only when open draws
    them then; a framework setting `aria-expanded` itself after its render sets the same value.
    Styles only read `aria-expanded`: the sign (`next`) turned 90° under `--motion-quick`; the
    opened row on `--surface-low`; the box hidden while closed (`.hk-row-group:has(> .hk-row >
    .hk-row-toggle[aria-expanded="false"]) > .hk-sub-rows`); the box `max-height:
    var(--hk-sub-rows-height, 360px)`, 4 above and 8 below (the kit's scale, not Manhwara's 10),
    starting at `calc(32px + the column gap)` from the row's start so the sub-rows' words start
    where the title (or the cover) does — Manhwara's box is at 52, its words 6 right of the
    cover; rows 44 as every box's (Manhwara 42); no line over the first sub-row; a sub-row's
    first cell in weight 600; `--hk-columns-narrow` and `--hk-head-top` reset on the box (they
    would come down from the outer list). The configurator: each series opens to its last
    chapters (*Chapter N*, *Read* / *New* / *Not read*, when); `setup`'s `show()` moves a row's
    `.hk-row-group`, not the row.
  - **Checks** (`configurator.test.mjs`, each seen to fail on a planted fault): the sweep takes
    the new values by itself; the bar and its figures 12 apart, a count changing moves no bar, a
    share's length in proportion; the toggle opens and closes (`aria-expanded`, the label, the
    sign turned, `change` with true / false), the row's top unchanged and the rows below moved,
    the box 360 at most and scrolling, its words at the title's start, no line over its first
    row, the opened row on `--surface-low`; `checks/align.mjs` 0 off with both on. Then
    `INTERFACE.md`'s list options say both as built, and the catalogue's `how` for each.
  - **For the owner when shown:** the differences from Manhwara above (the box at the title's
    start, 8 below, rows 44, the sign turning rather than swapped), and Manhwara's 20 column gap
    (the kit offers 12 or 24; the sample uses 24).
- **Batch (3), the search page:** the large result, the facet filter menu, the typed words
  marked, the sort menu with a direction button, chips with counts.
- **Batch (4), from the other projects:** a switch in a row, the row faint while off (S P),
  reorder by a handle or ↑ / ↓ (S P Vc), the pick menu on the head row's tick box (N).
- **Left of the configurator:** `checks/align.mjs` over `kit.html` itself in a suite (0 off by
  hand on #list, #pills, #place-picker); recipes for the other built parts; `list`'s *wheel: the
  owner's recorded turns, replayed* made steady (it failed now and then on timing, one rest at
  419 or 420).

**Rounds 4–9:**
4. **The smaller parts' options and the missing parts** (`INTERFACE.md`, *What each part may
   vary* and the list after it): the small button (the selection bar's buttons wait for it), the
   stacked setting row and with it the place picker (Manhwara's reader *Label position*,
   `PlacePicker` in its `kit/controls.tsx`), the answer lines, the selection bar's menu and
   field, the state line; the toast with Undo, the notice bar, the key editor, the theme picker;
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
   covers stays its own until a second project shows a queue of pictures.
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
