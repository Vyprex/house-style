# Batch H4, Manhwara's Sync questions, reader and panel — the concept

**Step 2, measured 2026-11-15** (STATUS § Next, *One batch*); step 3, the proposal, follows below
when written, and the owner agrees it once. The parts are those under *What waits for a project*,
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
