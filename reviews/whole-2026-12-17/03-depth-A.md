# Stage 3b — Area A: Carries and idle projects (`03-depth-A.md`)

**Author:** Neon (`agy`, High), 2026-12-18. **Scope:** S2, S3, D3, D11 (B4, B5).
**Disclosures:** I executed Agora's H8 carry (`Agora@cd6bff0`) and most Agora code, and authored `03-design-neon.md` (Neon A–C). Checkers: Codex (Manhwara + idle, turn 3); Opus 5.5 (Agora, turn 4). Figures are *read* unless marked *inferred*.

## Findings

### A1. Copying kit files is <2% of carry work; adapting screens, omissions, check selectors, and handovers are >95%
- **Evidence (*read*):** Three carries:
  - **Manhwara H7** (H0→H7, R53, 12-02..10; `reviews/carry-h7-retro-2026-12-12/README.md`): 169 commits (62 `STATUS.md`-only, 36.7%), +18,510/−3,319, 65 Claude sessions on `newer` (~17 h: 6.3 model, 5.8 owner, 4.8 tools) + 26 commits (12-04..05) on `older`, plus post-carry mends (~17 sessions/25 commits R63–66, R68; 11 sessions/45 commits R56). Kit copy: **1 commit** (`Manhwara@4e847b3`).
  - **Manhwara H8** (H7→H8, R69, 12-13..15; `Manhwara@923b7a3..dc7627b`, `docs/carry-H8.md`): **83 commits** (20.6 h clustered, 54.1 h span): **1** copy (`c84fd2a`, 1.2%), **22** screen/part (`55b7330`..`608e8f0`, 26.5%), **36** check/test-only (43.4%; 71/225 scripts updated), **21** doc/`STATUS.md`-only (25.3%), **3** audit/post-close mends (`09d191c`, `c570dad`, `de9bf4b`, 3.6%).
  - **Agora H8** (H7→H8, 12-13; `Agora@38d9b3d..cd6bff0`, `docs/carry-H8.md`): **13 commits** (3.1 h clustered, 5.3 h span): **1** copy+Settings (`7fe2bf4`), **3** screen/workaround removals (`f434bff`, `e05fe79`, `70b69a1`), **1** part-check (`8efce09`), **1** 16-rule audit (`1c466e5`), **7** doc/`STATUS.md`/compare/close (53.8%).
  - Transcripts (`data/transcripts-{claude,agy}-{older,newer}.json`): carry took **60.5 h** / 194 Claude sessions (10.2% of 593.2 h: 53.6 `newer` + 6.9 `older`) and **3.1 h** / 18 `agy` sessions (4.7% of 66.4 h).
- **Frequency / Cause:** 3/3 carries. File copy takes minutes; work goes to replacing local UI/workarounds, brittle DOM-selector checks, and context handovers.
- **Serves:** S2, D3. **Wrong if:** a compliant app spends most of an incremental carry on copying/bundling.

### A2. Shared changes rarely break apps unexpectedly; 72% of `carryFixCommits` are regex false positives
- **Evidence (*read*):** All **86** `carryFixCommits` (`data/git-histories.json`) classified by body/diffstat:
  - **62 (72.1%) regex false positives** (`FIX_MSG_RE` matched prose `fixed`/`undo`/`revert`/`mended`): **20/20** in 5 idle repos (doc/hook syncs, e.g. `Novara@85fc31b` "fixed port"), **21/26** in `house-style` (collections, features, `STATUS.md`), **16/34** in `Manhwara` (syncs, `STATUS.md`, manifest bumps, check additions, non-carry `c7f6cce`), **5/6** in `Agora` (`0fdcfc9`, `a1ce3da`, `ed76d4d`, `f532c85`, `cd6bff0`).
  - **10 (11.6%) pre-existing drift, H7 omissions, or intentional API adaptations:** `Agora@1c466e5` (16 pre-existing rule gaps) + 9 `Manhwara` (8 H7 omissions/drift e.g. `7961ad3`, `dcfc739`, `09d191c`; only `55b7330` adapted to H8 dropping `history.state.hkLayer`).
  - **9 (10.5%) check/test selector updates** in `Manhwara` (7 stale pre-kit selectors e.g. `0b45748`, `36284c3`, `6d88a12`; 2 H8 Back/layer spec updates `f167848`, `d01c2f6`).
  - **5 (5.8%) real `house-style` fixes:** 3 hook/tool bugs (`05f7e36`, `ed5a12c`, `2ea15cf`) + 2 Agora-reported kit bugs (`c6adc63`, `5626a55`).
  - **0 unplanned shared-change regressions** in the 86. On raw H8 copy, only **2 planned API breaks** hit apps (`theme.js`→`themes.js` + `canRestore`/`restoreShipped` rename; `layers.js` dropping `history.state.hkLayer`) plus H8 `round(1.45em, 2px)` (4×1 px align drift in Agora; `Agora/docs/carry-H8.md:71-92`, `Manhwara/docs/carry-H8.md:19-25`).
