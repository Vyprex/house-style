# Stage 1 — the owner's answers to Opus 5.5's Pass 1 questions (2026-12-17)

The owner answered the nine questions at the end of `01-interpret-opus.md` before Neon's Pass 1.
**Neon reads this file only after committing `01-interpret-neon.md`**, with `01-interpret-opus.md`
for its Pass 2, so its Pass 1 stays blind (`STATE.md`). Both models take these answers into their
Pass 2 and the gate summary. Questions shortened; the answers verbatim.

| # | Question (short) | The owner's answer, verbatim |
|---|---|---|
| 1 | Projects in scope: all ten folders? | justmymodig, skyblocktorei and macromanger can be left out, but we'll later need to think about it if we should create routine plans that would do everything necessary to bring any outdated project to the same up-to-date state, including everything relevant |
| 2 | ChatGPT Plus: when, Codex on private repos, current plans? | Claude Pro, Gemini Pro. In itself its fine for it to work on them, but like I said, we need to check if it makes sense, and what the most efficient way is, same as with Claude and Gemini |
| 3 | What to optimise first: owner's time, speed, usage, quality? | A mix of all, or do you think there is something we should focus on more than the rest? Of course if it were possible I'd like perfection in all, but I don't think that's realistic, so I just want the overall best workflow for us |
| 4 | Which established preferences are fixed? | there are too many, many of them probably old, we can talk about all of them |
| 5 | Agora's bad things and repeated mistakes in your words? | Many, I can name a few examples, not using the Kit for everything it's relevant for (and that multiple times), doing bad Frontend work, breaking Kit rules (like for example Stillness) over and over again, always needing me to tell it to check through everything once more after every round it delivered, because I instantly noticed many mistakes. Inconsistency. And probably much more, but you'll probably investigate yourself anyways, right? Just a question |
| 6 | Retire `HEALTH.md` or keep it as a rare confirmation? | If it's unecessary, we can retire it, if it still will be necessary, it's probably too small and incomplete, so we'd need something more complete in general |
| 7 | Carries, project rounds and H10 during the round? | Your decicion, I don't mind either way, if it helps, I can pause the other sessions in the meantime (none of them are running currently), if it's better to do the carries first, we can do that too |
| 8 | Ask the owner less afterwards? | not sure what the topic is, depends on what |
| 9 | Run an extraction script on the older device? | I can do that if you think we should |

## The owner's follow-up, verbatim (2026-12-17)

> sounds good, just a quick question, this work will actually do it smart and not just add more
> rules, will it actually look through the WHOLE concept, be it the House-Style in general, the
> Kit, testing, sessions, context "limits", just the overall workflow, if it's even the right call
> that so many things are copied into the single projects instead of just referencing to a
> centralized point, and just everything like that?

Opus 5.5's reply was yes, with three things made explicit for `01-scope.md`:
- **Every part is open to question, down to whether it should exist:** house-style as a whole,
  the kit, testing and fault runs, sessions and handovers, context limits (50k / 150k), the
  overall workflow, and **copied versus referenced**. Today each project carries copies of
  templates and hooks, and `CARRY.md` and `check-shared.sh` exist to keep those copies in step.
  The alternative is projects referencing one central place, kept as an open design question.
