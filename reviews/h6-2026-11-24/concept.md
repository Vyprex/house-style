# Batch H6, chikari's D3–D6 — the concept

**The batch** (STATUS § Now, put to the owner 11-24; *go* the same day): the four of chikari.moe's
findings agreed 2026-11-19 for the batch after H5 (`reviews/chikari-2026-11-18/weighed.html`,
*Your answers*): **D3** the facet of three states, **D4** the change list, **D5** menus that
unfold, **D6** the selection bar's look. D10's motion pass waits for Manhwara's carry (its Round 19
is writing its movement rules); the projects' two open requests go with D10 and the Android form.
Nothing is built before the owner's word on this proposal; its taste is drawn in `taste.html`
(open it from the disk), each pick recommended and the alternative beside it.

**What it serves.** No house project shows any of the four today, so step 2's figures are
chikari's, read in the owner's Chrome on 2026-11-18 (`findings.md`, K2, K8, K9, K10, A9, A11),
beside the kit's own as it stands at H5. Where they come to be used: D3 Manhwara's genres (search,
and the library's filters, D7's *not taken* left as it is); D4 Manhwara's merge with AniList, in
its *Later* (a new device, or AniList after a long gap); D5 every menu and panel of every project,
as a project's pick; D6 every list with picking (Manhwara's library first).

## What chikari shows, and the kit now

- **D3, K2.** A genre in *Genres* (481 wide, two columns): one press ticks it (an accent box with
  ✓), the next leaves it out (a red box with ×, the name struck through in red), the next clears
  it; the menu's button counts both (*Genres · 1*). The address holds both (`genre=`,
  `genre_exclude=`). The items are `menuitem` with no `aria-checked`: the state is only drawn.
  *The kit now:* a facet ticks (`aria-checked`, the ✓ in its room and its words in the accent) or
  picks one; none leaves out. Its genres' head says *A series must have every genre picked*.
- **D4, A9 and A11.** A dry run before an import or a push: a line of what it comes to (*1 new on
  AniList · 1 chapter progress · 50 already match*), one card per title with each change as a chip
  *STATUS Reading → Completed*, *Ch. 200 → 201*, a **new** or **update** tag; a fold *3 titles
  kept as they are on AniList* giving each one's reason (*AniList has rating 8, you have 9*); the
  one button counting what it does (*Push 2 titles*, *Sync 14 bookmarks*). A switch or three
  segments above it change the rule, and the list is recounted at once. *Worse:* an unmatched
  title is not named; the fold has no `aria-expanded`. *The kit now:* nothing of it.
- **D5, K9 and K10.** chikari's menus: in 160 ms `cubic-bezier(0.16, 1, 0.3, 1)`, opacity 0 → 1
  and scale 0.94 → 1 from the trigger's side; out 110 ms ease-in. Its popover that unfolds (*other
  names*): a clip from the trigger's side, `inset(100% …) → inset(-2rem)`, 160 ms
  `cubic-bezier(0.22, 1, 0.36, 1)`; each row rises 4 px and fades in, 140 ms ease-out, 12 ms
  after the one before, at most 60 ms; it folds in 90 ms. None under reduced motion. *The kit
  now:* a menu or panel fades in and rises 4 px (falls, opening upward) in `--motion-quick`, 120
  ms, `--ease`; on closing it is gone at once.
- **D6, K8.** chikari's bar, from the first tick: a card the list's width at its foot; *Selected
  **3** / 54* · **Clear** (a link in the accent) · *Set status ⌄*, then *✓ Apply (3)* · a number
  field *☆ 1–10*, then *Rate (3)* · *🗑 Remove (3)* (a red border on a red tint); its buttons
  bordered. *The kit now* (H3): a bar 50 high centred at the window's foot, its width its content;
  *3 picked* 700 at its start, the actions small flat buttons (no ground but under the pointer),
  *Set status ⌄* a menu acting at once, *Rate* giving way to its field and *Rate* again, *Delete*
  asking inside the bar, × last.

## The proposal: one design for every project

**1. The facet of three states (D3).** A facet menu's third kind, `facets="three"` beside
`several` and one: a press goes off → included → left out → off, and so do Space and Enter on it;
the menu stays open. Included is as a ticked facet is now (✓ and words in the accent). **Left
out, taste:** recommended, a × in the ✓'s room and the name struck through, both in the muted
grey: the kit keeps red for what destroys something, and leaving a genre out destroys nothing.
*Alternative:* chikari's red × and red struck-through words, the convention readers know. Both
drawn in `taste.html`, as a menu to press and as the filter's chip. The chip once set says what
is set, the left-out names struck through after the included ones (*Action, ~~Romance~~*), cut
whole into its tooltip as now; its count, where a chip counts, counts both. The menu's grey head
says the rule and the second press (*A series has every genre ticked and none crossed out · press
again to leave one out*): a hidden second press is found by being told. Its state is ARIA's:
`aria-checked` true included, `mixed` left out, false off, and the facet's name read with it
(*Romance, left out*), since `mixed` alone reads as *partly*. `change` gives `detail.value` as
`{ in: [...], out: [...] }`. A count of 0 is greyed as now; a facet left out keeps its count.
*Weighed:* a separate *Without* menu (no hidden press, but two menus for one set); a right click
to leave out (never found).

