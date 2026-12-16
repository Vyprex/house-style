# H9 sorted (2026-12-13, its order left to Claude by the owner the same day)

Read for it: `STATUS.md` § Next, *What waits for a project*; Manhwara's and Agora's § Next as of
12-13 (Manhwara 6c86918, its carry's new requests included; Agora 38d9b3d); H8's *Changes*. Each
request kept is one H8's *Changes* does not name; only where marked ✓ was the kit's code read for it
too. A request of theirs left out by mistake is looked for again as each part begins.

## In the kit, not yet gated

The owner's three picks of 12-13 (fd7dded). Looked at by eye 12-13 in headless Chrome (Midnight
only): the facets picked, left out and greyed; the field as the menu's head, empty and with names
found; links in a card's grey line, at rest and under the pointer. All as picked.

## 1 — Faults, no look to decide (recommended first)

How each is mended: `part-1-designs.md` (9 measured, nothing to build).

1. ✓ **A chip's tooltip over its own open menu:** the pointer back on a set filter's chip, its menu
   still open, shows *Genres: Action* over the menu's first facet (seen 12-13; older than H9).
   An opener whose layer is open shows no tooltip.
2. ✓ **`say`'s Undo held past the app's 6 s** by the pointer or focus, so a late Undo puts back the
   screen alone: the message tells the app when it lets the Undo go, and the app sends then
   (Manhwara).
3. **A dialog opened by the pointer from a text field** shows the ring on its first control: focus
   put quietly (Manhwara).
4. **`columns.js`:** every title measured again at each write (70 to 200 ms a step over the
   Library's 150 rows): only the rows written; and a throw where the first row has no cells
   (Manhwara).
5. ✓ **`hk-scrollbar`:** its method `page` has its attribute's name, so Preact overwrites it (a dead
   track); its size read at every batch of changes, not once a frame; no event as the hand takes and
   lets go; `for`, `page` and `no-arrows` not typed, as Manhwara says (types not read here).
6. ✓ **The message under an open dialog:** `.hk-messages` stands in the page, outside the top layer,
   so its Undo cannot be pressed until the dialog closes (Agora).
7. **`layerKey` for keys the owner changes:** read at the press, and a way to drop one (Manhwara).
8. **A panel at the window's side** that a scroll or a resize leaves open (Manhwara's reader).
9. **What a moving layer brings under a still pointer** marked as under it (Manhwara, A3).
10. **`hk-status`'s `heading`** typed and observed; **`hk-more`** keeping line breaks (Manhwara, B14).

### Filed since (read up to Manhwara 901831a, Agora f98a0de)

11 to 14 built 12-13 (`part-1-designs.md`); 15 and 16 not begun.

11. **The filled danger button** (`.hk-button.danger.primary`) turns the accent's colour under the
    pointer: its own red, mixed as the accent is (Manhwara).
12. **The tooltip of a thing off the window reached by a key:** the scroll focus brings hides it at
    once; shown once that scroll is over (Manhwara). Its other ask, a tooltip only where the text is
    cut short, goes with part 4's few tooltips (Agora does it by hand too).
13. **A stacked setting row holding two controls:** a slider's value lands under the pills, not at
    the name line's end (Manhwara).
14. **`hk-themes-bring-back` before its `hk-themes` is upgraded** throws (`presets` of undefined), and
    the group heading's alignment rule misses it, reaching a direct button only (Agora).
15. **`hk-themes`: a new theme's card, and an edit on its card, only once saved** (Agora f98a0de): it
    changes what H8 decided (the app painted as the colours move), so the owner's, with part 2.
16. **Its dialog's Background and Accent side by side** (Agora f98a0de): a look, with part 2.

Read again before part 2 (Manhwara afe6889, branch `carry-h8-library`; Agora 23f0c88 and its uncommitted
`STATUS.md`): two new faults, neither built, designed from the code below; one large part, in § 5.

