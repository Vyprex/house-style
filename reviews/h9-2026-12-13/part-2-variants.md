# H9 part 2 — what the pictures rest on (read 2026-12-13; nothing drawn or built yet)

Read for it, so it need not be read again: the kit's CSS and `INTERFACE.md` for each part below, and the
requests whole in Manhwara's and Agora's § Next (Manhwara 7a35115, branch `carry-h8-library`; Agora
72c2be8). *M* is `Manhwara/web/src/`, *A* is
`Agora/ui/`. Every **Draft** is Claude's, from the code alone: not drawn, not measured, not shown to the
owner. The looks are the owner's.

**The page:** `reviews/h9-2026-12-13/taste.html`, in the form of `reviews/facet-menu-2026-12-13/taste.html`
(it links `../../kit/web/kit.css`, draws in its own `<style>` alone, the kit as it is first, then the
variants, one *Recommended* with what it rests on and what was weighed). One section for each part below;
those with one sensible look show before and after alone, so the owner's choices stay few.

### Read again for the page (2026-12-13, the session after; Manhwara 7a35115 still, Agora 72c2be8)

Two sessions have now read for this and drawn nothing: **draw from this file**, opening only the lines named.

- **Nothing to draw:** 3 (dropped: Manhwara draws no filled *New*; its counts of new are the kit's `.small`
  and `.hk-on-picture`) and 9 (answered at H8, Agora's `docs/carry-H8.md` says so itself). 16 is drawn from the
  kit's parts as they are. New, from Agora: 19, at the end. So 17 sections.
- **How the page works from the disk:** Chrome loads no module from `file://`, so no `hk-*` runs: each part is written
  as its script draws it. Icons: the shapes copied from `kit/web/icons.js` into a plain script. A ring:
  `<hk-ring>` holding the `<svg>` of `controls.js:1060`, its fill's `stroke-dasharray` `106.8 × value, 106.8`. Pills:
  `<div class="hk-segmented">` with `aria-checked` (no marker needed). A reset arrow: `button.hk-icon-button.small.hk-reset`
  in `<hk-reset>`. A dialog: `<div class="hk-dialog" open>`, `position: static` (without `open` the kit fades it to
  nothing). A menu open in place: `.screen .hk-menu` of the facet page's `<style>`.
- **Settings at 1400 and 1100** (15): a box that wide under `zoom`, about 0.48, two side by side; media queries
  see the window and not the box, so each width is a class of the page's own; `.hk-settings-side` `position: static`.
  At 1400 Agora's section is 290–1110 (its own measure, `carry-H8.md`); Manhwara's 384–1204, its tabs from 110 (by
  arithmetic from its CSS). Manhwara has the 60 top bar; Agora no bar and no sidebar there, a *← Sessions*
  link over its title. From 1320 down Agora is 230 + 44 + 820 centred (A `agora.css:9673`).
- **A light look:** a button at the page's top switching Midnight Blue and a white theme, its variables
  printed by `paletteOf('#ffffff', '#3b6fc4')` of `kit/web/theme.js` and pasted in.
- **The kit's lines** (`kit/web/kit.css` at bf74d8a): badges 1700–1731; notice 1256–1277; `.hk-stat-lead` 1899, a
  grey line's icon 155–165; ring 897–902; dialog 1086–1129; answers 745–793; pills 296–312; icon button 249–273;
  a group's heading action 724–733, Settings 2055–2066; setting rows 688–707, the place picker 359–378; tick box
  587–618; tags 1902–1914; the themes' cards 380–428, their dialog `themes.js:216`, a colour field 918–935;
  the scrollbar 1131–1158.
- **In three parts, each committed as it is drawn and looked at:** 1–6 (done, 81d7377); 7, 8 and 10–14 (done); 15–19 (done, 12-13).
  Shown to the owner only whole.
- **Going on in `taste.html`:** a new section goes at the comment over `</div>` before its script, its CSS at the
  `<style>`'s end under a numbered line. Its form: `h2` with `.ask` (*One look*) or `.ask.pick` (*Yours to pick*),
  `.how`, `.panes` (`--n` on the section for three), `.pane` with `.figs` and `.screen`, `.weighed`; places `.group`
  `.line`, `.result`, `.head`; an icon is `<svg data-i="name">`, its shape added to `shapes`. Plain words to the owner, no
  class names. Pictures: `node reviews/h9-2026-12-13/shot.mjs <folder> [dark|white] [first] [last]`.
- **Read for the second part:** 7, the dialog's parts are its title *Changed files*, a row of file tabs, the diff with line
  numbers (A `session-view.js:1426`). 8, Agora's mark: 14, 3 down, 1.5 of the outline, round or 4 corners; picked, the accent with
  2.5 of the ground inside its edge. 13, Manhwara's two (M `settings/LibraryDialog.tsx:166`): *Send the 12 changes waiting
  first*, *Delete the downloads too · 1.2 GB*, greyed with its reason; the box is `.hk-check.hk-in-control` in a button with
  `aria-pressed`. 11, the action's place: `kit.css`' rule for a group's heading, its button 32 high, `margin-inline-end: -10px`.

- **Settled as 7, 8 and 10–14 were drawn** (the page has it; where it says more than the drafts below): 7, about 115 letters of code a
  line for 560's 65 (119 and 67 by `measure.mjs` there, as the figures of 11 and 12). 8 is the owner's to pick, recommended with no mark for one answer (Agora's
  press answers at once) and the kit's tick box for several, rule 1's *several of a set in one answer*. 10, ⋮ carries a dot for a
  folded count too, amber if any folded icon's is, else the accent. 11, Manhwara's words end 10 short of the groups, the kit's on
  their edge. 12, on a one-line row the reason is the grey line under the name, in place of its own: no row changes height
  (59, 113, 48, 48 both ways). 13, a greyed one always says why, and the line stays once it can be ticked (Manhwara's
  *Delete the downloads too* says nothing: its brief's), or the dialog would jump as the answer is picked.

- **Settled as 15–19 were drawn** (measured by `measure.mjs`, 24 of page padding taken in every look): 15 is drawn at 1920
  (Manhwara's frame) and 1400 (Agora's), not 1100: at 1400 the kit's from-the-start (section 298–1118) is nearly Agora's
  (290–1110), so the looks part only wider; at 1920 kit 298–1118, Manhwara's 644–1464 (94 right of the middle always),
  Agora's 550–1370 with its tabs 160–390; at 1100 all three alike (a fourth pane). Recommended C, Agora's. 16 is one look,
  a block against one line. 17 is the owner's to pick, recommended side by side at **660**, the editor's own width (560 cannot hold
  a colour's head line in half; 660 about the least): 457 high against 689 for one under the other. **Found as 17 was drawn:**
  `.hk-themes-colour` has no rule in `kit.css`, so each `hk-color` is only as wide as its head (240 and 207) and its reset arrow
  stands beside the square's middle; drawn mended in both (picker `flex: 1`, the arrow on the head's line), to mend whichever is picked.
  18 the owner's, recommended *only once saved*. 19 the owner's, three looks, recommended side regions' bars while in use.

- **The owner's answers (12-13), shown the page whole:** the kit's look (the one recommended) for 2, 5, 8 (C), 10, 11, 12, 13,
  14; 4 B (red for what does not work); 6 B; 7 the third width, 920; 15 C; 16 on one line; 17 side by side, **the reset arrow
  before the hex** (the owner: as a stacked row's, `INTERFACE.md`, 12-10; redrawn so, *Background* then fills its 85 exactly at
  660); 18 only once saved. 1, explained in plain words: **the kit offers green and red, never forced, the accent still an
  option** (the owner). 19, compared working (the section redrawn live: wheel, keys, a dragged bar), **B**.

## Badges, notice, figures

1. *Measured (`node reviews/h9-2026-12-13/tints.mjs`, 216 read):* in every shipped theme, all dark, the words on
   their tint stand at 4.75 or more. In a white theme of one's own the good on the highest surface is 4.48,
   under the 4.5 floor: `theme.js` measures the accent alone on its tint. So when built, `status` in `paletteOf`
   measures each colour on its own tint too, as `accentOn` does. **Badge good, danger.** Kit: the accent, `.warn`, `.seen`, `.hk-on-picture`, `.small`, `.hk-on-icon`
   (`kit.css`, *A badge*). Agora draws `.good` and `.danger` as `.warn` is, 12 % of the colour under
   its words (A `agora.css:361`): *New*, *Deleted*, *Error*. **Draft:** Agora's as they are. To measure: the words'
   contrast on the tint in a light theme, as `theme.js` does the accent's (`accentTint`).
   **Found as it was drawn:** `INTERFACE.md` (*Status colours*) keeps red for what destroys and amber for a fault, so
   Agora's red *Error*, *Signed out* and its red notice depart from the rule (the green and *Deleted* do not); a field's
   reason and a fault message's sign are red in the kit already. **Red may say
   *broken* too (the owner, 12-13):** amber, look at this, it still works; red, this failed or does not work until you act,
   and what destroys. Written into `INTERFACE.md` (*Status colours*, and where it says red is kept for what destroys) as 1 and 4 are built.
2. **Badge outlined neutral.** Manhwara's `.source-mark` (M `kit/kit.css:453`, *from Asura*): 20 high, 18
   in a grey line, padding 0 8, the strong hairline, muted words, 11 px 600, with a tooltip. **Draft:** the badge's own
   22 and 18 heights and its type, no ground, the strong hairline, muted words.
3. **Badge filled *New*.** The re-audit names it (`sorted.md`, B14); it was not found in Manhwara's code by
   the searches made here (`hk-badge`, `>New<`). Find where it stands, or drop it. The kit's filled accent exists on a picture and on an icon alone.
4. *Measured with 1:* the notice's ink 9.15 or more, its icon 4.78 or more, light themes too. **Notice in danger.** Kit: the accent, `.warn` (14 % on the low surface, its icon the colour,
   `--hk-button-tint`). Agora draws `.danger` the same way (A `agora.css:6765`). **Draft:** Agora's, the state line's
   too, as `.warn` is one rule for both.
5. **A rating in a grey line.** Kit: `.hk-stat-lead` alone (15 px, star 16). Manhwara's `.result-rating`
   (M `kit/kit.css:446`; `home/Home.tsx:302`, `search/SiteSearch.tsx:155`): `--score`, 600, a filled star 13, 4 between, the
   line's own type. Its own audit has the star as 14 (STATUS, *C3*: 13 beside words of 12 and 13, the rule 14 and 15).
   **Draft:** that, the star by the icon rule.
6. **A ring's size.** `hk-ring` is 40, its stroke 2.2, the SVG scaled with the box, so a smaller box thins
   the line. Agora wants 15 in a line of words (A `agora.css:5767`: 15, stroke 2.2 of a 16 view box, the
   track the high surface, the fill the line's own colour). **Draft:** a `.small` ring of 16, its line about 2 px as drawn.

## Dialogs, answers, settings

7. **Extra-wide dialog.** Kit: 440, `.hk-wide` 560. Agora's diff review: 920 (gutters 40), height 82vh up to 740,
   a column whose parts scroll (A `agora.css:3246`). The request says 880 to 960. **Draft:** one width, 920, the kit's own 32 of gutter; the
   height the app's.
8. **Answers with their description under them.** Kit: one line, 52, the detail 12 after the words, cut with …
   Agora's question cards (A `agora.css:5166`–5238): padding 9 12, 6 between cards, a 14 px mark (round, or square for several), the words 600, the
   detail under them 12 px muted, 2 between, wrapping. **Draft:** a form of the group (as `.hk-grid` is), the words over the kit's grey
   note, wrapping, no mark: rule 11 marks the picked one by the accent. *For several at once* a mark is
   needed; whether the kit takes that is asked with the picture.
9. **A segmented on the low surface.** `--hk-pills-ground` is there, and rule 3 says the bar
   stands one step up; a group of settings sets it, and Agora sets it by hand in three places (A `agora.css:54`, 8284, 8935). **Draft:** nothing to draw;
   check what Agora still asks for (its `docs/carry-H8.md:155`, item 8), then take it off the list.
10. **An icon's dot kept in More.** `drawMenu` (`topbar.js`) carries the icon and its words alone. Agora's dot
    (A `agora.css:245`): 7 px, amber, 7 from the top right (5 on a small button), 2 of the ground round it. **Draft:** a
    kit dot on an icon button, the same dot at the menu item's end and on ⋮ itself while a folded icon has one. A count is not
    kept there today either: `drawMenu` (`topbar.js:112`) takes the svg, the words and `aria-current`, so the bell's
    badge goes as it folds; the count at the item's end with the dot, drawn together.
11. **An action at a Settings tab's heading end.** `.hk-settings-section > .hk-heading` is a line 40 high with nothing at its
    end. Manhwara: `.settings-heading-line` (M `kit/kit.css:837`), space between, 12, its *Bring back deleted themes*. **Draft:** the
    quiet heading button there, as a group's heading has it, its words ending with the groups' edge, taking no height.
12. **A setting that does nothing now.** Manhwara's `Setting` `off` (M `kit/kit.css:486`): the reason in the
    value's place in the faint grey, the control and reset arrow at 0.38 and `inert`. **Draft:** that. Shown on a stacked row
    (*Label position*, with the place picker) and on one line.
13. **A tick box with words outside a list.** Manhwara's `TickLine` (M `kit/controls.tsx:156`, `kit/kit.css:489`): the
    kit's box in the control, 12, the words, a grey line under them, the whole line a button; greyed, the box and words at 0.38, the line
    saying why kept. Rule 1 allows tick boxes for rows picked or several of a set, so it needs words of its own: *a choice that goes with an answer about to be confirmed*, never a setting. **Draft:** that.
14. **A divider inside `hk-tags`.** Manhwara's `.kinds-rule` (M `kit/kit.css:555`): 1 × 14, 4 at each side besides the
    gap of 6, between the type and the genres. **Draft:** that.

## Places

15. **Settings centred** (Agora, 6d3a3b7). Kit: 230 + 44 + 820 from the left, 1180 at most; Manhwara centres
    the 1180 whole. Agora (A `agora.css:9109`): columns `minmax(230px, 1fr) minmax(0, 820px) minmax(0, 1fr)`, gap 24, the tabs 230 and centred in the left
    gutter; from 1320 down, 230 + 44 + 820 centred together; from 860 down, one column. The owner prefers it in Agora. Shown on both
    apps at 1400 and 1100. At 1100 the two differ little; at 1400 the box is what moves.
16. **Animation speed on one row** (Agora `screens/settings.js:649`): name, a grey line, the reset arrow, *Off | Fast | Normal |
    Slow*. The kit's parts already draw it; asked is whether every app's Animations group takes that row.
17. **`hk-themes`' dialog, Background and Accent side by side** (`themes.js`, `makeDialog`). To look at: the dialog is 440,
    and each colour row holds a reset arrow on a shipped theme, so two columns may need `.hk-wide`.
18. **A new theme's card, and an edit on its card, only once saved.** It changes what H8 decided: a new theme's card now stands at once and *Cancel* takes
    it away; an edit paints the app as the colours move and has *Done*, no *Cancel*. **Draft:** the app still painted while editing (how else judge a colour),
    the cards changing only at *Create* or *Save*, *Cancel*, Esc and × putting the colours back. *Weighed:* as it is, with Undo, which every other setting has and *Presets* names for the themes; so the owner's, with 17.
19. **Where a scrollbar shows** (Agora 72c2be8, asked to be decided with the owner as a rule of the house). Kit: `hk-scrollbar` shows
    wherever its box scrolls, always, 6 wide in the ink at 30 % (8 and 50 % under the pointer); `INTERFACE.md` has no rule on where.
    Agora's case: its drawer's list, its inspector and Settings' tabs each have one beside the page's own; T3 Code
    shows one on the main view alone. **Draft:** a page's and a main view's own always; a side region's (a sidebar, an inspector,
    a column of tabs) only while the pointer or the keyboard is in the region or it scrolls, faded in and out, no room taken. *Weighed:* none at
    all there (nothing says there is more below, and no track to drag); as it is.

## Group B, as planned to build (12-14; read for it, nothing written yet)

Read whole for this, so the next session builds from it: `kit.css` answers 753–793, tick box 587–618, setting rows
688–707, a group's heading action 724–733, Settings 2089–2096; `options.js` parts `answers` (250), `tick-boxes` (110),
`setting` (585), `settings` (808), `motion` (98), themes' bring-back line (694); recipes `answers.js`, `tick-boxes.js`,
`setting.js`, `settings.js`, `motion.js`; `configurator.test.mjs` 1–82 (every option value must change the stage and pass
`alignAudit`; a new option wants an *option dead* fault as at faults 1476), its checks at 143–185 (motion), 330–345
(setting), 366 (tick boxes), 439–460 (setting group, settings). Faults that quote lines near these (keep their texts
whole and once): 300, 409, 411, 514, 883–884, 1476–1477, 1522–1523, 1536–1540, 1803, 1822–1823, 1868–1872.

- **8 (C).** `answers`' `detail` becomes values `off` / `on` (*Beside, cut short*) / `under` (*Under, whole*): `.hk-answers.hk-described`,
  each answer's words in a `<span>` (a bare text node cannot be set 600). New option `several` (onoff): `.hk-answers role="group"`,
  each `button.hk-answer role="checkbox" aria-checked`, first child `<span class="hk-check hk-in-control" aria-hidden="true">` with
  the `done` tick (`svg.hk-icon.hk-tick`), the app's click toggling; a Send after them on the stage, said. CSS, from `taste.html` 115–122:
  `.hk-answers.hk-described > .hk-answer:not(.hk-own)` grid by rows, one column, `align-items: start`, row-gap 2, padding 9 16 10,
  wrapping; words `:not(.hk-note, .hk-check)` 600, line-height 1.35; `.hk-note` there 12 px muted, `overflow: visible`, `text-wrap: pretty`;
  `.hk-answer > .hk-check { align-self: center }`; one-line with box and note: columns max-content max-content 1fr; described with box:
  `auto minmax(0, 1fr)`, column-gap 12, the box `grid-row: 1 / span 2`. Ticked: new rules `.hk-answer[aria-checked="true"] > .hk-check.hk-in-control`
  (ground and tick) beside, not in, the `[aria-pressed="true"]` ones (faults 1536–1539 quote those). Rule 11 of `INTERFACE.md` says both.
- **11.** After the heading, as a group's (not inside the `h2`, which `themes.js:319` and `options.js:694` say today: both reworded):
  `.hk-settings-section:has(> .hk-heading + :is(.hk-on-heading, hk-themes-bring-back):not([hidden]))` a grid `minmax(0, 1fr) auto`, its
  other children `grid-column: 1 / -1`; the button `align-self: start; margin-top: calc((40px - var(--control-small)) / 2); margin-inline-end: -10px`
  (centred on the 40 line, the heading's 2 under it kept, its words ending with the groups). The settings stage draws one always (no
  options there), its check: the words' end on the groups' edge, centred on the heading's line, the first group where it is without it.
- **12.** New option `off` on `setting` (onoff): the gap row does nothing (*Only in the strip*): its control and `hk-reset` `inert`; the reason
  `span.hk-setting-off`, stacked in the value's place after the `hk-reset`, beside as the label's grey line. CSS: `.hk-setting-row > [inert] { opacity: 0.38 }`,
  `.hk-setting-off` faint, `.hk-setting-row.hk-stacked > .hk-setting-off { flex: none; white-space: nowrap }` (outranks the stacked `:not(…)` rule,
  whose text faults quote), in the label 12 px. `hk-place` writes its name only into a `.hk-setting-value` (`controls.js:204`), so none when off.
- **13.** `button.hk-tick-line` with `aria-pressed`: the in-control box, 12, the words, an `.hk-note` under them (column 2); greyed by `aria-disabled`,
  all but the note at 0.38, the note saying why always. CSS from `taste.html` 155–157. In `tick-boxes` (classes, a `use` line, rule 1's words: *a
  choice that goes with an answer about to be confirmed, never a setting*); its stage draws two under the boxes, one greyed, a press said.
- **16.** The rule in `INTERFACE.md` (*Animations*, line 151) and `motion`'s `fixed`: in Settings the speed is one row as any setting, name and grey
  line at the start, reset arrow and the four pills at the end, the kinds' switches under it. The motion stage drawn so: an `.hk-setting-group`
  *Animations*, its speed `hk-segmented id="app-motion-levels"` (buttons `data-value`, its `change` heard in place of the click) with
  `hk-reset` (default `normal`), then the kinds; the track after the group. Its checks read `#app-motion-levels [aria-checked]` and click its first
  button, which hold; the stage's `.app-pick` CSS (`stage.html:76–78`) goes if nothing else uses it.

## Group C, as planned to build (12-14; 10 and 19 committed 12-15; 17 and 18 committed 12-15, 18's draft said as `change`, the cards from the state before)

- **10 (committed 12-15).** `kit.css` after `.hk-place > .hk-badge.hk-on-icon`: `.hk-dot` 7,
  the accent, `.warn` amber, last in an `.hk-icon-button` at top 7 right 7 (5 on `.small`), a 2 px `--bg` ring; in a menu item
  at its end (`margin-inline-start: auto`, 6 from the edge). `topbar.js`: `markOf` (a shown `.hk-badge.hk-on-icon` or `.hk-dot`),
  `drawMenu` copies it to the item's end (a count as `.hk-badge.small`, `.warn` kept), the item's words the label before its
  first `, `, its aria-label the whole; `markMore` writes More's dot (`.warn` if any folded mark is) and label (*More, something
  new* / *More, something needs a look* / *More*), only where it changes; `marksChanged` from a MutationObserver on each bar's
  end column (redraws an open menu, focus kept). Stage: topbar option `dot` (none / new / warn, on the stage only), `shell.js`
  `dot`/`dotName` on Settings. `options.js`: icon-button's class `hk-dot`, a fixed line and a use line; topbar a use line.
  `INTERFACE.md` at the top bar's More and the badge's on-an-icon. Check *top bar stage at 400, marks folded*; the bell-first
  check's expectations moved (`turnItems` `New chapters19`, More's label). 14 faults after *shell More item does nothing*.
  Not done: the rail's `.hk-place` takes no dot (no CSS); none asked.
