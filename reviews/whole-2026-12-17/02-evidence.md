# Stage 2d — Baselines and evidence summary (`02-evidence.md`)

Written 2026-12-18 by Neon (`agy`) from the seven committed `data/` files (`02-inventory.md` § 6) and
`02-codex-setup.md`; mended 2026-12-18 for both blocking points and all five notes in
`02-evidence-review-opus.md`. Covers every baseline in `01-scope.md` (§ Baselines) plus supplementary facts for
S5, S8, S10, S12 and the two outside-view doc-limit verifications (`02-inventory.md` § 7). Every figure
is *read* from a named `data/` key unless marked *inferred* or *adjusted*; causes stay *unclear* until
Stage 3 reads the underlying diffs and transcripts. Rule 4 clean: aggregates and repo-relative pointers
only.

## Data files and cross-cutting gaps

| # | File (`reviews/whole-2026-12-17/data/`) | Scope / coverage | Date run |
|---|---|---|---|
| 1 | `docs-and-drift.json` | house-style + 7 house projects (working tree) | 2026-12-17 |
| 2 | `git-histories.json` | 8 git histories (3,638 commits) | 2026-12-17 |
| 3 | `transcripts-claude-newer.json` | Claude Code on `newer` (1,148 sessions; 1,098 house) | 2026-12-17 |
| 4 | `transcripts-agy-newer.json` | `agy` on `newer` (331 conversations; 260 house top-level + 48 subagents) | 2026-12-17 |
| 5 | `reviews-and-lessons.json` | `LESSONS*.md` git history, `reviews/`, dated owner words, `§ Next` pending entries | 2026-12-18 |
| 6 | `checks-and-gates.json` | `kit/web/test/`, `kit/measure/`, `tests/*-faults.sh`, `house-style` fault-run commits | 2026-12-17 |
| 7 | `project-quality.json` | 7 house projects: health passes, owner-caught commits, kit use, checks, prototypes | 2026-12-18 |

**Cross-cutting gaps (hold across multiple baselines):**
1. **`older` device transcripts absent (`DEVICES.md` § `older`):** `data/transcripts-claude-older.json`
   and `data/transcripts-agy-older.json` are not yet collected. Missing: house-style Claude sessions
   before 2026-11-06, Manhwara 2026-11-02..11-12 and its 12-04..12-09 H7 carry sessions, all Claude
   sessions for Novara, Prospera, Sonora, Ventura and Vocara, and any `older` `agy` logs.
2. **No Codex production history:** Codex CLI 0.178.0 was installed 2026-12-17 (`02-codex-setup.md`);
   0 historical house sessions exist before 12-17 (1 read-only probe only).
3. **No per-session Pro-plan quota %:** Claude Code and `agy` transcripts log tokens, not plan quota
   percentages (only `/usage`, `/logout`, `cli.log` quota lines, and account-wide `stats-cache.json`).
   Codex transcripts record 5-hour and weekly `used_percent`, with no history yet.
4. **Proxies and classifiers needing Stage 3 reading/sampling:** `owner-kinds.mjs` rubric accuracy
   (~40% `other`, short `go` approvals), `shell-guard` false-positive share, unblocked rule-breach
   rates, real defect catches vs fault-machinery misses, and root-cause attribution (`model`,
   `environment`, `rules`, `task`, `owner`, *unclear*).
5. **Cross-project git-history figures compare different eras (`git-histories.json` `byRepo.<repo>.firstDate`):**
   repo histories start across four months — Sonora (2026-08-21), Novara (2026-08-25), Ventura
   (2026-09-25), house-style and Prospera (2026-10-16), Vocara (2026-10-26), Manhwara (2026-11-02),
   and Agora (2026-12-02) — while house rules and commit conventions evolved throughout. Novara and
   Sonora did most of their work before current rules existed; Agora ran only under today's. Whole-history
   cross-project comparisons — fix share (B2), `ownerCaught` (B3), carry counts (B5), and `STATUS.md`
   churn (B10) — therefore mix *when* a project ran with *how well* it ran; fair cross-project
   comparisons in Stage 3 must align on a shared period (e.g. commits after a rule took effect).

---

## B1. Health-pass findings per project (S4)

- **Executed `HEALTH.md` passes (`project-quality.json` `health`):** **1 of 7** house projects has ever
  run a health pass — **Manhwara** (`health.Manhwara.count: 2`, commits `2c24799` and `2d2f26c` on
  2026-12-02, `statusLines: 2`). **0** executed passes in Agora, Novara, Prospera, Sonora, Ventura and
  Vocara.
- **Carry-seeded backlog lines (`health.<project>.seeded`):** 2 projects received a 2026-12-01 carry
  commit seeding a health-pass backlog entry without running a pass — Manhwara (`6034047`) and Sonora
  (`5b6155a`, `statusLines: 1`).
- **Broader audit/trim commits (`git-histories.json` `byRepo.<repo>.healthAndFix.auditOrTrimCommits`):**
  Agora **83**, Manhwara **38**, Ventura **8**, Sonora **6**, Novara **4**, Prospera **4**, Vocara **3**
  (house-style **119**). Note that `git-histories.json` `healthAndFix.healthCommits` (12 total:
  house-style 7, Manhwara 3, Agora 1, Sonora 1) uses a broader subject match that counts `HEALTH.md`
  doc edits, carry-seeding commits, and Agora's own Health tab; `project-quality.json` `health` is the
  authoritative count of executed project health passes.
- **What this cannot tell:** Because 6 of 7 projects have **0** executed `HEALTH.md` passes, neither
  findings-per-project nor the share a tool or gate could have caught exists across the portfolio.
  Manhwara's Round 52 findings and Agora's 83 audit/trim commits require reading in Stage 3; causes
  *unclear*.

---

## B2. Recurring mistakes and friction proxies (S4, S5, S6, S11, S13)

- **Lesson recurrence and repeat slips (`reviews-and-lessons.json`):**
  - `archive.recurProxy`: **7** of 74 archived lessons (9.5%) match the recurrence proxy.
  - `prunings['reviews/whole-2026-11-28/step2.md']`: **13** of 136 open lessons pruned on 2026-12-01
    were classified as *"Slipped repeatedly → hook or check"*.
