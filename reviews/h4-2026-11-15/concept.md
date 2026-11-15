# Batch H4, Manhwara's Sync questions, reader and panel — the concept

**Agreed 2026-11-15** (STATUS § Next, *One batch*, step 3): the owner's *"the recommended"*, so
every item of *The proposal* (at the end) as written, and in the six matters of taste drawn in
`taste.html` the recommended pick: 2 (a) the grey, 3 (a) beside, 4 (a) red words, 6 (a) the
status picker, 8 (b) the red, 12 (a) the line. It settles Manhwara's sync screens' parts and its
reader panel's controls. Measured (step 2) the same day. The parts are those under *What waits for a project*,
H4. Measured in Manhwara's built app (`main` at 3c868b8, `web/dist` rebuilt the same day, its
prototype data, read-only) by `node kit/measure/manhwara-h4.mjs <Manhwara folder> [width]
[picture folder]`, at 1400 on the dark base; px throughout. Each state was brought up with the
prototype's own switcher (a merge's three questions, six series vanishing, a series removed on the
other device, the first sync, Asura's login expired) and seen in its picture. The sync screens are
not yet agreed in Manhwara: agreeing these parts settles them there too, and Manhwara's session is
told so (*One batch*, 3). Beside each, the kit part it would join.

## What Manhwara shows, measured

### The Sync questions page

- **The answer line** (`.sync-option`; the kit's `hk-answer`): 52 high at least, padding 12 16, a
  1 px `--hairline-strong` border, radius 8, `--surface`; the label 14 px 650 in full ink, then 14
  apart on its baseline the detail, 13 px in the faint grey. Under the pointer the border turns
  the accent over `--accent-soft`. One under another, 8 apart. Greyed (*Remove 0, keep 6* until one
  is ticked): 45 % opacity, its pointer look gone.
- **The danger answer** (`.sync-option.danger`: *Delete 7 chapters*, *Remove all 6*, *Take it off
  AniList*): **at rest the same as any other**, the label in full ink; only under the pointer a red
  border (`#c94a4a`) over 14 % of that red. Nothing says it is the dangerous one before the pointer
  is on it.
- **One's own answer as a line** (`.sync-line`, always the last): the same box, padding 8 9 8 16,
  centred instead of on the baseline, no pointer change of its own; the border turns the accent
  while anything in it has focus. Its name and detail at the start, its controls at the end, 8 apart,
  13 px in the muted grey. Three kinds:
  - **The number in a sentence** (*Another chapter*: *Read up to* [ — ] *of 91* [Set]): the field 64 ×
    32, 14 px, centred figures, `--surface-high`, radius 8, a border unseen until focus (the accent
    there), placeholder *—*; Manhwara's rating box (`.score-box`, H3's number field) at 64 × 32
    instead of 56 × 30. Out of range the detail becomes *A chapter from 0 to 91*; *Set* (32 high,
    padding 0 14, radius 12, `--surface-high`) is greyed at 45 % until the number is good; Enter sets.
  - **Status chips** (*Another status*): pills 30 high, padding 0 12, a 1 px hairline border, no
    ground, 13 px in the muted grey, an 8 dot in the status's own hue before the name, 8 apart; under
    the pointer the words go full ink. The kit's `hk-chip` with H3's status dot.
  - **Two fields side by side** (*Find it yourself*: *Search AniList* and *Or paste a link*): pill
    search fields 230 × 34, 8 apart. What they find comes under the line as more candidates; nothing
    found says so in a grey line 13 px, inset 16, under the line.
- **The candidates' grid** (`.sync-candidates`, an AniList match): two columns 8 apart in the
  answers (elsewhere `auto-fill` at 280 at least). Each a button 59 high, padding 8 12 8 8, radius 8,
  the hairline border, no ground; a picture 28 × 40, radius 4; 12 after it the title 14 px 600 over a
  grey line 13 px (*Manhua · China · 2020 · 233 chapters*), the title cut with … at one line. Under
  the pointer as an answer line: the accent border over `--accent-soft`. The kit's `hk-answer`
  with a picture, in a grid.
- **Chips with a picture and a tick** (`.sync-chip.pickable`, the vanished series): pills 34 high,
  280 at most, padding 0 12 0 8, no border, `--surface-high`, 13 px, gap 8: the tick box 20 (radius
  6, a 1.5 px faint-grey border; ticked, the accent filled, its tick 14 in `--on-accent`), the cover
  20 × 26 radius 4, the title cut with …. Wrapping, 6 apart. Under the pointer `--surface-variant`;
  ticked, 22 % of the red over `--surface-high` (ticking marks it to be removed). A click anywhere
  on it ticks.
