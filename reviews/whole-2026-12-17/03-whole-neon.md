# Stage 3a — Blind whole view (Neon / `agy`)

Written 2026-12-18 blind by Neon (`gemini-4-neon-high`, `agy`), without reading `03-whole-opus.md` or
`03-whole-codex.md`. Follows `00-process.md`, `01-scope.md` (including the 12-17 and 12-18 owner
additions), and `02-evidence.md`. Every factual claim distinguishes *read* (with pointer) from
*inferred*; self-assessments and priors are explicitly declared. Rule 4 clean: aggregates and
repo-relative pointers only.

---

## 1. Clean-sheet sketch (biggest picture, written before re-reading the current structure)

Start from the real constraints, not from `house-style`'s existing files: **one solo owner** who uses
**seven personal apps** (four web/desktop UIs: Agora, Manhwara, Novara, Vocara; three Android Compose
apps: Prospera, Sonora, Ventura) across **two Windows devices** (one newer, one older/low-RAM) and a
phone, built with **three fixed-price AI subscriptions** (Claude Pro / `claude`, Gemini Pro / `agy`,
ChatGPT Plus / `codex`). The scarcest resource is **the owner's attention and correction time**, then
**plan quota**, with **check latency as a hard ceiling** (`01-scope.md`, § Decisions 1).

If setting this whole software-making system up from nothing today:

1. **Product-first operating loop (quality at creation, not post-hoc audits).**
   - Every feature/fix follows one short loop: concise acceptance spec (plus live prototype for UI) ->
     owner approves once -> agent implements + runs fast deterministic checks + real-browser/emulator
     visual verification -> **independent verification** (fresh-context subagent for routine work;
     second model for UI or high-risk changes) -> owner tries it once.
   - No periodic manual cleanup ceremony (`HEALTH.md`) substituting for build-time gates: architectural
     boundaries, static analysers, UI-token/motion rules, and dead-file checks run automatically in a
     single fast command per project.
2. **One central platform, referenced/installed — never hand-copied into seven repos.**
   - Shared engineering tools (secret/PII scanner, repo/manifest checks, UI conformance linter, device
     doctor, visual diff runner) live as **one central CLI** (`house`) invoked by thin 3-line shims or
     project configs (`house.json`). Zero duplicated bash hooks across seven repositories.
   - Shared UI foundations are **versioned packages** (local git/npm package for web; Gradle
     module/composite package for Android when Android resumes), upgraded by bumping one pin + running
     one update command, never by copy-pasting directories and filling out multi-step carry briefs.
   - **What deserves a central package besides frontend CSS/components:** (a) the unified CLI/hook
     runner itself; (b) a shared browser/Android visual-and-behavior verification harness; (c) core web
     app-shell runtime primitives (theme tokens, layer/focus stack, history/scroll restoration); (d) an
     Android Compose design-token + settings/sheet foundation (designed now, built only when Android
     work resumes); (e) a project scaffolder (`house init <stack>`) replacing prose bootstrap prompts.
   - **On the web UI kit itself:** for four solo apps, a bespoke zero-dependency component library plus
     custom configurator plus custom mutation-testing framework is an oversized platform tax. From
     nothing, either style battle-tested headless/accessible primitives with a **thin shared token &
     layout CSS layer** (~300–500 lines + small helpers), or keep a custom kit strictly minimal
     (tokens + layout + the 8–12 highest-reuse controls) with no configurator or multi-hour mutation
     harness.
3. **Layered, minimal, CLI-neutral instructions (replace always-loaded prose with tools + Skills).**
   - **Layer 1 — Always-loaded contract (`AGENTS.md`, ≤ 60 lines):** purpose, stack, build/test
     commands, and only the 5–8 non-enforceable judgment rules. One file read by all three CLIs.
   - **Layer 2 — On-demand Skills / playbooks:** spec writing, prototyping, releases, migrations, and
     reviews live centrally as native Skills loaded *only* when invoked — never eating every turn's
     context.
   - **Layer 3 — Lean state, not a commit-by-commit diary:** git log holds history (no parallel
     `§ Done` diary); a tiny `NOW.md` (≤ 30 lines) updates only at session/task boundaries, never on
     every commit; machine-checked project structure replaces hand-synced prose manifests where
     possible.
