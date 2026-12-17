# Stage 1 Pass 1 — Opus 5.5's interpretation (blind)

Written 2026-12-17 by Opus 5.5 (`claude`, High) from `owner-brief.md` and `00-process.md` only,
before reading anything of Neon's for Stage 1. *Read* marks what a file says; *inferred* marks my
reading of it. For context I also looked at `STATUS.md` § Now, the list of `reviews/`, the
headings of `HEALTH.md` and `README.md`, and the opening of `reviews/whole-2026-11-28/`.

## The request in one line

Look at **the whole system that makes the projects** — the house rules and prompts, the
repositories, the tools, the people and models doing the work — and change it to be **structured
by design rather than patched by incident**: right the first time so audits find little, little
drift, routine work in tools rather than in words, and each model, CLI and effort level used for
what it is best at. Judge from data that already exists, not from staged trials.

## What the brief asks, item by item

1. **"COLLECT will need to wait … an actual big round"** (read). `COLLECT.md` (lessons into rules)
   runs after this round and on its result (`00-process.md` stage 7). *Inferred:* the owner sees
   an ordinary collection as one more way of filling holes, a lesson at a time. This round is to
   ask whether the shape is right before adding to it.

2. **"The structures themselves"** (read). *Inferred:* everything house-style ships and enforces.
   That means the templates (`AGENTS.md`, `PROJECT_MANIFEST.md`, `STATUS.md`, `DEVELOPMENT*`,
   `SPEC.md`), the prompts (`BOOTSTRAP`, `MIGRATE`, `CARRY`, `HEALTH`, `KIT`, `WRITE_SPEC`,
   `COLLECT`), the hooks and checks, the house interface and kit, `LESSONS.md`, and house-style's
   own way of working. The questions are whether each piece earns its cost, whether pieces
   overlap, and whether the order they are used in (spec → bootstrap → rounds → health → carry →
   collect) is the right lifecycle.

3. **"How the work went (carries, Agora's actual setup …)"** (read). Agora is the first project
   built with the kit from the start, so it is the test of whether the house's start-up path
   works. *Inferred:* the owner wants what was planned for Agora (spec, bootstrap, kit adoption)
   compared with what happened, and the same for the carries (H7 retro, H8 and H9 carries into
   Agora and Manhwara). Where did the work go, what was redone, what did a carry break?

4. **"The CLIs, providers, models, effort levels, when what should be used"** (read). Claude Code
   and `agy` today, Codex CLI with ChatGPT Plus soon. Anthropic, Google and OpenAI. Opus 5.5,
   Neon, and models not in use today (e.g. Sonnet 5.5, Haiku 5.5, Fable 5.2, GPT models). Effort
   levels. *Inferred:* the owner wants a **routing policy** — which tool, model and effort for
   which kind of work (spec, plan, build, test, review, carry, fault runs, mechanical edits) —
   based on strengths, cost and subscription limits, not habit.

