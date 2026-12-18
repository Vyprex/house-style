# Stage 3a — Opus 5.5's blind whole view (`03-whole-opus.md`)

2026-12-18, Opus 5.5 (`claude`, High). Blind: `03-whole-neon.md` and `03-whole-codex.md` not read.

**Priors and self-assessment, declared** (`00-process.md`, *Fairness & evidence rules*): I wrote much
of what is judged here (kit work, `faults.mjs`, the gate rules, the Stage 2 scripts 1, 3, 5, 7), so
my errors are in the evidence; read my findings on them with that in mind. I declared an 11-30
prior on the Gemini trial. Before the sketch below I had read, this session, only `AGENTS.md`,
`STATUS.md § Now`, `STATE.md`, `00-process.md`, `01-scope.md`, `owner-brief.md` and B8/B10 of
`02-evidence.md`. That already tells me a lot about the present shape, so the sketch is not
truly clean: it is the clean sheet of a reader who has seen the outside of the house.

**Stage 2d mends confirmed first** (STATE.md, Opus 5.5 step 1): B1 holds (`02-evidence.md` B8: raw
17,997 an upper bound; `da1072e`, `a09f0eb`, `b39da9a`, `f7910e8` named with parsed sums; the
subtractions recomputed: 10,213 / 10,084 / 88 / 31, then ≤ 8,910 / ≤ 8,782 / ≤ 88 / ≤ 30; *~0.85%*
and *~90* gone). B2 holds (B10: 12.5% Novara to 97.3% Agora; five of eight at 82.4% or more, the
five checked against the eight values).

## 1. Clean sheet (written before re-reading the structure)

**The problem, from the top.** One owner, not writing code, gets seven pieces of software made
(web, Android, Python, Rust), on two Windows machines, with three consumer AI plans (Claude Pro,
Gemini Pro, ChatGPT Plus), each with a usage ceiling and its own CLI. What is scarce, in order:
the owner's attention (above all the time spent finding and re-explaining mistakes), then plan
usage, then wall-clock time. Models are strong, cheap per hour compared with the owner, forget
everything between sessions, and change every few months.

**What I would build from nothing:**

1. **A thin contract per repository.** One `AGENTS.md` under ~150 lines that any CLI reads (Claude
   Code via a one-line `CLAUDE.md` import): what the project is, how to build, test and run it,
   and the handful of rules that a tool cannot hold. Everything else is loaded when the task needs
   it (a skill, a doc linked by path), not read at every start.
2. **Shared parts referenced, not copied.** House rules, hooks and the design kit live once and are
   *consumed at a version*: a package or submodule pinned per project, updated by one command that
   applies scripted migrations and runs the project's checks. No prose-driven carry sessions; a
   carry is a version bump plus whatever the migration script cannot do.
3. **Rules as tools first.** Each rule is a linter rule, formatter, hook, scaffold or generator where
   it can be; prose only for judgement. A rule that is only prose is expected to be broken and is
   counted when it is.
4. **Generators for what is made often:** a new project, a new screen or component with the kit, a
   new check. A scaffold that is right by construction beats a health pass that finds what was
   wrong.
5. **A definition of done per round, written before the work:** acceptance checks the owner can
   read (and for UI, a screenshot set), run by a fresh context or another model that did not write
   the code. The owner sees evidence, not a claim.
6. **Proportionate testing with a time budget.** Fast checks at every commit (seconds), the slow
   suite at release, and test-the-tests (mutation/fault planting) sampled, not exhaustive, with a
   cap the owner never waits behind.
7. **State small and current.** One short *now / next* file (or issues), history left to git. A
   lesson is accepted only as a change: a check, a template line, a tool, or it is dropped.
8. **Routing by role, measured.** A table of kinds of work → role (designer, implementer, reviewer,
   mechanical) → the cheapest plan and effort that does it right, rechecked on a fixed set of real
   past tasks when a model changes. Cross-provider review where a mistake is expensive.
9. **Devices are disposable.** Everything in git; per-device settings in one untracked file made by
   a setup script; either machine picks up any session from the repo alone.
10. **One quality routine** (the HEALTH replacement): tools produce a report (lint, duplication, dead
    code, structure conformance, dependency age, drift from the shared version), a model reads the
    *report* and the hotspots, not the whole tree.
11. **Central places by need, not by habit:** a web design kit (exists), an Android theme/components
    module (four Kotlin apps), a shared test harness per stack. Each with an owner, a version and a
    size budget.
12. **The system watches its own numbers:** a small dashboard of the baselines (owner corrections per
    round, drift, check runtime, doc size, plan usage), recomputed by script, so change is small and
    continuous rather than a round like this one.

