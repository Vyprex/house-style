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

## Still to look at (the next session)

1. **First, the owner's ask (2026-11-18):** press *Import* in the AniList dialog
   (`/profile/connections` › AniList › Manage) and note how the sync's screens look.
2. The account menu's **Downloads** (`ref` in the avatar menu; chikari has downloads).
3. The reader (logged out, so the owner's progress is untouched): its settings (Display,
   *Graphics* folded with a dot and Reset), paged and strip modes, keys, the progress bar,
   next chapter, comments (collapsing a thread by its line).
4. Log out (the avatar menu), then Home, search and a series page logged out. The owner logs in
   again themselves.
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
