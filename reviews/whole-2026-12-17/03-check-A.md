# Area A checked against Manhwara and the five idle projects

Codex, turn 3, 12-19. I proposed Codex A–C. Agora belongs to turn 4.
Read the cited history, carry plan, retro, templates, manifests, sizes and both devices'
tables. Verdicts apply to this part only. Inferences are marked below.

- **A1 partly.** H7 retro figures hold (4caff41..da9f56d, 169 commits including 62
  STATUS alone, 138 files +18,510 −3,319, kit in 4e847b3). The 26 older commits
  are inside 169. H8 923b7a3..dc7627b gives 83, 54.1 h elapsed, 20.6 h by
  `scripts/git-histories.mjs` clustering. By paths, 26 touch web/src including
  c84fd2a (copy **and** adaptation) and 09d191c/c570dad/de9bf4b, 36 touch checks
  without src, 20 docs alone and one merge d29cd91. 55b7330 through 608e8f0
  includes afe6889's CSS comment. The 71/225 are selector hits (carry-H8:491–499).
  Net tools/checks diff gives 57 modified, 26 deleted, 30 added. The four transcript
  aggregates support the broad carry totals. Neither those nor commit counts time
  copying to <2% or assign >95% of hours.
- **A2 not reproduced.** The 20 idle hits are administrative, including Novara
  85fc31b. The named Manhwara examples support mixed causes (c7f6cce touched hook
  exceptions, 7961ad3/dcfc739/09d191c replaced local work, 55b7330/f167848/d01c2f6
  changed Back or its checks, 0b45748/36284c3 moved old selectors). But 6d88a12
  explicitly dates 19 scripts' lost classes to the **preceding H8 commit**. And
  dc32b9a below is inside the 86 (`docs/carry-H8.md` and “fixed” in the body).
  Zero unexpected regressions fails for integration, even if the raw copy's
  one type error and 18 failing tests were expected (carry-H8:19–25).
  The 62/86 split lacks a per-hash key. No frequency of supplier breakage follows.
- **A3 confirmed** for the five. Calendar dates Dec 1 onward give 10/8/8/8/10
  in alphabetical order, including 15 tray edits and two .device-data reversals.
  No app edits or sessions in either CLI's top-up b.byProject on either device.
  Novara's Nov 6 hit 0e07d02 is itself administration. See sample for value.
- **A4 partly.** H7/H8/H9 dates and 57/24 kit/web commits hold. 8540e44 asks,
  3f2ea71 works around a 39 px gap on Dec 6, 7259dd8 answers before H8.
  The retro estimates two thirds of **66**. I count 69 STATUS commits by
  `git log -G '\*\*For the house interface:\*\*'` through 8d2ab7e, including
  removals. Neither that nor 64 measures wishes. Batching can persist in one tree.
- **A5 partly.** Inventory gaps are real. Within Manhwara the ratio is 169/83
  (2.0), or ~239/83 (2.9) charging all the follow-up to H7. A first carry in
  another app and a deferred catch-up still have no measured cost.
- **A6 partly.** Drift counts and SPEC deletion hold. README:15–16 allows the
  APK omission. Manhwara README:15–24 says nothing built beside instructions
  for its working desktop app (dc7627b). Deliberate omission is uncertain.
- **A7 confirmed** for 24 paths in six manifests, 11 prototype plans and 13
  generated, runtime or example names. No missing npm script. This says nothing
  about completeness in reverse.
- **A8 partly.** Manhwara HEAD has 641 files, 46.64 MiB including the 33.5 MiB
  recording. app/data alone takes 1,298 MiB. The six .git sizes fit decimal MB.
  My whole Manhwara folder measures 26.9 GB, including data. STATUS:409 names
  Vocara's target size. Cache cost attributable to combining repos is unknown.

## Independent ten, selected before reading A

First December commit per idle project (8a3efd8, 5e7d648, 5b6155a, 083a9ba,
94dfc23) records use of the changed commit hook during sync itself. Inferred
for D11, deferral needs a way to update before the first write. Zero project
sessions cannot show zero hook use.

Every ninth H8 plan commit through 45. 6c86918 measures scrollbar cost, b6677f1
questions moving placeholders, 0df8bc3 retains a deliberate ink difference,
86b10b6 fixes a runner. **dc32b9a** passed 94 specs but hit six clipping readings.
508039c traces them to rows revealed without a rewrite, leaving buttons 118 px
wide. The kit measured written rows only. A screen-specific check caught this
before close. Inferred for D3, distributing the same kit sooner still needs that check.

# Area A checked against Agora's H8 carry

Opus 5.5, turn 4 part 1, 12-19. I wrote one of the designs (Opus 1–3).
Read: the 13 commits `38d9b3d..cd6bff0`, the next twelve to `25798ad`, `docs/carry-H8.md`, and the
code before and after. No build or test run. A3 and A6 to A8 were not reopened for Agora.

- **A1 confirmed.** 13 commits, 7 of them documents alone, 5.3 h from first to last. The 18 `agy`
  sessions (3.1 h) are every `agy` carry session, not this carry's. The equal figure is chance.
- **A2 not reproduced here either.** Two breaks nobody had planned, both outside the 86. (1) H8's
  `themes.js:345` threw when its button was read before its picker. Agora worked around it in
  `7fe2bf4`, house-style mended it in `5df975c`. (2) The fold, under A5.
- **A4 partly.** Nine answered wishes, filed 12-06 to 12-10 and carried 12-13: 3–7 days holds. Two
  pointers do not: `eda0c8b` is house-style's request to Agora, `81b17bf` a wish H8 did not answer.
- **A5 partly.** "0 post-close fixes" fails. `f434bff` put the drawer's groups into
  `.ag-drawer-group-cluster` wrappers for `order.js`. The kit's `folding.js` moves only a group's
  next siblings, so groups in the next wrapper jumped. `d974fcf` mended it five hours after the
  close, on the owner's report (by B3, `543837/2`). 78 tests and the compare had passed.

**Sample: the closing audit's 16 faults, looked up in the code before the carry (`ed76d4d`).** 14 were
there, so "pre-existing" mostly holds. No. 2, the double gap in First-run, came with the carry itself
(`7fe2bf4`). No. 10, lost focus, was not looked up. No. 1, missing account states, came with the
Settings screen (`b180331`) half an hour before the carry's first commit, past 78 tests. Reading rule
by rule found what the suite had not.

**Missed by A:** the kept part check (`tests/kit-parts.mjs`) looks for 25 old names and 10 new ones,
so its "107 faults on Old" are mostly what this carry took out (*inferred*). It guards against
going back and could not see the fold.