- **Removing comes before adding:** a plan item that adds a rule has to say why a tool, a change
  of structure, or taking something away would not answer the finding. The documents end no
  larger than they started (11-28's budget rule).
- **A known bias:** both models built or ran much of today's structure, so both lean towards
  patching it. Each Stage 3a whole view must ask, for each structure, "would we build it this way
  from nothing?"

**ChatGPT Plus timing** (question 2's missed half, asked again 2026-12-17): the owner will buy
it as soon as the card that pays for it activates, likely within days. Per `00-process.md`,
Codex joins at the next stage boundary after it arrives. Stage 1 goes on without waiting.

And a second follow-up, verbatim:

> it also includes efficient self-improvement and maintenance, that's actually done well, not like
> it is rn, right?

Opus 5.5's reply was yes. **The self-improvement and maintenance loop is a scope item of its own
and is redesigned, not just run:** how lessons are caught, sorted and turned into change
(`LESSONS.md`, `COLLECT.md`), how quality is kept (`HEALTH.md`), how shared parts reach the
projects (carries), and how house-style keeps itself small. It is judged by numbers, for example
how long a lesson waits, how many lessons led to a lasting change and how many recurred, and the
cost of upkeep per project. `COLLECT.md` runs in stage 7 in whatever form the plan gives it.

Three more follow-ups, asked while Neon's Pass 1 ran and recorded after it (2026-12-17), verbatim
with Opus 5.5's replies in short:

> how will we decide which of the three models are worth using, and what the best way to use them
> is? And how deep will we thing about it and for what kind of workflows are we open?

- **Evidence, no staged trials:** (1) our own records per model and kind of work: the owner's
  corrections after a delivery, work redone soon after, faults caught and missed, time and usage;
  (2) published benchmarks, documentation and plan limits (Codex's only source at first, marked);
  (3) this round's blind passes as live comparison; (4) what each Pro plan's limits buy.
- **Result:** a table by kind of work (spec and design, planning, frontend with the kit, other
  code, mechanical edits and carries, writing tests, reviewing, long reading). Each row names a
  model, CLI and effort, weighed right-the-first-time, then limit cost, then speed. Both models
  judge all three. It is an audit area of its own (Stages 2–4), tested on real items in Stages
  5–6, and provisional with a set re-check.
- **Workflows open:** one model doing everything (today), one planning and reviewing while others
  build, builder never testing its own work, a model per kind of work or project, lower effort or
  cheaper models for mechanical work, parallel sessions across the three plans, scripts instead
  of models, and dropping a provider altogether.

> we will also have to factor in circumstances though, since the cause of mistakes can be many
> things, like for example the Environment and me.

- Every counted mistake gets a likely cause: model, environment (shells, low memory, flaky
  checks), the rules (unclear, conflicting, too long), the task (hard, context full), or the
  owner (unclear request, changed decision, late information), or *unclear*. Models are compared
  only on mistakes plausibly theirs, on like work. Owner-caused ones are a cause like any other,
  answered by structure (e.g. a short brief form, one question asked up front), not a mark against
  anyone.

> We'll also take into account that Models can change, like Opus 5.5 or Gemini 4 Neon can get
> worse if Anthropic or Google does something. And also that new models can come out

- The policy names **roles, not models**: the current choice sits in one table, a swap is one
  edit. The Stage 2 numbers (the owner's correction rate above all) keep being collected per
  model and month by script, so a model that gets worse shows. A **fixed re-check** runs on a new
  model, a provider's change, or a number past a set line: a small set of real past tasks whose
  right outcome is known (existing data, unlike the 11-30 trial).

## What follows from them (Opus 5.5's reading; Neon's Pass 2 may disagree)

- **Scope (1):** the seven house projects (Agora, Manhwara, Novara, Prospera, Sonora, Ventura,
  Vocara) and house-style. The three left out raise a new design item: **one routine that brings
  any outdated project fully up to date**, which may replace or join `MIGRATE.md` and `CARRY.md`.
- **Limits (2):** Claude Pro and Gemini Pro (and ChatGPT Plus to come) are entry tiers, so
  **usage limits are likely the binding resource**. Every provider, Codex included, is judged on
  whether and where it is worth using, not assumed in.
- **Focus (3), answered back to the owner:** the best overall workflow. Opus 5.5's view is to
  weight two things most. (a) The owner's correction time: answer 5 says every Agora round needed
  the owner to ask for another check because the owner saw many mistakes at once. Work that is
  right when delivered saves everything downstream. (b) The usage limits of the Pro tiers.
  Wall-clock speed comes after these.
- **Preferences (4):** an inventory of the established preferences and standing owner's words,
  with their dates, becomes an audit item; each one is kept, changed or dropped at the Stage 4
  gate.
- **Agora (5):** yes, the audit investigates for itself. The owner's examples are leads it must
  confirm or refute: the kit not used where it applies, weak frontend work, kit rules (Stillness)
  broken repeatedly, rounds delivered with mistakes the owner saw at once, and inconsistency.
  "Delivered with obvious mistakes" bears directly on brief item 12 (the same model testing its
  own work).
- **Health (6):** the aim is a quality check that is either not needed or complete. Today's
  `HEALTH.md` is not kept as it is.
- **Other work (7), Opus 5.5's call on the owner's delegation:** carries, H10 and project rounds
  **pause until the Stage 4 plan is agreed**. The carry process and the kit's rules are under
  review, and an H9 carry now would be done the old way and then partly redone. Pausing also
  keeps the Pro limits for the round. The baselines measure today's drift as it is. The Stage 4
  plan decides whether the H9 carries run first in Stage 5. Neon may disagree in Pass 2; then it
  goes to the gate.
- **Asked less (8):** the topic is how much models decide and run on their own after the round
  (stages back to back without a `go`, routine choices within set bounds) versus a gate per step.
  No answer is needed now: it comes back as a concrete Stage 4 proposal.
- **Older device (9):** decided in Stage 2, once the inventory shows whether the older device holds
  data the newer lacks (October's sessions). If so, it goes into `DEVICES.md` under `older` as a
  task with the committed script.