17. **A row a filter hid comes back unmeasured** (Manhwara): `columns.js` hears rows written, not a
    `hidden` taken off, so its title or continue button is cut. *Design:* the `written` observer hears
    `hidden` too (`attributes: true, attributeFilter: ['hidden']`). A record is taken only where `hidden`
    went and its target is, or holds, a `.hk-row` or a continue button; such a row is not forgotten, so one
    measured before costs nothing and one never measured is measured alone. Hiding a row refits nothing, as
    now. *Beside it, read in the code, not yet seen:* `fitColumns` returns at width 0 before it
    measures, so rows written into a list not shown (a kept screen) leave the old widths in `measured`, and
    the resize as it is shown uses them: at width 0 with `measure`, `measured.delete(list)`.
    *Checks* (`list-options.test.mjs`, after *rows written: an empty row*, with its `does`): a row hidden
    by `hidden`, another written, `hidden` off: the title's track as before, no title measured; a row
    given longer words while hidden, then shown: it alone measured, the track grown; the same for its
    button; the list's parent `display: none`, longer words written, shown: the track grown.
18. **A drag over tick boxes where the scrolling box stands inside `hk-picks`** (Manhwara): nothing
    scrolls, or the page does. `scrollerOf` (`layers.js`) starts at its argument's parent, and
    `picks.js` gives it the list. *Design:* `scrollerOf(row)`, the row pressed; `order.js` gives the
    row's parent, so it misses a parent that scrolls itself: `scrollerOf(row)` there too. `shownPartOf`
    stands: a head over the box ends at or above the box's top. *Checks:* `list.test.mjs` after *drag: held past
    the list's foot*, `#chapters` put round its `.hk-scroll` with the head above it, the drag again, then put
    back; `reorder.test.mjs` after *A list that scrolls*, the same with the rows directly in the area.

Both built 12-13 as designed, their checks seen failing first, the one beside 17 too (a list not shown kept
its old widths). Found while building, mended and checked with them: a list of cards kept its continue
buttons' old width alike, hidden one by one or not shown as a whole; and fonts loaded while a row or a list was not
shown left it at its width in the old font, which 17 alone would have brought back.

## 2 — Small variants and places (a picture of each, agreed at once)

Badge good, danger, outlined neutral and filled *New*; a notice in danger; a ring's size; an
extra-wide dialog (880 to 960); answers with their description under them; a segmented's ground on
`--surface-low`; an icon's dot kept in More; an action at a Settings tab's heading end; a setting
that does nothing now, greyed with its reason in the value's place; a tick box with words outside a
list; a rating in a grey line; a divider inside `hk-tags`. Agora's two of 12-13 (6d3a3b7): Settings'
content box centred in the window with its tabs centred in the gutter left of it, falling back on
narrower windows (`.hk-settings` is 230 + 44 + 820 from the left now; it would move Manhwara's
Settings too, so shown on both at 1400 and 1100); Animation speed on one row, *Off | Fast | Normal |
Slow*. The owner prefers both in Agora, as its STATUS says; whether every app takes them is asked
with the pictures.

## 3 — Icons

Manhwara's and Agora's lists as they stand in their § Next, in one pass: each its meaning and its
Lucide name, one icon for one meaning (the kit has `move-up` already; Agora asks `arrow-up`). Icons
with no element of their own (A1) with them.

## 4 — Words and code

Few tooltips and few descriptions, as two rules of `INTERFACE.md` (Agora's two; Manhwara asks the
second too); relative time words in code (A5).

## 5 — Large parts (recommended for H10)

The several-line field, the code field and the diff block (Agora, Vocara, Novara); nested flyouts in
a menu that scrolls; the prototype bar (Agora's `ui/proto/bar.js`, Manhwara's `Switcher.tsx`); a desktop
shell with no top bar (Agora, 12-13: search and the icon navigation in the sidebar, *Back* bars on its
other pages), a third form of the shell, so the owner's to decide as a pattern.
Each is measured where it runs and drawn with variants first.

## The plan and its order (decided 12-13)

