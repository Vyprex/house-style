# H9 part 4 — words and code (designed 2026-12-13, nothing built)

Read for it: Manhwara's § Next (its *For the house interface* items on descriptions and on the
tooltip), its `web/src/kit/time.ts`; Agora's § Next, its `ui/format.js` and `syncTruncatedTips` in
`ui/screens/statistics.js`; `kit/web/tooltip.js`.

**1. Few tooltips, a rule** (`INTERFACE.md`, the *Pointer* bullet; Agora's ask). A tooltip stands
only where it tells what the screen does not: an icon alone; a greyed action's reason; a text cut
short; a fact not shown (the exact time of *3 h ago*). Never on a splitter or a resize handle, on a
list's row or its head, nor on a button whose words say it already.

**2. A tooltip only where the text is cut short** (Manhwara's ask; Agora does it by hand after each
drawing). `data-tip-cut` on the element that cuts its text: its own words, shown only when
`scrollWidth` or `scrollHeight` is over its client size as the tooltip would show, read in `show()`.
So nothing is measured while the page draws, and no app keeps it in step. `target()`'s selector takes
it too; `data-tip` stays for words that differ from the element's. Its catalogue line with the
tooltip's, a check in `layers` (cut, whole, two lines clamped, by the pointer and by a key) and its
faults. *Weighed:* a value on `data-tip` itself (an app would write the title twice); a
`ResizeObserver` setting and dropping `data-tip` (Agora's way; a cost for every row of a list).

**3. Few descriptions, a rule** (both asked; Manhwara's words, the owner's finding on its library
dialog). A description stands only where it is needed and is no longer than it needs to be; a screen
is built so that, where possible, none is needed: a title, an answer or a button says it instead, and
what a control already shows is not said again. To go in *Words*.

**4. Relative time in code** (A5): a new `kit/web/time.js` from Manhwara's `time.ts`, the fuller one:
`timeAgo(at, now)` as *Words* says it, `dateLabel`, `clockLabel`, `exactTimeLabel`, in English with the
system region's order and clock. Where the two apps differ, Manhwara's way is recommended:
- days by the calendar, not by 24 hours: Agora says *yesterday* of a time 47 h back, two dates ago;
- from 7 days on the date, the year only where it is another: Agora counts days without end. *Words*
  does not say where *4 days ago* ends, so the rule is added there.

Agora's short form (*5m*, *3h*; its drawer) stays its own: no second app has it. A suite of its own
without a browser, like `catalogue`.

*Drafted (12-13), not in the kit:* `part-4/time.js` and `part-4/test/time.test.mjs`, laid out as they
go into `kit/web/`; 12 checks pass in Node, in the time zones of Berlin, New York and Kolkata.
`newestFirst` and `englishRegionLocale` of Manhwara's file are left out: a sort and a helper, no words.
Left to do: its faults, its catalogue line, the rule in *Words*, *Changes* H9.

*Do the words renew themselves as time passes?* Looked at 12-13. Manhwara: never, a page left open
keeps *5 min ago*. Agora: its session drawer's alone, each second (`tickLiveCountdowns`), the
rest as each is drawn. Neither asked for it, so it is not in part 4: the module says once, and a
screen that stays open says again as it draws. **Decided (12-13, left to Claude by the owner): the kit
does not renew them.** An app's framework owns that text, and only the app knows which screens stay
open; Manhwara's H9 brief names its stale times. *Weighed:* a timer in the kit writing each element
(it would write into what Preact draws); a helper calling the app's draw each minute (no app asked).

**5. A dialog opened by a key under a resting pointer keeps its first control's tooltip** (decided
12-13, left to Claude by the owner; older than H9). The dialog coming under the pointer says
`pointerover`, which takes the tooltip away at once. It is to stay until the pointer itself moves
(`pointermove`), beside `byKey` in `tooltip.js`; a check in `layers` by a key with the pointer
resting where the dialog opens, and its faults. *Weighed:* left as it is (the one who opened it by a
key never sees what the icon means).
