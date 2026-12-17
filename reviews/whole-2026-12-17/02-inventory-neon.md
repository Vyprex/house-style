# Stage 2a — Evidence Inventory & Outside View (Neon, blind)

Written blind on `newer` (2026-12-17) from direct inspection of `house-style`, the seven house
projects (`Agora`, `Manhwara`, `Novara`, `Prospera`, `Sonora`, `Ventura`, `Vocara`), `Specs`, local
CLI transcripts (`~/.claude/projects/`, `~/.gemini/antigravity-cli/`), and current external
documentation. Every size below was measured locally; anything not directly verified is marked
*inferred*.

## 1. Position on `01-scope.md` § Decisions 2

**No objection.** Keeping real work as primary evidence, marking published benchmarks as one input,
and rerunning a small fixed set of past real tasks only when a model/provider changes or a watched
metric crosses a line is sound and avoids routine bake-offs. Stage 4 should keep that fixed set
tiny (e.g. 3–5 concrete repo tasks with objective pass/fail checks) so upkeep and quota cost stay
near zero.

## 2. Inventory by Scope Item (S1–S14)

| Scope | Existing data & where it lives | Rough size (measured) | Script vs read |
|---|---|---|---|
| **S1** Shape of house-style | Root prompts & docs (`README.md`, `AGENTS.md`, `STATUS.md`, `BOOTSTRAP`, `CARRY`, `COLLECT`, `HEALTH`, `KIT`, `MIGRATE`, `WRITE_SPEC`, `DEVICES`, `LESSONS*`), `templates/` (8 MD + 8 hook/config files), `interface/INTERFACE.md`, `kit/web/` | 13 root MD (~175 KB; `STATUS.md` 44 KB, `LESSONS_ARCHIVE.md` 56.6 KB); 8 template MD (~74 KB; `templates/AGENTS.md` 19.5 KB / 238 lines); `INTERFACE.md` 127.4 KB / 1,402 lines; `kit/web/` 22 files (710 KB) | **Script** sizes, session-start load, cross-refs; **Read** overlap, ownership, dead weight |
| **S2** Distribution & carries | `check-shared.sh`, `CARRY.md`, `MIGRATE.md`, `KIT.md`, `kit/copy-kit.sh`, `reviews/carry-h7-retro-2026-12-12/` (5 files, 66.7 KB), `Agora/docs/carry-H8..H9.md`, `Manhwara/docs/carry-H8..H9.md`, `Manhwara/tools/checks/carry-*.mjs` (38 files), git logs across all 8 repos (`H2`–`H9` tags) | `house-style` 1,157 commits; `Manhwara` 1,464 commits (~300 carry/H* commits); `Agora` 221 commits (~36 carry/H*); other 5 repos 40–254 commits each | **Script** commit/churn/time/breakage counts & `check-shared.sh` diffs; **Read** retro notes & carry failure causes |
| **S3** Drift (3 kinds) | (a) `check-shared.sh` against all 7 projects' `.claude/`, `.agents/`, `.githooks/`, `AGENTS.md`; (b) each project's root files vs `templates/`; (c) each project's `PROJECT_MANIFEST.md` (30–327 KB) vs actual repo paths (`tools/own-parts.mjs`) & git history of deliberate exceptions | 7 projects: `STATUS.md` 1.8–131.5 KB; `PROJECT_MANIFEST.md` 29.7–327.4 KB; `AGENTS.md` 18.3–20.3 KB; `DEVELOPMENT.md` 12.8–94.9 KB; all 7 currently differ on `.claude/hooks/session-start.sh`, Manhwara also on `AGENTS.md` + `.githooks/pre-commit`, 5 projects at `H0` and 2 at `H8` of `H9` | **Script** (a) exact diffs, (b) structural diffs, (c) missing manifest paths & stale `H<n>`; **Read** whether deviations have recorded reasons |
| **S4** Quality at creation & `HEALTH.md` | `HEALTH.md` (5.1 KB), `reviews/manhwara-reaudit-2026-12-12/sorted.md` (8.5 KB), `reviews/carry-h7-retro-2026-12-12/`, `reviews/own-parts-2026-12-01/`, `reviews/library-*/downloads-*/search-*`, `STATUS.md` & git logs matching health/audit/trim/review across all 7 projects, prototype files (`Agora/ui/proto/`, `Manhwara/web/src/proto/`, `Prospera/concept/prototype.html`) | Health/audit commits: Agora 102 (5 explicit `health`), Manhwara 61 (3 `health`), Ventura 30, Sonora 15 (3 `health`), Novara 11, Prospera 5, Vocara 5; `house-style` 9 `health` commits | **Script** finding counts, post-delivery fix bursts, stale check counts; **Read** defect classes & what static check/gate could have stopped them |
| **S5** Agora | `Projects/Agora/` (`STATUS.md` 89.3 KB, `PROJECT_MANIFEST.md` 88.8 KB, `ui/` 24 JS/CSS files + `ui/house-kit/`, `tests/` 10 Playwright specs + `run.mjs` + `kit-parts.mjs`, `docs/carry-H8..H9.md`), git log (221 commits, 2026-12-02..12-17), `agy` transcripts (172 sessions) & Claude transcripts (3 sessions, 3.7 MB) | 172 `agy` sessions + 3 Claude sessions; 221 commits; 16 `STATUS.md` health/audit mentions; 102 audit/review/fix commits | **Script** kit vs custom CSS/control usage, post-round fix commits, Agora transcript tokens/owner corrections; **Read** Stillness/kit rule violations & root-cause split (S13) |
| **S6** Freedom against tools | `templates/AGENTS.md` (238 lines), `interface/INTERFACE.md` (1,402 lines), `templates/DEVELOPMENT*.md`, hooks (`.claude/hooks/{context,shell-guard,session-start}`, `.agents/hooks/agy.mjs`, `.githooks/{pre-commit,commit-msg}`), `checks/{align,tokens}.mjs`, `reviews/whole-2026-11-28/step2.md` (prior 104/129 false-refusal audit), Claude & `agy` transcripts for hook blocks | 6 hook scripts (~34 KB), 3 check scripts (~23 KB), 72 sampled Claude sessions show hook signals in 71; 19.5 KB `AGENTS.md` + 127.4 KB `INTERFACE.md` | **Script** prose rule vs tool/hook counts, hook block & false-refusal rates in transcripts; **Read** classifying each rule class into tool/hook/scaffold/prose |
| **S7** Checks & their cost | `kit/web/test/` (28 files, 1,843 KB; `faults.mjs` 582 KB / 3,266 lines; `ran.mjs`, `runs.mjs`, `all.mjs`), `tests/` (9 `*-faults.sh` + 12 test scripts), `kit/measure/` (32 scripts incl. `gate-history.mjs`, `gate-misses.mjs`, `fault-selection.mjs`), `house-style` commit messages (`N ran, M caught, K missed`), `STATUS.md` low-memory failure list, Claude `house-style` transcripts (`tools/session-time.mjs`) | `kit/web/test` is 2.6× the size of `kit/web` (710 KB); `faults-ran.json` not yet generated on `main` (added 12-16); 531 Claude `house-style` transcripts (1,028 MB) | **Script** fault counts, run/catch/miss totals from commits, fault-run & test wall-clock hours from transcripts; **Read** whether caught faults prevented real defects |
| **S8** Sessions & context | `~/.claude/projects/` (1,141 Coding JSONLs on `newer`, ~2.16 GB: `house-style` 531, `Manhwara` 607, `Agora` 3, `Specs` 28), `~/.gemini/antigravity-cli/brain/` (329 `transcript.jsonl`, 67.2 MB; `transcript_full.jsonl`, 149.8 MB), `tools/sessions.mjs`, `tools/session-time.mjs`, `.claude/hooks/context.mjs`, `DEVICES.md`, `STATUS.md` histories, `~/.gemini/antigravity-cli/cli.log` (60 KB) | ~1,470 transcripts on `newer` (11-06..12-17 Claude; 11-30..12-17 `agy`); `STATUS.md` sizes 1.8–131.5 KB | **Script** opening context, peak context, handover frequency, `STATUS.md`-only commits, shell friction / Windows errors, two-device gaps; **Read** handover seam losses |
| **S9** Models, CLIs, providers, effort | Claude transcripts (`claude-opus-5-5`, `claude-fable-5-2` seen in sample), `agy` transcripts (`gemini-4-neon-high`: 325, `claude-opus-5-5-medium`: 1, `claude-opus-5-5-high`: 1; 327/329 have token & model fields), `~/.claude/stats-cache.json` (13.4 KB), `reviews/gemini-trial-2026-11-30/` (2 files, 29.6 KB), provider docs for Claude Code, `agy`, Codex (no local Codex data yet) | 1,141 Claude + 329 `agy` transcripts on `newer`; 327 `agy` & nearly all Claude transcripts record model + token/cache usage | **Script** token/cache/time/cost by model, CLI, and project/task type; **Read** CLI feature matrix, switching cost, published Codex data |
| **S10** Roles | Subagent calls inside transcripts (`Agent`/sidechain JSONLs in `~/.claude/projects/` — 28 sidechains in `house-style`, 31 in `Manhwara`, 13 in `Specs`; `invoke_subagent`/`run_workflow` in `agy` transcripts), `reviews/whole-2026-11-28/` & `reviews/whole-2026-12-17/` multi-agent artifacts | Sidechain/subagent counts directly in transcript trees (exact `agy` subagent count scriptable) | **Script** current subagent frequency, token overhead vs main context savings; **Read** role-split design & coordination cost |
| **S11** Self-improvement & upkeep | `LESSONS.md` (4.6 KB, 5 Open), `LESSONS_ARCHIVE.md` (56.6 KB, 624 lines), `COLLECT.md` (6.6 KB), `reviews/whole-2026-11-28/step2.md` (136 Open pruned), git history of `LESSONS*.md`, project `STATUS.md` `**For the house rules:**` entries (`Manhwara` 9, `Agora` 1) & kit requests (`Manhwara` 33, `Sonora` 1) | `LESSONS_ARCHIVE.md` 624 lines; 10 pending house-rules entries + 34 pending kit requests across projects | **Script** lesson dates, wait times, disposition rates, doc growth over git history; **Read** recurring themes & why lessons stall |
| **S12** Standing preferences | `house-style/*.md`, `templates/*.md`, `interface/INTERFACE.md`, `LESSONS_ARCHIVE.md`, `STATUS.md` (341 lines match `owner's word` / `the owner` / `owner,` in house-style docs alone), plus project `STATUS.md` / `PROJECT_MANIFEST.md` dated owner calls | ~341 candidate lines in `house-style` docs + project `STATUS.md` files | **Script** extract every dated owner preference with file:line; **Read** deduplicate & group for Stage 4 gate |
| **S13** Efficiency & causes | Combined git histories, Claude + `agy` transcripts, `reviews/gemini-trial-2026-11-30/`, `reviews/carry-h7-retro-2026-12-12/`, `reviews/manhwara-reaudit-2026-12-12/`, `~/.claude/stats-cache.json` | ~3,628 commits + ~1,470 transcripts on `newer` | **Script** token/time/usage per work kind & mistake counts; **Read** root-cause tagging (`model` / `environment` / `rules` / `task` / `owner` / `unclear`) |
| **S14** Open | Anomalies surfaced by the Stage 2 scripts across all sources above (e.g. `PROJECT_MANIFEST.md` ballooning to 276–327 KB, stale project check suites, dead `local/` scratch accumulation) | Full repo + transcript corpus | **Script** outlier tables; **Read** unexpected patterns |

