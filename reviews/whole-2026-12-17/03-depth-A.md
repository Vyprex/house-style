# Stage 3b — Area A: Carries and idle projects (`03-depth-A.md`)

**[DRAFT — 3b turn 1, part 1 of 2; Neon (`agy`), 2026-12-18.]** Part 2 finishes: (1) body/diff
sampling of the 86 `carryFixCommits`, (2) Agora H8 exact commit list + `older`/`newer` transcript
carry times (including H7's 12-04..12-09 `older` gap), (3) cross-repo wish→tag→carry lag and the
28 missing manifest paths + `README.md`/`SPEC.md` deliberate-vs-drift check, and (4) final D3 &
D11 verdicts, *What could not be seen*, and trimming to ≤ 12 KB.

**Disclosures:** I (Neon, `agy`) executed Agora's carry to H8 (`Agora@cd6bff0`) and nearly all of
Agora's code, and authored one of the open design sets (`03-design-neon.md`, Neon A–C). Every
figure below is *read* from repository files or git history unless marked *inferred*.

---

## Verified material from part 1 (ready for findings A1–A10)

### 1. The three carries read through (S2, D3; B5)

- **Manhwara H7 (first carry, H0 → H7, Round 53, 2026-12-02..12-10; *read* `reviews/carry-h7-retro-2026-12-12/README.md`):**
  - Scope: 169 commits (62 `STATUS.md`-only), 138 files, +18,510 / −3,319; 65 Claude sessions on
    `newer` (median ~10 min, 41 ended on context size), 3,801 model calls, ~17 h active on `newer`
    (model 6.3 h, owner 5.8 h, tools 4.8 h); 160 owner turns (75 bare "go"). Plus 26 commits
    (12-04..12-05) on `older` (part 2 reads `data/topup-ab-claude-older.json`).
  - Copying vs adapting vs recording vs mending: copying kit files word-for-word was **1 commit**
    (`Manhwara@4e847b3`). The rest went to screen-by-screen adapting, 38 `carry-*.mjs` checks,
    62 `STATUS.md`-only handovers, and post-carry mending (12-10..12-12: ~17 sessions / 25 commits
    in Rounds 63–66, 68 + 11 sessions / 45 commits in Round 56 for slower reloads, partly the
    carry's; ~25 kit requests fed into house-style H8, ~2/3 of H8's 66 kit commits).
  - Structural causes logged in retro: no first-carry procedure, likeness-only done criterion
    missed B1–B16 / R1–R5 / E1–E7, agreements dropped across 65 handovers (e.g. ignored `house-kit`
    branch), ~35 project checks left reading old selectors, owner attention spent on non-taste items.
- **Manhwara H8 (H7 → H8, Round 69, 2026-12-13..12-15; *read* `Manhwara/docs/carry-H8.md`, git log `923b7a3..dc7627b`):**
  - Copy alone (`Manhwara/docs/carry-H8.md:19-25`): 1 TS error (`Settings.tsx:146`, `<hk-themes>`
    API changed), 18/86 test failures (13 `layers.spec.mjs` history-entry removal, 5 theme tests);
    `closing-layout.mjs` 0 faults. Copy landed with Step 1 (`Manhwara@c84fd2a`, 25 files).
  - Scope: **83 commits** in 12-13..12-15 (`de5cf97..dc7627b`; plan estimated 7–8 sessions):
    recording/plan/STATUS-only commits (`de5cf97`, `a622c50`, `6e6ca03`, `79fd32c`, `066fe0f`,
    `f79cfb8`, `ef78d60`, `b6677f1`, `e5b1d32`, `5ed650e`, `07744ee`, `21f6683`, `64b16ce`,
    `4048c07`, `045a036`, `c785422`, `fb53c34`, `dd96ce0`, `dc7627b` — 19 commits), adapting
    screens & replacing B1–B16 left over from H7, updating 71 of 225 `tools/checks/` scripts + 3
    Playwright specs that still read old classes, and mending 17 rule-by-rule `INTERFACE.md`
    findings (mostly pre-existing or H7 omissions; `09d191c`) plus 2 post-close owner review fixes
    (`c570dad`, `de9bf4b`). Closing commit `a8147cb` (`docs/carry-H8.md` grew to 72.8 KB / 717 L).
    Bundle: `app.js` 891→907 KB, `app.css` 158→142 KB (+3.3 KB gz); reloads faster or equal after
    stopping Gradle daemon.
- **Agora H8 (H7 → H8, 2026-12-13; *read* `Agora/docs/carry-H8.md`, `Agora@cd6bff0`):**
  - Copy alone (`Agora/docs/carry-H8.md:77-92`): raw copy broke boot (`theme.js` removed
    `canRestore`/`restoreShipped`, moved `<hk-themes>` to `themes.js`). With a 4-line mechanical
    import fix: `closing-layout.mjs` 0 faults, `tokens.mjs` 60/0, `align.mjs` 4×1 px drift on
    Overview `.hk-see-all` (H8 `round(1.45em, 2px)`), Playwright 76/78 passed (Overview align +
    Settings `<hk-themes>` markup).
  - Scope: 5 planned sessions on 2026-12-13 (`docs/carry-H8.md:169-200`, 34.5 KB / 200 L). Copy
    itself landed in Session 1; bulk of work went to: dropping 9 H7 workaround guards/CSS rules now
    in H8, moving flyouts/Inspector onto `layers.js`, drawer/Inspector reorder onto `order.js`,
    Session Back onto `stepBack`, Screen 5 Settings refactor, writing `tests/kit-parts.mjs` (35
    rules, catches 107 faults on Old `ed76d4d`, 0 on New), and mending 16 `INTERFACE.md`
    rule-by-rule findings (`Agora@1c466e5` — pre-existing compliance gaps, not H8 regressions).
    Net assets: app shrank 56.4 KiB, kit grew 75.0 KiB, net +19.1 KiB (+0.9%); reload 379.6→376.1 ms.
    Note: `git archive H8 kit/web` was needed because `house-style` already held post-H8 H9 edits
    (`Agora/docs/carry-H8.md:79`).

### 2. Combined `older` + `newer` transcript carry share (S2, B5)

- Claude Code (`data/transcripts-claude-newer.json` + `data/transcripts-claude-older.json`):
  - `newer`: 168 carry sessions, 3,214.2 min (53.6 h) / 28,180.6 min (11.4%).
  - `older`: 26 carry sessions, 416.3 min (6.9 h) / 7,411.1 min (5.6%).
  - Combined Claude: **194 sessions, 3,630.5 min (60.5 h) / 35,591.7 min (10.2%)**.
- `agy` (`data/transcripts-agy-newer.json` + `data/transcripts-agy-older.json`):
  - `newer`: 18 carry sessions, 188.3 min (3.1 h) / 3,846.4 min (4.9%).
  - `older`: 0 carry sessions / 134.9 min.
  - Combined `agy`: **18 sessions, 188.3 min (3.1 h) / 3,981.3 min (4.7%)**.

### 3. Idle projects since 2026-12-01 (S2, D11; B5)

*Read* from git logs of all 5 H0 projects (`Novara`, `Prospera`, `Sonora`, `Ventura`, `Vocara`)
and the 3 excluded projects (`justmymodig`, `skyblocktorei`, `MacroManager`):
- **44 commits** across the 5 idle H0 projects since 2026-12-01: **Novara 10, Vocara 10, Prospera 8,
  Sonora 8, Ventura 8** (100% shared-sync, **0** app-code commits; last non-doc/hook commit was
  2026-11-06 in all 5).
- Identical batch cadence across all 5 (+ the 3 excluded repos, which received the same syncs
  through 2026-12-13):
  1. `12-01 17:38`: house collection hooks + `AGENTS.md` + `DEVELOPMENT.md` (Sonora also `STATUS.md`).
  2. `12-01 22:10`: `Own parts & reusable code` + Rule 14.
  3. `12-02 18:15`: `.claude/settings.json` attribution setting.
  4. `12-03 17:32`, `18:04`, `20:05`: **3 separate commits in 2.5 hours** rewriting one Windows
     tray-icon paragraph in `DEVELOPMENT.md` across all 5 idle projects (and 3 excluded).
  5. `12-05 14:17` & `14:40`: `.device-data` added and **deleted 23 minutes later** in Novara,
     Vocara, and all 3 excluded repos (pure churn).
  6. `12-05 15:00–15:01`: `session-start.sh` + `AGENTS.md` fast-forward check.
  7. `12-13 11:40–11:43`: `CARRY.md` rule 14 + `pre-commit` + `session-start.sh`.
- **What these 44 commits gave the 5 idle projects:** **0** sessions ran in any of the 5 after
  2026-12-01 (`data/transcripts-claude-older.json` / `-newer.json`, `data/transcripts-agy-*.json`;
  verify in part 2 whether any session opened in them in Dec). Every sync was superseded or
  never executed before the next sync arrived (and all 5 are already out of sync again on
  `session-start.sh` from 12-17's `DEVICES.md` edit!).
- **Excluded projects** (`justmymodig`, `skyblocktorei`, `MacroManager`): already on the 5-doc +
  `.githooks`/`.claude`/`.agents` layout through 2026-12-13 (`5345190`, `d271394`, `db83238`),
  differing only in non-UI stacks (Fabric/Gradle Java mods, Python/Tkinter) and no `House interface`
  line.

### 4. All 86 `carryFixCommits` enumerated (preliminary; part 2 verifies diffs/bodies)

Counts match `data/git-histories.json` exactly (`house-style` 26, `Manhwara` 34, `Agora` 6,
`Novara` 4, `Prospera` 4, `Sonora` 4, `Ventura` 4, `Vocara` 4 = **86**).
- Preliminary observation from subjects/file lists (to confirm by body/diff inspection in part 2):
  - All **20** in the 5 idle projects (4 each: 10-25 first collection, 10-29 rules 10–12, 12-01
    house collection, 12-03 `DEVELOPMENT keeps agy's trap`) are **shared-sync rollout commits**, NOT
    breakages in the apps (`git-histories.mjs` matched `FIX_MSG_RE` words inside their bodies).
  - Similarly in `Agora` (6), `0fdcfc9`, `a1ce3da`, `ed76d4d`, `f532c85`, `cd6bff0` are doc/plan/
    close commits, and `1c466e5` mends 16 pre-existing rule-audit findings.
  - Part 2 reads bodies/diffs across a stratified sample (and all Manhwara/Agora/house-style
    candidates) to separate: (a) true shared-change breakages, (b) pre-existing app drift/omissions
    uncovered during carry, (c) check-script selector updates, and (d) regex false positives.

### 5. Drift of all three kinds (`data/docs-and-drift.json`; part 2 verifies manifest paths)

- **(a) Shared files (`driftShared`):** 7/7 behind on `.claude/hooks/session-start.sh` (from 12-17
  `DEVICES.md`); Manhwara also behind on `.githooks/pre-commit` + 6 lines of `AGENTS.md` rule 14
  (deferred while its H8 carry ran). Kit tags: Agora & Manhwara at H8 of H9; 5 projects at H0 of H9.
- **(b) Template structure (`driftStructure`):** 0 missing headings in `AGENTS.md`, `STATUS.md`,
  `PROJECT_MANIFEST.md`, `DEVELOPMENT.md` across all 7. `AGENTS.md` has 0 extra headings in all 7.
  `SPEC.md` absent in 7/7 (specs live in sibling `Specs` repo — deliberate, not drift; confirm in
  part 2). `README.md` omits `Requirements` in 5/7 and `Installing` + `Network use` in 3/7.
- **(c) Manifest paths (`driftManifest`):** 28 missing of 641 named (4.4%); 0 missing npm scripts.
  Part 2 classifies all 28 (planned `prototype/house-kit/` placeholders vs runtime/build outputs vs
  genuinely stale paths).

### 6. Repo sizes & stacks (for D3 one-tree feasibility)

*Read* on `newer` (`.git` / source excluding `node_modules`,`target`,`.gradle`,`build`,`dist`,`.venv`,`__pycache__`,`local` / total on disk):
- `house-style`: `.git` 42.9 MB, src 14.6 MB, disk 61.0 MB
- `Agora`: `.git` 26.0 MB, src 3.4 MB, disk 48.5 MB
- `Manhwara`: `.git` 116.7 MB, src 1,435.2 MB *(check what is large outside excluded dirs in part 2 — e.g. Android/desktop build outputs or gradle cache)*, disk 27,405.0 MB (27.4 GB!)
- `Novara`: `.git` 0.5 MB, src 0.4 MB, disk 79.3 MB
- `Prospera`: `.git` 2.3 MB, src 2.6 MB, disk 4.9 MB
- `Sonora`: `.git` 4.1 MB, src 4.2 MB, disk 8.4 MB
- `Ventura`: `.git` 2.8 MB, src 2.6 MB, disk 5.4 MB
- `Vocara`: `.git` 44.5 MB, src 47.6 MB, disk 92.1 MB *(note: `STATUS.md:409` notes `target/` 9.6 GB when built)*
- Excluded: `justmymodig` (.git 0.8 MB), `skyblocktorei` (.git 12.9 MB), `MacroManager` (.git 0.6 MB).
- Combined `.git` across the 8 house repos: **239.8 MB** (plus 14.3 MB for the 3 excluded).