- **Fix and revert commits (`git-histories.json` `byRepo.<repo>.healthAndFix`):** **187** `fixCommits`
  across 3,638 commits (5.1% overall); **3** `revertCommits` (all in Manhwara). By repo: house-style
  76 (6.5%), Manhwara 60 (4.1%), Agora 18 (8.1%), Ventura 16 (6.3%), Vocara 5 (4.2%), Novara 4 (10.0%),
  Prospera 4 (1.9%), Sonora 4 (2.5%).
- **Repeated shell/edit/hook friction (`newer` device):**
  - Claude Code (`transcripts-claude-newer.json` `house.byProject`): **424** `PreToolUse` hook
    refusals (Manhwara 301, house-style 123, Agora 0, Specs 0); **1,093** shell errors in 44,909
    `shellCalls` (2.4%: `gitHook` 391, `other` 605, `syntax` 47, `testFail` 41, `cmdNotFound` 9);
    **49** `editNotFound` (house-style 32, Manhwara 13, Specs 4).
  - `agy` (`transcripts-agy-newer.json` `house`): **5** hook refusals (house-style 3, Agora 1,
    Manhwara 1); **466** `nonZeroExits` in 5,556 `runCommandCalls` (8.4%: `other` 297, `syntax` 60,
    `gitHook` 59, `cmdNotFound` 29, `testFail` 21, `psChain` 0); **50** `editNotFoundErrors` (Agora 34,
    Manhwara 10, house-style 6).
- **UI/kit rule-adherence indicators (`project-quality.json` `kitUse`, S5):**

| Metric (`kitUse.<project>`) | Agora (`ui/`, 24 files, 41,607 L) | Manhwara (`web/`, 77 files, 16,040 L) |
|---|---|---|
| `css.colourLiterals` / `css.tokenUses` | 7 / 2,028 | 39 / 316 |
| `css.important` | 17 | 3 |
| `css.motion` / `css.motionNone` | 98 / 22 | 10 / 0 |
| `css.kitOverrides` | 167 | 65 |
| `nativeControls` / `nativeWithKitClass` | 543 / 353 | 175 / 97 |
| `kitElementsUsed` / `kitElementsDefined` | 17 / 29 | 27 / 29 |
| `kitClassesUsed` / `kitClassesDefined` | 73 / 204 | 126 / 204 |

- **What this cannot tell:**
  - All counts above are proxies, not root causes (`model`, `environment`, `rules`, `task`, `owner`,
    *unclear* — assigned in Stage 3).
  - In `project-quality.json` `kitUse`: `css.motionNone` (Agora 22, Manhwara 0) is already split out as
    Stillness suppression, but two measurement boundaries remain (`02-script-review-neon.md`, turn 5
    note 4): `css.kitOverrides` misses 4 `.hk-` rules nested inside `@media` blocks in
    `Agora/ui/agora.css` (167 reported vs 171 actual), and `nativeWithKitClass` checks `hk-` per line
    rather than per tag attribute (Agora 353 line-based vs 357 own-attribute; Manhwara 97 vs 88).
    Moreover, not every `motion`, `kitOverrides`, `colourLiterals`, or bare `nativeControls` hit is an
    unjustified rule breach — Stage 3 must inspect them.
  - `older` device transcripts are missing.

---

## B3. Mistakes the owner caught after a delivery (S4, S5, S13)

- **Post-delivery fix commits (`git-histories.json` `totals.fixesAfterDelivery`):** **9** fixes within
  3 commits of a milestone/round/carry/tag delivery (out of 187 fix commits and 181 delivery commits):
  house-style **3** (of 11 deliveries: `3469cad`, `80204cc`, `b2b794e`), Manhwara **3** (of 72:
  `c7f6cce`, `6034047`, `f5dc382`), Prospera **2** (of 36: `ae57d26`, `fd527df`), Ventura **1** (of 46:
  `4b41d56`), Agora **0** (of 5), Novara **0** (of 0), Sonora **0** (of 6), Vocara **0** (of 5).
- **Commits explicitly citing an owner-caught defect (`project-quality.json` `ownerCaught`):** **46**
  across the 7 projects — Manhwara **33** (2026-11: 22, 2026-12: 11), Prospera **5** (10: 1, 11: 4),
  Ventura **5** (09: 2, 10: 3), Agora **2** (12: 2 — `aebdb4b`, `c374816`), Sonora **1** (09: 1 —
  `13c67d6`), Novara **0**, Vocara **0**.
- **Owner friction messages in transcripts (`newer` device, see B11 for full breakdown):**
  - `agy` (`transcripts-agy-newer.json` `house.ownerMessages.byProject`): Agora **22** of 348 messages
    (**6.3%**: 7 `corrections`, 4 `asking_again`, 11 `re_explaining`), Manhwara **7** of 129 (5.4%:
    2 / 2 / 3), house-style **7** of 116 (6.0%: 2 / 2 / 3).
  - Claude Code (`transcripts-claude-newer.json` `house.ownerMessages.byProject`): Manhwara **41** of
    1,354 (3.0%: 11 / 8 / 22), house-style **41** of 1,318 (3.1%: 11 / 18 / 12), Specs **1** of 66
    (1.5%: 0 / 1 / 0), Agora **0** of 9.
- **What this cannot tell:**
  - `project-quality.json` `ownerCaught` undercounts Agora (**2** vs Manhwara **33**) because Agora's
    commit messages rarely name "the owner" under rule 4 (`02-script-review-neon.md`, turn 5 note 6);
    it must be read beside `transcripts-agy-newer.json` `ownerMessages` (where Agora has the highest
    friction share at 6.3%) and Agora's 83 audit/trim commits (B1).
  - `git-histories.json` `fixesAfterDelivery` shows 0 for Agora partly because only 5 Agora commits
    matched milestone-closing subjects (many rounds/fixes happen iteratively without a tagged boundary).
  - Per-round counts and cause attribution (`model` vs `rules` vs `task` vs `environment` vs *unclear*)
    are not extracted by script and wait for Stage 3 reading. `older` device transcripts are missing.

---

## B4. Drift — the three kinds (S3)

