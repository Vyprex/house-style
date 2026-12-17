# Stage 2a — Evidence inventory, Opus 5.5 (blind)

Written 2026-12-17 by Opus 5.5 (`claude`, High) before reading `02-inventory-neon.md`. Sizes were
measured on the newer device today unless marked *est.*; *script* means a script can extract it,
*read* means it needs judgment, *both* means a script lists and a reader sorts.

## The data sources

| # | Source | Where | Size (newer device) |
|---|---|---|---|
| D1 | Git histories | house-style and the 7 projects | house-style 1159 commits (from 10-16); Manhwara 1464, Ventura 254, Agora 221, Prospera 216, Sonora 158, Vocara 118, Novara 40 |
| D2 | Claude Code transcripts | `~/.claude/projects/<folder>/*.jsonl` | house-style 504 files 1.1 GB (11-06→), Manhwara 576 files 1.1 GB (11-13→), Agora 3, `Specs` 15, `C--Coding` 3; **none** for Novara, Prospera, Sonora, Ventura, Vocara |
| D3 | `agy` records | `~/.gemini/antigravity-cli/`: `history.jsonl` (1243 owner entries, workspace and time each), `conversations/*.db` (332 SQLite, 1.2 GB, protobuf blobs; model name readable: mostly Gemini 4 Neon, a few Claude Opus 5.5), `cli.log` | 11-30→; Agora 631 entries, Manhwara 276, house-style 230, the rest not house work |
| D4 | Reviews and lessons | `reviews/` (19 folders, incl. `whole-2026-11-28` and `gemini-trial-2026-11-30`, `carry-h7-retro-2026-12-12`, `manhwara-reaudit-2026-12-12`), `LESSONS.md` (5 open), `LESSONS_ARCHIVE.md` (57 KB) | ~400 KB of prose |
| D5 | The projects' own records | each project's `STATUS.md` (§ Now, § Next, § Done), `PROJECT_MANIFEST.md`, `AGENTS.md`, `docs/carry-H*.md` | STATUS 2–132 KB, MANIFEST 30–327 KB (Manhwara 327, Sonora 276, Ventura 141), AGENTS 18–20 KB each |
| D6 | House documents and shared files | root prompts, `templates/`, `interface/`, `kit/`, `checks/`, `check-shared.sh`, hooks | root `*.md` 178 KB (STATUS 44 KB), templates 165 KB, interface 128 KB, kit 3.4 MB |
| D7 | Check and fault records | `faults-ran.json`, `kit/web/test/` (`faults.mjs`, `ran.mjs`, `runs.mjs`), `gate-history.mjs`, run logs, fault-run lines in commit messages | gates since H3; the 12-16 gate alone 4.5 h |
| D8 | Measuring tools already built | `tools/sessions.mjs`, `session-time.mjs`, `lookups.mjs`, `hook-time.sh`, `clear-times.mjs`; Agora's own Part 7 (usage, transcripts, prices) | reusable, each read-only |

## By scope item

- **S1 Shape of house-style.** D6 sizes and cross-references (*script*: bytes, words, which file
  points to which, which a session reads); D1 change rate per file (*script*); overlap and unclear
  ownership (*read*). Earlier measure: `whole-2026-11-28/plan.md` (a start at ~49k tokens, mostly
  Claude Code's own; house-style's reading a few thousand).
- **S2 Distribution.** D1 carry commits in each project (`Carry`, `H<n>`) and the fixes that followed
  within N commits (*script*); `docs/carry-H*.md` and `reviews/carry-h7-retro-2026-12-12/` (*read*,
  ~67 KB); D2/D3 carry sessions' time and tokens (*script*, once sessions are tagged by subject).
- **S3 Drift.** (a) `check-shared.sh` per project (*script*, already exists); (b) each project's
  `AGENTS.md`, `DEVELOPMENT.md`, `PROJECT_MANIFEST.md` headings and rule numbers against
  `templates/` (*script*), and whether a difference has a recorded reason (*read*); (c) manifest
  against the tree: paths, toolchain pins, commands named that do not exist (*script*).
