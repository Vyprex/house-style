# Stage 3b — Area J: Shape of house-style and the lesson loop (`03-depth-J.md`)

Written 2026-12-19 by Neon (`agy`, turn 11 part 1) for **S1, S11** (B2, B9, B10; `03-design-differences.md` *What only today's system has*, D4, D8, D14). Counts *read* from `data/` or git at `2994d1d` unless marked *inferred*. Remedies are candidates only (Stage 4).

## Document inventory (*read*, 8 repos + `Specs`)

| File | Bytes / L | Edits | Observed use & recency |
|---|---:|---:|---|
| `AGENTS.md` | 4,295 / 57 | 7 | Auto-loaded every house-style session (11-30..HEAD) |
| `README.md` | 22,787 / 309 | 47 | `COLLECT.md` Step 1; L136–309 parsed by `check-device.mjs` |
| `STATUS.md` | 43,781 / 497 | 1,027 | `§ Now` 73 L/6.0 KB; `§ Next` 369 L/32.9 KB |
| `LESSONS.md` | 4,647 / 73 | 179 | `COLLECT` & *The check*; 5 open entries since 12-01 |
| `LESSONS_ARCHIVE.md` | 56,580 / 639 | 10 | Keyword-searched only (70 *Decided* moved 12-01) |
| `DEVICES.md` | 2,282 / 35 | 9 | Read only when `session-start.sh` flags device tasks |
| `WRITE_SPEC.md` | 5,476 / 84 | 5 | 10 `Specs` commits (11-14..12-02), 4 drafts + 4 built |
| `BOOTSTRAP.md` | 7,706 / 109 | 11 | Per new repo (4 since 10-16: Prospera..Agora 12-02) |
| `MIGRATE.md` | 7,667 / 108 | 8 | **0 uses since 10-16** (last 09-05: Novara `a720bba`, Sonora `0d63bce`) |
| `COLLECT.md` | 6,608 / 93 | 15 | 5 runs 10-25..11-05; 26 d stall; step 3 (12-01); held |
| `HEALTH.md` | 5,110 / 71 | 2 | Added 12-01; **1/7** repos ran it (Manhwara `2c24799`/`2d2f26c`) |
| `KIT.md` | 5,008 / 68 | 10 | H2–H9 tags (36 commits); H9 briefs (12-16) |
| `CARRY.md` | 7,540 / 115 | 1 | Added 12-13; Agora H8 carry & H9 briefs; H9 pending |
| `templates/AGENTS.md` | 19,539 / 267 | 6 | Copied to 7 repos (18.3–20.3 KB), auto-loaded |
| 7 other `templates/*.md` | 55,138 / 969 | 57 | Copied once (`DEVELOPMENT.android.md` 13.7 KB, `SPEC.md` 13.2 KB) |
| `interface/INTERFACE.md` | 127,418 / 1,453 | 215 | Kit/carry/UI work; 3.25× growth H2→HEAD |

*(7 prompts = 45,115 B/641 L; house docs = 424,949 B tree / 420,246 B git blobs.)*

## Findings

### J1. On-demand prompts cost <1.6% of first reads; context sits in `AGENTS.md`, `STATUS.md`, `PROJECT_MANIFEST.md`
- **Evidence (*read*):** `docs-and-drift.json` (`startReads`), `topup-ab-compare-newer.json` (`opening`, `firstReads.byClass`, window B: 420 Claude/267 `agy`): `prompt` read in **63/420** Claude (15.0%; 100 reads, 601,834 chars = **1.5%** of 39.1M) and **28/267** `agy` (10.5%; 60 reads, 594,971 chars = **0.9%** of 64.0M). Project `AGENTS.md` (18.3–20.3 KB) loads every session (~14.7% of Claude's 133.6k recorded opening chars; ~5k of 48.5k Claude/14.2k `agy` opening tokens). `status` (Claude 3.69M/347; `agy` 5.67M/264, **11.7 KB/read** vs ≤4.6 KB `§ Now`) and `manifest` (`agy` 4.62M/224) dominate doc reads (`older`: `status` 276k/`manifest` 65k vs `lessons` 3.5k).
- **Cause/serves:** Every session; `agy` reads past `§ Now` into uncapped `§ Next` (*inferred*). S1, D4, D8. **Refutation:** Transcripts showing prompts triggering 150k handovers on coding rounds.

### J2. Self-shrinking works only behind hard hooks; unguarded docs grew +56.7% and broke every 12-01 soft budget within 15 days
- **Evidence (*read*):** Hard hooks held: `templates/AGENTS.md` stayed under `pre-commit`'s 24,000 B `agy` cap (19,588 B H2 → 19,273 B HEAD; still 33% over Anthropic's 200-line guideline, B10), and `STATUS.md § Now` stayed ≤80 L across 8 repos (8–73 L) via **392** `statusBudget` refusals in window B (281 Claude + 69 `agy` `newer`; 41 + 1 `older`). Unguarded surfaces grew:
  - House docs (`git-histories.json` `houseStyleAtTags`): 268,257 B (H2, 11-12) → 344,847 B (H7, after `3e01ad9` purged 158 KB from `LESSONS.md`) → **420,246 B** (HEAD: **+56.7%** vs H2, **+21.9%** in 15 d since H7). `INTERFACE.md` grew **3.25×** (38.7→126.0 KB); `house-style/STATUS.md` **+68.4%** (25.8→43.4 KB).
  - Every soft budget in `reviews/whole-2026-11-28/step2.md` (`3e01ad9`, 12-01) broke by 12-16: `AGENTS.md` (<3,743 B; 3,546→**4,295 B**, +21.1%), `COLLECT.md` (<6,603 B; 6,355→**6,608 B**), `LESSONS.md` (1,939→**4,647 B**, +139.7%).
  - `STATUS.md § Next` is uncapped (`templates/STATUS.md:33`), holding **75–91%** of `STATUS.md`: Manhwara **98.8 KB/1,189 L** (of 131.5 KB), Agora **80.9 KB/1,130 L** (of 89.3 KB), Vocara **55.0 KB** (of 62.0 KB), house-style **32.9 KB/369 L** (of 43.8 KB, retaining shipped H3–H6 plans). `reviews/` grew 6.42→7.35 MB (18 prior folders; 6.41 MB in 3 Nov screenshot folders).
- **Cause/serves:** Every tag H2→H9; append pathways without caps/retirement (*inferred*). S1, S11, D8, D14. **Refutation:** Unguarded docs stabilizing without manual purges.

### J3. The lesson loop split in two: collections 1–5 yielded 82% lifts, while `LESSONS.md § Open` piled up 136 entries (20% lasting)
- **Evidence (*read*):** `reviews-and-lessons.json` (`openLessons`, `archive`, `prunings`), `LESSONS_ARCHIVE.md`:
  - **Archive (collections 1–5, 10-25..11-05, + 11-06..12-02):** **74** entries — **61 lifted (82.4%)**, 2 built, 1 kept, 4 rejected, 1 not built, 5 unmarked (10-25: 24, 10-28: 9, 10-29: 11, 11-05: 15).
  - **`§ Open` (11-05..12-15, 179 commits):** **147** entries; **5 (3.4%)** lifted individually (`b9484ec`, `54fcdb8`, `b38a5b3`, `ec8f6a0`, `6d322f3`; wait 0–1.9 d), **1** dropped (`04bbeac`), **136 (92.5%)** grew to **106.8 KB** (median 9.6 d, max 25.7 d) until `3e01ad9` pruned them: **13** hook/check, **11** rule/doc, **27** already held, **21** moot, **47** kit CSS/DOM/test notes, **17** covered/one-off (`step2.md:14–22`). Lasting share: **29/142 (20.4%)** (*inferred*).
  - Since 12-01, `§ Open` held 5 concise entries (4.6 KB, median 11.1 d), while **10 `**For the house rules:**`** wait in Manhwara (`STATUS.md:809–1194`, 9) and Agora (`STATUS.md:262`, 1).
- **Cause/serves:** 26 d backlog (11-05..12-01); logging kit notes in `§ Open` while `COLLECT.md` sat idle (*inferred*). S11, B9. **Refutation:** Dropped `§ Open` entries proving needed outside git.

### J4. Prose lessons recurred repeatedly; hook- and tool-enforced lessons held near 100%
- **Evidence (*read*):** `LESSONS_ARCHIVE.md` (`recurProxy: 7/74 = 9.5%`), `step2.md`, `step3.md`, `topup-ab-compare-*.json`, `topup-labels-newer.json`:
  - Of 7 `recurProxy` hits (`L74, L80, L212, L409, L464, L509, L518`), 2 are rejected (`L212, L409`), 1 kept (`L518`); **4** show prose slips (taste `L74`, unrecorded undo `L80`, handover `L464`, low-memory 1-at-a-time slipping `L509` until `b38a5b3`).
  - **Shell edits:** prose slipped **18× in 20 d** in house-style + 7× in 3 repos (`step2.md:56–62`). After `shell-guard.mjs` (`3e01ad9`), models attempted banned edits **485×** (431 Claude `newer`, 49 `older`, 5 `agy`), blocked every time (**0/27** false refusals sampled).
  - **Commit format:** prose *"No trailers. Ever."* allowed 5 trailers, 14 bodyless, 74 long subjects (`LESSONS_ARCHIVE.md:88`); `commit-msg` caught **111** violations in window B (`80` subjectLength, `17` trailers, `12` noBody, `2` secondLine; `newer`+`older`).
  - **Rule 11:** prose lift (`L464`) still saw 300 Claude turns and 5/14 `agy` sessions pass 150k mid-turn until hooks shipped 12-01 (`step3.md:160–163`). Prose rules 7 (0.4–2.5%), 9 (33–35%), 14 (51.5%) still lag hooks (Top-up B.3).
- **Cause/serves:** Every mechanical prose rule; model defaults override prose unless intercepted (*inferred*). S6, S11, B2, B9. **Refutation:** Prose-only 12-01 lifts achieving >90% adherence without tooling.

### J5. `COLLECT.md` built durable guards, but its trigger misses active work, Step 6 couples learning to 10-repo syncs, and it lacks retirement
- **Evidence (*read*):** `COLLECT.md`, `LESSONS.md:20–30`, `LESSONS_ARCHIVE.md`, `step3.md`:
  - **Without `COLLECT.md`:** Collections 1–5 + Step 3 built guards no single repo generalized: `commit-msg`, `pre-commit`, `DEVELOPMENT.windows.md` (4 repos re-learned BOM/CRLF/heredoc/path traps, `L95–99`), `DEVELOPMENT.android.md`, Playwright + temp-profile cleanup (Manhwara leaked 40.3 GiB, house-style 35.9 GiB, `step3.md` #10), `shell-guard.mjs`, `AGENTS.md` drift prevention (`L31–34`).
  - **Defects:** (1) *The check* (`LESSONS.md:20–30`) fires only in `WRITE_SPEC.md`/`BOOTSTRAP.md`, missing 26 d of active work (870 Manhwara commits, 136 `§ Open`); (2) Step 6 couples every lift to immediate commits across 9–10 repos (5 dormant), pushing 12-02..12-03 tray fixes outside `COLLECT.md` at **30** carry commits in 2 d (`LESSONS_ARCHIVE.md:613–638`); (3) no step retires stale rules.
- **Cause/serves:** Every cycle since 11-05; trigger/sync design. S1, S11, S2. **Refutation:** `COLLECT.md` running on cadence during active work without manual review.

### J6. Four-way overlap across prompts, templates and `README.md` multiplies sync edits and left a live contradiction
- **Evidence (*read*):** All 7 prompts, `README.md`, `templates/`:
  - **Hook/settings setup (4×):** `BOOTSTRAP.md` Step 9, `MIGRATE.md` Step 6, `COLLECT.md` Step 6, `README.md` *Shared and project-owned*.
  - **Git-hook rules (4×):** `templates/AGENTS.md:241–252`, `templates/DEVELOPMENT.md:123–137`, `README.md:24–27`, `templates/githooks/pre-commit:1–32`.
  - **Five-doc charter & `STATUS.md` (4×):** `README.md`, `MIGRATE.md`, `templates/AGENTS.md`, `templates/STATUS.md:3–35`.
  - **Kit carry (4×, contradictory):** `README.md:54–55` says `KIT.md` *"carries it into the project that asked"*, contradicting `KIT.md` Step 5, `CARRY.md`, and rule 14 (house-style writes only the brief).
  - **Spec/lesson checks (2×):** `WRITE_SPEC.md`/`BOOTSTRAP.md` Step 0; `BOOTSTRAP.md` Step 4 restates `templates/SPEC.md`'s table.
- **Cause/serves:** Every hook/workflow edit touches 3–5 docs (`MIGRATE.md` edited 8× with 0 uses since 10-16); prose duplication instead of one script. S1, S3. **Refutation:** Prompts delegating to one script with zero contradictions.

### J7. `MIGRATE.md` and `HEALTH.md` are near-dormant; `README.md` embeds a 174-line device manual; `DEVICES.md` is clean (*keep as is* candidate)
- **Evidence (*read*):** `MIGRATE.md` (7.7 KB, 0 uses since 10-16) overlaps `BOOTSTRAP.md` and S2's sync routine. `HEALTH.md` (5.1 KB) ran in **1/7** repos (Manhwara 12-02, B1). `README.md` (22.8 KB, 309 L) puts **174 lines (56%)** (L136–309) of device-setup JSON/TOML parsed by `check-device.mjs` into the overview read whole by `COLLECT.md` Step 1. `DEVICES.md` (2.3 KB, 35 L, 12-17) isolates per-device tasks and loads only when `session-start.sh` flags items (*keep as is* candidate).
- **Cause/serves:** Static shape; incremental additions never split/merged. S1, S2, S4, S8. **Refutation:** Frequent `MIGRATE.md` runs or `check-device.mjs` decoupled from `README.md`.

## Designs vs today's system (S1, S11; *What only today's system has*, D4, D8, D14)

- **Today:** 7 prompts, `LESSONS`/`COLLECT`/`ARCHIVE`, hooks on `AGENTS.md`/`§ Now`. *For:* `COLLECT` built proven guards; prompts cost <1.6% of first reads; `DEVICES.md` is clean. *Against:* +56.7% doc growth, soft budgets broke in 15 d, uncapped `§ Next` (33–99 KB), 4-way overlap/stale prose, 26 d stall, no retirement.
- **Smallest (Opus 1, Neon A, Codex A):** *For:* removes overlap, `MIGRATE.md`, 10-repo sync drag. *Against:* J4–J5 show traps recur across repos without cross-project extraction into hooks/tools.
- **Structured (Opus 2, Neon B/C, Codex B/C):** Codex's evidence-based retirement fills `COLLECT.md`'s missing half (J2, J5); scripted setup removes J6 duplication. Stage 4 candidates (with D3/D4/D8): cap/prune `§ Next` and `INTERFACE.md`, split `README.md`'s device spec, merge `MIGRATE`/`CARRY` into one scripted sync, add active-project triggers + retirement to a lighter lesson loop.

## What could not be seen

- **Per-filename prompt reads:** `topup-ab-compare-*.json` buckets reads into class `prompt`; per-prompt use rests on git (8 repos + `Specs`) and `LESSONS_ARCHIVE.md`.
- **12-01 prose-lift adherence (#6, #11, #131):** `topup-history.json` counts 186 later touching commits for #131 (Manhwara 173, Agora 13) as opportunities, not verified breaches.
- **Pre-10-16 `MIGRATE.md` and pre-11-06 sessions:** earlier drafts predate house-style's 10-16 git init.
