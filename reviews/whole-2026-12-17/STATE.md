# Joint review dispatch (`reviews/whole-2026-12-17/`)

When the owner says **`go`** in `C:\Coding\house-style`, identify which model you are (**Opus 5.5**
in `claude`, **Neon** in `agy`, or **Codex** in `codex`) and run **only** your part of the current
step below. Below, *you* is that model and *the others* are the other two. Respect every "do not read
yet" guard so blind passes stay blind. One session at a time in this clone (`00-process.md`).

Closed stages:
- **Stage 0 — Process** (closed 2026-12-17): `00-process.md` (from `00-process-*.md`,
  `00-review-*.md`).
- **Stage 1 — Interpretation** (closed 2026-12-17 at the owner's gate): **`01-scope.md`**, the
  scope every later stage works from (from `01-interpret-*.md`, `01-review-*.md`,
  `01-owner-answers.md`).
- **Stage 2 — Evidence inventory, scripts and baselines** (closed 2026-12-18; the two 2d mends in
  `02-evidence.md` confirmed by Opus 5.5 at the start of its 3a turn, 12-18): `02-codex-setup.md` (Codex 0.178.0 ready), `02-inventory.md`, 7 extraction
  scripts under `scripts/` + `data/`, **`02-evidence.md`** (verified in `02-evidence-review-opus.md`,
  mended 2026-12-18 for B1, B2 and all 5 notes). `older` device transcripts (`transcripts-claude-older.json`,
  `transcripts-agy-older.json`) in since 12-18, not yet read into `02-evidence.md`.

## Current stage: Stage 3 — Audit (no routine gate; conditional pause)

What to read is said in *Step 3b*. Each `go` is sized to finish below ~150k. Rule 4 clean: aggregates
and repo-relative pointers only, never raw transcript text, device paths, or secrets.

**Every turn, first and last: read your plan's meter** and leave its line in `turns.md`, which says
how (agreed by the owner, 12-18).

**Every turn, last: rewrite the Relay line**, in the same commit as **Next**. `scripts/relay.mjs`
reads it and starts the next turn with no word from the owner (the owner's `go`, 12-19), so the owner
cannot answer until the turn ends. Questions are welcome: never guess at what is the owner's to decide.
Finish what does not rest on the answer, or stop at once if the whole turn does. Write the next turn's
line, `turn 4, claude` or `turn 3 part 2, codex` for a turn gone on with, only if nothing waits for the
owner. Otherwise write `stop, ` and the question in short, in full under **Next**: a question, an action
refused that the turn needed, a finding the owner should hear first, and always after turn 17. In doubt,
stop. Never go round a refusal. The last message says what was done and what was decided without the
owner, even if nothing. **After a stop,** the owner answers in the CLI whose turn it was: that session
finishes what waited and writes the next turn's line, and the owner starts the relay again.

**Relay:** stop, Sonora's library has no backup that was ever tried: make copies now, before the review goes on?

**The `older` device's data** is in (12-18): `data/*-older.json`, six files beside the `-newer` ones.
`02-evidence.md` and the areas below were written without them and still name the gap: read the
files where they do. Both devices' top-up outputs list the same commits: merge by hash, never add.
- `headMismatches` is empty. House-style's head is `b91e290` in them and `013994c` in the `-newer` files;
  the seven projects' heads are the same.
- A/B window: 39 Claude sessions, all house-style's and Manhwara's, and 4 of `agy`. None of the five
  H0 projects': their older sessions are in `transcripts-claude-older.json` alone (Novara has none).
- Of the 142 commits unmatched on `newer`, 86 are matched or ambiguous on `older` (Manhwara 45,
  house-style 34, Agora 7) and 56 have none on either device, the H0 projects' 43 among them.
- Labels (Opus 5.5, the keys unopened till all were given; the `-newer` ones are Codex's): 80 messages
  and 40 refusals of Claude's, 11 and 1 of `agy`'s. No refusal was false; one is unclear, a rule 4
  one whose text the hook hides. One message drawn is the task that asked for this collection.

**Next — the owner's answer, then 3b, turn 13, Codex (`go` in `codex` here).** Turn 12 is done: Area I is
`03-depth-I.md`, complete. It stopped for a finding the owner should hear first:

> Sonora's library (reading progress, bookmarks, your rules) is only on the phone. It was erased once, on
> 08-15. The app cannot make a backup, and nobody has checked whether Android's own saves it. Prospera and
> Ventura can make a backup, but no restore was ever confirmed on your phone. **Do you want copies made now?**
> Recommended: yes. With the phone connected, a session in Sonora pulls a copy of its database (it only
> reads, `DEVELOPMENT.md` there has the command), and you make one backup each in Prospera and Ventura from
> their Settings. A backup inside Sonora, and trying the restores, wait for Stage 4. The alternative is to
> leave all of it to Stage 4: nothing has been lost since 08-15, but until then a lost or broken phone
> takes Sonora's library with it.

The answer is the owner's, in `claude` here. That session notes it, then writes **Relay:** `turn 13, codex`.
Nothing in the review rests on it.

**Turn 13, Codex:** check I and J (`03-check-I.md`, `03-check-J.md`) per *Step 3b*, at most 5 KB each.
Turn 12's meter is in `turns.md`. Turn 14 is Opus 5.5 in `claude`, K and
L-OpenAI and others.

Open designs closed 12-18 (Opus 5.5): the three designs are compared in `03-design-differences.md`
and S1–S14 and D1–D14 are split into the twelve areas below. The logs and dispatches of the closed
steps, word for word, are in `STATE-log.md`. No turn has to read it.

### Owner decisions after the blind views (2026-12-18)

All three want earlier checks of what reaches the owner, simpler updates, less repeated
handover work and independent eyes where mistakes cost most. Opus emphasises fixing after
the fact, Neon enforcing process over product, Codex gaps between component checks and use.
These can coexist. One consequential split remains over Agora. The three High settings
are unmatched. These are hypotheses for verification, not findings merged ahead of 3b.

Agreed scope for investigation only, with alternatives. O, N, C refer to the three
whole views (Opus §3–4, Neon §3, Codex W1–W2 and problems 1–10).

1. **Portfolio (O2, N1, C1).** Include when shared upkeep is worth doing, including deferral
   of nonessential syncs until next use. Five H0 projects still incur sync work (B4–5).
   Leave product priorities and hard time budgets out. B6 lacks the older device.
2. **Owner review and recovery (O3, N2–3, C2).** Include low-effort visual review, reporting
   a real-use failure and a read-only inventory of update, backup and recovery evidence.
   Rule 9 covers the target but leaves the return path project-specific. Defer deployments,
   access to personal data and feature work.
3. **Infrastructure (O1, O4, N4–5).** Keep the house usable locally and independent of Agora.
   Consider quota overflow, shared CLI checks and cross-stack verification under S1/9/10/14,
   Android design only. Defer hosted CI and making Agora a prerequisite. Remote capacity
   could relieve B8's memory pressure but adds an external dependency.
4. **Standing choices.** Let 3b compare alternatives to the custom kit and configurator,
   same-go copying, slow tag gate, direct-to-main for UI or high-risk work and rule 11's
   handover thresholds, clear/compact policy and rewrites. Keep all current rules in force
   until decided at Stage 4. No listed choice was protected from review. The alternatives range from
   pinned local copies (C) to packages (O/N), narrower gates (O/N), and independent review
   where warranted (all). Compare against current cost and owner escapes before changing.
5. **Agora cause.** Keep model attribution open (O10, C2/9). Neon P4 infers a model effect
   even across shared projects. B6/B11 do not match tasks or review opportunities. Check
   like work and leave unresolved cases unclear, rather than routing by that inference.

**Evidence cautions for 3b.** Opus 5 conflates the fast kit commit check with executing
faults. `kit/web/test/faults.mjs:34–47` says `--planted` runs none. Review the separate
tag gate. The 104/129 historical false refusals in S6/B7 concern the retired fault-run
Stop hook (`reviews/whole-2026-11-28/step1.md:75,143`), so measure shell-guard separately.
Manhwara's two health commits cover one pass (C6). Preserve the blind originals.

### Step 3b — Depth, checks, merge (dispatched 12-18, Opus 5.5)

**At the start of a turn** read this file, `01-scope.md`, and `00-process.md` from *Anti-loop & review
rules* to *Turns, effort, chunking & gates*. Then, for your area only, its D entries in
`03-design-differences.md` (with *What the designs could not know* at its top) and the sections of
`02-evidence.md` named here. Read the rest of either only where a finding needs it.

| Turn | Who | Check first | Then read and write |
|---|---|---|---|
| 1 | Neon | | A |
| 2 | Neon | | G |
| 3 | Codex | A, Manhwara's carries and the idle projects | B |
| 4 | Opus 5.5 | A, Agora's carry. B, Agora's faults | C |
| 5 | Codex | G, C | |
| 6 | Neon | B, all but Agora's faults | D |
| 7 | Codex | | E |
| 8 | Opus 5.5 | | F |
| 9 | Neon | E, F | |
| 10 | Codex | D | H |
| 11 | Neon | | J, L-Anthropic |
| 12 | Opus 5.5 | | I |
| 13 | Codex | I, J | |
| 14 | Opus 5.5 | | K, L-OpenAI and others |
| 15 | Codex | L-Anthropic | L-Google |
| 16 | Neon | H, K, L-OpenAI and others | |
| 17 | Opus 5.5 | L-Google | the merge |

**Why so.** Manhwara's carries and most of house-style are Claude's work, Agora's carry and nearly
all of Agora `agy`'s (Top-up A.2), so each part is read or checked by a model that did not do it.
Where a reader did do part of it (Agora's carry in A, for Neon; Manhwara in F and I, for Opus 5.5),
or designed one of the candidates, the file says so at its top. Two Neon turns come first because
Gemini's week lapses soonest (12-20), with most of it unused. Areas that others rest on come early:
B serves C, D, F, G and K, A serves H, D serves F, E serves K. An area not yet checked may be used,
marked *unchecked*. G is written before B, so its check in turn 5 also asks whether B's faults
change it.

**The areas.** Files: `03-depth-<letter>.md`, checks `03-check-<letter>.md`, L's parts
`03-depth-L-<provider>.md`.

- **A. Carries and idle projects** (S2, S3, D3, D11; B4, B5). Read three carries through: Manhwara's to
  H7 and to H8 (`reviews/carry-h7-retro-2026-12-12/` first) and Agora's to H8. What went to copying, to
  adapting screens, to recording, to mending? Sample the 86 carry-fix commits: did the shared change
  break the app, or had the app drifted? What did the 7–9 commits since 12-01 give each idle project?
  The drift of all three kinds, and what one routine to bring any project up to date must handle.
  *Without `older`:* most H7 sessions, so its hours rest on commits.
- **B. The faults the owner found** (S13, D5; B3, Top-up A). Of any kind, the interface or not: the
  46 commits, the 8 corrected episodes, and Agora's corrections in the transcripts, as its commits
  rarely name the owner. Sort each: arithmetic could have caught it, a picture shows it, only use
  shows it, or it is taste. Note too whether it fell on a kit part, an overridden one or the
  project's own, its likely cause (S13's list, *unclear* allowed), and the check that had passed.
  Where a fault can be measured, measure the commit before its mend. Open UI-Lens. *Without
  `older`:* the Compose apps' faults are known from commits alone.
- **C. Agora** (S5; B, Top-up A and C). Its setup against what was planned, the owner's leads
  (`01-owner-answers.md`, answer 5) each confirmed or refuted, each failure split by origin (S13).
  Decision 5 above holds: no blame by inference. Includes the prototypes' controls lead, below.
- **D. The kit against stock** (S1 and S14 for the kit, D2; B4, `interface/INTERFACE.md`). Each of the 29
  elements: does a stock control or a maintained library do it, what did the owner ask for by name that it
  lacks, who uses it? The same wish or mend in two or more apps, from the 83 waiting entries. The configurator,
  looks and variants, and `INTERFACE.md`: what would have gone wrong without each? Its checker opens
  D2's three sources, as Neon's own design rests on one of them.
- **E. Sessions, handovers, two PCs, what the owner is asked** (S8, D8, D9, D10; B6, B10, B11, Top-up B.2,
  B.3). Sample at least twelve handovers over Agora, Manhwara and house-style and both CLIs: what the
  next session used from § Now, what the commits alone would have told it, whether the owner explained
  again. Waits inside sessions, which questions changed what was built, how long work is cut to fit a
  session, Windows shell friction. Can the owner's time be given as a number at all? *Without
  `older`:* how work moves between the PCs is half seen.
- **F. Code the projects have in common** (S14, S2, D14; `data/project-quality.json`). *Code in common*, below,
  and how many of the apps' screens are plain settings, lists and dialogs (Codex C). Its checker opens
  SlopCodeBench.
- **G. Gates and planted faults** (S7, D7; B8, Top-up D). The 61 miss commits read: did a mended check
  later stop a real fault, or would one have reached an app? What the kit's plain suites caught before
  a tag, told apart from the gate. The recurrence samples of Top-up D. What the hours bought. *No
  fault or kit run:* records only. Decision 4's cautions above hold.
- **H. Rules, hooks, standing preferences** (S6, S12, D4; B7, B10, Top-up B.1, B.3). Each of the 15 rules
  and each hook: followed or not, what happened when not, held by a tool already, or done by the
  models unasked? The manifest and its recorded decisions the same way. The 226 preference lines
  reduced to distinct ones, with dates, for the owner to keep, change or drop in Stage 4. Open
  *Evaluating AGENTS.md*.
- **I. Quality at creation, and getting back** (S4, D13; B1, Top-up C). What would have stopped each kind
  of defect `HEALTH.md` found when it was written, and how many came back since. What any routine in
  its place must do. Then the 58 recovery pointers: for each app holding data that cannot be made
  again, is there a tested restore, and can the build before open the data after an update?
- **J. The shape of house-style and the lesson loop** (S1, S11; B2, B9, B10). Each prompt, template and
  document: what it costs a session, who used it and when, what overlaps. Which lessons led to lasting change,
  which came back. What would have gone wrong without `COLLECT.md`? How it keeps itself small.
- **K. Roles, second eyes, borrowing first** (S10, D6, D1; Top-up A). For B's faults: would a reader with only
  the request and the build have met them? What this review's own cross-checks found that the author had
  missed, beside its share in `turns.md`. For D1, per project, what the named candidate cannot do, from
  its own documents. No replacement is proposed. Its checker opens D6's two sources.
- **L. Models, plans and CLIs, by provider** (S9, D12; `03-plan-capacity.md`). Neon writes Anthropic, Codex
  Google, Opus 5.5 OpenAI and the other providers, so nobody writes on their own. Read that day from the provider's
  pages: every current model and effort each plan offers, its limits, what happens when a plan ends. For
  each row of S9's table, the candidates left, the ones ruled out and why, *measured*, *published* or
  *guessed*. Then that CLI's own mechanisms (skills, subagents, hooks, plugins, commands, MCP, scheduled
  tasks, settings): what each would replace here, and what carries to the other two. Other providers are
  weighed at the prices in `03-plan-capacity.md`. Buying or trying one is the owner's call.

**Code in common** (F; no baseline covers it). What do at least two projects do for the same reason, in
screens (loading, errors, saved state), calls to services or behind them? The strongest evidence is the
same mistake mended separately in two projects. For each: how alike it really is, whether a library
does it, what sharing would cost to keep, and whether a shared rule or test case would do instead of
shared code. *Nothing worth sharing* is a full answer.

**A lead from the owner** (C and F; 12-18), to confirm and not to follow as an answer: the web apps'
prototypes differ in how they look and are controlled. *Read:* each has its own controls: Agora
`ui/proto/bar.js` (`9f02487`), Manhwara `web/src/proto/Switcher.tsx` and `SyncSwitcher.tsx`
(`8d2ab7e`), Vocara its own `concept/` (`316c557`). Both Agora's and Manhwara's manifests call the bar
a kit part, the project's own until the kit has it, and the kit has none (H10). *To find:* what that
costs, and where else a shared part promised for later left each project to make its own.

**A depth file** is at most 12 KB, so that all can be read together in Stage 4. At most ten findings, the
heaviest first, numbered `A1`, `A2` and on. Each says what is so, its pointer, *read* or *inferred*, how often, the
likely cause, the S and D it serves, and what would show it wrong. Then, per D of the area, what the evidence says for
and against each design **and today's system alike**, or that it cannot decide. Last, what could not be
seen. Remedies are named only as candidates, and none is chosen: that is Stage 4. *Keep it as it is* is
a finding like any other.

**A check** opens every pointer of the file and marks each finding *confirmed*, *not reproduced* (what was
seen instead) or *partly*. Then it samples the area itself: about ten items it picks without looking at
which the reader took, or all where there are fewer, and lists what was missed. At most 5 KB. It does not
touch the depth file and nobody answers it: there is no second round. How many were *not reproduced* goes
into *Mended later* of the reader's line in `turns.md`, 0 too.

**In every turn:** read-only in the projects, no build there and no fault, gate or kit run. A commit to be
measured is taken out to a folder outside every repository and shown there. If the `older` device's
files have come in, they are used. Transcripts may be read, never quoted (rule
4). A source named for opening is opened before anything rests on it, and one that will not open is
said so. A turn that nears 150k stops at a finished part, writes what is left as **Next**, and the
next `go` of the same model goes on. At its end: its line in `turns.md`, **Next** and *Files* here and
`STATUS.md` § Now, one commit, pushed. **Next** names the turn, the model and the CLI to open.

**The merge** (turn 17) is `03-findings.md`: every finding once, grouped by S and D, with its check's verdict. Those
reached by two models apart are marked strongest, what was *not reproduced* is listed and not used, duplicates are
listed. Nothing is decided. It ends with the owner's questions from `03-design-differences.md`, then the
dispatch of Stage 4 (`00-process.md`).

## Files

- Stage 3: `03-whole-opus.md` (done 12-18: 11 problems, one root named, 4 top-up and 4
  scope-widening gaps, one owner preference challenged), `03-whole-neon.md` (done 12-18: 10
  problems, one root named, 5 top-up + 1 queued `older` and 5 scope-widening gaps, 4 owner
  preferences challenged), `03-whole-codex.md` (done 12-18, `41cb0b7`, 10 problems, 3 top-up
  and 2 scope-widening gaps, same-go sync challenged). Comparison and owner call above.
  `03-topup-contract.md` (done 12-18, `agy` and `compare` sections settled 12-18: top-up A/B
  definitions and input contract; `scripts/topup-ab.mjs`, its fixture, `topup-git.mjs`,
  `topup-claude.mjs`, `topup-agy.mjs`, `topup-compare.mjs`, their 5 test suites and
  `topup-plant.mjs` done 12-18; `03-topup-review-neon.md` done 12-18 with 6 blocking points B1–B6).
  Turn 3 (12-18) added `03-topup-review-codex.md`, `scripts/topup-runners.mjs`,
  `scripts/topup-history.mjs`, their two test suites, plant lists and C/D contract. Turn 4 (12-18)
  added `03-topup-review-opus.md` and `data/topup-history.json`, mended `topup-ab.mjs`,
  `topup-claude.mjs`, `topup-git.mjs`, `topup-agy.mjs`, `topup-compare.mjs`, `topup-runners.mjs`
  and the contract, and added `data/topup-runners.json` for all seven projects and
  `data/topup-ab-claude-newer.json`, `-agy-newer.json` and `-compare-newer.json`.
  Turn 5 (12-18) added `data/topup-labels-newer.json` (blind message and refusal tallies, Codex) and
  the Stage 3a top-up section (groups A–D) + B7 correction in `02-evidence.md` (Neon; checked in
  `03-topup-evidence-review-opus.md`; B1, B2 and all five notes mended by Neon on 12-18,
  B1 and B2 confirmed by Codex). Open designs turn 1 (12-18, Neon) added `03-need-brief.md`,
  edited in turn 2 (12-18, Codex) with the owner's feedback. Steps 3 and 4 (12-18) added
  `03-design-opus.md`, `03-design-neon.md` and `03-design-codex.md`, as their authors left them, and
  `03-design-differences.md`.
- Stage 3b: `03-depth-A.md` (done, turn 1, Neon 12-18: 8 findings A1–A8, D3 & D11 verdicts, 4-path
  routine); `03-depth-G.md` (done, turn 2, Neon 12-18: 7 findings G1–G7, 61/61 miss commits & 74
  unique misses classified, Top-up D samples & D7 verdict). Turn 3 part 1, Codex 12-19,
  added the Manhwara and idle check in `03-check-A.md` and the evidence draft of
  `03-depth-B.md`. Part 2 completed B1–B4 and D5 (46 commits, eight corrected
  episodes, Agora feedback and measurements on archived parents). Turn 4 part 1, Opus 5.5 12-19,
  added Agora's carry to `03-check-A.md` (A2 not reproduced again, A4 and A5 partly). Part 2 added
  `03-check-B.md` for Agora's faults (0 not reproduced, turn 6 adds the rest). Part 3 added
  `03-depth-C.md` (C1–C7, the owner's five leads and the prototype controls). Turn 5, Codex 12-19,
  added `03-check-G.md` (G4 not reproduced, a repaired check lost coverage again) and
  `03-check-C.md` (0 not reproduced, five partly). Turn 6 part 1, Neon 12-19, filled turn 5's
  meter in `turns.md` and completed `03-check-B.md` for Manhwara and the other five projects
  (0 not reproduced; two missed Manhwara owner faults and `older` Compose friction noted). Turn 6
  part 2, Neon 12-19, added the verified Area D evidence draft in `03-depth-D.md`, and part 3
  completed `03-depth-D.md` (D1–D8, 29-element 4-tier classification, exact 83-entry tally & 12
  cross-app clusters, B1/B3 kit-vs-override-vs-project shares, Compose overlap/mends, today-only
  counterfactuals, D2 verdict; 12,033 B). Turn 7, Codex 12-19, added `03-depth-E.md`
  (E1–E6, 18 handovers, both PCs, waits and decisions, context, Windows shell errors,
  D8–D10 comparisons). Turn 8, Opus 5.5 12-19, added `03-depth-F.md` (F1–F10: code
  repeated between projects measured, the mends made twice, 46 Compose screens counted,
  D14 and S2 compared). Turn 9 part 1, Neon 12-19, added `03-check-E.md` (0 not
  reproduced; independent 10-handover sample noted zero-edit read-only handover, local
  transcript scavenging and a third dirty-tree handover chain; context passed 150k, so
  F moves to turn 9 part 2). Turn 9 part 2, Neon 12-19, added `03-check-F.md` (0 not
  reproduced, F4 partly: random `job.id` gates simple CSRF while DNS rebinding exposes
  arbitrary `output_dir` writes; SlopCodeBench S7 opened with 3 caveats; 10 cross-language
  shared-logic items sampled, noting `Animations.kt`, two XML drawables, `NominatimClient.kt`
  and Novara non-atomic writes). Turn 10, Codex 12-19, added `03-check-D.md`
  (0 not reproduced, D2 confirmed and seven partly, ten controls sampled, no source
  supplied for Neon's upkeep percentage) and `03-depth-H.md` (H1–H6, rules, hooks,
  manifest decisions, all 226 preference matches indexed, D4 compared). Turn 11 part 1,
  Neon 12-19, filled turn 10's meter in `turns.md` and added `03-depth-J.md` (J1–J7, doc
  inventory, 12-01 soft-budget breaches, lesson-loop tracks, `COLLECT.md` counterfactual,
  4-way overlap; context passed 150k, so L-Anthropic moves to turn 11 part 2). Turn 11 part 2,
  Neon 12-19, opened Anthropic's official model/pricing/effort/plan/feature-availability pages and
  added the Part 1 verified evidence draft in `03-depth-L-Anthropic.md` (context passed 150k, so
  finishing L-Anthropic moves to turn 11 part 3). Turn 11 part 3, Neon 12-19, opened the 9 queued
  `support.claude.com` articles and 13 `code.claude.com` pages, merged `older` Claude transcripts
  (1,272 house sessions), checked `agy`/`codex` portability, and completed `03-depth-L-Anthropic.md`
  (LA1–LA8, models/plans/plan-end, S9 8-row fit table, CLI mechanisms & portability matrix, D12
  verdict). Turn 12, Opus 5.5 12-19, added `03-depth-I.md` (I1–I9: what came back since
  Manhwara's health pass, what would have stopped each kind, all 58 recovery pointers read,
  restore and forward per app, D13 and S4 compared).
  Rest pending (`03-depth-*.md`, `03-check-*.md`, then
  `03-findings.md`).
- `STATE-log.md`: the closed steps, moved out of this file 12-18. `turns.md`: what each turn took.
- Stage 2: `02-codex-setup.md` (done), `02-inventory-opus.md` (done), `02-inventory-neon.md` (done), `02-inventory.md` (done,
  the merge; § 6 the scripts and their authors), `scripts/` (`owner-kinds.mjs`, `git-histories.mjs`,
  `transcripts-agy.mjs`, `checks-and-gates.mjs`, `transcripts-claude.mjs`, `docs-and-drift.mjs`,
  `reviews-and-lessons.mjs`, `project-quality.mjs` and `*.test.mjs` authored),
  `02-script-review-opus.md` (done),
  `02-script-review-neon.md` (done for 1, 3, 5, 7), `data/` (`git-histories.json`,
  `transcripts-agy-newer.json`, `checks-and-gates.json`, `docs-and-drift.json`,
  `transcripts-claude-newer.json`, `reviews-and-lessons.json`, `project-quality.json` written;
  `transcripts-claude-older.json`, `transcripts-agy-older.json` written 12-18 on the older device),
  `02-evidence.md` (mended 12-18; Opus 5.5 confirms B1/B2 at start of 3a), `02-evidence-review-opus.md` (done).
- Stage 1: `01-scope.md` (agreed), `01-owner-answers.md`, `01-interpret-opus.md`,
  `01-interpret-neon.md`, `01-review-opus.md`, `01-review-neon.md`.
- Stage 0: `00-process.md` (agreed), `00-process-*.md`, `00-review-*.md`.
- `owner-brief.md`: the owner's brief, verbatim.