## 3. Baseline Coverage Map

| Baseline (`01-scope.md`) | Primary sources | Scriptable? | Caveat / gap |
|---|---|---|---|
| Health-pass findings per project & tool-catchable share | Project `STATUS.md`, git logs, `reviews/manhwara-reaudit-2026-12-12/`, `reviews/carry-h7-retro-2026-12-12/` | Partial (counts) | 4 of 7 projects (`Novara`, `Prospera`, `Ventura`, `Vocara`) have 0 explicit `HEALTH.md` runs in `STATUS.md`; tool-catchable share needs Stage 3 reading |
| Recurring mistakes + causes | `LESSONS*.md`, `reviews/`, transcripts, git fix commits | Partial (frequencies) | Root-cause buckets (S13) require reading & verification |
| Mistakes owner caught after delivery (Agora above all) | `Agora` & `Manhwara` transcripts (owner turns after round-close / delivery commits), `STATUS.md`, `reviews/carry-h7-retro-2026-12-12/` | Partial (post-delivery fix bursts & owner-turn classifier) | Needs sampled manual check in Stage 3 to validate classifier accuracy |
| Drift (3 kinds) | `check-shared.sh`, `templates/`, `PROJECT_MANIFEST.md` + `tools/own-parts.mjs` | **Yes** (a, b, missing paths in c) | Deliberate exceptions (rule 2) need reading |
| Carry cost (sessions, hours, breakages) | Git logs (`H2`–`H9`), transcripts, `reviews/carry-h7-retro-2026-12-12/`, `docs/carry-H*.md` | **Yes** | Older-device carry sessions (e.g. Manhwara 12-04..09) missing on `newer` |
| Session cost, time, usage by work kind & model | `~/.claude/projects/`, `~/.gemini/antigravity-cli/brain/`, `~/.claude/stats-cache.json` | **Yes** | No local Codex data yet; Pro quota % not logged per session (only token/cache equivalents + `stats-cache.json` totals) |
| Rules in words vs tools + wrong hook refusals | `templates/AGENTS.md`, `INTERFACE.md`, hooks, transcripts, `reviews/whole-2026-11-28/step2.md` | Partial | Exact false-positive ratio needs sampling hook-refusal events in transcripts |
| Check & gate overhead vs faults caught | `house-style` commit messages (`ran/caught/missed`), `kit/web/test/`, `STATUS.md`, Claude transcripts | **Yes** | Pre-`commit-msg` runs & untracked ad-hoc runs only visible in transcripts |
| Lesson loop (wait, lasting change, recurrence) | `LESSONS.md`, `LESSONS_ARCHIVE.md`, git log of `LESSONS*.md`, project `STATUS.md` | **Yes** (wait & counts) | Recurrence & "lasting change" verified by cross-checking commits/reading |
| House docs size & session-start read | `house-style/*.md`, `templates/`, `INTERFACE.md`, project root docs, first-turn `Read` calls in transcripts | **Yes** | Clean exact measurement |
| Owner messages by kind (per project & month) | Human `user` / `USER_INPUT` turns in Claude & `agy` transcripts (excluding `<task-notification>`, meta, tool results) | Partial (rule-4-clean heuristic taxonomy: `go`/approval, correction, re-explain/ask-again, decision, waiting/status) | Heuristic tagging must be audited on a blind sample in Stage 3; raw text never committed |

