# house-style — Status

## Now

**Round:** the kit, on any device; the round before it (private repositories, trimmed documents,
where knowledge lives) is closed (§ Done). Two devices, both with `C:\Coding\Specs`, told apart
by house-style's transcripts (`~/.claude/projects/C--Coding-house-style`), which never leave a
device: the **older**'s go back to October, the **newer**'s begin 2026-11-06.

**The review before the carry** (`reviews/whole-2026-11-28/plan.md`): **closed** (§ Done); all 9
`in sync` (`attribution` carried 12-02), `LESSONS.md` *Last collected* `2026-12-01 17:41:01`.

**`tools/compare.mjs` ready** (2026-12-01, outside `kit/`, `tests/compare.test.mjs`: 40 checks; 7
faults: 7 ran, 7 caught, 0 missed): serves Old/New on two local ports, in-memory `postMessage`
bridge (dormant alone), full-size `visibility: hidden` iframes, Old/New + `Alt+X`, Full/1400/1100,
Sync toggle, *Open New alone*, `--proto` (in-memory prototype data over HTTP; smoke-tested on
Manhwara `web/dist`, 0 errors). Usage: `node tools/compare.mjs <old-dist> <new-dist> --proto`.
**H7 tagged** (2026-12-02, Manhwara ready for its carry: the owner's word), on its items' gates
with no whole run (the owner's word, as H6), *Changes* H7 in `INTERFACE.md`. Agora prepared:
`C:\Coding\Projects\Agora\SPEC.md` (no git yet; the bootstrap makes it), both drafts deleted from
`C:\Coding\Specs` (2e5a0fe, pushed).
**Exact next step:** the two tracks below, each in its own session: Manhwara's carries H5–H7 (its
§ Next still says *up to H5*; the carry takes it to H7); Agora's runs `BOOTSTRAP.md` at H7 in its
folder. Here: nothing until H8 (the re-audit) or Agora's first general request.
**The order after the Health Pass (agreed 2026-12-02):** 1. H7 tagged here (done). 2. Two tracks at once:
**Manhwara** carries H5–H7 in its session (`compare.mjs` on Old vs New `web/dist`), then the
re-audit below becomes **H8**; **Agora** (spec v1.1, finished: Tauri on the house web kit) is
bootstrapped at H7 in its folder and starts part 1, the whole-app prototype. Its session view, limit
figures and switch are its own parts (rule 14); a general gap uses the closest kit part meanwhile
and is requested. Its message box and diffs may pull the waiting several-line and code fields
forward; Novara's rate-limit strip is looked at before its limit figure. `SPEC model router.md`
went with it (replaced by Agora; the owner, 2026-12-02); `tools/statusline.js`' ledger stays,
Agora's part 7 imports it. Agora's UI suite is
Playwright; its part 1 tries whether pages served to Chrome or WebView2's debugging port (Tauri
renders there) reach it (details the session's, the owner, 12-02). 3. Batches one at a time: H8
(Manhwara's re-audit), then Agora's general requests; when both are ready at once the owner picks.
Where the owner's screen-by-screen agreeing is too much on two fronts, Manhwara slows, not Agora.

**H5 tagged** (0f8ca1a; whole run 1156 ran, 1155 caught, 0 missed, 1 did not run), **H6** (f7910e8,
on its gates), **H7** (12-02, on its gates). **The carry** is Manhwara's now (at H0, § Next *Bring
the interface up to H5*, d8e3383, *At the carry* 1–5, taken to H7); no other project changes now
(Sonora's and Prospera's `AppTheme.kt` keep Rose's `#e890a8` until their interface Round).
H7's own changed test files (7 of 11 suites) never ran whole: the owner chose its gates (12-02).
**After Manhwara's carry (re-audit fresh, 2026-12-02):** the 11-27 gap list is stale — Manhwara has
changed substantially since then. Once Manhwara's H5–H7 carry lands, inspect Manhwara anew (live app,
screens, and its manifest's *Own parts & reusable code*, checking prior notes in
`reviews/whole-2026-11-28/step3.md` only to see what still applies) and decide per item whether to
add a new kit part, edit an existing kit part, capture as house prose (`INTERFACE.md`), or keep
Manhwara-only (`KIT.md` steps 2–3); what goes to the kit is batch H8, with the kit tail below.
Manhwara then resumes its Rounds held for the carry (keyboard/focus polish, chapter order in Settings). At the carry itself, still check Manhwara's list part (stand-ins,
row attrs) against `picks.js` `[data-pick]` and H7's marks.
**The `kit.html` Round closed** (11-28; § Done). Watched: configurator *tabs: About shows its pane
alone…* failed one clean pass, passed since. When kit work resumes past H7: `faults.mjs` `touchedBy`
comment / whole-run wording; `theme.test.mjs` every `paletteOf` key (#56); `trace.mjs` `checkAt`
dropping `${…}` fallback (#63).

**The older device, at its next session, before anything else:** pull everything (house-style and
every clone), `git config core.hooksPath .githooks` in house-style, then `node tools/check-device.mjs`
(set up misses per `README.md` *A new device*; ask owner if a value differs from the block; keep
settings beyond the block out except `cc-plugin-agents-md@builtin`). Install `kotlin-lsp` 271.2085.0+
(Android projects take `DEVELOPMENT.android.md` *Gradle* line on migration). For **Context7**
(waits on older device's figures; newer device stays signed out): check `/mcp` sign-in, run `node
tools/lookups.mjs` (report library/framework doc lookups + outdated-API cost), and run `node
tools/sessions.mjs` (and with `40000`) on projects' sessions (recommend rule 11's 50k/150k if replay
differs from `LESSONS_ARCHIVE.md` 11-07). Then this leaves.

**Left on disk** (newer device): `../Manhwara-house-kit`, Manhwara's `web/dist`; `claude.exe`
2.1.303; `serve.mjs` on 5178; 37 `house-chrome-*` in temp (1 GB; `browser.mjs` close(), 300 ms);
`agy` local trials (not in `README.md` yet): `chrome-devtools-plugin` + `chrome-devtools-mcp`,
`modern-web-guidance-plugin`.
**Light themes closed** (11-09) unless one ships. **Kit work:** commit once touched suites pass;
**gate** (`faults.mjs --changed <rev>`, before item's first commit) runs once per item at its end +
by name for misses; changed test file/page adds its faults whole (`bash tools/suite-faults.sh`),
harness lines in no function go to owner (11-30). Under 2.5 GB free `atOnceOf` (`runs.mjs`) goes 1
at once (item 8a); run controls alone first there (stepper timing limit kept, item 8b).

---

## Next

**The kit in batches — the plan (agreed 2026-11-13).** The house interface every existing
project needs is built first; the projects that work lose nothing meanwhile, and each moves onto
the kit when the owner chooses. It replaced *built when a project needs it* (2026-11-12), whose
house-style steps stand done (the request rule, `check-shared.sh` against a tag, H2 tagged);
why: `LESSONS.md`, 2026-11-13. The parts of each batch: *What waits for a project* below.
- **The batches,** each one `H<n>`, Manhwara's web first (the owner's word, 2026-11-13; the
  kit follows its look closely; `INTERFACE.md` holds the decisions of both forms):
  H3 Manhwara's three rebuilt screens (library, search, Downloads); H4 its Sync questions,
  reader and panel; H5 the rest of its built screens (Home, the series page, Settings, the bell
  and New chapters) and moving around (Back / Forward, global search, *See all*), with only the
  screen patterns those show. Then each part Manhwara's Round 2 asks for as it draws its screens
  still to come (login, the GitHub export, the request log, the download folder, the errors),
  one batch each time, until its web concept stands agreed on the kit. Only then the Android
  forms: first the web kit's Android form with the prototype bar (variants and states) and its
  phone frame, which the Android prototypes are drawn on (Manhwara's `Switcher` moves onto the
  bar); then `kit/android/` in Compose from what Sonora, Prospera and Ventura already have: first its
  base (theme engine, setting rows, sheets, slider) with the first Android screen waiting
  (likely Prospera's Round 40 page or Manhwara's reader), then the patterns only the Android apps
  show (the editor, the page of figures, the page of steps), built there and not first on the
  web. Vocara's and Novara's parts (several-line and code fields, the slider's words and presets)
  join the batch after one of them opens an interface round. Icons go with the batch whose screen
  first shows them; the narrow rail stays out (`INTERFACE.md`).
- **One batch:** 1. The owner opens a session here and says "go": § Now names the batch.
  2. Each part measured where a project shows it, in its running app (*Kit work* below).
  3. Proposed: the projects that show it and one design for all, variants side by side on
  `kit.html` where it is taste; **the owner agrees it once.** Where a Manhwara screen it comes
  from is not yet agreed there (H4: the sync screens), that agreement settles the screen's parts
  too, and Manhwara's session is told so. 4. Built: `kit/web/`, catalogue, configurator, its
  checks; each committed once its suites pass and pushed, with the gate (`--changed <rev>`) once
  per item at its end. 5. The owner sees the batch on `kit.html`; a change goes back to 4.
  6. Tagged `H<n>` on its items' gates, pushed.
- **A project onto the kit:** Manhwara and Vocara, in work, take each `H<n>` as it is tagged, in
  their own session (copy, build, manifest line). Manhwara works on Part 3 (the core) until H3,
  then merges `house-kit` (32 commits, clean on 2026-11-12) and its Round 2 goes on with the
  three screens whole on the kit; its agent and overlay page for the rebuild go. Sonora,
  Prospera, Ventura and Novara move when the owner says so in their session: the latest
  `H<n>` copied; the whole app's prototype on the kit agreed screen by screen before the app
  changes (Prospera's moved into `prototype/`, Sonora's and Ventura's drawn, Novara's its page
  rebuilt on invented data; `templates/SPEC.md`, *Interface*); then each screen built to match,
  shown before and after (1400 and 1100; Android on the emulator) against the prototype. A part a project finds missing is asked for by the request rule and
  joins the next batch.
- **The guard:** each batch names the screens it serves; a session that spends more on tools
  than on parts stops and tells the owner (`LESSONS.md`, 2026-11-12). Counted, not judged: each
  handover writes in § Now the session's commits to parts (`kit/web` but its `test/` and
  `tools/`) against those to tests and tools (11-09 to 11-12, in the speed plan: 10 to 33).

**Kit work — what holds from the kit session's plan (2026-11-05 to 11-12).** The decisions and
each part's options stand in `interface/INTERFACE.md`; what is built is in `kit/` and its checks.
- **A part taken from a project is measured in its running app** (Manhwara: `web/dist` on its
  prototype data, served read-only; not in git: `npm ci` and `npm run build` in `Manhwara/web`),
  copying the look it uses in that very place (it often has two for one thing; say which screen
  each comes from), and the checks hold those figures. Built from its code or the nearest kit
  part, the look came out wrong twice.
- **Its general look leads, not its every figure:** where the kit and the project differ in a
  detail, each is judged on its merits and its fit with the kit's tokens, scale and
  consistency, and the kit keeps its own where it is as good. Where a project departs from
  `INTERFACE.md` (Manhwara: Lucide, the narrow rail, editable presets), the kit follows
  `INTERFACE.md`.
- **An option is done** when it is built, in the catalogue, in the configurator and checked.
  `kit.html` is the owner's catalogue of each part and of a project's freedom (options picked,
  content free, what is fixed), the place a look is agreed, and the usage reference for project
  sessions, which copy only `kit/web/`.
- **Part-by-part checks prove the parts, not a whole screen** (by eye the owner saw "bigger
  banners" where the cards measured the same, while the screen title's real gap had no check):
  hence each screen moved onto the kit is shown before and after (*A project onto the kit*). The reviews of
  the three rebuilt screens, with each batch's concept, are in `reviews/`.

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
`node kit/web/test/faults.mjs` plants faults, half the logical cores
at once by default, 4 on the newer device (`--at-once <n>`; 1 for one at a time), each in its own scratch copy. A change reruns only the faults it bears on: **the gate** runs once per item at its end (`faults.mjs --changed <rev>` from the commit before the item's first: new or edited faults, those planted in a changed test file, a kit fault in the rule or function of a changed line), plus by name (`faults.mjs <name> …`; a suite's, `bash tools/suite-faults.sh <suite>`) for misses; `--whole` is run only by hand. A clean pass that passed is kept by the content of `kit/` and `checks/` and not run again (`--fresh` runs it). After a change to `faults.mjs`, `runs.mjs` or `all.mjs`: `faults.mjs --proof`, then `bash tests/faults-tool-faults.sh` and `bash tests/all-suites-faults.sh`, which plant faults in the tools for their proofs to find. Each suite takes a free port for its server and its Chrome. `bash tests/tooling.sh`; `node checks/align.mjs <url>`; `node
checks/tokens.mjs <url> [<kit.css>]`. `kit.html` for the owner: `node kit/web/tools/serve.mjs` →
http://localhost:5178/kit.html. Node 22 or later and Chrome (`CHROME` where it is not in its
Windows place); no `npm install`.

**What waits for a project** (rounds 4–9 as they stood on 2026-11-12, read from Manhwara's
source and the other projects'; each built in its batch, designed for every project, its recipe
written with its first options; the catalogue marks each *agreed* or *waiting*). By batch:
- **H3, Manhwara's three rebuilt screens — library, search, Downloads:** the
  small button (the selection bar's buttons wait for it); the selection bar's action opening a
  menu upward or turning into a field (`Library.tsx` *Set status*, the rating); the number field
  (`kit/score.tsx`'s box: ↑ ↓ by ½, 1–10; on `kit.html` stepped by keys alone); the status picker
  (`kit/status.tsx`: a coloured pill opening the statuses, *Remove from library* under them;
  rows, cards, search results), the continue button with its bar (`.continue` in `kit.css`), the
  rating box — each sorted into a kit part as it is, a new option, or Manhwara's own; the message
  with Undo (`App.tsx`'s toast); the sync mark on a cover (`.hk-bottom`); Downloads' state line
  beside its heading, the warning badge (Manhwara's amber *Chapter 57 updated on the site*, 11
  px; the kit has only the accent's), an icon at a grey line's size (the lock 15 beside 13 px
  words, the kit's 20), *Log in* in running text (`.dl-foot`; as a quiet button its line is 40
  high, Manhwara's about 19); the pill search field's grey focus; a dialog's width (Manhwara's
  measured 440, the kit's default, and 560 for the keys). Recipes: button, icon button, menu,
  field.
- **H4, Manhwara's Sync questions** (`sync/answers.tsx`, `SyncPage.tsx`, `proto/SyncSwitcher.tsx` for
  its states): answer lines' detail, danger, own answer typed, grid of pictures (its candidates);
  chips with a picture and a tick; the number field in a sentence; the notice bar. Recipes: answer
  lines, chips, notice bar.
- **H4, Manhwara's reader and its panel** (`reader/SettingsPanel.tsx`, `KeyEditor.tsx`): the stacked
  setting row (Manhwara's `Setting`) and the place picker (*Label position*, `PlacePicker` in its
  `kit/controls.tsx`); the slider's value as a word (*The end*, the cache's sizes in Settings)
  and its mark at the default; the stepper (the chapter switcher ‹ *Chapter 12* ⌄ ›, its middle
  opening a list with a search); the key editor in a dialog with a title and ×, 560. Recipes:
  setting row, place picker, slider, stepper, dialog.
- **H5, Manhwara's shell — the rail and moving around:** the narrow rail (it stays out), Back / Forward and a reload
  keeping each place's scroll (Manhwara's `places.ts`), the global search, the bell. The bell's
  list (read from Manhwara's `web/src/kit/shell.tsx`, not measured) needs beyond today's kit: the
  bell with its count on the icon's corner, a panel's heading line with its count, a row whose
  end (the time over the badge) gives way under the pointer to a round *Mark read* button,
  rounded rows in a box, the foot's *See all*, its smaller type (13 px, 11 px time). Manhwara's
  *See all* goes somewhere, so it is no quiet button: at a home shelf's end (`.shelf-all`, muted
  with ›, 32 high), in the site search's section line (`.search-section-action`, 12 px, 24 high),
  at the bell list's foot (`.notices-all`, full width, accent, 13 px 600, a hairline above).
- **H5, the screen patterns Manhwara's web shows:** tabs, settings (the theme picker: Manhwara's
  Settings `ThemeCard`), a detail screen (the series page; Manhwara's large cover beside a
  question goes there), the library and its views as the pattern the other lists follow. Those
  only the Android apps show (a page of steps, the editor, the page of figures with the tile and
  the ranked bar) go with the Android form, built there first.
- **From chikari.moe, agreed 2026-11-19** (`reviews/chikari-2026-11-18/weighed.html`; D1 and
  D2 are H5's items 2, 3 and 19), the next batch after H5: **the facet of three states** (D3:
  include, leave out, off; the left out a grey × and the name struck through); **menus** (D5: the
  kit's opening, a 90 ms fade on closing; no unfold); **the selection bar's look** (D6:
  *Selected 2 / 54 · Clear*, its buttons flat, *Selected* muted and regular, the rating a field
  with its star and no Rate button; each action applies by itself, the rating on Enter, the
  status once picked; Delete asks in the bar at its width, the confirm where Delete stood): batch
  H6 (`reviews/h6-2026-11-24/concept.md`). **The change list** (D4, a screen pattern: one row per
  change as old → new, those left alone folded with why, the button counting what it does;
  confirmed whole *or* each change decided) waits, out of H6 (the owner, 11-24), until a project
  shows a screen it serves (Manhwara's merge has nothing to reconcile). **A motion pass** (D10, widened by the owner): the sliding pill and motion wherever
  else it looks good, built as central animation options every project can use (the kit's
  *Animations* setting, its kinds and timings); first a survey of where motion is missing,
  proposed with variants on `kit.html`. D11 and D12 are Manhwara's (its `STATUS.md`).
- **Vocara's and Novara's, at their interface Rounds,** measured where they run: the several-lines
  and code fields (Novara, `novara/web`), the slider's words at its ends and presets (Vocara,
  `concept/looks.html`, `app.js`); each project's share under *What each project moves at H2*.
- **Icons,** each a Lucide name at the kit's Lucide version, with the screen that first shows it:
  Manhwara's (star, bookmark, book, play / pause, library, account, folder, keyboard, upload,
  pin, heart, flag, chat, sync), microphone, mic off, volume, mute, mixer, push-to-talk (Vc),
  pause / resume / cancel a job, already on disk (N), map, journal, statistics, route, fog, tree,
  record / stop, centre on me, the activities, permissions (Vt), reports, accounts, bank,
  category, recurring, prices, backup / restore (P), animations (Vt P).
- **Waiting, no project shows them (the owner's word, 2026-11-10):** chips with a count, chips
  with a swatch, the reset for a group, the busy icon button, the tile (Sonora, Ventura), the
  head row's toolbar; and a bar of fixed length with words after it, set left, once a second
  project wants it.
- **The Android form and `kit/android/`, after Manhwara's web, with the first Android screen
  waiting** (likely Prospera's Round 40 page or Manhwara's reader): towards Manhwara's design, compared side by side on the emulator and
  `kit.html`, `kit/theme-table.json` matched. Candidates: the theme engine (S
  `domain/theme/AppTheme.kt`, P `paletteOf` / `ensureContrast`, Vt `AppPalette`), the slider (S
  and Vt `SettingSlider`), animations (S Vt `LocalAnimations`), the colour field and sheet (S P
  Vt), sheets (S `SheetScroll` for a sheet holding a scrolling list, P `SheetHost` given a
  stack), settings rows (S Vt P `SwitchRow`, `HubRow`), P `EditorScreen`,
  `ReorderableColumn`, `CalendarSheet`, `keepsSwipe`, S `ProgressBar` and `RankBar`, Vt and S
  `StatTile`, S `OnboardingOverlay`. To decide there: Android's way to pick every row, the
  slider's typed value in a dialog (S Vt) or in place, the add button (S P). Sonora's request
  (its `STATUS.md` § Next, 2026-11-06): a dialog asking for one value (*Go to page*, a volume's
  page progress) opens ready to type, its value selected; one editing a filled form raises no
  keyboard. Android Studio and
  its SDK are on the newer device, adb runs and an emulator image is there, not yet started.
- **When an app needs a screen reader:** ARIA table roles for lists with columns (`hk-sort`
  carries `columnheader` and `aria-sort`).

**What each project moves when it takes the kit** (the round 1 audit, 2026-11-05: M Manhwara, N
Novara, Vc Vocara, S Sonora, P Prospera, Vt Ventura; what the house already covers; each kit
session designs for every project from it, each project moves its share at its interface Round):
- **The look:** Lucide for Material (Vc S P Vt) and hand-drawn icons (N); own palettes and radii
  (N's tinted base, Vc, P's surface steps, Vt 28 / 16); faults amber, red only for destroying (S
  P Vt; Vt's "not sure" in the accent); English number form whatever the phone's language (S P
  Vt; N lacks the thousands comma); figures of one width (Vt's clock, P); the accent only to act
  on (N's headings); the themes and Animations in every app (N Vc Vt have none; Vt's Slow ×1.75,
  the kit's ×1.6); the eight presets kept, OLED Black and the Custom slot gone (M S P; Vt's and
  Vc's "nine shipped" is stale); icon clashes — bell for system sounds (Vc), `Refresh` for reset
  (Vt P), × to cancel a job (N); Vt's word *Look* for the map's look; Vc's engine-drawn overlays
  read `kit/theme-table.json`.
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
  2026-11-06; measured): a process starts in about 68 ms under Git Bash here. Its rewrite is
  in § Now (11-27); `tests/tooling.sh`'s 4 minutes are git's own work, not the hook's.
- **Separately, later: spending context with care** — measured on how sessions in the projects
   spend it, each habit's cost weighed (a part of a file read can miss what explains the code,
   rule 2; trimmed output hides what was not asked; a subagent's summary loses detail) before
   any rule is proposed.
- **Round: `agy` plugin trial audit** (after a few Manhwara `agy` sessions; queued 2026-12-02):
  inspect `~/.gemini/antigravity-cli/brain/*/transcript.jsonl` from Manhwara sessions run since
  2026-12-02 for (1) opening context cost of `chrome-devtools-mcp` (turn-1 input tokens before
  vs after 2026-12-02), (2) actual invocations and outcomes for `chrome-devtools-plugin` +
  `chrome-devtools-mcp` and `modern-web-guidance-plugin` (whether they helped, saved turns, or
  clashed with `INTERFACE.md`), and (3) recommend for each whether to promote into `README.md`
  (*A new device*) + `tools/check-device.mjs`, keep `chrome-devtools` MCP disabled by default
  outside web Rounds, or uninstall. Trial `android-cli-plugin` the same way only when an Android
  Round opens (checking against `DEVELOPMENT.android.md`). **Enough to run (looked 12-02):** 61
  Manhwara `agy` sessions before 12-02 and 34 on it, each turn's `input_tokens` and
  `cache_read_tokens` logged, so (1) can be measured; for (2), `chrome-devtools` appears in 34
  only as its skills' file list, no devtools tool called, `modern-web-guidance` mentioned 1–16
  times a session, maybe its listing alone. More ordinary use adds nothing: the audit runs now,
  then one deliberate trial (an `agy` web Round told to use devtools) if (2) is still open.

---

## Done

- **2026-12-01 — `tools/own-parts.mjs` rollout** (`7119225`, `b7fcca8`): federated manifest
  scanner + `[MISSING PATH]` check (25 checks; 15 ran, 15 caught, 0 missed); Rule 14 carried
  to all 9 (`check-shared.sh` in sync) and `Own parts & reusable code` added to 6 UI apps.
- **2026-11-28 to 12-01 — The review before the carry** (`reviews/whole-2026-11-28/`, steps 1–5):
  kit held at H7, `LESSONS.md` pruned/archived, `commit-msg`, `shell-guard`, mid-turn `150k/+50k`
  context hooks and `HEALTH.md` carried to all 9 projects (`check-shared.sh` all `in sync`).
- **2026-11-30 — Gemini trial, `AGENTS.md` and `agy` carry** (5522ef8, 4765e39, 170ebaa):
  Gemini on `main` beside Opus; `AGENTS.md`, `.agents/`, rule 14 and *Commits* carried to all 9
  (`check-shared.sh` in sync); Manhwara's `trial/gemini-2` landed (bc602f4, Round 38 closed).
- **2026-11-28 — Commits** (d8865de): committed once tests pass, a slower check after; subjects
  say what changed. `--changed <rev>` (8108863), the rules (3469cad), the pre-commit's second proof
  (ec72793), its fault run by Git's `bin\bash.exe`: 15 ran, 15 caught, 0 missed (b95b4a8).
- **2026-11-27 to 11-28 — `kit.html` reworked** (`reviews/kit-html-2026-11-27/`), Nord and
  Dracula made Teal and Lime, after the owner's look (90e8778); then the groups' fold (e9ba049),
  the window sizes' height (d31c1e7), the menu link's Back (ebf4bd7), each after its gate.

- **2026-11-13 — The plan carried into the six projects:** each § Next's *The house interface*
  now the batches and its move, the prototype rules in each manifest, *Checking the concept* in
  each `DEVELOPMENT.md` (M f02bb57, P af8c149, S fd3a02f, Vt 4a8f29a, Vc 3919209, N 0e4bfcc).
- **2026-11-13 — How prototypes are made:** on the kit, the whole app, invented data, committed
  and opened on the desktop; a web app's is its interface, an Android app's a page in
  `prototype/`; a project's move onto the kit begins with it (`templates/SPEC.md` *Interface*).

- **2026-11-12 — When which faults run:** `faults.mjs --changed` (7471e59), minutes a commit
  median 9.6 → 4.4 on 64 kit commits (`kit/measure/fault-selection.mjs`); what it reruns and what
  was turned down in its commit; the whole run after it 322 of 322 (41 min at 4 at once).

- **2026-11-10 — Batch (4), from the other projects:** the faint row (13ade70, Manhwara
  5a4eaf0), rows moved by a handle (1c0e516), the pick menu (98e8909); decided in
  `INTERFACE.md`, reasoned in the commits, each project's share under *What each project moves*.
- **2026-11-06 to 11-10 — Round 3 and the configurator:** the library, Downloads (d3cd095) and
  search (7af0c13) built, rebuilt on `house-kit` and reviewed (concepts and reviews in
  `reviews/`); the configurator (2026-11-07), its Options made clearer (8b0bd41).
- **2026-11-06 — Private repositories, trimmed documents, where knowledge lives:** rule 4 and
  the pre-commit hook on private repositories, STATUS to a budget, auto memory off, rule 15 and
  the start-of-session check, all carried into all nine, with the debug key.
- **2026-11-05 — The fifth collection:** the house interface (H1), rule 14, `KIT.md`, rules 4,
  9, 10, 11 and the handover at about 200k, carried into all nine projects.
