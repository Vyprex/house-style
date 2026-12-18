# Area B — What reached the owner

Codex, turn 3, 12-19. I proposed Codex A–C and labelled the newer blind sample.
All findings serve S13/D5. *Read* = commits, test reports and messages. Classification,
cause and what might have caught it are *inferred*. No model comparison.

## B1. Use matters most in the 46, even before adding Agora's other reports

B3 here means 02-evidence § B3, data/project-quality.json ownerCaught.
One primary signal per commit, first failure described where mixed. **20 U, 11 A, 11 T, 1 P, 3 X**.
A repeated report counts again here only. This ranks ways to notice, not incidence.
A = arithmetic on one state, including bounds or data. P = a picture with its
intended meaning. U = use, including comparison across states or frames. T = taste
or a changed request. X = no demonstrated fault. Later letters add secondary issues.
Layer p project (including its own kit), k house part, i integration or override.
Likely cause m model implementation, t task or scope, e environment, o owner choice, ? unclear. A model error means a local implementation contradicts its
contract, without identifying a provider. Last hash = earlier check evidence, never
the fix's new test. A dash means no relevant pass located.

### Manhwara (33)

| Report | Sort | What got through and prior evidence |
|---|---|---|
|7bfe3e5|Ppt|Prototype's empty-cache assumption hidden. 0965c4e build, 116/117, timeout passed alone|
|dc4d707|Uim|Bell Back cancels opening, 95d10f1. e5594de 67 browser tests|
|513ff28 6b4e728|Ui?|Same R56 reload slowdown, 00d8d9d 36 web tests|
|c9bbd0f|Tko|Shorter slider. 411b1bb panel comparison|
|1e57f6e 745192c|Aim + Uim|Same status clipping and Enter without two letters. 6380757 14 tests|
|8e0ea73|Aim|Same words in covers. 745192c narrower windows|
|fb74371|Tko|Bar position choice, side-by-side only|
|d5b7ccf|Tio|Queue bar too short. 8a3a314 already measured 72 vs 132|
|1bc8896|Xpt|Imported titles, R50 below|
|16f6f67|Tpt|Real banner examples requested. b35aca5 blur checks|
|3463cdc|Up?|Pages grey after opening. bfb0a73 first draw only, extended watch did not reproduce|
|79b5994|Upm|Fast scroll gaps. e487365 already recorded long frames|
|553a8df|Xpm|Correction to claim about owner perception. 32ce67b measured frame only|
|1a07825|Up?|Late covers. Separate Chrome missed it, d0e970a had first-open delay|
|2491ac5 0bd2cf8|Up?|Reload and fast scroll. First – then 2491ac5 at 1500 px/s missed 4000 px/s stalls|
|8f76915 edecfa4|Apm|Same wrong API comparison in a check. c802bff ran on 369 series|
|779932b|Apm|Five source statuses reduced to two. b902aef core and desktop suites|
|d15e30b 54b205a|Upt|Invented login and catalogue in served UI. ebfba54 and 6327048 backend tests|
|ebfba54|Apm|Folding grows paragraph. 843dd2a passed 150 descriptions by overflow alone|
|6c27c34|Upe|Login succeeded with no visible return. b8c0d2b link dispatch|
|9393e6b|Apm + Ppt|Checkbox shrinks, Skip meant Next. c570ba9 alignment|
|18c2302 f63acda cb4f832|Tpo|Rail, reader heads, chip and filter choices. 02e93e9 486ec0a fb3f48b alignment|
|6ad872e 3b131ff|Upm|Paging lurch after glide, earlier handle jump and cursor loss. 3b131ff and db2833c press probes|
|f5435eb a9435a8|Tpo|Progress line and account note. d0fc7b2 and 4afab51 comment checks|

### Other projects (13)

