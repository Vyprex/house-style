# H9 part 1 — how each fault is mended (designed 2026-12-13)

**Built 12-13 with their checks: 1 to 8 and 10 (their faults' numbers in `STATUS.md` § Now).** Where the code differs from the design below, or adds to it:
- **1** also covers focus by a key: `show()` is the one place for both.
- **2** `gone` is called only for a message with `undo`. *messages pile up* plants on `before?.go();`.
- **3** the quiet focus follows the planted line, whose text is kept. The browser focuses the control
  before it is made quiet, so `tooltip.js` asks for the ring in a microtask, once the act is done:
  else an icon button first in the dialog would show its tooltip.
- **4** `fitColumns(list, 'written')` is the observer's; `true` still measures all. The column is not
  kept beside the words. Two costs the design did not know were the larger part of what grew: the gap
  tried on the list restyled every row, so it is tried on the title's cell alone (`--hk-gap`); asking
  whether a button is drawn works out its row's style, so only the widest kept is asked. Same device,
  same hour, `node kit/measure/fill-in-steps.mjs`: before 38 51 53 73 80 99 99 = 493 ms, with
  continue buttons 1013; after 15 19 19 20 21 22 13 = 129 ms, with them 235: a step no longer grows
  with the rows drawn before it.
- **5** the method `page` is `press`. Changes made inside a frame are drawn in it by the
  `ResizeObserver`, which sees a child come; the frame's own read then has nothing left to do.
  `hold` is said through one method, `held`, for all three parts. The types check leaves out an
  attribute the class writes itself (`cut`); `hk-status`'s `heading` is read outside its class, so
  that check does not see it.
- **6** the region goes to the topmost dialog of the stack still in the page (`regionOf`), in `open`
  and `close` and, where an app's render took it away, in the `MutationObserver` beside *An opener the
  app draws after its menu*. `data-hk-moved` on a message keeps its entrance from playing again. The
  region is now a child of an open dialog: two reads of `layers.test.mjs` leave it out (`layersOpen`,
  the dialog's parts as it closes), and a project's own check may need to: said in *Changes*.
- **7** keys given as a function may return a string, an array or nothing.
- **10** `pre-line` keeps the breaks of the markup too: a text wrapped in its source shows them.
- **8** `kind: 'side'` is left open by `away`, the one place for scroll and resize.

## The five missed (12-13): mended

Their checks mended and layers passing whole, four rerun by name: 4 ran, 3 caught, 1 missed (540 s, 1 at once).
- Caught: *message not shown in the dialog* (a transform on the dialog as the message stands in it),
  *shortcut dropped twice takes another* (`T`, the last left, pressed too), *scrollbar a frame behind
  its lines* (`#scroll-short` given 8 lines, its bar coming).
- Missed again: *message held by focus it lost*, the message now focused in a dialog the app closes. The
  browser says focusout itself as the region is moved: the `blur` in `regionOf` and its fault are
  gone, the check stays and passes without it.
- Not rerun: *scrollbar children observed again*, no behaviour to check: the fault is gone.

## The checks (written 12-13)

In `layers.test.mjs`, each with a fault in `faults.mjs` that takes the mend out, under *H9, part 1*.
A tooltip that a dialog's opening brings is gone a frame later under a resting pointer (the browser's
`pointerover`), so check 3 records each one as it comes rather than reading what stands.
- **1** `[data-menu="m-row"]` pressed, the pointer off it and on again, 700 ms: no `.hk-tooltip.shown`
  while its menu is open; closed and hovered again, *More actions*. A button expanded with no
  `aria-haspopup` still shows its own.
- **2** `say` with counting `undo` and `gone`: time up, a newer message, the app's own call → `gone`
  once, `undo` never; Undo pressed → `undo` once, `gone` never; a `gone` that says a fault → that one
  message alone stands.
- **3** focus in `#folder-field input`, a button whose `mousedown` is prevented opens `d-delete` (and
  `d-keys`, with a head): no outline, no tooltip; by a key, the ring; a text field's own border stays.
- **6** `d-rename` open, `say` with Undo: `elementFromPoint` on Undo finds it, pressing it undoes and
  leaves the dialog open; `top` 16 and centred as on the page; a message said before the dialog opens
  moves in with no animation running and, focused as it moves, still goes by its time; closed, the region
  is the body's, no `popover`; a dialog over a dialog; a dialog removed from the page with a message in
  it: the message kept.
- **7** keys by a function changed between presses: the old key left, the new one kept, a menu closed
  by it too (`closedBy`); dropped, the key is the browser's.
- **8** a side panel through a scroll and a resize; Esc, a press outside and the back button each close
  it; a menu opened from it still goes at a scroll, the panel staying.

## The designs

From the code of `tooltip.js`, `layers.js`, `scrollbar.js`, `columns.js` and `elements.d.ts` as of
71be8b7, and Manhwara's requests whole (its `STATUS.md` § Next, *For the house interface (for H9)*).
Numbers as in `sorting.md`. Only 9 was measured; the rest is design, each with its check to be seen
failing first.

1. **Tooltip over its own open layer.** In `show()` (`tooltip.js`): nothing for
   `[aria-haspopup][aria-expanded="true"]`. Read there, after the 500 ms, so one opened by a key
   meanwhile counts. A row's toggle is expanded with no `aria-haspopup` and keeps its tooltip.
2. **`say(text, { undo, gone })`.** `gone()` is called once, when a message with Undo goes and Undo
   was not pressed: its time up, a newer message, or the app's own call taking it away. Exactly one
   of `undo` and `gone` runs. The page closing stays the app's (`pagehide`). In `message()` the new
   one becomes `current` and is drawn first, then the one before goes: a `gone` that itself says
   something (a fault) then stands, where `current?.go()` first would let two pile up. So `go` goes
   by a flag of its own, not by `current === me`. The fault *messages pile up* (`faults.mjs`) plants
   on `current?.go();` and moves with it.
3. **A dialog opened by the pointer.** In `open()`, after `pastTheHead` and `caretAtEnd`: opened by
   the pointer, what has focus in the dialog gets `quietFocus`, head or no head (the browser's own
   first focus rings too, coming from a text field). Three faults plant on that line's text
   (`el.showModal(); pastTheHead(el); caretAtEnd(el); }`): keep the text or move them. To look at: a
   text field's own focus look, which should stay.
4. **`columns.js`.** Each row's title width kept (a WeakMap: row → column, the cell's words, width),
   dropped for the rows a write touched or added; kept only where it is over 0 (a hidden row) and
   used only while the cell's words are the same (a framework changes text in place, which the
   observer does not hear). `fitColumns(list, true)` and fonts loading still measure all: say in the
   head comment that an app changing how titles are drawn calls it. Then measure whether
   `fitContinue`, which sets every button's width at each write, costs as much over 150 rows, and
   whether the rest of a fit does; the request's own figure is 70 to 200 ms a step. **Measured before
   the mend** (`node kit/measure/fill-in-steps.mjs`, 150 rows, 24 a frame, the middle of three): what
   hearing of each step costs, 28 38 37 44 67 70 70 = 354 ms; with continue buttons 37 56 72 88 101 129
   121 = 602 ms, so `fitContinue` grows with the rows too and gets the same keeping, each button's
   width by its words; the rows' own layout, 49 and 74 ms in all. Taken to be the reason, not yet shown:
   a rect read in a row off the window (content-visibility) lays that row out for the read. To mind: a
   row hidden since it was measured does not count, as now (`row.getClientRects()`, the row's own box);
   a button not drawn neither. The throw: `row`,
   `titleCell` and `going` each from a row that has cells. Faults *rows written unseen* and *not
   measured* plant on `fitColumns(list, true);` in the observer.
5. **`hk-scrollbar`.** The method `page` renamed; `for`, `page`, `no-arrows` typed, `arrows` (the
   bar writes it itself) out of the types if no project sets it. Reads by scroll, window resize and
   DOM changes go into one `requestAnimationFrame`, the same frame's; the `ResizeObserver` draws at
   once, as it runs after the frame's callbacks, the layout done. New children are observed only as
   they come: observing one again makes it report again, so each batch of changes set off a read of
   all. An event `hold`, `detail.value` true as the hand takes handle, track or arrow, false as it
   lets go, `pointercancel` counted as letting go. Fault *scrollbar not drawn* plants on
   `const read = () => this.draw();`.
   `types.test.mjs` grows two checks of every element: an attribute its class reads by
   `getAttribute` or `hasAttribute` is typed, and no typed attribute is also a method's name.
6. **The message over an open dialog.** A modal dialog makes everything outside it inert, the top
   layer too, so the region (`.hk-messages`) moves into the topmost dialog of the stack as it opens
   and back out (to the dialog beneath, else the body) before it closes. In a dialog it is
   `popover="manual"` and shown after the dialog, so it stands over it and is placed by the window,
   not by the dialog's transform; on the body it is as now. It is moved empty, so there before its
   words and heard; with a message in it, focus inside is blurred first (else it stays held), and
   its entrance must not play again. The browser's own popover look (inset, margin, border, ground)
   is taken off in `kit.css`. A region an app's render removed with its dialog is put back, not made
   anew, so its message is kept. To look at: `:last-child` rules in a dialog, the alignment audit.
7. **`layerKey`.** `keys` may be a function, read at each press, giving the string or an array (the
   key editor's map holds arrays); `closedBy` reads it the same way. It returns a function that drops
   the shortcut.
8. **`open(el, { kind: 'side' })`:** a panel at the window's side, beside nothing. A scroll and a
   resize leave it open (`away` treats it as a dialog); Esc, a press outside and Back close it as any
   panel. `isOpen`, `close` and focus as for a panel.
9. **Nothing to build** (measured, `node tools/still-pointer-probe.mjs`, Chrome headless, two runs
   of five): a button slid under a still pointer is marked by the browser itself, 0 to 44 ms
   after a 300 ms slide ended in the seven openings of ten where both were seen, as it is unmarked
   when it slides away; one opening, its run's first, took 850 ms. Told to Manhwara at its H9 carry: its `.pointer-over` can
   go once seen in its own window (the probe is headless).
10. **`hk-status`'s `heading`** typed, and observed only if a change while open should show (`dress`
    reads it as the menu opens). **`hk-more`**: `white-space: pre-line` on its paragraph; its line
    count is read from the height, so blank lines count.

`INTERFACE.md` says 1, 2, 6 (*The message after a change*), 7 and 8 where those parts are described,
and *Changes* H9 names all.

## 11 to 14, filed after the sorting (designed and built 12-13)

Their checks written first and seen failing, in `controls.test.mjs` (11, 12, 13) and `themes.test.mjs` (14).
11. **The filled danger button:** a hover rule of its own, `--danger` at 88 % with the ink, as the
    accent's; greyed, none.
12. **The tooltip of a thing a key brings in.** Measured (headless Chrome, at once and smooth, the
    pointer away, on a thing with a tooltip, on one without): the scroll comes in the frame after the
    focus and takes the tooltip away, `scrollend` last. A pointer resting on the page gets `pointerout`
    and `pointerover` before `scrollend`, with no `pointermove`, and 500 ms later the thing now under
    it would have its tooltip in the other's place. So what a key focused is kept (`byKey`) until the
    owner's next act (a key, a press, the pointer moved, the wheel), and at each `scrollend` shown
    again, the pointer's timer dropped; not where the scroll left it out of the box that scrolled.
    A dialog opened by a key under a resting pointer still loses its first control's tooltip, as no
    scroll comes: the owner's word asked (`STATUS.md` § Now).
13. **A stacked row of two controls:** whatever is not the name, the value or a reset arrow takes the
    range's `order: 1`, so the order written holds under the name's line. Two sliders in one row are
    not covered: both values would go to that line.
14. **`hk-themes-bring-back`:** `themes?.presets` (by one innerHTML the button is upgraded first; the
    frame it already waits draws it). The group heading's three rules reach it by its name.