- **Frequency / Cause:** 86/86 read. B5's 25% proxy conflated body prose with breakages.
- **Serves:** S2, D3. **Wrong if:** non-`carryFixCommits` commits show frequent silent visual regressions from kit bumps.

### A3. The 5 idle H0 projects took 44 shared-sync commits since 2026-12-01 with 0 sessions on either PC or CLI
- **Evidence (*read*):** Git logs since `2026-12-01`: `Novara` 10, `Vocara` 10, `Prospera` 8, `Sonora` 8, `Ventura` 8 = **44 commits** (100% shared-doc/hook syncs, **0** app commits; last code commit `2026-11-06` in all 5). Included 3 commits in 2.5 h on 12-03 editing one tray-icon paragraph across all 5 (+3 excluded repos), and `.device-data` added then deleted 23 min later on 12-05 (`Novara`, `Vocara`, 3 excluded).
  - Across **both devices and CLIs** (`data/topup-ab-{claude,agy}-{older,newer}.json` `b.byProject`, ≥ `2026-11-28`), **0 sessions** opened in any of the 5. All 5 drifted again on 12-17's `session-start.sh` edit (`data/docs-and-drift.json`).
- **Frequency / Cause:** Same-go rollout (`README.md`) multiplies 1 edit into 7–10 repo commits (incl. `justmymodig@5345190`, `skyblocktorei@d271394`, `MacroManager@db83238`).
- **Serves:** S2, D11. **Wrong if:** any dormant project broke while untouched because a shared file lagged.

### A4. Cross-repo wish → tag → carry lag (3–13 days) breeds throwaway local workarounds
- **Evidence (*read*):** Tags (`H7` 12-02, `H8` 12-13, `H9` 12-16) vs `**For the house interface:**` touches (`Manhwara` 64, `Agora` 36):
  - Manhwara filed ~25 H7 wishes (12-02..10, e.g. `8540e44`, `3f2ea71`) → ~2/3 of H8's 57 `kit/web` commits → tagged 12-13 (**3–11 d**) → carried 12-15 (**5–13 d**).
  - Agora filed H8 wishes 12-06..10 (`eda0c8b`, `929a1cb`, `81b17bf`), wrote 9 local workarounds, waited **3–7 d** for H8 (12-13), then deleted them in H8 Sessions 2–3 (`Agora/docs/carry-H8.md:36-46`, `Agora@e05fe79`).
  - H9 wishes (12-10..13) tagged 12-16 (24 `kit/web` commits) remain uncarried on 12-18 (**5–8+ d**).
  - Post-tag `house-style` edits broke `copy-kit.sh`: Agora H8 needed `git archive H8 kit/web` (`Agora/docs/carry-H8.md:69`).
- **Frequency / Cause:** Every active kit cycle; separate repos + tag batching prevent fixing kit and caller together.
- **Serves:** S2, D3. **Wrong if:** same-day kit changes still yield local app workarounds.

### A5. First carry from H0 costs ~10× an incremental carry; skipped inventories push debt into the next carry
- **Evidence (*read*):** Manhwara H0→H7 (169 commits + ~70 post-carry mend commits) vs Agora H7→H8 (13 commits, 3.1 h, 0 post-close fixes) vs Manhwara H7→H8 (83 commits, 20.6 h). Manhwara H8 was **6.4×** Agora H8 on the same jump because H7 lacked `CARRY.md`'s part inventory and left B1–B16 + ~71 stale check scripts (`Manhwara/docs/carry-H8.md:10-40`).
- **Frequency / Cause:** 3/3 carries (*inferred* for H0 repos: skipping shared-doc syncs costs ~1 commit on return; first-carry cost scales with pre-kit UI, not skipped doc syncs).
- **Serves:** S2, D3, D11. **Wrong if:** a compliant app's incremental carry takes >20 commits / >10 h.

### A6. Shared-file drift is immediate under copying; template structural "drift" (`SPEC.md`, `README.md`) is mostly deliberate
- **Evidence (*read*):** `data/docs-and-drift.json`: (a) **7/7** repos differ on `.claude/hooks/session-start.sh` 1 d after 12-17's `DEVICES.md` edit; Manhwara also lags `.githooks/pre-commit` + 6 `AGENTS.md` lines; 5/7 sit at H0 of H9. (b) **0** missing headings across 7/7 in `AGENTS.md`, `STATUS.md`, `PROJECT_MANIFEST.md`, `DEVELOPMENT.md`. `SPEC.md` is absent in 7/7 **by rule** (`templates/SPEC.md:4-6`: `BOOTSTRAP.md` deletes it). `README.md` omits `Requirements` in Android APKs Prospera/Ventura (`templates/README.md:15-16`) and `Requirements`/`Installing`/`Network use` in unshipped prototypes Agora/Manhwara/Vocara.
- **Serves:** S3, D3, D11. **Wrong if:** a repo silently dropped a required heading/rule without reason.