### 1b. The sketch against what exists (written after reading `README.md`, `templates/AGENTS.md` rules 7–14, the file sizes, Agora's tree and log)

| # | Clean sheet | Today | Gap or reason |
|---|---|---|---|
| 1 | Thin contract, ~150 lines | `templates/AGENTS.md` 266 lines / 19.5 KB copied into 7 projects; start read 18.7–25.0 KB (B10) | **Gap** (problem 3) |
| 2 | Shared parts consumed at a version | Copied word for word (`README.md` *Shared and project-owned*; `Agora/ui/house-kit/` 733 KB), kept in step by `CARRY.md` (114 lines, "read whole first") and `check-shared.sh` | **Gap** (problem 2). The reason given, a project that stands alone, a version pin keeps too |
| 3 | Rules as tools first | Commit, secret, size and shell hooks exist; code and UI rules (rule 5, rule 14, Stillness) are prose | **Partial gap** (problems 3, 4) |
| 4 | Generators for what is made often | None. `BOOTSTRAP.md` and `CARRY.md` are prose a model follows | **Gap** (problem 4) |
| 5 | Done defined first, checked by another context | Rule 9: own build and tests, then the owner's word on the real target | **Gap** on independence. **Reason to keep:** the owner's word closing a Round |
| 6 | Proportionate tests, time-capped | Kit: every planted fault per kit commit (owner, 11-20), a 4.6 h gate; 5 of 7 projects with no JS/shell suite | **Gap**, inverted (problem 5) |
| 7 | State small, lessons only as changes | `STATUS.md` 43.9 KB, 36.0% of commits touch it alone; lessons mostly become prose | **Gap** (problems 6, 9) |
| 8 | Routing by role, measured | 99% one model, one effort per CLI | **Gap** (problem 7) |
| 9 | Devices disposable | Everything in git, settings committed, `session-start.sh` brings clones up to date, `DEVICES.md` for device tasks | **Matches**, today's strength |
| 10 | One quality routine on tool reports | `HEALTH.md`, run in 1 of 7 projects (B1) | **Gap** (problem 4) |
| 11 | Central parts by need, size-budgeted | A web kit with a 1,452-line spec serving 2 web projects; nothing for 3 Kotlin apps | **Gap** both ways (problem 1) |
| 12 | The system watches its own numbers | `kit/measure/` (32 scripts) watches the kit; the Stage 2 scripts are one-off | **Gap** (problem 9) |

Where today beats the sketch: commit discipline and the rule-4 hook, which keep seven private repos
clean of secrets and device paths; rule 10's way of talking to the owner (behaviour first,
numbered steps, taste agreed before code); and a Round closing on the owner's word, not the
model's. All three stay.

## 2. Structural problems

Each gives evidence (*read* = seen in a file, data key or commit; *inferred* = my reading of
it), the cause I suspect (S13: model, environment, rules, task, owner, *unclear*), and the scope
items. One root runs through most of them, and it is the owner's own word for it ("filling
holes"): **the system fixes a problem after the fact, by adding prose or another check, rather
than making the right thing the default.**

**1. Most of the effort goes into the house, not the projects (S1, S13, S14).**
*Read:* house-style is 15,939 of 28,181 Claude house active minutes (56.6%), and 51.4% of both
CLIs together (B6). The kit is 9,790 code lines, 16,123 test lines and 2,318 planted faults (B8),
behind a 127 KB `INTERFACE.md` that grew 3.25× in five weeks (B10). It serves 2 web projects
(Agora, Manhwara at H8); the other 5 are at H0 (B4). In 11-28 (`da1072e`): "the kit reached H7
while Manhwara, its one project, is at H0." *Inferred:* the share is an upper bound, because the
`older` device holds the five H0 projects' sessions (gap 1). Even so, the means outgrow the ends.
Cause: rules and owner (scope was widened to the kit), *unclear* split.

**2. Copying with prose-led carries is the largest recurring cost, and the source of drift (S2, S3).**
*Read:* 344 carry commits, 86 carry fixes (25.0%), an estimated 107.1 h (B5); 53.6 h of Claude
carry sessions on `newer` alone. 7 of 7 projects differ on `session-start.sh` one day after a
change, and Manhwara on `pre-commit` too (B4). Carries are run by a model reading `CARRY.md`
whole, in three passes. *Inferred:* every shared change costs N sessions and can break in each
of them. A pinned version with scripted migrations makes it one command and one check. "Copied
word for word" is not dated as an owner word (grep of `README.md`, `INTERFACE.md`, `STATUS.md`,
`LESSONS_ARCHIVE.md`). Cause: rules.