## 4. What Only the Older Device Holds (`DEVICES.md` task for 2c)

Measured on `newer` (`~/.claude/house-device` = `newer`):

1. **Claude Code transcripts before 2026-11-06 and for 5 of the 7 projects:** on `newer`,
   `~/.claude/projects/` only has `house-style` (from 11-06), `Manhwara` (from 11-13), `Agora`
   (3 sessions, 12-02), and `Specs` (11-25..12-02). **Zero** Claude transcripts exist on `newer`
   for `Novara`, `Prospera`, `Sonora`, `Ventura`, or `Vocara`, nor for October `house-style` or
   early `Manhwara` (11-02..11-12).
2. **Mid-carry `Manhwara` Claude sessions run on `older`:** `reviews/carry-h7-retro-2026-12-12/README.md`
   notes Manhwara sessions of 12-04..12-05 (26 commits) and 12-06..12-09 are absent on `newer`.
3. **Any `agy` transcripts or `~/.claude/stats-cache.json` on `older`** (*inferred*: `DEVICES.md`
   confirms `~/.gemini/antigravity-cli/` exists on `older`, so some `agy` sessions may live there).

*Plan for Step 2c:* the transcript extraction scripts (`transcripts-claude.mjs` and
`transcripts-agy.mjs`) should tag output by device name (`newer` / `older`) and support merging
device summaries, with a `DEVICES.md` task under `## older` to run them once there and commit the
sanitized aggregate JSON. Git histories, `STATUS.md`, `PROJECT_MANIFEST.md`, `reviews/`, and
`LESSONS*.md` are complete in git on `newer`.