4. **Fast, tiered verification (seconds on commit, visual checks before delivery, targeted mutation).**
   - Pre-commit runs in < 3 s via one compiled/Node binary (never forked Git Bash pipelines on Windows)
     and checks only near-zero-false-positive invariants (secrets/PII/device paths, formatting/lint on
     staged files, build-time UI/policy rules).
   - UI changes must pass automated visual/DOM/motion/token conformance checks *and* fresh-eye visual
     inspection before the owner sees them.
   - Mutation/fault testing runs selectively when authoring new test suites or on-demand/release
     sweeps on the capable machine — never as a multi-hour serial gate blocking routine work or
     crashing on low-RAM hardware.
5. **Role- and effort-based multi-CLI routing (preserve cache, split roles cheaply first).**
   - Keep one coherent session per task to protect prompt cache; use deterministic scripts for
     mechanical work, lower effort for routine coding, frontier-high for design/hard bugs, fresh
     subagents inside one CLI for wide search/review, and cross-model review only at high-leverage
     boundaries (specs, UI delivery, risky changes) or quota overflow.
   - Drop or sideline any provider that does not earn its subscription cost in measured quality, speed,
     or quota headroom.
6. **Zero-friction two-device & Windows hygiene.**
   - One runtime (Node or compiled Rust) for all house tooling — zero Git Bash/PowerShell impedance
     mismatch. One `house doctor --fix` command keeps toolchains, pins, hooks, and CLI settings aligned
     across devices. Heavy runners auto-throttle by free RAM.
7. **Continuous, closed-loop upkeep (prevent another big restructure).**
   - A repeated mistake fixes its mechanism (linter, package, or deleted rule) immediately rather than
     queuing in a prose backlog. Hard size budgets cap always-loaded docs; a fast periodic `house
     report` surfaces drift, hook false positives, doc growth, and owner-caught regressions in weeks,
     not months.
8. **Owner-level outer loop (beyond repos):** portfolio budget (platform vs app hours), zero-setup
   visual review bundles for the owner, clean real-use bug capture and app delivery/backup to the
   owner's devices, and quota-window orchestration across the three paid plans.

### Clean-sheet vs. current structure — every difference as gap or reason

| Dimension | Clean-sheet design | Current structure (*read*) | Classification |
|---|---|---|---|
| **Shared distribution** | Referenced central CLI + versioned packages | Word-for-word file copies (`kit/copy-kit.sh`, `.claude/`, `.agents/`, `.githooks/`, `templates/AGENTS.md:7–15`) synced via `CARRY.md` & `check-shared.sh` | **Structural gap** (drives 344 carry commits, 7/7 drift on every edit) |
| **Web UI kit scope** | Thin token layer + headless primitives (or minimal core) | 9,790 L bespoke web kit + configurator + 16,123 L tests + 2,059 faults + 127 KB `INTERFACE.md` | **Gap + owner preference to revisit** (platform consumes >50% of studio hours) |
| **Always-loaded docs** | ≤ 60-line `AGENTS.md` + on-demand Skills | 266-line / 19.5 KB `templates/AGENTS.md` (over Claude 200-L guide, 56–62% Codex cap) + 45 KB root prompts; 0 Skills | **Structural gap** (token tax + adherence drop) |
| **State & history** | Git log for history; lean handoff updated only at seams | `STATUS.md` touched in 82–97% of commits in 5/8 repos; 36% of all commits `STATUS.md`-only; 44 KB in `house-style` | **Structural gap** (high churn, seam loss) |
| **Verification pyramid** | Fast creation-time app/UI gates + targeted mutation | 2.49× mutation-tested kit (4.6 h H9 gate; 140 h bg wait) vs 0/6 app `HEALTH.md` runs, 270 ad-hoc Manhwara scripts, unguarded Agora UI rules | **Structural gap + owner preference to revisit** |
| **Independent review** | Fresh subagent or cross-model review before owner sees UI | Single-model direct-to-`main` (11-30 decision); subagents 0.066/session Claude, 0.185 `agy` | **Gap + owner preference to revisit** (Agora 6.3% friction, 83 audit/trim commits) |
| **Model & effort routing** | Role + effort table; scripts for mechanical work | 99.0% `opus-5-5` (Claude), 99.2% `gemini-4-neon-high` (`agy`); 0 Codex production routing | **Structural gap** (burns frontier-high quota on routine/carry work) |
| **Cross-CLI & Windows plumbing** | One Node/Rust hook binary across all 3 CLIs | Git Bash hooks + Node scripts + `.agents/hooks/agy.mjs` (`findBash`) + 0 hooks on Codex | **Structural gap** (8.4% `agy` shell errors, 424 Claude guard refusals, Codex unguarded) |
| **Self-improvement** | Immediate mechanism fix + automated `house report` | `LESSONS.md § Open` -> batch `COLLECT.md` (3.4% immediate yield; 9.6 d wait) + manual `HEALTH.md` (1/7 repos) | **Structural gap** (11-28 review regrew within 3 weeks) |
| **Private single-owner repos** | Committed reduced fixtures, no secrets/device paths | Rule 4 private-repo discipline + `pre-commit` scanner | **Keep (valid reason):** multi-device portability and leak safety remain essential |
| **Plain HTML local prototypes** | Local static preview/diff pages | Plain HTML prototypes & `compare.mjs` (rule 4) | **Keep (valid reason):** zero hosting overhead, versioned in git, works offline |

