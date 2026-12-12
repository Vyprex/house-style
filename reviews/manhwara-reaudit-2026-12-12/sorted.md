# Manhwara's re-audit before H8's tag (2026-12-12)

`KIT.md` steps 2–3 over Manhwara as it stands at a534777, against house-style's kit at 338b47c (H8
in progress). Read: its `web/src/kit/kit.css` and `web/src/kit/*.tsx`, the screens' use of them, its
manifest's *Own parts & reusable code*, its 29 open requests, and H8's commits since `H7`. Seen:
the prototype build (`web/dist`, from the disk, its made-up data) at 1400 × 900: Home, Library,
a series page and its comments, the bell's panel, Downloads, New chapters, Sync, Settings'
sections. Not seen: the owner's running app (quit for Manhwara's Round 62 try as this began), the
reader (opening it records progress in the real app; the prototype's not opened), search popup
open. Not read in full: `movement/list.tsx`, `Comments.tsx`, `Composer.tsx`, `sync/answers.tsx`,
`Downloads.tsx`, `Home.tsx`, `SettingsPanel.tsx`, `KeyEditor.tsx`, Agora's CSS. Paths are
Manhwara's `web/src/`; *M-css* is its `kit/kit.css`. Checked by hand: the items marked ✓.

**What the audit says overall:** most of what Manhwara draws itself the kit has had since H7
(menu, scrollbar, row of pills, chips, switch, ring, progress button, message, dialog, empty
note). That is Manhwara's own carry work, not kit work. Few new parts, two kit faults.

## Faults found

1. ✓ **Comments' tabs overflow their ground** (series page): `.comments-bar .segmented { width:
   190px }` (M-css:254) over `.fit` buttons sized to their words: the group's box is 190, its
   buttons 218, *Reviews · 6* 28 px past its ground. Manhwara's own `Segmented`; gone when it
   takes `hk-segmented` (B4).
2. ✓ **Manhwara's global `kbd` rule (M-css:458) restyles the kit's `.hk-key-sign`** in the top
   bar (`shell.tsx:80`): background, min-width, margin the kit does not give it. Manhwara-only fix.
3. ✓ **Ctrl+A with Caps Lock picks nothing** (`picks.js:371` compares `e.key === 'a'`): a kit
   fault, already Manhwara's request (STATUS:190), not yet answered in H8.
4. **The kit's waiting placeholder's light runs on rows out of view** (M-css:555, 645: Manhwara's
   stand-ins avoid `.hk-waiting` for it): a kit cost on long lists.

## A — a new kit part

1. Icons with no element of their own (a CSS mask: `icons.tsx:56-80`, `MaskIcon`, M-css:37), for
   long lists.
2. Icons the kit lacks: fullscreen, chat, heart, image, upload, pin, flag, user, folder, keyboard,
   link, book; Agora asks pin, folder, copy, maximize.
3. What a moving layer brings under a still pointer marked as under it (`.pointer-over`,
   `Reader.tsx:540-566`); 5626a55 covers a closing layer only.
4. The prototype's state switcher (`proto/Switcher.tsx`); Agora asks the same (its prototype bar).
5. Relative time words in code (`kit/time.ts`; INTERFACE.md fixes the words, the kit has no code).
6. Asking first in place, in a row or card (comment delete, `.confirm-row`): low.
7. A file drop area (Composer's `.drop-zone`): low.

## B — Manhwara on its own instead of a kit part (its carry, no kit change unless said)

1. ✓ Its own `Popover`, `ContextMenu`, `MenuList` (`kit/menu.tsx`) on Library's *Set status*, the
   chapter order, a chapter's right click, the AniList panel: their own Esc and outside click
   past `layers.js`. Already planned for its H8 carry (its STATUS:180).
2. Its own `Scrollbar` and `ScrollBox` (`kit/scrollbar.tsx`) against `scrollbar.js`.
3. The series page's chapter-list head (`SeriesPage.tsx:380-404`): own field, `Segmented`, sort
   button against `hk-list-top`, `label.hk-search.small`, `hk-segmented`, `hk-menu order`.
4. ✓ Its own `Segmented` (7 uses: comments, composer, request log, series page) beside
   `hk-segmented` everywhere else — fault 1.
5. Own `Chips` (request log, single choice), own `Switch` (`Updates.tsx:196`; the bell's is the
   kit's), `IconButton`/`TextButton` (the reader's rail, comments, request log).
6. `.continue` and `.new-count` against `.hk-progress-button` (M-css:903 says it waits).
7. `ScoreBox` against `hk-number.small icon="score"` (weighed in its STATUS:182, not asked).
8. Its own message with Undo (`App.tsx`, `Reader.tsx`) against the kit's `say`.
9. Its own dialogs (`.overlay`/`.dialog`: the re-read question, the media and upload dialogs)
   against `hk-dialog`.
10. `SearchField` (defined twice in M-css) against `label.hk-search`.
11. Own empty and fault notes (`.empty`, `.reader-note`, `.dl-empty`, `.sync-none`,
    `.chapter-empty`) against `.hk-empty`; **a kit question:** a whole-screen empty state's
    headline form.
12. Own section heads (`.dl-section`, `.dl-head`) on Sync and the request log against
    `hk-list-top`; Settings' *Waiting to be sent* rows against the kit's list in a group.
13. `FitText` against `hk-fit`; `ProgressRing` against `hk-ring`; `Cover` against `.hk-cover`;
    `.sync-mark` against `.hk-sign` in a corner; `.stale` against `aria-busy`'s faint; `.match`.
14. **Kit questions among them:** badge variants (the outlined neutral `.source-mark`, the filled
    *New*) with Agora's badge good/danger (H9); a rating inside a grey line (`.result-rating`, a
    literal gold, ✓) where the kit has only `.hk-stat-lead`; `hk-more` keeping the text's line
    breaks; a divider inside `hk-tags` (`.kinds-rule`); `hk-status`'s `heading` neither typed nor
    observed.
15. Departures the manifest names, never asked of the kit: sharp source art (`.own` over the
    blurred), a seen row faded whole with its cover, a cover's grey line 4 under its title.
16. Dead CSS: `.cell-title`, `.filter-text`, `.sort-button.outlined`, `.keys`, the first
    `.search-field`.

## C — house prose

1. Links in ink inside a grey line (makers, genres, M-css:567) against rule 9 (links in the accent):
   which holds, written in INTERFACE.md.
2. Where focus goes when a row leaves its list: the next row's part, else the previous row's, else
   the panel (`kit/focus.ts`; the bell's list, Downloads) — said nowhere in the kit.
3. An app's own parts take the theme's tokens, never a literal colour (M-css: `#e88a8a`, `#ef6b6b`,
   `#dba24a`, `#c94a4a`, `#e8b84a`).