**2. The change list (D4), a screen pattern.** It places parts and owns none: one row per thing
that would change (the list's row: its picture and title, then its changes), each change as
*what* in the faint grey, then *old → new*, the arrow faint, the new value in full ink (*Status
Reading → Completed*, *Chapter 200 → 201*); a thing that would be added says **New** in a badge
in place of an old value. Above the rows one grey line of what it comes to (*3 series to change · 2 left as
they are · 48 match already*); after them a fold (`aria-expanded`) *2 left as they are*, each with its reason on its
grey line; at the foot the one action counting what it does (*Push 3 series*), and *Cancel*. **Two
forms, the app's pick per place** (the owner's word, 2026-11-19): *confirmed whole* — no ticks,
one press; *each decided* — a tick box before every change, ticked where the app's rule would take
it, so the fold's are there unticked and can be taken; the action recounts as boxes change
(*Push 3 changes*), greyed with its reason at 0. A thing with two changes has a box for each. A
setting that changes the rule (chikari's switch, its three segments) sits above the grey line and
recounts it at once; the app's own. In a dialog (560) or a screen of its own, as long as it is.
*Weighed:* one box per thing rather than per change (fewer, but a status taken with its rating
refused can't be said); chikari's chips (the change's *what* in small capitals on a chip: the
kit's words stay sentence case).

**3. Menus that unfold (D5), a project's pick, never forced.** The kit's menus and panels open as
now by default; a project may pick *unfold* in the configurator (`data-menus="unfold"` on its
root): revealed from the trigger's side by a clip, 160 ms, `cubic-bezier(0.22, 1, 0.36, 1)`, its
rows each rising 4 px and fading in 12 ms after the one before, the last at 60 ms whatever the
length; menus and panels alike. **Taste:** which, by eye, in `taste.html` (now · now with a close ·
unfold), at full speed and four times slower. **Recommended whatever the pick:** a close of 90 ms
(fading, and folding back for *unfold*), where the kit's vanish at once: a menu that leaves
without a trace reads as a fault when the pointer was not on it (chikari's plain menus close in
110). Every figure scales with the *Animations* setting (Fast, Slow) and is none under Off and
under reduced motion. *Weighed:* chikari's plain menus (fade and scale 0.94 → 1, 160 ms): close to
the kit's, no gain worth a change. Unfold as the *Animations* setting's kind for the reader to
pick: a project's look, not a reader's.

**4. The selection bar's look (D6),** chikari's, each action applying by itself (the owner's word,
2026-11-19). **The count says of all:** *Selected 3 / 54* (the app's words, `data-count` taking
`{n}` and now `{all}`, the rows the list holds, shown or not) in full ink, the figures 700 and of
one width; then **Clear**, an inline button in the accent, which leaves picking (Esc still): the
× at the bar's end goes. **The actions bordered:** the bar's small buttons take a 1 px
`--hairline-strong` border on no ground, `--hover` under the pointer, 32 high as now; *Delete* its
words, icon and border in `--danger`. **The rating stands in the bar:** a small number field with
its star at its start (the field's own icon, the faint grey, `--score` once a value is typed),
placeholder *1–10*; Enter rates every picked row, says so with Undo, and empties the field; no
*Rate* button, no field giving way (H3's `data-field` form goes: no project uses it yet). *Set
status ⌄* acts once a status is picked, as now. **What destroys still asks** inside the bar
(*Delete 3 series? · Delete · Cancel*), the kit's rule: one press that removes three hundred
series with only an Undo in a message that fades is the one place a second press earns its
place; the owner may say *Undo is enough*. Drawn in `taste.html` beside the bar now. *Not taken*
(11-19): the count on every action; *Apply* after a status.

## What it changes in every project

Every project is at H0 (`check-shared.sh`, 11-24): nothing is carried now, and each takes H6 with
the rest at its interface Round. Manhwara's *Bring the interface up to H5* becomes *up to H6*, so
its Round 2 takes H3–H6 in one carry: its library's bar is D6's (its *1 selected* becomes
*Selected 1 / 54*, its *Rate* the field), its genres D3's. A project that shows a bar, a facet menu
or a menu takes the new look with nothing to adapt but `data-count`'s `{all}` where it wants it and
the bar's rating field where it rates. `INTERFACE.md` gains the rules in *The parts every app has*
(the bar, the facet), *What each part may vary* (the facet's third kind, the menus' pick), a new
pattern (*the change list*) and *Changes* H6.

## Built (step 4), once agreed

Each item its own commit with its INTERFACE.md rule, recipe, catalogue entry, configurator option
and checks, each check seen to fail on a planted fault; the gate (`faults.mjs --changed`) before
each commit, **not while Manhwara's Round 19 times its movement on this laptop** (STATUS § Now):
asked first. Then the owner's look on `kit.html`, the tag and the whole run.

## The owner's answers (2026-11-24)

- **D3:** the muted grey, as recommended.
- **D4:** questioned: is a merge needed in Manhwara at all, its data only on AniList (and queued
  while there is no connection)? Manhwara's STATUS has a merge of Asura's side with AniList (run
  2026-11-18 at the move to the owner's accounts) and aims at AniList as the one list with Asura
  one source behind it, which leaves a merge nothing to reconcile. **Recommended:** D4 out of H6,
  back under *What waits for a project* until a project shows a screen it serves (the guard: a
  batch names its screens); Manhwara's *every change shown before a merge* entry weighed in its
  own session. **The owner (11-24): left out**, as recommended.
- **D5:** *Now, with a close*: the kit's opening as it is, a 90 ms fade on closing; no unfold
  option.
- **D6:** (1) Delete still asks, but the bar never narrows and the question's confirming button
  stands where Delete stood (today's asking bar puts its question at the start and the action at
  the end). (2) H3's field giving way to *Rate* is dropped. (3) Another look to see: the buttons
  without borders, and *Selected* in the muted grey at the regular weight, as the *54* is, only
  the count bold; drawn as a third pane in `taste.html` (ab26183). **The owner (11-24): that
  third look**: the buttons flat, *Selected* and */ 54* muted and regular, only the count bold.

**H6 is D3, D5 and D6**, built in that order (step 4).