### A7. All 28 missing manifest paths (`driftManifest`) are script false positives — 0 stale code pointers
- **Evidence (*read*):** All **28/641** missing paths checked in `PROJECT_MANIFEST.md`: **11** planned prototype placeholders from 11-13 (`prototype/`, `prototype/house-kit/`, `novara/web/house-kit/`, `proto/`); **13** runtime/generated/example paths (`ComicInfo.xml`, `dist/app.js`, `robots.txt`, `web/dist/index.html`, `site.toml`, `filesDir/{books,covers}/`, `Android/data/.../trips.json`, `backup.json`, `files/styles/`, `street-names/`, `settings.unreadable-N.json`, `state.json`); **4** historical/rejected refs in Agora (`cli-surface.md`, `review-v0.4.md`, `research/agent-manager/` `:912-913`; `t3.json` `:1020`, correcting `02-evidence.md:187`). `npmScriptsMissing: 0`.
- **Serves:** S3. **Wrong if:** a reverse disk→manifest scan finds real source files omitted from manifests.

### A8. One-tree `.git` is modest, but multi-stack caches and migration are real costs
- **Evidence (*read*):** Combined `.git` across 8 house repos on `newer`: **239.8 MB** (`Manhwara` 116.7, `Vocara` 44.5, `house-style` 42.9, `Agora` 26.0, `Sonora` 4.1, `Ventura` 2.8, `Prospera` 2.3, `Novara` 0.5; +14.3 MB 3 excluded). Manhwara's 1,435 MB `src` is **1,298.3 MB untracked `app/data`**; tracked tree is **46.7 MB** (641 files; 33.5 MB is `tools/checks/recordings/home-return-2026-11-21.mp4`, 13.2 MB code). Built caches are heavy (**Manhwara 27.4 GB**, **Vocara `target/` 9.6 GB**, `STATUS.md:411`) across 4 stacks (Gradle/Kotlin, Node/Vite, Rust/Tauri, Python); history/hook merge and `older` PC build isolation are non-trivial (*inferred*).
- **Serves:** S2, D3. **Wrong if:** sparse/scoped workspaces keep `older` PC RAM/disk cost negligible.

## Verdicts on D3 and D11

- **D3 (Shared distribution):**
  - *Today (separate repos, tagged copy, `CARRY.md`):* **For:** isolates heavy stacks (A8), pins API breaks (A2), `CARRY.md` held Agora H8 to 3.1 h / 0 post-close fixes (A5). **Against:** 3–13 d lag + throwaway workarounds (A4), immediate 7/7 hook/doc drift (A6), 44 wasted idle syncs (A3); copying is <2% of carry work (A1).
  - *One tree (Opus 2, Neon B, Codex C):* **For:** removes lag (A4) and all 184 shared-sync commits (A3, A6); small `.git` (A8), ~0 unplanned regressions (A2). **Against:** leaves ~95% of carry effort (adaptation/checks, A1), forces atomic API breaks (A2), adds multi-stack migration/isolation cost on `older` (A8).
  - *Versioned local packages (Codex B):* **For:** drops `copy-kit.sh`/`git archive` friction while keeping pinning and stack isolation. **Against:** adds multi-stack packaging, keeps lag (A4), leaves hooks/docs unsynced.
  - *No own kit (Opus 1, Codex A) / per-app patches (Neon C):* Area A cannot decide kit existence (Area D / D2). Shrinking shared prose (D4) cuts sync churn without a monorepo.
- **D11 (Idle projects):**
  - *Today (same-go sync to 7+3):* **Refuted.** 44 commits in 5 idle repos since 12-01 served 0 sessions and drifted in 24 h (A3, A6).
  - *Defer until next use (Opus 1, Codex A–C; 12-18 Decision 1):* **Supported.** Zero dormant harm; catch-up sync is 1 step and does not inflate first-carry UI cost (A5).

## What one up-to-date routine must handle (S2)
One idempotent routine unifying `MIGRATE.md`, `CARRY.md`, and shared sync (onboarding the 3 excluded repos too, already on 5-doc + hook layout) needs 4 paths: (1) **Lazy shared sync** on session open only (updating `.githooks/`, `.claude/`, `.agents/`, shared `AGENTS.md` blocks; keeping project blocks + `.githooks/accepted`; skipping dormant repos); (2) **Doc onboarding** (`MIGRATE.md`); (3) **Mechanical kit bump** (`git archive <tag> kit/web` — never dirty/post-tag `house-style` — + build/tests/`closing-layout.mjs`, auto-committed if green); (4) **Breaking/first carry** (part inventory first, kept part-check + stale selector updates, Old-vs-New compare, batched wishes).

## What could not be seen
- Exact per-session active minutes for Manhwara H8 and Agora H8 (transcript JSONs aggregate by project/`workKind`, not date range; H8 uses git clusters/span, H7 uses retro + `older` 6.9 h carry).
- Reverse manifest drift (disk source files absent from `PROJECT_MANIFEST.md`).
- Live `older` PC RAM/build cost of a monorepo (no builds in 3b); visual parity of non-web concepts (Prospera, Vocara).