## 5. Proposed Extraction Scripts (One per Data Source)

All scripts live under `reviews/whole-2026-12-17/scripts/`, emit rule-4-clean JSON/Markdown
aggregates to `reviews/whole-2026-12-17/data/`, and each includes a small self-check on a known
fixture seen to fail first.

| # | Script | Data source | Baselines & scope items fed |
|---|---|---|---|
| 1 | `docs-and-drift.mjs` | `house-style` docs/templates/hooks + 7 projects' root files, `.claude/`, `.agents/`, `.githooks/`, `PROJECT_MANIFEST.md` (invokes `check-shared.sh` + `tools/own-parts.mjs`) | Doc sizes & session-start footprint; Drift (a, b, c); prose-vs-tool rule inventory (S1, S2, S3, S6, S8) |
| 2 | `git-histories.mjs` | Git logs across `house-style` + 7 projects (`~3,628` commits) | Carry cost & churn; `STATUS.md`-only commit ratio; health/audit cadence; post-delivery fix bursts; fault-run commit numbers (S2, S4, S5, S7, S8, S13) |
| 3 | `transcripts-claude.mjs` | `~/.claude/projects/` (house repos only) + `~/.claude/stats-cache.json` (extends `tools/sessions.mjs` & `session-time.mjs`; runnable on `older` too) | Claude session cost/time/tokens by model & project; opening/peak context & handovers; hook refusals; fault-run wait hours; subagent sidechains; owner messages by kind/project/month (S5, S6, S7, S8, S9, S10, S13) |
| 4 | `transcripts-agy.mjs` | `~/.gemini/antigravity-cli/brain/*/transcript.jsonl` + `cli.log` (runnable on `older` too) | `agy` session cost/time/tokens by model & project (esp. Agora's 172 & Manhwara's 57 sessions); hook/statusline errors; subagent usage; owner messages by kind/project/month (S5, S6, S8, S9, S10, S13) |
| 5 | `reviews-and-lessons.mjs` | `reviews/`, `LESSONS.md`, `LESSONS_ARCHIVE.md`, `house-style` docs (`owner's word` / dated calls), project `STATUS.md` pending entries | Lesson loop (wait, conversion, recurrence); prior review/audit counts; dated standing preferences inventory (S4, S11, S12, S13) |
| 6 | `checks-and-gates.mjs` | `kit/web/` & `kit/web/test/`, `tests/*-faults.sh`, `checks/`, `kit/measure/`, git fault-run reports, `STATUS.md` low-memory notes | Check/gate overhead vs faults caught; test-to-code ratio; miss/timeout/low-memory rates (S6, S7) |
| 7 | `project-quality.mjs` | 7 projects' `STATUS.md`, UI code & check suites (esp. Agora `ui/` & `tests/`, Manhwara `tools/checks/carry-*.mjs`) | Health-pass findings per project; Agora kit-vs-custom CSS/widget usage & Stillness checks; stale project checks; prototype-to-app indicators (S3, S4, S5, S7) |