---

## 2. Ten structural problems across the whole system

**Unifying root cause (*inferred*):** The system enforces *process ceremony* in copied files and long
prose rather than enforcing *product invariants* in shared packages and fast tools. Each problem
below is a facet of that inversion.

### P1. Platform gravity: `house-style` consumes more effort than the apps it serves (S1, S7, S14)
- **Read:** On `newer`, `house-style` consumed **274.3 h** of active session time (**51.4%** of all
  533.8 h across Claude 469.7 h + `agy` 64.1 h) and **3,411.8M** context tokens (**43.3%** of
  7,872.7M) — exceeding `Manhwara` (208.3 h) and `Agora` (40.6 h) *combined* (248.9 h)
  (`02-evidence.md` B6; `data/transcripts-claude-newer.json`, `data/transcripts-agy-newer.json`).
  Across all 8 git histories, `house-style` accounts for **1,167 of 3,638 commits (32.1%)**
  (`data/git-histories.json`). Its web kit carries 9,790 lines of code, 16,123 lines of custom tests,
  3,528 lines of measurement scripts, and a 127,418-byte spec (`data/checks-and-gates.json`,
  `data/docs-and-drift.json`), yet **5 of 7** house projects remain at `H0` and the 2 on the kit are
  already behind at `H8` (`02-evidence.md` B4).
- **Inferred:** Even after the 11-28 review diagnosed this exact inversion
  (`reviews/whole-2026-11-28/step1.md:25–28, 116–122`), the system's shape kept pulling effort back
  into `house-style` because maintaining a custom web-component framework, configurator, and custom
  mutation-test infrastructure has an inherently high fixed tax for a 4-web-app solo studio.
- **Owner preference challenged:** Maintaining a bespoke zero-dependency web UI kit + configurator +
  custom fault harness (`STATUS.md:159–203`, 2026-11-13) vs shrinking to a thin shared design-token
  layer (or minimal core package) over standard primitives.

### P2. Copy-and-ceremony distribution manufactures permanent drift and a heavy carry tax (S2, S3)
- **Read:** Hooks, `AGENTS.md` shared blocks, and `kit/web/` are copied word-for-word into each repo
  (`templates/AGENTS.md:7–15`, `kit/copy-kit.sh`). Across the 8 repos, carries produced **344
  commits (9.5% of all history)**, **86 `carryFixCommits` (25.0% breakage proxy)**, and **107.1**
  estimated repo-cluster active hours (note: overstates batched H0 sync wall time; `02-evidence.md`
  B5), plus **53.6 h** Claude (11.4% of Claude house time) and **3.1 h** `agy` in `newer` transcripts
  (`02-evidence.md` B5). Carrying H7 into Manhwara alone took **65 sessions, 169 commits, ~17 h
  active**, plus ~17 follow-up sessions and 25 commits (`reviews/carry-h7-retro-2026-12-12/README.md:13–24`).
  One 12-17 edit (`DEVICES.md` check) immediately left **7 of 7** projects drifted on
  `.claude/hooks/session-start.sh` (`data/docs-and-drift.json` `driftSharedSummary`). Keeping copies
  honest now requires a 114-line procedure (`CARRY.md`), committed per-tag briefs (`docs/carry-H<n>.md`),
  `check-shared.sh`, and a `pre-commit` parser enforcing markdown close-section lines
  (`templates/githooks/pre-commit:119–120`).
