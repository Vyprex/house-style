# house-style — Status

## Now

**Round:** before the kit — private repositories and trimmed documents, in this order
(2026-11-06), all of it in § Next's entries *Private repositories*, *Documents trimmed* and
*Where knowledge lives*. Two devices: the **older** (the one with `C:\Coding\Specs`) and the
**newer** (first used 2026-11-06). Several sessions; each hands over here.
- (0) and (1) **done on the older device** (2026-11-06, 4c68fcb), with the owner: § Next,
  *The older device, gone through*.
- (2) **The house side, done** (5e208b9): the pre-commit hook measures STATUS.md (§ Now 80
  lines, a § Done entry 3, nothing struck through, a line over 100 characters counting once
  per 100 begun) and replaces the pre-push search everywhere; `check-shared.sh` compares both
  hooks; rule 4's three sentences, rule 1's deleted plan, *Commits* naming the hook;
  `templates/STATUS.md` with each text's home and end; `COLLECT.md` lists visibility; the
  layout in `README.md`; the Android block commits the debug key. Left of (2): (f), the
  start-of-session hook, which is step (4).
- (3) **Trim house-style's own STATUS — in flight.** Done so far, only what let this commit
  through: § Now rewritten to this, the kit's state that § Now held moved **whole, unread**
  to the top of § Next (*The kit session, as § Now held it*), three struck-through marks
  removed. Still to do: read that moved block and § Next whole and trim them by the concept
  (*Documents trimmed*, points 1–2): what `INTERFACE.md` already holds (the round 2
  decisions (a)–(w)) deleted, what is built and recorded in the kit's checks and commits
  deleted, each measurement and concept kept only with a plan not yet built; then this § Now
  gets the kit's own handover back in a few lines.
- (4) Where knowledge lives: auto memory off by setting, the start-of-session hook (point 4
  and (f)), the memories as lessons — each device's memories sorted on that device.
- (5) Carry everything into every project, each STATUS trimmed first (the hook now refuses
  every project's: Manhwara's § Now, the others' § Done entries, Prospera's struck text) and
  its git-ignored folders sorted then — **on the older device**, which alone holds those
  folders and the debug key. The first Android build of the carry checks the Gradle signing
  block of `templates/DEVELOPMENT.android.md` (written, not yet built).
- Then the kit (§ Next, *The kit session*), on any device. **The newer device**, when next
  used: pull everything; its six memory files are all in § Next (*Where knowledge lives*,
  point 5) — delete them; its Manhwara worktree (`house-kit`, pushed) stays.

**Build:** `bash tests/tooling.sh` 105 checks, all pass; each new check seen to fail on a
planted fault (nine in the hook, three in `check-shared.sh`). `check-shared.sh` shows every
project differing until the carry. The kit's suites not run this session (nothing in `kit/`
changed).

**Left on disk:** the older device's git-ignored folders and its debug key, as § Next lists.

**Exact next step:** step (3) — read the block *The kit session, as § Now held it* and the
rest of § Next, and trim them as said above; commit through the hook.

---

## Next

**The kit session, as § Now held it until 2026-11-06 (moved whole; step (3) trims it).**