## 6. The Outside View (Current Practice & Provider Docs, 2026)

Researched from official documentation for Claude Code (`code.claude.com`), Google Antigravity
(`antigravity.google` + local `agy-customizations` / `antigravity-guide` docs), OpenAI Codex CLI
(`developers.openai.com`), the open Agent Skills specification (`agentskills.io`), and published
2026 engineering studies and guides.

### A. Cross-CLI Feature & Configuration Matrix

| Mechanism | Claude Code | Antigravity (`agy`) | OpenAI Codex CLI | Cross-CLI portability |
|---|---|---|---|---|
| **Root instructions** | `CLAUDE.md` native; `@import` supported; `AGENTS.md` via plugin (`cc-plugin-agents-md`) | `AGENTS.md` / `GEMINI.md` native (walks CWD to repo root + `~/.gemini/config/AGENTS.md`) | `AGENTS.md` / `AGENTS.override.md` native (root-to-CWD, 32 KiB default `project_doc_max_bytes` cap + `~/.codex/`) | **`AGENTS.md`** is the common standard; Claude Code needs either `@AGENTS.md` in a 1-line `CLAUDE.md` or plugin |
| **Scoped / conditional rules** | `.claude/rules/*.md` with `paths:` glob frontmatter (loaded only when touching matching files) | `.agents/rules/*.md` with `always_on` vs `model_decision` / directory scope | Directory-nested `AGENTS.md` / `AGENTS.override.md` | Directory-nested `AGENTS.md` works across all three; glob-scoped rules differ in syntax |
| **Skills (progressive disclosure)** | `.claude/skills/<name>/SKILL.md` (and `~/.claude/skills/`) | `.agents/skills/<name>/SKILL.md` (and `~/.gemini/config/skills/`) | `.agents/skills/<name>/SKILL.md` (and `~/.agents/skills/`) | **Same `agentskills.io` `SKILL.md` format** in all three; `.agents/skills/` is native in `agy` & Codex (bridgeable to `.claude/skills/` via symlink/thin sync) |
| **Subagents & workflows** | Built-in `Agent` tool; `.claude/agents/*.md` custom definitions | Built-in `self`, `research`, `invoke_subagent`, `run_workflow`, `.agents/agents/` | Built-in `default`, `worker`, `explorer`; `.codex/agents/*.toml` with per-subagent reasoning effort | Same architectural pattern (isolated context for research/review/tests), but definition file formats differ |
| **Hooks** | `.claude/settings.json` (`SessionStart`, `PreToolUse`, `PostToolUse`, `Stop`, etc.) | `.agents/hooks.json` (`PreToolUse`, etc., JSON stdin + workspace/transcript context) | `.codex/hooks.json` / `config.toml` (`SessionStart`, `PreToolUse`, `PostToolUse`, `PreCompact`, `SubagentStart/Stop`; exit 2 blocks; trust approval via `/hooks`) | Event names & exit-code semantics are nearly identical; one shared CLI-neutral script called by tiny thin hook manifests avoids 3× logic duplication |
| **Memory & context** | `~/.claude/projects/.../memory/` auto-memory (local; disabled here); `/compact`, `/clear` | Persistent brain/artifacts/transcripts; progressive disclosure; `/compact` | ChatGPT Plus account sync + local transcripts; reasoning effort (`low`..`xhigh`) | Git-tracked concise state + git history remains the only truly portable, multi-device, multi-CLI memory |
| **MCP & plugins** | `.mcp.json`, plugins | `mcp_config.json`, `plugins.json` | `config.toml` `[mcp_servers.*]`, universal plugin directory | Same MCP protocol, different declaration files |

