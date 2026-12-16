# The house interface

How every project that takes part looks, behaves and feels. Its parts, icons, rules and motion
are the same in each app — not alike, the same: the look, which control is for what, how a list
is searched, filtered and picked from, how a screen is left and returned to, how a menu or a
sheet closes, a setting, a message. Its screens are its own: each project lays them out from
those parts, the apps not one like another, and a screen's frame is the kit's only where the
owner has decided it (4 below). A project takes part when
its manifest has the line `**House interface:** up to H<n>` (rule 14); MacroManager and the game
mods do not.

**Two parts.** This file holds the decisions: which part is used when, where things go, and why.
The **house kit** beside it holds them as code, so that two apps do not build the same thing
twice in two ways:

1. *The look* — colours and the themes, type, spacing, radii, motion.
2. *The parts* — every control, the list row, the search field, the selection bar, tabs, the
   message, the empty state. A part has a look or a behaviour of its own, and its options
   (*What each part may vary*). A larger part places a smaller one and picks its options, never
   restyles it: a figure it needs of it (a height, a quieter look) is one of the smaller part's
   options, or a new option of it. Checked: a rule of the kit's CSS reaching a part under another
   part's name sets only where it stands (its margins, place, width, display, a custom property
   it reads) and nothing of its pieces, whether its subject names the part or only reaches it in
   the page; the few still to become options are listed (`reviews/h5-2026-11-18/restyles.md`).
   Reason: restyled inside another, the smaller part is a second part under its name, unlike
   itself elsewhere and missing from its own page.
3. *The behaviour* — moving between screens (*Moving around*) and the layers over a screen
   (menus, sheets, dialogs), each one part every screen goes through, never handled by a screen
   itself.