| Project | (a) Shared files differing (`driftShared`) | Kit tag (`behind`) | (b) Missing template headings (`driftStructure`) | (c) Manifest missing paths (`driftManifest`) |
|---|---|---|---|---|
| **Agora** | `.claude/hooks/session-start.sh` | H8 of H9 | `README.md` (3), `SPEC.md` absent | 4 / 69 (`npmScriptsMissing: 0`) |
| **Manhwara** | `.claude/hooks/session-start.sh`, `.githooks/pre-commit` (+6 `AGENTS.md` diff lines) | H8 of H9 | `README.md` (3), `SPEC.md` absent | 6 / 339 (`npmScriptsMissing: 0`) |
| **Novara** | `.claude/hooks/session-start.sh` | H0 of H9 | `SPEC.md` absent | 3 / 17 |
| **Prospera** | `.claude/hooks/session-start.sh` | H0 of H9 | `README.md` (1), `SPEC.md` absent | 2 / 38 |
| **Sonora** | `.claude/hooks/session-start.sh` | H0 of H9 | `SPEC.md` absent | 4 / 63 |
| **Ventura** | `.claude/hooks/session-start.sh` | H0 of H9 | `README.md` (1), `SPEC.md` absent | 6 / 81 |
| **Vocara** | `.claude/hooks/session-start.sh` | H0 of H9 | `README.md` (3), `SPEC.md` absent | 3 / 34 |