### B. Published Findings & Multi-Project / Multi-Model Practice

1. **Short root instruction files beat long ones (provider consensus + empirical data):**
   - Anthropic's Claude Code docs recommend keeping `CLAUDE.md` **under ~200 lines** (strictly build/test commands, architecture map, non-default constraints; move specialized procedures to Skills and folder rules to `.claude/rules/`). Community benchmarks place the sweet spot under ~150 lines.
   - OpenAI Codex caps combined `AGENTS.md` files at **32 KiB** by default (`project_doc_max_bytes`) and advises concise, non-redundant directives.
   - Antigravity's skills/rules docs warn against bloating always-on rules or skill descriptions because all active metadata eats the shared token budget on every turn; trim general coding advice the model already knows.
   - **ETH Zurich empirical study (*"Evaluating AGENTS.md"*, 2026):** LLM-generated context files slightly *reduced* task success (~3%) while raising inference cost >20%; human-written files helped modestly (~4%) only when minimal and focused on non-inferable facts. Over-specified rules caused agents to over-explore, over-test, or stumble on stale/contradictory instructions ("context rot" and "lost in the middle").
   - *Relevance here:* `templates/AGENTS.md` is already 238 lines (19.5 KB), `INTERFACE.md` is 1,402 lines (127.4 KB), and project `STATUS.md` / `PROJECT_MANIFEST.md` files reach 89–327 KB.
2. **Progressive disclosure via `SKILL.md` replaces monolithic pasted prompts:**
   - The `agentskills.io` three-layer pattern (Layer 1: short frontmatter name+description always loaded; Layer 2: full `SKILL.md` loaded only when triggered; Layer 3: bundled scripts/references fetched on demand) is now supported by Claude Code, `agy`, and Codex.
   - *Relevance here:* house-style's seven procedural prompts (`BOOTSTRAP`, `MIGRATE`, `CARRY`, `HEALTH`, `KIT`, `WRITE_SPEC`, `COLLECT`) are prime candidates for on-demand skills with bundled scripts rather than manually pasted root markdown files.
3. **Deterministic "Harness Engineering" over prose rules (OpenAI + Anthropic):**
   - Both providers draw a sharp line between **non-deterministic prose** (instructions models may forget under load) and **deterministic harness enforcement** (linters, structural tests, AST/CSS checks, hooks, generators). OpenAI's *Harness Engineering* practice frames the repo itself as the agent's primary control surface, paired with automated "garbage collection" scripts that continuously prune stale docs, dead tests, and drift.
4. **Long-running harnesses: fresh-context evaluators & default-FAIL contracts (Anthropic):**
   - Anthropic's *"Effective harnesses for long-running agents"* identifies two failure modes matching house-style's own history: premature "done" claims (context anxiety) and self-grading bias. Its countermeasures are (a) **structured machine-checkable progress/acceptance files** (e.g. `feature_list.json` starting default-FAIL, alongside concise progress logs + git commits) instead of sprawling prose logs, and (b) **fresh-context evaluator subagents** verifying deliverables cleanly before presenting them to the human.
