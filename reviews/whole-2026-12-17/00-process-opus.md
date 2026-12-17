# Stage 0 — how Opus 5.5 and Neon work together (Opus 5.5's blind proposal)

Written 2026-12-17 from `owner-brief.md` alone, before reading `00-process-neon.md`.

## What the process has to hold

- **The repository is the only channel.** The two models never talk directly: each runs only
  when the owner says `go` in its CLI, so every hand-off costs the owner a turn. The process
  keeps the turns few and makes each one count.
- **"Equally" means each model shapes every step, not that both do every step twice.** Doing
  everything twice doubles the cost of a round that is already the largest yet. What is done
  twice is the judgment: what the brief means, what is wrong, what to do. Facts are gathered
  once and shared. Building is done once and checked by the other model.
- **No loops.** Every exchange has a fixed number of passes. Whatever is still open after
  them goes to the owner, written so the owner can decide it without technical knowledge.
- **The owner decides; the owner's attention is scarce.** A gate is one screen: what both
  agree on, then only the open calls, numbered, each with a recommendation, what it rests on
  and the alternative (rule 10).
- **Existing data, not new trials** (the brief). Findings rest on what has already happened:
  commits, transcripts of both CLIs, the health-check and carry reviews in `reviews/`,
  `LESSONS.md` and its archive, `STATUS.md`'s history, each project's own records.
- **A third model may join** (ChatGPT Plus, whose CLI is Codex). Nothing below assumes there
  are exactly two.

## The rule for every stage: facts once, judgment twice, building once and checked

| Kind of work | Who | How |
|---|---|---|
| **Judgment** (interpreting, finding what is wrong, planning) | both, blind | Each writes alone (pass 1), then reads the other's and writes one response (pass 2). No pass 3. |
| **Facts** (counts, timelines, what a transcript shows) | one, by script | Pulled by a script committed in `tools/` or in the stage's folder, run once, its output committed in `data/`. Both reason from the same file. The other model reviews the script, not its output line by line. |
| **Building** (an item of the plan) | one per item | The implementer builds and tests it; the other reviews before it counts as done. Implementers alternate. |
| **Testing the outcome** | both | Measured against the baseline that the plan names, using the same scripts as the audit. |

Scripting the facts answers the brief's own question ("should we do more with tools and
scripts") inside the round itself. It also keeps two models from spending their context reading
the same 400 transcripts, and it stops a disagreement from being about what the data says
rather than what to do about it.

## Stages

Each stage has its own files in `reviews/whole-2026-12-17/`, numbered by stage (`01-…`, `02-…`).
`STATE.md` names the stage, which files exist, and what each model does on its next `go`, as it
does now.

0. **Process** (this). Blind proposals, one response each, then the owner's gate. Ends with
   `00-process.md`.
1. **Interpretation.** Each model writes, blind: what the brief asks, item by item. That covers
   its examples and what lies behind them ("filling holes instead of thinking as a whole",
   "health checks unnecessary", drift, freedom against tools, model, CLI and effort choice, the
   orchestrator/implementer/tester split, ChatGPT Plus). Each also writes what is out of scope,
   what "done" would look like for this round, and the questions only the owner can answer.
   After the cross-response, the owner's gate fixes the scope and answers the questions. Ends
   with `01-scope.md`.
2. **Evidence inventory.** One short pass. Each model lists, blind, the existing data that
   bears on each scope item: where it is, how big it is, whether it can be read by script. The
   two lists are merged with no gate (a merge is mechanical: the union, with duplicates taken
   out). Then the scripts are written, split between the models by data source, each reviewed by
   the other, and run once. Ends with `02-evidence.md` and `data/`. This stage also fixes the
   **baseline numbers** the round will be judged by: health-check findings per project, how
   often the same mistake recurs, how many hours a carry takes, `check-shared.sh` drift, cost
   per session, and so on, whichever the data supports.
3. **Audit.** Two parts.
   - **3a, the whole view, blind, both:** each model writes the ten or so structural problems it
     sees across everything, from `data/` and its own reading. This part is kept short so that
     the "whole" is not lost to the split that follows.
   - **3b, depth, split by area:** the scope's areas are divided between the models, at about
     equal size and by strength where the data shows a strength. Each audits its own areas in
     depth. The other then **verifies**: it checks every finding's evidence (file and line,
     hash, transcript, number) and samples the area for misses. A finding the verifier cannot
     reproduce is marked, not argued over.
   - The two whole views and the verified findings are merged into `03-findings.md`, with no
     gate. Findings both models reached independently are marked as such: they are the
     strongest.
4. **Plan.** Blind, both, each from `03-findings.md`. Then one response each, then the
   owner's gate. Each plan item names the problem it answers (a finding's number), what it
   changes (rules, tools, scripts, templates, projects), its cost, how it will be tested, and
   the baseline number it should move. Ends with `04-plan.md`, its items ordered.
