# chikari.moe beside Manhwara and the kit — working notes

The owner's request (2026-11-18): look through chikari.moe objectively, logged in then logged
out, desktop only, and find what it does better than Manhwara, sorted into **kit** (a part,
behaviour, animation, keys), **screen** (placement: a kit pattern if general, else Manhwara's
Round 2 concept) and **app** (data, backend: Manhwara's § Next). Nothing built before the owner
decides each.

Seen at 1536 × 674 CSS px (the owner's Chrome, DPR 1.25). chikari is a Svelte app on Tailwind,
Inter, ground `rgb(21 24 29)`.

## Findings

### Kit

- **K1. The global search as a popup (Ctrl K).** The top bar holds only a search *button* that
  looks like a field (icon, *Search*, a `Ctrl K` key cap at its end); a press or Ctrl K opens a
  dialog 576 wide (`max-w-xl`), 12 vh from the top, radius 14, over a 50 % black scrim: the field
  48 high with its own clear (×, bold) and close (×); under it tabs *Series · Users*; then
  results. Empty: one centred grey line *Type to search series.* Each result a real link, 82 high:
  cover, the title with the typed letters in the accent, a grey line *● Novel · Ch. 1723 ·
  Releasing* (the dot the type's colour). The field is a `combobox` with `aria-activedescendant`;
  ↑ ↓ move a shaded highlight, wrapping at the ends, the highlighted row showing ↵ at its end;
  Enter with nothing highlighted opens the first result. Esc closes.
  *Against H5:* H5's concept items 2–3 have the field in the bar with suggestions under it; the
  owner held them for exactly this (§ Now). Proposed: the popup replaces 2–3.
  Seen logged out too (2026-11-18): opened empty, it shows **Recent** (the series opened from
  it before) with a **Clear** at the heading's end, under the tabs, in place of the grey line.
- **K6. A settings panel at the side, pinnable** (the reader's ⚙): an `aside` 400 wide over the
  page's right edge, its head the series' name, a **pin** (*Pin open*, `aria-pressed`) and ×;
  then ‹ *Chapter 1 ⌄* ›, *Comments*, and groups under small capital headings, each control on a
  raised card: sliders with their value at the heading's end and min/max at the ends (*Strip
  width 50 %, 10 %–100 %*), two-way segments (*Clamp · Natural*, *Eager · Lazy*), switches, a
  radio list in one card (*Loading method*), a **3 × 2 grid of arrows** picking a corner or edge
  (*Progress indicator* place), and **Graphics ›** folded (brightness, contrast, saturation,
  warmth, invert, upscaling, background colour). *Worse:* *Click behavior* is a button that
  cycles *Settings → Hybrid → Nothing → Scroll* on each press, the choices unseen; a click on
  the page opens the panel by default. *Against the kit:* its side panel has no pin; the arrow
  grid is a placement picker it lacks (`hk-place` is the kit's: compare before taking).
- **K7. A comment thread folds by its line**: the line left of the replies is itself the button
  (`aria-label` *Collapse replies*, `aria-expanded`, 32 wide, the thread's whole height);
  folded, the line curves into a chip **› 5 replies**. *Against the kit:* no thread part;
  Manhwara has no comments — kit only if a project has threads.
- **K2. A facet with three states: include, exclude, off.** A genre in the Genres menu: one
  press ticks it (accent box, ✓, `?genre=action`), the next excludes it (red box, ×,
  `?genre_exclude=action`), the next clears it. The menu's button counts both (*Genres · 1*).
  *Against the kit:* the kit's facets tick or pick one; none excludes.

- **K3. Grouped facets with *Show N more*.** The Tags menu: a search field at its head (focus
  there on opening), the tags in groups under small capital headings (*Character traits*,
  *Narrative tropes*, *Character archetype* …), three columns, 8 shown per group and *Show 420
  more* in the accent under it. *Against the kit:* its long set has a search and *a grey line for
  the rest*; groups with their own *Show more* are new. Worth only with many tags (App A4).
- **K4. A dialog over a dialog, the stack honoured.** Settings › *Homepage sections* opens
  *Arrange sections* over Settings; one Esc closes the top one only. The kit already says so;
  seen working, no change.
- **K5. A thing's order and visibility in one row**: *Arrange sections* rows, each its name,
  ↑ ↓ (the first's ↑ greyed) and an eye to hide. *Against the kit:* its *Order* has a handle,
  keys and a menu; no hide. See S5.

### Screen

- **S5. Home's shelves arranged by the owner** (Settings › Display › *Homepage sections*):
  reorder and hide each; *Hidden ones never load*. Manhwara's Round 2 open point 3 (the section
  order, *proposed, not asked*) would be settled by this instead of by a fixed order.
- **S6. Library (`/profile/bookmarks`)**: nearly Manhwara's library — columns *Title · Last read
  · Updated · Rating · Status · Continue* (*146 / 194 ›*, *Start reading ›*), *List · Posters*,
  Status, Type, Publication, Genres menus, *Hide caught up*, *Include adult series*. Beyond
  Manhwara: **Statistics ⌄** in the heading line opening a panel in place over the list (tiles
  *55 bookmarks · 16 planning · 8.7 avg rating · 35 rated*, then stacked bars with legends:
  status, type, genre distribution, *Show more*), **Import** and **Export**. Posters: the
  progress *146 / 194* as a badge top left above the status.
- **S7. History (`/profile/history`)**: a searchable list, newest first, each row cover, title,
  *Chapter 3 / 348 – 100% · 9h ago*, ⋯ (set at the row's foot, not its middle: worse).
- **S8. The series page**: ‹ Home over it; two columns, the right one (300) sticky: genres, tags
  (*+50 more*), trackers as icons, *Similar series* (cover, type, title, ★, views). Left: cover
  208, a meta line (*MANHWA 2020 ● Releasing*), title, *Story … · Art …*, the other titles on
  one line with ⌄, *50.4K views · 348 chapters · ★ 7.8 (22) · ☆ Rate*, then **Continue Ch. 3**
  (accent, the chapter at its end), the status picker, add to list, ⋯, report. Chapters: pills
  *Overview · All · Read · Unread*, *All scans ⌄*, a search icon, ↑ ↓; rows *Ch. 348 · 👥 Asura
  · 4 days ago · ○* (mark read). Manhwara's chapter list does more (ticks, setting progress).

- **S9. The reader's frame** (a manhwa, strip mode; paged was not offered for it): a rail of
  five icon buttons at the top right on a dark card (settings, fullscreen, series details, home,
  comments); a pill **0 %** at the bottom centre, the chapter's progress (its place and *Page ·
  Chapter* chosen in K6, a thin bar optional). The chapter's end: a full-width band split in two,
  **📖 the series** left and **› next chapter** right, icons only, then *↑ Back to reading*, a
  toolbar (comments, chapters, history | bookmark, home, top) and the comments (*New ⌄*,
  refresh). The arrow keys and Space scroll natively; no keys of its own found.
  *Against Manhwara:* the halves at the end and the progress pill to weigh beside its reader.
- **S10. Logged out**: Home keeps *Continue Reading* from this browser and adds a card *Don't
  lose your place — You're partway through 1 series, saved only in this browser*; the series
  page offers only *Start reading · Episode 1* and *Bookmark* (no status, no rating), and still
  said *Start reading* after chapter 1 was read to 100 %. A public site's; not Manhwara's (one
  user).

### Screen (first pass)

- **S1. Home's continue line names the page**: *Chapter 28 / 28 – page 2 · 9h ago*, a compact
  card (cover 44, title, grey line). Its shelf head has a filter button and *See all ›*.
- **S2. A shelf's own filter in its head**: *Trending ›* with *Filter · This week* at the end
  (the period), *Popular* and others with pills *Manga · Manhwa · Manhua ⌄* (the type).
- **S3. A cover's corners**: the reading status top left (*Reading*, *Dropped*, *Paused*,
  *Planned*, *Completed*, each its colour), a bookmark sign top right, at the foot a type chip
  (Manhwa blue, Manhua red, Manga purple), ★ rating, 👁 views.

### App

- **A1. "Because you read X"** shelves on Home, one per recent series.
- **A2. Saved search preferences**: *More filters* holds *Use my preferences* (ticked) with *Edit
  my preferences* — standing filters (excluded genres, content ratings) applied to every search,
  switchable off for one search. Also *Year* and *Minimum chapters* there.

- **A3. Sorts Manhwara lacks**: *Hidden gems*, *Complete & bingeable*, *Most bookmarked*,
  *Random* (in search's sort menu, the main menu and Home's shelves).
- **A4. Tags beyond genres**: ~1,000 tags in groups (from the trackers; AniList has tags too).
- **A5. Similar series** on the series page; *Featured in* (user lists: social, not taken).
- **A6. Global excluded genres and tags** (Settings › *Excluded*), the content filter (Safe,
  Suggestive, Erotica, Pornographic) and types shown, applying to every page.
- **A7. The AniList connection** (`/profile/connections` › Manage): *Import* (statuses,
  progress, scores; *Last imported 9h ago*), *Push to AniList* with **Preview push** first
  (*nothing is removed from AniList, progress only moves forward*), *Auto-push* pills *Off ·
  Every 12 hours · Daily* (*only titles you changed here are sent*). Manhwara's queued sync is
  already finer; the preview before a push is the one idea to weigh.
- **A8. Status on reading** (Preferences › Bookmarks): *Never · When bookmarked · Always* set
  *Reading* on starting a series. Manhwara already sets Reading by reading: not taken.
- **A9. The import shows what it will do before it does it** (the dialog's *Import*, a link to
  `/profile/bookmarks/import?source=anilist`, seen 2026-11-18, not applied). One page, 896 wide:
  the sources as cards (*Comick · Connect*, *AniList · CONNECTED · Import*), *or upload a file*
  (a drop zone: MyAnimeList, AniList, Anime-Planet or a chikari export, .xml .csv .json .gz),
  then **Duplicate handling**, three segments *Skip · Sync changes · Overwrite* (the chosen one
  shaded), each with one grey line under it saying what it does (*Titles already in your library
  are left as they are.* / *Takes statuses and ratings you changed on AniList since your last
  push or import. Titles you also changed here keep yours.* / *AniList wins on every title already
  in your library.*). Under it the results, recounted at once on a segment's change: *Format:
  AniList list · Duplicates: sync · 64 of 65 matched · 1 not in our catalog (skipped)*, the one
  button **Sync 14 bookmarks** (accent, its count in its words; *Import 9* under Skip, *Import 64*
  under Overwrite) and *14 bookmarks will be added or updated*, then one card per title: its name,
  an amber **update** tag when it is already there, and chips *STATUS Reading → Completed*,
  *RATING 9 → 8*, *READ TO Ch. 174*, *AniList 127783*, *MAL 148454* — a change shown as old → new.
  *Worse:* the unmatched title is not named; a new title has no tag of its own (only the
  missing *update* says it); the segments carry no `aria-pressed`. *Against Manhwara:* its sync
  queues and applies; a **preview with old → new per title and a count on the button** before an
  import (and A7's *Preview push* before a push) is the idea to weigh — App, and the card a
  Screen pattern (a change list). The screen after *Sync* was not seen: pressing it changes the
  owner's account, theirs to say.

- **A10. Downloads** (`/downloads`, the avatar menu): *Saved to this device for offline
  reading.*; empty, *No downloads yet — Downloads live on this device only*, a *Search your
  downloads* field and **Download a series**, which opens K1's popup again (same size and
  place, the field *Search series to download…* focused, clear and close at its end) with each
  result row ending in an outlined **⤓ Download** button instead of being a link. *Against the
  kit:* the one popup serves search and a picker of things to act on — K1 taken with an action
  per row costs nothing more. *Against Manhwara:* its downloads are its own; nothing new beyond
  the picker. Pressing *Download* was not tried: it writes to the owner's Chrome storage.

## The second pass, in depth (the owner's ask, 2026-11-18)

The first pass noted what each screen holds, not how it behaves. The owner asked for depth: how
things are selected, opened, animated, filtered, sorted, navigated and reordered. **Logged in**
(the owner logs in first); social and public-visitor parts stay out. For each, write what it
does *and* how: the element and its ARIA, the keys, and every motion **read by script**
(`getComputedStyle` transition/animation, `el.getAnimations()` with their keyframes, duration,
easing, delay, what moves: opacity, transform, height), opened and closed, since screenshots
time out there. Each finding as K/S/A with *Against the kit* / *Against Manhwara*.

1. **Bookmarks, selecting**: how an entry is selected (a box, a click, Shift for a range,
   Ctrl+A, a long press), what the selection bar or menu holds, how it appears and leaves
   (motion), how many it says, what each action asks before acting, how Esc and an outside
   click end it; List and Posters both.
2. **Bookmarks' filters and sorts, all of them**: every menu (Status, Type, Publication,
   Genres, *Hide caught up*, adult), each option, the sort menu's every option and its
   direction, whether the choice lives in the address, what the count and *Clear* do.
3. **Search's filters and sorts** (the advanced search): the same, and *More filters*.
4. **Every menu and dialog, how it opens**: the avatar menu, ⋯ on a row, the status picker,
   *Add to list*, Settings' dialogs, the AniList dialog and its *Preview push* (press it: a
   preview only; *Push* and *Sync* are not pressed). For each: what opens it (click, hover,
   key), where it is placed and flipped near an edge, its motion in and out, focus on open and
   return on close, arrow keys and type-ahead inside.
5. **Toggles and controls in motion**: switches, segments, checkboxes, the three-state facet
   (K2), sliders, folds (*Graphics ›*, *Show N more*, *Statistics ⌄*): each one's motion.
6. **Navigation**: page to page (any transition, the scroll kept or reset on Back), the main
   menu (☰), tabs, the keys over the whole site (any `?` help), focus rings.
7. **Reordering**: *Arrange sections* (↑ ↓, the eye: motion as a row moves), and any drag
   anywhere (lists, shelves).
8. **Hover and press states**: cards, rows, buttons, covers (lift, shade, scale), and loading
   states (skeletons, spinners, how content arrives).

Then item 5 below weighs the whole.

### Seen in the second pass (logged in, 2026-11-18)

Motion was read by script: `Element.prototype.animate` wrapped, `transitionrun` and
`animationstart` listened for on the document, the style sheets' keyframes read. Every Tailwind
`transition` there is 150 ms `cubic-bezier(0.4, 0, 0.2, 1)` on colour, background, border,
opacity, transform; it is called *the plain fade* below.

**1. Bookmarks, selecting.**
- **K8. Selection only in List; a box per row, a bar at the foot.** Posters has no selection. In
  List each row starts with a 20 px box (`button role=checkbox`, `aria-label` *Select <title>*);
  the head's box is *Select all* and shows `aria-checked=mixed` (a −) while some are ticked. A
  click on the row elsewhere does nothing; **Shift does not take a range** (row 1 then Shift on
  row 3 gives 2); Ctrl+A selects the page's text; Esc and a click outside leave the selection.
  *Select all* takes all 54 (the whole list, every row loaded), its second press clears.
- **The bar**: from the first tick, a `sticky bottom-4` card the list's width (896), centred,
  shown only from `md` up: *Selected **3** / 54* · **Clear** (a link in the accent) · *Set status
  ⌄* (a menu: Planning, Reading, Rereading, Paused, Completed, Dropped; once chosen the button
  says it) · **✓ Apply (3)** (accent, greyed until a status is chosen) · a number field *☆ 1–10*
  (`aria-label` *Bulk rating 1 to 10*) · **Rate (3)** (amber, greyed until a number) · **🗑
  Remove (3)** (red outline on a red tint). Each action carries its count. The bar comes and
  goes **with no motion** (nothing animated; it is there at once). Greyed buttons say nothing of
  why. *Remove* was not pressed: whether it asks first is unseen (it would remove from the owner's
  account).
- *Against the kit* (`INTERFACE.md`, *the selection bar*): the kit already has what chikari
  lacks (a tick box faint until hovered, Shift for a run, a drag over boxes, Ctrl+A, Esc, the
  ask inside the bar). It puts the count once at the bar's start; chikari repeats it on every
  action and says *of all* (*3 / 54*). To weigh: *n / of all*, and the two-step status (pick,
  then *Apply*) beside a menu that acts at once.
- Poster hover: the ⓘ *Series details* button fades in at the top right beside the bookmark
  (opacity 0 → 1, the plain fade) and the title turns the accent; the cover neither lifts nor
  scales.
- **K9. A menu's motion** (Bits UI `dropdown-menu`, every ⌄ menu seen): in **160 ms
  `cubic-bezier(0.16, 1, 0.3, 1)`, opacity 0 → 1, scale 0.94 → 1** from the side of its trigger
  (Floating UI's transform origin); out **110 ms ease-in to opacity 0, scale 0.97**; none at all
  under `prefers-reduced-motion`. 6 px from its trigger; near the bottom edge it opens upward
  (`data-side=top`). Open, focus is on the menu itself; ↓ goes to the first item, ↑ from the
  first wraps to the last; type-ahead (*c* for Completed) and End did nothing; Esc closes and
  focus returns to the trigger. Its trigger's chevron turns 180° (the plain fade's timing).

**2. Bookmarks' filters and sorts.** None of it is in the address; the view (`bookmarksView`)
and `bookmarksFilters` (publication, genres in and out, *Hide caught up*) are kept in the
browser's storage, the sort and Status/Type not seen kept.
- **Status** ⌄: a menu that stays open, each row a box, the name and its **count** at the end
  (*Planning 16 · Reading 12 · Rereading 0 · …*); none ticked means all shown. **Type** ⌄: the
  same with counts (*Manga 19 · Manhwa 33 · Manhua 3 · OEL 0 · Novel 0*) but **all ticked means
  all**; unticking one names the rest on the button (*Manga, Manhua*, up to 40 vw), none says
  *None* and empties the list. The two menus thus read opposite ways: worse. The items are
  `menuitem`, no `menuitemcheckbox` or `aria-checked`: the state is only drawn.
- **Publication** ⌄ (*Releasing, Completed, Hiatus, Cancelled, Upcoming*, no counts) ticks; the
  button then says *Publication · 1*. **Genres** ⌄: 481 wide, two columns, the three states of K2
  (✓ in the accent, then a red box with × and the name **struck through in red**, then off),
  *Genres · 1* counting both. Neither has a *Clear*; nor has the page (one clears each by hand).
  Empty: one line *Nothing matches the current search and filters.*
- **Hide caught up**, **Include adult series**: buttons with `aria-pressed`, drawn as a box and
  its words, ticked in the accent. The search field filters at once (by 100 ms), with no clear of
  its own.
- **Sort**: a menu *Updated · Last read · Bookmarked · Title · Rating* (the current one not
  marked in it; its name on the button), then two icon buttons **↑ ↓** (*Ascending*,
  *Descending*, the current one shaded, no `aria-pressed`). In List the heads *Title, Last read,
  Updated, Rating* sort too: the current shows ↑ or ↓, the others ⇅; a second press turns the
  direction; all three controls stay in step. A new sort keeps the direction it had: *Title*
  from *Updated ↓* gives Z → A first (worse: a name's natural start is A).
- **Statistics ⌄** (`aria-expanded`, no `aria-controls`): the panel is there at once, no motion;
  only the chevron turns.
- *Against the kit:* the **count per option** in a filter menu and the **head of a column as its
  sort** (in step with a sort menu) are what to weigh; K2 seen again. Filters kept out of the
  address cannot be shared or kept by Back: worse than a page whose filters are in it.

**3. Search's filters and sorts** (`/search`). Here **everything is in the address**:
`?q=omni&type=manga&type=manhwa&…&prefs=0&sort=top_rated`, and the tab's title becomes the
sort's name (*Top Rated · chikari.moe*).
- The head: the search field, then *Genres*, *Tags*, *Types · 3*, *Statuses* (menus 229 wide,
  their rows boxes, no counts), **More filters** (a funnel icon), and under them at the right
  the sort *Popularity ⌄*. Types start as the preferences give them (*Manga, Manhwa, Manhua*
  ticked, *Types · 3*); Types and Statuses tick or not (two states), Genres and Tags three (K2).
- **Any change writes `prefs=0`**: touching a filter switches off *Use my preferences* for that
  search without saying so on the page (it is said only inside *More filters*).
- **More filters** (A2): a hand-made panel, not Bits UI: no role, the button has no
  `aria-expanded`, focus stays on the page; 288 wide under the button's right end; *Use my
  preferences* (a box), *Edit my preferences*, YEAR *Any year ⌄* (a menu: *Any year, 2026 …
  1980*, 48 rows, 288 high, scrolling), MINIMUM CHAPTERS (a number field, 0). Its motion by Svelte
  transitions, the same figures as K9: in 160 ms opacity 0 → 1, scale 0.94 → 1 from the top
  right; out 110 ms to 0 and 0.97. **Esc does not close it** (a click outside does); Esc in its
  year menu closes only that menu.
- **The sort**: *Popularity · Top Rated · Complete + Bingeable · Hidden Gems · Trending ·
  Recently Updated · Recently Added · Most Bookmarked · Random*, the current one marked with a
  ✓; no direction (each sort has its own).
- **Typing**: the address takes `q=` about 500 ms after the last key and replaces the history
  entry (Back does not step through each word); the results are swapped at once when they come,
  with no fade, skeleton or spinner, the old ones standing until then.
- *Against the kit:* the debounce figure (~500 ms) and *replace, not push* for typing are worth
  pinning in the kit's search field rules if it lacks them; the panel with no Esc and no focus is
  worse than the kit's popover.

**4. Menus and dialogs, how each opens.** chikari has **four kinds of popup, made four ways**:
- *Bits UI menus* (K9's motion): the avatar menu (224 wide, aligned to its button's end, 23
  rows: *@vyprex*, Overview … Settings … *Log out*), Notifications (384 wide: *Mark read*, *No
  unread notifications*, *View all notifications*), ☰ (224 wide, aligned to its start: Home,
  Trending, Popular … *Advanced search*, *Random*, *Request a series*, and at its foot a
  segment *Safe · 18+* of two plain buttons), the series page's status picker (opened upward,
  the current one ✓; no *remove* in it) and ⋯ *More actions* (*Mark as read, Clear history,
  Share*). Open, the menu holds focus; Esc closes and returns it to the button.
- **Popovers that unfold** (the series page's *other names*, `aria-haspopup=dialog`): 576 wide,
  it opens on the side with room (here upward) **by a clip from that side**, `clip-path:
  inset(100% … ) → inset(-2rem)`, 160 ms `cubic-bezier(0.22, 1, 0.36, 1)`, and its rows each
  rise 4 px and fade in, 140 ms ease-out, **staggered 12 ms a row up to 60 ms**; it folds in 90
  ms. Esc closes it. None of it under reduced motion. The best-made motion on the site.
- **Hand-made lists** (*All scans ⌄* on the chapters, `role=listbox`): Svelte's `slide`, 140
  ms, height 0 → full with opacity; it opens downward even past the window's foot (no flip) and
  focus stays outside it.
- **Hand-made modals** (*Add to list*: 448 wide, centred on a 60 % black scrim that is itself a
  *Close* button): no role, no motion, focus not moved in, **Esc does not close it**, a click on
  the scrim does and focus falls to the page. Worse in every way than the others.
- **Sheets** (Settings, *Arrange sections*, AniList; `role=dialog` with an `aria-label`, no
  `aria-modal`): centred, 460–600 wide, up to 88 vh; **they rise from below the window**:
  `translateY(the window's height) → 0` in **360 ms cubic ease-out**, the scrim fading in over
  200 ms linear; out, 300 ms down and the scrim 200 ms. Focus is *not* moved into them (it stays
  on the page) and falls to the page on closing. A sheet over a sheet: Esc closes the top one
  (K4).
- The Ctrl K popup (K1) has **no motion** and no `role=dialog`; it locks the page's scroll and
  hides the rest (`aria-hidden`); Esc closes it and focus falls to the page.
- **A11. Preview before push** (pressed, nothing pushed): *Preview push* turns to *Comparing…*
  (greyed) with a spinner, then the sheet grows in place to: *1 new on AniList · 1 chapter
  progress · 50 already match.*, a switch *Replace statuses and ratings that are different on
  AniList* with one line saying what *off* does in figures (*AniList keeps its value for 3
  statuses or ratings you didn't change here, most likely edits you made there*), **Push 2
  titles** (the count in the words), *Refresh*, then per title what changes (*Lord of Mysteries
  NEW Planning*, *Solo Leveling Ch. 200 → 201*) and a fold **3 titles kept as they are on
  AniList** that, opened, gives each one's reason (*AniList has rating 8, you have 9*). The fold
  has no motion and no `aria-expanded`. This and A9 are one pattern: a dry run listing each
  change as old → new, the ones left alone with why, the button counting what it will do.
- *Against the kit* (its motion is one setting, *Off / Fast / Normal / Slow*, and a kind per
  switch): the figures here (160 / 110 ms menus, 360 / 300 ms sheets) can be set beside the
  kit's own; what to weigh is **K10, the unfolding popover** (clip from its side, rows staggered 12 ms, capped)
  and the sheet's rise for a phone form. Focus not moved into a sheet, and a modal Esc does not
  close, are faults the kit's checks would refuse. *Against Manhwara:* the dry run (A9, A11).

**5. Toggles and controls in motion.**
- **Switches** (Settings): a 44 × 24 track, an 18 px knob that slides 20 px in **150 ms
  `ease`**; the track's colour changes at once (no transition on it). `role=switch`,
  `aria-checked`, labelled.
- **Boxes** (selection, filters, K2): the border's colour fades (the plain fade); the tick and
  the × appear at once.
- **Segments**: Ctrl K's *Series · Users* has a **thumb that slides** under the chosen
  word (`transform` and `width`, **220 ms `cubic-bezier(0.2, 0.8, 0.2, 1)`**), no tab roles. **So
  do the reader's** (*Clamp · Natural*, *Off · Creep · Jump*, *Smooth · Sharp*, *Eager · Lazy*;
  `aria-pressed`): the thumb is the row's `::before`, one pill wide, radius 8, moved by
  `translateX(100%) → 0` in **200 ms `cubic-bezier(0.2, 0.8, 0.3, 1)`**, the words' colour fading
  in 150 ms. The first pass had them as fading only: it read the buttons, not their row's
  `::before` (re-seen 2026-11-19 on the owner's word; *Clamp* set back after). The series page's
  *Overview · All · Read · Unread* was not seen again: it may slide too. Not in the address.
- **Sliders** (the reader's panel): native `input type=range`, value at the heading's end (K6).
- **Folds**: *Statistics ⌄*, the reader's *Graphics ›*, Preview push's *3 titles kept*, *Show
  420 more* in Tags: **all open at once, no motion**; only a chevron turns (150 ms). The
  search inside Tags filters live, keeping the group headings and dropping empty groups.
- **The reader's panel** (K6) is a drawer: it **slides in 560 px from the right while fading in,
  200 ms cubic ease-out**; focus stays on the page.

**6. Navigation.**
- Page to page (SvelteKit, links): **no transition**; the content area turns at once into a
  centred 32 px spinner (`min-h-[60vh]`), then the new page appears whole, in about 1.2 s here.
  No skeletons anywhere. The tab's title names the page (*Chapter 146 · The Infinite Mage*).
- **Scroll**: a new page starts at the top; **Back does not bring the scroll back** (Bookmarks
  left at 600 came back at 0). Search's typing replaces the history entry (3).
- **Keys**: Ctrl K (K1) is the only one found; `/` and `?` do nothing; no skip link (Tab goes
  logo, ☰, search, the header's icons, the side menu).
- **Focus ring**: the browser's own outline (`auto`) in the accent at 50 %: plain on the side
  menu's rows, barely seen on the round icon buttons of the header. The kit's *the focus is
  always visible once a key moves it* is not met there.
- *Back to top* (in the foot) scrolls smoothly, about 600 ms.

**7. Reordering.** *Arrange sections*: ↑ ↓ and the eye per row (`aria-pressed`), applied and
saved at once (no *Save*). A row **jumps** to its new place with no motion, **focus is lost**
(to the page) after a move and nothing is announced: worse than the kit's *Order* (a handle
dragged with the others making way, ↑ ↓ keys, a menu, each move said aloud). Nothing on the site is dragged (`draggable` nowhere). Tried: the first
row down and back up; the order is as it was.

**8. Hover, press and loading.**
- Hover is quiet and one-voiced: **a card's title turns the accent**, its icon buttons fade in
  (*Series details*, the bookmark), a list's cover dims to 90 %, a shelf's ›  moves 2 px right,
  rows and buttons take a lighter ground; **nothing scales, lifts or casts a shadow**. No press
  state (`active:`) anywhere.
- Loading: the page's spinner (6); *Comparing…* with a spinner in its button (A11); *Add to
  list* a spinner in place of its lists; the search results swap when they come (3).
- *Against the kit:* the kit's hover may be compared with *the title turns the accent*. For
  loading the kit has placeholders shaped like what comes (or the last rows kept faint), so
  nothing moves; chikari's page-wide spinner is not taken.

The reader at chapter 146 of The Infinite Mage (the owner's place in it) was opened for the
panel: its *last read* time is now this session's.

## Still to look at (the next session)

0. ~~The second pass, in depth~~: seen, items 1–8 above (2026-11-18, logged in). Left
   unpressed: *Remove (n)* in the selection bar, *Push*, *Sync*; the eye in *Arrange sections*
   was not tried.
1. ~~Import~~: seen, A9 (2026-11-18). Pressing *Sync 14 bookmarks* waits for the owner.
2. ~~Downloads~~: seen, A10 (2026-11-18).
3. ~~The reader~~: seen logged out, K6, K7, S9 (2026-11-18). *Click behavior* was cycled once
   by mistake and set back to *Settings*.
4. ~~Logged out~~: S10, K1's *Recent*. **The session left chikari logged out**: the owner logs
   in again themselves.
5. ~~Weigh and the page~~: done 2026-11-18, `weighed.html` (open it from the disk): of 30 findings, 11 to decide in 9 cards (D1–D9),
   7 held, 11 had already or better here, 1 not Manhwara's. Found while weighing: Manhwara's
   manifest says *"Not taken from another reader's search: a window over a dimmed page"*, which
   D1 (K1) would reverse; it rejected a pinnable reader panel (K6) and a thread line (K7) after
   trying. **Answered 2026-11-19** (the list on `weighed.html`): D1–D3 and D9 as recommended, D4
   with each change decidable on its own, D5 drawn first and never forced, D6 chikari's bar look
   with every action applying by itself, D7 not taken, D8 only if AniList's are good. The owner
   then asked about motion, the content's width and the library's filters: three cards more,
   D10–D12, answered the same day: D10 widened to a motion pass over the kit (motion wherever
   it looks good, central options for every project); D11 Manhwara's alone, its screens' gaps
   looked at first; D12 a default order for the library (chapters left to read first, then
   last read) instead of filters, *Hide caught up* maybe, default orders changeable everywhere
   (how, open). The un-numbered second-pass notes were missed in weighing
   (`LESSONS.md`, 2026-11-19).

## Not taken (worse or not Manhwara's)

- The *What's new* dialog on arriving after an update: a public site's; Manhwara has one user.
- General Chat, user lists, leaderboard, community: social.

## Notes for the session

- The page drew at 2–3 frames a second in the owner's Chrome (rAF counted), and the series page's
  screenshots timed out (CDP `captureScreenshot`) for a few minutes after arriving, then worked:
  read by script meanwhile, or wait. Screenshots at scale 0.6; a scroll returns its own picture.
- The account is the owner's, made 2026-11-18 and filled by AniList's import; Knights of the
  Zodiac is its one *Continue reading*.