**3. Rules live in long prose, which is the default home of a lesson, and it keeps growing (S1, S6, S11).**
*Read:* 15 rules in 1,899 words; rule 10 alone packs about a dozen directives. Only 4 of 15 rules
are named by a tool (a lower bound, B7). The house documents grew by 56.7% from H2 to HEAD (B10).
Of the 11-28 prune, 11 lessons went into prose and 13 into hooks or checks; the archive marks
61 of 74 *lifted*, mostly into text (B9). The guidance for `CLAUDE.md` is under 200 lines, and
`AGENTS.md` is 266. The 18.3–20.3 KB copies take 56–62% of Codex's 32 KiB default (B10).
*Inferred:* prose that is not followed is visible in rule 7. It asks for a subagent on wide
searches, yet sessions average 0.066 subagent files (B6); either the rule is ignored or it is
rarely needed, and both say it should not be read at every start. Cause: rules.

**4. Quality is inspected afterwards, and the owner is still the main inspector (S4, S5).**
*Read:* `HEALTH.md` has run in 1 of 7 projects (B1). 46 commits cite a defect the owner caught,
33 of them Manhwara's (B3). Agora: 83 of 221 commits are audit or trim and 98 touch only
`STATUS.md` (B1, B10; Agora log). Its newest work shows the cycle *build → "Record … visual
audit and fix plan" → fix → "holds steady … clean"* (`4605260`→`59b4d99`, `fa97baa`→`56871c0`,
`c0c04f2`→`9f02487`). Kit rules are not machine-held. In Agora, 190 of 543 lines with native
controls carry no kit class, with 167 kit overrides, 98 motion rules in a Stillness house (22 of
them turning motion off) and 17 of 29 kit elements used (B2, all proxies). *Inferred:* nothing
makes the right UI the easy one. No linter knows rule 14, and no generator lays out a screen from
the kit's patterns, so each screen is right only if the model reads and keeps 1,452 lines. Cause:
rules and task, model *unclear* (problem 10).

**5. Verification is aimed at the tests, not at what the owner receives (S7).**
*Read:* every kit commit runs its planted faults (owner, 11-20). The H9 gate took 4.6 h for 297
faults. By 11-28, fault runs had taken 107 of 380 h. Claude Code's background waits (139.8 h)
exceed the model's own time (122.1 h) (B8). Misses (≤ 88) are checks missing planted faults, not
defects that reached a project; the real defects reach the owner (problem 4). 41 commits record
low-memory or timeout trouble, and § Now lists 11 checks that fail now and then (B8). 5 of 7
projects have no JS or shell suite (Kotlin, Python and Rust were not measured).
*Inferred:* test-the-tests is worth sampling, not running exhaustively. The hours would buy more
as acceptance checks of what the owner sees (problem 4). **This challenges the owner's 11-20
word** (see § 4).

**6. The state machinery costs more than it carries, and the owner is the clock (S8).**
*Read:* 1,309 of 3,638 commits (36.0%) touch only `STATUS.md` (B10). House-style's `STATUS.md` is
43.9 KB. Its § Now, read this session, is 63 dense lines, mostly finished history
(12-12..12-17). 45.4% of Claude sessions and 80.8% of `agy` sessions pass 150k, with 1,037
`/clear` (B10). 1,637 of 3,340 owner messages (49.0%) are a short `go`/`continue`/`yes` (B11).
*Inferred:* handovers by hand at 150k, with § Now rewritten each time, turn the owner into the
scheduler and § Now into a log. Git already keeps history; § Now need only hold the next step.
Cause: rules and environment (no CLI carries a task across contexts by itself).

**7. One model, one effort, one role for everything (S9, S10).**
*Read:* 99.0% of Claude Code's real calls are Opus 5.5, and 99.2% of `agy`'s are Neon High (B6).
Subagents are rare (0.066 a session in Claude, 0.185 in `agy`). Rule 9 has the implementer check
its own work until the owner looks. Agora is almost all `agy` (348 owner messages, against 9 in
Claude) and house-style and Manhwara almost all Claude, so project and model are confounded (B11).
*Inferred:* mechanical work (carries, 11.4% of Claude time) runs at the top model and effort.
No fresh context reviews before the owner. This round is the first cross-model review.
**Self-assessment:** I am the model at 99.0%, and I mark this finding as being partly about
myself. Cause: rules, since no routing exists.

**8. Environment friction is paid every day, and answered with guards (S6, S8).**
*Read:* in Claude Code, 1,093 shell errors (2.4%, 391 of them git-hook rejections) and 424
shell-guard refusals (`sedInPlace` 191, `inlinePythonWrite` 152). In `agy`, 8.4% of commands
exit non-zero (B2, B7). On 11-28, 80.6% of refusals were false (S6). The Windows traps are 79
lines of prose (`templates/DEVELOPMENT.windows.md`). *Inferred:* the guard refuses what models
reach for by habit, and each refusal costs a turn. A tool that does the safe version of the
same thing (an edit or replace script), or allowing the recoverable form (`sed -i` on a tracked
file), removes the cause where a guard only answers it. Cause: environment and rules.

