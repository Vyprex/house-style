# Area B checked against Agora's faults

Opus 5.5, turn 4 part 2, 12-19. I wrote one of the designs (Opus 1–3). Everything but Agora is
turn 6's. Read: the 115 owner messages over 60 characters of the 351 in `agy`'s newer Agora sessions,
the times and subjects of all 221 commits, ten of the cited bodies and the test counts of some 20
more. Shown: six mends' parents, each archived outside every repository and opened as the whole prototype in Chrome, 1440×900.

- **B1 confirmed** for Agora's two commits. `c374816` and `aebdb4b` each name the owner, and the
  messages behind them are `b45e7e/2` and `c5bea1/2`.
- **B2 confirmed** for Agora's six episodes. Signals and earlier passes match the bodies and messages
  opened. The cause letters stay a judgement.
- **B3 confirmed**, one pointer loose. Every newer message cited says what B gives for it and falls
  between the build before and the mend after. The test counts opened match (19, 26, 33, 41, 42, 44,
  54, 56, 64, 67, 78, 85, 94). Loose: `53bd56/3 → 4605260` is the plan alone, the mend is `59b4d99`.
  The older reviews behind `917d1ab` and `3b5b90d` can be read from commits only, as B says.
- **B4 confirmed in the running prototype** where B had isolated markup, for six of its Agora
  measurements. The other four (Start 302/452, the repo at 0, the pin, the gyp ink) were not run again.

| Parent of | B | Whole prototype |
|---|---|---|
| `79f2bed` | 40/32/40 high, labels 23.39 apart | 40/32/40, 23.40 |
| `2969a8b` | bar 160 high | 160 |
| `5f3f995` | 61% unused | "Resets Sun, ~61% unused" |
| `9f02487` | header 53 against 44 | 53 against 44 |
| `2a47547` | Account chip 76.8 → 130.8 | 98.77 → 189.75, and PC and CLI move 91 px left |
| `59b4d99` | CLI moves 61.23 | 42.56 between Work (Refused) and Personal. Another badge than B's |

So the isolated markup found the right faults and put the filter's shift too low.

**A stronger case for B4's title.** The test before `2a47547` is named *… Clear all keeps stillness …*
and compares the Account chip's `y` alone (`tests/screen4-statistics.spec.js:318–320`). The chip
moves in `x`. In the pane before `59b4d99`, all 16 short labels that clip their overflow are 14 high in
a box of 8, and 94 tests passed. Arithmetic reaches both, so "only use shows it" is too wide for faults
between two states: a check that presses a control and measures again finds them. B's U holds both
those and the faults that need a real hand. *Inferred:* many of Agora's U are of the first kind.

## Sample: every tenth of the 115 messages from the fifth on

Twelve. Four report no fault (`b80c6d/2`, `d11eac/3`, `268726/3`, `8c3ba8/1`). The other eight
(`805dfc/2`, `c42e27/6`, `33cc76/4`, `0e3bcc/2`, `07a859/5`, `543837/2`, `13972b/3`, `90c6dc/3`)
are all in B.

## Missed by B, from reading all 115

1. **The owner stops looking.** B has the three stops on Screen 2. There are seven in four screens, each after a
   second to about a minute, or on opening the first menu, by the owner's own words: `b45e7e/2`, `2da800/2`, `57f8b0/2`, `6b9483/2`,
   `790ca5/2`, `6ceb91/2`, `53bd56/3`. So the faults counted for those builds are the first ones met,
   and the count is a floor.
2. **Complaints about the checking itself**, which no sort in B holds: only the named examples get
   mended, not the kind (`c8c625/1`, `07a859/4`, `441950/4`, `57f8b0/2`, `0dad51/2`), or the build came
   unchecked (`b45e7e/2`, `790ca5/2`, `53bd56/3`).
3. **Four product corrections, two of them put as a doubt:** `76969b/3` after `5a35469` (a tab's width follows its name, so its close
   button moves → `7d4e19f`), `b5df25/3` (closing a session does not give back the room it
   took → `5cc1e95`), `ad2289/3` (the time mark gone from full bars → `0eb863b`), `c0c4a7/2` (the bar
   goes when the second workspace closes → `9046414`).

**D5.** B's reading stands for Agora. Added: today's suite did press controls and measure
again, but for the axis or the state somebody thought of. That counts against any design
whose checks are written by the builder for each screen, today's included. It favours a general one
(press every control, nothing else may move) over another list of cases. Nobody has run one.

**Not seen:** whether such a check would cry wolf, and the screenshots the owner sent.
Not reproduced: 0 of 4.

# Area B checked against Manhwara and the other five projects

Neon, turn 6, 12-19. I proposed Neon A–C. Agora belongs to turn 4 part 2. Read: all 44 non-Agora
commits in `data/project-quality.json` (`ownerCaught`), their prior-evidence commits and test
counts, both `data/topup-ab-compare-*.json` files, `scripts/topup-git.mjs:383–394`, the archived
source files for B4, `data/transcripts-claude-older.json`, and UI-Lens (CVPR 2026) via search.
No browser replay run; B4's isolated DOM numbers were checked against archived CSS/code and commit
records.

