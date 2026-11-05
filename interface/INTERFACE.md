# The house interface

How every project with screens looks and behaves, so that what every app has is the same in
each of them: the look, which control is for what, the signs, a list and its search, filters
and selection, a picker, a setting, a message. A project's kit follows it; a project's own
screens add what only that project has. A departure is named in the project's manifest with its
reason — the house rules are the default, not a cage.

Three layers: **every platform** (most of this file), then what is different **on Android** and
**on the desktop** (a Windows app, or an interface drawn in a browser).

This file holds the decisions: which part is used when, and why. The exact design — every
colour, size, radius and motion as values, and every part drawn in its Android and its desktop
form — goes into a reference kit page beside it, `kit.html`, which is still to be built
(`LESSONS.md`, *Open*); until then the values below are the exact design. No code is shared
between projects: each builds its kit in its own technology from these values — a browser
interface takes them as CSS, an Android app into its Compose theme — and a new concept starts
from them rather than from nothing.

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
- **Every app has the themes, and they are presets the owner keeps.** The app ships nine as
  starting points: Midnight Blue (the default, first), Slate, Deep Purple, Forest, Nord, Dracula,
  Rose and Amber, an accent each on the shared base, and OLED Black, which moves the background
  to black. A preset is a name, a background and an accent, nothing more — every other colour
  is derived. Any preset can be chosen, edited, renamed, duplicated or deleted (all but the last
  one), and new ones added, as many as wanted; *Restore the shipped presets* brings back any of
  the nine that were deleted or changed. There is no separate Custom slot: an own theme is a
  preset like the others.
- **Contrast is enforced, not picked:** text 8:1, muted text and the accent 4.5:1, faint text
  and outlines 3:1; a colour that falls short is moved toward white (black on a light
  background). No text colour is ever chosen by hand, so no theme can hide its own text.
- **Status colours** for statuses only; **amber** for a fault or a wait the owner did not
  choose; **red** for what destroys something.
- The theme is painted before the first frame; nothing shows in another colour first.
- The system font, figures of one width wherever they change.
- Rounded: large cards 18, controls 12, small parts 8 (px on the desktop, dp on Android).
- **Animations** are one setting, Off / Fast / Normal / Slow, with a switch for each kind of
  movement the app has; Off overrides every switch.

### Which control for what

1. **Tick boxes** only to pick several rows of a list and act on them together, in the
   selection bar; or several of a set in one answer. Never for a setting, never for one row's
   own action.
2. **A switch** for a setting that is on or off and applies at once.
3. **A row of pills** (segmented) for one of two to four short choices that are compared with
   each other, all in sight, applying at once (*Day · Night · Auto*, a sort order).
4. **A cycle button** — one button naming the current mode, with the swap sign, switching on
   press — for two modes of one thing, where what matters is which one is on and the other is
   plain from it (*Hold* / *Toggle* for a key, *Simple* / *Expert*).
5. **Chips** for any number of a set at once (several statuses, several genres).
6. **A menu**, opened from a button showing the current value, for one of many, or for the
   actions on one thing.
7. **A button with words** for an action, saying what it does. At most one filled accent
   button on a screen: its main action.
8. **An icon button** for a frequent action on a row (on the desktop with a tooltip).
9. **A link**, in the accent, goes somewhere: another screen, or out of the app with ↗.
10. **A slider** for a number on a range, its value beside it; tapping the value types it,
   clamped to the range but not snapped; a reset arrow appears beside it while the value differs
   from its default, in a place kept for it either way.
11. **Answer lines**, full width and one height, for choosing one answer of a question.
12. **A field** for typing: Enter confirms, Esc (or Back) leaves; a wrong value says why on its
    own line, and its button stays greyed until the value is right.

### Icons and signs