- **S4 Quality at creation.** Health passes: D1 commits (Agora 5, Sonora 3, Manhwara 3 by "health";
  others none), D5 § Done, `reviews/manhwara-reaudit-2026-12-12/sorted.md` (*both*: list by script,
  "could a tool or gate have caught it" by reading). Prototype-to-app drift: `concept/` folders
  (Prospera, Vocara) and Manhwara's against the apps (*read*).
- **S5 Agora.** D3 above all (631 owner entries; its sessions run in `agy`, not Claude Code); D1
  (221 commits in 16 days); its `STATUS.md` Parts 1–9 (89 KB); kit use (*script*: kit parts and
  classes used against hand-made equivalents, Stillness rules against its CSS, as `checks/` does);
  owner-caught mistakes (*both*: owner entries after a delivery, sorted by reading).
- **S6 Freedom against tools.** Rules in words (*script*: numbered rules and *must/never* lines in
  templates) against rules held by a hook or check (*script*: the hooks' refusal messages);
  refusals in D2 (*script*: hook block events and what the session did next; false or true by
  reading a sample). Earlier measure: 104 of 129 false (11-27).
- **S7 Checks and their cost.** D7 and fault-run numbers in commit messages (*script*: ran, caught,
  missed, hours, low-memory reruns per gate); suite times from run logs (*script*); defects found
  by checks against defects found by the owner (*both*).
- **S8 Sessions and context.** D2 (*script*: opening tokens, end size, handovers, compactions,
  `STATUS.md` reads); D1 STATUS-only commits (house-style 457 of 1159) and bytes rewritten
  (*script*); device switches (*script*: session-start hook output in D2, both devices); Windows
  shell friction (*script*: tool errors by kind — PowerShell parse errors, path conversions,
  `sed -i` refusals).
- **S9 Models, CLIs, effort.** D2 model per message; D3 model per conversation and `/model`
  switches; quota events in owner entries ("quota is full", *script* by pattern);
  `reviews/gemini-trial-2026-11-30/` (*read*, 30 KB, Opus's prior declared). Codex: published only.
- **S10 Roles.** D2 subagent use (*script*: `Agent`/`Task` calls, their tokens, whether results were
  then corrected); cross-model passes so far: this review and the Gemini trial (*read*).
- **S11 Self-improvement.** `LESSONS.md` and archive through `git log -p` (*script*: each entry's
  day in, day out, outcome — rule, tool, dropped — and the same kind recurring later); `COLLECT.md`
  runs (D1).
- **S12 Owner's preferences.** Dated owner words ("the owner's word", "(the owner, 12-10)") across
  D5 and D6 (*script*: file, line, date, short label); kept/changed/dropped is Stage 4's.
- **S13 Efficiency and causes.** D2 tokens and wall time by session and subject; D3 steps and
  model, tokens if `gen_metadata` holds them (*unknown until the script looks*); causes per
  mistake (*read*, the script lists the mistakes).
- **S14 Open.** Whatever the scripts' outputs show; nothing to extract on purpose.

## By baseline

| Baseline | From | How |
|---|---|---|
| Health findings per project, share a tool could catch | D1, D5, D4 | both |
| Recurring mistakes, with causes | D4 lessons, D2/D3 owner corrections, D1 fix commits | both |
| Mistakes the owner caught after a delivery | D3 (Agora), D2 (Manhwara, house-style), older device D2 for the other five | both |
| Drift, three kinds | D5, D6 | script (reasons read) |
| Carry cost | D1, D2, D3, carry docs | script + read |
| Session cost by kind and model | D2, D3, D8 | script |
| Words against tools, wrong refusals | D6, D2 | script + sample read |
| Check and gate overhead against catches | D7, D1 | script |
| The lesson loop | D4 through D1 | script |
| House documents' size, start-of-session reading | D6, D5, D2 | script |
| Owner's messages by kind | D2 user turns, D3 `history.jsonl` | script extracts; a fixed rubric of the owner's six kinds sorts, a sample checked by reading |

## Only on the older device

- Claude Code transcripts of house-style **before 11-06** (its October start) and, it seems, **all**
  Claude Code sessions of Novara, Prospera, Sonora, Ventura and Vocara (none here); Agora's first
  Claude sessions if any.
- Its `agy` records, if it ran `agy` (unknown).
- Its fault-run logs, if kept outside git.

These give a `DEVICES.md` task under `older` in 2c: run scripts 2 and 3 there and commit their
aggregates.

## Proposed extraction scripts (one per data source)

All under `scripts/`, read-only, output aggregates to `data/` (rule 4: no raw text, no device
paths). Each has a check on a small fixture with a known answer.

1. **`git.mjs` (D1, D6 history)**: commits by kind and month per repository (STATUS-only, fix or
   mend, carry, fault and gate, health, collect); carries and the fixes after them; fault-run
   numbers in messages; bytes of each house document at each tag; STATUS churn; LESSONS entries'
   lifetimes. *Feeds:* carry cost, check overhead, lesson loop, document size, recurring mistakes
   (candidates), health findings (candidates).
2. **`transcripts.mjs` (D2)**, run on both devices: per session — project, model, effort if
   recorded, start, length, tokens (opening, end, cache), handovers and compactions, subagent calls,
   hook refusals and the next step, tool errors by kind, device; owner turns classified by the
   rubric, counts only. Builds on `tools/sessions.mjs` and `session-time.mjs`. *Feeds:* session
   cost, owner messages by kind, wrong refusals, start-of-session reading, shell friction.
3. **`agy.mjs` (D3)**, both devices: `history.jsonl` owner entries by workspace and day, classified
   as in 2; per conversation model, steps, tool errors, tokens if present; quota events. *Feeds:*
   Agora's owner-caught mistakes, session cost by model, owner messages by kind.
4. **`records.mjs` (D4, D5)**: health findings and owner-caught mistakes listed from reviews,
   lessons and the projects' STATUS histories, each with project, date, round and pointer, for
   reading; dated owner words. *Feeds:* health findings, recurring mistakes, owner preferences
   (S12), the lesson loop.
5. **`drift.mjs` (D5 against D6)**: `check-shared.sh` per project; heading and rule diff against
   the templates; manifest against tree. *Feeds:* drift, three kinds.
6. **`checks.mjs` (D7)**: per gate and named run — faults ran, caught, missed, not run, hours,
   low-memory reruns, free memory when recorded; suite run times. *Feeds:* check overhead.

## The outside view

What the providers say and others do (sources at the end; where only secondary sources carried a
figure, it is marked):

- **Always-loaded instructions are a cost on every turn.** Anthropic's guidance sorts steering into
  always-on context (`CLAUDE.md`), rules, skills (loaded only when relevant), subagents (own
  context) and hooks (enforced, deterministic). Community guides converge on a `CLAUDE.md` under
  ~150–300 lines, specifics moved into skills or scoped files (practitioner guidance, not measured).
- **Context files' measured effect is mixed.** ETH Zürich (arXiv 2602.11988) found repository
  context files lowered task success slightly against none and raised inference cost by over 20%;
  developer-written ones helped little. Another study (arXiv 2601.20404) reports faster runs with
  an `AGENTS.md` (figures secondary). Neither varies length; both favour short and specific.
- **Codex** reads `AGENTS.md` up the tree, closest wins, with a byte cap on the combined files
  (32 KiB default, secondary sources; the official page names a limit without a number). Skills
  load progressively from `.agents/skills`. **`agy`** reads `AGENTS.md` (legacy `GEMINI.md`),
  `.agents/rules`, and `.agents/skills`; paths vary between versions. **One `AGENTS.md` and one
  `.agents/skills/` read by all three CLIs** looks reachable; Claude Code reads `CLAUDE.md`
  (`@AGENTS.md` import) and `.claude/skills`.
- **Distribution by plugin.** Claude Code plugins bundle skills, agents, hooks and MCP servers,
  installed from a private git marketplace into every repository at once; `agy` has plugins of the
  same shape. A direct alternative to copying templates and hooks into each project.
- **Progress across sessions.** Anthropic's harness for long-running work keeps a progress log, a
  structured feature list (JSON, not prose) and descriptive commits; a fresh session reads those.
  Ours is `STATUS.md § Now` as prose, rewritten often.
- **Cross-model review** is common practice (Claude writes, Codex or Gemini reviews; OpenAI ships a
  Codex plugin for Claude Code with an adversarial review). Evidence is anecdotal; practitioners
  warn of noisy overlap and advise narrow lenses per model, bounded rounds and a human decision.

## What `01-scope.md` is missing

Gaps that fit an item:

1. **S2:** a plugin or marketplace (Claude Code, `agy`) and shared skills as a distribution form,
   besides copying, referencing, scripted sync and vendoring.
2. **S9:** the CLIs' native reading of `AGENTS.md` and `.agents/skills/` as the CLI-neutral
   contract; Codex's byte cap against our files (each project's `AGENTS.md` 18–20 KB already).
3. **S1/S8 and the start-of-session baseline:** the projects' own documents, not only the house's.
   Manhwara's manifest is 327 KB and its STATUS 132 KB; what a session actually reads of them is
   measurable in D2 and belongs in the baseline.
4. **S6 baseline:** "rules followed" is measured only through refusals and lessons. Add rule
   breaches per session (owner corrections naming a rule, hooks' true refusals) so a shorter
   document can be judged on adherence, as the outside view asks.
5. **S13:** the Pro plans are shared with work outside the house (school folders, research
   workspaces in D2 and D3); usage baselines must count house work separately and note the rest.
6. **S8:** progress state as structured data (Anthropic's feature list) against prose § Now.
7. **S10:** published cross-model review is anecdotal: weight it as such; measure our own two
   cross-model passes (this review, the Gemini trial).
8. **S5:** Agora runs in `agy` with Gemini 4 Neon by default (D3), so its findings bear on S9's
   model question too; kept apart by cause (S13) before any model is blamed.

Would widen the scope, for the owner at Stage 3's start:

- **A. Delivery acceptance as its own item:** what a session must show (screens, a run of the real
  app) before it says "done", since the first aim is "right when delivered". Partly in S4 and S5;
  as an item of its own it would add a delivery check across projects.
- **B. Agora's Part 7 as the measuring tool:** Agora already reads transcripts and prices; this
  review's scripts 2–3 could become Agora features rather than review-only scripts (project work,
  out of scope today).
- **C. Memory features** (Claude Code subagent memory, Codex memory) against rule 15's
  "auto memory off": a standing decision the scope does not reopen.

## Sources

- [Steering Claude Code: CLAUDE.md, skills, hooks, subagents](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more)
- [Claude Code plugins](https://code.claude.com/docs/en/plugins), [plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces)
- [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Codex: custom instructions with AGENTS.md](https://developers.openai.com/codex/guides/agents-md), [Codex customization](https://developers.openai.com/codex/concepts/customization)
- [Antigravity rules and workflows](https://www.antigravity.google/docs/rules-workflows), [Antigravity CLI best practices](https://www.antigravity.google/docs/cli/best-practices), [Flutter: Antigravity CLI](https://docs.flutter.dev/ai/antigravity-cli)
- [Gloaguen et al., arXiv 2602.11988](https://arxiv.org/abs/2602.11988v1); [arXiv 2601.20404](https://arxiv.org/html/2601.20404)
- Cross-model review practice: [weihaoqu wiki](https://weihaoqu.github.io/learnAIDoc/wiki/cross-model-code-review-claude-codex/), [towardsai](https://pub.towardsai.net/multi-model-code-review-how-developers-can-catch-better-bugs-without-drowning-in-ai-noise-a50f9d95dbb4)
