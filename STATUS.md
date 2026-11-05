# house-style — Status

## Now

**Round:** kit session 1 — the web kit, desktop form (`KIT.md`), in flight since 2026-11-05;
wound down 2026-11-05 at the end of part (4). The rounds ahead are planned in § Next.

**Agreed by the owner (2026-11-05):**
- **Manhwara's design leads.** The owner likes it best: where projects differ, Manhwara's way is
  the default, and the other projects can and should move towards it. (Decided before, and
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
`list.test.mjs` (in `kit/web/test/`), `bash tests/tooling.sh`, `node checks/align.mjs <url>`;
`kit.html` for the owner: `node kit/web/tools/serve.mjs` → http://localhost:5178/kit.html. This
machine has no global git identity: commit with
`git -c user.name=Vyprex -c user.email=110845263+vyprex@users.noreply.github.com commit`. A
here-doc through the shell fails on long blocks: write files with the editor tools.

**Build:** green at ec1ae80 (2026-11-05): `theme.test.mjs` all passed, `controls.test.mjs` 42,
`layers.test.mjs` 66, `list.test.mjs` 87, `bash tests/tooling.sh` all checks pass. Not pushed:
the push goes with the `H2` tag.

**The Manhwara audit (2026-11-05, read-only, `Manhwara/web/src/`)** — what the kit cannot build
today; the first input of round 1 in § Next.
- **A, options parts lack.** The list: a search field in the head row beside the first column's
  name (head row 52 px, `Library.tsx:114,161,179`); cards and a cover grid with picking and a view
  switch; a head row that is only a toolbar; no head row, pick-all in the heading line; groups
  each with pick-all under one bar (`Updates.tsx:147-175`); a thumbnail in rows; typed words
  marked; column gap 24 not 12, a column dropping out when narrow; sort as a menu plus a direction
  button, or the direction button alone; a filter button opening a facet menu (counts, several
  ticked, two columns, its own ×); chips with counts or swatches, chips with a thumbnail and a
  tick. Smaller parts: a stacked setting row (label and value over the control); answer lines
  with a detail, danger, an own answer, a grid of candidates; a small button; a selection-bar
  action opening a menu upward or turning into a field (Rate); a state line beside a heading.
- **B, parts missing.** Toast with Undo (Manhwara has one, `App.tsx:116`), notice bar, badge or
  tag, loading placeholders and faded old results, a key editor and key caps, a theme picker and
  editor, icon meanings missing from the table (star, bookmark, book, play/pause, library,
  account, folder, keyboard, the views, upload, pin, heart, flag, chat). For part (5): the bell,
  global search, Back/Forward keeping scroll places. For part (6): tabs, a detail screen, a page
  of steps.
- **C, Manhwara's own.** Continue button, blurred covers, Asura's facts, Latest on Asura,
  comments, download-queue details, the AniList panel; with the reader, read and sync marks (the
  chapter list's read trail), status pill, shelf, score, place picker decided before.
- **D, differences for the owner** (Manhwara's way now the default proposal): Downloads rows
  unfold in the list; the status filter one of six as pills; Remove asks inside the bar; the bar
  "N selected · Clear" first; the chosen mark grey, not accent; segmented pills each their own
  width; a menu's current item shaded, no tick, picking the sort again turns it round; the
  search field's Esc empties it, pill-shaped, accent focus; the toast at the top; a setting
  repeated outside Settings; navigation by buttons, not links; several grey lines in search
  results; an empty list as one centred line; no count in the Library heading; icons against the
  table (× to remove, share for leaves-app, chevrons for order).

**Not yet confirmed by the owner:** the list as it stands on `kit.html` (the third round, (a)–(d)
from Manhwara's library, the swapped lists) — the owner confirmed the wheel only; rows a filter
hides or the app removes leave the picks without a `change` event.

**Open questions:** Android's way to pick every row (kit session 2). ARIA table roles for lists
with columns: recommended later, when an app needs a screen reader (`hk-sort` already carries
`role="columnheader"` and `aria-sort`).

**In flight:** nothing half-done in the files. **Left on disk:** nothing a later step needs
outside git.

**Exact next step:** at the start of the next session, show the owner the plan in § Next and
take any change to it; then round 1 — audit the other projects that take part, as Manhwara's
was.

---

## Next

The plan to H2 and into every project, agreed in shape 2026-11-05 (one round gathered from all
projects, Manhwara's design leading). Each round is one session or more; each ends with § Now
rewritten and its work committed.

1. **Audit every other project's interface** (kit session 1). Novara, Ventura, Vocara, and the
   Android ones, Sonora and Prospera, each read-only as Manhwara's was (one agent each): what it
   has that the kit cannot build (A options, B parts, C its own), and where it differs from
   Manhwara (D) — the way it should move towards Manhwara. Their open **For the house
   interface:** entries too. The result: one list per kit part, in § Now.
2. **Decide** (with the owner). Manhwara's D differences, Manhwara's way proposed as the default;
   the other projects' differences, Manhwara's way the default; matters of taste as A/B on
   `kit.html`. Then each kit part's **options**, written into `INTERFACE.md` as a list per part —
   what may go into it, how it may vary — so a project knows what it may pick.
3. **The list's options** (finishes part (4)): the search field in the head row first, then cards
   and a grid with a view switch, a toolbar head or none, groups each with pick-all, thumbnails,
   marked words, the column gap and narrow columns, a sort menu with a direction button, the
   facet filter menu, chips with counts — whichever round 2 kept, each on `kit.html` with checks.
4. **The smaller parts' options and the missing parts:** the small button, the stacked setting
   row, the answer lines, the selection bar's menu and field, the state line; the toast with Undo,
   the notice bar, badges, loading states, the key editor, the theme picker; the icon table's new
   meanings.
5. **Part (5), the rail and navigation:** the narrow rail, the bell, the global search,
   Back/Forward and a reload keeping each place's scroll (Manhwara's `places.ts`).
6. **Part (6), the screen patterns:** tabs, settings, a detail screen, a page of steps, the
   library and its views as the pattern the other lists follow.
7. **H2:** the house checks in `checks/` seen to fail in `tests/tooling.sh`; `INTERFACE.md`
   *Changes* H2; the tag; `check-shared.sh` compares a project's kit copy with the kit at its
   `H<n>` tag; the push.
8. **Kit session 2 — the Android kit:** the web kit's Android form, moving towards Manhwara's
   design; the Compose module taken out of Sonora's `ui/components/` and theme and Prospera's
   `ui/Kit.kt`, compared side by side on the emulator and `kit.html`; `kit/theme-table.json`
   matched; Android's way to pick every row.
9. **Every project rebuilt with H2** (`KIT.md` Step 5, a Round in each project's § Next):
   Manhwara first (*Bring the interface up to H2*), then the other web projects, then Sonora and
   Prospera after kit session 2 — each towards Manhwara's design.

---

## Done

- **2026-11-05 — The fifth collection:** the house interface (H1), rule 14, `KIT.md`, rules 4,
  9, 10, 11 and the handover at about 200k, carried into all nine projects.