| Report | Sort | What got through and prior evidence |
|---|---|---|
|Agora c374816 aebdb4b|Aim Apm|Start row and impossible pace. 8f608b5 and c3988ec, below|
|Prospera 7a56fc1|Upm|Lost editor drafts. c48dce9 lock tests, 374a0bc reproduced 6/6 before|
|e081673|Xp?|Backup signoff, restore trial uncertain. 0423a59 suite|
|42fa58c 25ee431|Tpo|Custom horizon and categories. – and 8580a72 default checks|
|f3f301f|Up?|Entry pause predates 3fa73a7's 222 unit and 78 device tests|
|Sonora 13c67d6|Up?|Learned audio delay explains only part. a873f55 reports 165 page checks|
|Ventura 13017a4|Upm|Ghost coverage, edits changing neighbours and undo. eb8a125 549 tests|
|917b028 d180d1e|Upm|Drag lag, zoom drift and tile swap. d180d1e 317 and 5ae229a 315 tests|
|57bf825|Apt + Upm|Diagonal zoom limit and compass stutter. 710d854 249 tests, device turn pending|
|b1fba26|Up?|Fast zoom before fog. 3bef8e8 196 tests and opening times|

Would change if repeated reports or unconfirmed complaints reverse the order.
Collapsing just the three explicit duplicate pairs removes one U and two A.

## B2. The eight corrected episodes mix review, design and defects

Read both data/topup-ab-compare files, a.episodes.list, once by hash. Each line
classifies the first correction marker. The episode algorithm stops at first
feedback for outcome but counts later corrections too (scripts/topup-git.mjs:383–394).
A marker is no proof of an escape. Would change with direct evidence of a fault
behind each request.

| Episode | First marker and signal | Earlier pass |
|---|---|---|
|Agora screen-1|023de89 Upm rename shifts, Tpo Inspector changes|c0e1cc8 33 probes|
|screen-2|c9549bd Uim dialog resizes, motion lost, folder picker absent|75a7841 44 tests|
|screen-3|7178b77 Xpt pre-review checklist, then 1afbc72 Tpo layout, aebdb4b Apm|b7eedfc 54, 89ee0a6 56, c3988ec 54|
|screen-5|f98a0de Tko preview before save and colour layout|cd6bff0 78|
|round-a|67753eb Aim repo vanishes, Upm setup moves, Tpo icons|da5a927 84|
|unit-3|7b197b8 Aim Projects icons, Tpo crowded Start|a9727da 94|
|Manhwara round-46|45b5178 Upm preload starts at top despite resume, finder uncertain|66a25f1 resume 21/21|
|round-50|1bc8896 Xpt all 26 within dates, older works recently added|96183c2 live Added checks|

## B3. Agora's corrections extend beyond both filters

Read newer Agora owner events via scripts/topup-agy.mjs and topup-claude.mjs.
Grouped product feedback by showing, including mixed decisions. Pointers are
session prefix / owner event ordinal from readAgy, then earlier passing commit
(browser assertions before ff3e8fd, Playwright thereafter) and response. These
overlap B1–2. A prior suite may never have reached that screen. Would weaken
if the owner saw a different build.

- Screen 1. f52143/1 and b80c6d/1 Tpo density, tiling and navigation after
  2090602 and 2e089ac. b80c6d/3 Uim moving bar, 3fe19dd → 2ef4c9b.
  632d0b/3 Upm Find changed spacing → e9d9aca. 194f6a/2 rename above.
  805dfc/2 and 4486ec/3 Upm drag, reset and hit point, 8dc2823 → a087bbe →
  5eccb61. 6faace/2 after be7f335, Apm stream axis and chip clip, Upm stuck
  reveal, rewind, keyboard, Wrap, Find and split consistency → c78f117.
  Older review via 917d1ab and 3b5b90d Tpt toolbar and hide behaviour after
  11 checks. c42e27/3–6 Upt Enter vs Tab, ea14534 → e4398fa.
- 48b7bb/2 after 2cb8e49 (19), Pi? badge and hover, Uim resizing, native
  scrollbar shift, restarted motion and focus flash (fb9a3c1, 85d2b54,
  f104e77). 33cc76/3–4 after 79fe753 (26) Uim snapping borders, startup bar,
  dots moving, Esc blur, Tpo Inspector and drag → 41b4080. 57c401/3 Tpo
  cards → c9f8e9f. 83b85e/3 Uim brief fold scrollbar → 34106ba. 7a2661/3
  Tio tooltips, wording and key toggle after 57e2baf → c2536b9.
- Screen 2. b45e7e/2, 2da800/2, 57f8b0/2 stopped three times after 41,
  42 and 44 passes. c374816 above, bbd9afb Pk? low text after 79f2bed,
  c9549bd above. 24b988/2 after 0ea12b1 Ppt duplicated defaults and
  inconsistent picker names, Uim hover and notice flash → b722d89.
  d11eac/2 Tpo initial focus → d50c848.
