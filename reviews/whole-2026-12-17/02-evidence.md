# Stage 2d — Baselines and evidence summary (`02-evidence.md`)

Written 2026-12-18 by Neon (`agy`) from the seven committed `data/` files (`02-inventory.md` § 6) and
`02-codex-setup.md`; mended 2026-12-18 for both blocking points and all five notes in
`02-evidence-review-opus.md`; Stage 3a top-up section added 2026-12-18 by Neon from the six
`data/topup-*.json` files, verified in `03-topup-evidence-review-opus.md` and mended 2026-12-18 for
B1, B2 and all five notes (B1 and B2 confirmed by Codex on 2026-12-18). Covers every baseline in `01-scope.md`
(§ Baselines) plus supplementary facts for S5, S8, S10, S12, the two outside-view doc-limit
verifications (`02-inventory.md` § 7), and Stage 3a top-up groups A–D. Every figure is *read* from a
named `data/` key unless marked *inferred* or *adjusted*; causes stay *unclear* until Stage 3 reads
the underlying diffs and transcripts. Rule 4 clean: aggregates and repo-relative pointers only.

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
  - Git hook rejections flagged as shell errors (`shellFriction.byKind.gitHook`, all time on `newer`):
    **391** in Claude Code (house-style 302, Manhwara 88, Specs 1) and **59** in `agy`. *(Different
    count from Top-up B's post-11-28 387 — see Top-up B.1.)*
  - Prior reference (`01-scope.md`, S6): 104 of 129 refusals (80.6%) were false on 11-28 —
    **corrected 2026-12-18 (*read* `reviews/whole-2026-11-28/step1.md:75,143`):** those 104/129
    belonged to the retired fault-run Stop hook, not `shell-guard` (introduced 2026-12-01 in
    `3e01ad9`; see Top-up B below).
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
  - Raw parser totals (includes restatements and omits some reports): **333** commits, **456** reports
    (**354** `runsNonZero`, **102** `zero_ran` — Opus note 1; scale: 170 small 1–10, 157 medium 11–50,
    17 large 51–200, 10 >200), **17,997** ran, **17,802** caught, **125** missed (0.69%), **34** not
    run (0.19%), **57** commits with misses.
  - **Summary/tag restatements and Stage 2 parser limit (withdrawn ceiling; see Top-up D):** because
    `gitFaultHistory` counts every *N ran, M caught* occurrence in a commit message, restating commits
    add runs they repeat (`da1072e` 7,075 ran / `380 hours` parsed as `durationMinutes: 22800`;
    `a09f0eb` 387 ran / `15 h` estimate parsed as `durationMinutes: 900`; `b39da9a` 322 ran;
    `f7910e8` 1,303 ran, whereas H8 tag `00a5fb7` with 275 ran is the first report of its 263). An
    earlier 2d subtraction deducting `f7910e8` produced a ceiling that is **withdrawn**: Stage 2's
    parser (`parseFaultRunsInText`) missed H5's 1,156-fault run in `2ab5e3e` because the count was
    split over two lines (reading only three runs of 1 there), so deducting `f7910e8` left the
    largest run out altogether, and Top-up D found **89** additional reports Stage 2's parser missed.
    Use **Top-up D** (`data/topup-history.json`) for the reconciled parser-read bounds (`gates.upper`
    and `gates.anchors`). (Project repos in `git-histories.json` also restate house-style's 5 hook
    runs / 68 faults across the 5 H0 repos; `totals` already counts house-style only, Opus note 2.)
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
  - The "misses" (raw 125; Top-up D retained ceiling 91 for parser-read reports; exact de-duplicated
    total *unclear*) measure planted faults whose checks failed to catch them (weak checks or bad fault
    specs), **not** real defects prevented from shipping to projects; Stage 3 must inspect
    `missCommitPointers` and `kit/measure/gate-misses.mjs` for real-defect yield (see Top-up D).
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

---

## Stage 3a top-up evidence (2026-12-18, groups A–D)

Added 2026-12-18 by Neon (`agy`) from the six committed `data/topup-*.json` files (`03-topup-contract.md`,
contract `topup-ab/1`, Windows UTC: **A** from `2026-12-01`, **B** from `2026-11-28`). All figures are
*read* from the named `data/` keys (95% Wilson intervals as recorded, or marked *computed* where
combining two recorded strata); causes stay *unclear* for Stage 3b.

### Top-up data files and the `older` device gap

| # | File (`reviews/whole-2026-12-17/data/`) | Scope / coverage | Notes |
|---|---|---|---|
| T1 | `topup-ab-claude-newer.json` | Claude Code on `newer`: 992 sessions (left out: 121 `beforeWindow`, 8 `noCalls`, 4 `scripted`; dropped: 372 `copiedRecords`, 4 `resultsWithoutUse`) | Extracted at `013994c`; A strata 374 sessions, B 421 |
| T2 | `topup-ab-agy-newer.json` | `agy` on `newer`: 267 sessions (left out: 48 `subagents`, 1 `noCalls`, 0 `beforeWindow`; 0 dropped) | Extracted at `013994c`; A strata 254 sessions, B 267 |
| T3 | `topup-ab-compare-newer.json` | Matched comparison over T1 + T2 (`sameDevice: true`, `headsMatch: true`, `headMismatches: []`, guard blob `bf18afecd029`) | 15 matched strata, 11 unmatched; commits & episodes merged by hash |
| T4 | `topup-labels-newer.json` | Blind sample tallies by Codex on `newer` (240 items: 160 messages + 80 refusals) | Drawn at `9cd7994`: Claude `sampledFrom.refusals` = 819 (+1 git refusal vs T1's 818) |
| T5 | `topup-runners.json` | Static runner, file-reachability, flag, input and recovery inventory across all 7 house projects | Read from Git heads (no build/test executed) |
| T6 | `topup-history.json` | House-style gate reports through `835cacc805` (B8 reconciled), miss causes, recurrence opportunity samples | All 8 repos' heads recorded |

**`older` device gap (`DEVICES.md` § `older`):** A/B extraction and blind sampling have run on `newer`
only. `topup-ab-claude-older.json`, `topup-ab-agy-older.json`, `topup-ab-compare-older.json`, and
`older` blind labels do not exist yet. As a result, Novara, Prospera, Sonora, Ventura and Vocara
have **0** A/B sessions and **0** observed runner invocations, and Manhwara's `older`-device sessions
(including early/H7 carry work) are missing from A/B rates and rule counts. Separately, **142** of
1,090 window-A commits are unmatched on `newer` — **43** across the five H0 projects (Novara 10,
Prospera 8, Sonora 8, Ventura 7, Vocara 10) and **99** across Manhwara (48), house-style (38) and
Agora (13); why those 99 are unmatched is not known, so the 142 cannot all be laid on `older`.

---

### Top-up A. Review episodes, matched CLI comparison, and blind message sample (O1, N3, C-T1)

#### 1. Git commit joins, roles, episodes, and defect finders (`topup-ab-compare-newer.json`)

- **Commits since 2026-12-01 (`a.commitsSummary`, 1,090 commits; 3 Manhwara merges left out by contract):**
  joined to Claude **624**, `agy` **315**, `both` (ambiguous overlap) **9**, `none` (no `newer` session)
  **142**. By join method: `window` **690** (`windowOverInterval: 6`), `interval` **249**, `ambiguous`
  **9**, `unmatched` **142**.
- **Commits carrying a review/rework role (`a.rowsSummary`, 291 commits):** Claude **88**, `agy` **187**,
  `both` **3**, `none` **13** (`window` 133, `interval` 142, `ambiguous` 3, `unmatched` 13;
  `windowOverInterval: 2`). Roles (commits can carry >1): `shown` **150**, `rework` **83**, `confirmed`
  **69**, `corrected` **35**, `fix` **28**, `deferred` **9**.
- **Review episodes (`a.episodes`, 44 episodes in window; 39 `startedBeforeWindow` excluded):**
  - By outcome: **18** `clean` (**1** `partlyDeferred`; **12** of the 18 `clean` episodes still logged
    1–8 `rework` commits before confirmation, e.g. `Agora:screen-4` 8, `Manhwara:round-59` 6,
    `Agora:part-1` 3, `Manhwara:round-53` 3), **11** `unmatched` confirmations (no recorded `shown`),
    **8** `corrected`, **4** `open`, **2** `ambiguous`, **1** `deferred`. Across all 44 episodes:
    **17** correction commits and **83** rework commits.
  - By project (`a.episodes.byProject`): **Agora 12** (`corrected` 6, `open` 3, `clean` 2, `unmatched` 1);
    **Manhwara 31** (`clean` 16, `unmatched` 9, `corrected` 2, `ambiguous` 2, `open` 1, `deferred` 1);
    **house-style 1** (`unmatched` 1).
  - By contributor span (`a.episodes.byCli`): `agy` **26** (`clean` 12, `corrected` 7, `open` 3,
    `ambiguous` 2, `unmatched` 2), `claude` **15** (`unmatched` 9, `clean` 4, `open` 1, `deferred` 1),
    `mixed` **2** (`clean` 1, `corrected` 1), `ambiguous` **1** (`clean` 1).
- **Finders across all 106 `fix`/`rework` commits (`a.rowsSummary.byFinder`; Agora 63, Manhwara 26,
  house-style 17; Claude 30, `agy` 73, `both` 3):** **47** `carriedOver` (44.3%), **11** `unclear`
  (10.4%) — **58 of 106 (54.7%) have no observed or stated finder**. Known/conflicting finders:
  `observed|check` **20**, `observed|review` **8**, `conflict|gate|review` **5**, `observed|owner` **3**,
  `both|check|check` **3**, `stated|check` **2**, plus 7 singletons (`stated|gate`, `stated|several`,
  `stated|review`, `conflict|check|review`, `conflict|owner|review`, `observed|ownerWide`,
  `conflict|owner|check`).

#### 2. Matched vs unmatched strata (`topup-ab-compare-newer.json` `a.matchedTotals`, `a.matched`, `a.unmatched`)

**15** strata contain both CLIs and **11** are unmatched (`a.unmatchedSummary`: **4** Agora `agy`-only
strata = 33 sessions / 52 msgs, led by `Agora|2026-12-H2|coding` with 17 sessions / 26 msgs / 18 commits
/ 9 fix-or-rework / 2 strict defects; **7** Claude-only strata = 37 sessions / 106 msgs across
`house-style` [carry 19 sessions, checks 7], `Specs` [10], and `Manhwara` [checks 1]).

| Metric (`a.matchedTotals`, 15 matched strata) | Claude Code (`newer`) | `agy` (`newer`) | Notes |
|---|---:|---:|---|
| Sessions / owner msgs / showings / joined commits | 337 / 783 / 194 / 580 | 221 / 513 / 126 / 281 | Unbalanced stratum weights (see below) |
| `defectStrictRate` (95% CI) | **1.7%** (13/783; 1.0–2.8%) | **3.1%** (16/513; 1.9–5.0%) | Overlapping 95% CIs |
| `defectWideRate` (95% CI) | **5.2%** (41/783; 3.9–7.0%) | **4.3%** (22/513; 2.8–6.4%) | Overlapping 95% CIs. The blind sample rules out treating this as an upper bound on corrections (see A.3). |
| `showingDefectStrictRate` / `showingDefectWideRate` | 1.5% (3/194) / 4.6% (9/194) | 4.8% (6/126) / 7.1% (9/126) | `showingNext`: Claude 105 `none`, `agy` 26 `none` |
| `fixOrReworkRate` (95% CI) | **4.8%** (28/580; 3.4–6.9%) | **22.8%** (64/281; 18.3–28.0%) | Driven by Agora (`52/133` in `agy`) |
| `ownerFoundAnyRate` (strict) / `WideRate` | 3.6% (1/28; 0.6–17.7%) / 3.6% (1/28) | 4.7% (3/64; 1.6–12.9%) / 6.3% (4/64; 2.5–15.0%) | Too few to compare (9/28 & 33/64 `carriedOver`) |

- **Stratum-weight caution:** Even inside the 15 matched strata, project mix is heavily skewed —
  `Agora|2026-12-H1|coding` holds **2** Claude sessions (3 commits, 1 fix/rework) vs **107** `agy`
  sessions (133 commits, 52 fix/rework = 39.1%), while `Manhwara|2026-12-H1|carry` holds **139** Claude
  sessions (243 commits, 7 fix/rework = 2.9%) vs **2** `agy` sessions (4 commits, 0 fix/rework).
- **Single balanced coding stratum (`Manhwara|2026-12-H1|coding`):** Claude **40** sessions / 87 msgs /
  71 commits vs `agy` **38** sessions / 95 msgs / 59 commits: `defectStrictRate` **2.3%** (2/87;
  0.6–8.0%) vs **3.2%** (3/95; 1.1–8.9%), `defectWideRate` **5.7%** (5/87; 2.5–12.8%) vs **3.2%**
  (3/95; 1.1–8.9%), `fixOrReworkRate` **8.5%** (6/71; 3.9–17.2%) vs **13.6%** (8/59; 7.0–24.5%) — all
  with overlapping 95% CIs.
- **Short approvals split (`topup-ab-claude/agy-newer.json`, all window-A strata):** Claude **424** =
  `resume` **308** (72.6%), `answer` **64** (15.1%), `signoff` **29** (6.8%), `continue` **23** (5.4%);
  `agy` **292** = `resume` **217** (74.3%), `answer` **33** (11.3%), `continue` **23** (7.9%), `signoff`
  **19** (6.5%). Confirms B11's note that ~73–74% of short approvals are session-opening resumes rather
  than sign-offs.

#### 3. Blind message sample (`topup-labels-newer.json`, 160 messages labelled blind by Codex at `9cd7994`)

- **Sampled baseline *other* (60 per CLI, combining `other` + `other_wide`; `sampledFrom.other`: Claude
  392, `agy` 203):**
  - **Claude (60 = 56 `other` + 4 `other_wide`):** **11/60** `corrections` (*computed* **18.3%**, 95% CI
    10.6–29.9%: 9/56 `other` + 2/4 `other_wide`), **1/60** `re_explaining` (combined friction **12/60 =
    20.0%**, CI 11.8–31.8%), **15/60** `decisions` (25.0%), **5/60** `approvals` (8.3%), **3/60**
    `waiting` (5.0%), **25/60** `other` (41.7%).
  - **`agy` (60 = 57 `other` + 3 `other_wide`):** **18/60** `corrections` (*computed* **30.0%**, 95% CI
    19.9–42.5%: 16/57 `other` + 2/3 `other_wide`), **2/60** `re_explaining` (combined friction **20/60 =
    33.3%**, CI 22.7–45.9%), **6/60** `decisions` (10.0%), **3/60** `approvals` (5.0%), **5/60**
    `waiting` (8.3%), **26/60** `other` (43.3%).
  - **Why `defectWideRate` is not an upper bound:** Auto label `other` means neither strict nor wide,
    yet Codex labelled **9/56** `other` messages in Claude and **16/57** in `agy` as corrections. Over
    the whole window's *other* pool (*computed*: 392 Claude and 203 `agy` messages, at 11/60 and 18/60),
    that projects to about **72 (42–117)** and **61 (40–86)** corrections, whereas `wide` counts **45**
    and **26** messages across all window-A strata (strict included). A correction need not be a product
    defect (labels include criticism of delivered work or process in questions/mixed replies), so this
    gives no true defect rate or validated upper bound on defects. The filters missed most corrections
    in the sampled *other* messages (9/11 and 16/18). The share missed across all messages is unknown.
    **Stage 3b must not rank
    the CLIs or judge S9's *owner's corrections* on these transcript rates** (CIs also overlap between CLIs).
- **Sampled short approvals (20 per CLI; `sampledFrom.shortApprovals`: Claude 424, `agy` 292):**
  Claude **17/20** `resume` (16/16 auto-`resume`, 1/2 `answer`) and **3/20** `approvals` (2/2 `signoff`,
  1/2 `answer`); `agy` **18/20** `resume` (16/16 auto-`resume`, 2/2 `continue`) and **2/20** `approvals`
  (1/1 `signoff`, 1/1 `answer`). Text alone cannot separate a fresh-session start from a proceed
  decision, so samples cannot validate the session boundary.

---

### Top-up B. Refusals, opening overhead, first reads, and rule opportunities (O2–4, N2, N5)

All counts below cover window **B** (from `2026-11-28` UTC) on `newer` (`topup-ab-compare-newer.json`
`b`: Claude **421** sessions [420 with recorded opening context / `rule11`], `agy` **267** sessions).

#### 1. Shell-guard vs Git refusals and blind refusal sample (`b.*.guard`, `b.*.git`, `topup-labels-newer.json`)

- **B7 correction:** the 104/129 historical false refusals in S6/B7 were the retired fault-run Stop hook
  (`reviews/whole-2026-11-28/step1.md:75,143`). `shell-guard.mjs` began on 2026-12-01 (`3e01ad9`;
  checked against git blob `bf18afecd029`).
- **Guard refusals:**
  - Claude: **431** (`sedInPlace` 197, `inlinePythonWrite` 154, `inlineNodeWrite` 52, `tailFollow` 23,
    `commitEditmsg` 5; target: `unclear` 214, `repo` 165, `none` 28, `scratch` 13, `mixed` 11; next
    action: `editor` 352, `scriptFile` 46, `other` 18, `shellWrite` 13, `refusedAgain` 2; `todayRefuses`
    **431/431 = 100%**, CI 99.1–100%).
  - `agy`: **5** (`inlineNodeWrite` 3, `sedInPlace` 1, `tailFollow` 1; target: `repo` 2, `unclear` 2,
    `none` 1; next: `editor` 4, `other` 1; `todayRefuses` **5/5 = 100%**, CI 56.6–100%).
  - Other hook refusals / owner declined / CLI denied / invalid: Claude **0 / 6 / 9 / 2**; `agy`
    **1 / 0 / 2 / 1**.
- **Git hook refusals (committed A/B at `013994c`):**
  - Claude: **387** (`statusBudget` **281** [72.6%], `subjectLength` 68, `trailers` 17, `noBody` 9,
    `rule4Text` 8, `faultNumbers` 3, `toolProof` 2, `planted` 1, `secondLine` 1, `carryRecord` 1;
    mended by `content` 265, `messageOnly` 121, `noneSeen` 1). **300 of 387 (77.5%, CI 73.1–81.4%)**
    had `notFlaggedAsError` because chained/piped commits hid exit status from Stage 2 — only **87** of
    these 387 were flagged as errors. *(Do not equate this 387 with B7's 391: Stage 2's 391 spans all
    time on `newer` and counted flagged errors only, ~300 of them before 11-28; neither is the all-time
    total.)*
  - `agy`: **78** (`statusBudget` **69** [88.5%], `rule4Text` 8, `noBody` 3 [reasons can co-occur];
    mended by `content` 73, `messageOnly` 3, `noneSeen` 2). **11 of 78 (14.1%, CI 8.1–23.5%)** had
    `notFlaggedAsError`.
  - *Caution:* the two CLIs write files and shell commands differently, so raw refusal counts alone do
    not measure which works better.
- **Blind refusal sample (`topup-labels-newer.json`, 80 refusals labelled blind by Codex at `9cd7994`;
  `sampledFrom.refusals`: Claude 819 [431 guard + 388 git, +1 git refusal after `013994c`], `agy` 83
  [5 guard + 78 git]):** **0 false refusals identified across all 80.**
  - Claude: **24/24** guard justified (100%, CI 86.2–100%), **16/16** git justified (100%, CI
    80.6–100%); combined **40/40** (*computed* 100%, CI 91.2–100%).
  - `agy`: **3/3** guard justified (100%, CI 43.9–100%), **35/37** git justified (94.6%, CI
    82.3–98.5%) and **2/37** `unclear` (5.4%, CI 1.5–17.7% — two rule 4 refusals whose concealed text
    could not be verified); combined **38/40** justified (*computed* 95.0%, CI 83.5–98.6%).
  - Repeated attempts count separately; prohibited commands counted as justified even in apparent probes.

#### 2. Opening overhead and first reads (`b.*.opening`, `b.*.firstReads`)

- **Claude opening parts (medians in chars, n=412–420):** `toolSchemas` **65,839** (p90 84,992),
  `instructions` **19,611** (p90 20,139), `skills` **18,483** (p90 20,197), `system` **10,508** (p90
  11,582), `toolNames` **7,454** (p90 8,845), `mcp` **7,070** (p90 7,806), `agents` **4,597** (p90
  4,597). Sum of medians = **133,562 chars** (~33.4k est. tokens at ÷4), against a measured median
  `openingContext` of **48,476 tokens** — about a third is in no recorded part, so repo `instructions`
  are ~14.7% of **recorded opening characters** only. Moreover, `skills`, `mcp` and `agents` (~30.2k
  chars together) come partly from plugins and connectors the owner can turn off, not solely the
  harness's own baseline.
- **`agy` opening parts:** **0** recorded (`null`, never 0 — `agy` does not log opening components).
- **First reads before first edit/write/commit (`firstReads`; `truncated: 0` in both CLIs):**
  - Claude: `reachedWork` **408/420** (97.1%), `openingContext` median **48,476** tokens (p90 54,536) →
    `contextAtWork` median **92,479** (p90 147,724), reading median **74,921** chars (~**18,730** est.
    tokens; p90 194,549). Largest classes by total chars: `code` 20.78M (3,204 reads / 364 sessions),
    `mixed` 6.33M (1,029 / 358), `status` 3.69M (633 / 347), `otherDoc` 2.97M (261 / 105), `listing`
    1.99M (583 / 259).
  - `agy`: `reachedWork` **254/267** (95.1%), `openingContext` median **14,168** tokens (p90 15,816) →
    `contextAtWork` median **118,950** (p90 172,335), reading median **243,042** chars (~**60,761** est.
    tokens; p90 408,870). Largest classes by total chars: `code` 43.99M (5,151 reads / 242 sessions),
    `status` 5.67M (486 / 264), `manifest` 4.62M (586 / 224), `review` 2.30M (183 / 38), `development`
    1.95M (319 / 138).

#### 3. Rule opportunities and evidence (`b.*.rule7`, `rule9`, `rule11`, `b.rule14`, `b.stillness`)

| Rule (window B) | Scope / denominator | Evidence measured | Key caution |
|---|---|---|---|
| **Rule 7** (subagent on wide search) | Claude **465** runs (med 9 files, p90 21); `agy` **203** (med 8, p90 15) | With subagent: Claude **2/465 (0.4%**, CI 0.1–1.6%); `agy` **5/203 (2.5%**, CI 1.1–5.6%) | CLI instructions may discourage subagents; cause *unclear* |
| **Rule 9** (done on showing after commit) | Claude **212** showings; `agy` **96** showings | Claude: pushed 210 (99.1%), steps 189 (89.2%), status 170 (80.2%), tests 114 (53.8%), **all four 75 (35.4%**, CI 29.3–42.0%). `agy`: status 96 (100%), pushed 94 (97.9%), steps 81 (84.4%), tests 36 (37.5%), **all four 32 (33.3%**, CI 24.7–43.2%) | Backgrounded/`pending` or manual checks do not count as `testsPassed` |
| **Rule 11** (150k handover / +50k returns) | Claude **420** sessions; `agy` **267** sessions | All sessions: med end Claude **153,376** / `agy` **167,468**; `grownReturns` 354 / 240. Past 150k: Claude **225/420 (53.6%**, CI 48.8–58.3%), warned 207 (49.3%), `statusAfter` 154/225 (68.4%), med 9 calls after (p90 17); `agy` **215/267 (80.5%**, CI 75.4–84.8%), warned 208 (77.9%), `statusAfter` 206/215 (95.8%), med 9 calls after (p90 24) | `grownReturns` does not tell whether subject changed |
| **Rule 14** (merged `byHash`, UI file added) | **33** commits (Agora 12, Manhwara 21; 18 Claude, 14 `agy`, 1 `both` overlap) | `ownPartsRun` **12/33 (36.4%**, CI 22.2–53.4%; `unknownRun: 1`), `ownPartsListed` **15/33 (45.5%**, CI 29.8–62.0%), `both` 10, `anyEvidence` **17/33 (51.5%**, CI 35.2–67.5% — Agora **11/12**, Manhwara **6/21**), `neither` 16 | `ambiguousOverlap: 1` excluded from `joined`/`ownPartsRun` |
| **Stillness** (deduped, UI style/script commit) | **258** commits (Agora 102, Manhwara 156) | Added non-`none` motion: **44/258 (17.1%**, CI 13.0–22.1%) — Agora **40/102 (39.2%**, CI 30.3–48.9%), Manhwara **4/156 (2.6%**, CI 1.0–6.4%). `stillMessages`: Claude 8, `agy` 1 | Added motion is a candidate only, not a proven breach |

---

### Top-up C. Project runners, reachability, inputs, and recovery pointers (N4, C-T2)

Static inventory across all 7 projects (`topup-runners.json`, **0** `unresolved` sites across every root)
paired with observed non-refused runner requests since window B on `newer` (`topup-ab-claude-newer.json`
and `topup-ab-agy-newer.json` `runners`; house-style also logged Claude `node.test` 57, `node.run` 3,
`cargo.build` 1 and `agy` `node.test` 33):

| Project (head) | Candidate check files (`reach / man / prose / unlinked`) | Declared roots (files reached) | Kit inputs (`pinned / live`) | Compiler/lint `flags` | `recovery` pointers (`rec / upd`) | Observed requests (`newer`, window B: Claude / `agy`) |
|---|---|---|---|---|---|---|
| **Agora** (`9f0248723a`) | **13** (`13 / 0 / 0 / 0`) | `npm.test` (15), `node.run` (15), `npm.test:pw` (11) | `npm.test`/`node.run`: **2 / 6**; `pw`: **0 / 3** | none | **16** (`10 / 6`) | Claude: 0; `agy`: `node.run` 222, `playwright` 161 |
| **Manhwara** (`8d2ab7ef48`) | **315** (`48 / 63 / 146 / 58`) | `gradle.build` (42), `jvmTest` (34), `testAndroidHostTest` (34), `lintDebug` (0), `instrument` (0), `npm.check` (3), `npm.build` (4), `npm.test` (6) | `npm.check`/`build`: **1 / 0**; others 0/0 | **12** (Gradle + TS strict) | **15** (`12 / 3`) | Claude: `node.manual` **571**, `npm.build` 236, `playwright` 161, `npm.test` 131, `npm.check` 71, `gradle.build` 52, `jvmTest` 28, `test` 9, `androidHostTest` 9; `agy`: `node.manual` **98**, `npm.build` 51, `gradle.build` 22, `jvmTest` 17, `test` 12, `npm.test` 9, `npm.check` 8, `androidHostTest` 6, `lintDebug` 2, `playwright` 2 |
| **Novara** (`28722050e4`) | **10** (`10 / 0 / 0 / 0`) | `pytest` (10) | 0 / 0 | none | **6** (`5 / 1`) | 0 / 0 (`older` gap) |
| **Prospera** (`d1cd8e7eaf`) | **47** (`47 / 0 / 0 / 0`) | `assembleDebug` (0), `testDebugUnitTest` (32), `lintDebug` (0), `instrument` (15) | 0 / 0 | none | **7** (`3 / 4`) | 0 / 0 (`older` gap) |
| **Sonora** (`e60d8cf154`) | **74** (`74 / 0 / 0 / 0`) | `assembleDebug` (0), `testDebugUnitTest` (69), `lintDebug` (0), `instrument` (5) | 0 / 0 | none | **8** (`3 / 5`) | 0 / 0 (`older` gap) |
| **Ventura** (`b1fe25f322`) | **81** (`81 / 0 / 0 / 0`) | `assembleDebug` (0), `testDebugUnitTest` (81), `assembleInspect` (0), `lintDebug` (0), `instrument` (0) | 0 / 0 | none | **3** (`3 / 0`) | 0 / 0 (`older` gap) |
| **Vocara** (`316c557302`) | **33** (`33 / 0 / 0 / 0`) | `cargo.build` (0), `cargo.test` (33), `cargo.clippy` (0), `cargo.fmt` (0) | 0 / 0 | **1** (`denyWarnings`) | **3** (`3 / 0`) | 0 / 0 (`older` gap) |

- **Key readings:**
  1. **Cross-stack reachability resolves B8's JS-only blind spot:** 6 of 7 projects have **100%**
     reachable test files across Python, Kotlin/Gradle, Rust and JS. Only **Manhwara** carries a large
     unlinked/prose/manual tail (**267 of 315** files = 84.8% outside any declared runner: 63 manual,
     146 prose, 58 unlinked), and `node.manual` is its single most observed command (571 Claude, 98 `agy`).
     *Reach is static:* "100% reachable" means a declared command leads to the file, not that it ran
     (Prospera's 15 and Sonora's 5 instrumented files require a device or emulator).
  2. **Live sibling coupling in Agora:** Agora's runners read **6 live** references into sibling
     `house-style` (`checks/tokens.mjs` ×1, `checks/align.mjs` ×5 across `tests/run.mjs` and
     `screen3/4/5` specs) alongside 2 pinned kit copies (`ui/house-kit/tools/serve.mjs`,
     `closing-layout.mjs`). Manhwara pins 1 (`web/house-kit/tools/closing-layout.mjs`) and has 0 live.
  3. **Recovery/update inventory (58 pointers):** present in all 7 projects (3–16 per repo) as starting
     pointers for 3b; keyword hits can match UI state restoration as well as data recovery, so 3b reads
     the assertions.

---

### Top-up D. Gate history bounds, miss causes, and recurrence opportunity samples (N1, C-T3)

From `data/topup-history.json` (house-style through `835cacc805`; `gates.baseline` reconciles all five
B8 raw totals: 456 reports, 17,997 ran, 17,802 caught, 125 missed, 34 not run).

- **Expanded report population and bounds:**
  - `gates.extra`: **89** additional reports (`"N faults ran"` and split H5) totalling 2,169 ran, 2,148
    caught, 4 missed, 5 not run; `gates.zero`: **156** zero-ran reports.
  - `gates.rows`: **389** nonzero rows total (**354** `plain`, **34** `faults`, **1** `split`).
  - `gates.excluded`: **25** identified restatements removed (**9,251** ran, 9,183 caught, 38 missed,
    4 not run: 15 `tag` recaps, 9 `earlier` named citations, 1 `summary` `da1072e`).
  - **Retained ceiling for the reports the parser reads (`gates.upper`):** **364** reports, **10,915**
    ran, **10,767** caught, **91** missed, **35** not run. *(Ceiling for parser-read reports only, per
    the contract — not for all runs ever executed. Of the 364 retained rows, 241 carry an unverified `possiblePrior` tuple
    matching an earlier row [3,995 ran], leaving 123 unique-tuple rows [6,920 ran]; 10 retained rows
    [+3 excluded] have non-zero `residual` counts where `caught + missed + notRun ≠ ran`, which Stage 3b
    should check before quoting exact sums.)*
  - **Conservative floor (`gates.anchors`):** **5** distinct read-back runs (`2ab5e3e0f3.1` H5 1,156 ran
    / 28,366 s; `8ec36095c0.2` H7 D 45 / 1,560 s; `d50a8058c1.1` H8 themes 84 / 2,644 s; `00a5fb77cc.1`
    H8 tag 263 / 9,638 s; `5581276ddd.1` H9 297 / 16,440 s) = **1,845** ran, **1,839** caught, **3**
    missed, **3** not run.
  - **Time bounds (`gates.time`):** `anchorSeconds` = **58,648 s (16.3 h)** for those 5 anchors alone;
    `timedReportSeconds` = **183,057 s (50.8 h)** across 144 timed retained rows (may double-count
    overlapping reports); **220** retained rows are `untimed`, so `upperSeconds` is **`null`**.
    (`suiteTimes`: 1 explicit clean pass recorded — `2ab5e3e0f3` `layers` 68 s.)
- **Miss commits and candidate causes (`gates.misses`, 61 commits: 125 raw / 91 retained misses; flags:
  12 `lowMemoryOrTimeout`, 36 `testChange`, 42 `faultChange`):**
  - `unclear`: **48** commits (73 raw / 77 retained)
  - `weakCheck`: **6** commits (9 raw / 9 retained: `2fb8f8e5c7`, `86ee80d68d`, `d50a8058c1`,
    `55541f31ec`, `26e10d9cda`, `5581276ddd`)
  - `restatement`: **4** commits (38 raw / 0 retained: `c89cf68ac2`, `da1072e598`, `a09f0eb1b7`,
    `b39da9a593`)
  - `faultSpec`: **2** commits (3 raw / 3 retained: `d39e72d1d5`, `5df975cc5f`)
  - `mixed`: **1** commit (2 raw / 2 retained: `e85318fd3b` — clean-suite slowdown + weak checks)
  - Neither a planted miss nor an accompanying code edit proves a real defect was prevented; 3b reads
    the diffs.
- **Later-opportunity recurrence samples (`samples`, up to 3 touching commits queued for 3b):**
  - **Lifted lesson #131** (`DEVELOPMENT.md` diff-only check rule): `exposed` across all 7 projects —
    Manhwara **173** touches (from `6034047e8a`), Agora **13** (`efdf7d95d3`), and **1** touch each in
    Novara (`8a3efd890d`), Prospera (`5e7d648446`), Sonora (`5b6155aa98`), Ventura (`083a9ba4ec`),
    Vocara (`94dfc23c4a`).
  - **Dropped proposal** (`04bbeac8ed`, fault selection): `exposed` in house-style (**133** touches).
  - **Gate repair `e85318fd3b` (`gateTiming`):** `exposed` in house-style (**33** touches), Agora (**27**,
    from `7fe2bf446e`), and Manhwara (**22**, from `c84fd2aebc`).
  - **Gate repair `5581276ddd` (`gateMore`):** **`unexposed`** in house-style (**0** touches before
    `835cacc805`).
  - A later touch is an opportunity to inspect in 3b, not evidence of recurrence.

---

### What the top-up still cannot tell (carried into Stage 3b)

1. **`older` device absent (`DEVICES.md` § `older`):** 5 H0 projects have 0 A/B sessions and 0 observed
   runner invocations, and 142 of 1,090 window-A commits remain unmatched on `newer`.
2. **Model/Agora attribution remains open:** matched strata have asymmetric project weights (Agora is
   almost entirely `agy`, Manhwara carry almost entirely Claude), pooled strict defect CIs overlap
   (1.7% vs 3.1%), the one balanced coding stratum (`Manhwara|2026-12-H1|coding`) has overlapping CIs on
   every metric, and owner-found commits are too sparse (1/28 vs 3–4/64) with 54.7% of all 106
   `fix`/`rework` commits `carriedOver` or `unclear`.
3. **Proxy boundaries requiring manual diff/test reads in 3b:** `testsPassed` undercounts backgrounded
   or non-standard runs; `stillness` motion additions are candidates only; `recovery` pointers and
   `samples` later touches require reading code/tests; `topup-history.json` cannot by itself tell how
   many planted-fault misses prevented real project defects; and blind message labels cannot validate the
   session boundary for short `go` prompts.