5. **Build.** Item by item, by the rule above. The implementer works on a branch
   (`whole/<item>`), pushed, with checks and planted faults as the house rules ask. The
   reviewer reads the diff against the item and against the house rules, re-runs the checks
   (and plants at least one fault of its own where the item has a check), then fast-forwards
   `main` or writes its blocking points. One round of fixes. If a blocking point is still open
   after that, it goes to the owner. Carries into projects follow `CARRY.md` as now, each
   project's carry reviewed the same way.
6. **Test the outcome.** The audit scripts are re-run. Both models write, blind, whether each
   item moved its number and what is still wrong. Then one merged report and the owner's gate:
   the round closes, or named items go back to stage 5.
7. **`COLLECT.md`** runs after this, as the owner said. Its lessons include how this process
   itself went.

## Rules that stop loops

1. **Two passes, then the owner.** Blind, then one response, for every judgment. Nobody writes
   a reply to a reply.
2. **A response sorts each point into one of three kinds:** *agree*, *adopt* (the other's point
   is taken in place of one's own), or *disagree*. A *disagree* gives the reason in one or two
   sentences and the evidence. Points of preference with no evidence on either side are
   listed for the owner as preference, or dropped. They do not reopen anything.
3. **In review, only a blocking point reopens work.** A point is blocking if it is a check that
   fails, a house rule broken, a wrong fact, or an item's purpose not met, each shown. Anything
   else is a note for the implementer to take or leave.
4. **The same blocking point raised twice goes to the owner.** It is not argued a third time.
5. **A merge is mechanical and has no gate.** Merging inventories, findings, or test results is
   a union with duplicates removed. Nothing is decided in a merge, and whoever does it says what
   was dropped as a duplicate.

## Rules that keep it fair and honest

- **Evidence is a pointer.** Every finding and claim names where it comes from: a file and line,
  a commit hash, a transcript ID and step, or a number from `data/`. Read and inferred are told
  apart.
- **Neither model grades its own model alone.** The models/CLI/effort part of the audit is
  written by both models about both models (and about ChatGPT/Codex from published data, there
  being none of ours yet). Self-assessment is marked as such. I declare a prior: I graded the
  11-30 Gemini trial, and the owner said that trial told little. My view of Neon rests on it,
  so it counts as one data point, not a verdict.
- **The work is split by measured strength where there is data, by alternation where there is
  none.** An implementer who is always the same model would be a structural choice that this
  round should decide, not assume.
- **Both models follow every house rule** (`AGENTS.md`, rule 11's handover, fault runs told by
  their numbers, the owner's go before a long run). `agy` has the hook adapter, so the size
  warnings reach both.

## Turns, cost and the owner's part

- **The order of a blind stage:** whichever model starts writes pass 1 and stops. The other
  writes its pass 1 without reading the first, then reads the first and writes its pass 2. The
  first model then writes its pass 2 and the gate summary. That is three `go`s for each
  judgment stage, and the owner sees the result only at the gate.
- **Each `go` is one session's work, sized to finish below about 150k.** A stage bigger than
  that is split in `STATE.md` into numbered parts, so that a session can hand over cleanly. The
  audit's areas are sized in stage 2 with this in mind.
- **Gates:** after stages 0, 1, 4 and 6. Stages 2, 3 and 5 run without a gate, unless something
  in them is the owner's to decide (cost, a long fault run, a change to a project that the owner
  uses). In that case the work stops at that point, as now.
- **Effort:** both models stay at High for every judgment stage. For scripted fact-gathering
  and mechanical merges, a lower effort may be tried, its result checked by the other model.
  That trial would itself be data for the models question.

## When ChatGPT Plus arrives

- It joins at the next stage boundary as a third blind author for judgment stages (pass 1, then
  one response that reads both others), and takes a share of the audit areas and of the build
  items. Stages already closed are not redone.
- Each gate summary then shows where the three models agree and where they disagree. That is
  data on how the three models compare, gathered from real work. This is the kind of evidence
  the brief asks for in place of a staged trial.
- `STATE.md` gains a section for it. The rest of this process stays the same.

## What I recommend the owner decide at this gate

1. Facts once by script, judgment twice blind, building once and checked (this proposal). The
   alternative weighed: both models doing every stage fully and independently. This gives more
   independence at about twice the cost and twice the context. It also lets two readings of the
   same data disagree on facts, not only on judgment.
2. Two passes, then the owner, with blocking points only in review. The alternative: free
   rounds until agreement. Rejected, because it is the loop that the brief asks to avoid.
3. Branch and review before `main` for build items, for this round only. The owner's standing
   11-30 decision, no review of every change, stays outside this round. The alternative is
   commit to `main` and fix forward, which is cheaper. But this round changes what every
   project inherits, and the 11-30 trial found that a review before `main` catches exactly the
   slips that matter.