- **Every app draws [Lucide](https://lucide.dev) icons**, outlines on a 24-unit grid with a
  stroke of 1.8 and round ends: as SVG on the desktop, imported as vector drawables on Android.
  No icon from another set or drawn by hand stands beside them.
- **One icon, one meaning, in every app:**

  | Meaning | Lucide | Meaning | Lucide |
  |---|---|---|---|
  | done, read | `check` | back | `arrow-left` |
  | waiting | `clock` | close | `x` |
  | syncing, fetching | `refresh-cw` | add | `plus` |
  | a fault | `triangle-alert` | reset to default | `rotate-ccw` |
  | delete | `trash-2` | switch mode (a cycle button) | `arrow-left-right` |
  | edit | `pencil` | download | `download` |
  | settings | `settings` | home | `house` |
  | what needs you | `bell` | information | `info` |
  | search | `search` | locked | `lock` |
  | filter | `list-filter` | theme | `palette` |
  | more actions | `ellipsis-vertical` | leaves the app | `external-link` |

  A meaning not in the table is added here before an app uses it, so two apps never pick two
  icons for it.
- ⌄ opens a menu or panel here; › opens another screen; ↗ leaves the app; ‹ › step through.
- A sign stands on the open side of its words: after words set to the left, before words set to
  the right, so the words keep their edge.

### Stillness and layout

- **Nothing moves or resizes on a pick, a tick, a switch, a keystroke, a count changing or an
  answer arriving.** A control keeps the width of its longest label; something that can be
  absent keeps its place or is greyed; a line that can show an error keeps its room; new things
  appear only below what was touched, never above it.
- **Nothing unfolds inside a list;** a row's details open on their own screen, sheet or panel.
- Things side by side share one middle; the rows of one list are one height, its columns one
  width; every list's tick boxes stand at the same distance from its edge.
- A panel or menu opens where there is room, upwards near the bottom, never off the screen.
- Bars across a screen are decided on arriving at it, never while it is looked at.

### The parts every app has

Each is one part of the kit, used everywhere the app shows that kind of thing.

- **A list of things.** A heading with the count; a search field; filters as chips or menus
  over the list, the active ones in sight and cleared in one go; a sort when there is more than
  one useful order; rows of one height. Tick boxes appear for picking several (a long press on
  Android, a tick box on the desktop) and bring the **selection bar**: how many are picked,
  *Pick all*, the actions on them (*Delete 5 entries*), and leaving it.
- **A picker is that list.** Choosing one or several things of a kind opens the same list the
  app shows for that kind — its search, its filters, its sort — in a sheet or a dialog, with
  the current choice marked. A picker is never a bare list of names when the app has a screen
  that lists those things better.
- **An empty list** keeps its heading and says what would be there and how it gets there.
- **A setting** applies at once; there is no Save. Its row in the settings list says what it
  currently holds, never what the screen is for. Every setting the app has lives in Settings;
  anywhere else holds at most a shortcut to it.
- **A change** applies at once and its message offers **Undo**: one line, *what: what
  happened*, a long name cut at 40 characters.
- **Ask first** only where Undo cannot reach: several removed at once, or anything outside the
  app that cannot be taken back there. The question is one sentence of what will happen; its
  button names it (*Delete 5 chapters*), never *OK*.
- **An action that would do nothing now** is greyed, never hidden, and says why (a tooltip on
  the desktop, a line on Android).
- **A problem** is one line of what happened, beside the button that deals with it.
- **Progress** says how far along: a bar with no mark at its end; a ranked bar (a length, not
  progress) has nothing behind it.
- **What needs the owner** is one bell, with a count, opening a list where each item has the
  button that deals with it.

### Text on a screen

- A screen explains itself: a label, a grouping or a button carries what it means. No footnote
  under a list, no help paragraph; a screen that would need one is changed.
- At most one short grey line under a row, and only for what the screen cannot show by itself:
  a state, or a behaviour that would otherwise look like a fault. None that restates the label.
- A page of figures has exactly one large number, in the accent; everything else is a tile.

### Words

- Sentence case everywhere; plain words, no jargon (not *conflict*, *token*, *entity*).
- A button names what it does and to how many (*Delete 5 chapters*).
- **Numbers in English form:** a comma between thousands, a full stop before the decimals —
  *1,250*, *4.2 h*, *4.6 GB*, *1,250.00 €* — whatever the system's language. Times as *just
  now*, *5 min ago*, *3 h ago*, *yesterday*, *4 days ago*; sizes as *812 MB*.

### Moving around

- A new screen opens at its top; Back returns to where it was left, scroll and all.
- A detour taken for one thing (changing a link, logging in, choosing a folder) returns to
  where it started once that thing is done.

### Working

- Before anything new is designed, the kit, the screens that already show the same kind of
  thing, and this file are searched for the part that does it.
- A part the kit lacks is added to the kit first, named, then used; a screen is made of kit
  parts only.
- The project's interface rules start with the first agreed screen: an owner's remark that holds
  beyond one screen becomes a numbered rule there, or a change here (*How it changes*).
- Before a screen is shown to the owner it is checked against these rules and the project's —
  alignment, stillness, the scroll kept — and any rule it bends is named with the reason. A fault
  the owner reports gets a check for its whole class, run on every screen from then on.

---

## On Android

- **The shell:** three tabs at the foot of the screen; every other screen is reached from inside
  them and has a top bar with a back arrow. Back (the gesture or the arrow) leaves one step.
- **Touch:** every target at least 48 dp; a press shows where it landed.
- **A swipe that starts on something that moves sideways stays with it** to its end; only a
  sideways drag moves a slider, and by the distance travelled, never to where the finger landed.
- **Picking several:** a long press on a row starts the selection bar.
- **A picker, a menu of actions, a question:** a bottom sheet.
- **The message after a change:** a snackbar with Undo.
- **Settings:** a list of rows, each opening its own short screen.
- Compose and Material 3 restyled to the house look: Material's tints, its stop dot on a
  progress bar and its elevation tint are switched off.

## On the desktop

- **The shell:** a narrow rail, icon and label lit as one block; a wide sidebar and top tabs
  are not used for the main sections. The window keeps its size and place between starts.
- **Pointer:** a hover marks what will act; every icon button has a tooltip.
- **Keyboard:** Enter confirms, Esc closes or leaves, Tab walks the controls in reading order,
  the focus is always visible.
- **Everything that leads somewhere is a real link**, so a middle-click opens it in a new tab
  (in a browser-drawn interface).
- **Picking several:** a tick box on each row, shown on hover or once one is ticked; Shift-click
  picks a run.
- **A picker, a question:** a dialog over the screen; actions on a row: a menu from its ⋮, and
  the same menu on a right-click.
- **The message after a change:** a toast at the foot of the window, with Undo.
- **Settings:** its sections as tabs on one screen.
- Controls 40 px high, small icon buttons 32 px; the scrollbar drawn in the theme.

---

## How it changes

The house interface changes the way the shared text does: in house-style, through
`LESSONS.md`, and carried into every project with screens.

1. **In a project.** When the owner agrees an interface decision that would hold in another
   project — a part every app has, a control's use, a sign, the look, a word — the session
   writes it in the project's manifest as usual and marks it *for the house interface*. It does
   not edit house-style.
2. **In a collection** (`COLLECT.md`), every decision so marked, and any other interface
   decision a project made that this file lacks or contradicts, is a candidate. Lifted, it is
   written here (and in `kit.html`, once it exists), and becomes the next numbered change below.
3. **Carried.** Every project with screens records in its manifest the last change it follows
   (`**House interface:** up to H3`; `up to H0` before it has brought in the first). The
   originating project moves to the new number at once;
   each other project gets one entry in `STATUS.md § Next` — *Bring the interface up to H<n>*,
   listing the changes — done as a Round when the owner chooses, in the prototype first; the
   Round moves the manifest's number. `bash check-shared.sh` shows each project's number against
   the latest, so none falls behind unseen.

An urgent change need not wait: the owner can start a collection for it alone.

## Changes

- **H1** — 2026-11-05 — The first version, from Sonora, Ventura, Prospera, Vocara, Manhwara and
  Novara.
