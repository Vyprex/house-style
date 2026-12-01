# `### Own parts & reusable code` — proposed bullets (2026-12-01)

Read-only inventory of the 6 house-interface projects. Every path checked on disk: 0 missing.
Left out: parts in `kit/web/` or queued in `STATUS.md § Next`, the `kit/android/` candidates
named there, backend and domain code, tests, mock data. Waiting for the owner's go before the
carry (`STATUS.md § Now`).

Where a kit part holds the frame and the app fills it, the bullet names only what the app fills.
For example, the kit's shell has the bell, its count and where its panel sits, and the search
popup with its field, its list in a layer and its keys. Manhwara's bell list and search results
go inside those (`interface/INTERFACE.md`, *The bell's panel*, *The global search*, *Changes*
H5).

## Manhwara — end of `## Architecture rules`, before the `---` above `## Known Platform Limits`

- **Vertical strip reader & opening pre-cutter** (`web/src/reader/Reader.tsx`, `web/src/reader/opening.ts`): continuous webtoon pages as canvas slices with speed-adaptive decoding, pre-cut chapter openings, auto-scroll HUD, idle cursor hiding and a floating progress pill.
- **Comments thread & rich composer** (`web/src/reader/Comments.tsx`, `web/src/reader/Composer.tsx`): reactions, threaded comments with inline spoilers, and a `contentEditable` composer with emoji and media pickers and image upload (prototype data until site comments are wired).
- **Chapter read-progress line** (`web/src/kit/controls.tsx`): the `ReadMark` rail beside chapter rows, an accent mark on the next chapter, a hover tab and a preview of what a click marks read or unread.
- **Sync queue cover strip & triage stage** (`web/src/sync/SyncPage.tsx`, `web/src/sync/answers.tsx`): a strip of cover tabs for jumping between pending sync questions, beside one question at a time with its answers (the answer lines are the kit's).
- **Home discovery shelves & latest-updates grid** (`web/src/kit/shelf.tsx`, `web/src/home/Home.tsx`): `Shelf` sections over one-row cover or card strips, and a two-column `Latest` grid with each series's three newest chapters.
- **Series detail screen** (`web/src/series/SeriesPage.tsx`): sticky cover, actions, facts and tags beside a blurred backdrop header, a searchable chapter list with ranges, and the `AniListPanel` popover.
- **New-chapters list in the bell's panel** (`web/src/kit/shell.tsx`): what Manhwara puts in the kit's bell panel — per-series new-chapter counts, *Mark read* on hover, *See all* at the foot and a caught-up filter switch.
- **Global search results** (`web/src/search/SiteSearch.tsx`): what Manhwara writes into the kit's search popup — Recent and Trending groups while empty, narrowing over cached results as one types, highlighted title matches and status or bookmark actions in a row.
- **Dual-source request log inspector** (`web/src/settings/RequestLogPage.tsx`): a paginated 7-day table of Asura or AniList requests with filter chips, summary counts and latency and rate-limit columns.
- **Movement layer** (`web/src/movement/`): screen-independent scroll and rendering modules — scroll tracker, worker-sliced picture cache, priority prefetch, one idle chain, stale-while-revalidate store, progressive stand-in list, `content-visibility` screen keeper.
- **Idle font warm-up** (`web/src/FontsWarmUp.tsx`): lays out off-screen font samples one piece per long idle stretch after load, so a first visit to a screen does not stall on font loading.
- **Regional English timestamp formatting** (`web/src/kit/time.ts`): relative times, short dates and exact hover times in English month names with the browser's regional date order and clock.

## Novara — end of `## Architecture rules`, before the `---` above `## Design decisions`

Both live inline in the 3-file SPA. The owner may choose `- None.` until its kit Round.

- **Pinned SSE job progress strip** (`novara/web/app.js`, `novara/web/style.css`): sticky progress meter on one `EventSource` stream with pause, resume and cancel, a server-anchored rate-limit countdown and a skipped-chapter summary at the end.
- **Live paragraph-cleaning preview** (`novara/web/app.js`, `novara/web/style.css`): chapter preview showing the paragraphs a rule removes, struck through in red, with a request token so a slow answer never overwrites a newer edit.

## Prospera — end of `## The look and the shell`, before `## Security`

- **FigureChart** (`app/src/main/java/com/me/prospera/ui/Chart.kt`): Canvas daily line-and-area chart with round gridlines, adaptive day or month ticks, a ringed marker and an exclusive touch-scrubbing cursor.
- **Chart & money-direction palette** (`app/src/main/java/com/me/prospera/domain/theme/AppTheme.kt`, `app/src/main/java/com/me/prospera/ui/theme/Theme.kt`): only the four chart hues held to 4.5:1 and the green for incoming money (`LocalFigureColors`, `LocalPositive`); the theme engine in the same files is a `kit/android/` candidate.
- **Overview figure & month pager cards** (`app/src/main/java/com/me/prospera/ui/OverviewScreen.kt`): colour-tabbed figure pager over `FigureChart` with a shared time range, and a monthly summary pager anchored at the current month.
- **Double-entry split booking editor** (`app/src/main/java/com/me/prospera/ui/Booking.kt`): From and To split cards with an automatic remainder, a live unit price, a queue stepper and a same-payee offer sheet.
- **Paged ledger & trade list with scroll preservation** (`app/src/main/java/com/me/prospera/ui/EntriesScreen.kt`): day-grouped ledger list used in three places, with filter and page state kept for the session (`ListPlace`) and first-frame scroll gating (`AfterRows`).
- **Privacy cover layout & transparent selection handles** (`app/src/main/java/com/me/prospera/ui/CoverScreen.kt`, `app/src/main/java/com/me/prospera/ui/Common.kt`): fixed mark layout shared with `LockScreen` under `FLAG_SECURE`, and `noHandleColors()` keeping cursor handles invisible over the cover.

## Sonora — end of `## Shared UI conventions`, before `## The theme`

- **Reader pinch-zoom & pan** (`app/src/main/java/com/me/sonora/ui/reader/ReaderZoom.kt`): clamped 1×–5× `ZoomTransform` and a gesture modifier handing vertical pans to the `LazyListState` first, with axis-snapped fling.
- **Voice-following scroll calculator** (`app/src/main/java/com/me/sonora/ui/reader/ReaderFollow.kt`): keeps the spoken text inside the viewport less the pinned bars, in one movement.
- **Full-screen zoomable image viewer** (`app/src/main/java/com/me/sonora/ui/gallery/ImageViewer.kt`): pager lightbox with pinch zoom, a double-tap 3× toggle, swipe handoff while zoomed, a caption bar and a jump to the source.
- **Reflow book reader & immersive window helpers** (`app/src/main/java/com/me/sonora/ui/reader/ReaderScreen.kt`): reflow reader with sentence hit-testing, pinned or peeking bars, a hold-to-stop play button, and reference-counted `ImmersiveMode` / `ImmersiveDialogWindow`.
- **Reader navigation & sentence-action sheets** (`app/src/main/java/com/me/sonora/ui/reader/ReaderSheets.kt`): sheets for chapters, bookmarks and full-text search with highlighted snippets, and a long-press sentence menu.
- **Text-rule list & regex editor** (`app/src/main/java/com/me/sonora/ui/rules/TextRulesScreen.kt`, `app/src/main/java/com/me/sonora/ui/rules/RuleDialog.kt`): ordered find-and-replace rules (global or per book, display or speech) and a regex editor dialog that checks the pattern as one types.

## Ventura — end of `## Architecture rules`, before the `---` above `## Data model`

- **MapLibre Compose host, start cover & HUD** (`app/src/main/java/com/me/ventura/ui/map/MapScreen.kt`, `app/src/main/java/com/me/ventura/ui/map/StartCover.kt`): `MapView` host with lifecycle forwarding, saved camera, live puck snapping and the floating map controls, and the launch cover held until style, fix and first fog frame are ready.
- **Fog-of-war & explored-path map layers** (`app/src/main/java/com/me/ventura/ui/map/FogLayer.kt`, `app/src/main/java/com/me/ventura/ui/map/PathLayer.kt`, `app/src/main/java/com/me/ventura/ui/map/LiveTrackLayer.kt`, `app/src/main/java/com/me/ventura/ui/map/StretchLayer.kt`): raster fog and in-app vector-tile path and activity-stripe overlays, the live trail and the held-stretch highlight.
- **Map markers, procedural trees & custom styling** (`app/src/main/java/com/me/ventura/ui/map/PinLayer.kt`, `app/src/main/java/com/me/ventura/ui/map/TreeLayer.kt`, `app/src/main/java/com/me/ventura/ui/map/MapLook.kt`, `app/src/main/java/com/me/ventura/ui/map/BandedLabels.kt`, `app/src/main/java/com/me/ventura/ui/map/LineNames.kt`, `app/src/main/java/com/me/ventura/ui/map/PlaceShares.kt`): pin and tree-crown symbol layers, in-place Day / Night / Custom recolouring, zoom-faded label bands, fixed street and water labels, city shares.
- **Long-press-and-slide path extension** (`app/src/main/java/com/me/ventura/ui/map/ExtendDrag.kt`, `app/src/main/java/com/me/ventura/ui/trips/ExtendDialog.kt`): long press locks the map's gestures to slide a path end along the network, with the signed-distance pill (`ExtendPill`).
- **Map overlay cards & live recording HUD** (`app/src/main/java/com/me/ventura/ui/trips/StretchCard.kt`, `app/src/main/java/com/me/ventura/ui/pins/PinCard.kt`, `app/src/main/java/com/me/ventura/ui/journal/TripNowCard.kt`): bottom-of-map cards for a held stretch or a tapped pin, and the Journal's live trip card.
- **Activity segment bar** (`app/src/main/java/com/me/ventura/ui/trips/TripsUi.kt`): `SegmentBar`, a trip's walking, cycling, driving and standing stretches by duration.
- **Photo thumbnail & full-screen lightbox viewer** (`app/src/main/java/com/me/ventura/ui/pins/PinPhotos.kt`): downsampled `PhotoThumbnail` off the main thread and the black `PhotoViewer` lightbox.
- **Map-look miniature swatch card** (`app/src/main/java/com/me/ventura/ui/settings/LookScreen.kt`): Canvas miniature map for each look, split diagonally for automatic ones.

## Vocara — end of `## Architecture rules`, after `### The agreed prototype`

- None.