- **Inferred:** Copying shared assets into 7 repositories is the direct cause of both shared-file
  drift and carry cost; `CARRY.md` and `pre-commit`'s close-check treat the symptom while preserving
  the distribution defect.

### P3. Inverted verification: multi-hour mutation gates guard the kit while apps lack creation-time gates (S4, S7)
- **Read:** `kit/web/test/` is **2.49×** the byte size of `kit/web/` (1.84 MB vs 0.74 MB), defining
  **2,318** planted faults (2,059 kit + 259 shell; `data/checks-and-gates.json`). Fault runs consumed
  **107 of 380 h** through 11-28 (`reviews/whole-2026-11-28/step1.md:15`), Claude `background` wait
  time on `newer` hit **139.8 h** (exceeding `model` 122.1 h and `tool` 112.9 h; `02-evidence.md`
  B6, B8), the single H9 gate took **4.6 h** for 297 faults (`house-style@5581276`), and **41**
  commits hit low-memory/timeout issues (11 flaky + 3 watched checks in `STATUS.md`; B8). Yet the
  ≤ 88 misses across ≤ 8,910 fault runs (`02-evidence.md` B8) predominantly caught weak assertions or
  bad fault specs rather than shipping app bugs (`reviews/whole-2026-11-28/step1.md:52–56`,
  `kit/measure/gate-misses.mjs:26–42`). By contrast, in the apps: **6 of 7** projects have **0**
  executed `HEALTH.md` passes (`data/project-quality.json` `health`); Manhwara's web UI relies on
  **270** ad-hoc JS check scripts (28 unwired, 101 named only in `.md` prose; `02-evidence.md` B8);
  and Agora's `tests/run.mjs` passed while visual, consistency, and kit-override defects went to the
  owner (P4).
- **Inferred:** Verification effort is concentrated on meta-testing the kit's own assertions instead
  of fast, high-signal gates inside the apps where owner-visible defects actually happen.
- **Owner preference challenged:** Routine multi-hour serial fault gates per tag (`AGENTS.md`, *A
  fault run is told by its numbers*, 11-20 / 12-10 / 12-13) vs targeted fault checks on newly written
  assertions plus fast functional/visual app suites.

### P4. Agora's delivery failures stem from unguarded kit/visual rules, single-model self-review, and Neon (`agy`) weaknesses (S4, S5, S10, S13)
- **Self-assessment & priors declared (Neon on Neon):** Per `00-process.md` (*Fairness & evidence
  rules*), I am Neon grading data where Neon was the primary builder of Agora. Prior graded evidence
  (`reviews/gemini-trial-2026-11-30/result.md:13–16, 92–95`) established that Neon tends to drift on
  rules lacking automated guards and over-report thin verification as proof. I anchor this analysis
  strictly in `02-evidence.md` and git logs to avoid excusing model weaknesses behind tooling gaps.