**Round:** kit session 1 — the web kit, desktop form (`KIT.md`), in flight since 2026-11-05;
parts (1)–(4) built; rounds 1 (the audit) and 2 (decide) of the plan in § Next done 2026-11-05;
round 3 (the list's options) in flight, batch (1) built 2026-11-06. **Paused for the configurator
(the owner's word, 2026-11-06):** `kit.html` is rebuilt as a configurator, and Manhwara's screens
are rebuilt from the kit by an agent in a worktree of Manhwara — the concept under *The
configurator and the Manhwara rebuild* below. **The configurator's frame and the list made
configurable are built (2026-11-06), and the owner's first and second looks at them answered** —
*The configurator, built*, *The owner's first look* and *second look* below. **Manhwara's library
rebuilt from the kit and its review given to the owner (2026-11-06)**; **the owner's answers
built in the kit and on the branch, and wound down (2026-11-06)**; **batch (2) measured and its
concept worked out, not built (2026-11-06)** — the handover at the end of § Now.

**Agreed by the owner (2026-11-05):**
- **The kit's test is Manhwara (2026-11-05):** the kit is built so that Manhwara, rebuilt from
  its parts and options alone, looks basically exactly as it does now. `kit.html` need not look
  as Manhwara; the kit must be able to. Each part taken from Manhwara is measured in Manhwara's
  running app (`web/dist` on its prototype data, read-only) and its checks hold those figures.
  Built from Manhwara's code or from the nearest kit part, the look came out wrong twice (the
  joined pills, the row's cover): copy the look Manhwara uses in that very place — it often has
  two for one thing (its settings join the pills, its library sets them apart; the tick box 28
  before a cover in the library, 20 in *New chapters*) — and say which Manhwara screen each
  look comes from.
- **Manhwara's design leads.** The owner likes it best: where projects differ, Manhwara's way is
  the default, and the other projects can and should move towards it. **Its general look leads,
  not its every figure (the owner's word, 2026-11-06):** where the kit and Manhwara differ in a
  detail (a ground, a gap, a colour, a weight), each is judged on its merits and on its fit with
  the rest of the kit (its tokens, its spacing scale, its own consistency), and the kit keeps its
  own where it is as good — "Manhwara is not some holy relic". The kit's search field stays. (Decided before, and
  standing until the owner says otherwise: where Manhwara's kit departed from `INTERFACE.md` —
  Lucide icons, the narrow rail as the shell, editable presets with *Restore* and no Custom slot
  — the kit follows `INTERFACE.md`.)
- **Each kit part names its options** — what may go into it and how it may vary (columns that
  sort or not, a search field in the head row, …); each project picks among them freely; only
  what no option covers is asked for as **For the house interface:** (rule 14).
- **One round gathered from every project**, not a round per project: every project's interface
  audited against the kit, one set of options per part designed from all of them, the kit built
  once, then each project rebuilt in its own round — the shape `KIT.md` already describes (Step 2
  requests, Step 3 one answer for all, Step 5 carry). The plan in § Next.
- The system font on every platform; `kit/web/` is `kit.css` plus `hk-*` custom elements without
  a shadow DOM (plain ES modules); Manhwara takes H2 as a Round of its own (*Bring the interface
  up to H2* in its § Next; its 18 screen files move from its Preact kit to the house kit).
- **Never snap a scroll:** a scroll's distance may be set (the wheel by whole rows), never where
  it ends; the bar and the keys may leave a box between two rows.
- **Reuse first:** a project's way is not copied into the kit; what an existing part does, the
  project moves to; only what nothing covers becomes an option or a part.
- **Round 2 decisions (2026-11-05):** (a) a menu's current item is shaded, with no tick; (b) a
  row may open in place to its sub-rows, as M's Downloads (› / ⌄ at its start; the row opened
  stays still, only the rows below move) — a list option, *nothing unfolds* goes; (c) the toast
  at the top on the desktop, a fault staying until closed; (d) an empty list is one centred line
  of what and how, with a button where the how is one action; (e) presets are one part with two
  options a project picks: applying at once with Undo (the theme's), or kept with Save — an
  unsaved bar with *Save*, *Save as new*, *Discard* — for values tuned together and tried live
  (Vc); (f) a reset for a group only where the group has a default of its own (Vc calibrated);
  S's whole-screen *Reset to defaults* goes; (g) a page of figures' large number may be in its
  chart's colour where it has one (P), else the accent; (h) the selection bar keeps the kit's
  order (count, actions, × last), and its actions no longer repeat the count (*Delete*, not
  *Delete 5 entries*) — the change to *Words* is for the bar alone, a question's button still
  names it; (i) the search field has two shapes, pill (M) or field, one behaviour, the kit's (Esc
  leaves, the text kept; grey focus, as every field — proposed, unless the owner wants M's accent
  on the pill); (j) real links, as the rule — M moves; (k) a list's count in its heading is an
  option per list; (l) pills for one of as many short choices as fit a line at the narrowest
  width, a menu past that (M's six status pills stay); (m) the chosen mark is grey where one of
  them is chosen (segmented) and the accent where several may be (chips); the pills' widths are
  the project's pick — one width, or each its word's (M's library); (n) a list may take a *large
  result* kind for browsing, with several lines of facts and links under the title (M's search
  page); ordinary rows keep at most one grey line; (o) a setting may also stand where it is used,
  the same control on the same value, and still lives in Settings; (p) removing several at once
  asks inside the selection bar (*Remove 5 series? · Remove · Cancel*), no dialog — `kit.html`'s
  bar deletes unasked today, against the rule; (q) picking the current sort in a sort menu again
  turns it round; (r) × also means taking a thing out of a set without destroying it (a chip, a
  queue entry), the bin destroying; chevron-up *move to the front / do next* joins the table;
  leaves-the-app stays `external-link`; (s) negatives with the true minus sign "−"; percent in
  English form, *85%*; (t) taken into the house: a late answer never paints over a newer one (N);
  a list's place survives the app's lock (P); a row opening in place leaves the row clicked where
  it is on screen (Vc); (u) a control answers only on itself and its own words, never on the
  space around them — a switch's or tick box's words toggle it, on Android the whole setting row;
  a field's caption does not focus the field (it stays its label for a screen reader); (v) a
  chart palette waits for a second app that charts (P's own until then); (w) an editor of a
  record saves (× and *Save*, *Delete* at its foot, a question on leaving unsaved); a setting
  never does.
- **Written into `INTERFACE.md`** (round 2, 2026-11-05): (a)–(w) as rules, and *What each part
  may vary* — the options per part and the new parts and patterns agreed for H2. The file now
  runs ahead of the kit: no *Changes* entry yet; H2 is written, tagged and pushed in round 7
  with the kit that builds it. Still to show on `kit.html` as each is built: the number field
  stepped by keys alone (no stepper buttons), the slider's mark at its default, the pill-shaped
  search field's grey focus.

**Built and agreed — parts (1) to (4):**
- **(1) The look** (807021a): `kit.css` § 1 tokens, type 11–34, space 4–48, radii, motion scaled
  by one setting; `theme.js` (eight presets, contrast floors), `theme-early.js`, `icons.js` from
  lucide-static 1.56.0 by `tools/icons.mjs`, `kit/theme-table.json` (the Android kit must match
  it), `checks/browser.mjs`.
- **(2) The controls**: `kit.css` § 2, `controls.js` (`hk-segmented`, `hk-chips`, `hk-switch`,
  `hk-fit`, `hk-cycle`, `hk-slider`, `hk-field`, `hk-ring`, `hk-color`, `hk-reset`, `hk-sort`),
  `tooltip.js`. The alignment rule (a text's middle is its capitals' middle; two sizes share a
  baseline; a text with a sign beside it is placed by its letters) in `checks/align.mjs`, its
  faults in `tests/align-faults.html`; the reset arrow on every setting off its default. A field
  with focus has a grey border.
- **(3) The layers** (49dc711 and after): `layers.js` — one stack; Esc, Back, a click outside or
  `data-close` closes the topmost alone; focus back to the opener, quiet after the pointer;
  `hk-menu`, `hk-popover`, `.hk-dialog`; `scrollbar.js` `hk-scrollbar`. *Rename…* puts the caret
  at the end.
- **(4) The list** (d0c68b6 … ec1ae80): `picks.js` `hk-picks` (click; Shift-click does to the run
  what the last click did, a plain click with none before it or after another Shift-click; a drag
  picks or gives back a run, the list scrolling at its edges; Ctrl+A / Esc on the `main` list;
  `value` from a script and rows hidden or removed change the picks quietly) and
  `hk-selection-bar` (floating at the window's foot, counts in `hk-fit`, × leaves). Tick boxes
  faint at rest, in full on hover, keyboard focus or once one is ticked. From Manhwara's library:
  a line at each row's top (none under the last), the head row 40 px with small, capital, faint
  names, a name that sorts (`hk-sort`, ⌄ / ⌃ signs `sorted`, `sorted-reverse`). Two kinds: on the
  page (rounded rows, the hover a surface, 64 px) and in a box (`.hk-scroll`, 12 px corners, its
  own ground, square rows, the faint-ink hover, 44 px; the wheel moves it by whole rows,
  `wheelByRows` / `glideTo`, checked against the owner's recorded wheel). The search field's ×
  and Esc; the list's top (heading with count, search, chips, *Clear filters*); the empty state.
  `kit.html`: the library on the page, a series' chapters in a box, an empty list.

**How the kit is built, for every part to come:** a control's state is in its ARIA attributes
and the styles read only those; an element with behaviour is `hk-*`, no shadow DOM, `display:
inline-flex` or block; a greyed action is `aria-disabled` with a `data-tip` saying why; events are
`change` / `input` / `confirm` / `leave` (and `sort`) with `detail.value`, said only for the
owner's acts. Each part gets a section on `kit/kit.html` and checks in a `kit/web/test/*.test.mjs`
that starts its own server; a new check is seen to fail on a planted fault before it is trusted.
A complaint about feel is measured before it is fixed (rule 13): the wheel was recorded in the
owner's Chrome by a small server serving `kit/` with a logger added to `kit.html`.

**To run:** `node kit/web/test/theme.test.mjs`, `controls.test.mjs`, `layers.test.mjs`,
`catalogue.test.mjs` (no browser),
`list.test.mjs`, `configurator.test.mjs` (in `kit/web/test/`; the first four check
`web/test/fixture.html`, the old `kit.html`), `bash tests/tooling.sh`, `node checks/align.mjs <url>`;
`kit.html` for the owner: `node kit/web/tools/serve.mjs` → http://localhost:5178/kit.html. A
machine with no global git identity commits with `git -c user.name=… -c user.email=… commit`,
the owner's GitHub name and no-reply address. A here-doc through the shell fails on long blocks:
write files with the editor tools.

The kit and its checks need Node 22 or later (the built-in `WebSocket`) and Chrome
(`CHROME` where it is not in its Windows place); no `npm install`. Manhwara's `web/dist` is not
in git: built in `Manhwara/web` with `npm ci` and `npm run build`, then served read-only.

**Build:** green with the picture at a row's start as Manhwara measures (2026-11-05; its checks seen to fail, 13 of
13) and with the groups (each of their checks seen to fail on its own planted fault, 4 of 4), as after the second pass: `theme`, `controls`, `layers` and `list`
suites all passed, `bash tests/tooling.sh` all checks pass; each new check seen to fail on its
own planted fault (by a script putting each file back; `controls.js` has CRLF line ends, so a
planted text is matched within one line). Pushed to `main` 2026-11-06, ahead of the `H2` tag
(the owner's word, to carry the work to another device); the tag still comes in round 7.
**Green again on the new device (2026-11-06):** `tooling.sh` all checks pass; `theme` (13
cases, 1715 palettes), `controls`, `layers` and `list` all passed; `kit.html` served by
`serve.mjs` and Manhwara's `web/dist/index.html` (opened as a file) both load in headless Chrome
with no page errors. The Android tools for kit session 2 (adb, an emulator, the phone over
wireless adb) not checked on this device yet: Android Studio and its SDK folder are installed.
**Green with batch (1) (2026-11-06, not pushed):** `list` 145 checks all passed, 30 of them new,
each seen to fail on its own planted fault (28 planted, by a script putting each file back; the
two alignment audits are the check's own); `theme`, `controls`, `layers` all passed;
`tooling.sh` all checks pass; `checks/align.mjs` 0 off on `kit.html`. One suite run takes about
two minutes, so a run of every planted fault about an hour: run it in the background.
**Green with the screen title at 26 / 650 (2026-11-06):** its new check in `list`
(the Library heading 26 px weight 650, the pills 24 after it) seen to fail at 20 / 700 first;
`list`, `controls`, `layers`, `theme` all passed; `tooling.sh` all pass; `checks/align.mjs` 335
pairs, 0 off on `kit.html`.

**The audit of every project (round 1, done 2026-11-05, read-only, one agent each)** — M
Manhwara (`web/src/`), N Novara (`novara/web/`), Vc Vocara (its HTML prototype in `concept/`;
Tauri not chosen yet), and on Android S Sonora, P Prospera and Vt Ventura (Ventura is Android
too). No project has an open **For the house interface:** entry. **Sorted by the owner's word
(2026-11-05): reuse first** — a project's way is not copied into the kit; each need is
*covered* (an existing part or rule does it: the project moves, in its own H2 round), an
*option* or a *part* (only where nothing in the house does it, designed once for all), or the
project's *own*. Proposals for round 2 in brackets.

- **(1) The look.** *Covered, the projects move:* Lucide in place of Material (Vc S P Vt) and
  hand-drawn icons (N); own palettes and radii (N blue-tinted base, Vc, P surface steps 0.04…,
  Vt 28/16); faults amber, red only for destroying (S P Vt use Material red; Vt draws "not sure"
  in the accent); English number form whatever the phone's language (S P Vt; N lacks the
  thousands comma); figures of one width (Vt clock, P); the accent only to act on (N's headings);
  every app has the themes and Animations (N Vc Vt have none; Vt's Slow ×1.75, the kit's ×1.6);
  the eight presets the owner keeps — OLED Black and the Custom slot of M S P go, an own preset
  does it (Vt and Vc's STATUS say "nine shipped": stale). Icon clashes, to move: bell for system
  sounds (Vc; bell = needs you), `Refresh` for reset (Vt P; reset is `rotate-ccw`), × to cancel a
  job (N; × = close). Vt's word *Look* means the map's look — Vt's own wording to change. The
  engine-drawn overlays of Vc read the tokens from `kit/theme-table.json` (covered).
  *Option:* the icon table gains every meaning in use: M's (star, bookmark, book, play/pause,
  library, account, folder, keyboard, the views, upload, pin, heart, flag, chat), microphone,
  mic off, volume, mute, mixer, push-to-talk (Vc), pause / resume / cancel a job, already on disk
  (N), map, journal, statistics, route, fog, tree, record / stop, centre on me, the activities,
  permissions (Vt), reports, accounts, bank, category, recurring, prices, backup / restore (P),
  animations (Vt P). *Words:* the true minus sign "−" (Vc) [add]; "85 %" (Vc) [English: 85%].
  *To decide:* a chart palette (P, four hues held to 4.5:1) and a green for money in [P's own
  until a second app charts]; the one large number in the accent, or each figure in its chart's
  colour (P) [accent, as the rule].
- **(2) The controls.** *Covered:* tick boxes for settings → switch in a setting row (N); native
  selects → menu (N); chips for one of two to four → segmented, five or more → menu (Vc S P Vt;
  P's own rule "chips when every choice fits a line" yields to the house rule); the reset arrow on
  every setting, not only sliders (S Vt N; N's always-shown *Reset to the default*); one filled
  button per screen (N three, Vt one per Permissions row); greyed with a reason, never hidden or
  answered by a toast (N, S's master switch hiding, Vt's Fog and Trees); a field's error on its
  own line with room kept and its button greyed till right (N inline, S validates on Save, Vt's
  hex line); tooltips from `tooltip.js` (N `title`); answer lines (S radio buttons, Vc's ✓ rows);
  a cycle button (Vt's ScopePill); the Android slider moving by distance (S's page scrubber);
  `hk-search` (N, P). A value from context as the default (Vc calibrated) is `hk-reset` as is.
  *Options:* a number field with its unit, ↑/↓ steps, clamped (N delay, Vc) [steppers as keys,
  no buttons — to show]; a multi-line field and a monospace one (N); a slider's words at its ends
  and a value written as a word (Vc) [add]; a mark on the track at the default (Vc) [to show];
  swatches in chips or pills (M, S highlight row); an own answer typed in place (M answer lines,
  S's "Custom…" chip); a busy icon button, its icon turning (P fetch); the full text of a cut
  cell in a tooltip (N). *Parts:* the badge (M N Vc S P), the notice bar (M Vc S Vt; N's job
  strip is a notice bar with progress, and must not push the page down), the toast / snackbar
  with Undo (rule exists, part missing; M has one; N S P Vt Vc have no Undo anywhere), reorder
  by dragging a handle with ↑/↓ keys (S P, Vc's buttons), the key editor (M key caps with slots,
  Vc one combination, *Press keys…*, taken from where it was) [one design for both],
  presets as a part (the theme's model: N's profiles, Vc's presets) [to decide: apply at once,
  as the house, or Vc's *unsaved* bar with Save]. *Own:* Vc's level meter and EQ curve, P's day
  field with calendar and amount field [a part when a second app needs a date], S's press-and-
  hold play, Vt's colour matrix and coloured switches, N's path field.
- **(3) The layers.** *Covered:* Undo in place of asking first, asking only where Undo cannot
  reach, the button naming it (*Delete 3 trips*) — N deletes from disk unasked, Vt P S ask for
  one, Vc's *Forget all*; one stack (Vt's hand-made Back handlers, P's sheet replacing a sheet);
  a bottom sheet for a question or menu of actions on Android (Vt dialogs, S dropdowns); the main
  action last (P); a picker is the list (Vc's bare menu of programs, P's own picker screen);
  `hk-scrollbar` (N's manifest argues against an overlay bar; Vc webkit rules). *Options:* a
  menu item with a detail or count at its end (Vc S); a dialog's title with ×, and its widths
  (Vc). *Own:* Vc's tray and its menus (submenus, switch and slider rows, a state head), its
  overlays and desktop notifications; Vt's floating map cards, map buttons and a map filter that
  leaves the map usable. For kit session 2: a sheet holding a scrolling list (S `SheetScroll`).
- **(4) The list.** *Covered:* the list's top where the list has use for it (S P Vt have none;
  Vt's backlog wants search later); `hk-picks` (N: no Shift, drag or Ctrl+A, and its pick-all
  takes hidden rows); the selection bar at the foot (S at the top); the head row (N, Vc's
  sentence case); a status icon in place of a footnote (N); a tick box never for a row's own
  state (S volumes); rows of one height (Vt P); the count in a section label (Vc) is the heading
  with count. *Options:* groups with headings — status (S), days *Today / Yesterday* (Vt P), each
  with pick-all (M) — four apps; a leading picture (M thumbnail, S cover, P letter circle); cards
  and a cover grid with a view switch (M; S three sizes) with badges on covers (S); a bar in a row
  (S progress, Vt share); a switch in a row, the row faint while off (S P); controls in columns
  (Vc mixer); N's picks that are an answer (the chapters of the book): a pick menu on the head
  row (*All · None · Invert · New since last export · Not cached*) [the selection bar's action
  *Build* stays N's own]; thousands of rows staying fast (N, `content-visibility`) [a check];
  keeping the last rows faint while a query runs again (M P), loading placeholders (M). *Own:* N's
  selection expression, P's *Load older*, Vc's master row, Vt's *Clean up trips* row (a notice).
- **(5) The rail and navigation.** *Covered:* the narrow rail (N top tabs; Vc already has it; M
  a top bar — the rail decided before); Back, Forward and a reload keep tab and scroll (N loses
  the novel on reload; Vt's Journal its scroll); Android's tabs at the foot (S Vt P fit). *Parts
  (planned):* the bell with its list of cards each with a button (M, P), the global search (M).
  *Options:* a state button at the rail's foot (Vc: *Mic on / Muted / Talking*); the rail away on
  a page of steps (Vc); Android's add button (S P FAB) [kit session 2]. *Own:* Vc's tray, its own
  title bar.
- **(6) The screen patterns.** *Covered:* no help paragraphs or footnotes (N Vc Vt); every
  setting in Settings, applying at once, no Save (N keeps them on the build form behind a
  profile's Save); settings sections down the left on the desktop (M Vc; INTERFACE says "tabs":
  the same, said plainly in round 2); tabs or segmented, not chips, for a screen's sections (S
  Stats and reader sheets, Vt Journal). *Patterns (planned):* the page of steps — numbered steps
  beside, ✓ done, – skipped, a foot with Back, Skip and Continue, steps in any order where they
  allow it (Vc setup and calibration, S onboarding, M); the editor — × and Save, Delete at the
  foot, a question on leaving unsaved (Vt pins, P bookings) [to decide: an editor of a record
  saves; a setting never does]; the detail screen (M, N's novel header); the page of figures —
  the tile (S P Vt) and the ranked bar (S P), which INTERFACE names and the kit lacks; the theme
  picker as small cards (M S P; S draws a small reading page). *Options:* a stepper *‹ title ›*
  (Vt *‹ Week ›*, P *‹ 3 of 12 ›*), a bar against a limit that turns red past it (P). *Own:* the
  Permissions screen (Vt), the full-screen picture viewer (S Vt) [kit session 2 if both keep
  it], N's title and cleaning previews, P's chart and cards.
- **To decide, differences across the projects** (Manhwara's way the default proposal):
  M's own list stands (bar "N selected · Clear" first, chosen mark grey, segmented pills each
  their own width, the search pill with accent focus, Esc empties, a setting repeated outside
  Settings, buttons not links, several grey lines, no count in the Library heading, × to remove,
  share for leaves-app, chevrons for order, Remove asking inside the bar, picking the sort again
  turns it round); and across all:
  1. **The chosen item in a menu**: M shaded, no tick; P's rule colour only, no tick or bold; Vc
     accent, no tick; S a trailing ✓; the kit a tick in its own slot [M].
  2. **Rows that unfold** in a list (M Downloads, Vc signal chain and programs, Vt activity
     chooser) against *nothing unfolds* [allow as an option, Vc's way of keeping the scroll still].
  3. **The toast**: M at the top, gone after 2.4 s / 6 s; INTERFACE and P at the foot; N keeps a
     fault until dismissed, several lines [M's place; a fault stays until dismissed].
  4. **The empty list**: M and Vt one centred line; S centred with a button; P one grey line to
     the left; Vc a faint *None*; the kit what and how, to the left [M's centred line saying what
     and how, with S's button where the how is one action].
  5. **Presets that save** (Vc's unsaved bar) or apply at once (the house) — see (2).
  6. **A reset for a whole group or screen** (S *Reset to defaults*, Vc *Reset to calibrated
     values*) beside the per-setting arrows [decline: the arrows do it one by one, a group reset
     only where a group has a default of its own, as Vc's calibration].
  7. **The slider's typed value on Android** in a dialog (S Vt) or in place [kit session 2].
- **For kit session 2, candidates (Android):** the theme engine (S `domain/theme/AppTheme.kt`,
  P `paletteOf`/`ensureContrast`, Vt `AppPalette` — check each against `theme-table.json`), the
  slider (S and Vt `SettingSlider`, the origin of the kit's slider rules), animations (S Vt
  `LocalAnimations`), the colour field and sheet (S P Vt, after the hue-at-grey and error-line
  fixes), sheets (S `SheetScroll`, P `SheetHost` given a stack), settings rows (S Vt P
  `SwitchRow`, `HubRow`), P `EditorScreen`, `ReorderableColumn`, `CalendarSheet`, `keepsSwipe`,
  S `ProgressBar` and `RankBar`, Vt and S `StatTile`, S `OnboardingOverlay`.
- **Worth taking into the house:** N takes captions out of the pointer's path so only the control
  answers a click; N lets no late preview paint over a newer one (a stale answer is dropped); P
  keeps a list's place across the lock; Vc keeps the page still while a row opens.

**Not yet confirmed by the owner:** the list as it stands on `kit.html` (the third round, (a)–(d)
from Manhwara's library, the swapped lists) — the owner confirmed the wheel only; rows a filter
hides or the app removes leave the picks without a `change` event.

**Open questions:** Android's way to pick every row (kit session 2). ARIA table roles for lists
with columns: recommended later, when an app needs a screen reader (`hk-sort` already carries
`role="columnheader"` and `aria-sort`).

**In flight:** nothing half-done in the files. **Left on disk:** Manhwara's built
`web/dist` (outside git; `npm ci` and `npm run build` in `Manhwara/web` make it again), which
batch (1) measures.

**Round 3, begun 2026-11-05 (35e42bc):** `kit.html` follows the round 2 rules it broke — the
search field a pill (`.hk-pill`) and in the library's head row beside *Title*
(`.hk-head-cell`; the head row 52, the field 36); the selection bar's Delete without the count,
asking inside the bar (`data-ask` / `data-ask-one` on the action; the bar says `confirm` with
the button's `value`; Esc, Cancel or the picks changing leave it; the bar keeps its width;
focus back on the list, `keepFocus()`, when the bar goes); a menu's current item shaded, no
tick; the chosen pill grey, `.hk-own-widths`; the empty list one centred line; a field's caption
names it (`aria-labelledby`) without taking the caret. An app listening for the list's `change`
checks `e.target`: the head row's search field says `change` too. Each new check seen to fail
on its own planted fault (13 of 13). **Seen by the owner 2026-11-05:** the rest looks good
(the bar's question in the house order *Cancel · Delete*, the pill's grey focus — both shown,
neither objected to), with three changes asked for, made 2026-11-05 (4a1c783), then corrected
by the owner (*second pass* below):
1. **The search field's ×** empties it and changes nothing else: a field with focus keeps it, one
   without stays without (a press on the × takes no focus: `mousedown` prevented); pressed from
   the keys (`e.detail === 0`, the × itself focused) it puts focus in the field, rather than lose
   it with the ×.
2. **The Filters panel** (Layers, confirmed by the owner as the one meant) fits what it holds:
   `kit.html`'s `.kp-panel` lost its `width: 300px`; a check measures the room at each side (the
   heading's letters, not its stretched box).
3. **The library's heading as Manhwara's:** *Library* and the status pills on one line
   (`.hk-list-top.hk-one-line`, the heading's box trimmed to its capitals by `text-box` so it
   centres on the pills' box); `hk-segmented.hk-own-widths` with *All* first and Manhwara's five
   statuses, each pill with its swatch (`.hk-swatch`, `--hk-swatch`) and its count of the rows
   the search leaves (`.hk-count`, room kept for `--hk-count-digits` figures so no pill moves
   as counts change); no count beside the heading, no *Clear filters* at the top (the empty
   line keeps its own). `INTERFACE.md` *What each part may vary* gains pills with a count and a
   swatch, and the heading with its filters on one line.
`checks/align.mjs` no longer pairs a layer fixed to the window with what flows in its parent
(the selection bar was taken for a line stacked under the one-line heading); its fine case in
`tests/align-faults.html`, seen flagged before the fix.

**Second pass, the owner's word (2026-11-05):** the × as in (1) above; **both pill looks**: the
joined row on one ground stays the default (it is Manhwara's own `.segmented`, in its settings),
and Manhwara's library pills apart are `.hk-segmented.hk-apart` (each its word's width, 34 px,
no ground under the row, only the chosen one with a ground and an edge, the hover a hairline
ground) — the library on `kit.html` uses them; with no ground, their words and the heading share
a baseline (`:has(> .hk-apart)`; Manhwara centres them, 2.2 px off by the house rule). Each new
check seen to fail on its own planted fault (5 of 5); every suite green, `tooling.sh` all pass.
**Decided:** grey is the default chosen mark for one of several; a project marks it in the
accent where that makes more sense (Manhwara's place picker) — in `INTERFACE.md` rule 3, with the
pills apart and **the place picker** (Manhwara's reader *Label position*, `PlacePicker` in its
`kit/controls.tsx`: six small screens, a mark where the label goes, the place's name in the
setting's label line; missed by the round 1 audit) as options. Neither built for the place
picker yet: it goes with round 4's smaller parts, beside the stacked setting row it needs.

**Manhwara's Sync questions against the kit (2026-11-05, read-only):** in the kit — the progress
bar, `hk-fit`, the search field, quiet buttons with previous / next, tick boxes, tooltips.
Agreed, not built — answer lines with a grey detail under the label, one in red, an own answer
typed in place, a grid of candidates (the kit's `hk-answer` is a choice that stays ticked with
its note at the end; M's act on a press), chips with a picture and a tick and with a swatch, the
number field in a sentence with a small *Set*, the toast with Undo, the notice bar (with its
warn form). Neither — the strip of covers as tabs with *kind · 3 of 12 · Previous · Next*, the
large cover beside the question, the AniList candidate (colour square, title, grey facts).
Against the rules, M to move — the empty page's long paragraph, Previous / Next greyed with no
reason. **Decided by the owner (2026-11-05), as recommended: no new parts** — the candidate is the agreed grid of
candidates (an answer line with a picture at its start), the large cover the planned detail
screen of part (6), Previous / Next the planned stepper (*‹ 3 of 12 ›*, Vt P too); the strip of
covers Manhwara's own until a second project shows a queue of pictures.

**The list's options, one at a time (round 3 goes on):**
- **Groups with headings, each with its own pick-all** — built 2026-11-05 (8cede3e), **seen and
  found good by the owner** the same day (the page also carrying the second pass: the × keeping
  focus as it was, the library's pills apart — no objection). From Manhwara's *New chapters* (`updates/Updates.tsx`: *New* and *Seen*, one picks set,
  one bar). A group is any element marked `data-pick-group` (`.hk-group`, `+ .hk-group` 24 apart);
  its heading line `.hk-group-head` — the tick box (`data-pick-all`) in the rows' box column, then
  `.hk-group-title` (the heading and a grey line of facts on one baseline), the group's own
  actions at the end. `picks.js`: a pick-all in a group picks or gives back that group's shown
  rows alone and shows that group's state; Shift, a drag and Ctrl+A run over the whole list. A
  pick-all with no row to pick (an empty group, or a search leaving none) is greyed, its tip
  *Nothing here to pick* unless the app gave its own (Manhwara hides it: against the rule).
  `kit.html`: a third list, *New chapters*, *Mark read* moving the picked to *Seen*, *Seen*'s
  *Clear* emptying it. `checks/align.mjs` judges a stacked pair only where neither runs across
  more than three quarters of the parent (a heading line with things at both ends over a centred
  empty line was taken for a pair off its axis); its fine case 6 in `tests/align-faults.html`,
  seen flagged before; `tooling.sh` now expects 13 pairs there.
- **A picture at a row's start** — first built 2026-11-05 (979ea1c) from Manhwara's code alone;
  the owner could not tell it was Manhwara's. **The owner's word (2026-11-05):** a part need not
  look exactly as Manhwara on `kit.html`, but **it must be possible to build Manhwara's look
  exactly with what the kit gives** — so each option is checked against Manhwara's own app,
  measured: its built web app (`Manhwara/web/dist`, prototype data) served read-only and
  screenshot / measured in headless Chrome by a scratch script (the library, the bell's *New
  chapters*, `#screen=updates`). Measured there and now in the kit: a cover 36 × 50, 6 px
  corners, no ground, no shadow, 8 px above and below (the row 67 with its line), 14 px to the
  title, the title 14 px weight 600, *New chapters*' grey line 13 px weight 400 (`.hk-secondary`,
  not `.hk-note`); the tick box 28 before the cover in Manhwara's library, 20 in *New chapters* —
  `--hk-tick-to-picture` on the list, 20 by default; the column's name and a group's heading
  over the picture. Prospera's letter as `EntriesScreen.kt`: 38 across, `--surface-high`, the
  letter 14 px weight 500 grey, 12 px to the title. The square thumbnail went, from the kit and
  `INTERFACE.md`: no project has one (the audit's "M thumbnail" was Manhwara's cover); the owner
  left it to me. `kit.html`'s library rows are now Manhwara's library row (cover and
  title alone; the status kept in `data-status` for the filter's check); *A letter at a row's
  start* shows the letters. Not taken: Manhwara's cover and title are one button opening the
  series, the title turning accent on hover (the rows open nothing on `kit.html` yet). **Seen
  by the owner with Manhwara's figures beside the kit's, 2026-11-05: good** (5f71422, 2f18188).

**Decided by the owner (2026-11-05):** the rest of round 3 goes **by Manhwara screen**, a few
options at a time, each batch shown to the owner as one screen judged against the real one — not
one option at a time. The batches (the screens to be confirmed when measured): (1) **Library** —
cards and the cover grid with the view switch, columns 24 apart and dropping out when narrow,
loading placeholders and the last rows kept faint; (2) **Downloads** — a bar in a row, rows
opening to sub-rows; (3) **the search page** — the large result, the facet filter menu, the typed
words marked, the sort menu with a direction button, chips with counts; (4) **from the other
projects** — a switch in a row, the row faint while off (S P), reorder by a handle or ↑ / ↓ (S P
Vc), the pick menu on the head row's tick box (N).

**Batch (1), Manhwara's library — built 2026-11-06, not yet seen by the owner.** Measured in
Manhwara's built app (its three views, Table, Banners and Covers, at 1400 and 1100 wide) and held
by the list suite's checks:
- **Columns** 24 apart (`--hk-column-gap`), the tick box keeping its own distance to what follows;
  **a column that drops out** (`.hk-drop` on its name and cells, the list's `--hk-columns-narrow`)
  where the list is narrower than 1000 px, by a container query (Manhwara drops at a 1150 window,
  a 1094 list; with H2's rail about the same window).
- **The view switch**, `hk-segmented.hk-icons` (34 × 30, icons 18, its aria-label its tooltip —
  `tooltip.js` reads it) at the end of the heading's line (`.hk-end`), on the pills' middle.
  Three icons in `INTERFACE.md`'s table and `icons.js`: `view-rows` (`list`), `view-cards`
  (`image`), `view-covers` (`layout-grid`), by `tools/icons.mjs` from lucide-static 1.56.0.
- **Cards** (`.hk-card-list` of `.hk-card`, Manhwara's Banners): 116 high, 10 apart, 8 under the
  head row; the tick box 16 inside, half seen at rest; the picture 64 × 90, 9 px corners, a
  shadow, 16 after the box; the title 18 after it, 16 px weight 650 (the owner's word), two lines at most; a grey
  line 6 under; `.hk-card-art`, the cover blurred and dimmed behind; picked, an accent edge.
- **The cover grid** (`.hk-cover-grid` of `.hk-cover-card`): 176 px or more a column, 26 / 20
  apart; the cover 5 : 7, 12 px corners, a shadow; its tick box on it 8 in, unseen until the
  pointer is over it or one is picked; picked, an accent ring 2 outside; `.hk-corner` for a badge
  (top right, 8 in) or a sign (`.hk-bottom`); the title 8 under, two lines' room kept.
- **The badge** (`.hk-badge`, Manhwara's `.new-count`): 22 high, the accent's tint; on a cover
  the accent itself. Moved in `INTERFACE.md` from "still to be built" to built.
- **The sort menu**: `hk-menu` with `order` (`layers.js`) — a pick sorts in the item's own order
  (`data-first`), the current one picked again turns round, `sort` said for every pick; its
  button `.hk-sort-menu` (`hk-fit` and `.hk-sort-sign`) stands at the head row's end over cards
  and covers, in place of the column names. A head row with the search puts its texts on one
  baseline (8 above and below the field); a name's words give its baseline, never its sign.
- **While loading**: `.hk-waiting`, the row, card or cover card itself left blank, one block on
  the low surface — exact at every width, where Manhwara's fixed 5 : 8.4 block moves the page
  when the covers come; `aria-busy` on what holds the rows keeps them, faint (0.5).
- `kit.html`: the library's three views (the view kept in localStorage), a Status column,
  *Popular this week* for loading. `checks/align.mjs` judges a thing against what stands beside
  it, not across a third (a box beside the smaller of two texts on one baseline): its fine case
  7 in `tests/align-faults.html`, seen flagged before; `tooling.sh` expects 14 pairs there.
**Decided by the owner (2026-11-06):** (a) the card's title is 16 px, on the type scale (the
heading's size), not Manhwara's 17 — Manhwara moves in its H2 round; (b) the joined pills keep the
kit's ground, the low surface with a faint edge (the switch 114 × 38), not Manhwara's dark wash
with no edge (112 × 36); (c) **a screen's title is Manhwara's, 26 px weight 650** (`--type-title`,
`.hk-title`; was 20 / 700) — every Manhwara screen's (Library, Downloads, New chapters, Settings,
Search, Sync questions; the series page's own 30 / 700), so every project's screen titles grow;
650 is off the kit's weights (400, 600, 700) by the owner's word, `--weight-title` (700) stays for
the figure, the badge and h1–h4. **For Manhwara's own H2 round:** under 1150 px
its Banners and Covers views lose the sort button (its narrow rule for the table's columns also
hides the toolbar's last cell); the kit's rule does not reach it. Not taken: Manhwara's own
controls in its cards and covers (the continue button with its bar, the status picker, the
rating box) — the bar in a row is batch (2); the cover and title as a button opening the series.

**Learnt 2026-11-06:** comparing `kit.html` with Manhwara by eye mixes real differences with the
demo's own (its sample covers glow brighter, its column is 1072 wide to Manhwara's 1344): the
owner saw "bigger banners" where the cards measured the same, while the real gap — the screen
title, 20 / 700 against Manhwara's 26 / 650 — had no check. Part-by-part checks prove the parts,
not a whole screen. Manhwara has three looks with a cover blurred behind: the library's Banners
(`.banner-card`, title 17 — the kit's cards), Home's *Continue reading* (`.continue-card`: 14
inside, cover 72 × 101, title 16, grey line 12, a continue button) and the series page's backdrop
(`.series-banner`, 420 high, no card).

**The configurator and the Manhwara rebuild — agreed by the owner (2026-11-06):**
- **`kit.html` becomes a configurator.** Its purpose: the owner's catalogue of every part and of
  the freedom each leaves a project, the place a look is agreed (`KIT.md` Step 4), and the
  kit's usage reference for project sessions (projects copy only `kit/web/`, never the page).
  Each part on a page of its own (a side navigation, in `INTERFACE.md`'s order of parts): the part
  live at its default; beside it every option the house allows as a control, grouped as in
  *What each part may vary* (for a list: kind, top, head row, rows, groups, columns, sort,
  filters, picks, loading, order); each option *built*, *agreed, not built yet* (greyed, naming
  its round) or *not here* (greyed with the reason, e.g. no columns on covers — the house's own
  rule); a line of what is **fixed** (no project changes it: the tick box's size, the focus ring,
  Shift-click, Esc …); the markup of exactly what is shown, to copy; a width handle on the stage
  (narrow behaviour, the container queries). A top bar for what the app's user sets: theme,
  animations, desktop or Android form. Three layers of a project's freedom shown apart: options
  (picked), content (free: words, how many pills, which columns and actions), fixed.
- **One catalogue behind it**, `kit/web/options.js`: every part and option — its name, how it is
  switched on (class, attribute or custom property), values, default, built or not, what it
  depends on, its line in `INTERFACE.md`. The page builds its controls from it; each part has a
  recipe, setup → markup, so what is shown and the markup printed are one. The state in the
  address (`kit.html#list?kind=cards&groups=on`): the owner can send what is on screen; checks
  open exact states. New checks from it: every option changes something visible (a dead option
  fails); every `hk-` class in `kit.css` belongs to an option or is marked internal (an unnamed
  option fails); `checks/align.mjs` swept over every option one at a time. Which projects use
  an option: **not shown, for now** (the owner's word).
- **The tests:** the current `kit.html` moves unchanged to `kit/web/test/fixture.html` and the
  four suites point there (one line each; 44 element ids in them would otherwise risk checks
  that find nothing and pass); the configurator is a new page. Checks may move onto configurator
  states later.
- **The Manhwara rebuild, separate from building the kit (the owner's idea):** a git worktree of
  Manhwara on a branch `house-kit` (Manhwara's `main` untouched; **Manhwara is not worked on in
  parallel**, the owner's word, so the branch need not chase `main`); the kit copied in word for
  word at a house-style commit, refreshed by a script as the kit changes, never edited there. An
  agent I start works there under Manhwara's own `CLAUDE.md`, one screen at a time, only on
  screens whose parts exist (the library now, Downloads after batch (2), …). Its rules: kit
  parts and the catalogue's options only, Manhwara's own only content, arrangement and the parts
  `INTERFACE.md` leaves to a project; **no CSS that changes a kit part's look** — where it would
  need one it stops and writes a gap; it learns the kit from the configurator and catalogue,
  not the kit's insides. Its report per screen: old and new at 1400 and 1100 wide, same data and
  theme, side by side and an overlay of the pixels that differ; every difference sorted as a
  decided move (which decision), not built yet (which round), a missing option, a kit bug,
  Manhwara's own, or unclear; what was awkward to use (custom elements in Preact — for Novara and
  Vocara later). I re-measure its claims, then give the owner a page with the pictures; the
  owner decides each (the kit changes, Manhwara moves, or the difference stays). At H2 the branch
  takes the tagged kit and merges: Manhwara's H2 round, mostly done.
- **An option is done** from now on when it is built, in the catalogue, in the configurator and
  checked.

**Still open from batch (1)** (asked 2026-11-06): (1) does the library look right in each view
beside Manhwara's, and (2) the card title's weight, Manhwara's 650 or the kit's 600 — **the owner
answers both after seeing the Manhwara rebuild report**. (3) answered: **push after every commit**
(the owner's word, 2026-11-06), after the pre-push search. (The fourth, one whole Manhwara screen
from kit parts, is answered by the rebuild.)

**The configurator, built 2026-11-06 (eb41a55 and the commit after it):**
- **The frame** (eb41a55): the old page is `kit/web/test/fixture.html`, unchanged but for its
  paths and an `?only=<section>&card=<heading start>` mode that hides the rest. `kit/kit.html` +
  `kit/configurator/app.js`: a top bar (the theme as a menu, sharing `house-kit.theme` with the
  stage both ways; animations; the form, Android greyed), the side navigation in `INTERFACE.md`'s
  order (agreed parts faint with their round), a page per part — its `INTERFACE.md` line, a stage
  (an iframe, so a width reaches media and container queries alike, and the selection bar floats
  at the stage's foot) at a width set by a handle (pointer, ←/→, Shift by 100; `w=` in the
  address, none at the full width), the options, *Content*, *Fixed*, the markup to copy. A part
  without a recipe frames its fixture section, marked *not yet configurable*; an agreed part says
  which round builds it.
- **The catalogue** `kit/web/options.js`: `groups`, `parts` (state, round, line, content, fixed,
  options, `fixture`), `valuesOf`, `isBuilt`, `whyNot` (an option's `needs`, its `why` one per
  option needed), `pickedOf` (the address read: unbuilt values and options not allowed with the
  others fall to their default). The list's options in full; the search became an option of its
  own (none · over the list · in the head row); the view switch needs the heading's one line (the
  only place it is built).
- **The list, configurable**: `kit/configurator/stage.html?part=list&…` draws a part from its
  recipe, `kit/configurator/recipes/list.js` (`markup(picked, { print })` — the printed markup
  names covers as files and cuts the rows to two a run — and `setup`, the app's side: search,
  pills or chips, sort by names or the menu, the view switch writing the rows again, Delete
  confirmed in the bar, *Load again* for the loading options); `kit/configurator/common.js` the
  sample library and `fillIcons`. On the side, each option is the kit's own control (a switch;
  pills where the values fit, else a menu; the reset arrow off the default; greyed with its
  reason). Its own app classes on the stage: `.app-status`, `.app-card-end`.
- **A kit gap the sweep found**: over cards and covers with no search field, the head row's
  *Title* stood 1.2 px off the sort menu's baseline. `kit.css` now centres that row and trims the
  names' and the menu's boxes to their capitals (`text-box`), middles exact, baselines 0.7 apart.
- **`configurator.test.mjs`**: every built value of every list option, one at a time against the
  default (with what it needs), changes what the stage shows (element places, sizes and leaf
  words, not classes; *loading* after *Load again*, *drop* at 900 wide), with no page error and
  the alignment check at 0 off; the address in and out; the side's switch, its reset arrow and
  focus; the width reaching the container query and the keys. **Not built yet** of the concept
  (the class check is built, below): the
  configurator running `checks/align.mjs` over the kit.html page itself in a suite (it was 0 off
  by hand on #list, #pills, #place-picker); recipes for the other built parts (the badge, the
  pills and the search field have one).

**The owner's first look at `kit.html`, answered (2026-11-06):** fifteen points.
- **Fixed** (f31636c): the theme's button had no ⌄ (the top bar's icons were never drawn); a
  theme or the animations picked in the top bar or on a framed stage now reach the other (the
  fixture listens to the storage and to a message); a framed part's card fills the stage (in
  `?only=` the fixture's card grid is one column — at full width the pills had been one column
  of two, which is also why the box was larger at 685 px); the motion track is a block (it was
  inline, its box above the pills); a stage holding a menu, panel or dialog is at least 560 high
  (a panel had been cut off); the options scroll on their own beside the stage
  (`.kc-side-box`, the kit's `hk-scrollbar`); the picks option is *Tick boxes to pick rows, with
  the selection bar*. In the kit: a field left by Esc loses focus, as the search field does;
  joined pills are never narrower than their words (`min-width: max-content`; they had been
  squeezed over each other); an empty search field gives the ×'s room to its placeholder.
- **Decided by the owner:** (1) a menu button's value stays at its start, Manhwara's way, ⌄ at
  the end; (13) **the reset arrow stands on its control's open side** — before a control set
  right, after one set left — now in `INTERFACE.md`, the catalogue and the configurator's side;
  (10) **a list's columns narrow in proportion** under 1000 px, each to its floor, the title with
  them: every list is a container, a column written `clamp(floor, width ÷ 10 cqi, width)`; the
  drop moved to under 700 px, where the sample's columns reach their floors (the floors 44 / 100
  / 84 and the 700 are this session's pick, the owner's to change); (12) **the head row's
  *none* is built**: a value of the catalogue may now need others (`whyNotValue`) — *none* needs
  groups or no picking (Manhwara's *New chapters*: each group's heading line holds its pick-all;
  `picks.js` finds a pick-all only inside the list) and the search not in the head row; the sort
  is then the menu over the list. `INTERFACE.md`'s *none, with pick-all in the heading line*
  reads so now.
- **Answered, no change:** (7) a part not yet configurable frames the checks' page as it is —
  the search field's card shows both shapes, its options a read-only list beside; with its
  recipe it shows one shape at a time, as the list does. Recipes for the search field and the
  pills would end that confusion soonest.
- **A flaky check:** `list`'s *wheel: the owner's recorded turns, replayed* failed once with and
  once without these changes (one rest at 419 or 420, not a row's edge), and passed on a rerun:
  timing in headless Chrome, to be made steady.

**The owner's second look, answered (2026-11-06):** two points, both left over from the first.
- **(3) The motion stage's box ran off its track to the left:** the track is a button with
  `all: unset` holding only an absolutely placed box, so it shrank to 0 wide and `100% − 40px`
  went to −24. The track is now `width: 100%`.
- **(9) The options moved with the page's scroll:** they started under the part's heading, 95 px
  below where they stick, and their box, sticky only inside the stage's grid, was pushed up 16 px
  under the top bar at the page's end. The part's heading and its `INTERFACE.md` line now stand
  in the stage's column, so the options start where they stick (24 under the top bar); the page
  ends 24 below them at 1100 and wider: the same place at any scroll.
- Both had passed their checks, which never moved the box and asked only for `top > 0`; the
  checks now click the track and scroll the page to the top, part way and the end, and failed on
  the old code (the track 16–16, the box −24–8; the options at 95, 16, −16) before passing.
- **The badge's tab showed no badge** (the owner's question): it framed the whole lists section
  of the checks' page, six lists 4,850 px tall, and the badge stood only on covers, a view not
  shown. The badge has a recipe now (`kit/configurator/recipes/badge.js`, no options): on a thing,
  a row's column of its own (Manhwara's *New chapters*), and on a cover's corner (its library);
  the catalogue says its content and what is fixed. A check finds both, each in its place and
  colour (it failed with no badge shown before the recipe). **Manhwara's two other looks of it,
  in the kit by the owner's word:** not options a project picks but rules of the part, as on a
  picture: grey once seen (`.hk-badge.seen`, which the app sets: an ended notification's count
  in *New chapters*), and in a button 18 high, 11 px, the button keeping its height (its
  *Continue*). `INTERFACE.md`, the catalogue and the badge's stage show both; a check holds them
  (failed without the CSS). Hiding the badge on *Continue* over a cover stays Manhwara's own.

**The pills and the search field configurable (2026-11-06, point 7 of the first look):**
`kit/configurator/recipes/pills.js` — one row on the stage, the sample library's statuses as
Manhwara's library shows them (*All* first; a swatch and a count where picked), with icons in
place of words the list's view switch (the content icons have); what the row said under it.
`recipes/search.js` — one field, its shape as picked, 300 wide (the app's width), the app's side
saying how many titles have the words. The catalogue now says what goes with what: widths need
the joined look and no icons (apart, each pill is its word's width; icon pills are 34 each), a
count and a swatch need words, icons are built only on the joined ground (the view switch); the
search field's content is written. `configurator.test.mjs`: the sweep over every option takes
in both parts and now sees each element's corners, ground and edge too (the search field's pill
shape changed only its corners: the sweep called it dead, seen failing); new checks — pills
apart greying their widths with the reason, choosing another pill moving nothing (three looks),
the search stage saying the typed words and its × emptying it with the focus kept. Each seen to
fail on its own planted fault (5 of 5, a scratch script putting each file back). The chips'
stage now holds the check that a framed part's card fills its stage (the pills had held it).
At the narrowest stage (320) the six joined pills of one width (609 wide) run past the stage,
the stage scrolling — the house rule's own case (as many as fit one line at the narrowest width,
past that a menu); apart, they wrap. **Seen by the owner 2026-11-06: looks good**, the narrow
case left as it is (c062bdc).

**The class check, built (2026-11-06):** `kit/web/test/catalogue.test.mjs`, static (kit.css and
the scripts read as text, no browser). Every class `kit.css` styles — 101 `hk-` ones and 11 bare
marks (`.primary`, `.seen`, `.away` …), comments, strings and `url()` left out — is named by an
option's `how`, a part's new `classes` (what a project writes for the part itself: its pieces
and the marks it sets on one, as `.primary` on a button) or the catalogue's new `internal` (29
classes the kit's scripts put in place, each with its script). Also: every class the catalogue
names is styled (a name left behind fails); each internal class is written, inside a string, by
the script it names, and claimed by no part; a part's classes once each. Nine planted faults
each caught (a scratch script putting the files back), and a comment and a `url()` seen to hold
no class. Sorting the 72 unnamed classes raised three questions; **answered (2026-11-06)**:
- **(a) `.hk-dialog.wide`, left to me:** removed. It was 720 wide, a width Manhwara has nowhere
  (its dialogs are 440, the kit's default too, and 560 for the keys); the dialog's *width*
  option stays *agreed, round 4*, built then from Manhwara's measured widths.
- **(b) The quiet button, into item 7 (the owner's word):** `INTERFACE.md` item 7 now names it.
  The owner saw *Clear filters* underlined under the pointer and *See all* behaving otherwise:
  in Manhwara, *Clear filters* is `.link-button` (accent, 14 px, 600, no ground, no inner space,
  underlined under the pointer), while the kit's `.quiet` had a ground under the pointer and the
  kit's own inner space. `.hk-button.quiet` is now Manhwara's look, keeping the button's height
  (a new `controls` check, failing on the old CSS); the catalogue says which button is which. The
  checks' page's example is *Clear filters* now, no longer *See all*. **Manhwara's *See all* is no
  quiet button**: it goes somewhere, and comes in three looks — at a home shelf's end
  (`.shelf-all`: muted words with ›, 32 high, a ground under the pointer), in the site search's
  section line (`.search-section-action`: 12 px, muted, 24 high, a ground under the pointer) and
  at the foot of the bell's list (`.notices-all`: full width, accent, 13 px 600, a hairline
  above). None is in the kit yet; the home screen is round 6, the bell round 5.
- **(c) `.hk-faint`, `.hk-input`, `.hk-bottom`, left to me:** all kept. `.hk-faint` is the type
  scale's faint ink beside `.hk-note` (Manhwara writes faint text in a dozen places);
  `.hk-input` styles a bare input for a framework that keeps its own (Preact's controlled inputs,
  for the rebuild); `.hk-bottom` is Manhwara's library's sync mark in a cover's corner. It goes on
  the covers stage when the rebuild needs it (it needs a *sync* icon the kit lacks).

**The owner's question: could the bell's list of new chapters (Manhwara's notification popup) be
built from the kit now?** Read from Manhwara's code (`web/src/kit/shell.tsx`, `kit.css`), not
measured. Most of it, not all. In the kit: the panel it opens in (`hk-popover`: room, Esc, focus
back), the scroll box, the badge (`+3` on a row), a cover at a row's start with a grey line under
the title, the empty list's one line, a switch in a setting row. Missing: the bell itself and its
count on the icon's corner (a badge on an icon button: the bell is round 5); a panel's heading
line with its count; a row whose end (the time over the badge) gives way under the pointer to a
round *Mark read* button; rounded rows in a box (the box kind has square rows, the faint-ink
hover); the foot's *See all*; the smaller type it uses (13 px setting, 11 px time). The panel,
the rows and the badge would carry it; the gaps are round 5's.

**The Manhwara worktree, set up (2026-11-06):** `../Manhwara-house-kit` (beside house-style, not
in `Projects`, so `check-shared.sh` does not take it for a tenth project), branch `house-kit`
from Manhwara's `main` at 23d691a, pushed and pushed after every commit (the owner works on more
than one device, 2026-11-06).
`kit/copy-kit.sh <folder>` (55ae76c) copies `kit/web/` without its tests into `web/house-kit/` and
stamps `web/house-kit.from` with the commit; it refuses an uncommitted `kit/web/`, a folder
without a stamp and a copy edited there (each seen). On the branch: d0aa030, the kit at 1221980.
Manhwara's `main` `web/dist` rebuilt from 23d691a as the old picture. An agent is rebuilding the
library there under the rules of the concept; its report goes to the session's scratchpad
(`rebuild/library/`), not into any repository.

**The library rebuilt (2026-11-06, `house-kit` bd2d6a1–c117d23, pushed):** all three views, the
head, pills, search, sort, picks and the bar from kit parts and options, no CSS of its own on a
kit part; Manhwara's own kept: the continue button, status picker, rating box, sync mark, the
bar's Set status and Rate. Build clean; `align.mjs` 0 off in 10 of 12 states (old: 1 off in all).
Re-measured by me: the head row under the top bar after a scroll, *Updated* dropping, the 11.7 px
shift, the `--motion` clash, the sort label (by the code), the card title (650 both sides, so
batch (1)'s (2) is settled). `copy-kit.sh` now stamps the kit's own last commit and leaves a
current copy alone (e5a10ec). **Shown to the owner as a page, `reviews/library-2026-11-06/index.html`
(opened from the disk; the agent's full report `report.md` beside it), with fourteen numbered
points, each with my recommendation:** (1) the library as a whole; (2) a sticky offset
for the head row (missing option); (3) the drop width per list (Manhwara ~1100, the kit 700);
(4) a row's opener, picture and title as one button; (5) `--motion` clash, Manhwara moves on the
branch, plus a check that no kit token is redefined; (6) the branch's theme handed to `theme.js`;
(7) the sort label of a later opener (kit bug, fix); (8) the picked cover's 1 px (kit bug, fix);
(9) the 16 gap under the heading; (10) the search field's look → Manhwara's; (11) tick edge, view
switch icons, bar count 700, Remove's red, row end padding → Manhwara's; (12) the empty line,
faint, one distance; (13) the bar's buttons wait for round 4's small button; (14) for Preact: a
`.d.ts`, the icon filler into the kit, load order, the bar's protocol and `.hk-faint` in the
catalogue, picks' string keys, a `change` when emptied from code.

**Rule 4 gains plain HTML pages (the owner's word, 2026-11-06):** a page for the owner — a
prototype, a review, a report — is a plain HTML file in the repository, opened from there, never
a page published on a hosting service (a Claude artifact included). In `templates/CLAUDE.md`
(aebb7a2) and carried word for word into all nine projects, each committed and pushed;
`check-shared.sh` shows all in sync. The library's review moved from an artifact (deleted) to
`reviews/library-2026-11-06/` (1510d52); README names `reviews/`.

**Handover (wind-down, 2026-11-06; the build since, in its *Built* line below).**
- **Build:** green; no kit code changed in that session. `kit/copy-kit.sh` new (its refusals seen);
  the `house-kit` branch builds clean (`npm run build` in its `web/`).
- **Done this session:** the worktree and `copy-kit.sh`; the library rebuilt on `house-kit`
  (bd2d6a1–c117d23); its main claims re-measured; the review page and report; rule 4 carried.
- **In flight:** nothing half-done. **Left on disk:** the worktree `../Manhwara-house-kit` (on
  another device: clone Manhwara, check out `house-kit`, `npm ci` in `web/`); Manhwara's `main`
  `web/dist` built as the old picture (git-ignored; rebuild with `npm run build` in its `web/`).
- **Answered (2026-11-06, a later session):** the owner asked to be asked only what is theirs to
  decide, and whether the rebuild came too early (most of Manhwara's screen pieces and its frame,
  icons included — the settings icon in the top bar — are not in the kit yet; only `Library.tsx`
  draws the kit's icons). **The rhythm, the owner's pick (a):** after each batch, the agent
  rebuilds only the Manhwara screen that batch was built for, and only once most of its parts
  exist (Downloads after batch (2)); the frame and its icons wait for round 5. **The fourteen
  points, left to me:** (1) the owner has no problem with the new version; (2) a sticky offset
  for the head row, an option on the list; (3) the drop width per list, an option (700 default,
  Manhwara about 1100); (4) a row's opener, picture and title as one link or button, a part of
  the row; (5) on the branch Manhwara takes the kit's `--motion` / `--ease`, and a check that no
  kit token is redefined; (6) the branch hands its theme to `theme.js`; (7) (8) kit bugs, fixed
  with checks; (9) the gap between the list's top and its head row 8 → 16 — on the kit's own
  ground: it was smaller than the gaps inside the top (12), so the top did not read as a group
  of its own; (10) the kit's search field stays (the owner's word); (11) all the kit's — the
  tick box faint at rest (agreed), the view switch's icons muted as the pills' words beside
  them, the bar's count 600 as a label beside buttons (700 is headings and large figures),
  Remove's red the theme's `--danger` under its contrast floors, the row's end 8 on the scale;
  (12) the empty line stays muted (it says what and how, to be read) at one distance in every
  view (the covers' 56 → 48, a kit bug); (13) round 4; (14) the Preact fixes as listed. The
  branch takes `main`'s rule-4 sentence by a merge.
- **Built (2026-11-06):** the answered points, in the kit (1d789c5) and on the branch.
  *Kit:* `--hk-head-top`; `.hk-drop-900` / `.hk-drop-1100` (the catalogue's *Where it drops out*;
  a container query cannot read a property, so steps); `a.hk-row-main` or a button as a row's
  opener, on covers the picture and title each (`:where`, so a cover title keeps its weight);
  `layers.js` fills an opener drawn after its menu (a document `MutationObserver`); the cover's
  tick box 9 down; the empty line one distance (the head's 8 over cards and covers only while
  one is shown); the list's top 16 above the head row. The catalogue's `use` (the list's keys,
  events, the bar's protocol, what a framework leaves to the kit; `.hk-faint` and the type
  classes; icons) and `loading`, both on the configurator's side; `fillIcons` in `icons.js`;
  `web/elements.d.ts`. One change from (14): **`hk-picks` emptied from a script still says no
  `change`** — the kit's rule (events only for the owner's acts, as an input's), now written in
  `use`; the branch empties its own state beside it. `INTERFACE.md`'s list options name the
  three new ones. *Check:* `checks/tokens.mjs <url> [<kit.css>]` (cd5737f): each kit token on
  the page against kit.css alone, compared as the browser reads them (a bundler rewrites quotes
  and colours); `tooling.sh` plants two and a clean page. New checks in `configurator` and
  `layers`, each seen to fail on its planted fault (8 of 8, a scratch script planting each in
  turn, running its suite and putting the file back; not kept). All suites pass (`layers` once failed with six suites run at once —
  the menu not open within 200 ms — and passed alone). *Branch* (3e6b495 merge of `main`;
  628f4d6 the kit at 1d789c5; d527ebb): Manhwara's `kit.css` defines no kit token again (its
  transitions `var(--motion) var(--ease)`), `applyTheme` paints `theme.js`'s palette (only
  `--art-dim`/`--art-fade` its own), the library uses the three options and drops the hidden
  sort button, `houseKit.tsx` types from `elements.d.ts` (which caught the menu's order typed
  as possibly *none*). Measured on its `dist`: tokens 0 again; `align.mjs` 0 off in all three
  views and with a cover picked (old: 10 a width); head row at 60 after a scroll; 16 under the
  top; the empty line 48 in every view; the menu says *Last read* after a switch; Updated gone
  in a 1044 list; Deep Purple's colours all the kit's; long cover titles cut at two lines.
- **First, before batch (2): private repositories, then where knowledge lives** (§ Next, its first
  entries), in the order at the top of § Now. Then batch (2).
- **Exact next step after that:** build round 3's batch (2) from its concept below (measured and worked
  out 2026-11-06, nothing built yet), then the agent rebuilds Manhwara's Downloads on the branch
  (the rhythm (a)). The Prospera line below stays for Prospera's session.

**Batch (2), Downloads — the concept, ready to build (2026-11-06).** Measured in Manhwara's built
app by `node kit/measure/manhwara-downloads.mjs <Manhwara folder> [width] [picture.png]` (its
`main` `web/dist`; the screen is `Downloads.tsx`, its CSS `.dl-*` in `web/src/kit/kit.css`). At
1400: a queue row 66 (67 with its line), padding 0 10, columns `32 1fr 220 80 80`, 20 apart; the
toggle a small icon button 32 (icon 18) 10 in, › (`next`) swapped for ⌄ (`down`), its label *Show
/ Hide its chapters*; the cover as the library's (36 × 50, 14 to the title, 600); the bar cell 220:
the bar 4 high on `--hairline-strong`, the accent, then 12 apart its count (*1 of 40*, 13 px muted,
figures of one width) in a room 76 wide set right, so the bar never changes length; the opened
row on `--surface-low`; under it, 4 below, its chapters in a scroll box of their own (radius 12,
`--surface-low`, at most 360 high, 52 in from the list's edge, 10 above the next row), chapter rows
42 high, padding 0 14 0 16, columns `140 1fr 80 32` (the name 600, a grey state with a 120 bar
where one is running, the size, ×), no line over the first; opening moved the row by 0.
- **`bar`** (Rows) becomes values *none · progress · share*: `.hk-row-bar` in a row's cell holds
  the kit's `.hk-progress` (`.halted` amber) or `.hk-rank` (nothing behind it, `width:
  calc(var(--value) * (100% − the count's room − 12px))`), then its figures
  `.hk-secondary.hk-figures`, 12 apart, in `--hk-bar-count` (76px by default) set right. The
  configurator's sample: the Read column becomes the bar cell (`clamp(140px, 22cqi, 220px)`),
  progress *57 of 120* (a total of chapters added to `common.js`'s library), a share the read
  count against the most read.
- **`sub-rows`** (Rows), needs kind *page* and picks *off* (the reason: built so far for a list
  that does not pick, as Manhwara's queue: the toggle stands where the tick box would). Markup: a
  `.hk-row-group` per row holding the `.hk-row` and its `.hk-sub-rows.hk-scroll` (its
  `.hk-scroll-area` > `.hk-list` with its own `--hk-columns`, and `hk-scrollbar`); the row's first
  cell `button.hk-icon-button.small.hk-row-toggle` with `aria-expanded`, `aria-controls`, its
  `aria-label` for the state it is in and `data-other-label` for the other; a row with nothing to
  open keeps the column with an empty cell. Kit (in `picks.js`, the list's script, a document
  click listener): a click turns `aria-expanded`, swaps the two labels, keeps the row's top where
  it was (scrolling back by any shift it can) and says `change` from the toggle, `detail.value`
  true when opened — an app that draws the sub-rows only when open draws them then; a framework
  setting `aria-expanded` itself after its render sets the same value. Styles only read
  `aria-expanded`: the sign (`next`) turned 90° under `--motion-quick`; the opened row on
  `--surface-low`; the box hidden while closed (`.hk-row-group:has(> .hk-row > .hk-row-toggle
  [aria-expanded="false"]) > .hk-sub-rows`); the box `max-height: var(--hk-sub-rows-height,
  360px)`, 4 above and 8 below (the kit's scale, not Manhwara's 10), starting at `calc(32px +
  the column gap)` from the row's start so the sub-rows' words start where the title (or the
  cover) does — Manhwara's box is at 52, its words 6 right of the cover; rows 44 as every box's
  (Manhwara 42); no line over the first sub-row; a sub-row's first cell in weight 600;
  `--hk-columns-narrow` and `--hk-head-top` reset on the box (they would come down from the outer
  list). The configurator: each series opens to its last chapters (*Chapter N*, *Read* / *New* /
  *Not read*, when); `setup`'s `show()` moves a row's `.hk-row-group`, not the row.
- **Checks** (`configurator.test.mjs`, each seen to fail on a planted fault): the sweep takes the
  new values by itself; the bar and its figures 12 apart, a count changing moves no bar, a share's
  length in proportion; the toggle opens and closes (`aria-expanded`, the label, the sign turned,
  `change` with true / false), the row's top unchanged and the rows below moved, the box 360 at
  most and scrolling, its words at the title's start, no line over its first row, the opened row
  on `--surface-low`; `checks/align.mjs` 0 off with both on. Then `INTERFACE.md`'s list options
  say both as built (the bar's figures in a room of their own; the › turning to ⌄, the row on a
  ground, its sub-rows in a box under the title), and the catalogue's `how` for each.
- **Left for the owner when shown:** the differences from Manhwara above (the box at the title's
  start, 8 below, rows 44, the sign turning rather than swapped), and Manhwara's 20 column gap
  (the kit offers 12 or 24; the sample uses 24).
- **Not yet confirmed by the owner:** the configurator's points still open above.
- **Open questions:** Prospera's `STATUS.md` says the owner tried its prototype on the phone "from
  the published page"; the owner says they did not use an artifact — Prospera's next session
  checks that line.

**Private repositories: the house side, then the other device, then the carry (decided
2026-11-06).** The owner's words: every repository is private, a public project would be a new
repository; this device was first used for coding on 2026-11-06, and nearly everything private
is on the other device, where the next session runs. Rule 4 rewritten (ce97d54–49c0935):
everything the project needs is committed, reduced to what the work uses; out of every file only
what is bound to one device, network or account, and a secret's value (it lives in the owner's
password manager, on every device). Thought through against this device (measured 2026-11-06),
decided by the owner:
- **Built here, in house-style** — **(b) the hook and its tests built (2a09c22)**; still to do,
  on either device: (a), the rest of (b) (`check-shared.sh` compares both hooks and drops the
  `DEVELOPMENT.md` line and its exit 2, with their tests; *Publishing* of
  `templates/DEVELOPMENT.md` names the hook instead of the command; `README.md`'s hook row and
  its line on a project's own pattern; `BOOTSTRAP.md` step 9 and `MIGRATE.md` copy both hooks;
  *Commits* names it), (c), (d), (e), and the STATUS template's *Left on disk* field, which rule
  4 now mostly empties: (a) rule 4 says three more things —
  what can be rebuilt or downloaded (dependencies, build output, a model) is committed as its
  recipe (name, version, source, checksum), not itself; a secret's value is never printed into
  a session (a transcript keeps it); giving anyone access to a repository hands them everything
  in it; (b) **a pre-commit hook** in `templates/githooks/`, shared word for word like
  commit-msg, replacing the pre-push command by hand: it searches the **added lines** (not whole
  files: the whole-file search showed six old lines in house-style and trains skipping its
  output) for a mail address, a path on a drive or in a home folder, a private network, an adb
  serial (Sonora's and Ventura's own line, lifted) and a token (Manhwara's own line, lifted), and
  refuses a file over 1 MB; it names the file and line and never prints the hit (a token would
  land in the transcript); a project's own patterns, its accepted texts and its accepted large
  files are in a committed list beside the hook, each with its reason; tested in
  `tests/tooling.sh` by real commits planting each fault; `check-shared.sh` compares the hook
  and its executable bit instead of the `DEVELOPMENT.md` line; (c) `COLLECT.md` lists every
  repository's visibility (`gh repo list --json name,visibility`) and names any not private to
  the owner — the rule rests on it; (d) **the folder layout is a house convention**, the same on
  every device — `C:\Coding\house-style`, `C:\Coding\Projects`, `C:\Coding\Specs` — so the
  prompts' paths are no device's own; it stands in `README.md` and the hook accepts it in
  house-style; (e) `templates/DEVELOPMENT.android.md`: the debug key committed, the build
  signing with it; (f) the start-of-session hook (point 4 below) also reports what this device
  has that never left it: commits not pushed, files uncommitted or untracked, a stash.
- **The older device (the one with `C:\Coding\Specs`), gone through with the owner
  (2026-11-06).** Every house repository was level with its remote; Ventura's throwaway branch
  `round19-own-street-names` deleted (the owner's word; Round 20 built it); `autofisher`, outside
  the house, left as it is (the owner's word). (1) The layout is as (d) says. (2) Its
  `~/.android/debug.keystore` (SHA-256 `B5:2D:A5:52…AA:4E`) signed every app on the phone
  (Prospera, Sonora and its test app, Ventura; `apksigner verify --print-certs` on each APK
  pulled with `adb pull`): **it is the key to commit** in each Android project as
  `app/debug.keystore` with the signing of (e) — copied from that device, the only one holding
  it. (3) The git-ignored folders are sorted **in the carry, per project, trimmed first and then
  saved** (the owner's word: what a project needs is clear only once it is trimmed) — so that
  carry runs on the older device. Found there: MacroManager `config.json` (the owner's macros,
  runtime state: stays); Prospera `/private/` (empty: the line goes); Vocara `tools/models/` (the
  1.2 MB model, decided: committed itself, `large`), `recordings/` 7.2 GB — `external/` 5.3 GB of
  public speech (ARCTIC, AIR: a recipe), `analysis/` 25 scripts (code: committed) and 500 MB of
  their output, `expander/`, `sweep/`, `dereverb-check/` and the derived takes (`.processed`,
  `.shiftN`, `.vN`: regenerable, not kept), and the owner's own takes (`Recording`, `Noisy*`,
  `voice-1`, `cough-1/2`, `breath-1`, raw and `.cable`, 70–110 MB: decided at the trimming);
  Manhwara `local/` 165 MB — `checks/` 28 headless checks its STATUS relies on (code:
  committed), `shots/` 80 MB of their pictures (not kept), two HARs 84 MB with `probe/`, `block/`
  and two reports (reduced to the requests used, tokens and cookies stripped), a test token (to
  the password manager, the file deleted). (4) `C:\Coding\Specs` is the private repository
  `Vyprex/Specs` (the owner's word), the house hooks in it. (5) Its status line is house-style's
  as committed in 309c9d7 (`tools/statusline.js`, later removed with `NEW_DEVICE.md`), the setting
  the same. (6) Its memories: 36 files — Prospera 8, Sonora 8, Ventura 10, Vocara 3, house-style
  3, `C:\Coding` 1, `C:\Coding\Projects` 2 (`jdtls.cmd` / `kotlin-lsp.cmd` wrappers in
  `~/.local/bin`, a kind for `DEVELOPMENT.windows.md`; PhoneOnPC, gone from disk: drop), and two
  outside the house (Fanfics, a repository of its own, clean and pushed; a Fire TV note) left
  alone as `autofisher` — sorted as point 5 below. (7) The password manager is there. (8) No
  other repository with work not pushed. The GitHub CLI installed there (`winget`), signed in.
- **Then carry into every project** (`COLLECT.md` step 6): rule 4 and *Commits* word for word;
  the pre-commit hook and its list (Manhwara's token line and Sonora's and Ventura's adb line go,
  lifted; Prospera's IBAN line and Sonora's others reconsidered under the new rule 4); each
  *Publishing* section; Manhwara's `DEVELOPMENT.md` "the repository may be published" lines.

**Documents trimmed to what they hold — a concept, to decide (the owner's word, 2026-11-06:
documents grow far too long far too fast; what the next sessions need is not needed for
ever).** Measured 2026-11-06, lines: house-style § Now 828; Vocara § Next 984, Manhwara 505,
Prospera 387, Sonora 381; Sonora § Done 665, Prospera 445; manifests up to 3016 (Sonora). The
template already says § Done is one line per Round and § Now is rewritten; nothing enforces
it, and nothing says when a decision, a measurement or a concept has done its work. The
cause: deleting feels like losing it, and nothing marks the end. The concept:
1. **Git is the archive; a document holds what its reader needs now.** Deleting is safe —
   every word stays in the history — so a text that has done its work is deleted, not kept
   "in case".
2. **Every kind of text has a home and an end**, written into the STATUS template: a decision
   goes to its standing home (the manifest; `INTERFACE.md` here) when it is decided and leaves
   § Now then — house-style's (a)–(w) stand in `INTERFACE.md` already and in § Now as well; a
   measurement or concept lives with its plan in § Next and is deleted when the plan is built
   (its results are in the manifest and the commit); a Round done is one line in § Done; the
   handover is replaced at each checkpoint, never added to.
3. **A budget the house checks**: § Now at most about 60 lines, each § Done entry one line;
   the start-of-session hook (where knowledge lives, point 4) reports a document over its
   budget, and the session trims it first; a wind-down trims as its last step.
4. **One trimming pass** in house-style and every project, each a commit of its own whose body
   says what went where.
5. **The manifests apart:** they describe the product and grow with it; each is read for
   paragraphs no longer true or only history, and one past a size may split by area with an
   index, read by part (rule 2's reasons kept findable).
**Decided by analysis (2026-11-06; the owner: such points are the session's to work out, not
to hand back).** A session reads § Now whole every time, the manifest by its headings, § Next
only when choosing, § Done never (*Start of session*) — so the cost is in § Now. (i) **Budgets:**
§ Now at most 80 lines (the healthy projects hold 12–75; 80 catches Manhwara's 220 and
house-style's 828); each § Done entry at most 3 lines; no struck-through text anywhere in
STATUS.md (a finished item is deleted; Prospera holds 14 and house-style 3); § Next has no
line budget — a spec for a coming Round may be long — but an entry ends when it is built
(rule 1 gains "and the plan is deleted"). (ii) **The check's place: the pre-commit hook, refusing,**
when STATUS.md is staged — a report is ignored (the template's one-line rule existed and § Done
reached 665), and a refusal comes when STATUS is being written and the context is there; tested
as every hook fault. (iii) **Manifests are not split:** they are read by headings already; the
trimming pass reads each for paragraphs no longer true or only history, and its headings must
name their content. Also decided: (a)'s recipe sentence — a downloaded thing is committed as
its recipe unless it is small or its source may vanish (Vocara's 1.27 MB model), then itself,
listed `large` with its reason.

**Where knowledge lives — before batch (2) (thought through 2026-11-06; nothing done yet;
three decisions wait on the owner).** Claude Code's auto memory
(`~/.claude/projects/<folder>/memory/`) is machine-local and per folder, while the owner works on
several devices; the only channel Claude Code documents across machines is what is committed
(`CLAUDE.md`, `.claude/settings.json`, `.claude/rules/`). Facts from Claude Code's docs
(code.claude.com/docs/en/memory, settings-reference, hooks), read 2026-11-06:
`"autoMemoryEnabled": false` in a project's committed `.claude/settings.json` turns auto memory off
on every machine (a machine's `settings.local.json` outranks it); `autoMemoryDirectory` takes only
an absolute or `~/` path (not into a repo portably); whether a `CLAUDE.md` line overrides auto
memory's own instructions is not documented — a rule alone is not enough, the setting is; a
`SessionStart` hook may be committed, runs after the folder's trust is accepted once per machine,
its stdout added as context (10,000 characters at most), under Git Bash on Windows (PowerShell
without it); `@` imports reach outside a repo but need the same folder layout on every machine
and an approval per project — the shared rules stay copied word for word.
**The design (to be drafted and shown before anything is written):**
1. **Auto memory off in every project and in house-style**, by the committed setting (Novara
   ignores all of `.claude/`: it ignores `settings.local.json` alone instead). Nothing collects
   on a device any more, so no rule has to catch it later; `templates/` gains the settings file,
   `check-shared.sh` compares it, `BOOTSTRAP.md` and `MIGRATE.md` put it in place. Measured, not
   assumed: a session started after it shows no memory section and writes no file.
2. **The homes of what is learnt, a shared rule.** About how the work is done, for every project:
   a candidate for the house, through the existing channel — `LESSONS.md` *Open* (the three
   criteria, decided by the owner, lifted and carried as every lesson); in a project, an entry in
   its § Next starting `**For the house rules:**` (as rule 14's *For the house interface:*), which
   `COLLECT.md` then also reads (a collection reads only commits and § Done today, so feedback
   given in a session and never committed was invisible to it). About one project: that
   project's documents. About one machine: written generically in `DEVELOPMENT.md` (as `CHROME`),
   never a machine's name (rule 4).
3. **A private home — answered (the owner's word, 2026-11-06):** every
   repository is private (all 14 measured with `gh repo list`), and a project made public would
   be a new repository — so the repositories themselves are the private home: house-style for
   what holds across projects, each project for its own. Rule 4 rewritten for it in the
   templates (see `LESSONS.md`, *Decided*, 2026-11-06); still out of every file: anything bound
   to one device, network or account (the pre-push search stays, by the owner's word) and
   secrets. **Everything the project needs is committed, reduced to what the work uses** (the
   owner's word, 2026-11-06): the size rule holds for every file, not for private material
   alone, and what the work does not need is not kept at all.
4. **Decided (2026-11-06, by analysis): a `SessionStart` hook** in every project's committed settings, saying only facts
   when something is off: the branch behind its remote (`git fetch`; quiet offline), auto
   memory files left on this device, and what this device has that never left it — commits not
   pushed on any branch, files uncommitted or untracked, a stash. It answers both holes of
   several devices: a session working on a stale clone, and work left behind on a device. Cost: a fetch at each start, the trust dialog once per machine and
   project; it arrives only with a pull, so the first pull on each device stays the owner's.
5. **This device's memories** as candidates under `LESSONS.md` *Open*, each with its proposed home
   (only house-style's folder holds any here): *pages are HTML files, not artifacts* — rule 4
   already, drop; *Manhwara leads, not copied* — house-style's own, in § Now already, drop; *push
   after every commit* (several devices), *plans as worked concepts*, *confirm an ambiguous target
   before changing it* — every project; and the owner's word of 2026-11-06: **say the better way
   unasked** — a session proposes the structural improvement it sees (the house interface came
   only when the owner asked for it), and checks what the house already has (`LESSONS.md`,
   `COLLECT.md`) before designing anew; and (2026-11-06) **a point analysis can settle is the
   session's to settle** — measured, reasoned, decided and said, never handed to the owner as a
   choice; the owner is asked only what is theirs (taste, direction, facts only they know). Then the memory files go.
   **The older device's 34 house memories** (listed in the entry on it above) are sorted the same
   way, on that device: each read whole, what is already in its project's documents or the house
   rules dropped, a lesson for every project a candidate under *Open*, a project's own fact into
   that project's documents in the carry; then those files go and auto memory is confirmed off.
6. **Separately, later: spending context with care** — measured on how sessions in the projects
   spend it, each habit's cost weighed (a part of a file read can miss what explains the code,
   rule 2; trimmed output hides what was not asked; a subagent's summary loses detail; § Now is
   the handover by rule) before any rule is proposed.

The plan to H2 and into every project, agreed in shape 2026-11-05 (one round gathered from all
projects, Manhwara's design leading). Each round is one session or more; each ends with § Now
rewritten and its work committed.

1. **Audit every other project's interface** — done 2026-11-05: the list per kit part in
   § Now, each need sorted as covered, option, part or own.
2. **Decide** — done 2026-11-05: the owner's decisions (a)–(w) in § Now, written into
   `INTERFACE.md` with *What each part may vary*.
3. **The configurator, then the list's options** (§ Now, *The configurator and the Manhwara
   rebuild*, agreed 2026-11-06): the configurator's frame and the list made configurable first;
   then Manhwara's library rebuilt from the kit in a worktree by an agent, its report to the
   owner; then batches (2)–(4), each followed by its Manhwara screen's rebuild. Rounds 4–6 each
   add their parts to the catalogue and the configurator. The list's options (finishes part (4); the rest by Manhwara screen, in the four batches
   of § Now): the search field in the head row first, then cards
   and a grid with a view switch, a toolbar head or none, groups each with pick-all, thumbnails,
   marked words, the column gap and narrow columns, a sort menu with a direction button, the
   facet filter menu, chips with counts — whichever round 2 kept, each on `kit.html` with checks.
4. **The smaller parts' options and the missing parts:** the small button, the stacked setting
   row, the answer lines, the selection bar's menu and field, the state line; the toast with Undo,
   the notice bar, badges, loading states, the key editor, the theme picker, the place picker;
   the icon table's new meanings. Manhwara's Sync questions page is the test of the answer lines,
   chips with pictures and the number field in a sentence (§ Now).
5. **Part (5), the rail and navigation:** the narrow rail, the bell, the global search,
   Back/Forward and a reload keeping each place's scroll (Manhwara's `places.ts`).
6. **Part (6), the screen patterns:** tabs, settings, a detail screen, a page of steps, the
   library and its views as the pattern the other lists follow.
7. **H2:** the house checks in `checks/` seen to fail in `tests/tooling.sh`; `INTERFACE.md`
   *Changes* H2; the tag; `check-shared.sh` compares a project's kit copy with the kit at its
   `H<n>` tag; the tag pushed (`main` is pushed already, 2026-11-06).
8. **Kit session 2 — the Android kit:** the web kit's Android form, moving towards Manhwara's
   design; the Compose module taken out of Sonora's `ui/components/` and theme, Prospera's
   `ui/Kit.kt` and Ventura's settings parts (the candidates in § Now), compared side by side on the emulator and `kit.html`; `kit/theme-table.json`
   matched; Android's way to pick every row.
9. **Every project rebuilt with H2** (`KIT.md` Step 5, a Round in each project's § Next):
   Manhwara first (*Bring the interface up to H2* — largely its `house-kit` branch from round 3,
   taking the tagged kit and merging), then the other web projects, then Sonora,
   Prospera and Ventura after kit session 2 — each towards Manhwara's design, and each taking the
   *covered* entries of the audit in § Now as its own list of what moves.

---

## Done

- **2026-11-05 — The fifth collection:** the house interface (H1), rule 14, `KIT.md`, rules 4,
  9, 10, 11 and the handover at about 200k, carried into all nine projects.