- **The strip of covers** (`.sync-strip`): stays Manhwara's (§ Next: until a second project shows a
  queue of pictures). Measured for the record: 34 × 46, radius 6, 6 apart, 55 % opacity, the shown
  one a 2 px accent border at full.
- **The question's head**: the kind and count 12 px 600 uppercase in the faint grey (*PROGRESS SET
  BACK ELSEWHERE · 1 OF 3*), *Previous* / *Next* at its end as buttons 34 high, padding 0 12, radius
  12, an icon 16; the title 24 px 650; the question 14 px in the muted grey; the cover 220 × 308 at
  the left, 36 from the body, or an amber sign 96 round (18 % of `#dba24a`, its icon 40) where the
  question is about many.
- **The first sync's progress** (`.sync-first`): under a heading 18 px 650, a box padding 16, radius
  12, `--surface-low`: a line 4 high (radius 2, the accent over `--hairline-strong`), 16 after it the
  words 13 px faint grey, right-aligned, 330 at least (*3 of 141 series · about 6 min left at
  AniList's pace*). The kit's `hk-progress`.

### The notice bar (Home and the library)

- **Plain** (*Sync has 17 questions…* [Answer]): 44 high at least, padding 4 4 4 14, radius 12,
  `--accent-soft` under it all, gap 12; an icon 18 in the accent, the words 14 px full ink, the
  buttons at the end 36 high, padding 0 16, radius 12, `--surface-high` (`--surface-variant` under
  the pointer). Several stack 8 apart, 18 above the screen's heading.
- **Warn** (*Your Asura login expired…* [Log in]): the same, its ground 14 % of the amber `#dba24a`
  over `--surface-low` and its icon in that amber. A bar shown on arriving stays while the screen is
  looked at: one that is answered says so in place (*Every sync question is answered.*) instead of
  going, so nothing below moves.

### The reader's panel

- **The panel**: 360 wide, radius 18, `--surface` with a 1 px hairline, its head 52 (the title 16 px
  600, its × 32); the body padding 4 12 12, its cards 12 apart.
- **The setting card** (`.setting-section`): `--surface-high`, radius 12, padding 16; its title 13 px
  600 with an icon 16 in the accent, 8 apart; its settings 16 apart.
- **The stacked setting row** (`Setting`; the kit's `hk-setting-row` has its control at the end
  only): the name 13 px in the muted grey, and at its end, where there is one, the value said in
  words in the faint grey (*Bottom centre*); 8 under it the control at the whole width — a segmented
  choice (38 high, its buttons 32), a slider, chips, the place picker. The row with its control at
  the end (`SettingRow`) beside it: the name 14 px full ink, a hint under it 12 px in the faint
  grey, the control (a switch 40 × 24, a round play button 40) at the end, 12 apart. On the Settings
  page the same rows at 780 wide.
- **The slider** (`hk-slider`): the track 4 high, round, the accent up to the thumb over
  `--surface-variant`; the thumb 16 round in full ink with a shadow, 115 % under the pointer; the
  value 12 after it, 13 px muted grey, figures of one width, right-aligned in 62 at least.
  **Its value as a word:** *Counts as read at* says *50 %* … *95 %* and at 100 *The end*; the cache
  in Settings says its stops as sizes (*256 MB* … *1 GB* … *10 GB*, 7 stops). **No mark at the
  default:** Manhwara draws none; the mark is the batch's own addition (§ Next).
- **The place picker** (`PlacePicker`): six small screens in a grid of three, 6 apart, each 40 high
  and a third wide (97 in the panel, 256 on the Settings page), radius 8, a 1 px `--hairline-strong`
  border; a bar 14 × 5 (radius 3, the faint grey) at its place, 7 from the edges, the centred ones in
  the middle. Under the pointer `--hairline`; the chosen one the accent border over
  `--accent-soft`, its bar in the accent. Its name said at the row's end (*Bottom centre*).
- **The stepper with its list** (the chapter card): first the series, its cover 34 × 48 radius 6
  and its name 14 px 600 (a long one on two lines, cut with …), a › 16 in the faint grey, all one button leading to
  its page. Under a hairline, 12 down: ‹ and › as icon buttons 40 (radius 12, icon 20, muted grey,
  30 % when there is no chapter that way), between them the middle 52 high, radius 12, on black at
  28 % (40 % under the pointer and while open), padding 0 12 0 14: *Chapter 56* 14 px 600 over its
  name 12 px muted grey, a ⌄ 18 at its end turning ⌃ when open. Open, 10 under it: a pill search
  field 38 focused at once (*Find a chapter*), 8 under it the list 260 high at most in its own
  scroll, scrolled to the current one; rows 36, padding 6 10, radius 8, the number 14 px 600 in 42
  at least, then 12 after it the name in the muted grey; the current row the accent on
  `--accent-soft`; nothing found says *No chapter matches* centred in the faint grey. 300 rows.
- **Wide buttons at the panel's foot**: *Shortcuts* and *Fullscreen*, each half, 40 high, radius
  12, `--surface-high`, an icon 16 before the words.

### The key editor

- **The dialog** (`hk-dialog`): 560 wide (Manhwara's dialog 440 otherwise), radius 18, `--surface`
  with a hairline and its shadow, padding 20 22 22, over black at 55 % with a 4 px blur. Its
  head: the title 17 px 600 and at its end a × 32 (icon 18, muted grey), 14 above what follows; a
  hint 13 px in the faint grey 6 closer to the head. Its foot 18 down: the quiet button at the start
  (*Reset all to default*), the main one at the end (*Done*, the accent), both 40 high.
- **The rows**: 12, each 44 high with a hairline between, the action 14 px in the muted grey at the
  start, its keys at the end. A key a cap 31 high: `--surface-high`, a 1 px hairline border 2 at its
  foot, radius 7; its key 12 px 600 (34 at least, padding 0 9), and a × 22 wide behind a hairline
  (icon 11, faint grey; full ink over `--hairline-strong` under the pointer). Under two keys a +
  30 × 30, its border dashed. Clicked, a cap says *Press a key…* in the accent with an accent border,
  and the hint says *Press the new key for “Settings”. Esc cancels.* A key taken from another action
  moves, and a note says so under the rows: 13 px in the accent on `--accent-soft`, radius 8,
  padding 8 12 (*H moved here from “Show or hide the controls”.*).

## Noticed while measuring

- The danger answer is not told apart until the pointer is on it (above): for step 3.
- The number field in a sentence is 64 × 32 where H3's is 56 × 30, to sit in a line of 32-high
  controls.
- The ticked vanished series turn red, not the accent, since ticking one removes it.
- A setting changed in the reader's panel is kept by the app (`localStorage`), so the script puts
  *Counts as read at* back to 100 and the keys back to their default after measuring.

## The proposal: one design for every project

As in H3, the kit's figures where the two differ by a detail (the owner's *"feel free to go with
the kit's figures"*, 2026-11-13), Manhwara's where the kit has nothing; **taste**, drawn side by
side in `taste.html` (open it from the disk), is marked so, with the pick recommended. What stays
Manhwara's screen and no kit part: the question's head (its kind line, Previous / Next, the cover
or the amber sign), the strip of covers, the first sync's box, the reader's panel and its cards
(Settings, with its groups of settings, is H5's screen pattern), the series button over the
chapter switcher. Their controls are the kit's: Previous / Next and the panel's foot buttons the
kit's buttons (Previous / Next small, 32, on the head's line), the first sync's line `hk-progress`
with its words `.hk-note`.

### The Sync questions

1. **An answer line acts on a press** where the question's answer applies at once, as Manhwara's
   do, the message saying what was done with Undo (H3's message); it carries no checked state.
   Where answers are picked and then confirmed (a page of steps) it stays a radio,
   `aria-checked`, as the kit has it now. The kit's box: 52 high at least, padding 0 16, radius
   12, the strong hairline, on `--surface-low`; greyed at the kit's 38 % (Manhwara's 45).
   Manhwara's radius 8 and `--surface` give way.
2. **Under the pointer** — **taste:** (a) the kit's: `--surface`, the border as it is, as every
   kit control's grey shade; (b) Manhwara's: the accent border over `--accent-soft`. In the kit
   the accent marks what is chosen or set (a checked answer, a chosen chip), so on a press-to-act
   answer it says *chosen* before anything is. **Recommended: (a).**
3. **The grey line of detail** (the agreed option): 13 px in the faint grey. **Taste:** (a) beside
   the answer's words on their baseline, 12 after them (the kit's space for Manhwara's 14), cut
   with … where the line is short; (b) at the line's end (the kit's fixture now). Under the words
   is out: two lines need 60 where the answers are one height of 52. **Recommended: (a)**,
   Manhwara's: the detail reads as part of the answer (*Keep 56 · This PC · read up to chapter
   56*), where at the end it reads as a second column.