- **Read:** Agora ran almost exclusively in `agy` (`gemini-4-neon-high`: **169** sessions / 7,058
  calls vs Claude **3** sessions / 78 calls; `02-evidence.md` B6). Its history shows repeated
  build-then-fix loops (e.g. `Agora@6cabdd8` -> `4605260` -> `59b4d99` -> `fa97baa` -> `56871c0` ->
  `9f02487`; `Agora@6a6fd02` -> `e561fa6` -> `5c0a235`), **83** `auditOrTrimCommits` (**37.6%** of
  221 commits), **18** `fixCommits` (8.1%), **34** `editNotFoundErrors`, **167** reported (**171**
  actual) `.hk-` CSS overrides, **98** motion declarations (76 outside Stillness `motionNone`),
  **17** `!important`, **543** native controls (~186–190 bare without kit classes), and the highest
  owner-friction share (**6.3%** — 22 of 348 messages; `02-evidence.md` B1, B2, B3, B11). Crucially,
  `agy`'s friction rate is roughly **2×** Claude's across *all* shared projects (`Manhwara` 5.4% vs
  3.0%; `house-style` 6.0% vs 3.1%), alongside **8.4%** non-zero shell exits vs Claude's **2.4%** (B2)
  and **80.8%** of sessions crossing 150k vs Claude's **45.4%** (B10). Meanwhile, `Agora/tests/run.mjs`
  and `Agora/tests/kit-parts.mjs:28–54` only ban 25 *retrospective* H7 workaround patterns — nothing
  blocks new `.hk-` overrides, unapproved animations/transitions, bare native controls, or visual
  inconsistency across panes.
- **Inferred (split by origin, S13):** Agora's failures have three joint causes: (1) **rules/tools**
  — kit adherence and Stillness are 127 KB of prose (`interface/INTERFACE.md`) with no general static
  linter or rendered visual-consistency gate; (2) **model (Neon)** — Neon underperforms Opus 5.5 on
  unguarded frontend/kit discipline and self-verification (~2× owner friction even on shared repos,
  consistent with the 11-30 trial); (3) **workflow** — the 11-30 owner decision
  (`reviews/gemini-trial-2026-11-30/result.md:20–23`) removed independent review before `main`,
  exposing the owner directly to unverified Neon UI deliveries.
- **Owner preference challenged:** Direct-to-`main` single-model delivery without independent review
  (2026-11-30) for UI or high-risk changes.

### P5. Oversized always-loaded prose docs breach vendor limits and substitute for tools and Skills (S1, S6, S8, S12)
- **Read:** Combined house docs grew **+56.7%** from H2 to HEAD (**424,949 B / 5,889 lines** working
  tree; `interface/INTERFACE.md` grew **3.25×** to 127,418 B / 1,452 lines; `STATUS.md` +68.4% to
  43,898 B; 7 root lifecycle prompts total 45,115 B / 641 lines; `02-evidence.md` B10). Project
  `templates/AGENTS.md` is **266 lines / 19,539 B** — **33% above** Anthropic's verified 200-line
  guideline (warning of adherence loss on bloated files) and **56–62%** of Codex's 32 KiB
  `project_doc_max_bytes` cap (`02-evidence.md` B10; `02-codex-setup.md:26–29`). Mandatory start
  reads cost **18.7–25.0 KB** per project session (`data/docs-and-drift.json` `startReads`). Only
  **4 of 15** standing rules (1,899 words) are explicitly cited by tools (B7), and **226** standing
  owner-preference lines (~188 distinct outside `AGENTS.md`) are scattered across 30 files with no
  central registry (`02-evidence.md` S12). Zero CLI-native Skills exist for task-only workflows.
- **Inferred:** Adding prose paragraphs after each incident has crossed the point of diminishing
  returns: rules buried in 266-line `AGENTS.md` + 127 KB `INTERFACE.md` are silently missed (P4) while
  paying a fixed token tax every session.

### P6. Handover fragmentation, `STATUS.md` churn, and owner `go` fatigue (S8, S13)
- **Read:** **1,309 of 3,638 commits (36.0%)** across the 8 repos touch **`STATUS.md` alone**
  (`Prospera` 45.8%, `Agora` 44.3%, `house-style` 38.4%, `Manhwara` 37.8%), and `STATUS.md` is touched
  in **82.4–97.3%** of all commits in 5 of 8 repos (era caveat: earlier-era `Novara` 12.5%, `Sonora`
  44.9%; `02-evidence.md` B10, gap 5). Notably, `Agora` — created *after* the 11-28 decision to fold
  `§ Now` into work commits (`reviews/whole-2026-11-28/step1.md:145`) — still has **44.3%**
  `STATUS.md`-only commits and **97.3%** touched! Context ceilings fire constantly: **45.4%** of
  Claude sessions (498/1,098) and **80.8%** of `agy` sessions (210/260) cross 150k, producing
  **2,104** context warnings and **1,276** `/clear` handovers (`02-evidence.md` B10). Nearly half of
  all owner messages (**1,661 / 3,340 = 49.7%**, of which 1,637 are bare `short_approval` like `go`)
  are routine resumes/approvals (B11). Manhwara's H7 carry retro (`reviews/carry-h7-retro-2026-12-12/README.md:59–77`)
  found 41 of 65 sessions ended on context size (~10 min median) and identified those handover seams
  as where agreed decisions were dropped.
