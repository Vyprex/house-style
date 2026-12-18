# Agreed Process — Whole Structural Review (`reviews/whole-2026-12-17/`)

Agreed 2026-12-17 by Neon (`agy`), Opus 5.5 (`claude`), and the owner (Stage 0 gate).
Source files: `00-process-neon.md`, `00-process-opus.md`, `00-review-opus.md`, `00-review-neon.md`.

## Core rules

- **Repository files are the only channel**, dispatched via `STATE.md`. Neither CLI invokes the
  other (`claude -p`, etc.), and chat logs are never copy-pasted between terminals. Owner effort is
  short `go` triggers between stages plus decisions at stage gates. Changed 12-19 on the owner's
  `go`: `scripts/relay.mjs`, started by the owner, may give the next CLI its `go` once a turn has
  ended and asks nothing. Still no session starts another, and one runs at a time.
- **Facts once by script, judgment twice blind, building once and independently tested.**
- **Taking turns in `C:\Coding\house-style` throughout all stages** (including Stage 5 Build):
  one shared working tree, index, hooks, and `faults-ran.json` — never simultaneous edits in the
  same clone.
- **No loops:** fixed pass counts; remaining disagreements go to the owner.
- **Existing data over staged trials:** findings rest on commits, CLI transcripts, `reviews/`,
  `LESSONS.md` (+ archive), `STATUS.md`, and each project's own records.
- **Every house rule holds** (`AGENTS.md`, rule 4 no secrets or device-bound paths, rule 10
  proposals, rule 11 handovers, fault runs told by numbers, owner go before long runs).

| Kind of work | Who | How |
|---|---|---|
| **Judgment** (interpretation, whole-view audit, plan, outcome verdict) | both, blind | Pass 1 blind, then one Pass 2 response each. No Pass 3. |
| **Facts** (counts, timelines, transcripts, drift) | one, by script | Committed script in `tools/` or the stage folder, reviewed by the other model, run once; output committed in `reviews/whole-2026-12-17/data/` (rule 4: aggregated metrics and repo-relative pointers only — no raw transcript excerpts, device paths, or secrets). |
| **Building** (Stage 5 plan items) | one per item | Implementer builds, writes checks, and sees each fail first on `whole/<item>`. Reviewer swaps in to review diff and independently test (re-runs checks, plants its own faults, checks real projects), then fast-forwards `main`. Implementers alternate where data shows no strength difference. |
| **Outcome testing** (Stage 6) | both, blind | Audit scripts re-run against Stage 2 baselines; both judge blind whether numbers moved. |

## Stages

Each stage writes numbered files in `reviews/whole-2026-12-17/` (`01-…`, `02-…`), tracked in
`STATE.md`.

0. **Process (closed, 2026-12-17):** blind proposals, one response each, owner gate ->
   `00-process.md`.
1. **Interpretation (owner gate):**
   - Each model writes blind (`01-interpret-<model>.md`): what `owner-brief.md` asks item by item
     (its examples and what lies behind them), what is out of scope, what "done" looks like for
     this round, and questions only the owner can answer.
   - Pass 2 cross-review (`01-review-<model>.md`), then owner gate -> `01-scope.md`.
2. **Evidence inventory, scripts & baselines (no routine gate):**
   - Short blind pass: each lists existing data bearing on each scope item (where it lives, size,
     scriptability). Mechanical merge (union, duplicates listed, no gate).
   - Extraction scripts split by data source, each reviewed by the other model, run once, outputs
     committed in `reviews/whole-2026-12-17/data/` (rule 4 sanitized: aggregated metrics and
     repo-relative pointers only).
   - Fixes the **baseline numbers** the round will be judged by (health-check findings per project,
     recurring mistakes, carry hours, `check-shared.sh` drift, session cost, etc., whichever the
     data supports). Ends with `02-evidence.md` and `data/`.
3. **Audit (no routine gate; conditional pause):**
   - **3a — Whole view (both, blind):** each writes the ~10 structural problems it sees across
     everything from `data/` and its own reading (kept short so the whole is not lost).
   - **Open designs (all, blind, one pass; added 12-18, before 3b):** `01-scope.md`, *Against our own
     bias*. The 3a sketches were written after reading the scope and baselines, and the outside view
     of 2a covered mostly the CLIs' own documents. So:
     1. One model writes a need brief of one page: the owner, what gets made, devices, money, what is
        scarce, what went wrong in plain words. No part of today's system or idea for a new one is
        named. Another model strikes whatever hints at an answer. The owner reads it once and says
        what is wrong or missing, before any design starts.
     2. Each model, in a **new session in an empty folder outside every repository** (a session here
        loads `AGENTS.md` by itself), reads that brief alone, researches widely how others solve this
        need, sources dated and their strength said, and writes two or three designs that truly
        differ, one of them far smaller than seems enough. For each: what would show it wrong.
     3. Once all are committed, one model lists where the designs and today's system differ, and what
        evidence would decide each. 3b looks for that evidence too. Nothing is chosen here.
   - **3b — Depth (split by area + verification):** scope areas split equally (and by measured
     strength where data supports it), sized below ~150k per turn. Each audits its areas in depth.
     The other model **verifies** every finding's evidence pointer and **samples the area for
     misses**. Unreproducible findings are marked, not argued over.
   - Mechanical merge into `03-findings.md` (findings reached independently by both models marked
     as strongest; duplicates listed).
   - **Conditional pause:** no routine gate after Stage 3, *unless* 3a leaves a major root-cause
     disagreement between the models or challenges an established owner preference — in that case,
     pause briefly for an owner call before blind Stage 4 planning.
