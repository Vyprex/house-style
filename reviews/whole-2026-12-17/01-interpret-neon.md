# Stage 1 Pass 1 — Neon's blind interpretation (`01-interpret-neon.md`)

Written blind from `owner-brief.md` and `00-process.md` only (before reading `01-interpret-opus.md`
or `01-owner-answers.md`).

## 1. Core thesis

This round is **not** another incremental `COLLECT.md` pass that appends a few rules to `AGENTS.md`
or adds another check to `HEALTH.md`. The owner is asking for a **first-principles structural
review of the entire development system** — how `house-style`, its templates, kit, hooks, scripts,
sibling projects, CLIs, models, effort levels, and session roles work together as one coherent
architecture.

Two signals drive the brief:
1. **Reactive hole-filling has hit diminishing returns.** When something breaks or drifts, the
   system tends to patch the symptom (a prose rule, a health-check item, a manual carry step) rather
   than redesigning the underlying structure so the failure mode disappears at the source.
2. **A clean greenfield test case + an expanding model stack.** Agora was built with the kit from
   day one and still made bad structural decisions and repeated mistakes — showing the gaps are in
   the system itself, not merely legacy debt. At the same time, running Opus 5.5 High or Neon High
   as a single all-in-one orchestrator/implementer/tester leaves clear efficiency and quality gains
   on the table, especially with ChatGPT Plus (Codex) about to enter the mix.

## 2. What `owner-brief.md` asks — item by item

### A. Whole-system structure & repository efficiency
- *Brief examples:* "structurally thinks EVERYTHING through", "the structures themselves", "if we
  are currently doing things efficiently, if the repos are efficient", "projects are often just
  filling holes instead of actually think about everything as whole and doing it structured".
- *What lies behind it:* Evaluate the whole shape of `house-style` and its projects as a single
  machine: document layout (`AGENTS.md`, `SPEC.md`, `STATUS.md`, `DEVELOPMENT.md`, `HEALTH.md`,
  `LESSONS.md`, `DEVICES.md`, `INTERFACE.md`, and prompt files), hook chains, test/gate machinery,
  and session startup/handover overhead. Identify where incremental rules and files have created
  duplication, context tax, unclear ownership, or patchwork workarounds instead of clean,
  self-reinforcing structure.

### B. Quality by construction ("Health checks aren't even that necessary")
- *Brief example:* "We should try to get to a point where 'Health checks' aren't even that necessary,
  because it does it 'perfectly' from the start."
- *What lies behind it:* Periodic `HEALTH.md` audits detect rot *after* it accumulates. Making
  health checks largely unnecessary does **not** mean weakening verification — it means shifting
  guarantees **left** into construction time: stronger project scaffolding (`BOOTSTRAP.md`,
  templates, starter test harnesses), clearer defaults, and automated invariants (pre-commit hooks,
  static/layout/token checks, generators) so the easy path is the compliant path. Every recurring
  `HEALTH.md` finding should be traced to *why it was possible to create in the first place* and
  either prevented structurally or caught automatically at commit/build time.

### C. Agora's greenfield setup and repeated mistakes
- *Brief example:* "Agora's actual setup, it was the first project which was created with the Kit
  from the start ... Agora had many things that it did bad, and many mistakes it repeat multiple
  times."
- *What lies behind it:* Legacy projects can blame pre-kit history; Agora cannot. Auditing Agora
  end-to-end tests whether `house-style`'s greenfield onboarding actually works:
  - Where did `BOOTSTRAP.md`, `WRITE_SPEC.md`, `KIT.md`, or kit APIs/CSS leave ambiguity or make the
    wrong pattern easier than the right one?
  - Why did the *same* mistakes recur across sessions? (Usually because fixes lived in chat or
    long prose instead of becoming executable checks, tight helpers, or structural constraints.)
  - Which failures were `house-style`/kit defects vs. `agy`/model/harness friction?

### D. Carries and cross-project drift
- *Brief examples:* "how the work went (carries)", "how much unnecessary drift we have in the
  projects".
- *What lies behind it:* Shared rules, hooks, and `kit/web/` currently propagate by manual file
  copying (`CARRY.md`) tracked by `check-shared.sh`. That creates carry overhead, stale snapshots
  across projects (`H0` vs. `H8` vs. `H9`), hook lag, and gradual divergence. The audit needs to:
  - measure the real cost and error rate of carries to date;
  - separate **legitimate project differences** from **unnecessary drift** across all repos
    (templates, hooks, kit usage, doc layout, test harnesses);
  - evaluate whether the sync/distribution model itself (manual copy vs. scripted sync, narrower
    shared surface, or versioned vendoring) needs a cleaner design.

### E. Freedom vs. deterministic tools and scripts
- *Brief example:* "if we may leave too much freedom or if we e.g. should do more with tools and
  scripts."
