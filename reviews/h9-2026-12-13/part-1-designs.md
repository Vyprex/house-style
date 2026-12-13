# H9 part 1 — how each fault is mended (designed 2026-12-13, nothing built yet)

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
   whether the rest of a fit does; the request's own figure is 70 to 200 ms a step. The throw: `row`,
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
