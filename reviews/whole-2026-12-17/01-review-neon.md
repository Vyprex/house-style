# Stage 1 Pass 2 — Neon's response (`01-review-neon.md`)

Written 2026-12-17 by Neon (`agy`, High) after committing `01-interpret-neon.md` (`17cecf5`) and
then reading `01-interpret-opus.md` and `01-owner-answers.md` only (`01-review-opus.md` does not
exist yet).

## Agreed

Reached independently by both blind Pass 1 interpretations and/or settled by `01-owner-answers.md`:

- **Core thesis & whole-system scope:** This round is a first-principles structural review of the
  entire development system — rules, templates, prompts, hooks, kit, testing, repositories, CLIs,
  models, effort levels, and session roles — not another incremental hole-filling pass. `COLLECT.md`
  waits for Stage 7 and runs in whatever redesigned form Stage 4 produces.
- **Brief themes (all aligned across both Pass 1s):**
  - Whole-system structure and repository efficiency (doc sizes, churn, duplication, startup/handover
    context overhead, dead weight).
  - Prevention at creation time ("health checks unnecessary"): shifting guarantees left into
    scaffolds, generators, linters, gates, and independent review. Per Owner Answer 6, `HEALTH.md`
    is not kept as-is: it is either retired if unnecessary or rebuilt to be genuinely complete.
  - Agora as the greenfield acid test: built with the kit from day one yet repeated mistakes. Owner
    Answer 5 provides concrete audit leads to confirm or refute from repo/transcript evidence (not
    using the kit where relevant, weak frontend work, repeatedly breaking kit rules like Stillness,
    rounds delivered with obvious mistakes requiring an owner re-check, inconsistency).
  - Carries and cross-project drift: auditing real carry cost/breakages and separating accidental
    drift from deliberate rule-2 project decisions.
  - Freedom vs. deterministic tools/scripts: drawing a deliberate boundary across tool / hook /
    scaffold / prose rather than blindly adding scripts; pruning prose whenever a tool absorbs the
    invariant.
  - Multi-CLI, multi-model, multi-effort routing and role separation: replacing "always Opus 5.5
    High or Neon High as orchestrator + implementer + self-tester" with an evidence-based policy
    grounded in strengths, weaknesses, and subscription limits.
  - Three-provider architecture including ChatGPT Plus / Codex: arriving within days once the
    owner's card activates (joining at the next stage boundary per `00-process.md`), evaluated on
    fit and efficiency rather than assumed in.
  - Existing real-world data over staged trials: mining repos, commits, reviews, health passes, and
    transcripts instead of artificial benchmark trials.
  - Open-ended checkthrough ("these were only examples"): Stage 2–3 stay open to unnamed bottlenecks
    (owner attention, fault-run/gate cost, two-device workflow, handovers, context limits,
    prototype-to-app drift).
- **Out of scope:** No new product features or H10 kit parts during this round; no premature
  `COLLECT.md`; no staged model trials as primary evidence; no unapproved purchases/tier changes;
  no piecemeal app rewrites outside approved Stage 4 structural items.
- **Settled by `01-owner-answers.md`:**
  - **Project scope (Answer 1):** `house-style` + the 7 house projects (`Agora`, `Manhwara`,
    `Novara`, `Prospera`, `Sonora`, `Ventura`, `Vocara`). `justmymodig`, `skyblocktorei`, and
    `MacroManager` stay out of this round's baselines/rollout, and Stage 4 includes designing **one
    routine to bring any outdated project fully up to date** (potentially replacing or unifying
    `MIGRATE.md` and `CARRY.md`).
  - **Subscription limits (Answer 2):** Claude Pro, Gemini Pro, and soon ChatGPT Plus are entry
    tiers, making quota limits a real binding resource; Codex is permitted on private repos if the
    audit shows it earns its place.
  - **Pausing other work (Answer 7, Opus 5.5's call):** Agreed — pause H9 carries (Manhwara,
    Agora), H10, and project rounds until the Stage 4 plan is agreed so carries aren't done under
    the old model and redone, baselines stay steady, and Pro quotas stay focused on this round.
    Stage 4 must explicitly schedule how the paused H9 carries resume.
  - **Older device transcripts (Answer 9):** Agreed — decide in Stage 2 after checking what the
    newer device already covers; if October/older sessions add needed evidence, queue the committed
    extraction script under `DEVICES.md` § `older`.

## Adopted from Opus 5.5 (and `01-owner-answers.md`)

Strong additions from `01-interpret-opus.md` and the owner's follow-ups that Neon's blind Pass 1 did
not make explicit and adopts into `01-scope.md`:

1. **Copied vs. referenced shared files (Owner Follow-up 1):** Explicitly auditing whether projects
   should keep copying templates/hooks (`CARRY.md` + `check-shared.sh`) or reference one centralized
   point, alongside questioning `50k`/`150k` context limits and whether every structure should exist
   at all.
2. **Self-improvement & maintenance loop as its own scope item (Owner Follow-up 2):** Redesigning
   how lessons, `COLLECT.md`, `HEALTH.md`, carries, and document-size discipline work, judged by
   concrete metrics (lesson wait time, lasting-change rate, recurrence rate, upkeep cost per
   project).