**H9 = 1, 3, 4, then 2; H10 = 5.** Part 2 comes last, so its pictures go to the owner once, all
together: the looks stay the owner's. Both projects' § Next are read again for new requests before
part 2 and before the tag: a fault joins H9, a large part H10. Rests on: Manhwara is in its H8 carry and works round much of part 1
today, so the faults help soonest; part 5 is the largest and needs its looks agreed, and Agora has
local stand-ins for all of it. *Weighed:* all in H9 (one carry fewer for each project, but the
faults then wait on the fields' looks); the faults alone as H9 (soonest, but the icons and variants
are small and would cost a carry of their own). *Not in:* A6 and A7 (a second app first), the cursor
probe (the owner: later).

**The gate** (put off by the owner, 12-13): the picks' 68 faults of `--changed a1ac910` are still
owed: run once, with part 1's, at part 1's end, so `kit.css` and `layers.js` are gated once and not
twice. Its count is told before it runs, and it starts on the owner's go.

## Read again before the tag (12-15; Manhwara fb53c34, Agora afc5bb3)

Agora: nothing new for the kit since 417dbb8 (two commits, its own workspace windows). Manhwara since 7a35115: four
new requests marked for H9 in its § Next, none in house-style yet, each read in the kit's code and holding:

1. **`hk-fit` in a button takes the button's centre** (`kit.css` 946, `text-align: inherit`), so words ending in a
   count (*Download 12*) move half a figure as the count changes, against *nothing moves on a count changing*.
   Manhwara holds them at their start (`hk-selection-bar hk-fit`). A fault: H9.
2. **The animations setting's starting level not exported** (`theme.js` `motionStore`, its `initial` inline: Off
   under reduced motion, else Normal), so a Speed reset arrow cannot name what it puts back; Manhwara's
   `startingLevel` (`kit/motion.ts`) meanwhile. A gap in code, no look: H9.
3. **The list top on one line** (`.hk-list-top.hk-one-line`, `kit.css` 1269–1273): the title on the first switch's
   baseline while an icons-only end switch is centred, its capitals 4.1 above that switch's middle; and the title's
   height set by what stands beside it, so between screens a click apart it moves 3–4 (83, 86, 87 at 1100). A fault
   against *things side by side share one vertical middle*: H9, its mend measured.
4. **A page that failed in the reader**: a box over its place (sign, what went wrong, Retry) held in view while
   the page passes (Manhwara's `.page-error-box`, sticky). The kit has a page waiting, none failed. A new part with
   a look: recommended H10, its looks drawn with H10's.

## Read again before the tag (12-16; Manhwara 9e44fd9, Agora c5b8c84; the owner's "sure" to each)

Read while the gate ran, nothing run. Manhwara's other new lines in § Next since fb53c34 are its H8 requests moved or
reworded (the icons, the re-audit) and two answered at H8 gone; the bell and `hk-order-arrows` are in H9 (7fc9948).
Three new, each read in the kit's code:

5. **The busy fade passes over answer cards** (`kit.css` 1758: `[aria-busy="true"] >` rows, row groups, cards and
   cover cards, not `.hk-answer`), so Sync's *Find it yourself* holds its last results at full strength while a
   search is out; Manhwara's `[aria-busy="true"] > .hk-answer` meanwhile (its `web/src/kit/kit.css`, Round 71). A
   fault: H9, made after the gate ends (an edit in `kit/` under a running gate changes what its faults run on), its
   faults by name.
6. **A note in place of what could not be shown** (why, Try again under it) on Manhwara's Home, searches,
   Downloads and series page; the kit has `.hk-notice` beside what is shown, nothing in its place. Its
   `MissedNote` (`web/src/kit/missed.tsx`) meanwhile. A new part with a look: H10, beside 4.
7. **A mark on `.hk-progress`** (Agora's limit bars: a 2 px line at a fraction, past the 4 px bar, its tooltip),
   which the kit's `overflow: hidden` clips; Agora wraps the bar meanwhile (`ui/limits.js`, `ui/agora.css`). A
   new look: H10.

**The briefs:** H9 answers requests of both (Agora's 6 and 14 to 16, its icons, its two principles of part 4,
the ring size and badges of part 2; Manhwara's A1–A5, B14 and the faults above), so by `KIT.md` Step 5 each gets a
`docs/carry-H9.md` and its § Next entry, as at H8. § Now had named Manhwara's alone, unexplained.
