# After the H7 carry landed: Manhwara, 12-10 evening to 12-12

Sources: mw-after.txt (63 sessions, 12-10T19:30 to 12-12T20:10 UTC), Manhwara STATUS.md (§ Now, § Next *The house interface*, *Found faults*, *Waiting checks*, § Done 54–67), and git log/show for the 133 commits from da9f56d onward. Commit times are local (+01:00); transcript times are UTC. "Reading:" marks my interpretation. Everything else is fact.

## 1. What the carry left behind

| # | What | How found | Why the carry missed it (reading) |
|---|---|---|---|
| Smart stand-ins (fixed in Round 54, `01b68d1`) | The kit row's `.chapter-rows > .chapter-row { height:auto }` in kit.css outweighed the app's stand-in height, so only the first series opened was centred | A stale check (`round44-state.mjs`) found it once it was mended for the kit's markup | A clash between the app's CSS and the kit's CSS that only shows on a second opening. No check of that kind ran at the carry's end, because the check that would have caught it was broken by the carry. |
| Slower covers after F5 (Round 56) | An A/B of the 12-01 page against the current one: Library table 212–297 → 393–508 ms; app.js 649 → 862 KB; "the page's own thread… is busier (the kit's screens)"; kit `columns.js` `fitOneRow` ~140 ms per reload | The owner noticed it in use (08476e8a 21:21) | The carry checked looks, not timing. No reload-timing check existed (`reload-pictures.mjs` was written in Round 56). Not caused by the carry alone: it exposed a cover path that decoded each cover on the page's own thread. |
| **R1** | The closed reader panel and hidden rail were only transparent, not `inert` (Tab walked them unseen) | Round 63's rule-by-rule reading | The comparison was visual, and invisible controls look right |
| **R2** | The reader's key listener honoured `defaultPrevented` only for Esc: → on a segmented choice also turned the chapter, and Space scrolled instead of pressing | Reading, then confirmed by tests in `f5dc382` | No keyboard pass on the carried screens |
| **R3** | The auto-scroll badge resized as its digits grew | Reading | Only one state was compared |
| **R4** | `behavior:'smooth'` ignored the kit's Animations setting | Reading | The Animations step (J) covered fades, not scrolls |
| **R5** | A locked chapter's *Log in* went to Settings and never came back | Reading | E3 checked the login only from Settings and Downloads |
| **E1** | `--radius-medium` was defined nowhere | Reading | — |
| **E2** | `toLocaleString()` with no locale gave *1.250* on a German system | Reading | The tests ran in an English locale only |
| **E3** | Sync hold notices pushed *Last synced* down | Reading | That state was never shown in the comparison |
| **E4** | *Label position* and Downloads' *Clear* vanished instead of greying | Reading | That state was never shown |
| **E5** | *Logging in…* pushed Cancel | Reading | A transient state |
| **E6** | A request-log row with a note was taller than the others | Reading | No error rows in the data |
| **E7** | Settings' side column stuck under the 60 px top bar (the kit's offset assumes `.hk-shell`, which the app never writes) | Reading | Not seen while scrolled |
| **C1** | Three answers that delete were not red | Reading | — |
| Icons (Round 65) | ~45 icons of the app's own (`Icon`, 77 places) drawn beside the kit's Lucide set (28 places); one icon with several meanings (book = Reader, Library and Read; a tick deleted) | **The owner** (a54b1719 14:38) | An app-wide component that belongs to no one screen. The house-style re-audit, which compared part with part, also missed it (`f3028da`). `3434b80` read the own parts and found "the carry added none". |
| Own parts B1–B16 | Popover, Scrollbar, Segmented ×7, Chips, Switch, dialogs, SearchField defined twice, and more: "most of what this app draws itself the kit has had since H7" | House-style's re-audit (12-12, `702d0dd`) | The close said "every screen on the kit's parts". Reading: that was judged per screen, not per part. |
| M1–M7 and the rest | Native `title=` in ~50 places; no ⋮ or Shift+F10; tokens redefined; bare `h1`; greyed buttons that don't say why; capitals set by CSS; and more | Round 63 | Deferred to H8 |
| Bell popout (Round 66) | Clicking a series did nothing: the panel's closing Back was taken by App's popstate as a newer move, which dropped a chapter still loading. Dead row edges. Every step from a layer left its history entry under the new screen. Library pressed with the bell open was undone. | **The owner** in use (17:43) | The kit's layer history met the app's own `follow`. The prototype tests had chapters already loaded, never in flight. The same class of fault (a press not reaching) was already met at the carry (Mark read, row-end-swap) and fixed only locally. |
| Links (Round 68, open) | Rows, Continue, Latest, the bell's rows and more are buttons. 21 FAULTs by the new `links-served.mjs` on Home through Downloads. | Found as M2 in Round 63 and deferred, then **the owner** again (8a73b85f 19:52) | The manifest promised "each screen's made links as it comes onto the house kit". Nothing checked that promise when each screen came. |
| "1 chapters" and helper dedup | Planned "during the H5 Kit carry" (Round 52 deferral) | Still in § Next | The same kind of deferral, with no check when it came due |
| Round 61 (three pieces) | Polish held "until the house kit was carried in" | A post-carry reading against the kit (`24ad647`) | A deliberate deferral that was re-read after the carry. This worked. |

