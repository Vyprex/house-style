# Stage 3a — Codex whole view, 2026-12-18

## What is missing on first reading

Blind to both other views. This opening uses only the dispatch, standing instructions, handover,
`01-scope.md` and `02-evidence.md` (B numbers below), before inspecting the present design.
I neither built nor ran the system. My prior is to favour small reversible changes with an
observable result. That can undervalue coherence across apps and a solo owner's memory aids.
Self-assessment (S9/10) — B6 has no Codex production history. This entry turn tests onboarding
only. I have no basis to assign myself any specialty or claim a plan pays for itself.

The missing unit is **one change the owner can use**. From the baselines I can count work almost
everywhere except across its two ends. When did an agreed need become usable on the intended
device, what did the owner have to correct to get there, and did it stay fixed? B3 has five
detected Agora deliveries, zero nearby fixes, two owner mentions and 22 friction messages in agy.
These could all be true of the same history. None supplies the denominator for the others.
S4/5/13 already allow reconstructing that chain. S7/8/9 need the same unit to distinguish waiting
on the critical path from unattended work and repeated context loads from useful second opinions.
Stage 6 needs comparable *new* opportunities to fail. Rerunning cumulative counts the morning
after a rule change can measure installation, seldom prevention. Keep unobserved outcomes open.

Two decisions would extend the brief beyond improving how selected work is made.

* **W1 — choosing work across the seven.** Include a small portfolio decision about when to
  defer even a correct house upgrade until a project is next used? I recommend yes, restricted
  to shared maintenance cadence. B4/B5 show five H0 consumers with repeated sync work. A uniform
  calendar is simpler but gives no weight to expected use. Activity is no proof of owner value.
  Leave product priorities to the owner.
* **W2 — after delivery.** Include whether the owner can get back to a known working version
  with their existing data after a bad update? I recommend a read-only inventory of evidence for
  that promise at the point of use. B1/B3/B8 end at reviews, reports and tests. The cheaper
  alternative is to stop at the reviewed revision and explicitly leave recovery to each project.
  No deployments, data access, new features or recovery implementation proposed here.

## From an empty directory

Give the owner one place to choose the next useful outcome and see what needs a decision.
For each project keep a small current record in its repo. One worked example specifies the
starting state, action and expected visible result on the real target. Keep the last working
revision, the open difference, who can resolve it and the cheapest way to reproduce it. A new
session on either device can continue with that alone plus the code. History stays in git.
If the owner decides a tradeoff, record it once beside the example or policy it changes.

Use the three plans as a pool. Keep one implementer through a coherent change while context is
useful. Give a fresh tester the example and candidate revision before the implementation story
when a mistake would be expensive or hard to see. Escalate across providers only for expected
additional coverage or capacity. Compare similar completed changes including rework and reload
cost. A cheap edit may need neither a planner nor a second session. Expose decisions and elapsed
blocking time to the owner, keep routine resumes mechanical.

Share one versioned way to start, check and update a project from a clean checkout. Select by
capability (web UI, native app, data migration), with a preview of local exceptions and one
repeatable check after applying. Keep runtime dependencies usable offline. Centralise reusable
behaviour with examples, including nonvisual cases such as opening old saved state. For web,
keep a small library only where two apps really want the same behaviour. Share intent and test
cases across unlike platforms. Leave novel interactions local until their second use.

Close the change by exercising the example in the consuming app, with any target gap explicit.
Retain the cheapest check that would catch a repeat. On the next similar change look for the
same escape and retire redundant instructions or checks. This gives the owner a way to shrink
the system even when every individual addition sounded sensible.

## Against the working system

My leading inference is that **the system checks the pieces much more reliably than the
connections between them**. It already has the right end point in rule 9. Preserve real-target
closure, numbered owner decisions, durable cross-device checkpoints and the kit's local copy.
I would remove repeated retelling before removing any of those. Below, R is read, I is inferred.
Project paths start at their repo. Data keys refer to the committed Stage 2 snapshot.

1. **Delivery and confirmation are easy to conflate (S4/5/13).** R — `templates/AGENTS.md:99–110`
   separates presentation, closure and deferred checks. Both Agora hits in
   `project-quality.json:73–77` are STATUS-only. `c374816` records a visible mismatch after
   green checks, `aebdb4b` a pace follow-up after approval with thresholds still to decide.
   I — count the former as an escape to owner review. Split the latter into a possible display
   defect and a decision. A fix after closure misses both kinds of review burden. Trace the
   first showing through the next attempt, including clean showings.
2. **The kit cannot guarantee a composed screen (S1/4/5).** R — Agora `c374816` names Folder,
   Recent and CLI. Today's `Agora/tests/run.mjs:90,138–157` checks positive pair counts for
   routes and runs Playwright separately. `checks/align.mjs:64–65,102–108` measures centres or
   baselines. Equal heights and opening a dialog do not follow from a positive pair count.
   `interface/INTERFACE.md:461–482` also concerns what stays still through a state change.
   I — require evidence of the interaction in the consumer before adding another primitive.
   Inspect the historical test at `Agora@8f608b5` in depth before assigning blame. B2's 98
   motion hits cannot prove Stillness violations. Keep shared behaviour, question the rest
   part by part against repeated use and cost of overrides.
