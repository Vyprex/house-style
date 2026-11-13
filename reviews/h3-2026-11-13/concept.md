# Batch H3, Manhwara's library, search and Downloads — the concept

**Agreed 2026-11-13** (STATUS § Next, *One batch*, step 3): the owner's *"I don't mind small
changes, feel free to go with the kit's figures"*, so every part as below with the kit's figures,
Manhwara's *On hold* amber and *Dropped* red staying (item 4, `INTERFACE.md` to say a category's
own hues are the app's). Item 1, picked by eye from `sizes.html` the same day: 32 in the bar
and in a row, the owner's *"go with the recommended for both"*. The
parts are those under *What waits for a project*, H3. Measured in Manhwara's built app (`main`,
`web/dist`, its prototype data, read-only) by `node kit/measure/manhwara-h3.mjs <Manhwara folder>
[width] [picture folder]`, at 1400 on the dark base; px throughout. Where the kit has a rule of its
own it keeps it (*Kit work*), and says so below.

## What Manhwara shows, measured

- **The selection bar** (`Library.tsx`): 54 high, padding 8 8 8 18, radius 18, `--surface-high`,
  the kit's shadow; *1 selected* 14 px 700; its buttons 36 high, padding 0 12, radius 8, gap 6,
  14 px, no ground (`--hairline-strong` under the pointer), icon 16; *Remove* in red words, the
  asked *Remove* filled red 600. *Set status ⌃* opens the five statuses above the bar (180 wide,
  its left on the button's). *Rate* gives way to a rating field (56 × 30, *1–10*, focused) and a
  *Rate* button; Enter rates them all, Esc puts the button back.
- **The rating box** (`kit/score.tsx`): 56 × 30, 13 px, centred figures of one width, radius 8,
  `--surface-high`, a 1 px border unseen until focus (the accent there), placeholder *Rate* in
  the faint grey. A click selects what it holds; Enter or leaving keeps it, empty clears it, what
  is no number puts back the old; ↑ ↓ step by ½ within 1–10 (8 → 8.5 measured).
- **The status picker** (`kit/status.tsx`): a pill 30 high (its cell's width), padding 0 8 0 10,
  gap 7, 13 px 600; a dot 8, the name, ⌄ 13 at 70 %; all in the status's own hue on 16 % of it
  (26 % under the pointer). Its menu: items 34, radius 8, padding 0 10, the current one on
  `--hairline`; under a hairline *Remove from library* in red with a bin 15. The hues are
  Manhwara's own: Reading blue `#5b9be6`, Plan to read violet `#9a8cf0`, On hold amber `#dba24a`,
  Completed green `#5bb585`, Dropped red `#df6d66`.
- **The continue button** (`.continue`): 30 high, its cell's width, padding 0 6 0 10, gap 6,
  radius 8, `--surface-high`, 13 px; the words at its left (*141 / 144*, *Start*), the new
  chapters as a badge (*+3*, 18 high, 11 px 700, accent on its tint), ▶ 14 in the faint grey;
  along its foot a line 2 high as long as what is read, faint grey at 60 %, the accent when
  something is new.
- **The message with Undo** (`App.tsx`): at the top, centred, 60 down (under the 48 of its bar),
  padding 9 16, a pill, `--surface-variant`, the kit's shadow, 14 px; *Undo* 14 px 700 in the
  accent, 14 after the words. Gone after 6 s with Undo, 2.4 s without; a new one replaces it.
- **The sync mark** (`SyncMark`): on a cover 7 from its bottom right, a round sign 26 on black at
  60 %, a white icon 15; in a banner's grey line 18 square, the icon 15 in the faint grey. *Read
  from its CSS, not measured:* the prototype shows it only with a change waiting to sync, which
  its library cannot set.
- **Downloads' state line** (`.dl-state`): beside *Queue* (18 px 650), 14 apart; 40 high,
  padding 3 3 3 12, radius 12, gap 10, the same height whatever it says. Running: the grey words
  alone (*173 chapters · 3.3 GB to go*, 13 px muted). Paused: a pause icon 17 before them. A stop
  the owner did not ask for (Pushed back, Disk full, No folder, Offline, Site changed): an amber
  tint under the whole line (`rgb(54 46 34)`), the words in full ink, the icon 17 in amber. Its
  buttons at the end (*Choose the folder*, *Try again*, *Pause all*): 34 high, padding 0 16,
  radius 12, `--surface-high`.
- **The amber badge** (`.dl-tag`, *Chapter 52 updated on the site*): in a row's grey line, 18
  high, padding 1 8, a pill, 11 px 600, amber on 18 % of it.
- **An icon in a grey line**: the lock 15 before *Early access: waits for the Asura login*
  (13 px muted), in the words' grey.
- ***Log in* in running text** (`.dl-foot`): a button in the sentence, 13 px 600 in the accent,
  no ground or padding, the line's own 19 high.
- **The search fields**: the site search 480 × 38, the library's filter 260 × 36; a pill,
  `--surface-high`, a hairline border, padding 0 14, icon 18, gap 8; focused, the border in the
  accent.
- **A dialog**: 440, the kit's own default already; the 560 of the keys goes with the key editor
  (H4). Nothing to build here.

Which other projects show these, from their code: a message after a change — Novara's toast
(`novara/web/app.js`, a fault's in red) and Prospera's snackbar (`HomeScreen.kt`); a number
field — Novara's (`index.html`: series index by ½, delay by 50, chapter), Prospera's amounts
(`Booking.kt`), Sonora's page (`EntryDetailScreen.kt`); a pill with a status dot — Vocara's
(`concept/kit.css` `.pill .dot.good/.warn/.bad`). The rest Manhwara alone shows today.

## The proposal: one design for every project

1. **One small size, 32: the small button** (`.hk-button.small`): 32 high, padding 0 12, radius
   8, gap 6, icon 16, 14 px. The selection bar's buttons take it (the bar 50 high, from 54), and
   so do a heading's state line and every control set in a row: the status pill, the rating box
   and the continue button at 32 (Manhwara's 30), on the line of the row's small icon buttons,
   which are 32 already. *Weighed:* Manhwara's three heights (30 in a row, 34 in the state line,
   36 in the bar) are one design with three figures; 36 for the bar alone keeps its look but
   brings a fourth height beside 40, 32 and 30. **Taste, picked:** shown side by side in
   `sizes.html` (the bar at 32 and at 36; a row at 32 and at 30); 32 for both.
2. **The selection bar's action that asks for more.** A menu from a bar button needs nothing
   new: the kit's menu opens above where there is no room below; the button carries ⌃. New: a
   bar action giving way to a field and its button (*Rate*): the field focused, Enter does it,
   Esc or Cancel puts the bar back, the bar no narrower (as asking first does, `data-asking`).
3. **The number field** (`hk-number`): `min`, `max`, `step` (the arrow keys, clamped), the
   decimals it keeps, a placeholder, and empty allowed or not. A click selects what it holds;
   Enter or leaving keeps it; empty clears it where allowed; what is no number puts back the
   old. Figures centred, of one width; no spinner arrows (stepped by keys alone). Small (32 ×
   56, 13 px) in a row or a bar, 40 elsewhere. `change` with `detail.value`, a number or null.
   Its focus is the kit's grey border (*A field with focus … never the accent*); Manhwara's
   accent gives way. **Manhwara's rating box is this field**, 1–10 by ½, *Rate*; its rounding
   to one decimal and Asura's whole points stay its own code.
4. **The status picker** (`hk-status`): a pill (small, 32), a dot 8, the name, ⌄, in the
   status's colour on 16 % of it (26 % under the pointer), as wide as its cell where set so; it
   opens the kit's menu, each status with its dot, the current one checked, and under a rule
   one danger item where the app gives one (*Remove from library*, the kit's red and its menu
   icon 16, not 15). The colour is given per status by the app; the kit names green, amber, red
   and none, which is Vocara's pill. **For the owner:** Manhwara's five hues are its own, as
   the chart palette is Prospera's until a second app charts; but its *On hold* amber and
   *Dropped* red are the house's colours of a fault and of destroying (`INTERFACE.md`, *Status
   colours*). Recommended: they stay as they are, a status of a series being neither, and
   `INTERFACE.md` says a category's own hues are the app's. The alternative is two other hues
   for Manhwara.
5. **The continue button**: the small button with its ground, as wide as its cell, the words at
   its left, a badge in it (the kit's in-button badge, already 18 high and 11 px), an icon at its
   end, and along its foot a line 2 high as long as `--value`: the faint grey at 60 %, the
   accent with `.new`. The progress button (`.hk-button.hk-progress-button`), for any button
   that also says how far (a volume read, a course done).
6. **The message with Undo**: `say(text, { undo, fault })` in `layers.js`, one at a time, a new
   one replacing it. At the top, centred, `--hk-message-top` down (Manhwara 60), a pill,
   padding 9 16 (the kit's 8 16), `--surface-variant`, the shadow, 14 px; *Undo* in the accent,
   600 (the kit's strong; Manhwara 700), 16 after the words. Gone after 6 s with Undo, 2.4 s
   without (Manhwara's); held while the pointer or focus is on it, which Manhwara does not do;
   a fault's message stays until its × (`INTERFACE.md`). Said aloud (`role="status"`). Novara's
   toast and Prospera's snackbar move onto it when they take the kit.
7. **The sign on a picture** (`.hk-sign`, in `.hk-corner.hk-bottom`, which the kit has): 26
   round, black at 60 %, a white icon 15, its words a tooltip; in a grey line the same icon by
   rule 10. Manhwara's sync mark is one.
8. **A state line beside a heading** (`.hk-state` in the list's heading line): 40 high,
   padding 4 4 4 12, radius 12, gap 12 (the kit's scale for Manhwara's 3 and 10); grey words,
   an icon 18 before them where there is one, small buttons at its end; the same height
   whatever it says. `.warn`: the amber tint under it, the words in full ink, the icon in
   amber. The notice bar (H4) is then this line at full width, with progress.
9. **The amber badge** (`.hk-badge.warn`): amber on its tint. A badge in a grey line takes the
   small size it has in a button (18 high, 11 px), so the line keeps its height.
10. **An icon in a line of words** is the size of those words, a step up: 15 beside 13 px
    (`.hk-secondary`), 14 beside 12 (`.hk-note`, as the link's and the quiet button's are), in
    their colour.
11. **An action in running text** (`.hk-button.inline`): the accent, 600, no ground or padding,
    the line's height, underlined under the pointer as a link is. It looks like a link because
    it is the accent; the weight says it does something here rather than going somewhere.
    *Weighed:* the link itself (regular weight) — but *Log in* goes nowhere.
12. **The search field's focus stays the kit's grey**, by the kit's rule; Manhwara's accent, its
    38 and 36 heights and its icon 18 give way to the kit's (40, 16). Nothing new to build.

**Recipes:** button (small, inline, the progress button), menu (from a bar button, the status
picker), field (the number field). **In the catalogue:** each, marked *agreed* once agreed; the
message and the sign as uses. **Checks:** each part's figures above in a suite of its own or
`controls`, every new check seen to fail on a planted fault.