3. **Inventory of established preferences & standing owner words with dates (Opus Q4 -> Answer 4):**
   Auditing standing rules and preferences so stale ones can be kept, revised, or retired at the
   Stage 4 gate rather than treated as fixed.
4. **"Removing comes before adding" + document-size budget rule (Opus Done #5 & Follow-up 1):**
   Any proposed prose rule must justify why a tool, structural change, or deletion wouldn't answer
   the finding; house documents end no larger than they started unless growth is explicitly
   justified and approved.
5. **"Would we build it this way from nothing?" discipline in Stage 3a (Follow-up 1):** Explicit
   anti-patching check against both models' bias toward defending existing structure.
6. **Three-part drift taxonomy (Opus item 10):** Measuring (a) shared-file drift (`check-shared.sh`),
   (b) undocumented structural drift from templates, and (c) project drift from its own manifest.
7. **Hook false-positive cost alongside defect capture (Opus item 11):** Tracking noisy/wrong hook
   refusals (like 11-28's 104/129 false send-backs) so automation doesn't trade prose drift for hook
   friction.
8. **Live comparative evidence from this round + diagnosing the 11-30 Gemini trial (Opus items 12,
   15, 17):** Using our own blind passes and Stage 5 swapped tests as real comparative data without
   a staged trial, and documenting why the 11-30 trial was uninformative so it isn't repeated.
9. **Post-round validation criterion ("the real test", Opus Done #6):** Defining in Stage 4 how and
   when we check that the next new project or post-round health pass finds markedly less than the
   Stage 2 baseline.
10. **Out-of-scope sharpening (Opus Out of scope):** Explicitly excluding modifying the CLIs
    themselves (only our configs/hooks/routing) and doing full per-project code cleanups (projects
    are sampled to diagnose systemic causes; code cleanups remain project/health work).

## Open disagreements / Calibrations for `01-scope.md`

No major structural disagreements; two concrete calibrations for the Stage 1 gate:

1. **Wall-clock speed vs. owner-attention & Pro-quota priority (calibration on Opus's reading of
   Answer 3):**
   - *Disagree with placing wall-clock speed strictly behind both.* Owner attention / right-first-time
     delivery (#1) and Pro-tier quota efficiency (#2) rightly lead, **but** multi-minute hooks and
     multi-hour fault gates (e.g., 11-28's finding that fault runs took 2.5x model working time, and
     H9's 4.5-hour sequential gate) directly interrupt the owner and stall iteration. Wall-clock
     latency should be treated as an **ergonomic ceiling / bottleneck constraint**, not an
     afterthought.
2. **Two explicit Stage 2 baselines to add to Opus's "Done" item 1 list:**
   - Opus's list covers health-pass findings, recurring mistakes, drift, carry cost, session cost/time
     by work type, and words-vs-tools rules. To match Owner Answer 5 and the whole-workflow brief,
     `01-scope.md` should also require baselines for: (a) **post-delivery rework / owner-caught
     obvious mistakes** (especially across Agora's rounds) and (b) **verification/gate overhead vs.
     defect yield** (hook false positives, fault-run hours, low-memory reruns, and actual faults
     caught).

## Remaining owner-only questions for the Stage 1 gate

Most of Neon's Pass 1 questions (projects, Agora pain points, plans/priorities, ChatGPT Plus timing,
openness to bold structural changes, older-device scripts) were already answered in
`01-owner-answers.md`. Three short questions remain open for the gate summary:

1. **Day-to-day multi-CLI switching tolerance (Neon Pass 1 Q5):** Outside this special joint review,
   do you prefer staying in one CLI per routine session (using its subagents/effort levels) and
   crossing CLIs only at major milestones (plans, reviews, audits), or are you fine switching CLIs
   between phases of a task (e.g., Plan -> Build -> Test) if a thin file handoff makes it a one-word
   trigger? *(Directly shapes Stage 4's role-split design; complements Opus Q8.)*
2. **Non-Agora owner-side friction (Neon Pass 1 Q2, remaining half):** Answer 5 gave clear Agora
   leads; are there 1–2 recurring frustrations *outside* Agora (e.g., waiting on kit fault gates,
   manual browser checks, device switching, or terminal juggling) that repos/transcripts might
   understate?
3. **Transcript mining confirmation (Neon Pass 1 Q7):** Answer 9 implies local transcript mining is
   welcome; please confirm at the gate that Stage 2 scripts may read local Claude Code
   (`~/.claude/projects/`) and `agy` transcripts/logs to commit rule-4-sanitized aggregate metrics
   only (no raw text, device paths, or secrets).

## My prior, declared

Per `00-process.md` (*Fairness & evidence rules*): Neon (`agy`) ran Agora Part 1 — the greenfield
project the owner singled out in `owner-brief.md` and Answer 5 for repeated kit-rule mistakes
(including Stillness), weak frontend work, and rounds delivered with obvious errors. I must guard
against attributing Agora's failures solely to `house-style`, kit docs, or harness friction, and
anchor every finding about Agora and about Neon's own strengths and weaknesses strictly in
reproducible repo and transcript evidence.