4. *The screen patterns* — the frames the owner has made the kit's: the shell, Settings, an
   editor, a page of steps. The owner makes one only for a kind of screen several projects show,
   or for screens the owner wants alike: several projects showing one kind is a condition for a
   pattern, never a reason to make one (*How it changes* 2). The kit holds one for those projects, allowing what each needs (Settings takes every kind of
   setting row). There is none by default: a screen a project lays out its own way, where no kit
   pattern fits, fills a pattern of the project's own, built from the kit's parts and saved in
   the project (*How it changes* 2). A pattern's page lists the parts it places and the options
   it picks of each, as a larger part's does (*Its parts*, from its `places` in `options.js`,
   which a project reads too). Checked: on the pages and stages the suites open, a kit part
   standing in another part's own elements is on that part's list, unless it stands in what the
   part holds (a dialog's body, a panel); and every entry is found at least once, at its picks.
   A pattern places parts. It owns where they
   stand (its layout: their order, their sizes, the gaps between them) and never a piece of its
   own. A figure it needs is one of a part's options, or a new option of it. Checked: the kit's
   CSS under a pattern's classes sets layout alone. Reason: a pattern that dresses its parts
   builds a part a second time. The bell's list and the search's results were one list of series
   in a layer, built twice at two sets of figures (`LESSONS.md`, 2026-11-20). Held by a part, a
   figure is the same on every screen that shows it. The catalogue lists the look, the parts and
   the patterns each under its own heading, a pattern in a group of patterns alone (checked).
5. *The checks* — alignment, stillness, Back and scroll, the topmost layer closing alone — run
   from house-style on every app's screens before the owner sees them.

There are two kits, as the apps are built in two ways: `kit/android/` (a Gradle module in
Compose, with no resources of its own, its versions fixed in its build file) and `kit/web/`
(CSS and web components in plain JavaScript without a shadow DOM, so one stylesheet styles
them all, for browser and Windows interfaces of any framework). The web kit has an Android form
too, which the browser prototypes of Android apps use; a kit change touches both forms in one
commit, or says why one does not need it, and both theme implementations pass one shared table
of expected colours. `kit.html` shows every part of the web kit live, in both forms. A project
copies the kit word for word and never edits its copy; `check-shared.sh` compares the copy with
the kit at the change the project records. What stays the project's: its screens' content and
arrangement, its own patterns, its sections in the shell, and the parts only it has, built from
the kit's look and smaller parts and saved in the project.

**What is built.** What the existing projects' screens show is built in batches, each an `H<n>`,
each part designed for every project that shows the same kind of thing: first the web form,
the parts of Manhwara's desktop whole (its screens' and those its concept still draws), then the
Android forms: first the web kit's Android form with the prototype bar and its phone frame,
which the Android apps' prototypes are drawn on, then `kit/android/` in Compose, from what the
Android projects already have; Vocara's and Novara's web parts when one of them opens an
interface round (`LESSONS.md`, 2026-11-13; the order, the owner's word). The Android projects
wait for it in their interface work. A project moves onto the kit when the owner chooses, and
its move begins with a prototype of the whole app on the kit, agreed screen by screen before
the app changes (`templates/SPEC.md`, *Interface*); a part a project needs later is asked for
(*How it changes* 1). `kit.html` says of each part and option whether it is built or waits.
Where no kit holds a part, this file is the house interface for it, and a screen uses the
closest kit part (rule 14).

Reason, to keep with it: each project and each screen that designs its parts from nothing ends
up with its own way of doing the same thing — a picker of entries without the search and
filters the entries screen already has, a choice of two that is a switch here and a pair of
pills there — and every one of them is rebuilt once the owner sees it.

---

## Every platform

### The look

- **Dark, on one near-black base, `#141414`.** Surfaces are neutral grey steps lifted from it
  (`#1b1b1b`, `#222222`, `#2c2c2c`, `#353535`), never tinted.
- **One accent, the theme's, marks what to act on and never colours a surface.** A container
  is a surface step and the accent is the content on top of it. The default is Midnight Blue,
  `#6E9BE8`.
- **Every app has the themes, and they are presets the owner keeps.** The app ships eight as
  starting points: Midnight Blue (the default, first), Slate, Deep Purple, Forest, Teal, Lime,
  Rose and Amber, an accent each on the shared base; an even number, so their cards fill the
  rows. A preset is a name, a background and an accent, nothing more — every other colour is
  derived. Any preset can be chosen, edited, renamed, duplicated or deleted (all but the last
  one), and new ones added, as many as wanted; *Restore the shipped presets* brings back any of
  the eight that were deleted or changed. A shipped preset the kit takes back, kept still as it
  shipped, becomes the one that took its place, where it stood, when the app next reads the
  list; changed, it is the owner's and stays. There is no separate Custom slot: an own theme is a
  preset like the others.
- **Contrast is enforced, not picked:** text 8:1, muted text, the accent and the status colours
  4.5:1, faint text and outlines 3:1, on every ground text stands on, the nearest to it in
  lightness the measure (the background alone left a light theme's accent at 4.29 on its highest
  surface, 2026-11-08): the surfaces, and the hover's shade over a menu, where a red item or a
  picked one stands under the pointer. Coloured words under the pointer take the hover's shade,
  never the stronger one (a picked facet on it read 3.63 in Midnight Blue; the owner chose this
  over paler accents or fainter shades, 2026-11-08). The accent's own tint is a ground too, at
  12%: its words over every surface to the highest (a set chip in a panel), the grey words over
  the lower three (a checked row); a chosen chip under the pointer keeps its tint and takes the
  accent on its edge (16%, and 24% under the pointer, fell to 4.24 and 3.65 in Midnight Blue; the
  owner chose this, 2026-11-08); its × under the pointer, a sign, holds 3:1 on a 20% circle over
  the tint. A colour that falls short is moved toward
  white (black on a light background). A background too near the middle grey for any text to reach 8:1 is itself
  moved toward black (white, if it is light) until it can. No text colour is ever chosen by
  hand, so no theme can hide its own text.
- **Status colours** for statuses only: **green** for done and well, **amber** for a fault or a
  wait the owner did not choose, where things still work (look at this); **red** for what failed or
  does not work until the owner acts (a sign-in run out, a check's errors), and for what destroys
  something (H9, the owner's word, 2026-12-13). Each, where words in it stand on a tint of it (a
  badge, a notice), clears its floor there too, as the accent does. A category's own hues (a
  series' reading status, a chart's series) are the app's, chosen by it; one may be near amber
  or red without meaning a fault or destroying (Manhwara's *On hold* and *Dropped*, H3).
  **A status stands apart from the accent:** where the accent, as painted, stands within 0.1 of a
  status colour in OKLab, the green gives way to a lime and the amber to a yellow, each held to its
  floor as the rest, wherever the other stands further from the accent (Amber's warn and Forest's
  good, 0.053 and 0.036 from their accents; the owner's, 2026-11-22 and 11-23). Never the red for
  the amber, which is danger's, nor an orange, which stands by it. The red has no other: held to
  its floor on a dark ground any red turns pinkish, so a shipped accent stands clear of it instead
  (Rose's moved toward orchid for it, 2026-11-23). Reason: a warning or a done mark in the
  accent's colour reads as something that acts, and a delete in it as the button to press.
- **A score's gold**, `--score` (Manhwara's `#e8b84a`), for a rating's figure and its star alone
  (H5, item 13): no status, held to their floor. Reason: a site's score is read first in a line of
  grey figures, and the accent there would say it acts.
- **An app's own part takes the theme's colours by their names, never as written colours** (H8,
  Manhwara's re-audit, 12-12): a surface, a grey, the accent, a status colour, the score's gold —
  `--surface`, `--text-muted`, `--accent`, `--danger`, `--warn`, `--score` and the rest that
  `theme.js` paints — mixed from them where a shade between is needed. A category's own hues
  (above) are the app's. Reason: a colour written in is one theme's: it misses the floor the
  theme holds every other colour to, a light theme's or an edited preset's, and drifts from the
  kit's own red and amber beside it.
- The theme is painted before the first frame; nothing shows in another colour first.
- The system font, figures of one width wherever they change. A screen's title on two lines splits
  evenly (H5, item 13, Manhwara's), so no word stands alone on the second.
- Grey words for what is read beside the title (a row's figures, a line under it); the one
  line among grey ones that is moving (the chapter downloading among those waiting) in full
  ink, so the eye finds it.
- Rounded: large cards 18, controls 12, small parts 8 (px on the desktop, dp on Android).
- **Animations** are one setting, Off / Fast / Normal / Slow, with a switch for each kind of
  movement the app has; Off overrides every switch, held off under it. The kit's kinds (H7; the
  owner's word, 2026-11-24, their parts 11-25): **slides** (the marker, and the words' and icon's colour on its time),
  **fades** (a menu or panel, a dialog and its dimming, the tooltip, the message, the selection
  bar, the notice bar, a tick, the reset arrow, a field's reason, a cycle button's words),
  **unfolds** (the sub-rows, their row's chevron, a long text) and **loading** (the placeholder's
  fade and its light); an app names its own beside them. A kind switched off stills its parts as
  Off does, the others keeping the setting's scale. The pointer's and a press's shades, the
  switch's knob, progress, rows making way for one dragged, the scrollbar and the wheel's glide
  are of no kind: the setting alone moves them. Where the system asks for reduced motion the
  setting starts at Off; a choice, once made, is kept over it. In Settings it is a group of its
  own, *Animations*: the speed one row as any setting, its name and grey line at the start, the
  reset arrow and the four pills at the end (H9, item 16; Agora's), the kinds' switches under it.
  Reason: what one person finds too much is one kind, not all movement; and one who asked the
  system for less should not meet it first.
- **A menu or panel** opens in a fade and a rise of 4 toward where it opens, in 150 ms, and
  closes where it stood in 120 ms, the fade and the rise going back (H6, chikari's D5; the times
  and the rise back the owner's word, 2026-11-25), a press meanwhile landing on what is beneath
  it; both on the *Animations* scale, none under Off. What had focus or the pointer in it, or in a
  dialog, keeps its look while it fades — a field's border and ground, a button's ring, an item's
  shade — but for the item picked, which shows its new state (H8, Agora's dialog field). Closing,
  it keeps its layout to the end:
  its items where they were, one opened up its foot at its button. So a layer's layout (a dialog's
  too) is set on the part itself, only its display tied to its being open (`:popover-open`, a
  dialog's `[open]`): anything more a rule ties there is lost as the close begins, the layer
  fading out without it (Manhwara's bell list squeezed to 0 wide, 2026-12-02). Checked, static:
  `tools/closing-layout.mjs` of the project's kit copy on its own CSS, in its check step. Never drawn before it opens,
  not a frame of it as the page loads (H7, the owner's look, 2026-11-25). Reason: a menu gone
  without a trace reads as a fault when the pointer was not on it.
- **The marker that slides** (H7, chikari's D10; the owner's word, 2026-11-24): where one of a row
  or column is chosen or shown — pills joined in one bar, the top bar's places, upright tabs, the
  rail's places, those at its foot a group of their own — its ground is one block, which slides
  to the next one chosen in 240 ms, its width and height following; from one group to another
  it stands under the new one at once. The words' colour and thickening and the icon's colour
  change on its time, so an icon goes from the accent straight to grey, and the pointer's shade
  on one eases in and out (120). Only the marker travels: the screen it names changes at once.
  Pills apart keep their fade. On the *Animations* scale, none under Off. Reason: a ground that vanishes in one place and appears in another reads as two changes;
  one that travels shows where the choice went.
- **What appears fades** (H7; the owner's word, 2026-11-24): a dialog closes in a fade of 120 ms
  where it stood, its dimming with it, as a menu does; a tick box's tick grows in from 0.6 as it
  is ticked and goes at once; the reset arrow comes and goes in a fade; a field's reason fades in
  where its room is kept; the notice bar, drawn, fades in and comes down 4, its room taken at
  once; a cycle button's words cross-fade. Each 120 ms, on the *Animations*
  scale, none under Off. Only a change moves them: a list drawn again shows its ticks still.
  Reason: what is there at once where nothing was reads as a jump; a fade says it came. Many
  rows ticked or unticked in one press (all, none, a Shift run) show so at once, the box pressed
  alone fading (H8; Manhwara's request): each row's fades at once made the press's work grow with
  the list, 89 ms over 300 rows against 6.5.
- **What opens unfolds** (H7; the owner's word, 2026-11-24, and on FLIP 2026-11-25): a row's
  sub-rows opened by its toggle take their room at once, the list laid out once, at the press, as
  with no motion; then only what is in the window moves, in 240 ms as the row's chevron turns: the
  rows below slide down from where they stood and the box is uncovered top down with them. Closed,
  the box stays in the flow and the group's room is taken back by a margin of minus its own, so the
  list is again laid out once, at the press: the rows below slide up from where they stood,
  covering the box, and at the end the box and the margin go together, nothing below moving; the
  row's ground eases back from the press. A press while they fold ends the fold first, and so does
  the app turning the toggle. Only `translate` and a clip move, so no frame lays the list out
  (500 rows, the CPU slowed 4×, measured 2026-11-25: past the press's own frame, opening 1 or 2
  frames of 35 to 39 ms, as with no motion; closing 1 of 36 to 41 ms, where with no motion none is
  over 34; the first press, cold, 90 ms opening and 65 closing; the motion's other frames 8 to 25
  ms). A long text, More pressed, grows from its three lines to the whole
  text in 240 ms, its "…" gone at the press; Less folds it back, the "…" back once folded. A
  height grows only where nothing long stands below it: on a list it lays every row out each
  frame (500 rows, the CPU slowed 4×, measured: over a second a frame; refitted only as the
  list's width changes and its rows off the window skipped, still 4 or 5 frames of 40 to 96 ms
  folding, where a fade has none past the press's own). The press itself stays quick on a long
  list: the list refitted only as its width changes, its rows off the window not laid out (each
  kept at its height, still found, measured and reached by the keys), a group's sub-rows shown by
  its own mark, not by what its toggle says (500 rows, the CPU slowed 4×, measured: a press's frame
  63 to 144 ms, 1 to 2 s before; with motion or none the same), and no look asked of the whole
  list at a press: a list with rows that open, and a status picker whose menu is open, carry the
  kit's own marks (measured: a press styles the opened group's rows alone, 6529 elements over 5
  opens and 5101 over 5 closes before, 1479 and 89 after; its frames those with no `:has()` rule
  at all). A box out of sight leaves its scrollbar as it was, so one whose rows fit sets off no
  look of the list at each press (measured 2026-11-27, a box of three rows: 6393 elements over 5
  opens and 5920 over 5 closes before, 2261 and 858 after). On the *Animations*
  scale, none under Off; only the press moves them, so what is drawn open, or cut once its words
  come, shows still. Reason: what opens at once reads as a jump the chevron alone does not
  explain; rows that make way, or a fold, say where it came from.
- **What waits shimmers** (H7; the owner's word, 2026-11-24; at once, 11-25): a placeholder (a
  row, card or cover card left blank, a page waiting) shows at once as the load starts, fading in
  (120), and a faint light passes over it every 1.6 s for as long as it stands, which is only
  while loading. A busy list's faint leaves it be. The fade and the light are on the
  *Animations* scale, none under Off, where it shows still. Only its opacity and the light's
  `translate` move. Reason: a still block reads as stuck, a light passing says something is
  coming; shown at once, the load is answered at the press (a 300 ms wait, so a quick load showed
  nothing, was seen beside it and turned down), and a placeholder is pale enough without the
  faint.

### Which control for what

1. **Tick boxes** only to pick several rows of a list and act on them together, in the
   selection bar; or several of a set in one answer; or, with words of its own, a choice that
   goes with an answer about to be confirmed (*Send the 12 changes waiting first*, in a dialog;
   H9, item 13, Manhwara's). Never for a setting, never for one row's
   own action. Where it stands is the box's own option, the place never restyling it: in a
   control pressed as a whole (a chip with a picture, an answer, its own line) it shows that control's state; beside a
   heading (a group's pick-all) it sits on the heading's letters; on a picture (a cover's) it
   has a dark ground and a white edge. With words of its own the whole line is pressed, the box 12
   before them; greyed, all but its grey line at 0.38, the line saying why and staying once it can
   be ticked, so nothing moves.
2. **A switch** for a setting that is on or off and applies at once.
3. **A row of pills** (segmented) for one of two or more short choices that are compared with
   each other, all in sight, applying at once (*Day · Night · Auto*, a sort order) — as many as
   fit on one line at the narrowest width; past that, a menu. The chosen pill is marked in grey,
   a lighter surface: one of them is chosen, nothing to act on. Grey is the default for any one
   of several chosen; a project marks it in the accent where that makes more sense, and says why
   (Manhwara's place picker: a small screen's mark in the accent is what is being placed). On the
   low surface (a group of settings, an app's own bar) the bar under the pills stands one step up,
   on the middle surface, or it would not be seen.
4. **A cycle button** — one button naming the current mode, with the swap sign, switching on
   press — for two modes of one thing, where what matters is which one is on and the other is
   plain from it (*Hold* / *Toggle* for a key, *Simple* / *Expert*).
5. **Chips** for any number of a set at once (several statuses, several genres); a chosen chip
   is marked in the accent, unless choosing it removes the thing: then the danger red's tint, as
   what removes is red (H4). A chip may carry a small picture with a tick box before it (the
   series to remove from a library): the chip is the control, so a press anywhere on it ticks,
   and the tick stays the accent whatever the chip's tint. A chip that opens a menu (a filter's),
   chosen where what it picks is set, or its icon alone (*More*), is each the chip's own form,
   the filter that holds it never restyling it.
6. **A menu**, opened from a button showing the current value, for one of many, or for the
   actions on one thing. Its current item is shaded, more strongly than the pointer's shade
   (never the accent: it orders or chooses, it does not narrow), with no tick. A sort menu holds the sorts,
   then, under a hairline, the two orders of the sort chosen, named for it (*Highest first*,
   *Lowest first*), the current one shaded; a sort picked comes in its own order, the current
   one picked again stays as it is; a sort with one order shows that one, greyed. Its button:
   the order's arrow, the sort's name, ⌄ (the owner's pick, 2026-11-08). A thing's status (a
   series' reading status) is a status picker: a pill 32 high in the status's own colour on a
   tint of it, a dot, the name and ⌄, opening the statuses, each with its dot; under a hairline
   the action that takes the thing away, in red (Manhwara's, H3). With no status yet it says the
   app's words for adding (*+ Bookmark*), a + in the dot's place, never a grey dot, and the menu it
   opens is headed by the app's words (*Bookmark as*) and holds no action under the statuses:
   there is nothing to act on, and an action greyed there would never apply. The picker is the one
   way to put a thing in the library: it stands wherever the thing's status would show, empty
   until the thing is in, and no *Bookmark* button stands beside or for it; picking a status adds
   the thing (H5, item 19b; the owner, 2026-11-23). Reason: two ways in, a button in one place and
   a picker in another, ask the owner to learn both for one act. On a cover it is a chip at the
   top left, drawn as a badge on a cover is (22 high, 12 px 700, the badge's shadow, its middle
   the badge's): solid in the status's colour, the dark words on a colour, no dot; with no
   status, *+ Bookmark* on the sign's black at 60 %, seen only under the pointer, on the card's
   focus or while its menu is open, so covers not in the library stay bare (H5, item 10;
   Manhwara's Home). Reason: a cover has no row to stand in, and its status read at a glance is
   what tells the library's covers from the rest on a shelf. In a detail screen's first column
   it stands at a button's size, 40 high with 12 corners and 14 px, under the main action, the
   same before and after the thing joins the library, so nothing under it moves (H5, items 12
   and 19b).
7. **A button with words** for an action, saying what it does. At most one filled accent
   button on a screen: its main action. A minor action beside others (*Clear filters*) may be
   a quiet button: its icon and words muted, no ground but under the pointer (Atsumaru's), so
   it never looks like a link. A filled one that destroys keeps its red under the pointer, mixed
   with the ink as the accent's is (H9).
   A button may be small, 32 high, the kit's one small size: in the selection bar, a state line
   and a notice bar, among a list's tools (*Clear filters*, as high as the chips), and on one
   line with a row's small controls. On a raised bar (the
   selection bar) it is flat, no ground but under the pointer (a danger one the red's tint); on a tinted line (a notice, a
   stopped state line) it takes the line's tint over its own ground; in a heading's line (a
   group's in a list in a layer) a quiet button is 32 high, 14 px, in *See all*'s look. A button that also
   says how far (Manhwara's continue button: *141 / 144*, *Start*) is a progress button: its
   words at its start, a count of what is new and an icon at its end, and along its foot a line
   2 high as long as what is done, grey, in the accent while something is new (H3). A list's
   progress buttons share one width, what the widest needs for its words, its count and its
   icon (a card's past a row's line too, so the width holds however many the line shows),
   never under the width the app gives (Manhwara's 144), a column's floor never cutting
   one (H5, item 11: 144 cut *Chapter 142 +3*): none grows alone, so they stand as a column. Any
   button may be as wide as its column, its words centred: a detail screen's main action and the
   one under it (H5, item 12). An action
   in running text (Manhwara's *Log in* at the foot of its Downloads) is an inline button: the
   accent and 600, no ground or padding, the line's own height, underlined under the pointer;
   the accent makes it read as a link, the weight says it acts here rather than going somewhere
   (H3).
8. **An icon button** for a frequent action on a row (on the desktop with a tooltip). It may be
   small, 32 high: inside a row, and the selection bar's ×. One standing in the place of what
   gives way to it (a row's end) is round, on the raised ground, its icon 14. One leading to a
   screen or opening a list is lit as under the pointer while that screen is shown or the list
   is open (a top bar's icons). One pressed (a filter set) is in the accent on its tint and stays
   so under the pointer, where it takes the accent's edge as a chosen chip does, and while its
   list is open: the grey shade there read as off.
9. **A link**, in the accent, goes somewhere: another screen, or out of the app with ↗;
   underlined under the pointer. **Two exceptions. Inside a grey line** (a search result's makers
   and genres under its title, H9; the owner's pick, 2026-12-13, Manhwara's departure made the
   kit's): full ink among the muted words, the accent and its underline under the pointer. Reason:
   twenty results of five to eight links each in the accent drowned the titles; grey with a faint
   underline was too hard to tell from the words around it (2026-11-08), ink on the muted grey is
   told apart by its contrast. **And *See all*** (H5, item 6): at a shelf's end, in a group's heading line and at a
   list's foot it has the quiet look, the muted grey with › after it, under the pointer a ground
   and full ink, never underlined, and is still a real link. A screen of shelves in the accent
   gave as many accent words as shelves (the owner's, seen on Manhwara's Home), and one act has
   one look in every place. The quiet button keeps acting here; *See all* alone borrows its look.
   Its size is its own form for where it stands: 32 high at a shelf's end, 24 in a heading's line,
   at a list's foot the whole width, 40 high, 13 px 600. **A tag** is a link's second look (H5,
   item 13; a series' genres): a pill 24 high, 12 px in the muted grey on the highest surface,
   under the pointer the accent on its tint, never underlined, going to what shares the tag. A
   row of genres in the accent would be as loud as the shelves were; the ground says it acts. A
   chip chooses; a tag goes. A tag that leads nowhere (a site's genres no search takes, H8) is the
   same pill, still under the pointer, as text is.
10. **A slider** for a number on a range, its value beside it; tapping the value types it,
   clamped to the range but not snapped; its reset arrow stands on the value's open side (*A setting off
   its default*). In a stacked setting row the value and the arrow stand at the name line's end, the
   figures ending where the track ends, and the track takes the row's whole width (H8); another control
   of the row (pills before it) goes under that line with the track, as written (H9). Bare, its track alone, with no value box and no reset arrow, where something
   beside it says the value and clears it (a filter's value of one's own); the part holding it
   sets it in.
11. **Answer lines**, full width and one height, for choosing one answer of a question. Where the
    answer applies at once a press acts, and the message says what was done, with Undo: no
    checked state is left. Where answers are picked and then confirmed (a page of steps) they are
    a radio group, the picked one in the accent, the arrows moving the pick and the focus round
    them, a greyed one passed over (H8, Manhwara's library dialog). Under the pointer the grey shade, as every
    control's: the accent there would say *chosen* before anything is (Manhwara's accent border
    gives way). A grey line of detail stands beside the words on their baseline, 12 after them,
    cut with … where the line is short: it reads as part of the answer, where at the line's end
    it read as a second column. Answers that need explaining have it under their words, whole and
    wrapping, the words 600 (H9, item 8; Agora's question cards). Several of a set at once are
    a group of checkboxes, each answer holding first the kit's tick box, 12 before its words;
    ticked, the box filled and the answer picked in the accent, then sent together. The answer that destroys has its words in the danger red at rest,
    so it is told apart before the pointer is on it, and names what it does (*Delete 7
    chapters*); the red border over a tint of it comes only under the pointer (H4). One's own
    answer, for one none of the others gives, is the last line, the same box holding its name and
    detail at the start and its own small controls at the end (a number and *Set*, a search, or
    the status picker, *Pick a status* until one is, a pick answering at once: a status is picked
    the one way everywhere, and chips pick any number of a set, not one):
    it is no button, so it has no pointer shade, and while anything in it has focus its border is
    the muted grey. *Set* stays greyed while what is typed is wrong, the detail saying why; nothing
    found says so under the line, where its words are. Answers with a picture stand in a grid, two
    to a line in a question, each an answer line with its picture and its title over a grey line.
12. **A field** for typing: Enter confirms, Esc (or Back) leaves; a wrong value says why on its
    own line, and its button stays greyed until the value is right. A number is typed in a
    number field, its figures centred, stepped by ↑ and ↓ within its range and no spinner arrows;
    a click, or a dialog opening on it, selects what it holds, so typing replaces it (Sonora's
    *Go to page*, H8), Enter or leaving keeps it, what is no number puts the old value back
    (Manhwara's rating box, H3). Small, 32, in a row and in the selection bar, the bar
    making its field small. A number field may have its own icon at its start, faint (the
    rating's star, in the score's gold once something is typed; H6). A field
    with focus, the search field too, has its border in the muted grey, never the accent: the
    caret says where (Manhwara's accent focus gives way, and its search fields' 38 and 36 and
    icon 18 the kit's 40 and 16; H3). Fields one under another in a dialog have only the room the
    upper keeps for its reason between them, 23 from its box to the next caption (Manhwara's
    Asura login, Email then Password: the dialog's gap added to it made 39, too big; H8). A
    password field has an eye, a small icon button 4 in from its box's end, the box keeping room
    for it: *Show password* shows what is typed, *Hide password* hides it again, the change said
    aloud; a press with the pointer leaves the caret where it was. It is hidden again as its form
    is sent, so a password manager sees a password, and as its dialog closes; the system's own eye
    (Edge's) is not drawn beside it (Manhwara's Asura login; every app with a login, H8).

### Icons and signs

- **Every app draws [Lucide](https://lucide.dev) icons**, outlines on a 24-unit grid with a
  stroke of 1.8 and round ends: as SVG in the web kit, and in the Android kit as Kotlin image
  vectors generated from the same SVGs, so the kit carries no resources.
  No icon from another set or drawn by hand stands beside them.
- **One icon, one meaning, in every app:**

  | Meaning | Lucide | Meaning | Lucide |
  |---|---|---|---|
  | done, read | `check` | back | `arrow-left` |
  | waiting | `clock` | close; take out of a set, nothing destroyed (a chip, a queue entry) | `x` |
  | syncing, fetching | `refresh-cw` | add | `plus` |
  | a fault | `triangle-alert` | reset to default | `rotate-ccw` |
  | delete | `trash-2` | switch mode (a cycle button) | `arrow-left-right` |
  | edit | `pencil` | download | `download` |
  | settings | `settings` | home | `house` |
  | move to the front, do next | `chevron-up` | the library, what one keeps | `library` |
  | what needs you | `bell` | information | `info` |
  | search | `search` | locked | `lock` |
  | filter | `sliders-horizontal` | theme | `palette` |
  | more actions | `ellipsis-vertical` | leaves the app | `external-link` |
  | a list as rows (its view switch) | `list` | as wide cards | `image` |
  | as a grid of covers | `layout-grid` | | |
  | a list's order, highest first | `arrow-down-wide-narrow` | lowest first | `arrow-up-narrow-wide` |
  | a row moved by hand, its handle | `grip-vertical` | | |
  | a row one place up (where the order is the list's purpose) | `arrow-up` | one place down | `arrow-down` |
  | paused, pause (work the owner holds) | `pause` | resume | `play` |
  | a score, a rating (in `--score`; H5, item 13) | `star` | | |
  | show a password (its field's eye) | `eye` | hide it again | `eye-off` |
  | an overview of everything (a dashboard; from here on H9) | `layout-dashboard` | statistics | `chart-column` |
  | reading, the reader | `book-open` | the pages one under another (its strip) | `gallery-vertical` |
  | how far one is | `percent` | unread again, from here | `undo-2` |
  | an account | `user` | sent with one's login | `key-round` |
  | keys, shortcuts | `keyboard` | animations | `sparkles` |
  | a folder | `folder` | on this device (a downloaded chapter) | `hard-drive` |
  | kept a while, then let go by itself (a cache) | `history` | a branch (git's) | `git-branch` |
  | copy | `copy` | a link to a thing | `link` |
  | send a file up | `upload` | pinned, kept at the top | `pin` |
  | comments, what people say | `message-circle` | a favourite | `heart` |
  | report to its site | `flag` | a picture (attached, sent) | `file-image` |
  | the whole screen | `maximize` | leave it | `minimize` |
  | a pane over those beside it | `maximize-2` | back beside them | `minimize-2` |
  | a panel at the window's left, shown or hidden | `panel-left` | one step less (slower; one step more is *add*'s) | `minus` |
  | the kit's groups of parts (the configurator; H7): the look | `droplet` | controls | `sliders-vertical` |
  | menus, panels and dialogs | `panel-right` | lists | `rows-3` |
  | messages and states | `message-square` | content | `file-text` |
  | moving around and the bars | `compass` | patterns | `panels-top-left` |

  A meaning not in the table is added here before an app uses it, so two apps never pick two
  icons for it.
- ⌄ opens a menu or panel here; › opens another screen; ↗ leaves the app; ‹ › step through. A
  list's order is its arrow (the table) wherever it shows: after a column's name, in a sort
  menu's button, on a direction button standing alone — never a ⌄, which opens.
- A control as wide as its words has its signs where every platform puts them: an icon for what
  it does or shows before its words, ⌄ after them, a button acting on it after it. Words set to
  an edge of a room wider than they are (a column's name in the head row) have their sign on the
  open side: after words set to the left, before words set to the right, so the words keep
  their edge. Nothing is mirrored to suit the end of a line (designs, the search's sort,
  2026-11-08: no design system does it).
- An icon in a line of words (a lock before *Early access*, a sign of a state in a grey line) is
  their size a step up, 15 beside 13 px and 14 beside 12, in their colour, before them, its
  middle on their capitals', so the line keeps its height (H3).
- In a list of hundreds of rows, and only there, an icon may be drawn with no element of its own
  (the web kit's `maskIcons` and `data-mask`, H9; Manhwara's rows of chapters): in an icon button, a
  grey line or a small one, as large, in the place and in the colour its svg would be.

### Stillness and layout

- **Nothing moves or resizes on a pick, a tick, a switch, a keystroke, a count changing or an
  answer arriving.** A control whose words change keeps the room of its longest words. Among
  others on its line (a filter's button, a pill, a cycle button) the room is its own: its words
  at its start, a ⌄ at its end. The last at a line's end (or the first at its start), free room
  beside it, takes its room from the line: the line wraps on the longest, the control as wide as
  its words against that edge, so only its own inner edge moves, and what it opens, anchored to
  that edge, stays put. Something that can be
  absent keeps its place or is greyed; a line that can show an error keeps its room; new things
  appear only below what was touched, never above it.
- **A row opens in place only to its own sub-rows** (a series to its chapters in a queue), by a
  › at its start that turns to ⌄; the row opened stays where it is on the screen and only the
  rows below it move. Anything more than its sub-rows opens on its own screen, sheet or panel.
- **A control answers only on itself and its own words,** never on the space around them: a
  switch's or a tick box's words toggle it (on Android the whole setting row); a field's caption
  does not take the caret, and stays the field's label for a screen reader.
- **A late answer never paints over a newer one:** a preview or a search that comes back after
  a later one is dropped.
- **Things side by side share one middle, and a text is placed by its letters:** the middle of a
  text is the middle of its capital letters, never of its line box, so a label beside a switch,
  an icon or a button sits on that thing's middle. Two texts of different sizes side by side share
  their baseline instead. A text over or under the thing it labels, centred on it (a rail's label
  under its icon), shares its axis. The house alignment check measures all three on every screen.
  In a control of one height (a button, a pill, a chip, a tab, a tag, a badge) the words start on
  a whole px of it (H8): at a part of one they round apart from their ground and stand 1 px off it
  at some heights on the screen. Words all in small letters (*agy*) look lower and are left so, or
  they would stand off the words beside them.
- The rows of one list are one height, its columns one width; every list's tick boxes stand at
  the same distance from its edge.
- A panel or menu opens where there is room, upwards near the bottom, never off the screen.
- **A panel fitted to what it holds has no control that changes how much it holds** (H8, the
  owner's word, 12-05): such a control (a switch or a filter that adds or takes rows) goes on
  the page the panel leads to, or in Settings where it is the app's. Reason: the panel grows or
  shrinks as it acts, moving the control under the pointer, and at its head it moves too where
  the panel opened upwards from its foot (the bell's at the rail's); kept at its opened size or
  at six rows high, it stands half empty. Taking away the row acted on (*Mark read*) is a list's
  own: the rows under it rise, focus on the next.
- Bars across a screen are decided on arriving at it, never while it is looked at.
- **A scrollbar shows wherever its box scrolls; a side region's only while it is in use** (H9, the
  owner's pick, 12-13; Agora's three bars side by side): the page's and a main view's always; a
  side region's (a sidebar, an inspector, a column of tabs) while the pointer or the focus is in it,
  for a moment after it scrolls and while its bar is held, faded in and out, taking no room either
  way. Reason: a bar says there is more and lets it be dragged, which in a side region matters
  while one works in it; shown always, the bars at the regions' edges read as lines dividing the
  screen. Weighed: none there at all, which leaves nothing to say a list goes on below.

### Movement

How fast a screen answers and scrolls, judged by one set of rules on every screen (H8, from
Manhwara's Round 19); what moves as an animation is *The look*'s motion. A screen names its kinds
of movement, those it has a reason for (reading, browsing a list, reaching a far row of a long
one fast): that movement is *normal* and seamless; any other is *abnormal*, which may degrade
gracefully, what covers it costing only while it happens.

- **A click is answered at once:** a move between screens complete, its text and the pictures
  in view painted, within 50 ms, every time; what only a remote source has, the screen within
  50 ms and its parts filling in as they come, never a blank screen. A reload within 500 ms.
- **Normal movement is seamless, every frame:** no frame with a blank picture or row in view,
  none held over 34 ms, judged frame by frame, never at a percentile: one blank cover is what
  the eye sees. Its speeds come from a recording of the owner's own use, the hardest recorded
  and 1.25 times it, never from a stress test.
- **Abnormal movement degrades gracefully:** what is late fills in, nothing breaks, nothing is
  blank half a second after it stops; what covers it has its costs as numbers (memory added and
  given back, no idle work, no extra request).
- **Idle is quiet:** two seconds after the last input, nothing the person started running, no
  timer runs and no request goes.
- **Memory stays flat:** over a session within about 10 % of where it stood after the first
  pass over the screens; the page's elements under a cap the app sets.
- **A remote source is asked only for what is looked at or near,** every ask through one gate.
- **One place:** how screens load lives in one part of the app that imports nothing of its
  screens, every number and timing in one file; a screen names what it shows and its kinds of
  movement, never how it loads. The first is Manhwara's `web/src/movement/`; a second web app
  that needs it lifts it into the kit (`KIT.md`) rather than writing its own. A mechanism stays
  only while normal use shows its gain (`templates/DEVELOPMENT.md`).
- **One check, every screen,** in an app with a long list, pictures or a reader, run as the
  alignment check is: the recorded movement played on each screen at its speeds, every frame
  read for a blank or a hold, every move between screens timed, each judgement shown to catch
  a fault planted for it.

### The parts every app has

Each is one part of the kit, used everywhere the app shows that kind of thing.

- **A list of things.** A heading, with the count where the list wants one; a search field (its × empties it; Esc leaves
  it, the text kept); filters as chips or menus over the list, the active ones in sight and
  cleared in one go; a sort when there is more than one useful order — in a list with columns,
  a column's name in the head row sorts by it in its own order, a second click the other way;
  the head row lower than a row, its names small, in capitals, faint; the columns at their
  widths where the list has room, and as it narrows, what gives way, in order: the title's room
  past its longest title; the other columns, down to their floors; the gaps between columns,
  down to 12, but only as far as that brings a title whole that is cut at the written gap (a
  title cut either way gains a few letters and stays cut, while the columns lose their air);
  the title, down to its floor (200 px, about 20 characters of a long title beside its cover, or
  its longest title where that is shorter); the gaps, down to 12, so the title keeps its floor;
  then a column hides (*Columns* below), the gaps and the title taking back its room first. No
  gap narrows after a tick box or a row's toggle, so the cover and title stay where they are.
  Rows of one height
  (64 px on the page, 44 in a box, unless the list needs its own), a line between two rows and
  none under the last. Two kinds: a list on the page, scrolled with it, has rounded rows —
  their line curving down at its ends, the hover a surface, both rounded; a list in a scrolling
  box of its own stands on a ground of its own, its rows square from edge to edge, the hover
  the faint ink; a turn of the wheel moves it by whole rows, gliding, so from a row's edge it
  ends on one — only the distance is set, and the bar or a key may leave it between two rows. A
  third kind, **a list in a layer** (a panel or a dialog over the screen: the bell's list, what
  the search finds), has the page list's rows set in the layer: rounded, 6 in from its edge (the
  layer's own padding, or where the layer has none the list's inset, which what holds it sets and
  which is 0 by itself, as the slider's; reason: a pattern places a part and never restyles it,
  the owner's word, 11-23), a
  line over each curving at its ends, one surface up under the pointer and what stands on that
  surface at rest (a letter's circle, a button on its own ground) one further up there, so
  nothing sinks into the row, the layer on the
  dialog's ground (`--surface`); 66 high with one grey line under the title and 78 with two, the
  grey lines 12 px muted, the cover the page's, 36 × 50 at radius 6; what stands at a row's end
  (its status, one action) 8 from it, a status in a column, starting at one line on every row.
  Reason: a menu's rows stretched into a panel read as a menu, not as the list it is (the
  owner's walk-through, item 4, 11-22). **A row's end may give way** under the pointer to the one button that deals with it:
  what it says (the badge, then a time 12 px faint at the end: what every row has at the edge, the
  times' ends level, and the badge, which few have, inward, of one least width so the counts'
  starts are level; the owner's word, 11-23, the time first at the edge had left a gap at the end
  of every row without one) stands until then, the
  button small (32) and round in its place, on the raised ground, its tooltip what it does where
  its name would not say (*Mark read: the chapters stay unread*). With the keys it is in its
  row's Tab order and shows while focus is in the row, so the pointer is never the only way. Its
  rows may scroll on their own, in whole rows, 396 at most (six of 66; five of 78, 390, where
  its rows have two grey lines; reason: the kit's bar says there are more, and a sliver of the
  next row reads as a stray line, the owner's word, 11-23), the kit's bar beside them, the heading line and the
  foot staying in sight. Its rows may be chosen from a field that keeps focus (the global search):
  the chosen one shaded as under the pointer, with ↵ at its end as a key sign, its room kept on
  every row so nothing moves as the choice does. Over its rows its heading line as a page list's
  top, the heading 18 px 600 with its count after it at the same size, muted; its groups 12
  apart, their heading lines 44 high, 14 px 600 in full ink, one action at the end at its own
  size, 32 high, 14 px muted, as a shelf's (a quiet button acting here or *See all* going, one
  look). At its foot the layer's whole width under a hairline: a link 40 high, 13 px (*See all* in
  its form at a foot, any other in the accent with its count muted before it), then the app's
  setting where it has one, a setting row in its form at a foot, 13 px muted. Empty, the empty list's one centred line in its form in a layer, faint. It has no head row,
  no picking, no filters and no columns. Reason: the bell's list and the search's results were
  one list built twice at two sets of figures (H5, item 20); one kind holds them at one. Tick
  boxes appear for picking several (a long press on Android; on the desktop a tick box on every
  row, faint until its row is hovered, in full while ticked, the others staying faint: a ticked
  box, filled in the accent, stands out by itself; H8, Manhwara's request) and bring
  the **selection bar**, floating at the screen's foot so nothing in the list moves: how many are
  picked of all (*Selected 3 / 54*: *Selected* and */ 54* muted at the regular weight, only the
  count bold in full ink, its figures of one width), then *Clear* in the accent, which leaves
  picking as Esc does, then the actions on them, flat (*Delete* — the count stands once, at the
  bar's start; red, its tint under the pointer); a rating stands in the bar as a small number
  field, its star at its start (faint, gold once something is typed), *1–10*: Enter rates every
  row picked, says so with Undo and empties it (H6, chikari's D6; the owner's third look,
  2026-11-24). Reason: each action applies by itself, so nothing gives way to a field and back;
  the count of all says how much of the list a press reaches. An action that must ask first
  stands last and asks inside the bar (*Delete 5 series? · Cancel · Delete*), never in a dialog
  over the list: the question at its start, the bar no narrower, the confirm where the action
  stood, so a second press needs no aim. Reason: one press that removes three hundred series
  with only an Undo in a message that fades is the one place a second press earns its place. On the desktop the head
  row's tick box picks every row shown; Shift-click does to the run from the last box clicked
  what that click did (ticks after a tick, unticks after an untick), and is a plain click with
  no click before it or straight after another Shift-click; a press on a tick box dragged over
  others picks the run (or gives it back, from a picked box), a row moved back over — the
  first too — as it was, the list scrolling at its edges, or the box inside it that holds its
  rows (H9); Ctrl+A picks every row shown, Esc
  none. A press on a tick box, or on a row's switch, styles its own row and not the whole list
  (H7): a row, card or cover picked, the list holding one and a row switched off carry the kit's
  own marks, which the look reads, not the box's or the switch's state (500 rows, cards or
  covers, measured 2026-11-27: a press styles 60 to 470 elements, as with no `:has()` rule at all;
  1306 to 9500 before). Reason: a long list answers a press as quickly as a short one.
- **A picker is that list.** Choosing one or several things of a kind opens the same list the
  app shows for that kind — its search, its filters, its sort — in a sheet or a dialog, with
  the current choice marked. A picker is never a bare list of names when the app has a screen
  that lists those things better.
- **An empty list** keeps its heading and says, in one centred line, what would be there and how
  it gets there, with a button under it where the how is one action (*Import a book*). It has
  its own smaller forms: under a group's heading line 24 above and below; in a list in a layer 22
  above and 26 below, the line faint.
- **A page waiting** (H7, Manhwara's ask; the owner's word, 2026-11-24): a chapter opened cold
  shows, where its pages will stand, one page as a placeholder, the reader's width and a page's
  usual height, with what is coming on it: the chapter's title and *Loading…*, centred, read
  aloud as a status. It shimmers as every placeholder does. The reader stays the app's
  own screen; the kit gives the page waiting.
- **A setting** applies at once; there is no Save. Its row in the settings list says what it
  currently holds, never what the screen is for. Every setting the app has lives in Settings;
  it may also stand where it is used — the same control on the same value (the reader's text
  size on the reader).
- **Presets** — named sets of settings, the themes the first of them — are chosen, edited,
  renamed, duplicated, deleted and restored the same way in every app. A project picks how a
  change is kept: at once, with Undo, as the themes are; or with *Save* — a bar at the foot,
  *Discard · Save as new · Save*, while the chosen preset differs from what is kept — for values
  tuned together and tried out live before they are kept (a microphone's chain).
- **A setting off its default has the reset arrow.** Whatever control holds it — a switch, pills,
  a cycle button, chips, a slider, a field, a colour — the arrow stands beside the control on its
  open side (for a slider, beside its value) while what it holds differs from the default, and
  puts that one setting back; its place is kept while it is away, so nothing beside it moves. The
  open side, as a sign's: before a control set to the right (a setting row's), after one set to
  the left (under its label), so its kept place is never an empty indent; under its label at the
  whole width (a stacked row), at the end of the label's line, as nothing fits beside it, and
  before the value in words that ends that line (H8, the owner's word, 2026-12-10: after it, its
  kept place left the words short of the edge most of the time). A slider there brings its value
  and arrow up to that line's end, its track the row's whole width under them. A setting
  with no default worth returning to (a name the owner gave, a mode with no usual side) has no
  arrow, and keeps no room for one. A whole group is reset by one button only where the group has a default of its own
  (*Reset to the calibrated values*); a screen's settings are otherwise put back one by one.
- **A setting that would do nothing now** (while another holds: the gap between pages, read only
  in the strip) stays, greyed: its control and arrow at 0.38 and out of reach, its reason in the
  faint grey where its value would stand (stacked, at the name line's end; beside, as the name's
  grey line), no row changing height (H9, item 12; Manhwara's). Hidden, it would be looked for.
- **A change** applies at once and its message offers **Undo**: one line, *what: what
  happened*, a long name cut at 40 characters.
- **Ask first** only where Undo cannot reach: several removed at once, or anything outside the
  app that cannot be taken back there. The question is one sentence of what will happen; its
  button names it (*Delete 5 chapters*), never *OK*. It is asked where the action was given —
  inside the selection bar for picked rows — and in a dialog only where there is no such place.
- **An action that would do nothing now** is greyed, never hidden, and says why (a tooltip on
  the desktop, a line on Android).
- **A problem** is one line of what happened, beside the button that deals with it.
- **Progress** says how far along: a bar with no mark at its end; a ranked bar (a length, not
  progress) has nothing behind it.
- **What needs the owner** is one bell, with a count, opening a list where each item has the
  button that deals with it. An app may keep its bell for one kind of news the owner looks for
  (Manhwara's new chapters); a problem with the app's own work (a login run out, a sync's
  question) then stands in a notice bar over the screens it bears on, its button in it, and never
  in the bell as well (H9, Manhwara's, left to Claude by the owner 12-15).

### What each part may vary

Each part names its options; a project picks among them freely, and asks only as *How it
changes* 1 says: for a gain named on a screen that no part or option gives. A project's own way
of doing what a part does moves to the part; an option is added only where some apps need it and
others do not, as a better default beats an option. Agreed, each built in its batch
(most are at H2; `kit.html` says which wait) and shown on `kit.html` before a project uses it.

**The app's own, and the kit's** (the owner's word, 2026-11-18). What a part holds of the app's
own content — which of its things gives way first and which stays, how many there are, their
words — is the project's, written in its markup, with the kit's default where it writes none: only
the app knows what matters most in it, and nothing drifts, as how the part looks and behaves
stays the kit's. The kit checks the mechanism once, never each project's choice, and a project
asks nothing to set it. How a part looks — its sizes, gaps, radii, colours, a field's least and
most — is the kit's, varied only by the options below, so the apps never drift into looks of
their own. No part changes at a width written in pixels: where it changes with its room, it
measures what fits, so it holds as the words change (a rename, a translation). The top bar is
the first built so (H5); a part built before follows when it is next changed.

- **Pills:** one width, the longest's, or each its own word's; with a count, its room kept so the
  pill keeps its width as the count changes; with a swatch of colour; joined on one ground, or
  apart, only the chosen one with a ground (Manhwara's library).
- **A place picker:** one of several places on a screen (where a label goes), each a small
  screen with a mark where the thing would stand, the chosen one's mark in the accent; its name
  in the setting's label line; the arrow keys move between them (H4).
- **Chips:** with a count; with a swatch of colour; with a picture and a tick.
- **A field:** a number with its unit, stepped by ↑ and ↓, clamped to its range; several lines;
  a monospaced one for code. **The search field** a pill or a field's shape, the same behaviour;
  large, 48 high, as the head of a dialog that searches; small, 32, on a line of small controls
  (beside a filter's chips, in one's own answer, in a list's head row, then 48 high), what holds
  it making it small; in the body's
  type wherever it stands; or drawn as a button that opens that
  dialog, the field's look and size, its words faint, its key sign (*Ctrl K*, 20 high) at its end
  (H5, item 20).
- **A slider:** words at its two ends (*gentle · strong*); its value said as a word (*The end* at
  100, the other values their figures), still typed; or a few stops, each a word (*256 MB* … *10
  GB*), stepped and never typed, as nothing between them can be; the value's room its longest
  word's, so the track never moves (H4); a mark at its default, a short line across the track in
  the faint grey, where the thumb returns to and under it there (H4).
- **Answer lines:** with a grey line of detail, beside the words or under them (H9); several ticked
  at once (H9); one in danger red; an own answer typed in place; a grid of candidates.
- **A button:** small. **An icon button:** busy, its icon turning while it works.
- **A setting row:** the label and value stacked over the control (the value in words at the
  label line's end, the control 8 under them at the whole width; H4). The label and value are 13
  px; the control keeps its own type, the body's (pills, chips, a slider, the place picker).
  Doing nothing now, greyed with its reason (H9).
- **Text cut short** shows whole in a tooltip, and only while it is cut (H9).
- **A menu item:** with a detail or a count at its end. **A filter's facets:** one picked, several
  ticked, or three states, ticked or left out (H6). **A dialog:** a title with × at its end,
  a hint under it in the faint grey; the × closes it as Cancel does and is never where focus
  starts, as Enter there would close what was just opened; a text field it opens on has the caret
  after its text, so typing adds to it (a rename), a number field its value selected (*A field*,
  H8); 560 wide for what is wide, as a table
  of keys, 920 for code (about 115 letters a line; Agora's changed files, H9), 440 otherwise; an action that resets at its foot's start, away from the main one (H4);
  at the top, 12 % of the window's height down, a column whose parts shorten as the window does,
  the dialog itself never scrolling (H5, item 20: the global search's).
- **A list —** *its kind:* on the page, in a box, cards (a card's picture may glow, blurred,
  behind it: dimmed on a dark theme, bright and faded on a light one, so the words read over it), a cover grid (a badge on a cover's top corner; its status picker under the title or, *Status on the cover* (H5), as a chip on the other top corner, where the tick box stands when rows are picked, so not with picking; a sign on its bottom one, 26 round on black at 60 %, a white icon, its words a tooltip: Manhwara's change waiting to sync, H3; the title as tall as its lines, two at most, what follows it at the card's foot, level across a line of covers); several kinds with a view
  switch of icons at the end of the heading's line, its head row the same over each,
  a sort menu in place of the column names where none stand. *Its top:* the count or none; a state line on the heading's line (the state of the work the list holds, at that line's end, before a view switch or the filters sharing it, so only its start moves as its words change and its buttons stay put, H8; as wide as what it holds, 40 high whatever it says, grey words, its buttons small 12 after them; a stop the owner did not ask for on the amber's tint, its buttons the same tint over their own ground, so they stand from it as from the page: Manhwara's Downloads, H3); the heading and its
  filters on one line. *Its
  head row:* names that sort; the search field in it beside the first name; a toolbar in place
  of names; none, in a list of groups (each group's heading line its pick-all, as Manhwara's
  *New chapters*) or one without picking, a sort menu then in place of the names; sticking below
  the app's own top bar. *Its rows:* a picture at the start (a
  cover; a letter in a circle where a thing has no picture); a bar (progress or a share, its figures in a room of their own so a count changing never changes its length); a switch, the row faint
  while it is off or its thing is unavailable (its words at 60 % of full ink, grey words, picture
  and controls as they are; the switch's knob, or the row's own words, say which); controls in columns: a status
  picker, a continue button (in place of the figures; at a card's end; across a cover card under its title) and a
  rating (56, after the status; on the status's line under a cover), as Manhwara's library (H3); sub-rows opening in place (in a scrolling box of their own, their words under the title; built so far for a list on the page that does not pick); the typed words marked; the
  picture and title opening the thing (a link, or a button where it has no address; the title in
  the accent under the pointer; only they open it, the tick box still picks; on a card whose text
  holds links of its own, as Manhwara's search results their makers and genres, a link cannot hold
  them, so the picture and the title are each a link, as in *One row*, and the picture, the text
  and the card's end its columns, the end's room the app's so it lines up down the list, H8).
  *Groups* under headings (a status, a day: *Today*, *Yesterday*), each with its own pick-all
  where the list picks; without picking, groups still share one grid (Manhwara's queue,
  *Finished*, *On this PC*), and a heading with no tick box before it starts at the list's
  edge, on the line of the screen's title and the rows' own.
  *Columns:* 24 apart, or 12 in a dense list (24 narrowing to 12 only to bring a title whole,
  or to keep the title at its floor, *A list of things* above): the columns are as wide as their
  words, so the gap is the only room between them beside the title's wide one. Figures are set
  to a column's end, so their digits line up. Words and times (a status, *1 h ago*) are set to
  its start, so a column's spare room never meets the next one's in a single gap. Where the list is
  too narrow for every column at its floor, 12 apart, beside the title at its floor, they
  hide in the order of importance the app gives them, the least important first, the next only
  while the rest still do not fit; the title never hides, and is the one column that goes below
  its floor, once nothing that can hide is left (cut text ends in "…", where a bar or a figure
  cut would not read). A list whose rows open keeps its last column 24 from its end, the room
  its sub-rows' box keeps for its bar, so both end at one line. Sub-rows give way by the same
  rule, as a list of their own: their first column their title, the others hiding in the order
  the row's columns they stand for do (a chapter's state as the row's Status), measured on their
  own words, so a sub-row may keep a column its row has hidden (the owner's, 2026-11-22: a
  column cut to "…" alone said nothing). Reason: "…" alone tells nothing a hidden column does not.
  *Sort:* by the column
  names, by a menu holding its orders (*Menus*), or by the direction button alone where there is
  one sort; at the end of its line, on whichever line the tools wrap to, keeping the room of its
  longest name, nothing mirrored; beside chips, the menu's button unoutlined, as *Clear
  filters* is (it orders the list, the chips narrow it), at their height, or outlined as they are,
  the project's pick (2026-11-08: Manhwara's search takes it, as everything else on its line is
  outlined). *The tools' lines* (the search's second pass, the owner's word, 2026-11-08): the
  search field first, filling the line the filters leave, the typed words kept in it and the
  results refining as they change, as high as the chips on its line; then the common filters, one
  width; then *More*, the filter icon alone in a chip, on that line, opening a panel of the
  rarer filters' chips (and a lone chip such as *Hide bookmarked*), a badge on its corner
  counting those set (Atsumaru's, the owner's word, 2026-11-08). No line of the filters applied:
  each set chip shows its value. Under them, a second line: *Clear filters* at its start, the
  sort at its end. A view switch stands at the end of the heading's line.
  *Filters:* chips, or chips each opening a menu of facets — the
  chip naming its filter, or once set its value, with its own ×, the chips of one width (a value
  cut short whole in its tooltip); a facet with a count at its end (a count of 0 greyed, saying
  why), several ticked in columns under a grey line, or one picked and the menu closed, the picked
  words in the accent either way, with no ✓ and no room for one (H9, the owner's pick,
  2026-12-13, over the ✓'s room of 2026-11-08): the room stood a menu of several 37 in on its left
  and 13 on its right, uneven beside a menu of one. Its cost, named and taken: a pick is told by
  its colour and a slightly heavier drawing alone, short of WCAG 1.4.1 (colour not the only
  sign) for who cannot tell the accent from ink; a screen reader is still told it is ticked, and
  the chip still names or counts what is set. **Three
  states** (H6, chikari's D3; the owner's word, 2026-11-24), several where a thing can be left out
  (genres): a press goes off → ticked → left out → off, the menu open, and Space and Enter the
  same; left out, the words struck through in the muted grey, with no × (H9), the
  count unstruck, and its name read with *left out* (ARIA's *mixed* alone reads as *partly*);
  the chip counts both, its tooltip naming the left out after the ticked; no grey line at its head
  tells the rule (H8, Manhwara, 12-10, over H6's). Reason: red is kept for what destroys or does
  not work (*Status colours*), and leaving a genre out is neither. The menu's content 12 from its sides, measured to what is
  seen (the words, the count), and as far from its top as from its bottom, 18 where rows are (the
  panel's 6 round them); a facet under the pointer shaded as in a menu, rounded and 6 in
  from the panel, at the hairline's strength (the owner's word at the pictures, 2026-11-08: one
  inset on all four sides would take the shade to the panel's edge); for a set
  too long to list, a search field over the facets (a field over a list, *On
  the desktop*, *Keyboard*), drawn as the menu's head (H9, the owner's pick, 2026-12-13): no box,
  the panel's whole width from its top, 40 high, a hairline under it, its icon where the facets'
  words start and its × where their counts end (a bordered field inside a bordered panel read as a
  box in a box); anywhere else a field keeps its box; the picked ones first, as
  many as the app gives and a grey line for the rest; a value of one's own (a length, an age)
  as a last facet whose words follow a slider under it, the slider bare and set in to the facets'
  words, picked where it is let go and the menu left open (Manhwara's,
  search review point 7, 2026-11-07); *Clear filters* greyed while nothing is set.
  *Picks:* a menu on the head row's tick box, opened from a ⌄ beside it, the box keeping its
  click (*All · None · Invert*, a line, the app's own rules, each picking the rows shown that fit
  it and only them; each greyed with its reason where it would change nothing; the box's column
  36, head and rows alike, so names and titles keep one line); a
  selection-bar action opening a menu upward; a rating field standing in the bar (H6). *One row* (H5, a
  shelf's): covers or cards in one line, as many as fit at the app's cover or card width (a
  card 340 at least, Manhwara's *Continue reading*), 20 apart, at that width whether the line is
  full or not; the rest not drawn, and so not reached by Tab. A card there has its own controls
  under its text, 6 below the grey line, so its title has the card's width: a card a third of
  the line wide has no room for a column at its end (H5, item 11). *While loading:*
  placeholders, each the thing it stands for left blank, so nothing moves when the list comes,
  shown at once (*What waits*);
  or the last rows kept, faint, while a query runs again (cards and answer cards too, H9). *Order:* rows moved within their group
  by a handle at the row's start: dragged, the row lifted and the others making way; ↑ and ↓ on
  the keyboard (or Shift+↑ ↓), one row each; or a click on it, opening a menu (*Move up, Move down,
  Move to top, Move to bottom*, greyed with the reason at the ends), so dragging is never the only
  way. Where moving things is a part's purpose, there is a click way that fits it: in a list
  whose purpose is its order (Home's shelves), ↑ and ↓ buttons, two small icon buttons before the
  row's end (its switch), one place a click, focus kept on the button pressed in the row moved,
  the one at an end greyed with its reason and focus handed to the other (the owner, 12-06; WCAG
  2.5.7's adjacent up and down controls), the handle kept for dragging and Move to top or bottom;
  where it is an
  extra, dragging and the keys are enough, and no handle is drawn (the owner, 12-06: the theme
  cards): the row or card itself, or its title, dragged by mouse or pen (a finger scrolls), and
  Shift+↑ ↓ from wherever focus is in it, one rule in every app; a field or tick box in it keeps
  its own press. Cards in a grid move across too: Shift+← → a place, Shift+↑ ↓ a line (to the
  last place where the line below is shorter), a card dragged following the pointer every way and
  landing in the place nearest it, the others each moving one place to make room. Each move is said aloud. In a list sorted by another order the handle is greyed,
  saying why, and a row with none does not move. A list
  stays fast at thousands of rows.
- **The top bar** (*On the desktop*), built (H5): its field an address, wider than a search;
  its field truly centred or leaning (H8, *centred* the kit's). The app's own, in its markup: below its least, which ways give way and in what order, and
  which icons fold first or stay.
- **The rail** (*On the desktop*), built (H5): its places at its top or in the middle; an
  app-wide state at its foot (*Mic on · Muted*); away on a page of steps.
- **Upright tabs**, built (H5, item 15; Manhwara's Settings): a screen's sections as a column of
  tabs, 2 apart, each 40 high, padding 0 12, 8 corners, its icon 18 then 12 apart its word, 14 px
  in the muted grey; under the pointer the hover shade and full ink. **Each tab is a link** to its
  section's address (the owner's, 2026-11-22: every page is a link, so a middle click opens it in
  a new tab), the one shown marked so, not a tab the arrow keys move between: a section has an
  address, and a place with one is reached as every place is. The one shown is lit as the rail's
  place, its icon in the accent: one sign of where one is in a column of grey, so the two lists of
  places are one look (the pills' chosen one stays grey: pills choose, a tab is a place). A plain
  click shows its section in place, at its top, and replaces the step (*Moving around*). Tabs
  across wait for a project that shows them. The app's own: its sections, their words, icons and
  addresses.
- **A group of settings**, built (H5, item 16; Manhwara's Settings): a box of setting rows under
  its heading, padding 18 20, 12 corners; its heading 13 px 600, an icon 16 in the accent 8
  before it, 16 under it; its rows 16 apart, never a hairline between them (the key list's).
  Its ground the low surface on a page, the high one in a panel, so the reader panel's cards are
  this part. On the low surface the pills' bar stands one step up, on the middle surface, as it
  stands one above the page (the owner's, 2026-11-22); in a panel it keeps the low one, darker
  than its card. A field likewise: on the low surface one step up, on the middle surface, and
  with focus one more, on the high one; in a panel the low one, and with focus the middle, a
  field's own (the owner's, 2026-11-22: on the box's own ground its outline alone showed). It may hold a list of the app's own among its rows (H5, item 19; Manhwara's
  Home shelves, each with *Drag to reorder* and *Switch on each row*): on the group's ground, no
  box or head row of its own, a hairline between its rows and none over the first (it would be a
  line under the group's heading, which no group has; the owner's, 2026-11-23), its rows 48 (a
  setting row's least) with the faint ink under the
  pointer (the low surface, a page list's, is the group's own ground), reaching into the group's
  padding by the rows' own, so what a row holds starts on the heading's line and its switch ends
  with the setting rows'. A row switched off goes faint and keeps its place and its handle: the
  app keeps the order and which are off apart, so a shelf shown again comes back where it was.
  An action for the whole group sits at its heading's end (Manhwara's *Restore* over Home's
  shelves, the usual order with every shelf on: the way back where the group is named, not one
  more setting under the list): the quiet button of a heading's line, on that line 12 after the
  heading, its words ending with the rows'. It takes no height, so it comes and goes (there only
  while it has something to do) with nothing under it moving; a press that takes it away moves
  focus on, to the first row's handle.
  The app's own: its heading's words and icon, its rows, its heading's action.
- **The theme picker**, built (H5, item 17; Manhwara's Settings › Themes): a card for each preset
  the owner keeps, 168 at least, 12 apart, 117 high, padding 12, radius 12, 10 between its lines,
  each drawn in **its own theme's colours**: its ground and strong hairline, its name 13 px 700
  in its accent, a small screen (a cover 26 × 36 beside two lines 6 high, the second 60 % and
  muted), two pills 34 × 14, its accent and its raised surface. The theme on: 2 px of the app's
  accent (its border and a 1 px ring; the place picker's 1 px on the tint would change what the
  card shows) and a tick 16 at the pills' end. Under the pointer its border muted grey, never the
  hover's shade (the owner's, 2026-11-22). A radio group: ← → a card, ↓ ↑ a row, each move
  choosing. **It edits the presets too** (H8, the owner's plan, 2026-12-10, from Manhwara's), so no
  app writes that again: a ⋮ over each card's top end corner, in the card's colours (the chosen
  card's alone in the Tab order), and a right-click on a card open its menu, choosing it first:
  *Edit…*, *Duplicate*, *Reset to original* (a shipped theme alone, greyed while it is as it
  shipped) and *Delete* (greyed on the last: the app is always in one). After the cards a *New
  theme* card, the same size, its edge dashed, opens the dialog on a new theme, its name selected.
  The dialog, 660 (its own width, H9): the name, then Background and Accent side by side (one under
  the other where the window is narrower), each picker its column's width, its reset arrow on a
  shipped theme on its line before the hex; at its foot *Reset to original* on a shipped theme,
  *Cancel*, then *Create* or *Save*. **A card changes only once saved** (H9, the owner's 12-13):
  while the dialog is open the app is painted in the theme as it is being made (no colour can be
  judged otherwise) and the cards stay as they were; *Create* or *Save* keeps it, *Cancel*, Esc, ×
  and Back put it all back. Deleting, a reset and an edit saved that changed something say so with
  an Undo, never asking first. *Bring back deleted themes*, a quiet
  button at the end of the section's heading, or of a group of settings' (H9), is there only while
  a shipped theme is deleted.
  The cards move as *Order* says where moving is an extra: no handle drawn, a card dragged, or
  Shift and the arrows. No Custom card. The app's own: its presets, in their order, and the one
  on, kept as `theme.js` keeps them.
- **Settings**, a pattern, built (H5, item 16; Manhwara's): the screen's title over its upright
  tabs, 14 apart, in a side 230 wide that stays as the page scrolls (24 under the top bar where
  the shell has one, else 24 from the window's top); 44 beside it one section, 820 at most: its heading on a line 40,
  level with the title's, 14 under it its groups of settings, 12 apart. Centred (H9, item 15; Agora's): once the
  view is wide enough the section stands in its middle and the side centred in what is left before it, 44 kept;
  narrower, both from the start. It measures its own box, not the window, so a rail or a sidebar changes nothing. An action for the whole
  section (*Bring back deleted themes*) stands at its heading's end as a group's does: the quiet
  button on the heading's line, its words ending with the groups' edge, taking no height, so its
  coming and going moves nothing (H9, item 11; Manhwara's). A tab picked shows its
  section at its top and replaces the step (*Moving around*). The app's own: its sections, their
  groups and rows.
- **The shell**, a pattern (*On the desktop*), built (H5): the top bar or the rail, each a part
  with the options above; the shell places it and the main column, nothing of its own.
- **The art across a screen's top**, built (H5, item 12; Manhwara's series page): the picture's
  art, 420 high, fading down from 40 %, behind what the screen shows; dimmed and saturated as a
  card's art, blurred 40 where the card's is 28 (a page-wide wash at 28 shows the picture's
  shapes). The app's own: the picture.
- **The facts**, built (H5, item 12): a box of names and their values, padding 14 16, 12 corners,
  the low surface, 13 px; each name faint at the start, its value full ink at its end, 6 apart. A
  value is words, a small number field (32; Manhwara's 30 gives way) or a menu's opener drawn as
  ⌄ then its words, in the accent under the pointer: its words keep the box's end edge with every
  other value's, the sign on their open side (*signs*, words set to an edge; the owner's word,
  2026-11-23, H5 item 19a). The app's own: which facts.
- **A line of figures**, built (H5, item 13; Manhwara's series page): what is counted of a thing,
  13 px in the muted grey, wrapping, 6 apart down and 18 across. Its lead figure, a score, 15 px
  600 in the score's gold with its star 16 before it and a faint 12 px note after it (*12K
  votes*); a figure that goes somewhere a link (the type); a ranked place in ink at 600, never
  the accent (Manhwara's gives way). The app's own: which figures, in what order. A rating in a
  grey line (H9; Manhwara's search results): the figure at 600 in the score's gold, its star filled
  before it by the rule of an icon in words, 15 beside 13 and 14 beside 12, 4 between.
- **Tags**, built (H5, item 13): links drawn as pills, 6 apart (*Which control for what* 9; 24
  high, Manhwara's 23 gives way); a divider between kinds of them, 1 × 14 in the strong hairline,
  4 more at its sides (H9; a series' type before its genres). The app's own: the tags and where each goes.
- **A long text, folded**, built (H5, item 13; a series' description): 14 px in the muted grey,
  820 at most; six lines or more cut at three with *More* / *Less* under it, an inline button;
  shorter, whole and no button. Reason: *More* that hides a line or two costs a press for nothing,
  and one shown over a text that is not cut says what is not so (Manhwara's, seen). Its own line
  breaks are kept, a blank line too, and count toward the six (H9). The app's own: the words.
- **A large cover**, built (H5, item 12; Manhwara's series page): a cover as wide as the column
  it stands in, 18 corners, the kit's deep shadow (a grid's 12 stay the grid's), opening nothing,
  so not growing under the pointer. The app's own: where it stands.
- **Back, Forward and a reload** (*Moving around*), built (H5): `places.js`, a behaviour with no
  look; at H8 also what a screen holds by step, a box's scroll and a screen's own *Back* button
  (`stepBack`). The app's own: which moves are a new screen and which a variant of the one shown,
  what each screen keeps, and the screen each belongs under.

New at H2 and built: the badge, a count or a word on a thing, in the accent's tint (on a
picture, the accent itself; in a button or a chip, its small size, the button keeping its height;
grey once seen, which the app says); amber on its tint for a change the owner did not make that
asks a look, and in a row's grey line small as in a button (Manhwara's chapter updated on the
site, H3); on an icon's corner, the accent itself, 16 high (the bell's count, H5, *On the
desktop*; *More*'s count of filters set), and with nothing to count a dot, 7, the accent or amber
asking a look (Agora's health, H9); green and red on their tints, offered and never asked of
an app, the accent's staying the badge of a new thing (Agora's *Connected* and *3 errors*, H9, the
owner's word: *Status colours*); outlined, no ground, the strong hairline and the muted words, for
a plain fact neither new nor wrong (Manhwara's *from Asura*, H9). Each is the badge's own option, picked where it stands,
the place never restyling it. A ring of progress round an icon, 40 (`hk-ring`, amber while
halted); in a line of words a small one, 16, its line 2, in the words' own colour, greying and
turning amber with them (Agora's limits, H9). Built
at H4: the notice bar, at a screen's whole width above its heading, for what is read on arriving:
on the accent's tint, or the amber for a stop the owner did not ask for, or the red for what does
not work until the owner acts (H9; the state line's alike); with progress for a
running job; answered, it says so in place, kept where it is so the page never moves. And the
stepper, *‹ Week ›* or *‹ Chapter 56 ›*: an arrow with no step that way greyed, its tooltip
saying why; where the steps can be listed, its middle opens them all under it with a search (a
field over a list, *On the desktop*, *Keyboard*), the
current one shaded as in a menu, each row's words centred in its height (the owner, 2026-11-23:
they sat at its top), the list scrolled to it and the page not moved; words typed
show what is found from its first row, emptied the current one again (the owner, 2026-11-23:
at chapter 50, *1* showed 133 first); and a long list opens as fast as a short one. And the key
editor, in a wide dialog with a title and ×: each action's keys as caps at its row's end, up to
two; a cap pressed listens for the new key (Esc cancels), which is taken, never acted on; a key
another action had moves, and a note under the rows says from where.
Agreed, built in its batch: presets; the tile and the ranked bar. So are the screen patterns:
the editor (× and *Save*, *Delete* at its foot, a question on leaving unsaved — a record saves, a setting never does), the page of
steps (the steps beside, ✓ done, – skipped, a foot of *Back · Skip · Continue*), the page of
figures. Settings is built (H5, item 16, above), and the theme picker (item 17).

### Text on a screen

- A screen explains itself: a label, a grouping or a button carries what it means. No footnote
  under a list, no help paragraph; a screen that would need one is changed.
- At most one short grey line under a row, and only for what the screen cannot show by itself:
  a state, or a behaviour that would otherwise look like a fault. None that restates the label.
- A description stands only where it is needed, and no longer than it needs to be (H9): a title, an
  answer or a button says it instead where it can, and what a control already shows is not said again.
- A page of figures has exactly one large number, in the accent — or in its chart's colour where
  the figure has one; everything else is a tile.

### Words

- Sentence case everywhere; plain words, no jargon (not *conflict*, *token*, *entity*).
- A button names what it does and to how many (*Delete 5 chapters*) — but in the selection bar,
  where the count already stands at the start, it names only what it does.
- **Numbers in English form:** a comma between thousands, a full stop before the decimals —
  *1,250*, *4.2 h*, *4.6 GB*, *1,250.00 €*, *85%* — whatever the system's language; a negative
  number with the true minus sign, *−3 dB*. Sizes as *812 MB*.
- **Times as** *just now*, *5 min ago*, *3 h ago*, *yesterday*, *4 days ago*: hours up to 24, then
  days by the calendar, not by 24 hours; from 7 days on the date, *12 Nov*, its year only where it
  is another, *12 Nov 2025* (H9). The exact time, *12 Nov 2026, 14:25*, is the tooltip of a time
  ago. The words are English, the order of day and month and the clock the system region's (the web
  kit's `time.js`).

### Moving around

- A new screen opens at its top; Back returns to where it was left, scroll and all — by the
  mouse's back button, the browser's Back, the back gesture or the arrow alike — and so do
  Forward, a reload and the app's own lock. Each step of history keeps its own place, not one
  per address (the browser's own memory of places is off); it is held while the screen arranges
  itself (as its covers come), and let go at the person's own scroll, click or key, or once
  reached: a second at the top; further down, waited for up to 4 s while the screen grows tall
  enough to reach it (rows from the network) and held 0.4 s after. While the screen is cut short
  of its place, its scroll is the screen arriving and not kept. A variant switched in place (a
  Settings tab, a list's view) replaces the step and keeps its place (H5, item 7; Manhwara's Home
  left at 1600 comes back at 1600 by each). What the screen held comes back with its step too —
  a filter, a search, rows opened, a box's own scroll (held as the page's is) — while a new step
  opens as new (H8, Manhwara's library and series page).
- A detour taken for one thing (changing a link, logging in, choosing a folder) returns to
  where it started once that thing is done.
- **A row that leaves its list while it holds focus hands it on** (H8, Manhwara's re-audit,
  12-12): marked read, deleted or moved elsewhere, its focus goes to the same part of the next
  row, else of the row before, else to what holds the list (its panel, its screen's head). Read
  before the row goes. Reason: focus left on a row taken away falls to the page's top, and the
  next key starts from there.
- **Menus, sheets and dialogs are one stack over the screen.** Cancel, Esc, a click outside,
  the mouse's back button or Alt+← closes the topmost layer only, never the one beneath it;
  focus returns to what opened it. A layer opened from a layer goes back to that layer, not to
  the screen. A click outside a menu or panel also does what it was aimed at — another menu's
  button opens that menu, a field takes the caret, a button acts (H5, item 13b) — except on what
  opened it, which only closes it, and outside a layer beneath still open, which it neither
  closes nor presses through; a click on a dialog's dimmed screen only closes the dialog.
- **A panel at the window's side, beside nothing, stays through a scroll and a resize** (H9,
  Manhwara's reader): its settings move the page under it. Any other menu or panel goes once what
  it stands beside scrolls away. It closes as every panel: Esc, a click outside, Back.
- **A shortcut that opens a menu, a panel or a dialog closes it when pressed again** (H8, the
  owner's word, 2026-12-12), focus back where it was. Held, it acts once, and no repeat reaches
  the browser or is typed into what it opened. Over another layer, or with one over its own, it
  does nothing. A key that types (/, ?) types where a field has focus, in its own layer too. So
  do the menu key and Shift+F10 on a row with a menu: again closes it, and the browser's own menu
  never opens over it. One function does it, `layerKey` in `layers.js`; keys the owner can change
  are read at each press, and a screen's own shortcut is dropped as the screen goes (H9).
- **No layer is a step of history** (H8, the owner's word, 2026-12-06; until then a dialog was
  one, and before H8 a menu and a panel too). A dialog's own step stayed behind as it closed:
  Forward lit onto a step that showed nothing, a reload leaving it with no dialog, an address
  written under it lost; and in Chromium each step of history draws the plain arrow over the
  pointer for a moment, a flicker at every click. So the mouse's back button and Alt+← close the
  topmost layer where the browser lets the page keep them, and the toolbar's Back leaves the
  screen, what was typed in a dialog gone with it: Back or Forward to another step closes every
  layer open, focus not put back. Backspace is a typing key and never goes back. On a Mac the
  keyboard's Back is the Mac's own, ⌘[ (and ⌘← outside a field), as the browser's is there:
  Option+← moves the caret a word in a field and is left to it (H8, 2026-12-10).
- **A screen's own *Back* button** goes one step back where the app has a step before it, else
  (the screen opened by its address, in a new tab) to the screen it belongs under, as a new step;
  never out of the app (`stepBack` in `places.js`, H8; a step says the app made it).
- **In a window with no toolbar** the mouse's back button and Alt+← go one step back when no
  layer is open, and a screen reached from inside another carries a back arrow at the start of
  its head (`arrow-left`), in a browser tab too (agreed 2026-12-06; built with the first such
  window, once measured there).

### Working

- Before anything new is designed, the kit, the screens that already show the same kind of
  thing, this file, and `node ../../house-style/tools/own-parts.mjs` (local UI parts, screen
  patterns and UI/interaction modules of every house-interface project, plus *Declined*) are
  searched for the part that does it.
- A screen is made of kit parts and fills a kit screen pattern where one fits, else a pattern of
  the project's own (*The house kit* 4), which stays the project's though another shows the same
  kind, until the owner decides otherwise. What the kit lacks or does not fit is asked for (*How
  it changes*), and the screen uses the closest kit part meanwhile.
- The project's interface rules start with the first agreed screen: an owner's remark that holds
  beyond one screen becomes a numbered rule there, or a change here (*How it changes*).
- Before a screen is shown to the owner it is checked against these rules and the project's —
  alignment, stillness, the scroll kept — and any rule it bends is named with the reason. A fault
  the owner reports gets a check for its whole class, run on every screen from then on.

---

## On Android

- **The shell:** the app's main sections, two to five, as tabs at the foot of the screen; every
  other screen is reached from inside them and has a top bar with a back arrow. Back (the gesture or the arrow) leaves one step.
- **Touch:** every target at least 48 dp; a press shows where it landed.
- **A swipe that starts on something that moves sideways stays with it** to its end; only a
  sideways drag moves a slider, and by the distance travelled, never to where the finger landed.
- **Picking several:** a long press on a row starts the selection bar.
- **A picker, a menu of actions, a question:** a bottom sheet.
- **The message after a change:** a snackbar with Undo.
- **Settings:** a list of rows, each opening its own short screen.
- Compose and Material 3 restyled to the house look: Material's tints, its stop dot on a
  progress bar and its elevation tint are switched off.
- **Movement** holds the same budgets; its check is chosen with the owner when the first Android
  app meets it.
- **A dialog editing a filled form raises no keyboard** over what it was opened from; the keyboard
  comes with a press on a field. One asking for one value raises it at once, the value selected
  (Sonora's, H8).

## On the desktop

- **The shell, each project's pick**, named in its manifest (H5): a pattern placing one of two
  parts, each with its options, and the main column beside or under it (item 20). **A narrow rail** — 80 wide,
  each place icon and label lit as one block, the place shown with its icon in the accent — where
  the app has three to five places of one weight or a state that must stay in sight; its places
  at its top or centred in the window's height, its foot at the foot either way and at least 24
  under them; centred, they stay truly centred, the window's least height the one at which they
  still are: the rail's 12 at each end, the places, and the 24 and the foot twice (H8, the owner's
  word, 12-04; in a browser's shorter window they rise, 24 kept to the foot);
  beside it a top line holds only a search, where the app has one. **A top bar** — the name in
  ink leading to the start, the places as one switch of two at most, a field centred (a search,
  an address), the rest as icon buttons at its end (40, the kit's radius 12, 4 apart, lit as under
  the pointer while their screen or list is shown; beside a rail they are blocks at its foot, as
  the places are) — where the app has at most two places and a field is its first act. **The
  bell's count** stands on its icon's top right corner (H5): the accent itself, as a badge on a
  picture, 16 high and at least as wide, 11 px 700, 6 above the icon and its end 8 past the
  icon's (18 hid the bell's top half, the owner's word, 11-23), in the bar and at the rail's foot alike; held at its end, a longer count grows over the
  icon, never toward the next button; none while nothing is new, and the button's name says it
  too (*New chapters, 19*). The field keeps 24 from each side's content and never covers it, and
  stays truly centred, on the bar's middle at every width (H8, the owner's word, 12-04): as the
  window narrows it narrows to its least (a search 240, an address 320), both sides kept as wide
  as the wider. An app may pick *leaning* instead: centred while there is room, it then leaves the
  middle toward the lighter side before it narrows, so the ways below come later. Below that, what the app names gives way, in the order it names
  (the kit's, where it names none: the words, the icons, the field, its first act, last), each
  way whole, nothing ever partly cut: the switch's words (its icons alone, each word its
  tooltip), the icons at the end into one More (⋮, last at the end; two at its first step, then
  one more at each, in the turns the app gives them, the last first where it gives none; an icon
  that must stay in sight, as a count, never; its menu names them in the bar's order, each keeping
  its icon's count or dot at its end, and ⋮ has a dot while one of them has either, amber where one
  is, so a window made narrower hides no warning: H9), the field
  into an icon first at the end: the search's opens its popup, as the button does, an address's
  opens the field across the bar. An app may name only some ways, or
  none, its window's least then the whole bar's. Past the last of them is the window's least: the app sets its window's
  minimum width to it. Each app's places were compared
  in both (`reviews/h5-2026-11-18/shell.html`): a rail keeps a state in sight and holds more
  places, a top bar centres a field and costs no width. A wide sidebar and tabs across the top
  are not used for the main places. The window keeps its size and place between starts.
- **The global search, a popup** (H5; the owner's answer, 2026-11-19, in place of a field with a
  panel under it; items 3 and 20), the shell's, placing parts and nothing of its own: in the shell
  the search field drawn as a button — a pill, or a box as other fields are where the project
  picks it (the shell's *Its search's shape*), its icon, *Search* in the faint grey, its key sign
  (*Ctrl K*, small, 20 high) at its end — opens a dialog at the top over the dimmed screen, 560
  wide (the wide dialog's; Manhwara's 576 gives way) and 12 % of the window's height from its
  top, the large field (48) its head 8 in, taking focus, and under it a list in a layer (*A list
  of things*), 6 in by the list's own inset, its rows in their own scroll (whole rows, 396 at most: the rows filling the window's
  height give way). Ctrl K, or / where nothing takes the keys, opens it from any screen with the
  shell, the reader none; Ctrl K again closes it (H8, Agora's), and it closes as every dialog
  (*Moving around*), focus back on the button. One popup works alike beside a rail and in a top
  bar, and as the bar narrows the button gives way to its icon with nothing to unfold across it;
  the page is hidden while one types, the cost the owner took (`reviews/chikari-2026-11-18/`, D1).
  What it finds is the app's, written into the list as a list in a layer's rows; its field is a
  field over a list (*Keyboard*, below), the chosen row shaded with ↵ at its end as the list's
  chosen rows are; Enter opens it, or presses a row's one action where it has one; with none
  chosen, Enter goes to the app's search page with the words, the link in the list's foot (its
  count before it), or with none leaves the field (*Keyboard*). Manhwara's
  (its groups while empty, its results typed, at each row's end) waits for its carry in
  `reviews/h5-2026-11-18/manhwara/`.
- **The bell's panel** (H5, items 5 and 20; *What needs the owner*), the shell's: the bell opens
  a panel under it with its end at the bell's in a top bar, beside the rail with its top at the
  bell's (its foot at the bell's foot where there is no room below); opened by a key, focus on
  its first control, a link before a button. What it holds is the app's: Manhwara's list of new
  chapters waits for its carry in `reviews/h5-2026-11-18/manhwara/`; at its foot the link to the
  whole list alone, a setting of what the bell counts on that page and in Settings, not in the
  panel (H8, *Stillness and layout*).
- **Pointer:** a hover marks what will act; every icon button has a tooltip, but none while the
  menu or panel it opened is open (H9): it would stand over that layer's first rows. Reached by a
  key from off the window, a thing has its tooltip once the scroll that brings it in is over (H9);
  a dialog's first control, the dialog opened by a key, keeps its own until the pointer itself
  moves, wherever that rests (H9).
  A tooltip stands only where it tells what the screen does not: an icon alone, a greyed action's
  reason, a text cut short, a fact not shown (the exact time of *3 h ago*); never on a splitter or a
  resize handle, a list's row or its head, or a button whose words say it already (H9).
- **Keyboard:** Enter confirms, Esc closes or leaves, Tab walks the controls in reading order,
  the focus is always visible once a key moves it. Focus put back (a menu, a dialog or a
  question in the selection bar closed, by Esc, Enter or the pointer alike) is quiet: no ring
  until the next key, which brings it; so is the first control of a dialog opened by the pointer
  (H9). **A field over a list** has one key model (H5, item 21:
  the global search, a menu's search over its facets, the stepper's over its steps): the field
  keeps focus; ↓ ↑ choose a row, shaded as under the pointer, never wrapping: ↓ stays on the
  last, ↑ from the first goes back to the field with none chosen (the owner's, 2026-11-19);
  Enter acts on the chosen one, and with none chosen confirms the words, never acting on a row
  not chosen (the owner, 2026-11-23): where the search has a page of its own (the global search,
  as Manhwara's) it goes there with them, else the field is left for what holds it, open, so
  typing types nowhere while ↓ ↑ Enter choose and act as before, ↑ from the first back into the
  field; typing still types, refining the list, and starts over with none chosen; the pointer
  over a row chooses it. A row that takes
  keys of its own (a slider of one's own) takes focus as ↓ ↑ reach it, and ↓ ↑ from it go back.
- **Everything that leads somewhere is a real link**, so a middle-click opens it in a new tab
  (in a browser-drawn interface).
- **Picking several:** a tick box on each row, faint, in full on hover or while ticked; Shift-click
  picks a run.
- **A picker, a question:** a dialog over the screen; actions on a row: a menu from its ⋮, and
  the same menu on a right-click.
- **The message after a change:** a toast at the top of the window, centred, one at a time,
  with Undo, gone after 6 s (2.4 s without Undo) and held while the pointer or focus is on it; a
  fault's message, its sign in red before the words, stays until its × (Manhwara's, H3). What can
  be made only for good (a thing deleted on a server) is made as the message goes with Undo not
  pressed, which the message tells the app, never by a timer of the app's own (H9): held, the
  message outlasts one, and a late Undo would put back the screen alone. Over an open dialog it
  stands at the same place above the dialog, its Undo pressed without closing it, and stays as the
  dialog closes (H9).
- **Settings:** its sections as upright tabs on one screen, each a link, each section's settings
  in groups (*What each part may vary*, the Settings pattern).
- Controls 40 px high; the one small size 32 px (a small button, a small icon button, a control
  set in a row); the scrollbar drawn in the theme, telling the app as the hand takes it and lets
  go (H9), so a page that loads as it is scrolled can wait for the hand.

---

## How it changes

Only in house-style, in a kit session (`KIT.md`) or a collection (`COLLECT.md`); a project
never edits this file, the kit or its copy of it.

1. **A request, in a project.** For each thing a screen shows, the part is found — in the
   catalogue (`kit.html`), then on the screens that show the same kind of thing — and used as it
   is, with its options, whenever it does the job: looking unlike the project's old screen is no
   reason to ask, the kit's look leads. What a part leaves to the app's markup (*What each part
   may vary*, the app's own) is set there, never asked. A request is made only for a gain named
   on that screen:
   with the closest part a frequent task takes a step more, something the owner needs to read or
   find cannot be shown, it invites a mistake, it breaks a rule of this file, or it does not fit
   the room. It is written in that project's `STATUS.md § Next` as an entry starting `**For the
   house interface:**` — what is needed, which of those gains, on which screen, and the closest
   kit part the screen uses meanwhile. So is any interface decision the owner agrees there that
   would hold in another app. If `node ../../house-style/tools/own-parts.mjs` shows another project
   already has that part, pattern or UI/interaction module, do not build a second copy: file
   `**For the house interface:**` naming both projects so `KIT.md` promotes it into the kit.
   Otherwise, a kind of thing no other app shows asks for nothing: it is the project's own part,
   built from the kit's look and smaller parts and listed as one bullet with its repo-relative
   path under `### Own parts & reusable code` in its `PROJECT_MANIFEST.md` (house-interface
   projects only: local UI parts, screen patterns and UI/interaction modules like scroll or
   gesture helpers, never backend or domain helpers; kept current in the same commit as any
   change, rule 1, and removed in the same commit when deleted or replaced by the kit —
   `tools/own-parts.mjs` flags `[MISSING PATH]` for stale paths). A screen's frame is found the
   same way, a kit pattern used where one fits; else the project lays the screen out as its own
   pattern, saved in it and listed under that same heading, and asks for a pattern as for a part
   only where another project's screen of the same kind would share it, naming that screen.
   `check-shared.sh` counts each project's open requests.
2. **Decided, in house-style.** A kit session reads every project's open requests together, or
   the owner asks for a change directly. Each request is answered by the first of these that
   holds: (1) the kit does it already — declined, pointing to where; (2) no gain is named (taste,
   the old look) — declined; (3) the part as it is serves every app worse — the part changes for
   all, with no option; (4) some apps need it and others do not — an option, the defaults kept,
   said in one line without naming the project, or, where it is the app's own content (which
   comes first, which stays, how many, its words), the part takes it from the app's markup with a
   default; (5) other apps show the same kind of thing (their screens and code say so) — a new
   part, designed for all of them; a pattern only where their screens, drawn side by side,
   already stand the same way and the owner says it pays off, or the owner wants them alike —
   the kit's for those projects, allowing what each needs; (6) only this app has it — back to the
   project as its own part or pattern, listed under `### Own parts & reusable code` in its manifest
   so a second project finds it via `tools/own-parts.mjs`. Throughout, a better default beats an option: each option
   is built, catalogued, in the configurator and checked, and every project must pick it or not.
   Before a batch builds what the house will require of the projects, the owner is told in plain
   words what it binds them to.
   The change goes into this file and the kit in one commit, becomes the next numbered change
   below, and is tagged `H<n>` in house-style's git. A request declined goes under *Declined* with its reason,
   so it is not asked again; a request answered leaves the project's § Next in the carry.
3. **Carried**, by `CARRY.md`, read whole first. The kit at `H<n>` is copied into the project whose request it answers (for a
   change the owner asked for directly, the project that uses it first), its build and test
   command run there; green, it is committed at `H<n>`, its manifest line moved, and its § Next
   gains the named check *H<n> on the real target: <what changed>*, closed by the owner's word
   (rule 9). A change that alters how a screen calls a part comes with that project's screens
   adapted in the same carry where that is mechanical; otherwise — or where its build fails or
   its § Now has something in flight — it stays at its number and gets the entry *Bring the
   interface up to H<n>* in § Next, done as a Round when the owner chooses. Every other project
   takes the latest `H<n>` at its next Round that works on its interface, its screens adapted
   then; nothing is carried into it before, so a change costs one project's carry and a project
   no one works on is not touched. `bash check-shared.sh` shows each project's number against
   the latest.

## Declined

- **A cover's place as a figure on it** (Manhwara's ranked shelves on Home, 34 px white at the
  cover's foot left; H5, item 9): declined on the owner's word (2026-11-21), who finds it
  unnecessary and takes it out of Manhwara; no other project numbers its covers.

## Changes

- **H1** — 2026-11-05 — The first version, from Sonora, Ventura, Prospera, Vocara, Manhwara and
  Novara, in words only: the kits follow.
- **H2** — 2026-11-12 — The web kit, in its desktop form, in `kit/web/`, with `kit.html` its
  catalogue and configurator: the look (themes, colours, type, space, motion, icons), the
  controls, the layers (menus, panels, dialogs, tooltips, the scrollbar), the list of things
  (its kinds, search, filters, sort, picks, order and the selection bar), the empty list, the
  setting row and the badge, each with its checks seen to fail. In this file since H1: each
  part's options (*What each part may vary*), the search's second pass, the badge, and how a
  project asks and how it is answered (*How it changes* 1 and 2). From H2 a part is built when a
  project's screen needs it (*What is built*): the rail, moving around, the other parts and the
  screen patterns wait for theirs, as do the Android form and `kit/android/`. A project copies the
  kit from H2 on, and `check-shared.sh` compares the copy with the kit at its tag. A new change is
  carried only into the project that asked; every other takes the latest at its next interface
  Round (*How it changes* 3).
- **H3** — 2026-11-15 — The first batch: what Manhwara's library, search and Downloads need,
  measured in its app (`reviews/h3-2026-11-13/concept.md`). New parts: the small button (32),
  a bar action that opens a menu or asks for a value, the number field, the status picker, the
  progress button, the message (with Undo when there is one), the sign on a picture, the state
  line beside a heading (its amber for a stop not asked for), the amber badge, an icon in a line
  of words, and an action in running text. The list gains *continue* and *rating* as options,
  its columns 24 apart by default (12 for a list that says nothing), and a cover's title only as
  tall as its lines, with what follows it at the card's foot. Focus put back is always quiet, and
  the search field's focus stays the kit's grey. Carried into Manhwara when the owner chooses.
- **H4** — 2026-11-18 — The second batch: what Manhwara's Sync questions, reader's panel and key
  editor need, measured in its app (`reviews/h4-2026-11-15/concept.md`). Answer lines act on a
  press where the answer applies at once, their grey detail beside the words, the danger answer
  red before it is pressed; one's own answer as the last line (a number field, two search fields
  or the status picker), answers with a picture in a grid of two; chips with a picture and a
  tick, in red where choosing removes; the notice bar above a screen's heading. In the panel:
  the stacked setting row, the slider's value as a word and its mark at the default, the place
  picker (`hk-place`) and the stepper (`hk-stepper`); a dialog's title with ×, a wide dialog
  (560), and the key editor in one (`hk-keys`). Recipes for the answer lines, chips, notice bar,
  setting row, slider and dialog. Carried into Manhwara when the owner chooses.
- **H5** — 2026-11-24 — The third batch: what Manhwara's top bar, bell, global search, Home,
  series page and Settings need, measured in its app (`reviews/h5-2026-11-18/concept.md`). The
  catalogue in tiers, the look, the parts and the patterns, a pattern built only of parts. The
  shell in two forms, the top bar and the rail, each project's pick, with what gives way and folds
  first the app's own; the bell, its count on the icon's corner, opening a list in a layer (the
  list's third kind, its rows as the page list's, each row's end giving way to Mark read); the
  global search a popup the shell's search button opens, one key model for a field over a list in
  a layer; See all one quiet look in its three places; moving around kept by step
  (`places.js`). Covers and cards in one row, a status picker on a cover, Continue reading's row
  of cards with one continue width; the art across the top, the facts, a large cover, a button as
  wide as its column; a line of figures, tags, a long text folded; upright tabs, each a link; the
  group of settings, the Settings pattern, the theme picker (`hk-themes`) and a group holding a
  list. Sub-rows give way by the row's rule; a status stands apart from the accent (Rose's moved
  toward orchid); a field's ground on a surface and in a panel. A smaller part's size, flatness,
  tint and forms are its own options, which a larger part picks. Carried into Manhwara when the
  owner chooses. Decided in it (the owner's word, 2026-11-21): the kit shares
  parts, icons, rules and motion, and each project lays out its own screens; a pattern is the
  kit's only where the owner decides it, for a kind several projects show or screens the owner
  wants alike, never because they show one kind, else the project's own;
  a larger part picks a smaller one's options, never restyles it (*The house kit* 2 and 4).
  So the shelf, the detail screen, the bell's list and what the global search finds, built in it,
  are Manhwara's own, not the kit's: their rules, checks and paragraphs wait for its carry in
  `reviews/h5-2026-11-18/manhwara/`. The shell keeps the bell, its panel's place and the search
  popup.
- **H6** — 2026-11-24 — chikari's D3, D5 and D6 (`reviews/h6-2026-11-24/concept.md`; D4 out,
  D10's motion after Manhwara's carry). A facets menu in three states (`facets="three"`: ticked,
  left out with a × and the words struck, clear), the filter chip counting both. A menu or panel
  closing in a fade of 90 ms (`--motion-close`, none under Off). The selection bar counting of
  all (*Selected 3 / 54*), *Clear* after it, its actions flat, a rating as a small number field
  with its star, and an action that asks first asking in the bar, its confirm where it stood.
  Carried into Manhwara with H3–H5 when the owner chooses.
- **H7** — 2026-12-02 — chikari's D10, the motion pass, as the owner widened it
  (`reviews/h7-2026-11-24/concept.md`), with Manhwara's ask for a short loading state. Four kinds
  under *Animations*, each to switch off alone, an app naming its own beside them, and the system's
  reduced motion starting the setting at Off: **slides**, the marker under joined pills, the top
  bar's places, upright tabs and the rail, sliding to the next one chosen in 240 ms; **fades**, a
  dialog closing with its dimming, a tick growing in, the reset arrow, a field's reason, the
  notice bar, a cycle button's words; **unfolds**, a row's sub-rows by FLIP (only `translate` and a
  clip moving, the list laid out once at the press) and a long text growing to its whole; and
  **loading**, a placeholder shown at once with a faint light passing, and a new part, a page
  waiting (`.hk-page-waiting`). A menu or panel opens in 150 ms and closes in 120, keeping its
  layout, never drawn before it opens. A press on a long list stays quick: rows off the window not
  laid out, a press styling its own row by the kit's marks and not the whole list through `:has()`
  (measured, 500 rows, the CPU slowed 4×). A menu's link item goes there once the menu is taken
  back, and Back returns. Nord and Dracula replaced by Teal and Lime, a kept list carried over.
  The configurator (`kit.html`) reworked, each part drawn by a recipe. Carried into Manhwara with
  H3–H6 in its Round 2.
- **H8** — 2026-12-13 — The requests of Manhwara (22 of its 28, its re-audit of 12-12 among
  them), Agora and Sonora, and the owner's words of 12-04 to 12-12, each rule marked H8 where it
  stands. *Movement*, how fast a screen answers and scrolls, one set of rules for every app. No
  layer is a step of history: the mouse's back button and Alt+← close the topmost, Back to another
  step closes them all; a screen's own *Back* (`stepBack`), and a step bringing back what its
  screen held, a box's scroll too (`places.js`); on a Mac the keyboard's Back is ⌘[. A shortcut
  that opens a layer closes it pressed again (`layerKey`), Ctrl K the search popup. A row moved
  with no handle (`grip="row"`, Shift+arrows), ↑ ↓ buttons on an ordering list's rows, and a click
  way to reorder only where moving is a part's purpose. The theme picker edits the presets (edit,
  duplicate, reset, the deleted brought back, new ones), its cards an order of their own. The
  shell's search a Pill or a Box, its field truly centred or leaning. Answer lines in a radio
  group moved by the arrows; a stacked row's arrow before its value; a slider's figures ending
  where its track ends; stacked fields in a dialog; a password's eye; a card holding links of its
  own; an action at a setting group's heading end; a tag leading nowhere still; a three-state
  facet menu with no grey head; tick boxes faint until hovered, a ticked one in full. Held still:
  words in a control of one height on a whole px of it; the state line at its heading line's end;
  a menu or panel at the width it opened at; what had focus or the pointer in a closing layer
  keeping its look; a panel fitted to what it holds with no control changing it. Focus put back
  quiet, with no tooltip; a row leaving its list hands focus on; a greyed opener opens nothing. A
  press on many rows starting no row's fade, one-row grids read before any is marked, a
  placeholder always laid out. An app's own part takes the theme's colours by their names. The icon for
  *move to the front, do next* drawn (`do-next`), as its table had named it. A new house check, `kit/web/tools/closing-layout.mjs`: a layer keeps its layout as it closes; each
  carry from H8 adds `node house-kit/tools/closing-layout.mjs src` to the project's check step.
  Carried into each project at its next carry (Manhwara's items in its § Next; Agora drops its
  own guards and rules the kit now holds).
- **H9** — 2026-12-16 — The owner's picks of 2026-12-13
  (`reviews/facet-menu-2026-12-13/taste.html`): a filter's facets with no ✓, no × and no room for
  them, a pick told by the accent and a thing left out by the strike; the search field over facets
  drawn as the menu's head; a link inside a grey line in ink, the accent under the pointer. Faults
  Manhwara and Agora found (`reviews/h9-2026-12-13/part-1-designs.md`): no tooltip over the menu
  its own button opened; `say` telling the app when its Undo is let go (`gone`); a dialog opened by
  the pointer showing no ring on its first control; the message over an open dialog, its Undo
  pressed there (it stands inside the dialog while that is open, so an app's own check counting a
  dialog's parts may have to leave `.hk-messages` out); `layerKey` taking keys the owner changes, as
  a function, and returning what drops the shortcut; a panel at the window's side (`kind: 'side'`).
  A list filled in steps measures only the rows written (an app that changes how titles are drawn
  calls `fitColumns(list, true)`), and one whose first row has no cells no longer throws. A row a
  filter hid by `hidden` is counted again as it is shown, so no title or continue button is cut (an
  app that called `fitColumns` for it drops that), as is what was written, or the fonts loaded, while
  a list was not shown. A drag over tick boxes scrolls the box the rows stand in where that is inside
  the list, its head above it. The
  scrollbar's track works under Preact, its method no longer named as its attribute; it reads once
  a frame and says `hold`; its attributes and `hk-status`'s `heading` are typed. A long text keeps
  its line breaks, those of its markup too, so it is written on one line where it has none. A filled
  button that destroys keeps its red under the pointer; a thing a key brings in from off the window
  has its tooltip once that scroll is over; a stacked row holds pills and a slider, the slider's value
  on the name's line; `hk-themes-bring-back` may be written before its `hk-themes`, and after a group
  of settings' heading stands on its line (an app's own margin there goes). The icons Manhwara and
  Agora asked for (*Icons and signs*), each app's own drawing of one going as it takes H9; and an
  icon with no element of its own, `maskIcons` and `data-mask`, for a list of hundreds of rows. Times
  in words in code (`time.js`), days by the calendar and the date from 7 days on; few tooltips and
  few descriptions, as rules (an app's own tooltips on rows, handles and worded buttons go). A text
  cut short says itself whole in a tooltip, only while it is cut, by `data-tip-cut` (an app's own
  code that set `data-tip` on cut titles goes). The small variants, the owner's picks of 2026-12-13
  (`reviews/h9-2026-12-13/taste.html`): red may say what does not work as well as what destroys;
  badges `.good`, `.danger` and `.outlined`, a notice and a state line `.danger`, each status measured
  on its own tint (a light theme's may darken); `.hk-rating` in a grey line; `hk-ring.small`;
  `.hk-dialog.hk-extra-wide`, 920; `.hk-divider` in `.hk-tags` (each app's own drawing of these goes).
  A side region's scrollbar shows only while the region is in use, by `side` on its bar (*Stillness
  and layout*): each app marks its side regions' bars. The rest of the owner's picks of part 2
  (`reviews/h9-2026-12-13/part-2-variants.md`): answer lines described, their detail under the words
  and wrapping (`.hk-described`), and several at once, a group of checkboxes, each answer with the
  kit's tick box (Agora's question cards go); a dot on an icon button where a count has nothing to
  count, kept with the count at its item's end in More, and on More while a folded icon has one
  (Agora's own dot goes); an action at a Settings tab's heading end, as a group's heading has it;
  a setting doing nothing now, its control and reset faded and inert, its reason said (Manhwara's
  `Setting` `off` goes); a tick box with words outside a list, for a choice going with an answer
  about to be confirmed, never a setting (Manhwara's `TickLine` goes); Animation speed on one row as
  any setting, its kinds under it; Settings centred in a wide box, the tabs in the gutter before it,
  as the kit's own columns (Agora's `ag-settings-grid` and Manhwara's centring of the 1180 go);
  `hk-themes`' editor 660 wide, Background and Accent side by side; a theme's card changing only once
  saved, *Done* now *Save*, *Cancel*, Esc and × putting the colours back (each app's handler still
  paints the colours as they move). Read again before the tag (Manhwara's): `hk-fit` in a button
  holds its words at their start, so a count gaining a figure moves nothing; `initialMotion()` in
  `theme.js`, the level a Speed reset arrow puts back (Off under reduced motion); a one-line list top
  40 high, every part on its middle; the house check
  `align.mjs` reads a radiogroup as one box, placed as its chosen pill's ground; `hk-order-arrows`
  typed for JSX (Manhwara's own typing of it goes); an app may keep its bell for one kind of news
  (*What needs the owner*); answer cards kept faint while a search is out, as rows are (Manhwara's
  `[aria-busy="true"] > .hk-answer` goes).
