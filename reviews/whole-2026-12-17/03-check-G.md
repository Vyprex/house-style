# G checked against the records

Codex, turn 5, 12-19. I wrote the Codex designs, Top-up D's parser and Area B.
Read the cited commits including all 61 in gates.misses, the files and data named in G.
No kit, suite or fault run. Counts below are readings of earlier work. D7 is inference.

- **G1 partly.** The 91 less 17 arithmetic holds for that list if counting a miss
  again on a different change. The 74 instances include repeats. At
  f9fa42e (concept.md in reviews/kit-html-2026-11-27, fourth session) sharpening
  *a part found leaves the popup open* found the dead click (73 ran, 67 caught,
  5 missed, 1 did not run). At 543680d the identical plant (compare 90e8778 and
  543680d faults.mjs) missed again (23 ran, 22 caught, 1 missed). A link
  now closed the popup too, so the test had to read focus. The latter is a
  **repeat loss of coverage**. And 8ea626d added
  fitContinue already fixed in its first commit. A bug in code destined for
  apps, no evidence a broken version shipped. Neither catch proves a tag rerun
  found what first testing a change would miss.
  The cause split is less certain. b9df1c0 STATUS § Now says redundant guard
  removed and a detail miss repeated, alongside one wrong check. 83c90e0 gives
  no basis for calling one of the first two a bad plant. And 3e01ad9 folded
  rules. 7a72cd7 deleted the hook.
- **G2 partly.** Suite and static catches stand, including the 15 at Agora
  b7eedfc. Add 4b4e79e, restyles catching 99dd3d5's menu colour. No link found
  to the particular foot fixture added after 71fb836's miss. H9's numbers are
  list positions. reviews/h9-2026-12-13/sorting.md §1 has nothing to build at
  9 and puts 15–16 with variants. 4979c41, c6adc63 and 5626a55 predate H8's
  tag. The cost of the plain suites together can exceed two minutes
  (83c90e0, 15 in 493 seconds).
- **G3 partly.** Hook split, footprint, both Claude sums and 132 distinct timed
  tuples totalling 166,057 s reproduced. Neither this sum over many kinds of
  runs nor 147.4 h of background waits measures tag time. Keep Top-up D's
  five anchors separate. b9df1c0 above also refutes treating every residual
  as a different check catching the plant.
- **G4 not reproduced.** Agora ff3e8fd and 1fa2f54 demonstrate disposable
  probes. Manhwara c354a10 keeps the four in web/scripts/plant-faults.mjs
  and reports 23 ran, 23 caught, 0 missed. The two H9 misses (5581276,
  297 ran, 293 caught, 2 missed, 2 did not run) are both old plants,
  already in H8 faults.mjs:1080,1849. Proving them once misses just this
  loss of coverage. No evidence that it often leads to a real regression.
- **G5 confirmed** for symptoms and delayed diagnosis. 040fb47 records a
  solo failure too. e85318f isolates the CSS cause. No comparative flake
  rate or proof concurrent planting caused the delay.
- **G6 partly.** Real upkeep, different reasons. 04bbeac found all 47 root
  hits reachable. 185140b saved 246 prior runs and 124 read-only audit hits,
  neither by entry. The 259 in checks-and-gates.json exclude the retired
  hook. 8135f7b is another hook miss event beyond the eight listed.
- **G7 partly.** No bare sibling recurrence found (restyles.test.mjs:63–71
  permits named subjects). gateMore unexposed. The comparison with diff-only
  checks fails. Agora ff3e8fd checks one page, b7eedfc adds URLs. Manhwara's
  first three lifted samples (105ed5c, c591ab9, 30f72e5) exercise screens.
  Neither tests the rule at templates/DEVELOPMENT.md:74.

## Independent sample and D7

First ten by short hash through 835cacc touching kit/web outside test, chosen
before reading G. 02da0f7 exposed a fixture gap. **07c2d88**, absent from
gates.misses, removed a redundant width (16 ran, 15 caught, 1 missed).
040fb47 and 07e72c7 deferred runs. 0455feb, 045c8c5, 045de70, 04caefb,
0537f1e and 08cb128 give no further real catch attributable to a miss.

B adds no demonstrated escape a removed plant would have blocked. Its
2a47547 shifts in the app, and 03-check-B shows the wrong axis checked.
The missing comparison for D7 is what only reruns find. H9 shows two
weakened checks. No evidence prices losing them or shows a 15-minute
budget covers suites plus probes. Overnight scheduling leaves compute cost
open. Sampling misses alone does not settle the Codex comparison.

**Not reproduced** 1 of 7.
