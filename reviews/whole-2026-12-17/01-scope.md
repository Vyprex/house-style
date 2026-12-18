# Stage 1 — the agreed scope (`01-scope.md`)

Closed 2026-12-17 at the owner's gate. Built from `owner-brief.md`, `01-interpret-opus.md`,
`01-interpret-neon.md`, `01-review-opus.md`, `01-review-neon.md` and `01-owner-answers.md` (the
owner's answers verbatim). Written by Opus 5.5. Every later stage works from this file.

## The aim

Change the whole system that makes the projects so it is **structured by design, not patched by
incident**: work right when delivered, so audits find little, there is little drift, routine work
lives in tools, and each model, CLI and effort is used where it is worth its cost. Judge from
existing data. Every structure is open to question, down to whether it should exist: ask of each,
"would we build it this way from nothing?" **Removing comes before adding.**

## Projects

house-style and the seven house projects: Agora, Manhwara, Novara, Prospera, Sonora, Ventura and
Vocara. justmymodig, skyblocktorei and MacroManager are left out of the baselines and rollout. S2's
routine to bring any outdated project up to date is designed so it can bring them in later.

## Scope items

Numbered so Stage 2–6 can point at them. Each names the baselines it is judged by (§ Baselines).

- **S1 The shape of house-style.** Templates, prompts (`BOOTSTRAP`, `MIGRATE`, `CARRY`, `HEALTH`,
  `KIT`, `WRITE_SPEC`, `COLLECT`), hooks and checks, `LESSONS.md`, `STATUS.md`, `DEVICES.md`, the
  interface and kit as a whole, and the lifecycle (spec → bootstrap → rounds → health → carry →
  collect). Covers what each costs a session to read, overlap, unclear ownership, and dead weight.
- **S2 Distribution: copied or referenced.** Templates, hooks and kit copied into each project, kept
  in step by `CARRY.md` and `check-shared.sh`, against referencing one central place, a scripted
  sync, a narrower shared surface, or vendoring. Includes **one routine that brings any outdated
  project fully up to date** (possibly replacing or joining `MIGRATE.md` and `CARRY.md`), and the
  real cost and breakages of the carries so far.
- **S3 Drift**, three kinds: (a) shared files off house-style, (b) structure off the templates with
  no recorded reason, (c) a project off its own manifest. Deliberate decisions (rule 2) are not
  drift.
- **S4 Quality at creation.** Why defects `HEALTH.md` finds could be made at all, and what would
  have stopped them when they were written: scaffold, generator, linter, gate, or independent
  review. Includes prototype-to-app drift and frontend quality. Ends with `HEALTH.md` retired, or
  replaced by something complete (owner, answer 6).
- **S5 Agora**, the project built with the kit from the start. Its setup against what was planned,
  and its repeated mistakes. The owner's leads (answer 5) are to be confirmed or refuted: the kit
  not used where it applies, weak frontend work, kit rules (Stillness) broken again and again,
  rounds delivered with mistakes the owner saw at once, and inconsistency. Each failure is split by
  origin (S13).
- **S6 Freedom against tools.** Each rule class gets a decision: tool, hook, scaffold or
  generator, or short prose. Prose goes when a tool takes its job. Hook refusals that are wrong are
  counted as a cost (11-28: 104 of 129 false).
- **S7 Checks and their cost.** Suites, fault runs, gates and low-memory reruns, against the faults
  and defects they actually catch.
- **S8 Sessions and context.** What a session reads at its start, handovers (50k / 150k),
  `STATUS.md` churn, the two-device workflow (an earlier round aimed at seamless switching: does it
  work?), and Windows shell friction. Terminal juggling is Agora's to solve as the owner's future
  interface. Here only what the projects themselves can do.
- **S9 Models, CLIs, providers, effort.** A table **by kind of work, naming roles, not models**:
  spec and design, planning, frontend with the kit, other code, mechanical edits and carries,
  writing tests, reviewing, long reading. Covers Claude Pro, Gemini Pro and ChatGPT Plus (Codex
  from published data until local data exists), each provider judged on whether it is worth using
  at all. Covers the cost of switching CLIs: a new session re-reads its context and no provider's
  cache carries to another. Covers watching models over time (S13) and a re-check when one changes
  (§ Decisions 2). One CLI-neutral repository contract, with no third copy of the configuration.
  **Agreed 12-18** (the owner's `go` on `03-plan-capacity.md`, which holds the figures):
  1. Two tables. **Fit**: the models good enough per kind of work, in order. **Capacity**: accounts,
     price, size, reset. A model change reruns tasks, a plan change edits capacity alone.
  2. Models are compared by cost per accepted piece of work, the owner's corrections and redone
     work included.
  3. Each new task goes, among the models good enough, to the plan whose room would lapse soonest.
     A scarce plan is kept for work where its lead is largest. No switch in the middle of a task.
  4. Before each renewal: what this plan's money buys here, against the best other use of it.
  5. `tools/usage.mjs` reads every plan's limits and works out the sizes. Each account's last
     reading is kept on the device and shown as last seen while it is not signed in.
  6. Stage 4 weighs moving Agora's accounts and limit readings (its parts 3 to 5, on part 2's
     core) ahead of its session screens.
  7. **The yardstick** (the owner's `go`, 12-18, after doubting API dollars), three measures never
     made one: whether a model is good enough for the kind of work, asked first; what share of its
     plan's week an accepted piece takes, read from the plan's own meter; and whether the plan is
     worth its fee for the work it really did. This is how points 1, 2 and 4 measure cost and
     size. The rules are in `03-plan-capacity.md`, *How plans and models are compared*. Stage 4
     decides on `turns.md`, kept from here on, and may change the method if the log shows it wrong.
  8. **A trial split first** (left to Claude by the owner, 12-18). `turns.md` will hold only review
     work, all at High, so it cannot settle frontend, app code, effort or a plan's worth. So:
     - Stage 4 sets a **trial** split of work between models, efforts and plans, each choice marked
       *measured*, *published* or *guessed*.
     - Stage 4 also names the fixed set of real past tasks (§ Decisions 2): which, their known right
       outcomes, which models and efforts, and what it costs of each plan. Frontend and app
       code are in it. It holds **only what existing data and real work leave open** (a model or
       effort never used here, say), as the owner trusts those over trials (the brief; 12-17). It
       runs early in Stage 5, each task blind, once the owner has heard the cost and said go.
     - Stage 6 judges the split on the owner's corrections and Stage 5's real work first, the tasks
       as support. What is still thin stays marked as a trial.
     - **Combinations are compared, not only single models:** who plans, builds and checks may each
       be another model, effort or provider, or all one (the owner, 12-18).
     - A plan's worth is decided at its renewal, after some weeks of normal project work. Until then
       this review's figures are no ground for a larger plan or a yearly one.
- **S10 Roles.** Orchestrator, implementer and tester as one model today, against splits: fresh
  contexts and subagents within one CLI as the cheap form, and cross-model review or testing for
  higher-stakes work. Weighed against coordination cost. The owner's own switching effort can be
  ignored (owner, follow-up to Q1). Handoffs between providers may later be built into Agora.
- **S11 Self-improvement and upkeep.** How lessons are caught, sorted and turned into lasting
  change (`LESSONS.md`, `COLLECT.md`), how quality is kept (S4), how shared parts reach projects
  (S2), and how house-style keeps itself small. `COLLECT.md` runs in stage 7 in the form this round
  gives it.
- **S12 The owner's standing preferences.** An inventory of the standing preferences and owner's
  words, with their dates. Each is kept, changed or dropped at the Stage 4 gate.
- **S13 Efficiency and causes.** Tokens, time and Pro-plan usage by kind of work. Every counted
  mistake gets a likely cause: model, environment, rules, task, owner, or *unclear*. Models are
  compared only on mistakes plausibly theirs, on like work.
- **S14 Open.** What the data shows that nothing above names.

Added by the owner after the gate (2026-12-17), before Stage 2 began, verbatim and in short:

> I sometimes heard that as the Models got better, long MD files aren't really necessary anymore
> and just eat up context and get stale […] Also, you'll look into things like Skills and Agents
> and everything like that anyways too, right?

- **Under S1 and S6:** whether long instruction documents still earn their place with today's
  models — what they cost per session, how stale they get, whether the rules in them are actually
  followed — against short documents, tools, and instructions loaded only when needed. This is
  judged on our data and the providers' published guidance, not on hearsay either way.
- **Under S9 and S10:** every CLI's own mechanisms, across Claude Code, `agy` and Codex: skills,
  subagents and agent types, hooks, plugins, slash commands, MCP servers, background and scheduled
  tasks, and settings. For each: what it would replace or make easier in our workflow, and what
  carries across the three CLIs.

The owner's questions of 2026-12-18 (Stage 2d), answered from the scope above and confirmed by the
owner, in short:

- **Under S4 and S2:** existing code is not cleaned up in this round. The round delivers one
  central routine, the replacement for `HEALTH.md`, that any project runs whenever it chooses to
  clean up and structure its code, and Stage 4 names each project's first pass. The first pass
  should be the big one and later passes should find little, but the routine stays for every
  later pass, since the rules keep changing.
- **Under S11:** the structure is to improve itself, so that no restructure of this size is
  needed again: later change comes in small, continuous steps. This is the aim, not a promise
  (models and CLIs change), and Stage 4's plan shows how it is met.
- **Under S1, S2 and S14:** the kit is questioned as a whole: whether it makes sense as it is,
  whether there is a better way to handle it, and whether it is needed at all. So is what else,
  besides frontend design, should have a central place like the kit (the 3a clean sheets are where
  such candidates surface). Something central for the Android projects may be found and designed.
  Building it needs the owner's go, since `kit/android/` is out of scope.
- **For reading the baselines:** a figure from git history compared across projects also compares
  eras, because the house rules changed throughout (`02-evidence-review-opus.md`, note 5).
- **For the whole scope** (the owner, 12-18: "like always, the things I named are only examples
  [...] maybe we should have looked at the even bigger picture from the start"): what the owner
  names, here and in `owner-brief.md`, are examples, never the scope's edge. Each 3a clean sheet
  starts from the biggest picture, how the owner gets software made at all (across projects,
  devices, models, plans and the owner's own time), not from house-style's present parts. It ends
  with a list of what S1–S14 leave out. Those gaps go to the owner at the start of Stage 3, as
  already set.

## Baselines (fixed in Stage 2, judged in Stage 6)

At least, wherever the data supports them:

- health-pass findings per project, and the share a tool or gate could have caught
- recurring mistakes (the same kind, repeated), with causes
- **mistakes the owner caught after a delivery**, per round and project, Agora's above all
- drift, the three kinds
- carry cost: sessions, hours, breakages
- session cost, time and usage by kind of work and model
- rules held in words against rules held in tools, and wrong hook refusals
- **check and gate overhead against what they catch** (fault-run hours, low-memory reruns, faults
  caught)
- the lesson loop: how long a lesson waits, the share leading to lasting change, how many recur
- the house documents' size, and what a session reads at its start
- **the owner's messages by kind** (corrections, asking again, re-explaining, decisions,
  approvals, waiting), per project and month: the owner's own effort sets categories that neither
  model chose (added 12-17 against the models' anchoring)

## Decisions at the gate (2026-12-17)

1. **What to optimise** (owner: "I'll trust you both"): right when delivered (the owner's
   correction time) first, then the Pro plans' usage. Speed is a **runtime ceiling**, a constraint
   rather than an afterthought, because long hooks and gates interrupt the owner (Neon's
   calibration, adopted).
2. **Checking a model change** (owner: trusts both; Opus 5.5's recommendation, which Neon has not
   answered). Real work stays the main evidence. Published benchmarks are one marked input for
   every model. A small fixed set of real past tasks with known right outcomes is rerun when a
   model or provider changes, or when a watched number passes a set line. Neon may object once, in
   its Stage 2 inventory; if it does, it goes to the owner.
3. **Reading data** (owner: "You can read anything you think helps"): Stage 2 scripts may read
   anything on either device, transcripts included. Commits hold only rule-4-clean aggregates and
   repo-relative pointers, never raw transcript text, device paths or secrets.
4. **Other work** stays paused until the Stage 4 plan. Stage 4 schedules how the H9 carries
   resume.
5. **Codex** joins at the first stage boundary after ChatGPT Plus is bought (expected within days).

## Out of scope

- New product features in any project, H10 and kit batches, and `kit/android/`. **Except** (12-18, left
  to Claude by the owner) a few shared parts Stage 4 may propose, each the owner's to approve by
  name: at least two projects need it now, it serves one of the agreed numbers, and no library or
  simpler way does it as well. It is proven in one project's real work before a second takes it.
- `COLLECT.md`'s run (stage 7) and redoing closed stages.
- Staged bake-offs as primary evidence (§ Decisions 2 is not one).
- Rebuilding apps wholesale. Project changes only as approved Stage 4 items, and per-project code
  cleanup remains project work. An item that replaces what an app stands on (the kit, say) names in
  the plan who moves each app, when and at what cost, or says the app stays as it is and why.
- Changing the CLIs themselves; purchases; installing global CLIs or plugins, or changing
  `~/.claude`, `~/.gemini` or `~/.codex`, without the owner's approval.
- Any new script or check that does not trace to a measured Stage 3 finding and justify its
  upkeep.

## Done

1. `02-evidence.md` and `data/` with the baselines; `03-findings.md` with verified root causes.
2. `04-plan.md`, approved by the owner, as one integrated design. Each item names its finding,
   cost, test and baseline. It includes the routing policy (S9, S10) and a decision for each rule
   class (S6).
3. Each item built on `whole/<item>`, swap-tested by the other model, merged, and carried in a
   reviewed batch where planned.
4. Stage 6: the scripts rerun, blind verdicts written, every item's baseline moved or the item sent
   back by name. **The house documents end no larger than they started** unless a growth is agreed
   with its reason.
5. A clean handoff: `STATUS.md` and the projects' pointers describe the new way of working, so
   `COLLECT.md`, the H9 carries and H10 resume.
6. Stage 4 names when and how the real test runs: the next new project, or the next quality pass
   after the round, finds markedly less than the baseline.

### What makes it worth it (12-18, left to Claude by the owner)

These are results to show. How is open: no means is set here, and one named anywhere in this file
(a split of roles, a kit, a loop, waves) is a candidate that may lose.

7. **Significant is agreed before building:** at the Stage 4 gate the owner agrees a few numbers for
   the whole, each with its baseline and the value aimed at. Which numbers is Stage 4's to propose.
8. **Small gains count together.** Parts are judged by what they do for the whole. One that only
   adds, and serves none of the numbers, is left out.
9. **The whole of what is agreed is built,** and real project work shows early whether it helps.
10. **The owner is asked less:** Stage 4 proposes what runs on without a `go`, what is decided within
    set bounds, and what stays the owner's (`01-owner-answers.md`, question 8).
11. **A way of working stays only where it beat the alternatives** on like work, its whole chain
    counted. One top model alone is among them.
12. **The result can correct itself and shrink,** shown once on a real case before the round closes.
13. **A missed target** has its cause found and is mended once. Missed again, what was built for it
    is taken out, unless the owner keeps it with a reason.

### Against our own bias (the owner, 12-18)

The owner's words, in short: their examples are examples, to be researched and thought through, not
followed closely; nobody is to be biased by the current workflow, house-style or the kit, nor by
the message saying so. This goes before anything above that reads as an answer:

- **The need is fixed, the means are not.** Fixed: the owner gets good software made, with little of
  their time, for what the plans cost. Open: whether house-style, the kit, the projects' shared
  shape, the three CLIs, the plans or any split of roles exist at all.
- **S1–S14 is a checklist against forgetting,** not the shape of the answer. It was drawn from
  today's parts and the owner's examples.
- **Today's system is one candidate,** judged by the same measures as the others, the cost of moving
  away counted. It gets no credit for being there and none is given for being new. Keeping a part is
  as good a result as dropping it, when the evidence says so.
- **The owner's hopes and examples, this passage too, are no evidence** for or against a design.
  What the owner decides at a gate stands.