## 2. The owner's words (verbatim)

- 3dfad95a 20:16: "wait... is the H7 carry done?" (asked when the session proposed a polish Round that overlapped the kit)
- 674180f2 19:47: "if you are absolutely sure about it, go" (Smart fix found through the mended check)
- 08476e8a 21:26: "you should check everything, and like always do it structured and normally no same logic should exist in multiple different places, yk what I mean"
- 57e6a887 21:43: "look at the logic as hole and just make it as good as possible, instead of just fixing the mistakes from the last few days". **New house rule.**
- 17:50 (Round 56 check): "the covers definitely appear noticably later than the page"
- d2017f29 19:53: "this is no excepction for this Session, this should be something every project always thinks of, a standing principle, no?". **New house rule: look at the whole.**
- 5c8955ff 09:22: "you should make sure that such things work yourself, if you're sure, that's fine". **New house rule.**
- c19d4a36 09:26: "wasn't that something that is in kit H8? honestly not sure"
- 907a5c50 09:42: "I haven't tested 1 and 2, if you're sure they work, that's fine"
- 8747bb68 10:30: "Descriptions should only exist when actually needed… the UI should be built in a way where when POSSIBLE such descriptions aren't needed on the first place". **New house-interface rule.**
- a54b1719 14:38: "I noticed that we don't seem to use the Kit icons (for example the settings icon), is that something we just forgot in the Kit carry? IF yes, then we should do a deep check if there are other things we've also forgotten"
- a54b1719 14:50: "go" (order: faults, then icons, the rest at H8); 9ab06562 16:06: "go, the way you think is best"
- 86e6b4a3 16:50: "1-3 fine / the rest is fine if you checked it"
- 9d2fdb0c 16:56: "sure" (icon meanings); 2284de1e 17:38: "looks good"
- fff143ff 17:43: "nvm, there is a more important thing for round 66, clicking a series in the bell popout doesn't do anything for some reason. Like always do not pluck holes, but look at is as whole"
- ad15952b 17:47: "nvm, it still doesn't work after logging back in, the normal ways work"
- 1f3405a3 19:17: "works"
- 8a73b85f 19:52: "The house-style has a rule that every click that bring you to a different page is a actual link (you can shift+click, etc), no? Why do we break that rule and how did you never notice"
- 842e6ac5 19:26 (Round 67, not the carry): "like always, do not pluck holed, but look at it as whole and do it structured"

## 3. Cost of the after-work

- **Directly carry leftovers:**
  - Round 63: 1 session, 4 parallel subagents, hit the 5-hour limit. 2 commits.
  - Round 64: 5 sessions, 7 commits (`778a86f` alone touched 23 files, +227/−158).
  - Round 65: 2 sessions, 3 commits (24 files).
  - Round 66: 5 sessions, 6 commits.
  - Round 68: 2 sessions so far, 1 code commit (+394/−152), still in flight.
  - Stale-check mends inside Round 54: 2 sessions, `0b45748`, `1691413`, `01b68d1`, plus `7aaa354` in Round 56.
  - Total: about 17 sessions and about 25 commits. On 12-12, Rounds 63–66 ran 14:36–19:18 UTC, and Round 68 runs from 19:52.
- **Revealed, partly caused:** Round 56 (covers after F5): about 11 sessions, about 45 commits, 12-10 21:27 to 12-11 18:56. The owner had to pause their other sessions and Brave for each timing run.
- **Still owed:** B1–B16 and M-items at H8. The H8 re-audit list. The carry's steps (a) and (b1) are still not confirmed by the owner two days on. Repairing the stale checks was started twice and displaced twice (fff143ff 17:42, then the bell).

## 4. Checks the carry left stale