- **(a) Shared files (`docs-and-drift.json` `driftSharedSummary`):** **7 of 7** projects differ today
  on `.claude/hooks/session-start.sh` (from house-style's 2026-12-17 `DEVICES.md` update); **1 of 7**
  (Manhwara) also differs on `.githooks/pre-commit` and 6 lines of `AGENTS.md` rule 14. **2 of 7**
  projects are at H8 of H9 (Agora, Manhwara); **5 of 7** remain at H0 of H9.
- **(b) Template structure (`docs-and-drift.json` `driftStructure`):** **0** missing headings in
  `AGENTS.md`, `STATUS.md`, `PROJECT_MANIFEST.md`, or `DEVELOPMENT.md` across all 7 projects. `AGENTS.md`
  has 0 extra headings in all 7; project-specific extra headings appear in `STATUS.md` (1–14),
  `PROJECT_MANIFEST.md` (1–23), and `DEVELOPMENT.md` (1–25). `README.md` omits `Requirements` in 5
  projects (plus `Installing` and `Network use` in Agora, Manhwara, Vocara). `SPEC.md` is absent in all
  7 projects.
- **(c) Project off manifest (`docs-and-drift.json` `driftManifest`):** **28** missing paths out of
  **641** named (4.4%); **0** missing npm scripts (`Agora` 2 named, `Manhwara` 3 named).
- **Prototype-to-app alignment (`project-quality.json` `prototypes`, S4):**
  - Agora `ui/proto`: 2 files, 141,642 B, `importedBy: 2`, `lastCommit: 2026-12-16` vs app
    `2026-12-17`, `classes: 25`, `classesInApp: 25` (across 25 `appCodeFiles`).
  - Manhwara `web/src/proto`: 11 files, 159,261 B, `importedBy: 29`, `lastCommit: 2026-12-16` vs app
    `2026-12-17`, `classes: 5`, `classesInApp: 5` (across 95 `appCodeFiles`).
  - Prospera `concept`: 1 file, 259,716 B, `lastCommit: 2026-11-05` vs app `2026-12-13`, 108 classes /
    17 properties (`appCodeFiles: 0` non-web Kotlin → `importedBy`, `classesInApp`, `propertiesInApp`
    are `null`).
  - Vocara `concept`: 5 files, 191,067 B, `lastCommit: 2026-10-29` vs app `2026-12-13`, 208 classes /
    51 properties (`appCodeFiles: 0` non-web Rust → `null`).
- **What this cannot tell:**
  - `driftStructure` cannot separate deliberate omissions (rule 2 — e.g. `SPEC.md` kept in `Specs`
    instead of project root, or `README.md` sections skipped for unshipped apps) from unintended drift.
  - `driftManifest` missing paths mix planned placeholders (`prototype/house-kit/` carried on 11-13)
    and runtime/generated paths (`web/dist/index.html`, `ComicInfo.xml`, `filesDir/books/`,
    `Android/data/.../trips.json`, `backup.json`, `state.json`) with genuinely stale references (e.g.
    Agora's `cli-surface.md`, `t3.json`, `review-v0.4.md`).
  - `prototypes` cannot compare HTML/CSS concept files to Kotlin/Rust apps (Prospera, Vocara) and
    measures class-name presence rather than visual or behavioural parity in web apps (Agora, Manhwara).

---

## B5. Carry cost: sessions, hours, breakages (S2)

- **Git-history carry totals (`git-histories.json` `totals`, `byRepo.<repo>.carry`):** **344** carry
  commits across 8 repos (9.5% of all 3,638 commits), **86** `carryFixCommits` (25.0% breakage proxy),
  estimated **107.1** active hours (*inferred* from commit-timestamp clusters):

| Repo | Total carry commits | Interface / Shared sync | `carryFixCommits` | Est. sessions | Est. active hours |
|---|---|---|---|---|---|
| `house-style` | 113 | 37 / 76 | 26 | 41 | 36.4 h (11.7 / 24.2) |
| `Manhwara` | 114 | 95 / 19 | 34 | 28 | 35.3 h (28.7 / 5.3) |
| `Agora` | 20 | 18 / 2 | 6 | 6 | 6.1 h (5.6 / 0.5) |
| `Novara` | 20 | 2 / 18 | 4 | 16 | 6.5 h (0.5 / 5.5) |
| `Prospera` | 19 | 2 / 17 | 4 | 16 | 5.7 h (0.5 / 4.7) |
| `Sonora` | 19 | 2 / 17 | 4 | 16 | 5.7 h (0.5 / 4.7) |
| `Ventura` | 19 | 2 / 17 | 4 | 16 | 5.7 h (0.5 / 4.7) |
| `Vocara` | 20 | 2 / 18 | 4 | 15 | 5.7 h (0.5 / 4.7) |

  *(Per-repo interface + shared-sync hours can sum slightly below the repo total — e.g. house-style
  11.7 + 24.2 = 35.9 vs 36.4, Manhwara 28.7 + 5.3 = 34.0 vs 35.3, Novara 0.5 + 5.5 = 6.0 vs 6.5 —
  because a single timestamp cluster can hold commits of both kinds.)*

- **Transcript carry buckets (`newer` device only):**
  - Claude Code (`transcripts-claude-newer.json` `house.workKinds.carry`): **168** sessions, **8,260**
    calls, **3,214.2 min (53.6 h)** active time (11.4% of Claude house active time), 852.8M `cacheRead`,
    21.7M `cacheWrite`, 5.16M `output`.
  - `agy` (`transcripts-agy-newer.json` `house.byWorkKind.carry`): **18** sessions, **690** calls,
    **188.3 min (3.1 h)** active time (4.9% of `agy` house active time), 69.5M `cacheRead`, 3.90M
    `input`, 0.69M `output`.
- **Carry check residue (`project-quality.json` `checks.Manhwara`):** 28 unwired checks in Manhwara
  include 10 `tools/checks/carry-*.mjs` files listed in `stale`; cross-check in turn 5 note 5 found 20
  of 36 `carry-*.mjs` files referenced only in `.md` prose.
- **What this cannot tell:**
  - `transcripts-claude-newer.json` `workKinds.carry` (168 sessions, 53.6 h) matches any `CARRY.md` or
    `carry-H\d` mention in tool paths/commands, grouping `house-style` sessions editing `CARRY.md` beside
    project carries (`02-script-review-neon.md`, turn 3 note 4).
  - `git-histories.json` `estimatedActiveHours` (107.1 h) sums per-repo cluster estimates, so a single
    shared-sync batch touching all 5 H0 projects is counted once per repo (~5.7 h × 5 overstates wall
    time for batched syncs). Conversely, `older` device transcripts are missing for Manhwara's H7 carry
    sessions (12-04..12-09) and all 5 H0 projects.
  - `carryFixCommits` (86) is a subject-based proxy; actual breakage severity requires reading
    `reviews/carry-h7-retro-2026-12-12/` and commit diffs in Stage 3.

---

## B6. Session cost, time and usage by kind of work and model (S9, S10, S13)

All transcript figures below are **house work only** on the **`newer` device** (non-house separated:
Claude 47 non-house + 3 unknown sessions = 2,599 calls / 4.2% of device calls; `agy` 13 non-house + 10
subagents = 433 calls / 3.9% of device calls).

### By CLI and project

| CLI (`data/` file) | Project | Sessions (+subagents) | Calls | Active min (h) | Context tokens (input + cacheW + cacheR) | Output tokens |
|---|---|---:|---:|---:|---:|---:|
| **Claude Code** (`transcripts-claude-newer.json`) | `house-style` | 505 (+29) | 29,388 | 15,939.4 (265.7 h) | 3,275.6M | 18.86M |
| | `Manhwara` | 575 (+31) | 29,717 | 11,584.9 (193.1 h) | 3,219.7M | 19.93M |
| | `Specs` | 15 (+13) | 657 | 635.4 (10.6 h) | 97.9M | 0.86M |
| | `Agora` | 3 (+0) | 78 | 20.9 (0.3 h) | 7.7M | 0.10M |
| | **Claude house total** | **1,098 (+73)** | **59,840** *(59,748 real)* | **28,180.6 (469.7 h)** | **6,600.8M** *(+259.2M subagents)* | **39.76M** *(+1.68M sub.)* |
| **`agy`** (`transcripts-agy-newer.json`) | `Agora` | 169 (+29) | 7,058 | 2,416.3 (40.3 h) | 866.6M | 8.59M |
| | `Manhwara` | 51 (+10) | 2,362 | 914.6 (15.2 h) | 269.1M | 2.37M |
| | `house-style` | 40 (+9) | 1,269 | 515.5 (8.6 h) | 136.2M | 1.45M |
| | **`agy` house total** | **260 (+48)** | **10,689** | **3,846.4 (64.1 h)** | **1,271.9M** | **12.40M** |
| **Codex** (`02-codex-setup.md`) | `house-style` | 0 historical (1 probe) | — | — | 13.5K (probe) | — |

- **Time breakdown (`newer` house):**
  - Claude Code (`house.timeMinutes`): `model` 7,327.5 min (122.1 h), `tool` 6,776.7 min (112.9 h),
    `owner` 5,688.2 min (94.8 h), `background` 8,388.3 min (139.8 h); plus `away` 34,788.7 min (579.8 h).
  - `agy` (`house.timeBucketsMinutes`): `model` 561.0 min (9.4 h), `tool` 2,000.7 min (33.3 h), `owner`
    1,284.7 min (21.4 h); plus `away` 9,504.1 min (158.4 h).
- **By model (excluding Claude `<synthetic>`: 78 sessions, 92 calls, 0 tokens — turn 3 note 3):**
  - Claude Code (`house.byModel`): `claude-opus-5-5` 1,080 sessions / 59,163 calls (**99.0%** of real
    calls; 6,514.8M context, 38.89M output); `claude-fable-5-2` 19 / 583 (**1.0%**; 85.9M context,
    0.87M output); `claude-haiku-5-5` 1 / 2 (<0.01%; plus 117 subagent calls in `house.subagents.byModel`).
  - `agy` (`house.byModel`): `gemini-4-neon-high` 257 sessions (+48 subagents) / 10,608 calls
    (**99.2%**; 1,265.8M context, 12.32M output); `claude-opus-5-5-medium` 2 / 37 (0.3%);
    `claude-opus-5-5-high` 1 / 33 (0.3%); `gemini-4-neon-medium` 1 / 11 (0.1%).
- **By kind of work (`workKinds` / `byWorkKind`):**
  - Claude Code: `coding` 751 sessions / 21,420.9 min (76.0% active min); `carry` 168 / 3,214.2 min
    (11.4%); `docs_and_review` 101 / 2,266.9 min (8.0%); `other` 30 / 565.4 min (2.0%);
    `checks_and_tests` 26 / 463.2 min (1.6%); `exploration_read_only` 22 / 250.6 min (0.9%).
  - `agy`: `coding` 228 sessions / 3,419.1 min (88.9%); `carry` 18 / 188.3 min (4.9%);
    `exploration_read_only` 8 / 9.8 min (0.3%); `checks_and_tests` 4 / 8.3 min (0.2%); `other` 2 / 0 min.
    *(Top-level `byWorkKind` active time sums to 3,625.5 min; shares divide by the project total of
    3,846.4 min, where the remaining 220.9 min is subagent active time not bucketed by work kind.)*
- **By month (`house.byMonth`):** Claude Code 2026-11: 743 sessions / 42,641 calls; 2026-12: 355 /
  17,199. `agy` 2026-11: 17 sessions (+2 sub.) / 597 calls; 2026-12: 243 (+46 sub.) / 10,092 calls.
- **Subagent use (S10):** Claude Code **73** subagent files across 1,098 sessions (**0.066 files per
  session**, not the share of sessions that used one; `agentCalls: 72`; 1,777 calls — 1,297 Opus,
  356 Fable, 117 Haiku, 7 `<synthetic>`). `agy` **48** subagent sessions / `invokeSubagentCalls` across
  260 sessions (**0.185 per session** — Agora 29, Manhwara 10, house-style 9; all `gemini-4-neon-high`).
- **Quota signals and account-wide totals:**
  - `agy` (`house.quotaEvents`): **222** `/usage` commands (239 across device), **9** `/logout`, **6**
    owner quota mentions, **1** transcript quota error, **35** `cli.log` quota lines (2026-11: 13
    usage/logout; 2026-12: 218).
  - Claude Code (`statsCache`, account-wide 2026-09 to 2026-12-16, 1,142 sessions incl. non-house):
    Opus 5.5 15.92B total tokens (15.43B cacheRead, 367.0M cacheWrite, 116.9M output), Fable 5.2
    452.3M, Sonnet 5 239.8M, Haiku 5.5 26.3M.
- **What this cannot tell:**
  - `older` device transcripts are missing (all 5 H0 projects + pre-11-06 house-style + early/carry
    Manhwara).
  - Per-session Pro-plan quota % is unlogged in Claude Code and `agy`.
  - For `agy`, effort is **99.2% High** (read from `gemini-4-neon-high` model names), so lower effort
    has no historical baseline there; for Claude Code, effort is ***unclear*** (no key in
    `transcripts-claude-newer.json` records Claude Code's effort setting).
  - `agy` `classifyWorkspace` routes `Specs` and the workspace root to `non_house` (`02-script-review-opus.md`
    note 3), whereas Claude keeps `Specs` in `house`; `agy` work-kind classifier produced 0
    `docs_and_review` hits (folded into `coding`/`other`). Claude `input` is uncached tail tokens only,
    while `agy` `input` is non-cached prompt input — compare total context tokens, not raw `input`.

---

## B7. Rules in words vs rules in tools, and wrong hook refusals (S6)

- **Standing rules (`docs-and-drift.json` `rules`):** **15** standing rules in `templates/AGENTS.md`
  totalling **1,899 words** (`rules.summary`).
- **Rules cited by number in a tool/hook (`rules.summary.namedByATool`):** **4 of 15** — Rule 4
  (`templates/githooks/pre-commit`), Rule 11 (`.agents/hooks/agy.mjs`, `.claude/hooks/context.mjs`,
  their `templates/` copies, `tools/statusline/src/main.rs`), Rule 14 (`templates/githooks/pre-commit`),
  Rule 15 (`.claude/hooks/session-start.sh`, `check-shared.sh`, `templates/claude/hooks/session-start.sh`).
- **Hook refusals (`newer` device):**
  - Claude Code (`transcripts-claude-newer.json` `house.byProject.*.hookRefusals`): **424** `PreToolUse`
    refusals across 1,098 sessions (Manhwara 301, house-style 123, Agora 0, Specs 0): `sedInPlace` 191
    (45.0%), `inlinePythonWrite` 152 (35.8%), `inlineNodeWrite` 51 (12.0%), `tailFollow` 24 (5.7%),
    `commitEditmsg` 5 (1.2%), `other` 1 (0.2%). Plus **33** `ownerDeclines` (house-style 21, Manhwara
    10, Agora 1, Specs 1).
  - `agy` (`transcripts-agy-newer.json` `house.hookRefusals`): **5** refusals across 260 sessions
    (house-style 3, Agora 1, Manhwara 1): `inlineNodeWrite` 3, `sedInPlace` 1, `tailFollow` 1.
  - Git hook rejections in shell errors (`shellFriction.byKind.gitHook`): **391** in Claude Code
    (house-style 302, Manhwara 88, Specs 1) and **59** in `agy`.
  - Prior reference (`01-scope.md`, S6): 104 of 129 `shell-guard` refusals (80.6%) were false on 11-28.
- **What this cannot tell:**
  - `namedByATool: 4 of 15` matches literal `/\brule N\b/i` only (`02-script-review-neon.md`, turn 3
    note 1). Tools enforcing rules without naming a rule number include `tools/own-parts.mjs`,
    `.claude/hooks/shell-guard.mjs`, `commit-msg`, and `pre-commit`'s `STATUS.md` budget and 24 KB
    `AGENTS.md` cap.
  - The **false-positive share** of the 424 Claude / 5 `agy` refusals (and post-11-28 trend) is not
    measured by script; Stage 3 must sample refusals.
  - Unblocked rule breaches per session (prose adherence) are not measured by scripts.

---

## B8. Check and gate overhead against what they catch (S7)

- **Code and test footprint (`checks-and-gates.json` `footprint`, `measureScripts`):**
  - `kit/web/` code: **28** files, **9,790** lines, **739,305 B**.
  - `kit/web/test/`: **28** files, **16,123** lines, **1,843,240 B** (**2.49×** byte ratio, **1.65×**
    line ratio to kit code).
  - `tests/` (hook/tool suites): **21** files, **3,211** lines, **206,728 B**.
  - `kit/measure/`: **32** scripts, **3,528** lines, **268,367 B** (`historicalGateMissesListed: 15`).
- **Defined planted faults (`checks-and-gates.json` `totalPlantedFaultsDefined`):** **2,318** —
  **2,059** kit faults across 15 suites (`controls` 468, `configurator` 464, `layers` 335,
  `list-options` 330, `list` 149, 10 others 313; top file `kit/web/kit.css` 872) + **259** shell faults
  across 9 `tests/*-faults.sh` files (`faults-tool-faults.sh` 85, `session-start-faults.sh` 39,
  `statusline-faults.sh` 31, 6 others 104).
- **Fault-run history in `house-style` (`checks-and-gates.json` `gitFaultHistory`):**
  - Raw parser totals (**upper bound**, includes restatements): **333** commits, **456** runs counted
    (**354** `runsNonZero`, **102** `zero_ran` — Opus note 1; scale: 170 small 1–10, 157 medium 11–50,
    17 large 51–200, 10 >200), **17,997** ran, **17,802** caught, **125** missed (0.69%), **34** not
    run (0.19%), **57** commits with misses.
  - **Summary/tag restatement ceiling (*read* via `parseFaultRunsInText` on `git show`):** because
    `gitFaultHistory` counts every *N ran, M caught* occurrence in a commit message, restating commits
    add all runs they repeat:
    - `house-style@da1072e` (11-28 review summary, 1 run): **7,075** ran, **7,019** caught, **33**
      missed (and `380 hours` total session time parsed as `durationMinutes: 22800`).
    - `house-style@a09f0eb` (H7 tag, 12 runs): **387** ran, **382** caught, **2** missed (and unrun
      whole-run estimate `15 h` parsed as `durationMinutes: 900`).
    - `house-style@b39da9a` (H9 tag, 4 runs): **322** ran, **317** caught, **2** missed, **3** not run.
    - `house-style@f7910e8` (H6 tag, 5 runs): **1,303** ran, **1,302** caught, **0** missed, **1** not
      run (includes H5's whole run of 1,156 ran, first reported in `2ab5e3e`).
    - *(By contrast, the H8 tag `00a5fb7` — 2 runs, 275 ran — is the first report of its 263 and is not
      a restatement.)*
    - Excluding the first three leaves 10,213 ran, 10,084 caught, 88 missed, 31 not run; excluding
      `f7910e8` as well leaves a **ceiling of ≤ 8,910 ran, ≤ 8,782 caught, ≤ 88 missed, ≤ 30 not run**.
      Additional `STATUS:` commits still repeat item gates (e.g. `d021a2e` and `30433d3` repeat
      *40 ran, 40 caught* also in `a09f0eb`; `b2cae95` repeats *45 ran, 45 caught*), so the exact
      de-duplicated total is ***unclear*** until a script counts each run once (Stage 3a top-up if
      needed). (Project repos in `git-histories.json` also restate house-style's 5 hook runs / 68
      faults across the 5 H0 repos; `totals` already counts house-style only, Opus note 2.)
- **Low-memory / timeout overhead (`checks-and-gates.json`):** **41** `house-style` commits mention
  low-memory or timeout (`2026-11`: 20, `2026-12`: 21; `commitsWithNotRun`: 42); `STATUS.md` lists
  **3** watched and **11** flaky low-memory checks (`statusLowMemory`).
- **Run record (`faultsRanRecord`):** `presentOnDisk: false, presentAtHead: false` (0 committed entries
  at HEAD; `faults-ran.json` is written on fault runs and has none committed yet).
- **Measured time overhead:** H9 gate (`house-style@5581276`): **274 min (4.6 h)** for 297 faults (1 at
  once on `newer`, 2 missed, 2 not run). In Claude Code (`transcripts-claude-newer.json`
  `house.timeMinutes`), `background` wait time is **8,388.3 min (139.8 h)** — exceeding `model`
  (122.1 h) and `tool` (112.9 h) — and `house-style@da1072e` logged 107 of 380 h on fault runs through
  11-28.
- **Project check suites (`project-quality.json` `checks`):** Agora **13** files (`wired: 13`,
  `unwired: 0`, `withMissingRefs: 0`, `withOutsideRefs: 3`, median touched `2026-12-15`); Manhwara
  **270** files (`wired: 242`, `unwired: 28`, `withMissingRefs: 1`, median touched `2026-12-03`);
  Novara, Prospera, Sonora, Ventura, Vocara report **0**.
- **What this cannot tell:**
  - Total wall-clock hours across all 354 non-zero fault runs cannot be summed from commit messages
    (most commits omit clock duration, and `gateRuns.durationMinutes` has parser false hits on `da1072e`
    and `a09f0eb`).
  - The ≤ 88 (raw 125; exact de-duplicated count *unclear*) "misses" measure planted faults whose checks
    failed to catch them (weak checks or bad fault specs), **not** real defects prevented from shipping
    to projects; Stage 3 must inspect `missCommitPointers` and `kit/measure/gate-misses.mjs` for
    real-defect yield.
  - `project-quality.json` `checks` scans JS/shell only (`02-script-review-neon.md`, turn 5 note 5), so
    Novara's 11 `.py`, Prospera's 48 `.kt`, Sonora's 74 `.kt`, Ventura's 81 `.kt`, and Vocara's 1 `.rs`
    test files read as 0; and `wired` means "named in any tracked repo text", not "run by a test runner"
    (of Manhwara's 242 `wired` checks, 101 appear only in `.md` prose and 111 only in other
    `tools/checks/` files).

---

## B9. The lesson loop: wait time, lasting-change share, recurrence (S11)

- **`LESSONS.md § Open` lifecycle (`reviews-and-lessons.json` `openLessons.summary`, 179 commits since
  2026-11-05):** **147** entries total (**142** removed, **5** still open):
  - `lasting` (lifted individually): **5** (3.4%, wait 0–1.9 days).
  - `batch` (pruned in `3e01ad9`, 2026-12-01): **136** (92.5%). Breakdown from
    `prunings['reviews/whole-2026-11-28/step2.md']`: **13** slipped repeatedly → hook/check, **11**
    folded into rule/doc, **27** already held by tool/doc, **21** moot by step 1 decisions, **47**
    dropped (kit CSS/DOM/test specifics), **17** dropped (covered/one-off).
  - `dropped`: **1** (`04bbeac`, "Not built").
  - `open`: **5** still waiting (added 12-02 to 12-15; `openAgeMedian: 11.1` days).
  - Wait time before resolution: `daysMedian: 9.6` days, `daysMax: 25.7` days.
  - Combined lasting-change share of resolved `§ Open` entries (*inferred* from `openLessons` +
    `prunings`): **29 of 142 (20.4%)** (5 individual + 13 hook/check + 11 rule/doc).
- **`LESSONS_ARCHIVE.md` (`reviews-and-lessons.json` `archive`, collections 1–5):** **74** entries
  across 5 collections (2026-10: 45, 2026-11: 26, 2026-12: 3): `lifted: 61` (82.4%), `built: 2` (2.7%),
  `kept: 1`, `rejected: 4`, `notBuilt: 1`, `unmarked: 5`; `recurProxy: 7` (9.5%).
- **Pending uncollected entries in projects' `STATUS.md § Next` (`pendingEntries`):**
  - `**For the house rules:**`: **10** (Manhwara 9, Agora 1; 0 in the other 5).
  - `**For the house interface:**`: **83** (Manhwara 55, Agora 23, Sonora 2, Novara 1, Prospera 1,
    Ventura 1, Vocara 0).
- **What this cannot tell:**
  - `openLessons` and `archive` cover two separate pipelines (`02-script-review-neon.md`, turn 5 note 2):
    collections 1–5 wrote directly to `## Decided` / `LESSONS_ARCHIVE.md` without passing through
    `§ Open`, so archived items have no open-wait days.
  - `recurProxy: 7` is a text proxy inside `LESSONS_ARCHIVE.md` alone and does not verify whether a
    lifted rule prevented repeat errors in later sessions.
  - `pendingEntries` counts lines in `§ Next` without filtering items already satisfied by H9 or slated
    for H10.

---

## B10. House documents' size, start reads, context and `STATUS.md` churn (S1, S8)

- **House-style document footprint (`docs-and-drift.json` `houseDocs`):**
  - Root `*.md` (13 files): **179,161 B / 2,236 lines** (`LESSONS_ARCHIVE.md` 56,580 B / 638 L,
    `STATUS.md` 43,898 B / 493 L, `README.md` 22,376 B / 302 L; 7 prompts `BOOTSTRAP`, `CARRY`,
    `COLLECT`, `HEALTH`, `KIT`, `MIGRATE`, `WRITE_SPEC` = 45,115 B / 641 L; `AGENTS.md` 4,295 B / 56 L).
  - `templates/` (16 files — 8 MD + 8 hook/config): **118,370 B / 2,201 lines** (`templates/AGENTS.md`
    **19,539 B / 266 lines**; 8 template MDs = 74,677 B / 1,230 L).
  - `interface/INTERFACE.md`: **127,418 B / 1,452 lines**.
  - Combined house docs (`root + templates + interface`): **424,949 B / 5,889 lines**.
  - Hooks (7 files): **35,246 B / 772 L**; `checks/` + `tests/` + `check-shared.sh` (25 files):
    **237,972 B / 3,708 L**.
  - `reviews/` (`reviews-and-lessons.json` `reviews.summary`): **19** folders, **172** files,
    **7,822,053 B** (screenshots dominate: `library-2026-11-06` 4.13 MB, `downloads-2026-11-07` 1.17 MB,
    `search-2026-11-07` 1.11 MB). Excluding this active review folder (`whole-2026-12-17`: 40 files,
    467,256 B — turn 5 note 3): **18** prior folders, **132** files, **7,354,797 B**.
- **Growth across tags (`git-histories.json` `houseStyleAtTags`, LF git blobs):** `totalHouseDocsBytes`
  grew **+56.7%** from H2 (2026-11-12: **268,257 B**) to HEAD (2026-12-17: **420,246 B**).
  `interface/INTERFACE.md` grew **3.25×** (38,734 B → 125,966 B); `STATUS.md` grew **+68.4%**
  (25,766 B → 43,402 B); `templates/AGENTS.md` stayed flat (19,588 B → 19,273 B).
- **Mandatory start read vs whole project root docs (`docs-and-drift.json` `startReads`):**

| Repo | Start read (`AGENTS` + `§ Now` + manifest headings) | `AGENTS.md` alone | Whole root `*.md` corpus |
|---|---:|---:|---:|
| `house-style` | 10,510 B | 4,295 B | 179,161 B |
| `Agora` | 24,988 B | 20,126 B | 218,549 B |
| `Vocara` | 24,596 B | 20,100 B | 197,109 B |
| `Sonora` | 22,926 B | 19,067 B | 429,189 B |
| `Prospera` | 22,127 B | 18,998 B | 192,025 B |
| `Manhwara` | 22,085 B | 20,315 B | 576,043 B |
| `Ventura` | 20,887 B | 18,633 B | 255,675 B |
| `Novara` | 18,699 B | 18,298 B | 69,527 B |

- **Measured context & handovers (`newer` device):**
  - Claude Code (`transcripts-claude-newer.json` `house.context`, `byProject`): opening median
    **50,799 tokens** (house-style 46,552, Agora 47,415, Specs 51,308, Manhwara 52,523); peak median
    **145,772** (max 330,206); **498 of 1,098 (45.4%)** sessions crossed 150k and ended past 150k;
    **77** crossed 200k; **1,623** context warnings; **1,037** `/clear`, **0** `/compact` (1 compaction).
  - `agy` (`transcripts-agy-newer.json` `house.contextAndHandovers`): opening median **14,170 tokens**
    (house-style 10,538, Agora 14,175, Manhwara 15,816); peak median **167,337** (p90 222,626, max
    336,589); **210 of 260 (80.8%)** crossed 150k; **48** crossed 200k; **481** context warnings;
    **239** `/clear`, **27** `/resume`, **7** `/rewind`.
  - Codex (`02-codex-setup.md`, house-style probe): **13,498** opening input tokens (9,728 cached;
    window 258,400).
- **`STATUS.md` commit churn (`git-histories.json` `byRepo.<repo>.statusChurn`):** **1,309** of 3,638
  commits (**36.0%**) touch `STATUS.md` alone: Prospera 45.8%, Agora 44.3%, house-style 38.4%,
  Manhwara 37.8%, Vocara 25.4%, Ventura 24.8%, Sonora 10.1%, Novara 2.5%. `STATUS.md` is touched in
  **12.5% (Novara) to 97.3% (Agora)** of all commits (**82.4% or more in five of eight repos**:
  house-style 82.4%, Prospera 83.8%, Ventura 84.3%, Manhwara 90.3%, Agora 97.3%; lower in earlier-era
  repos Novara 12.5%, Sonora 44.9%, Vocara 77.1% — see cross-cutting gap 5).
- **Outside-view CLI doc limits verified (`02-inventory.md` § 7):**
  - **Anthropic Claude Code (`code.claude.com`):** *verified* — official documentation recommends
    keeping `CLAUDE.md` **under 200 lines** (and caps auto-loaded `MEMORY.md` at 200 lines / 25 KB),
    noting token tax and adherence drop on bloated files. Project `templates/AGENTS.md` is **266 lines**
    (33% over the 200-line guideline).
  - **OpenAI Codex (`developers.openai.com/codex` + `02-codex-setup.md`):** *verified* —
    `project_doc_max_bytes` defaults to **32 KiB (32,768 bytes)** cumulatively from git root down to
    cwd (truncating past the cap; `~/.codex/AGENTS.md` exempt). Project `AGENTS.md` files (18.3–20.3 KB)
    use **56–62%** of Codex's default budget today.
- **What this cannot tell:**
  - `startReads` measures prescribed start files only, not additional docs opened in early turns
    (`PROJECT_MANIFEST.md`, `INTERFACE.md`, `CARRY.md`).
  - Claude Code's ~51k opening median is largely Claude Code's own system prompt and tool definitions,
    not `AGENTS.md` alone (~5k tokens); Stage 3 separates harness overhead from repo docs.
  - Working-tree byte counts (`docs-and-drift.json`, CRLF) exceed git-blob byte counts
    (`git-histories.json`, LF) by ~1.1% (424,949 B vs 420,246 B).

---

## B11. The owner's messages by kind, per project and month (S13)

Combined on **`newer` device**: **3,340** house owner messages (**2,747** Claude Code + **593** `agy`;
`transcripts-agy-newer.json` `historyCrossCheck` matches 597 house prompts against 593 transcript
inputs).

### By kind (`house.ownerMessages.byKind`)

| Kind | Claude Code (`newer`) | `agy` (`newer`) | Combined (`newer`) |
|---|---:|---:|---:|
| `approvals` | 1,369 (49.8%) | 292 (49.2%) | 1,661 (49.7%) |
| `other` (unmatched) | 1,111 (40.4%) | 225 (37.9%) | 1,336 (40.0%) |
| `decisions` | 133 (4.8%) | 25 (4.2%) | 158 (4.7%) |
| `waiting` | 51 (1.9%) | 15 (2.5%) | 66 (2.0%) |
| `re_explaining` | 34 (1.2%) | 17 (2.9%) | 51 (1.5%) |
| `asking_again` | 27 (1.0%) | 8 (1.3%) | 35 (1.0%) |
| `corrections` | 22 (0.8%) | 11 (1.9%) | 33 (1.0%) |
| **Total** | **2,747** | **593** | **3,340** |
| *Friction sum (`corr + ask + re-exp`)* | *83 (3.0%)* | *36 (6.1%)* | *119 (3.6%)* |
| `quotaMentions` | 6 | 6 | 12 |

### By project and month (`house.ownerMessages.byProject`, `.byMonth`)

| Slice | CLI | Total | Corr. | Ask again | Re-expl. | Friction % | Decisions | Approvals | Waiting | Other |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `Manhwara` | Claude | 1,354 | 11 | 8 | 22 | 3.0% | 71 | 769 | 18 | 455 |
| `house-style` | Claude | 1,318 | 11 | 18 | 12 | 3.1% | 60 | 596 | 32 | 589 |
| `Specs` | Claude | 66 | 0 | 1 | 0 | 1.5% | 2 | 2 | 1 | 60 |
| `Agora` | Claude | 9 | 0 | 0 | 0 | 0.0% | 0 | 2 | 0 | 7 |
| `Agora` | `agy` | 348 | 7 | 4 | 11 | 6.3% | 19 | 194 | 4 | 109 |
| `Manhwara` | `agy` | 129 | 2 | 2 | 3 | 5.4% | 4 | 69 | 2 | 47 |
| `house-style` | `agy` | 116 | 2 | 2 | 3 | 6.0% | 2 | 29 | 9 | 69 |
| `2026-11` | Claude | 1,919 | 14 | 22 | 24 | 3.1% | 108 | 949 | 34 | 768 |
| `2026-12` | Claude | 828 | 8 | 5 | 10 | 2.8% | 25 | 420 | 17 | 343 |
| `2026-11` | `agy` | 38 | 0 | 1 | 1 | 5.3% | 1 | 6 | 5 | 24 |
| `2026-12` | `agy` | 555 | 11 | 7 | 16 | 6.1% | 24 | 286 | 10 | 201 |

- **What this cannot tell:**
  - **Classifier ceiling:** `other` holds 40.0% of messages (1,336); corrections or re-explanations
    without literal trigger phrases fall into `other`, so friction percentages (3.0% / 6.1%) are lower
    bounds pending a blind sample audit in Stage 3.
  - **Short approval inflation (`02-script-review-opus.md`, note 4):** 1,347 of 1,369 Claude approvals
    and 290 of 292 `agy` approvals are `short_approval` (`go`, `continue`, `yes`), mixing handover
    resume triggers (and this review's `go` dispatch since 12-17) with genuine owner sign-offs.
  - **Minor Claude system noise (`02-script-review-neon.md`, turn 3 note 2):** ~29 of 2,747 Claude
    messages (~1.1%) begin with `<bash-input>`, `<bash-stdout>`, or `<system-reminder>` and pass into
    `other`.
  - **Confounded CLI/project split:** Agora runs almost entirely in `agy` (348 vs 9 Claude), whereas
    `house-style` and `Manhwara` are heavily Claude-weighted. The 6.1% vs 3.0% friction gap cannot be
    laid on model vs task/project until Stage 3 splits by origin (S5, S13).
  - **`older` device missing:** 5 projects (Novara, Prospera, Sonora, Ventura, Vocara) and pre-11-06
    house-style / early Manhwara are absent.

---

## Supplementary baseline: Owner standing preferences inventory (S12)

- **Matched preference lines (`reviews-and-lessons.json` `ownerWords.summary`):** **226** lines across
  30 files (**92** dated, **134** undated; `word: 196`, `pick: 23`, `leftToClaude: 4`, `go: 3`; dated
  by month: 2026-12: 40, 2026-11: 45, 2026-10: 6, 2026-08: 1).
- **By repo (`ownerWords.summary.byRepo`):** `house-style` **102** (`interface/INTERFACE.md` 46,
  `STATUS.md` 18, `LESSONS_ARCHIVE.md` 18, `AGENTS.md` 5, `templates/AGENTS.md` 4, 8 others 11),
  `Manhwara` **56** (`STATUS.md` 30, `PROJECT_MANIFEST.md` 22, `AGENTS.md` 4), `Ventura` **20**,
  `Prospera` **14**, `Agora` **13**, `Vocara` **10**, `Sonora` **7**, `Novara` **4**.
- **What this cannot tell (`02-script-review-neon.md`, turn 5 note 1):** **38** of 226 lines sit in
  `AGENTS.md` files (mostly 4 shared template boilerplate lines repeated across all 7 projects plus
  `templates/AGENTS.md` and `house-style/AGENTS.md`), leaving ~188 distinct non-`AGENTS.md` candidates;
  and `Sonora/PROJECT_MANIFEST.md:54` (`2026-08-17`) is a quoted forbidden-comment example rather than
  an owner preference. Stage 3 deduplicates and classifies them for the Stage 4 gate.
