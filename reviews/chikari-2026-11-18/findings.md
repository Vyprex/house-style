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

## Still to look at (the next session)

1. ~~Import~~: seen, A9 (2026-11-18). Pressing *Sync 14 bookmarks* waits for the owner.
2. ~~Downloads~~: seen, A10 (2026-11-18).
3. ~~The reader~~: seen logged out, K6, K7, S9 (2026-11-18). *Click behavior* was cycled once
   by mistake and set back to *Settings*.
4. ~~Logged out~~: S10, K1's *Recent*. **The session left chikari logged out**: the owner logs
   in again themselves.
5. Then sort, weigh each against Manhwara and the kit, and write the page for the owner.

## Not taken (worse or not Manhwara's)

- The *What's new* dialog on arriving after an update: a public site's; Manhwara has one user.
- General Chat, user lists, leaderboard, community: social.

## Notes for the session

- The page drew at 2–3 frames a second in the owner's Chrome (rAF counted), and the series page's
  screenshots timed out (CDP `captureScreenshot`) for a few minutes after arriving, then worked:
  read by script meanwhile, or wait. Screenshots at scale 0.6; a scroll returns its own picture.
- The account is the owner's, made 2026-11-18 and filled by AniList's import; Knights of the
  Zodiac is its one *Continue reading*.