## D — Manhwara's own (stays)

The reader (strip, rail, side panel, progress pill, auto-scroll); comments and composer; the
chapter read mark and its `hk-row` overrides; `.hk-shelf`, `.hk-detail`, the AniList tags box,
`.facts-pending`; the Latest grid; the sync strip and stage; the request log table; the library
dialog; the bell list's sizing; the status colours; `.screen` and `.screen-head`; the Movement
layer and the font warm-up. The manifest's own parts all hold, except the theme editor (answered
in H8) and the tick line (asked); `time.ts` would go to A2-5, `focus.ts` to C2.

## Already asked (Manhwara's STATUS), still open

Ctrl+A with Caps Lock (:190, fault 3); a description only where needed (:820); the tick line
(:824); answer lines moved by the arrows (:828); `columns.js` laying out once per list (:960); the
facet menu's search field, sides, width (:974, :979, :990 — the owner's talk on `kit.html`).

## Already answered in H8 (Manhwara drops its patch at the carry)

41226e9 (row end's words take no press), 1b7b412 (tags), 7259dd8 (stacked fields), 7576293 (a
card's links), the themes editor (12e7140, 1e261d5, f5a2723, a2716e1, 1212d46), 5265c90 and
41226e9 (types), 9a62503 (places), 1e66af3 (search shape), d49f039 (Restore), 55541f3 (↑ ↓),
b25a870, 2120c60, 85c44e4, 07e72c7, 75926d8, 4e41761, 838cb16 and 040fb47, bedf434, 94646b4.

## Recommended plan (the owner's word on each)

- **Into H8, before its tag** (fixes, gated with the rest): fault 3 (Ctrl+A by the key's code, so
  Caps Lock picks) and fault 4 (the placeholder's light stopped out of view). Rests on: H8 takes
  fixes; both are kit faults another app on the kit meets (Agora's lists).
- **H9, with Agora's new parts:** A1–A5 (A2 merged with Agora's icons, A4 with its prototype bar),
  and B14's kit questions (badges with Agora's good/danger). A6, A7 left until a second app needs
  them.
- **INTERFACE.md prose in H8:** C2 and C3 (rules with no code); C1 the owner's call (accent or ink).
- **Manhwara's H8 carry** (into its § Next): faults 1 and 2, B1–B13 and B16 onto the kit's parts,
  its manifest's own parts updated; B15 stays its named departures.
- *Weighed:* putting A1–A5 into H8 — turned down as H8 is fixes and its gate already 237 faults;
  leaving B to Manhwara's next interface Round rather than its H8 carry — turned down as fault 1
  and B1's Esc handling are faults now.