4. **The danger answer** (the agreed option, *one in danger red*), told apart **before** the
   pointer is on it, which the owner noticed Manhwara's is not. **Taste:** (a) its words in
   `--danger` at rest, the box as any other's; (b) the words and the border at rest; (c) as
   Manhwara now: like any other until the pointer. Under the pointer, all three: the `--danger`
   border over 14 % of it (the kit's `--danger`, `#e7928c` on the dark base, for Manhwara's
   `#c94a4a`). **Recommended: (a)**: the red words are enough to stop on, and the red border is
   kept for the moment of pressing. Its words name what it does (*Delete 7 chapters*).
5. **One's own answer** (`.hk-answer.hk-own`, the agreed option; always the last): the same box,
   not a button, padding 0 8 0 16; its name and detail at the start, its controls at the end, 8
   apart, small (32): the number field (H3's `hk-number.small`, 56, or wider by
   `--hk-number-width` where its figures want it; Manhwara's 64 × 32 at 14 px gives way), *of 91*
   in the muted grey, *Set* the small button, greyed while the number is wrong, Enter setting it;
   a wrong number says why in the detail (*A chapter from 0 to 91*). While anything in it has
   focus its border is the muted grey, by the kit's focus rule (Manhwara's accent gives way).
   Two fields side by side are the pill search field at 32 (as beside chips in a list's tools),
   their width the app's (Manhwara 230); nothing found says so in `.hk-note`, under the line,
   inset 16.
6. **Another status** — **taste:** (a) H3's status picker in the own answer's line (*Another
   status* [● Reading ⌄]), the kit's one way to pick a status; (b) Manhwara's chips, one per
   status, each with its dot (the chips' waiting option *colour dot*, built here), a press
   answering. Chips in the kit pick any number of a set, and these pick one, so (b) bends the
   chips' rule. **Recommended: (a).**
7. **A grid of candidates** (the agreed option, `.hk-answers.hk-grid`): two columns 8 apart in a
   question (an app's own grid elsewhere, Manhwara's `auto-fill` at 280); each an answer line
   with a picture: padding 8 12 8 8, the picture 28 × 40 radius 4, 12 after it the title 14 px
   600 cut with … at one line over a grey line 13 px faint. 58 high (the picture and 8 round it;
   one height in the grid). Under the pointer as an answer line (item 2).
8. **Chips with a picture and a tick** (the chips' agreed option): the kit's chip at 32 (Manhwara
   34), padding 0 12 0 8, gap 8, 280 at most, the title cut with …; the tick box 20 first, the
   picture 20 × 26 radius 4; a press anywhere on it ticks (the chip is the control). Wrapping,
   the kit's 6 apart. The kit's chip has a hairline and no ground where Manhwara's has
   `--surface-high` and no border: the kit's. **Ticked — taste:** (a) the chips' rule, the
   accent's tint; (b) Manhwara's, the red's tint, since ticking marks it to be removed, the tick
   itself staying the accent. **Recommended: (b)**, as with the danger answer: what removes is
   red. The kit's fixed *a chosen chip marked in the accent* then adds *unless choosing it
   removes the thing: then the danger red's tint*.
9. **The notice bar** (agreed, `.hk-notice`): H3's state line at full width, as H3 said: 40 high
   (Manhwara 44), padding 4 4 4 12, radius 12, gap 12; an icon 18; the words 14 px in full ink
   (a notice is read, the state line glanced at); small buttons at its end (32; Manhwara's 36
   give way). Plain: on `--accent-soft`, its icon the accent. `.warn`: the state line's amber
   look. With progress: an `hk-progress` between the words and the buttons, for a running job.
   Several stack 8 apart. Once answered it says so in place (*Every sync question is answered.*)
   and stays while the screen is looked at, so nothing below moves (`INTERFACE.md`: *at a place
   kept for it*).

### The reader's panel and the key editor

10. **The stacked setting row** (the agreed option, `.hk-setting-row.hk-stacked`): the name 13 px
    in the muted grey, at the line's end the value said in words in the faint grey (*Bottom
    centre*), and 8 under it the control at the whole width (pills, a slider, chips, the place
    picker). Its reset arrow at the name line's end, after the value: the control is set left,
    so the arrow comes after it by the kit's rule, on the line above, as a full-width control
    leaves no room beside it. The row beside it is the kit's `hk-setting-row` as it stands.
11. **The slider's value as a word** (the agreed option): `words` maps a value to its word (*The
    end* at 100); a value with no word is its figures and unit (*95 %*). A slider of stops (the
    cache's 7 sizes) takes `stops`, each its word (*256 MB* … *10 GB*); its value is then words,
    not a field (no size between stops can be typed), stepped by ← →. Elsewhere it is typed as
    now. The value's room is its longest word's.
12. **The mark at the default** (the agreed option; Manhwara has none) — **taste:** (a) a line
    across the track, 2 × 10, in the faint grey, under the thumb when it is there; (b) a dot 4
    under the track. **Recommended: (a)**: it stands where the thumb returns to.
13. **The place picker** (`hk-place`, agreed): Manhwara's, which is already the kit's look: six
    small screens in a grid of three, 6 apart, each 40 high, radius 8, the strong hairline; a
    mark 14 × 5 radius 3 in the faint grey at its place, 7 from the edges; under the pointer the
    grey shade (`--hover`); the chosen one the accent border over `--accent-soft`, its mark the
    accent (`INTERFACE.md` says why: the mark in the accent is what is being placed). A radio
    group: the arrow keys move and choose; `change` with `detail.value`; its name said as the
    stacked row's value.
14. **The stepper** (`hk-stepper`, agreed, *‹ Week ›* or *‹ 3 of 12 ›*): ‹ and › the kit's icon
    buttons, 40, greyed at the kit's 38 % with no step that way (Manhwara's 30 %), their tooltip
    saying why; the middle a button the full width between them, 52 high with two lines
    (*Chapter 56* 14 px 600 over its name 12 px in the muted grey) or 40 with one, radius 12,
    padding 0 12 0 14, on `--surface` (Manhwara's black at 28 % over its card comes to the same),
    `--surface-low` under the pointer and while open, ⌄ 18 at its end turning ⌃. Where it opens a
    list: 10 under it the pill search field at 40 (H3's), focused at once; 8 under that the list,
    260 high at most in its own scroll, scrolled to the current one; rows 36, padding 6 10,
    radius 8, the number 14 px 600 in 42 at least, 12 after it the name in the muted grey; the
    current row shaded, by the menu's rule (Manhwara's accent gives way); nothing found, centred
    in the faint grey. Fast at 300 rows and well beyond.
15. **A dialog's title with ×** (the agreed option): the title 18 px 600 (the kit's heading;
    Manhwara 17), the small icon button × at its end, 14 above what follows; a hint under it,
    13 px in the faint grey, 8 under the title. **Its width** (the agreed option): 560 by
    `.hk-wide` (440 otherwise). Its padding the kit's 24 (Manhwara 20 22 22); its foot the main
    action at the end and an action that resets at the start (*Reset all to default*, the quiet
    button). Manhwara's 4 px blur of the screen behind gives way to the kit's dim alone.
16. **The key editor** (agreed, `hk-keys`, in a wide dialog with a title and ×): the kit's list
    in a box (its rows 44 already, a hairline between), the action 14 px in the muted grey at the
    start, its keys at the end. A key a cap (`.hk-key`): 32 high (Manhwara 31), on
    `--surface-high`, a 1 px hairline with 2 at its foot, radius 8 (7), its key 12 px 600 in 34 at
    least, padding 0 8 (9); a × 22 wide behind a hairline (its icon 12, faint grey; full ink over
    `--hairline-strong` under the pointer). Under two keys a + 32 × 32 with a dashed border.
    Pressed, the cap says *Press a key…* in the accent with an accent border, and the hint says
    *Press the new key for “Settings”. Esc cancels.*; a key taken from another action moves, and
    a note under the rows says so (13 px in the accent on `--accent-soft`, radius 8, padding 8
    12). `change` with the whole map. Vocara's hotkeys take it when Vocara opens an interface
    round.

**Recipes:** answer lines (detail, danger, own answer, grid), chips (picture and tick), the
notice bar, setting row (stacked), place picker, slider (word, stops, mark), stepper, dialog
(title with ×, wide), the key editor. (The place picker and the stepper, which have no options,
take none, on the owner's word, 2026-11-15: their fixture cards are their configurator pages, as
the panel's and the message's are; a recipe draws a part's options.) **In the catalogue:** each built option *built*; the
chips' *colour dot* stays *waiting* if (a) is picked at item 6. **Checks:** each part's figures
above in its suite, every new check seen to fail on a planted fault. **Told to Manhwara**, once
agreed: these settle its sync screens' parts and its reader panel's controls.