- *What lies behind it:* Prose rules burn context on every turn and depend on probabilistic model
  compliance; deterministic scripts, generators, and linters enforce mechanical invariants at near
  zero cognitive cost. At the same time, over-building brittle bespoke tools creates maintenance
  burden (the very risk behind house-style's existing tools-vs-parts guard). The audit should draw a
  principled line:
  - **Automate / constrain by tool or template:** mechanical structure, syncs, invariant checks,
    boilerplate generation, repetitive verification.
  - **Keep as short prose:** genuine engineering judgment, design taste, trade-off calls.
  - **Prune prose** whenever a tool or template absorbs the invariant.

### F. CLIs, providers, models, and effort levels
- *Brief examples:* "the CLIs, providers, models, effort levels, when what should be used", "We
  actually need to think about the strengths and weaknesses of everything so we actually use
  everything efficiently."
- *What lies behind it:* Move from ad-hoc CLI/model habits to an explicit, evidence-grounded routing
  model covering:
  - **CLI/harness mechanics:** Claude Code (`claude`), Antigravity (`agy`), and soon Codex CLI —
    hooks, subagents, shell/Windows ergonomics, context visibility, background processes, and how
    house-style rules/hooks stay portable across all of them.
  - **Model & effort fit:** when High reasoning is actually needed (architecture, tricky root-cause
    debugging, subtle UX/spec design, independent review) vs. when Medium/Low or faster/cheaper
    models suffice (mechanical edits, doc updates, boilerplate, routine carries, scoped searches).
  - **Real strengths & weaknesses:** grounded in observed project/transcript history rather than
    vague reputation, explicitly marking self-assessments and areas where local data is absent.

### G. Role separation: orchestrator, implementer, and tester
- *Brief example:* "if the way we currently do it, with just always Opus 5.5 high or Neon High,
  both as orchestrator, implementer and tester for itself."
- *What lies behind it:* Having one High-effort session plan, code, and test its own work has two
  structural flaws:
  1. **Self-grading blind spots:** the author tests the assumptions it already holds and misses the
     same edge cases it missed while coding.
  2. **Compute/context waste:** spending top-tier orchestrator effort and filling one long context
     window with mechanical implementation and repetitive verification.
  The audit should design practical role splits — using within-CLI subagents/fresh contexts for
  everyday tasks and cross-model/cross-CLI review or testing for higher-stakes work — weighed
  honestly against **owner coordination cost** so small tasks do not become bureaucratic.

### H. Accounting for ChatGPT Plus (Codex / OpenAI)
- *Brief example:* "Also, I'll probably buy a ChatGPT Plus account as well, so we need to take that
  largely into account as well."
- *What lies behind it:* Design the multi-provider architecture for **three** stacks (`claude` /
  Opus, `agy` / Neon, and ChatGPT Plus / Codex), not two:
  - **Shared repo contract:** keep instructions, checks, and scripts CLI-neutral so Codex gets the
    same guardrails without triplicating config.
  - **Complementary role:** determine where OpenAI/Codex models add the most value (e.g., independent
    code review/bug-hunting, scoped implementation, second opinion on plans, or quota balancing)
    using published capabilities/limits until local project data exists, plus a clean hook-in path
    once the account is active.

### I. Existing real-world data over staged trials
- *Brief example:* "I also don't think that the way we tested Gemini Neon really told us anything, I
  think we should instead use already existing data and apply that to our projects to think
  everything through."
- *What lies behind it:* Artificial, small-N trials have too many confounds to guide architecture.
  Instead, mine the rich operational record already on disk: git histories across `house-style` and
  all projects, `STATUS.md`, `LESSONS.md` (+ archive), `reviews/` (including Agora's history and
  Manhwara's re-audits), `HEALTH.md` findings, `check-shared.sh` drift, and local Claude/`agy`
  session transcripts (token burn, retries, tool errors, context churn, carry effort). Future
  model/effort/role changes should likewise be validated on real scheduled work against Stage 2
  baselines, not synthetic benchmarks.

### J. Open-ended whole-system checkthrough ("these were only examples")
- *Brief example:* "yea, these were also only examples ... an actually full, in-depth checkthrough
  of everything to actually make everything efficient and structured."
- *What lies behind it:* The listed topics are starting lenses, not a hard fence. Stage 2 and Stage
  3 must stay alert for unnamed systemic drags that the data exposes — for instance:
  - kit fault-gate runtime/flakiness (`faults.mjs`, `faults-ran.json`, low-memory timeouts) vs.
    actual defect catch rate;
  - context/startup/handover overhead (`STATUS.md` growth, 150k/+50k splits, doc reading cost);
  - Windows shell friction (Git Bash vs. PowerShell) and two-device workflows (`DEVICES.md`,
    `session-start.sh`);
  - prototype-to-app drift (why built screens still diverge from prototypes and need large
    re-audits).

## 3. Out of scope

To keep a deep structural round tractable and well-bounded:
1. **Product features and kit component batches:** No H10 kit parts, no new app features in any
   project, and no `kit/android/` build-out. Paused carries (Manhwara/Agora H9) and feature rounds
   stay paused until the Stage 4 plan settles the target structure.
2. **Running `COLLECT.md` during this round:** `COLLECT.md` explicitly waits until Stage 6 closes
   (Stage 7 in `00-process.md`).
3. **Synthetic / staged model trials:** No artificial benchmark bake-offs to compare Opus, Neon, or
   Codex. Model/effort decisions rest on existing operational data first, then real-work validation
   in Stage 5/6.
4. **Wholesale rewrites of working application codebases:** Structural fixes land in `house-style`
   (templates, rules, hooks, tools, workflows, kit conventions) and only in targeted, Stage-4-approved
   updates to sibling projects (e.g., batched template/hook/tooling carries or specific structural
   fixes) — not rebuilding apps from scratch.
5. **Unapproved purchases or global device mutations:** Designing for ChatGPT Plus / Codex is in
   scope; purchasing accounts, installing new global CLIs/plugins, or mutating `~/.claude` /
   `~/.gemini` / `~/.codex` requires explicit owner approval.
6. **Speculative tooling without a data-backed failure mode:** Every new script or check proposed in
   Stage 4 must trace directly to a measured Stage 3 finding and justify its maintenance cost.

## 4. What "done" looks like

This round is done when all five conditions hold and pass the Stage 6 owner gate:
1. **Reproducible baseline & whole-system audit (`02-evidence.md`, `data/`, `03-findings.md`):**
   Script-extracted, rule-4-clean metrics from existing repos and transcripts across every in-scope
   area, plus a jointly verified map of root causes (not just symptoms).
2. **Coherent, owner-approved redesign (`04-plan.md`):** An ordered plan that treats repo structure,
   prevention-over-health-checks, tooling vs. prose boundaries, carry/drift reduction, and the
   multi-CLI / multi-model / effort / role-split operating model (including ChatGPT Plus / Codex) as
   one integrated system, with each item tied to specific findings and baseline numbers.
3. **Built and independently verified (Stage 5):** Every approved plan item implemented on
   `whole/<item>`, independently reviewed and fault-tested by the other model, merged to `main`,
   and carried in a reviewed batch to in-scope projects where planned.
4. **Measured outcome against baselines (Stage 6):** Stage 2 audit scripts re-run; both models write
   blind verdicts showing which baseline metrics moved (e.g., drift, automated vs. manual health
   checks, doc/startup overhead, carry friction, check coverage) and clearly listing anything that
   did not move or needs follow-up.
5. **Clean handoff back to normal work:** `STATUS.md` and project pointers reflect the new operating
   model so Stage 7 (`COLLECT.md`), paused H9 carries, and H10 can resume cleanly.

## 5. Questions only the owner can answer

Before locking `01-scope.md` and scripting Stage 2 baselines:

1. **Active vs. archived project scope:** Which repos in `C:\Coding\Projects` are active or likely to
   be worked on again (and should count in drift baselines and Stage 5 rollouts), vs. effectively
   dormant/frozen? (Specifically: which of the H0 projects — Sonora, Prospera, Ventura, Novara,
   Vocara, MacroManager, Minecraft mods — still matter for this round?)
2. **Owner-side pain points not visible in git:** Beyond what repos and transcripts record, what 2–3
   recurring frustrations cost *you* the most time or mental friction right now (e.g., waiting on
   long gates, babysitting sessions, manual UI checks, re-explaining decisions, device switching,
   terminal juggling)?
3. **Provider plans, quotas, and optimization target:** What subscription tiers / rate limits apply
   today for Claude Code and `agy` (and planned ChatGPT Plus), and how do you rank our optimization
   priorities when they trade off: **(a) output quality / zero rework**, **(b) wall-clock speed**,
   **(c) staying comfortably inside subscription caps without extra pay-as-you-go spend**?
4. **ChatGPT Plus timing:** Do you plan to subscribe to ChatGPT Plus *during* this round (so Codex
   joins Stage 3–6 and gets live local wiring now), or after (so we design the multi-provider
   structure and CLI-neutral hooks for it now and plug it in later)?
5. **Tolerance for multi-CLI / multi-role orchestration:** In everyday project work (after this
   joint review), how much terminal/CLI switching is acceptable?
   - Prefer staying in one CLI per session (relying on its built-in subagents and effort levels) and
     crossing CLIs only at big milestones (plans, major reviews, audits); **or**
   - Comfortable switching CLIs per phase (e.g., Plan in A -> Implement in B -> Review/Test in C) if
     a thin file-based handoff makes each switch a one-word trigger?
6. **Appetite for structural changes vs. fixed constraints:** Are you open to bold structural
   simplifications if the evidence supports them (e.g., collapsing/merging shared docs, replacing
   manual `CARRY.md` file copies with a scripted sync or shared package, retiring `HEALTH.md` in
   favor of automated checks, reworking `kit/web` consumption), or are there specific house-style
   conventions you want preserved as-is?
7. **Transcript mining scope (rule 4 sanitized):** Are you fine with Stage 2 scripts reading local
   Claude Code and `agy` session transcripts on this device (`newer`) to compute aggregated metrics
   (tokens, retries, tool failures, session length, effort/model mix — never committing raw text or
   secrets)? Should Stage 2 stick to this device's transcripts, or also wait/collect from `older`?