**9. Lessons arrive in batches and end in prose, so the house restructures in big reviews (S11).**
*Read:* 136 of 147 `§ Open` entries (92.5%) were cleared in one prune (`3e01ad9`), and only 20.4%
of those resolved led to a lasting change (B9). 93 entries wait in projects' § Next (83 for the
interface, 10 for the rules; B9). Two whole reviews ran 19 days apart (`reviews/whole-2026-11-28/`,
this one). Nothing recomputes the baselines between rounds. *Inferred:* without numbers that are
watched continuously, upkeep piles up until a review. That is the opposite of the S11 aim (small,
continuous steps). Cause: rules.

**10. Agora, the kit-first project, still needs the owner's eyes to come out right (S5).**
*Read:* Agora has 22 friction messages out of 348 (6.3%, a lower bound, with 11 of them
re-explaining) (B3, B11). 83 of its 221 commits are audit or trim. Its UI is 41,607 lines in 24
files (B2), with kit-use gaps as in problem 4. Almost all of it was built by Neon High in `agy`.
*Inferred:* starting from the kit did not prevent the repeat mistakes, because nothing in the
start (`BOOTSTRAP.md`, rule 14) turns the kit's rules into a check or a scaffold. Whether the
model adds to that cannot be told until Agora is set against like work in Claude (problem 7's
confound). Cause: rules and task first; model *unclear*, not shown.

**11. (S14) The review machinery repeats the pattern it reviews.** *Read:* this round had 40
files and 467 KB before Stage 3 (B10), and every turn waits for the owner's `go`. *Inferred:* the
round is needed, but its own apparatus should be held to *removing comes before adding* and to
Done 4 (documents no larger). Stage 4 should say what of `reviews/whole-2026-12-17/` survives
the round (I expect only `data/` scripts that are rerun, problem 9).

## 3. Gaps

**(a) Evidence gaps for the one top-up (each within `01-scope.md`):**
1. **Who found each defect (S4, S5, S13).** For Agora and Manhwara since 12-01, a single era (gap
   5): each fix commit joined, by time, to the owner message or check that came before it.
   Found by the owner, by a check or test, by the model's own review, or by a gate. Without this,
   problem 4's "the owner is the main inspector" is *inferred* from proxies.
2. **The shell guard's false-refusal share since 11-28 (S6).** Sort the 429 refused commands into
   recoverable (for example `sed -i` on a tracked, clean file) and harmful by rule. Only the 11-28
   figure exists.
3. **What a session actually reads at its start (S1, S8).** The first N `Read` targets per
   session, and opening tokens split between harness and repository (B10 cannot tell).
4. **Adherence to five checkable prose rules (S6).** Rule 7 (subagent for wide searches), rule 9
   (numbered test steps at delivery), rule 11 (handover near 150k), rule 14 (`own-parts.mjs`
   before a local UI part), Stillness (motion added in a commit). From transcripts and diffs.
5. *Not needed:* B8's exact de-duplicated fault total. The ceiling serves Stage 4.

**(b) Scope-widening gaps for the owner (what S1–S14 leave out):**
1. **Off-device compute.** Hosted CI on the private repositories, for the slow suites and gates,
   instead of the owner's machines at 1–2.5 GB free memory (problems 5 and 8). An outside
   service, so it is the owner's call.
2. **The portfolio.** Which projects get the owner's time and the plans' usage, and when one is
   finished or paused. S1–S14 cover *how* the software is made, not *which*.
3. **Delivery to the owner's own use.** Installing, updating and backing up the apps on the real
   targets beyond rule 9's real-target check.
4. **Agora's double role.** It is a project and also the owner's future interface for the CLIs.
   S8 hands terminal juggling to it, but no item asks whether the house should be built around it.

## 4. Signals for the conditional pause (`00-process.md`, Stage 3)

- **Challenges an established owner preference:** problem 5 against the owner's 11-20 word
  (planted faults for every commit that touches `kit/`), and its *Whole runs end* line in the
  11-28 decisions. My recommendation is sampled fault runs, capped in time.
- **Root cause:** I name one root: fixing after the fact by adding prose or checks, instead of
  tools and scaffolds that make the right thing the default (problems 2–5, 9, 10). If another
  author names a different root, for example model ability, that is a major disagreement.
- Scope-widening gaps (b) 1–4 go to the owner as STATE.md already sets.