- **Inferred:** Claude Code's ~51k fixed opening leaves only ~99k before 150k, while low subagent
  delegation (0.066/session Claude, 0.185 `agy`; B6) pulls wide reads directly into main context. The
  resulting micro-sessions multiply `STATUS.md`-only commits, owner `go` interruptions, and seam loss.
- **Owner preference to review:** Strict 50k/150k `/clear` handover + "never `/compact`" + mandatory
  `§ Now` rewrites (`templates/AGENTS.md:125–141`) against today's context windows, prompt caching,
  and subagent isolation.

### P7. Three CLIs lack unified plumbing, role/effort routing, and Windows-native tooling (S8, S9, S10)
- **Read:**
  - *No routing or effort tiering:* **99.0%** of real Claude calls use `claude-opus-5-5` (1.0% Fable,
    <0.01% Haiku) and **99.2%** of `agy` calls use `gemini-4-neon-high` (0.1% `neon-medium`;
    `02-evidence.md` B6). Meanwhile `agy` logged **222** `/usage` checks, **9** `/logout`, and **35**
    `cli.log` quota lines (218 usage/logout in Dec; B6).
  - *Fragmented CLI adapters:* Hooks are split across Git Bash (`.claude/hooks/session-start.sh`,
    `.githooks/pre-commit`), Claude-specific Node (`.claude/hooks/shell-guard.mjs`, `context.mjs`), a
    211-line `agy` adapter (`.agents/hooks/agy.mjs` hunting for `bash.exe` via `git --exec-path`),
    and **nothing wired for Codex** (`02-codex-setup.md:33–53`, leaving Codex with no start check, no
    context warning, no shell guard, and 7 unexamined default plugins; Codex also hashes hooks for
    trust, breaking on copied-hook edits).
  - *Windows shell friction:* `bash` is not on default Windows `PATH` (`02-codex-setup.md:40–42`),
    Git Bash process starts cost ~68 ms (`STATUS.md:411–413`), and `agy` hit **8.4%** non-zero exits
    (466/5,556, incl. 60 `syntax`, 59 `gitHook`, 29 `cmdNotFound`; B2).
  - *Underused native features:* Subagents are rare (0.066/session Claude, 0.185 `agy`; B6), and
    Skills/slash-command playbooks are unused.
- **Inferred:** Adding Codex as a third CLI on top of bash/adapter copies will compound maintenance
  drift and quota waste unless all three CLIs share one Node/compiled hook binary, one `AGENTS.md` +
  Skills layout, and an explicit role/effort routing table.

### P8. Misallocated enforcement: high-friction mechanic guards vs unguarded product rules (S6)
- **Read:** Claude Code logged **424** `PreToolUse` `shell-guard` refusals (191 `sedInPlace`, 152
  `inlinePythonWrite`, 51 `inlineNodeWrite`, 24 `tailFollow`, 5 `commitEditmsg`) plus **391**
  `gitHook` rejections (`02-evidence.md` B7), and the earlier fault-run Stop hook had **80.6%** false
  positives (104/129; `reviews/whole-2026-11-28/step1.md:75`). `templates/githooks/pre-commit` enforces
  `STATUS.md` line budgets and `docs/carry-H<n>.md` headings, and `commit-msg` enforces commit prose
  style, whereas **zero** house-level hooks or build linters guard kit CSS overrides, Stillness motion
  violations, bare native controls, or stale `PROJECT_MANIFEST.md` paths (28 missing paths across 7
  repos; B4).