3. **A pinned app can have a moving test (S2/3/8).** R — `Agora/tests/run.mjs:9–15,90–94`
   takes its server, CSS and layout tool from the project but tokens and alignment from the
   sibling checkout. `check-shared.sh:12–23` checks kit bytes at the tag. The start hook can
   advance the sibling (`.claude/hooks/session-start.sh:55–66,79–85`). I — two devices can
   judge the same revision differently even in sync with their respective remotes. Separate
   reproducible acceptance at the declared version from advisory checks against latest.
   No observed failure claimed.
4. **Update delay has two meanings (S2/3/12).** R — `README.md:73–76` promises same-go
   shared changes, yet `STATUS.md` § Now (DEVICES entry) deliberately defers the hook to
   carries. B4 `driftSharedSummary` has seven such differences. `CARRY.md:14–37` sizes a
   web kit copy even for a first carry. I — untangle required tooling, optional UI adoption
   and genuine local edits in one update preview. W1 challenges same-go distribution for
   nonessential changes only. A required safety fix still warrants immediate propagation.
5. **The test inventory loses the target (S4/7/14).** R — B8 `project-quality.json`
   `checks` reports zero for five. Their AGENTS test/target lines name pytest and a book
   (Novara:242–243), Gradle and a phone (Prospera:245–246, Sonora:249–250, Ventura:240–241),
   Cargo and measured checks (Vocara:255–258). Prospera's manifest:238–240,265–267 describes
   migrations and a real upgrade test. I — share the question “can the prior version's
   example still be opened?” across stacks, leaving the runner local. Forward migration
   alone cannot answer W2. A shared Android implementation has yet to earn its upkeep.
6. **Prevention is commissioned late (S4/11).** R — `HEALTH.md:10–21,43–63` puts checks
   and architecture boundaries in a dedicated round. Manhwara `2c24799` and `2d2f26c`
   open and close **one** Round 52, including guards before H5. `scripts/project-quality.mjs:91–100`
   counts matching commits. I — bring the relevant boundary example to first construction,
   then reuse it in the central routine on demand. Keep a deeper sweep for existing debt.
   There is no six-project control group proving an audit unnecessary.
7. **Gate value is measured one step short (S7/13).** R — B8 records 274 minutes for H9.
   `kit/measure/gate-misses.mjs:1–14` estimates whether today's selector would include
   historical misses and even flags cases influenced by the repair. I — that is useful for
   selection. It cannot say which application failures would have escaped without a gate.
   Trace a sample to changed assertions and subsequent regressions before cutting expensive
   tests or treating background minutes as owner delay.
8. **A resume looks like consent (S1/6/8/12).** R — `templates/AGENTS.md:125–142` explicitly
   asks for a clear and go. `scripts/owner-kinds.mjs:124` groups short replies as approvals.
   B11 counts 1,347 of 1,369 Claude approvals in that bucket. B10 records 1,309 STATUS-only
   commits. I — protect the saved decision and next action, distinguish resumes from real
   choices before automating either. The 50k/150k thresholds and document lengths alone do
   not tell us whether the next session found the decision without asking again.
9. **Provider comparisons change the working conditions too (S6/8/9/10).** R —
   `02-codex-setup.md:33–46,81–86` records missing automatic checks. On this entry I had to
   invoke the start check manually with bundled Bash. B6's `byProject` has three Claude
   Agora sessions against 169 agy. I — make the underlying check independently callable and
   confirm invocation before attributing adherence to a model. Prefer thin CLI adapters
   over three copies of policy. Compare author alone vs independent tester on like risks,
   counting what the tester uniquely found and the extra read. No effort ranking follows.
10. **A lesson has a decision but no reliable follow-up (S1/11/12).** R —
    `COLLECT.md:15–20,44–69` gathers, decides and distributes. B9 `openLessons.summary`
    has 136 batch resolutions, `archive.recurProxy` searches a separate stream. B10 shows
    interface bytes more than tripled while template AGENTS stayed roughly level.
    I — sample the next eligible change after a lesson, including dropped ones. Retire
    duplicate prose where an effective check exists. Moving words to on-demand skills can
    save reading but cannot show that the lesson worked.

## One top-up, in priority order

New extraction needs within scope, for review alongside the other authors' requests. Reuse
existing readers. No new collection for W1/W2 pending the owner. The older device is already queued.

* **T1 — review episodes (1, 2, 8, 9).** Index git changes to Now/Next/Done by project,
  round or screen and revision. Join candidate first showings, deferrals, confirmations and
  rework to same-project session intervals where possible. Include unmatched and ambiguous
  cases and clean samples. Stratify by era and CLI. Output aggregate counts and commit pointers
  only. Verify a sample manually including B11 other and short replies. A time gap is neither
  consent nor minutes spent correcting. This is the priority if only one join proves feasible.
* **T2 — what actually runs (3–6).** From each declared test entry follow local runner calls
  to suites and sibling inputs, distinguishing pinned, live, manual and unresolved dynamic
  edges. Include native runners. Contrast with observed commands where available. A declared
  test and an observed invocation still do not prove a specific assertion ran.
* **T3 — opportunity after a change (7, 10).** For a bounded set of lifted or dropped lessons
  and gate repairs, index the next touches to affected files after adoption in each consumer,
  excluding sync-only commits. Return candidate revisions and unexposed cases. Human review
  decides applicability and recurrence. Prefer this to refining historical totals alone.

Stage 6 should compare like opportunities after adoption to the historical sample, leaving
the first real use pending where necessary. No change to a standing rule is made in this pass.