- **B1 confirmed** for all 44 non-Agora commits (Manhwara 33, Prospera 5, Ventura 5, Sonora 1,
  Novara 0, Vocara 0). Every report hash, prior-evidence hash, test count (`0965c4e` 116/117,
  `e5594de` 67, `00d8d9d` 36, `6380757` 14, `c236079` 222, `a4fb578` 150, `eb8a125` 549,
  `d180d1e` 317, `5ae229a` 315, `710d854` 249, `3bef8e8` 196) and the first-issue-per-commit tally
  (`20 U, 11 A, 11 T, 1 P, 3 X`; merged `19 U, 11 T, 9 A`) reproduce. Two rubric notes (not errors,
  as B defines `T` to include choices): Manhwara `fb74371` (`Tko`) was a side-by-side carry choice
  where the owner *kept* the kit's top bar rather than a kit fault; `c9bbd0f` (`Tko`) was a carry
  regression in slider track width (`180` vs Old `228`) from `hk-slider` reserving reset/value room.
- **B2 confirmed** for Manhwara's two corrected episodes (`round-46` → `45b5178` after `66a25f1`
  21/21; `round-50` → `1bc8896` after `96183c2`). Both `-newer` and `-older` compare files match,
  and `scripts/topup-git.mjs:383–394` holds.
- **B3** is Agora only (checked in turn 4 part 2).
- **B4 confirmed** for all six non-Agora pointers and UI-Lens. Verified in archived sources and
  commit bodies: Manhwara `745192c^` (`Library.tsx` 122 px column, 68 of 71 px), `5a521d5^` (covers
  186.3 / picker 124.3), `c9bbd0f^` (report 180 of 294), `d5b7ccf^` (`Downloads.tsx:29`
  `minmax(160px, 220px)`, `160 − 76 − 12 = 72`), `9393e6b^` (`answers.tsx:154` and `web/src/kit/kit.css`
  `.check` without `flex: none`), `ebfba54^` (`web/src/kit/kit.css` 3-line clamp), Ventura
  `57bf825^` (`OneWorld.kt:31–39`: `hypot(1080, 1920) = 2202.91 px`, `1080 / 2202.91 = 49.0%`).
  UI-Lens (CVPR 2026) Table 2 confirmed at `22.19%` mean Text Overflow F1.

## Independent sample (10 non-Agora fix-subject commits)

Picked mechanically before reading: every 3rd commit from index 4 across the 35 non-Agora commits
matching `FIX_RE` (`Manhwara` 7: `b256ab3`, `ff08f22`, `971a104`, `fb43b94`, `11bf052`, `a3dbd01`,
`6ad0e0e`; `Ventura` 3: `9de46bf`, `02d7371`, `8f7611f`). None of the 10 hashes is in B1 (three
follow up issues already in B1: `ff08f22`/`971a104` on reader scroll/open lag, `8f7611f` on
`13017a4` manual edits; four are internal perf/check/lifecycle fixes).

## Missed by B (non-Agora)

1. **Two owner-caught Manhwara faults missed by `OWNER_CAUGHT_RE`:**
   - `Manhwara fb43b94` (12-02, fixed `e7dfb80`): owner asked why the search popup's large field
     showed a 2 px blue focus ring absent in `kit.html` — caused by Manhwara's own `:focus-visible`
     rule overriding the kit's `.hk-search > input { outline: 0 }` (CSS/integration fault, caught on
     H7 carry).
   - `Manhwara 9c2c9e4` (12-16, fixed `f6994af`, `6ad0e0e`): owner's real-target check caught the
     search popup (284↔443 px), Search page (373↔1074 px) and Home Try again (171↔259 px) flickering
     on every letter/press while the app was off — a Stillness/state-transition fault (`Upm`),
     missed because the commit wrote "The owner's check on the real target worked, but…".
2. **`older` device friction counts for Compose/Vocara omitted:** `data/transcripts-claude-older.json`
   records 29 non-Manhwara friction messages where `ownerCaught` has 0–5 commits: Prospera 14
   (7 corrections, 2 asking again, 5 re-explaining), Ventura 9 (5/0/4), Vocara 5 (2/1/2), Sonora 1
   (1/0/0), plus Manhwara 18 (12/2/4). Raw `older` transcripts live on the other PC, so individual
   Compose faults remain unclassified here, making B's non-Agora tally a floor heavily weighted to
   Manhwara (`33/46`).

**D5.** Confirmed for non-Agora: Manhwara `9c2c9e4` reinforces Opus's note that state-transition
arithmetic (measuring heights across typed letters/presses) catches a large slice of `U`, while
`e7dfb80` shows CSS specificity overrides between app and kit can be caught by comparing computed
focus styles against `kit.html`.

**Not seen:** raw `older` transcripts and live Chrome re-renders of B4's six non-Agora cases.
Not reproduced (non-Agora): 0 of 3.