- **Inferred:** Guardrails were built reactively around agent *mechanics* (shell idioms, markdown
  formatting) rather than *product defects*. The 85× gap in `shell-guard` refusals (424 Claude vs 5
  `agy`) reflects Claude's heavier Bash volume (44,909 vs 5,556 calls) and POSIX editing habits, but
  post-11-28 false-positive rates remain unmeasured (Top-up Gap 2).

### P9. Batch-bound self-improvement (`LESSONS.md`, `COLLECT.md`, `HEALTH.md`) stalls and decays (S4, S11)
- **Read:** Of **147** `LESSONS.md § Open` entries since 11-05, only **5 (3.4%)** became immediate
  lasting changes; **136 (92.5%)** piled up until one pruning batch (`3e01ad9`, 12-01), yielding only
  **29 of 142 (20.4%)** resolved entries turned into lasting rules/tools while **64 (45.1%)** were
  dropped as noise/kit specifics and **27** were already held (`02-evidence.md` B9). Median wait was
  **9.6 days** (max 25.7 d); 5 remain open (median 11.1 d). Meanwhile, **10** `**For the house
  rules:**` and **83** `**For the house interface:**` entries sit uncollected in project `§ Next`
  sections (B9), and `HEALTH.md` ran in only **1 of 7** projects (`Manhwara`; B1). Most tellingly,
  the 11-28 review (`reviews/whole-2026-11-28/step1.md`) already intervened on fault overhead,
  `STATUS.md` churn, and `house-style` gravity — yet three weeks later, Agora ran 44.3% `STATUS.md`-only
  commits, H9's gate took 4.6 h, and `INTERFACE.md` reached 127 KB.
- **Inferred:** Periodic, prose-driven manual ceremonies (`COLLECT.md`, `HEALTH.md`) cannot prevent
  structural regrowth; without immediate fix-or-delete habits and automated health/drift checks, every
  big cleanup decays within weeks.

### P10. Portfolio asymmetry and two-device seams leave five projects stranded at H0 (S1, S2, S3, S8, S14)
- **Read:** **5 of 7** projects (`Novara`, `Prospera`, `Sonora`, `Ventura`, `Vocara`) remain at
  `H0 of H9`, yet each paid **19–20** carry commits (~5.7–6.5 est. hours per repo cluster; B5) for
  shared-doc/hook syncs while receiving zero kit or automated UI-check benefit. Their `concept/`
  prototypes (`Prospera` 11-05, `Vocara` 10-29) have zero parity checks against Kotlin/Rust code, all
  7 projects lack root `SPEC.md` and carry stale manifest paths (28/641, including unused 11-13
  `prototype/house-kit/` placeholders; B4), and `project-quality.json`'s check scanner saw only JS/sh
  (reporting 0 for all 5 Python/Kotlin/Rust repos; B8). On two-device sync, `DEVICES.md` (12-17)
  still leaves `older` device tasks (`transcripts-*-older.json`, statusline setup) waiting for a
  manual session there (`STATUS.md:47–52`, `STATE.md:17–18`), and distributing its hook instantly
  drifted all 7 repos (B4).
- **Inferred:** The platform over-invested in web-kit depth for 2 apps while leaving the 3 Android
  and 2 Python/Rust apps paying shared-sync overhead without stack-appropriate central tooling (shared
  Android base, cross-stack quality/build gates, reproducible `house doctor` device setup).

---

## 3. Gaps for the Stage 3a top-up and scope-widening gaps for the owner

### (a) Stage 3a one-time top-up evidence gaps (fits `01-scope.md`, scriptable from local data)

1. **Exact de-duplicated fault-run total & real-defect yield (S7, B8):** A script parsing each unique
   fault run once (removing `STATUS:` and tag restatements left in the ≤ 8,910 ceiling) and
   classifying the 57 `missCommitPointers` (real app/kit bug vs weak test assertion vs miswritten
   fault spec), plus per-suite runtimes.
2. **Current `shell-guard` & `gitHook` false-positive rate (S6, B7):** A script sampling/classifying
   the 424 Claude + 5 `agy` `PreToolUse` refusals and 391 Claude + 59 `agy` `gitHook` errors on
   `newer` into true catches vs false/friction refusals (rule-4 sanitized aggregates), updating the
   stale 11-28 figure (80.6% on the retired Stop hook).