5. **In-session context hygiene vs hard session resets:**
   - All three CLIs now emphasize offloading noisy reads/test runs/reviews to **isolated subagents** and using `/compact` / `/clear` at task boundaries rather than letting one main context balloon or breaking a single coherent task across dozens of tiny handovers (which `carry-h7-retro` showed lost agreements across 65 seams).

## 7. What `01-scope.md` Is Missing

### A. Gaps That Fit Existing Scope Items (no scope change needed)

- **Under S1 & S6 — Cross-CLI instruction budgets & structured state:** explicitly audit document sizes against real CLI limits (e.g. Codex's 32 KiB cap, Claude's ~200-line adherence curve) and evaluate replacing sprawling prose logs (`STATUS.md` up to 131 KB, `PROJECT_MANIFEST.md` up to 327 KB) with compact structured state + archived history, plus converting the seven workflow prompts into progressive-disclosure `SKILL.md` skills.
- **Under S4 & S10 — Fresh-context verification inside a round (default-FAIL):** evaluate adding an isolated clean-context verifier subagent (and default-FAIL acceptance checklist) *before* any delivery reaches the owner, instead of relying on self-verification or late `HEALTH.md` passes.
- **Under S6 & S4 — Static structural/UI linters ("Harness Engineering"):** explicitly weigh deterministic AST/CSS/DOM lint rules (catching raw hex, non-kit widgets, Stillness breaks at edit/commit time) against the 127 KB `INTERFACE.md` prose and manual screenshot review.
- **Under S8 — Subagent offloading & `/compact` vs hard 50k/150k session handovers:** test whether offloading noisy reads/checks to subagents reduces handover seam loss better than stopping the whole session early.
- **Under S9 — Unified cross-CLI contract (`AGENTS.md` + `.agents/skills/` + single hook script):** explicitly check how `agentskills.io` paths, `@import`/plugin loading in Claude Code, and thin `.claude`/`.agents`/`.codex` hook wrappers avoid a third configuration copy on Windows.
- **Under S11 — Automated drift & dead-check "garbage collection":** evaluate automated checks that flag stale project checks (like Manhwara's ~35 broken `carry-*.mjs`), stale doc sections, and uncollected entries automatically.

### B. Gaps That Would Widen `01-scope.md` (for owner decision at the start of Stage 3)

1. **W1 — Machine-checkable spec & round acceptance contracts (`SPEC.md` → verifiable criteria):** `01-scope.md` treats `SPEC.md` under S1/S4 as a prose template and keeps `Specs/` mostly passive. Adopting Anthropic's default-FAIL acceptance contract pattern would reshape how `SPEC.md` and round plans are structured across projects (turning prose requirements into checkable criteria before code is written). *Owner call:* keep `SPEC.md` prose-only, or allow Stage 4 to propose structured machine-checkable acceptance contracts for new specs and rounds?
2. **W2 — Personal-machine global CLI config (`~/.claude`, `~/.gemini`, `~/.codex`) as a S2 distribution option:** `01-scope.md` § Out of scope forbids touching `~/.claude`, `~/.gemini`, or `~/.codex` without owner approval, and S2 contrasts repo-copied vs central-referenced files. Yet all three CLIs natively support user-global skills and rules (`~/.claude/skills`, `~/.gemini/config/skills`, `~/.agents/skills`, `~/.codex/AGENTS.md`) that could host cross-project house workflows (`CARRY`, `HEALTH`, `COLLECT`, `WRITE_SPEC`) once per machine (synced via `check-device.mjs`) with zero per-project copies. *Owner call:* allow Stage 4 to weigh synced user-global skills/rules as a distribution option for personal-machine workflows (still subject to approval before any edit to `~`), or keep everything strictly repo-local?
3. **W3 — Standardized live-UI / browser verification harness across web and Android projects:** `01-scope.md` audits kit checks (S7) and Agora's frontend failures (S5), but modern frontend agent practice relies on standardizing agent-runnable live-UI checks (Playwright / headless Chrome / accessibility-tree + computed-style assertions run inside the edit loop, not only `align.mjs`/`tokens.mjs` or ad-hoc per-project scripts). *Owner call:* keep UI test harnesses per-project (outside this round), or allow Stage 4 to propose a shared lightweight UI verification contract/runner for web (and later Android) projects?