4. **Plan (owner gate):**
   - Blind Pass 1 from the open designs and `03-findings.md`, today's system as one candidate among
     them (`04-plan-<model>.md`), Pass 2 (`04-review-<model>.md`),
     owner gate -> `04-plan.md` (ordered).
   - Each item names: the finding number(s) it answers, what it changes (rules, tools, scripts,
     templates, projects), its cost, how it will be tested, and which baseline number it should
     move.
   - The split between models, efforts and plans is a trial one, and the plan names the fixed task
     set that tests it (`01-scope.md`, S9 point 8; added 12-18).
   - Each plan also says how it meets `01-scope.md`, *Done* 7–13, and which designs it weighed and
     why they lost (added 12-18).
5. **Build (no routine gate, except normal house-rule stops):**
   - **Turns throughout** in `C:\Coding\house-style`, non-overlapping item ownership.
   - **The fixed task set runs early**, blind, once the owner has heard its cost and said go
     (S9 point 8). Every build and review turn leaves its line in `turns.md`.
   - **Branch-and-review before `main` (this round only; the owner's 11-30 standing rule stays
     unchanged outside this round):** for every `house-style` build item and any bespoke project
     structural edit, the implementer works on branch `whole/<item>`, writes checks and sees each
     fail before pushing, pushes `whole/<item>`, and switches `C:\Coding\house-style` back to
     `main` before handing off so `session-start.sh` and `STATE.md` stay clean.
   - **Swapped testing + blocking-only review:** the reviewer checks out `whole/<item>`, reads the
     diff against the plan item and house rules, re-runs checks, plants its own faults, runs
     suites, and checks real projects. Either fast-forwards `main` (and removes the branch) or
     posts blocking points. Max one fix round; a blocking point raised twice goes to the owner.
   - **Routine `CARRY.md` syncs batched:** carrying already-reviewed shared templates/hooks across
     sibling projects (verified by `check-shared.sh`) runs in a batch with **one** review pass
     over the batch rather than per-project branch/merge cycles.
6. **Test the outcome (owner gate):**
   - Re-run the Stage 2 audit scripts. Both models write blind verdicts on whether each item moved
     its baseline number and what remains wrong. They judge the trial split too (S9 point 8),
     and *Done* 7–13.
   - One merged report and owner gate: close the round, or send named items back to Stage 5.
7. **`COLLECT.md`:** runs after Stage 6 closes. Its lessons include how this process itself went.

## Anti-loop & review rules

1. **Two passes, then the owner:** blind Pass 1, one Pass 2 response each, no Pass 3.
2. **Pass 2 sorts every point into three buckets:** *Agreed*, *Adopted*, or *Disagree* (reason in
   1–2 sentences + evidence). Preference with no evidence on either side is listed as preference
   for the owner or dropped; it never reopens anything.
3. **Blocking-only review:** only a failing check, broken house rule, wrong fact, or unmet item
   purpose (each shown) reopens work. Everything else is a note for the implementer to take or
   leave.
4. **Same blocking point raised twice goes to the owner** (never argued a third time).
5. **Mechanical merges have no gate:** union with duplicates removed and listed; nothing is decided
   in a merge.

## Fairness & evidence rules

- **Evidence is a pointer:** every finding cites file and line, commit hash, transcript ID and
  step, or a `data/` metric. *Read* and *inferred* are explicitly distinguished.
- **Neither model grades its own model alone:** the models/CLI/effort audit is written by both
  models about both models (and about ChatGPT/Codex from published data until local data exists).
  Self-assessments and priors are explicitly marked (Opus 5.5 declared its 11-30 Gemini trial
  prior; Neon marks any self-assessment of Neon and anchors it in data).
- **Split by measured strength where data supports it, by alternation where none exists.**

## Turns, effort, chunking & gates

- **3-turn blind rhythm per judgment stage:** first model writes Pass 1 blind and stops -> second
  model writes Pass 1 blind, then reads the first and writes Pass 2 -> first model writes Pass 2
  (before reading the second's Pass 2) and then presents the one-screen gate summary (rule 10
  format: agreements briefly, then numbered open calls with recommendation, basis, and
  alternative).
- **Session sizing:** each `go` sized to finish below ~150k; larger stages are split into numbered
  parts in `STATE.md`.
- **Effort:** both models stay at **High** through Stages 0–4. Lower effort is tested deliberately
  in Stage 5/6 once Stage 4 designs the model/effort policy.
- **Gates:** after Stages 0, 1, 4, and 6 (plus the conditional Stage 3 pause if triggered, and
  normal house-rule stops for cost, long fault runs, or changes to an owner-used project).

## When ChatGPT Plus (Codex) arrives

- Joins at the next stage boundary as a third blind author for judgment stages (Pass 1 blind, then
  one Pass 2 reading both others) and takes a share of audit areas and build items. Closed stages
  are not redone.
- Gate summaries show 3-way agreement/disagreement as live comparative data. `STATE.md` gains a
  Codex section; the rest of this process stays unchanged.

## Stage 0 owner decisions (2026-12-17)

1. `whole/<item>` branch-and-review before `main` for `house-style` items and bespoke project
   edits (this round only; standing 11-30 rule unchanged outside this round; implementer switches
   back to `main` after pushing), with routine `CARRY.md` syncs batched for one review pass.
2. Taking turns in `C:\Coding\house-style` throughout Stage 5 as well (no parallel worktrees).
3. Keep both models at **High** through Stages 0–4 (test lower effort deliberately in Stage 5/6
   after Stage 4 designs the policy).
4. No routine gate after Stage 3, except pause briefly if Stage 3a leaves a major root-cause
   disagreement or challenges an established owner preference.