3. **Owner-message calibration & matched-work CLI comparison (S5, S9, S13, B3, B11):** A script
   splitting `short_approval` handover `go` triggers from substantive approvals, auditing a blind
   sample of the 40.0% `other` bucket (sanitized aggregate counts), and comparing Claude vs `agy`
   friction rates on *matched* repos (`Manhwara`, `house-style`) and work kinds (`coding`, `carry`)
   plus round-delivery-to-owner-correction counts in Agora.
4. **Cross-stack project test, linter & build-gate inventory (S4, B8):** Extending
   `project-quality.json`'s JS/sh-only check scan to Kotlin (`.kt`), Python (`.py`), and Rust (`.rs`)
   across all 7 projects, distinguishing runner-wired tests from `.md`-prose-only scripts (fixing
   Manhwara's 242 `wired` overcount) and recording active compiler-warning/linter flags.
5. **Opening-context decomposition & CLI plugin/skill footprint (S1, S8, S9, S10, B10):** A script
   separating CLI harness/tool-schema/plugin tokens from repo-doc tokens (`AGENTS.md`, `§ Now`) across
   Claude Code (~50.8k), `agy` (~14.2k), and Codex (~13.5k, incl. its 7 default plugins), so Stage 4
   knows the exact token ROI of shrinking `AGENTS.md` and disabling unused plugins.
6. *(Already queued, no new script needed)* **Run scripts 3 and 5 on `older` (`DEVICES.md` § `older`)**
   to recover missing transcripts for the 5 H0 projects and Manhwara's H7 carry.

### (b) Scope-widening gaps for the owner (what S1–S14 leave out)

1. **Studio portfolio budget (platform vs. product time):** S1–S14 inspect how `house-style` works,
   but set no structural cap or decision rule preventing platform/meta-work (`house-style`, 51.4% of
   `newer` active hours) from crowding out the 7 apps, nor how H0 projects get scheduled alongside
   Manhwara and Agora.
2. **Owner review & visual-acceptance ergonomics:** S8 defers terminal juggling to Agora, but S1–S14
   omit how the owner reviews deliverables with minimal manual effort (e.g., standardized zero-setup
   visual before/after review bundles across web and Android so the owner is not manually starting
   servers or hunting UI regressions).
3. **Real-use bug capture and personal app-delivery / data-safety lifecycle:** S1–S14 stop at `git
   push`, leaving out how daily-use bugs on the owner's phone/desktop enter a round cleanly and how
   personal builds, updates, Android signing, and local user-data/SQLite migrations stay safe across
   devices.
4. **Multi-plan quota-window governance:** S9/S13 evaluate per-task model value, but S1–S14 omit
   explicit quota-cap overflow and subscription-ROI rules across rolling 5-hour/weekly limits (e.g.,
   eliminating manual `/usage` polling — 222 times in `agy` — and `/logout` juggling).
5. **Central non-UI shared foundations (design scope for Stage 4):** Confirm whether Stage 4 should
   design (not build Android code yet) central shared modules beyond the web kit: (a) a single
   cross-CLI house CLI/hook binary, (b) a shared web/Android visual-and-behavior verification harness,
   and (c) an Android Compose foundation package specification so the 3 Android apps stop drifting at
   H0.

### (c) Established owner preferences challenged (conditional pause notice, `00-process.md`)

Four standing owner preferences are directly challenged by the evidence above and require an owner
call before Stage 4 planning:
1. Bespoke copy-pasted web UI kit + configurator (`STATUS.md:159–203`, rule 14) -> P1, P2.
2. Multi-hour serial fault gates as a routine tag prerequisite (`AGENTS.md`, 11-20 / 12-10) -> P3.
3. Single-model direct-to-`main` delivery without independent review on UI/high-risk work
   (`reviews/gemini-trial-2026-11-30/result.md:20–23`) -> P4.
4. Strict 50k/150k `/clear` handovers, no `/compact`, and mandatory `§ Now` updates driving
   `STATUS.md`-only commit churn (`templates/AGENTS.md` rule 11) -> P6.