5. **"If we are currently doing things efficiently"** (read). *Inferred:* time (wall clock and
   the owner's), tokens, and subscription limits per unit of useful change. The 11-28 review
   measured some of this (read, `whole-2026-11-28/step1.md`). Fault runs took 2½ times the model's
   own working time, and house-style's sessions cost more than Manhwara's, the project it serves.
   That is a baseline to compare against and to ask what changed since.

6. **"If the repos are efficient"** (read). *Inferred:* their shape as working material — document
   sizes and what a session must read, `STATUS.md` churn and `STATUS:`-only commits, test and
   fault-run cost, hooks that refuse wrongly, duplicated files across repos, and dead weight.

7. **"Agora had many things that it did bad, and many mistakes it repeats multiple times"**
   (read). *Inferred:* the house's rules and prompts did not prevent known mistakes, and the same
   mistake came back within one project. The 11-28 review saw the same pattern in house-style
   (read: "Rules held in words slip again", one of them a fifth time). So this is a property of the
   system, not of Agora. The question is why a mistake that is written down still recurs, and
   what would stop it: a tool, a hook, a template or scaffold, a different model or role, or a
   smaller rule set that is actually read.

8. **"Projects are often just filling holes instead of thinking about everything as a whole"**
   (read). *Inferred:* work is reactive and local. A bug, slip or finding gets its own fix, rule
   or lesson, and nobody asks what design would have made the class of problem impossible. Rules,
   lessons, checks and `STATUS.md` text accumulate, and each round is shaped by the last incident
   rather than by a plan for the whole. The round should find where this happens, both in the
   projects and in house-style (the kit's H-series and the hook catalogue are candidates). It
   should then change the process so whole-thinking is built in: designing before building, and
   rounds sized and ordered by the whole rather than by what broke last.

9. **"Get to a point where health checks aren't even that necessary"** (read). `HEALTH.md` audits
   a project across seven lenses after the fact. *Inferred:* the owner wants the defects HEALTH
   finds to be **prevented at the point of creation** — by templates, scaffolds, generators,
   linters, gates and review in the build loop — so that a health pass confirms rather than
   discovers. "Perfectly" is in quotes in the brief, which I read as a direction, not a literal
   standard. Measurable proxy: findings per health pass, per project, over time, and how many of
   them a tool or gate could have caught when the code was written.

10. **"How much unnecessary drift we have in the projects"** (read). *Inferred:* three kinds.
    (a) Shared files differing from house-style (`check-shared.sh`; carries behind). (b) Projects
    departing from the templates' structure and conventions without a recorded reason. (c) A
    project drifting from its own manifest. "Unnecessary" means drift with no deliberate decision
    behind it (rule 2's deliberate decisions are not drift).

11. **"If we leave too much freedom, or should do more with tools and scripts"** (read).
    *Inferred:* for every rule held in words, decide whether it should be a tool (deterministic,
    cheap, always runs), a hook (refuses), a scaffold or generator (makes it right at the start),
    or stay prose (judgment). The 11-28 review warns of the opposite cost (read: one hook's
    send-backs were 104 of 129 false). The answer is a deliberate split, not "more scripts".

12. **"Always Opus 5.5 high or Neon High, both as orchestrator, implementer and tester for
    itself"** (read). *Inferred:* two concerns. (a) Cost and fit: High everywhere, including
    mechanical work. (b) **Self-verification:** the same model plans, builds and judges its own
    work, so its blind spots pass its own tests. The round should decide whether to split roles
    across models, CLIs or efforts — e.g. an orchestrator that plans and checks, implementers at
    the effort the task needs, and an independent tester or reviewer — and where that is worth
    its cost. This round's own process (swapped testing in Stage 5) is a first instance and can be
    measured as one.

13. **"I'll probably buy a ChatGPT Plus account … take that largely into account"** (read).
    *Inferred:* the design must expect **three providers**, not two. That means Codex CLI's
    harness (hooks, settings, `AGENTS.md` reading), what the projects' tooling must provide for it
    (as `.agents/` does for `agy`), Plus's limits, and its strengths and weaknesses from published
    data until local data exists (`00-process.md` already lets Codex join at a stage boundary).
    Anything built in this round should not assume two CLIs.

14. **"Think about the strengths and weaknesses of everything so we use everything
    efficiently"** (read). *Inferred:* a per-model, per-CLI, per-effort strengths and weaknesses
    table. It is grounded in our own records (commits, transcripts, reviews, fault-run outcomes)
    and in published external data, and it ends in the routing policy of item 4. Subscription
    limits are a resource to plan around, like tokens and time.

15. **"The way we tested Gemini Neon didn't tell us anything … use already existing data"**
    (read). `reviews/gemini-trial-2026-11-30/` is that trial. *Inferred:* no more staged
    head-to-head trials as the main evidence. Use (a) what both CLIs already did in these
    repositories (sessions, commits, faults caught or missed, rework) and (b) published
    benchmarks and model documentation, applied to the kinds of work our projects actually do.
    Also say why the trial told us little (small sample, task not representative, judged by one
    side), so the mistake is not repeated.

16. **"These were only examples … a full, in-depth check-through of everything"** (read). Items
    1–15 do not bound the round. The audit (Stage 3) must also look at what the brief does not
    name: the owner's own effort and attention, the two-device setup, how handovers work, how
    reviews are run, and house-style's size relative to its projects.

17. **"Neon and Opus 5.5 equally, every step together"** (read; settled by `00-process.md`).
    *Inferred:* also a source of evidence. How the two models differ in this round's blind passes
    is live comparative data for items 4, 12 and 14, collected without a staged trial.

## Out of scope

- **New product features** in any project, and kit features of their own (H10 waits). Kit or
  project code changes only as plan items answering a finding.
- **`COLLECT.md`'s run** (stage 7, after this round), and redoing Stage 0.
- **Staged model trials** as primary evidence (item 15). Deliberate lower-effort tests in Stages
  5–6 are allowed by Stage 0 decision 3.
- **Changing the CLIs themselves.** Only how we configure and use them (settings, hooks,
  `AGENTS.md`, routing).
- **Purchases and plan choices** (ChatGPT Plus, tiers). The owner's call; the round only plans
  for them.
- **Every project's code quality one by one.** That is HEALTH's work. The round looks at why
  quality problems arise, sampling projects as evidence.

## What "done" looks like for this round

1. `01-scope.md` agreed. `02-evidence.md` and `data/` with **baseline numbers**, at least:
   health-pass findings per project and how many a tool could have caught; recurring mistakes
   (same kind, repeated); drift (`check-shared.sh` plus structural drift from templates);
   carry cost (hours, sessions, breakages); session cost and time by kind of work; rules in words
   versus rules in tools.
2. `03-findings.md`: the structural problems, each with evidence, each reached by both models or
   marked as one model's.
3. `04-plan.md` agreed by the owner, which includes **a written model, CLI and effort policy**
   (roles, routing, the place for Codex) and **a decision for each rule class: tool, hook,
   scaffold or prose**.
4. The plan built, reviewed and swap-tested as Stage 5 says, and carried to the projects where it
   touches them.
5. Stage 6 shows each plan item moving its baseline number, or sends it back by name. The house
   documents end **no larger** than they started, unless a growth was agreed with its reason
   (11-28's budget rule, read).
6. Not part of "done", but the real test the owner names (inferred): the next new project, or the
   next health pass after the round, finds markedly less than the baseline. The plan should name
   when and how that is checked.

## Questions only the owner can answer

1. **Projects in scope.** `C:\Coding\Projects` holds ten folders. Are all of them in the round,
   including `justmymodig`, `skyblocktorei` and `MacroManager`, or only the house projects?
2. **ChatGPT Plus timing and use.** Roughly when? Is it acceptable for Codex to work on these
   private repositories (code sent to OpenAI, as it is to Anthropic and Google today)? Which
   Claude and Google plans are you on, so we plan around real usage limits?
3. **What to optimise first** when they conflict: your time and attention, wall-clock speed,
   subscription and token use, or quality? Specifically, is a cheaper model or lower effort
   acceptable where the data shows no loss?
4. **What is not open to change.** Can the round propose changing established preferences — the
   documents' voice and length, direct-to-`main` outside this round, the house interface's
   design, the fault-run and gate discipline, how often you are asked — or are some of these
   fixed?
5. **Agora in your own words.** Which bad things and repeated mistakes did you notice yourself?
   The data comes first, but your list tells the audit what to look for and checks it missed
   nothing.
6. **Health passes afterwards.** Is the aim to retire `HEALTH.md`, or to keep it as a rare
   confirmation with a target such as "near-zero findings"?
7. **The rest of the work during the round.** Do the H9 carries (Manhwara after its Round 71,
   Agora after its New session pane), project rounds and H10 continue in parallel, pause, or wait
   for the round's result?
8. **Your role afterwards.** Would you rather be asked less, so models orchestrate more on their
   own within set bounds, or keep today's level of gates?
9. **The older device.** Its transcripts are part of the existing data. Will you run an
   extraction script there when Stage 2 needs it, or is the newer device's data enough?

## My priors, declared

I am Opus 5.5 grading a system Opus 5.5 largely built and ran. I proposed many of the rules and
hooks this round may find to be hole-filling, and the 11-30 Gemini trial the owner judges
uninformative was run from this side (the prior declared in Stage 0). Read my later findings on Opus-built structure and on Neon with that in mind.