- **19 (B), built 12-15** (as below; the configurator's parts column takes `side` too, a sidebar by the rule;
  checks: layers' *a side region's bar seen only while in use* on bars the suite writes into the fixture, one
  `for`, and configurator's *side: the parts column's and the tabs' bars*). `<hk-scrollbar side>`: a side region's bar (a sidebar, an inspector, a column of tabs),
  at opacity 0 (`transition: opacity var(--motion)`), shown by `data-hk-in-use` which `scrollbar.js` sets while the pointer is
  in the region (its `.hk-scroll`, or the `for` element) or on the bar, focus is within it, it scrolled in the last 800 ms
  (the taste page's), or it is held (`hold`). The page's and a main view's bar stay as they are. Stage: `recipes/scrollbar.js`
  has no options; give it `side` (onoff) on the first box, and add `scrollbar` to the option loop's list
  (`configurator.test.mjs:57`). The configurator's own side panes (`app.js:493`, `.kc-side`) take `side`. `INTERFACE.md`: a rule
  of where (*Stillness and layout*), the scrollbar part's `use` in `options.js:357`. Kit lines: `kit.css` 1174–1200.
- **17 (side by side at 660, the arrow before the hex).** `themes.js` `makeDialog` (216): `.hk-themes-editor` 660 wide, the two
  `.hk-themes-colour` rows in two columns; `.hk-themes-colour` has no rule (each `hk-color` only as wide as its head, the arrow
  beside the square's middle): the picker `flex: 1`, the `hk-reset` on the head's line before the hex, as a stacked row's
  (`taste.html` section 17 and its CSS at the `/* 17` line draw it).
- **18 (only once saved).** `themes.js`: today `newCard` click calls `change(newPreset(before))` at once and an edit calls
  `editChosen` → `change` per step (the app saves and paints). Wanted: the cards unchanged until *Create* / *Save* (Done
  renamed Save), *Cancel*, Esc and × putting the colours back; the app still painted while editing. Open in the build: how the
  app is painted with a draft that is not in its presets (`change` says the whole state; the app's `store.save` paints the
  chosen preset): either the editor says `change` with the draft in the state and puts `before` back on cancel while drawing
  the cards from the saved state alone, or a new event (`preview`) the app paints from. Decide with the code, `theme.js`
  `themeStore.save` 371 and `paint` 225; `themes.test.mjs` holds the H8 checks that change.
- **15 (C, Agora's), read 12-15, planned, built 12-15 (at the end); the build below decided** (left to Claude by the owner, 12-15). Kit today (`kit.css` 2150): `.hk-settings` `230px minmax(0, 820px)`,
  gap 44, `max-width: 1180px`; the kit has no `@media` anywhere. Agora (A 417dbb8, `ui/agora.css` 9807–9824, 10379–10403):
  `.ag-settings-grid` `width: 100%; max-width: none; minmax(230px, 1fr) minmax(0, 820px) minmax(0, 1fr)`, gap 24, the side
  `width: 230px; justify-self: center`; window `@media (max-width: 1320px)` back to `230px minmax(0, 820px)` gap 44
  `justify-content: center`; `(max-width: 860px)` one column, the side not sticky, the tabs a wrapping row.
  **Recommended build, no query:** `.hk-settings { width: 100%; grid-template-columns: minmax(230px, 1fr) minmax(0, 820px)
  minmax(0, 1fr); column-gap: 44px; }` (no max-width), `.hk-settings-side { width: 230px; justify-self: center; }`. It
  measures the box, not the window, so it holds under any shell (a rail, a sidebar), which Agora's window queries do not.
  Against Agora's, by arithmetic (24 of page padding): 1920 section 550–1370 the same, tabs 150–380 (Agora 160–390); 1400
  298–1118 (Agora 290–1110, which is today's kit to 8); at a box under 1368 (window 1416) today's kit, from the start,
  where Agora centres 230 + 44 + 820 together from window 1320 (with a jump of about 130 at that width). 44 beside kept
  everywhere (a gap of 24 would give Agora's exactly above window 1320 but 24 beside below it). Under 860 one column is
  not in 15 (the kit's Settings has no narrow form; for H10's list if wanted).
  **Weighed:** Agora's window queries as they are (exact, but the kit's first `@media`, wrong under a rail or sidebar);
  container queries (exact in the box, but need a wrapper in the markup both apps have, or `container-type` on whatever
  holds `.hk-settings` through `:has()`, which collapses a parent sized by its content).
  **To change with it:** controls' *settings: the title on a line 40 …* check (`controls.test.mjs` 1477–1490) holds
  `most === '820,1180'` at a screen 1600 wide: becomes the section centred in the screen at 1600 (left (1600 − 820) / 2 =
  390 in), the side centred in the gutter, and at 1100 the side at the screen's start, 44 to the section. Faults
  `faults.mjs` 400, 406–408 quote the old grid line (408 the max-width, which goes): rewritten on the new line, plus
  faults on `justify-self: center`, `width: 230px`, the third column, `width: 100%`. The H5 comment over 2145 and
  `INTERFACE.md`'s Settings entry (914) say the centring; `options.js` 836's use line; the configurator's stage
  (`stage.html` 22) shown on `kit.html`; Agora's departure (`ag-settings-grid`) then goes at its carry.
  **Built 12-15, one change to the line above:** the 44 is the side's `margin-inline-end`, the first column
  `minmax(274px, 1fr)`, no gap: with a gap of 44 between three columns the empty third still takes a second 44, so under a
  box of 1138 the section came out 44 narrower than today's. So it is today's kit exactly under a box of 1368, and the
  same 550–1370, tabs 150–380 at 1920. The check holds the box at 1600, 1100 and 900 in a parent that centres (a flex
  column), so `width: 100%` is seen; Manhwara's centring of the 1180 goes at its carry too.
