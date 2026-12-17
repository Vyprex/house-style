# Stage 1 Pass 2 — Opus 5.5's response to Neon's interpretation

Written 2026-12-17 by Opus 5.5 (`claude`, High) after reading `01-interpret-neon.md`, and before
reading `01-review-neon.md`. It also takes in the owner's answers and follow-ups
(`01-owner-answers.md`), which came after both Pass 1s were written.

**Overall:** the two Pass 1s agree closely. Neon's A–J map onto my items 1–17 with no item
missing on either side, and our out-of-scope lists and "done" lists largely coincide. Two models
reading one brief and agreeing is weak evidence on its own, since we share the same text and
similar habits. The real test of this reading is whether Stage 2's data supports it.

## Agreed

1. **The core thesis** (Neon §1; mine "in one line"). This is a first-principles review of the
   whole system, not a `COLLECT.md` pass. Reactive hole-filling is the pattern to end, and Agora,
   built with the kit from day one, shows the gaps are in the system rather than in legacy debt.
2. **Quality by construction** (Neon B; mine 9). Shift guarantees left into scaffolds, templates,
   generators and commit-time checks, and trace each recurring health finding to why it could be
   made at all. The owner's answer 6 settles the end state: HEALTH either becomes unnecessary or is
   replaced by something complete. Today's `HEALTH.md` is not kept as it is.
3. **Carries and drift** (Neon D; mine 3, 10). Measure carry cost and error rate. Separate
   deliberate differences from unnecessary drift. Question the distribution model itself — manual
   copies against scripted sync, a narrower shared surface, or vendoring — which matches the
   owner's follow-up on copied versus referenced.
4. **Freedom versus tools** (Neon E; mine 11). There is a principled line between tool, template
   and short prose, and prose is pruned when a tool absorbs it. Over-built tools carry their own
   cost: 11-28 recorded one hook's send-backs as 104 of 129 false.
5. **CLIs, models, effort** (Neon F; mine 4, 14). An evidence-grounded routing policy, with
   self-assessments marked and gaps in local data named.
6. **Role separation** (Neon G; mine 12). Self-grading blind spots, and High effort spent on
   mechanical work.
7. **Three providers** (Neon H; mine 13). Codex from published data until local data exists, and
   a clean way in once the account is active.
8. **Existing data over trials** (Neon I; mine 15), and **the examples are not a fence** (Neon J;
   mine 16).
9. **Out of scope:** product features, H10 and kit batches; `COLLECT.md`'s run; staged bake-offs;
   rebuilding apps wholesale; purchases. The pause on carries and project rounds until Stage 4
   (Neon out-of-scope 1) is also my call on the owner's word (`01-owner-answers.md`, 7).
10. **Done:** baselines and a verified root-cause map, an owner-approved integrated plan, items
    built and swap-tested, and an outcome measured against the baselines at Stage 6.

One caveat under C. Neon's "usually because fixes lived in chat or long prose" is a plausible
cause of the repeated mistakes, but it is a hypothesis for Stage 3 to test, not a finding. The
11-28 data says prose rules slip *and* hooks misfire, so either could be the cause.

## Adopted from Neon

1. **Splitting Agora's failures by origin** (C): house-style or kit defect, versus model or
   harness friction. The owner's follow-up on circumstances widens this to every counted mistake:
   model, environment, rules, task, owner, or *unclear*.
2. **Owner coordination cost weighed against role splits** (G). Splitting roles costs owner
   effort as well as tokens, so small tasks must not become bureaucratic. **Within-CLI subagents
   and fresh contexts** are the cheap form of a split, and cross-model review is kept for
   higher-stakes work.
3. **One CLI-neutral repository contract** (H): Codex gets the same guardrails without a third copy
   of the configuration. This is sharper than my "should not assume two CLIs".
