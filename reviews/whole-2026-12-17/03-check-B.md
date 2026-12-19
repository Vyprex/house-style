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