- **21 scripts** (`topsearch.mjs`, `round44-state.mjs`, `quick-search-frames.mjs`, `filters-recent.mjs`…) reach for `.site-search` and `.search-panel`. Found during the carry at (b3) on 12-02. Never mended. Each "reads nothing when run again."
- **`round44-state.mjs`** stopped at its first wait. Mended 12-10 (20/20). Mending it exposed the Smart fault.
- **Nine See-all checks** asked for `.shelf-all`. `cover-scroll.mjs` crashed. Mended in `7aaa354`.
- **`home.mjs` and `home-open.mjs`** read `[data-shelf]`, so they find no rows. Open.
- **`carry-library.mjs`** fails on Old and New alike. It was stale within the carry itself.
- **`library-served.mjs`** looks for `.library-row` and finds no rows, while its screenshot shows 45 series: a vacuous pass. **`sync-served.mjs`** looks for `.setting-row` and `.sync-candidate-cover`. **`series-served.mjs`** has the same problem. All open.
- **`settings-served.mjs`** stops at `.settings-body` (found in Round 64). **`align.mjs`** stops at `.view-toggle` (found in Round 62). Both open.
- **Why (reading):** the checks select the app's own class names, which the carry renamed to `hk-*`. They live outside `npm test`. Nothing maps each check to the screens it reads, so the carry never re-ran them. Several fail quietly ("no rows") rather than loudly. The carry wrote new `carry-*.mjs` scripts, comparing Old against New, instead of moving the existing ones.

## 5. What held up

- `web/house-kit` matched the H7 tag word for word (`f3028da`).
- The owner used Home, Library, the series page and Settings daily through Rounds 54–62 and complained about no layout. Their reports were about logic and timing (Rounds 56–59). Every Round closed with "works".
- The kit made fixes go in one place:
  - Round 66's `offLayers` in places.ts fixed the bell, the top search and every other layer at once.
  - Round 65 swapped icons by meaning through `HouseIcon`.
  - `RowTitle` as a link fixed two screens in one edit.
  - The kit's Animations setting made R4 a single `scrollMove`.
  - The Round 54 Settings tab was quick on the kit's settings parts (20 checks passed).
  - Round 62's dialog was built on `hk-dialog` and prototyped first.
- After the fact, the work was disciplined:
  - Round 64 marked its tests `test.fail` and saw each fail before fixing.
  - Round 66 wrote 14 tests, each run unmarked and failing for its own reason.
  - New checks were run on the real app (`carry-fault-served.mjs`, `icon-served.mjs`, `layer-steps-served.mjs`, `links-served.mjs`).
- The "For the house interface" channel kept flowing. Two asks came from Round 66, one from Round 56 (`columns.js`) and several from Round 62. Kit gaps were sent upstream rather than patched silently.
- Round 61's deferral was re-read against the kit after the carry and cut to three pieces. That is the model of a deferral handled well.

## 6. Root causes (interpretation; evidence cited)

1. **The carry verified likeness, not the rules.** *Fact:* each step closed on comparison pages, a `carry-*.mjs` "0 differ" and the owner's look. Round 63, reading INTERFACE.md rule by rule, found 13 faults in one session, and none was visual in a resting state. *Reading:* comparing screens catches drift in looks. It misses keyboard behaviour, `inert`, transient states, locales and settings like Animations. The rules document was never used as the checklist at the carry's end.
2. **Things that span screens fell between screen-by-screen steps.** *Fact:* icons, links, tooltips, locale formatting and duplicated own parts (B1–B16) are app-wide, and all survived a carry closed as "every screen on the kit's parts". The house-style re-audit, which went part by part, also missed the icons. *Reading:* a carry needs one pass by part or mechanism ("what does the kit offer that we still draw ourselves?") alongside the pass by screen.
3. **Deferrals to "the carry" carried no check when they came due.** *Fact:* "each screen's made links as it comes onto the house kit" (manifest). "1 chapters"/dedup was planned "during the H5 Kit carry". The 21 old-search checks were found at (b3) and left. The session's own diagnosis (8a73b85f 19:54) was that such a promise "needs a check that runs when that happens, or it will be forgotten". *Reading:* this is the cause the owner felt most ("how did you never notice").
4. **Checks bound to markup, run on demand, and failing quietly.** *Fact:* at least 35 scripts were left stale, some passing vacuously. A regression (Smart) hid behind one until it was mended. *Reading:* a carry must re-run, or retire, every check that touches a carried screen. A check that finds nothing should fail.
5. **The kit's mechanisms met the app's own, and the tests used ideal conditions.** *Fact:* layer history against App's `follow`, kit.css against the app's stand-in rule, row-main against row width. The prototype always had chapters ready. The same press-not-reaching fault came up at the carry and again in Round 66. *Reading:* the first fix of a mechanism-level fault should have prompted a sweep for its class.
6. **No timing budget at the carry; the owner as the final check.** *Fact:* app.js grew 33%. `columns.js` adds about 140 ms per reload. The slowdown was found by eye. The owner closes Rounds on "if you checked it" and still hasn't confirmed (a) and (b1). *Reading:* the owner delegates verification, so the carry's own completeness and timing checks are the only safeguard. A closing claim should name what was *not* checked.