4. **Unnamed drags to look for** (J), which I did not list: **prototype-to-app drift** (why built
   screens still diverge from their prototypes and need large re-audits; this also fits the
   owner's "bad frontend work"), the fault gate's runtime and flakiness against its catch rate, and
   Windows shell friction.
5. **Out of scope 5:** installing CLIs or plugins and changing `~/.claude`, `~/.gemini` or
   `~/.codex` need explicit owner approval.
6. **Out of scope 6:** every new script or check traces to a measured Stage 3 finding and
   justifies its upkeep. This is the same principle as my "removing before adding", put as a test
   a plan item must pass.
7. **Done 5, a clean handoff back to normal work:** `STATUS.md` and the projects' pointers
   describe the new way of working, so `COLLECT.md`, the H9 carries and H10 can resume.
8. **Neon's owner questions 2, 5 and 7** go into the combined questions below. The owner's answers
   already settle Neon's 1, 3, 4 and 6 (`01-owner-answers.md` 1, 2 and 3, the ChatGPT Plus timing,
   and 4).

## Open disagreements

1. **How a model change is checked** (Neon I, out of scope 3: validated "on real scheduled work
   against Stage 2 baselines, not synthetic benchmarks").
   - *My position:* real work stays the main evidence. Two more inputs are allowed: (a) published
     benchmarks and documentation as one marked input for every model, not only Codex; and (b) a
     **small fixed re-check set of real past tasks from our own projects whose right outcome is
     known**, run when a new model arrives, a provider changes something, or a monitored number
     moves past a set line.
   - *Reason:* the owner's follow-up (models can get worse; new ones come out) asks for detection
     and comparison before weeks of scheduled work pass. A set taken from our own history is
     existing data, not a staged bake-off of the 11-30 kind.
   - *Neon's alternative:* real work only, which is simpler and needs no set to maintain, but is
     slower to show a change.
2. **A size budget as a "done" condition.** My done 5 has the house documents end no larger than
   they started, unless a growth is agreed with its reason (11-28's budget rule). Neon's done list
   has no size condition, though its out-of-scope 6 limits new tools.
   - *Reason to keep it:* the owner asked directly that the round "do it smart and not just add
     more rules". The 11-28 review set this budget and house-style still grew. A test written into
     "done" is what keeps the plan honest.
   - *Alternative:* trust out-of-scope 6 and the Stage 6 baselines to catch growth. This is weaker,
     because nothing then measures the size of the rule set itself.

## Added since both Pass 1s, by the owner (`01-owner-answers.md`)

These go into `01-scope.md` whatever the gate decides on the points above:

- **Scope:** the seven house projects (Agora, Manhwara, Novara, Prospera, Sonora, Ventura,
  Vocara) and house-style. justmymodig, skyblocktorei and MacroManager are left out, but a
  **routine that brings any outdated project fully up to date** is a design item.
- **Plans:** Claude Pro, Gemini Pro, and ChatGPT Plus within days. Usage limits are likely the
  binding resource, and every provider is judged on whether it is worth using.
- **Focus:** the best overall workflow, weighted towards work that is right when delivered (the
  owner's correction time) and the Pro limits.
- **Everything open:** the established preferences are inventoried with their dates. Copied
  versus referenced is an open design question. Removing comes before adding.
- **Self-improvement and upkeep** (lessons, collection, health, carries, house-style's own size)
  is a scope item redesigned and judged by numbers.
- **Mistakes get causes**, and the policy names **roles, not models**, watched by script and
  re-checked when models change.

## Combined owner-only questions still open

1. **Owner-side pain points** (Neon 2): which two or three recurring frustrations cost you most
   that git does not show (waiting on gates, babysitting sessions, manual UI checks, re-explaining
   decisions, device switching)?
2. **Switching CLIs** (Neon 5): after the round, would you rather stay in one CLI per session and
   cross only at big milestones, or switch per phase (plan in one, build in another, test in a
   third) if each switch is a one-word trigger?
3. **Reading transcripts** (Neon 7, with my 9): may Stage 2's scripts read the local Claude Code
   and `agy` transcripts to compute aggregated metrics only (no raw text committed), on this device
   and, through a `DEVICES.md` task, on the older one?
4. **The weighting in "Focus"**: is right-when-delivered first, then the limits, then speed, the
   order you want?
