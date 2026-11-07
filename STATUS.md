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
answers to its review built (1d789c5 and the branch). Batch (2), Downloads, done: built
(d3cd095), rebuilt, reviewed, the answers built in the kit and on the branch, its plan out of
§ Next (one line there says where everything went).

**Build:** on the newer device, 2026-11-07 (thirteenth session), with `.hk-ink`: every kit suite
one at a time all pass (`theme`, `catalogue`, `controls`, `layers`, `list`, `configurator`,
`list-options`); `checks/align.mjs` on `kit.html` 32 pairs 0 off, `checks/tokens.mjs` 52 0
again. `tests/tooling.sh` last at 4b (`checks/`, hooks unchanged since); `check-device.mjs`
passes; of the projects only Manhwara's `house-kit` built here.

**Done (thirteenth session, 2026-11-07, newer device), committed and pushed:** `.hk-ink` in the
kit (f66cfcf): full ink over a row's grey figures and over `.hk-secondary`'s grey, the size
kept; `INTERFACE.md` first, the catalogue's Type, a check in `list-options` seen to fail at
rgb(168), two faults new and one moved, all caught. **On `house-kit`:** the kit copied in
(14f0a37), the live chapter's words `hk-secondary hk-figures dl-words hk-ink` (e32287b), read in
the built app at 1400 by `node kit/measure/house-kit-queue-words.mjs ../Manhwara-house-kit`:
rgb(242), 13 px, x 490; the *Waiting* lines rgb(168) at 358 as before.
Step 9 of the plan: the fault tool's method under *Open* in `LESSONS.md`, *To run* brought to 66
faults. Still open from the twelfth session: at 1100 (a 450 stage) the sub-rows' *Not read*
wraps to two lines, their grid taking no part in the narrowing (older than e239a81; for batch
(4) or the owner).

**Left on disk:** on the older device, nothing of Manhwara's `local/` (the owner deleted it,
2026-11-06; the token is in the password manager). Every house memory folder there is empty,
only the two outside the house left alone. On the newer device the worktree
`../Manhwara-house-kit` and Manhwara's `main` `web/dist`, built as the old picture
(git-ignored; `npm run build` in its `web/`); an older `claude.exe` (2.1.303) in `~/.local/bin`,
behind the WinGet one on `PATH`; two `serve.mjs` from 2026-11-06 on ports 5391 and 5393, not
started by the 2026-11-07 session, harmless, left for the owner to close.

**Exact next step:** batch (3), the search page (§ Next), begun as batch (2) was: Manhwara's
search page measured in its running app (its `main` `web/dist`, a measure script beside
`kit/measure/manhwara-downloads.mjs`), and the concept written in § Next — the large result, the
facet filter menu, the typed words marked, the sort menu with its direction button, chips with
counts; what the kit already has for each, the figures, the checks — then shown to the owner
before anything is built.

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
at once by default, 4 on the newer device (`--at-once <n>`; 1 for one at a time), each in its own scratch copy: the 38 in 461 s (the 29 in 288 s; 6 at once 323 s, 8 at once 348 s, each with one suite thrown); the 51 in 1519 s at 2 at once, for the system's memory with the kit servers up; 66 now, so a whole run
goes in the background, and a fix reruns only its own faults by name (`faults.mjs <name> …`; the method in `LESSONS.md`). Each suite takes a free port for its server and its Chrome. `bash tests/tooling.sh`; `node checks/align.mjs <url>`; `node
checks/tokens.mjs <url> [<kit.css>]`. `kit.html` for the owner: `node kit/web/tools/serve.mjs` →
http://localhost:5178/kit.html. Node 22 or later and Chrome (`CHROME` where it is not in its
Windows place); no `npm install`.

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
- **Batch (3), the search page:** the large result, the facet filter menu, the typed words
  marked, the sort menu with a direction button, chips with counts.
- **Batch (4), from the other projects:** a switch in a row, the row faint while off (S P),
  reorder by a handle or ↑ / ↓ (S P Vc), the pick menu on the head row's tick box (N). From the
  Downloads review (point 6): a row faint while its thing is unavailable (Manhwara's *No folder*:
  title, count and size at 45 %), with the row faint while off.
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