- Screen 3. 6b9483/2 and 16c083/1 Tpo hierarchy. efc323/3 Uim label hover
  after 589a76f → 05835d3. 99f026/3,5 Tpo redundant headings. 0e3bcc/2
  Uim stepped progress and Tpo duplicated actions after bdfb9b4 → c3988ec.
  c5bea1/2 pace above. 441950/3 Upm inherited scroll after 5f3f995 →
  61697d7. 790ca5/2 Aim giant bar after 6b68063 → 2969a8b. 07a859/2
  Upm switching two also took the exempt third → 9877e33, /3 Uim surviving
  notice flickers → b26a05f, /5 Tpo provider names.
- Screen 4 scored clean. 6ceb91/2 after 59c2916 (64) Uim filters shift,
  Upt bulk-only assignment → 2a47547. b52764/2 after 3e9ed90 Tpo unclear
  filter scope. 268726/2,4 after b9cfe10 (67) Tpo tab and icon, Upm return
  fails until reload → 3d6ba21. Screen 5 103f54/2–3 after b180331 (78)
  Ppm own theme controls (6d3a3b7), Tpo centring. 251463/3 above.
- 3ca6f2/3–4 round A above plus Uim hover, focus and collapse. 543837/2
  after d089b1c (85) Upm rename and fold → d974fcf. 2e9b57/2 Tpo cap.
  b1068c/2 after 6a6fd02 Tpo tabs. 3db6cb/4–5 after 2e4fa23 Ppt missing
  lone dot, 13972b/3 after f082d90 Tpo colours and popout parity.
- b09da4/2 unit-3 above. 53bd56/3 after 6cabdd8 Aim moving controls,
  clipped text, Uim label snap and Tpo pinned projects → 4605260. 0dad51/2
  after 4b659c5 Upm warning shifts layout, Pi? centring uncertain, Tpo split
  controls. 90c6dc/3 after 56871c0 Upm account width and split collisions
  → 9f02487. All three builds passed 94 tests.

## B4. The checks can pass the wrong property

Measured outside all repos, git archive of mend parents, Chrome 1400×900,
isolated markup with archived CSS, no app scripts. Synthetic inputs test the
mechanism only. A complete screen with different constraints could refute it.

- Agora 79f2bed^ dialogs.js:330–351 including generated error slot, 650 px grid.
  Input/Recent/CLI 40/32/40 high, label tops 23.39 apart, despite 366 alignment
  pairs on the suite route. fe4a03b^ Start dialog, 300/450 content gives 302/452.
  2969a8b^ overview.js:108–117 progress 160 high (kit.css:1156). 5f3f995^
  proto/data.js:164, 28% after 2/7 implies 2% unused at linear pace, printed 61%.
- 2a47547^ Account chip 76.8 → 130.8 with Personal account. Clear opacity
  alone moved nothing (agora.css:7579), qualifying the mend's explanation.
  d089b1c^ 635 container with 630 fixed siblings leaves repo 0 and slash 5.47.
  069dc81^ settings.js:922 three lines, pin centre 14.27 below row centre.
  59b4d99^ 740 strip adding Stopped badge moves CLI 61.23, gyp ink 9 in
  8.41 clipped box. 9f02487^ split header 53 vs neighbouring 44.
- Manhwara 745192c^ and 5a521d5^ status text needs 71, gets 68/70 at
  122/124.3. c9bbd0f^ slider 182 of 294 with 64 value and 32 reset (report
  180). d5b7ccf^ Downloads.tsx:29 floor 160 less 76 and 12 leaves 72.
  9393e6b^ answers.tsx:154 long title shrinks check 20 → 11.25. ebfba54^
  four lines with More 85.19 vs 81.19 open. Ventura 57bf825^ OneWorld.kt:31–39
  at 1080×1920, ratio 2, minimum world 2203 px, only 49% across in portrait.

[UI-Lens](https://openaccess.thecvf.com/content/CVPR2026/papers/Xiang_UI-Lens_Assessing_General_MLLMs_Potential_to_Automate_UI_Display_Quality_CVPR_2026_paper.pdf)
Table 2, opened directly after the HTML failed. Nine models, mean text overflow
F1 22.19%. No 2–4 px threshold or test of these apps, crops or reviewers.
