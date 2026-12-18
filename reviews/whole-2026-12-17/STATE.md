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
  `transcripts-agy-older.json`) remain queued in `DEVICES.md` § `older`.

## Current stage: Stage 3 — Audit (no routine gate; conditional pause)

Read `00-process.md` (rules, *Stage 3*, *When ChatGPT Plus (Codex) arrives*), `01-scope.md`, and
`02-evidence.md` at every step. Each `go` is sized to finish below ~150k. Rule 4 clean: aggregates
and repo-relative pointers only, never raw transcript text, device paths, or secrets.

**Every turn, first and last: read your plan's meter** and leave its line in `turns.md`, which says
how (agreed by the owner, 12-18).

**Next — Open designs, step 4, its last part: Opus 5.5 (`go` in `claude` here).**
Split S1–S14 and D1–D14 of `03-design-differences.md` between the three models and dispatch 3b here,
in turns below ~150k, each area with its reader and another model to verify it. For that, read
`03-design-differences.md`, `01-scope.md` and *Step 3b* below. The three designs and the whole of
`02-evidence.md` need not be read again. Open the one B or Top-up section an area rests on. What to hold to:

- *In what order to look*, at the end of that file, names five readings that each serve several
  differences. Give each to one model once, not to every area that uses it.
- Nobody reads alone what they built or ran: Opus 5.5 the house, the kit and Manhwara's Claude work, Neon
  Agora. Codex has built neither, but designed C/D of the top-up and labelled its samples.
- The sources marked *to open first* go to a model whose design did not rest on them, where there is one.
- The `older` device's data is still missing. Name what each area cannot say without it.

Open designs, step 4, second part (12-18, Opus 5.5): `03-design-differences.md`, 14 differences, each with
what would decide it, and nothing chosen. Handed over at about 165k, before the split. No web source
was opened. Found on the way and worth a check by whoever takes D2, D3 and D5: `align.mjs` passed 366 of
366 on the very row with three heights (Agora `c374816`), 160 of 344 carry commits concern the
interface, the seven projects hold two kinds of interface and not five, and the 4½-hour check that two of
Neon's designs remove as a browser suite is the planted-fault gate.

Open designs, step 4, first half (12-18, Opus 5.5). Handed over at 156k of context, before
`02-evidence.md` was read and with no difference judged. Looked up for whoever compares:

- **Independence holds as far as the records show.** The three briefs equal `03-need-brief.md`. In
  their own records, Opus and Codex opened no file but their brief. Neon's database names none
  outside its folder but `agy`'s own (its skills, its session folder). That is a search for paths in
  it, not a reading of its calls. The models still share training and some sources (*Evaluating
  AGENTS.md*, Anthropic's harness article), so the same idea in two designs is not two pieces of evidence.
- **Their sources differ in how far they can be checked.** Opus says per source whether the page or
  only an excerpt was read. Codex links every one. Neon gives titles, some arXiv numbers and no
  links. Open a source before a difference rests on it. None has been opened here.
- Neon's links to `brief.md` point into its design folder. Read them as `03-need-brief.md`.

Open designs, turn 2 (12-18, Codex), after the owner's read. The owner asked about the
purpose of centralising and pointed out that the other PC's data can be collected.
The brief now asks how one person can have the apps built and maintained. On the
owner's follow-up about UI parts, replaced “explain it once” with the cost of designing,
building and maintaining the same controls separately. Keyboard navigation is an example
of an improvement that should reach every use of a menu. Whether centralising helps,
including the kit, stays open for 3b and Stage 4. Both collections remain queued in
`DEVICES.md` under `older`. The open designs can proceed with the gap explicit.

Open designs, turn 2 (12-18, Codex), before the owner's read:

- Confirmed B1 against `2ab5e3e`, `f7910e8` and `topup-history.json` (`gates.rows`).
  The split H5 original stays and its recap goes. Summing the 364 retained reports
  reproduces `gates.upper`. Removed the leftover upper-bound label on B8's raw count.
- Confirmed B2 against `topup-labels-newer.json` and both readers' `a.strata`. The wide
  filters flagged 45 and 26 messages overall but missed 9/11 and 16/18 corrections in
  the sampled baseline *other* messages. Scoped “most” to that sample. No CLI ranking.
- Struck the sole-developer prescription, GitHub layout, Git-only handoff, the prototype's
  planned stack and single-window design. These picked means of working or made a project
  sound like the solution. Kept the owner's role, privacy, devices and product needs.
- Struck the shopping options, additional seat prices, account display mechanics and
  effort breakdown. These steer spending and model choices. Kept current costs and the
  limited evidence for capacity and quality (`03-plan-capacity.md`, B6).
- Struck the reminder process, shared UI and file mechanics, test sizes, opening context
  breakdown and session labels. They expose today's structure or assume a cause.
  B4 is one snapshot, B5's fixes and B9's lasting changes are estimates, and A's
  episodes include unmatched confirmations. Used the owner's experience and two examples
  (Agora `c374816`, `aebdb4b`) alongside bounded costs (B5, B8, B10).

Open designs, turn 1 done (12-18, Neon): mended `02-evidence.md` for B1, B2 and all five notes of
`03-topup-evidence-review-opus.md` (all verified against `data/`), and wrote `03-need-brief.md`
(plain-language need brief naming no part of today's system and no proposed design, figures paired
with limits).

Turn 5, step 3 done (12-18, Opus 5.5): `03-topup-evidence-review-opus.md`. Every top-up figure agrees
with its `data/` key. Two statements do not hold (B1: B8's ceiling leaves H5's run out, an error from
the 2d review; B2: the wide defect rate is no upper bound) and five notes. Open designs dispatched.

Turn 5, step 2 done (12-18, Neon). Read `git diff d793eaa -- 01-scope.md 00-process.md`: no blocking
point found (matches Codex's 12-18 check; once-off check paragraph removed). Filled Codex's Turn 5,
step 1 line in `turns.md` from its rollout record (5h window reset midway: `52 → 57, reset, 0 → 9`,
week share marked `unclear`). Wrote the Stage 3a top-up section (groups A–D) in `02-evidence.md` from
all six `data/topup-*.json` files, with the `older` device gap named and the B7 correction recorded in
both B7 and Top-up B (`reviews/whole-2026-11-28/step1.md:75,143` verified).

Turn 5, step 1 done (12-18, Codex). At `9cd7994` the two readers drew samples outside Git in
sequence. Codex mixed the sources within each kind and labelled all 240 before opening either
source's keys. Commands sometimes reveal the CLI. `tallyLabels` and `assertClean` produced
`data/topup-labels-newer.json`. The 14 shared tests passed. A separate count checked each of
the 29 cells and its Wilson interval. Both temporary folders are gone. Use each `sampledFrom`
for this draw. Claude had 431 guard and 388 Git refusals, one more Git refusal than at
`013994c`. The committed A/B reports still describe that earlier read.

- Within each CLI, add the hits and denominators of `other` and `other_wide` for the 60
  sampled baseline *other* messages. Codex labelled 11/60 in Claude and 18/60 in `agy` as corrections.
  These include criticism of delivered work and process, even in a question or a mixed reply.
  New requests and questions alone stayed *other*. A correction need not be a product defect.
- The other 20 messages per CLI were sampled separately. Bare prompts to proceed counted as
  `resume`, explicit assent or confirmation as `approvals`. Text alone cannot tell a fresh
  session from a decision to proceed. The samples cannot validate the session boundary.
- A prohibited command counted as justified even in an apparent probe. For Git, the hook's
  measured overage counted as evidence, without reconstructing the staged file. Two rule 4
  refusals concealed the text and stayed unclear. No false refusal identified in these 80.
  Repeated attempts count separately. Only three sampled `agy` refusals were from the guard.

Turn 4, step 3 done (12-18, Opus 5.5): A and B extracted on the newer device into
`data/topup-ab-claude-newer.json` (992 sessions), `topup-ab-agy-newer.json` (267) and
`topup-ab-compare-newer.json` (15 strata matched, 11 not). All eight heads agree, no
`headMismatches`. The 1,090 commits are git's own count since 12-01 but for three merges in
Manhwara, left out by the contract. No rule 4 text in the three.
**The first live run showed a fault in the shared `segmentsOf`**: commands in PowerShell's `{ … }` went
unread, most of `agy`'s pushes among them (the contract, *Commands in PowerShell's blocks*). Its outputs
were not kept. Mended, new cases seen failing first, seven suites passed (78/78). Plants, ab: 41 ran,
41 caught, 0 missed. The other lists were not planted again. Both readers were then run once more on
the same heads. C's output comes out the same. The older device's part is in `DEVICES.md`.
Cautions for whoever writes it up:
- 142 commits are in no session of this device, and 9 in both CLIs' alike. 47 of 106 `fix` or `rework`
  commits are `carriedOver`: the finder is mostly unknown, and *owner found* rests on 1 of 28 (Claude)
  and 4 of 64 (`agy`), too few to compare.
- Refusals: Claude 431 by the guard and 387 by git (281 the status budget), `agy` 5 and 78 (69). The
  two write files and commands differently, so the counts alone say nothing of which works better.
- The strict defect rates (1.7% and 3.1% of messages) have overlapping intervals.
- `agy` records no opening parts (null, not 0).

Turn 4, step 2 done (12-18, Codex). Verified Neon's `75d5ec7` against B1–B5 in
`03-topup-review-codex.md`. The 23 reader and comparison tests reproduce the five cases
and pass, including pooled rates, disputed joins, pending tests, split diagnostics and
mixed call numbering. Mended Opus's B1 in C. New cases failed first, including a scoped
build inheriting core reports and excluded tasks counted as requests. Seven suites passed
(78/78). Of the synthetic runner faults in `topup-plant.mjs`, 26 ran, 26 caught, 0 missed.
Extracted C once after the fix. At Manhwara `8d2ab7ef48`, `gradle.build` reaches 34 core
and all eight desktop test files. The eight were seven unlinked and one prose. The link
is inferred from the Gradle lifecycle. No project build or live A/B read ran.

Turn 4, Neon half done (12-18, Neon): verified Opus 5.5's mends against Neon's B1–B6 and the extra
git/shared notes (`84ee886`, `5f38b85`) — all hold. Mended Codex's B1–B5 in `topup-agy.mjs`,
`topup-compare.mjs` and `03-topup-contract.md`: `pending: true` for `RUNNING` (still counted as an
attempted runner/commit call, never a passed/failed check), `refusal: 'invalid'` for `INVALID`
(without overriding hook/permission refusals), `combineResultText` keeping both `error` and `content`
(removing the now-redundant empty-hook-error branch), monotonic `c1..cn` call IDs, multiline
`ask_question` answers; `mergeCommits` giving commit-rate denominators and numerators (per-stratum
and pooled) one ownership decision, `mergeEpisodes` attributing contributors strictly over `e.hashes`
with `ambiguous` distinct from `mixed` and unmatched confirmations keeping `shownBy: 'none'`,
`mergeRule14` keeping ambiguous overlaps (`cli: 'both'`) out of `joined`/`ownPartsRun` into
`ambiguousOverlap`/`unknownRun`/`unknownEvidence`, `ownerWide` kept apart from strict
`ownerFoundObservedRate`/`ownerFoundAnyRate` in `ownerFoundObservedWideRate`/`ownerFoundAnyWideRate`,
and `b.invalid` forwarded. New cases seen failing first (8 failed), then all seven suites passed
(76/76). Plants: `agy` 36 ran, 36 caught, 0 missed (first pass 37 ran, 36 caught, 1 missed exposed
the redundant empty-hook-error branch); `compare` 41 ran, 41 caught, 0 missed (first pass 40 ran,
40 caught, 0 missed, 1 not planted after `mergeCommits` shared a loop line). No live extraction.

Turn 4, git half done (12-18, Opus 5.5): Neon's B1–B4 and N1's `phase`, Codex's B1 (`a.commits`)
and B2 (`hashes`), in `topup-git.mjs` and the contract. New cases seen failing first, then all seven
suites passed (71/71). Plants, git: 39 ran, 39 caught, 0 missed. Beyond the table, for Neon to check:
- `itemsOf` split a line at `**Round …:**` in every section, so a § Done item written
  `- **Round 5 — …:**` was glued to the one above and its confirmation lost. Now in § Now alone.
- A § Done item's title decides its unit, so a round named in passing does not.
- `0 missed` after *the gate* is no gate's finding either. A unit shown again after a deferral is open again.
- `hashes` hold the span's commits **with a role**, which are those in `a.rows`.
Old and new index compared on the repositories (git alone, no transcript, commits from 12-01):
`confirmed` 32 → 55 in Manhwara, 11 → 11 in Agora; `corrected` 19 → 12 and 45 → 23, `rework` 23 → 23
and 51 → 60. Each text that lost *corrected* by its wording was read, and was a review still to come.
Those lost with the two fields now left out were not read one by one. Left as is: a closed step
(`Manhwara@75b91c47`) confirms its round. No live extraction.

Turn 4, shared half done (12-18, Opus 5.5): Neon's B5 and B6, Codex's B3 on the shared and Claude
side, and N2/N3 as the table takes them, in `topup-ab.mjs`, `topup-claude.mjs` and `finderOf`. New
cases seen failing first, then all seven suites passed (68/68). Plants: ab 38, claude 46, git 24:
108 ran, 108 caught, 0 missed. Beyond the table: a negation still counts with a screen's verb
(*doesn't open*), as without it wide would be no upper bound; a push or commit whose failure a pipe
hid counts as failed; a side chain's records add nothing to the opening. No live extraction.

Turn 4, first half done (12-18, Opus 5.5): `03-topup-review-opus.md`, one blocking point (C
calls Manhwara's desktop tests unlinked though `gradlew build` runs them) and four notes. The
seven suites passed (65/65). D has no blocking point and was run once:
`data/topup-history.json`, B8's totals and miss pointers reconciled. C was run too, which is how
its fault showed, and its output not kept.

Turn 3 done (12-18, Codex). `03-topup-review-codex.md` gives five blocking points and
four notes. C adds the project inventory and counts runner requests during the A/B reads.
D adds the baseline cross-check, gate history and recurrence sample. Seven synthetic suites
passed (65/65). Synthetic mutations in `topup-plant.mjs runners` had 16 ran, 16 caught,
0 missed. For `history`, 18 ran, 18 caught, 0 missed, then with the baseline checks
21 ran, 21 caught, 0 missed. No live top-up extraction or kit runs.

Turn 2 done (12-18, Neon, parts 1–3): `03-topup-review-neon.md` (6 blocking points B1–B6
for Opus 5.5 to mend, 3 note groups N1–N3), `scripts/topup-agy.mjs` + `topup-agy.test.mjs` (9/9
pass; `topup-plant.mjs agy`: 31 ran, 31 caught, 0 missed after 31 ran, 30 caught, 1 missed first
run), and `scripts/topup-compare.mjs` + `topup-compare.test.mjs` (9/9 pass; `topup-plant.mjs
compare`: 29 ran, 29 caught, 0 missed after 29 ran, 27 caught, 2 missed first run; `03-topup-contract.md`
updated for both). Turn 1 (12-18, Opus 5.5): `scripts/topup-ab.mjs`, `topup-git.mjs` and
`topup-claude.mjs`, each with its test on invented records, and `topup-plant.mjs` (ab 20 faults,
git 22, claude 39: 81 ran, 81 caught, 0 missed). All five A/B synthetic suites pass (53/53); none
has run on real records or repositories. Read `03-topup-contract.md` and *Step 3a top-up* below
first. Where the code shows the contract wrong, mend the contract in the same commit. All three 3a
views committed blind on 12-18, compared after `41cb0b7`. The owner approved all five
recommendations on 12-18. The conditional pause is closed. Read the decisions below alongside
`01-scope.md` through the remaining stages.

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

### Step 3a — Blind whole views (closed, original dispatch)

**Blind guard:** Do **not** read `03-whole-<other>.md` until your own `03-whole-<you>.md` is written
and committed.

Every 3a whole view must include:
1. **Clean-sheet sketch (opener):** how you would set up the whole system today for these seven
   projects, the owner, and the three plans — written **before** re-reading the current structure,
   then compared with it. Every difference is either a gap or a reason to state.
2. **~10 structural problems across everything** from `02-evidence.md`, `data/`, and your own reading
   of the repo/projects (kept short so the whole is not lost). Cite evidence pointers (file/line,
   commit hash, `data/` key); distinguish *read* vs *inferred*; declare self-assessments and priors
   (`00-process.md`, *Fairness & evidence rules*).
3. **Gaps for the one-time top-up / scope-widening gaps:** list (a) any evidence gap requiring a new
   Stage 3a top-up extraction script (fits `01-scope.md`), and (b) any scope-widening gap for the
   owner.

#### Opus 5.5 (`go` in `claude`)
1. Confirm the two Stage 2d mends in `02-evidence.md` (B1: B8's restatement adjustment/ceiling; B2:
   B10's `STATUS.md` range). If either is still wrong, stop and flag it to the owner (*Anti-loop* 4).
   If both hold, record the confirmation here and continue in the same turn.
2. Write `03-whole-opus.md` blind (do **not** read `03-whole-neon.md` or `03-whole-codex.md` if
   present).
3. Update **Next** and `## Files` here (and `STATUS.md § Now`), commit and push.

#### Neon (`go` in `agy`)
1. Write `03-whole-neon.md` blind (do **not** read `03-whole-opus.md` or `03-whole-codex.md` if
   present).
2. Update **Next** and `## Files` here (and `STATUS.md § Now`), commit and push.

#### Codex (`go` in `codex`)
Codex joins at the Stage 3 boundary (`00-process.md`, *When ChatGPT Plus (Codex) arrives*).
1. Write `03-whole-codex.md` blind (do **not** read `03-whole-opus.md` or `03-whole-neon.md` if
   present), **opening with a blind "what's missing" pass over `01-scope.md` and `02-evidence.md`**
   (as the one model that neither built nor ran this system; scope-widening gaps listed for the
   owner), followed by the clean-sheet sketch, ~10 structural problems, and any top-up data gaps.
2. Update **Next** and `## Files` here (and `STATUS.md § Now`), commit and push.

**When all three 3a files exist:** the third author to finish checks all three whole views and sets
**Next** to the first that applies below. In comparing them, the three ran at settings that share the
name *High* but are not matched across providers (Codex's `gpt-6.3-astra` at `high` was set on 12-17
by analogy, not researched: S9, Stage 4), so a difference between the views is not read as a
difference between the models alone.
- Owner call first if any author raised a **scope-widening gap** or triggered the **conditional pause**
  (major root-cause disagreement between models or challenge to an established owner preference);
- Otherwise **Step 3a top-up** (if any evidence gaps need new extraction scripts — one top-up round,
  authored, reviewed and run once as in 2c, added to `02-evidence.md`);
- Otherwise **Step 3b — Depth + verification + merge**.

### Step 3a top-up (one round, dispatched 12-18)

Scripts are designed from `01-scope.md`, so gaps the clean sheets, outside view, or Codex uncover
would otherwise have no data. Gaps 3a names get their own extraction scripts — written, reviewed, and
run once as in 2c, added to `02-evidence.md` — and scope-widening gaps go to the owner first. Only
then does 3b begin. One top-up, no more (`00-process.md`, *No loops*).

**Grouped requests.** Here O and N numbers refer to the authors' top-up lists, C to T1–T3.
Reuse the Stage 2 readers where possible. Keep the original baseline data intact.

| Group | Evidence to add | Requests |
|---|---|---|
| A | Join first showing, finder, correction, deferral and confirmation to round/screen and revision where possible. Include clean and unmatched cases. Separate resumes from approvals, sample other messages blind, compare like projects, periods and work including Agora and Manhwara from Dec 1. | O1, N3, C-T1 |
| B | Separate shell and Git refusals, sample justified and false refusals since Nov 28. Measure first reads and opening overhead where observable. Count opportunities and evidence for rules 7, 9, 11, 14 and Stillness. A motion declaration alone proves no breach. | O2–4, N2, N5 |
| C | Trace declared runners, lint and build gates across stacks to suites and pinned or live inputs. Distinguish references in prose, observed invocations and unresolved calls. Include pointers to existing update and recovery tests for 3b. | N4, C-T2 |
| D | Identify repeated gate reports, durations and candidate causes of misses. Sample later opportunities for recurrence after gate repairs and lifted or dropped lessons. Distinguish test weakness from real defects. Use bounds where exact identity or time is unknowable. | N1, C-T3 |

**Turns.** Split A/B by source so each CLI is read once with the same definitions. Use
`scripts/` and synthetic tests first, with a failing case seen before trusting each check.
No live extraction until reviewed. Each turn updates Next, Files and § Now, commits and pushes.

1. **Opus 5.5** writes the shared A/B definitions, git joins and Claude reader, building on
   Stage 2 script 3. Leave an explicit input contract and fixtures for Neon.
2. **Neon** reviews 1, writes the agy reader against the same contract (Stage 2 script 4)
   and the matched comparison. Keep unmatched strata visible. No historical Codex ranking.
3. **Codex** reviews 2 and writes C/D from projects and git. Use A/B's observed runner
   evidence where available. Inspect historical records only, no fault runs.
4. **Opus 5.5** reviews 3. Resolve blocking points by author under the anti-loop rules.
   Then dispatch the reviewed scripts for one extraction per source, with the older-device
   work coordinated through `DEVICES.md` where needed. Keep missing coverage explicit.
5. Add sanitized aggregates and repo-relative pointers in `data/`, summarize in
   `02-evidence.md` and independently verify as in 2d before dispatching the open designs. Carry the
   approved questions into depth review even when the data cannot answer them directly.

### Open designs (after the top-up, before 3b; added 12-18 on the owner's word)

As `00-process.md`, Stage 3, says, and `01-scope.md`, *Against our own bias*. A model that finds the
brief hinting at an answer says so before it designs.

1. **Neon** (`go` in `agy`, here). First mend `02-evidence.md` for B1 and B2 of
   `03-topup-evidence-review-opus.md`, and take or leave its notes. Then write
   `03-need-brief.md`, one page: the owner, what gets made, devices, money, what is scarce, what went
   wrong in plain words. It names no part of today's system (house-style, the kit, rounds, rules,
   hooks, `STATUS.md`, gates, carries) and no idea for a new one. The plans and their CLIs are
   named only as what is paid for today, open to change. Figures only with their limits.
2. **Codex** (`go` in `codex`, here). Confirm the two mends (a point still wrong goes to the owner).
   Strike from the brief whatever hints at an answer, and list in this file what was struck and why.
   Then show the owner the brief whole in the chat and ask what is wrong or missing. **Wait for the
   answer**, put it in, commit. Only then make three folders outside every repository,
   `C:\Coding\designs\opus`, `…\neon` and `…\codex`, each holding `brief.md` alone, and tell the
   owner the steps of 3.
3. **Each model, a new session in its own folder** (any order, one after the other). The owner
   opens a terminal there (`cd C:\Coding\designs\opus`, then `claude`; `neon`, then `agy`;
   `codex`, then `codex`), at High as before, and pastes this:

   > Read brief.md in this folder. It is all you get: open no other folder or file on this device and
   > no earlier conversation or memory. If the brief hints at an answer, say where before you design.
   > Research widely on the web how others meet a need like this, with each source's date and how
   > strong it is. Then write design.md here: two or three designs that truly differ, one of them far
   > smaller than seems enough. For each: how it works day to day, what it costs, what it gives up,
   > and what would show it wrong. Choose none. Publish nothing and change nothing outside this folder.

   No user-level instruction file exists for any of the three CLIs on the newer device (looked up 12-18), so
   nothing of today's system loads there. Skills, plugins and connectors still do.
4. **Opus 5.5** (`go` in `claude`, here), once all three `design.md` exist. Copy them unchanged to
   `03-design-opus.md`, `-neon.md` and `-codex.md` (rule 4 scan first) and commit. Then
   `03-design-differences.md`: where the designs and today's system differ, and what evidence would
   decide each. Nothing is chosen. Fill in the three lines in `turns.md`: Codex's from its record, the
   others from the meter readings before and after, else *unclear*. Then dispatch 3b by area.

### Step 3b — Depth + verification + merge

Besides S1–S14, it takes the list of where the open designs and today's system differ.

**Code the projects have in common** (S2, S14; no baseline covers it). One model reads, another
verifies: what do at least two projects do for the same reason, in screens (loading, errors, saved
state), calls to services or behind them? The strongest evidence is the same mistake mended
separately in two projects. For each: how alike it really is, whether a library does it, what
sharing would cost to keep, and whether a shared rule or test case would do instead of shared code.
*Nothing worth sharing* is a full answer.

**A lead from the owner (12-18), to confirm and not to follow as an answer:** the web apps' prototypes
differ in how they look and are controlled. *Read:* each has its own controls: Agora
`ui/proto/bar.js` (`9f02487`), Manhwara `web/src/proto/Switcher.tsx` and `SyncSwitcher.tsx`
(`8d2ab7e`), Vocara its own `concept/` (`316c557`). Both Agora's and Manhwara's manifests call the bar
a kit part, the project's own until the kit has it, and the kit has none (H10). *To find:* what that
costs, and where else a shared part promised for later left each project to make its own.

Scope areas S1–S14 split across all three models (equally and by measured strength where data
supports it), sized below ~150k per turn. Each audits its areas in depth; another model **verifies**
every finding's evidence pointer and **samples the area for misses** (unreproducible findings marked,
not argued over). Mechanical merge into `03-findings.md` (findings reached independently by multiple
models marked strongest; duplicates listed).

**S9's candidates** (12-18, left to Claude by the owner): for each row of S9's table, consider every
current model and effort level each of the three plans offers, not only the three running this
round. Read each provider's own model list and limits on the day, name those ruled out with the
reason, and mark any judged from published data alone. Other providers are weighed too, from
published data and at the prices in `03-plan-capacity.md`. Buying or trying one is the owner's call.

---

### Stage 2 log (archived for provenance)

- **Step 2d fix (done 2026-12-18, Neon):** mended `02-evidence.md` for B1 (raw 17,997 marked upper
  bound; all four restating commits `da1072e` 7,075, `a09f0eb` 387, `b39da9a` 322, `f7910e8` 1,303
  verified with `parseFaultRunsInText`; ceiling ≤ 8,910 ran / ≤ 8,782 caught / ≤ 88 missed / ≤ 30 not
  run; `STATUS:` restatements noted; exact de-duplicated total marked *unclear*; `00a5fb7` noted not a
  restatement) and B2 (`STATUS.md` touched 12.5% Novara to 97.3% Agora; ≥ 82.4% in 5 of 8 repos), plus
  all 5 notes from `02-evidence-review-opus.md` (Claude effort *unclear*; carry cluster overlap;
  `agy` `byWorkKind` 3,625.5 min vs 3,846.4 min project total with 220.9 min subagent time; subagents
  expressed per session rather than % of sessions; cross-cutting gap 5 on cross-project era
  comparability).
- **Step 2d verified (12-18, Opus 5.5, `02-evidence-review-opus.md`):** every figure in B1–B11 and
  S12 recomputed from its `data/` key, 21 commit pointers, every cited review note, the `older` gap,
  the Codex figures and both outside-view doc limits verified; 2 blocking points (B1, B2) and 5 notes.
- **Step 2d written (12-18, Neon):** `02-evidence.md` compiled B1–B11 + S5/S10/S12 from the 7 `data/`
  files and `02-codex-setup.md`, rule-4 clean.
- **Steps 2a–2c & Codex setup (12-17 to 12-18):** `02-codex-setup.md` (Opus 5.5), blind inventories
  (`02-inventory-opus.md`, `02-inventory-neon.md`) merged into `02-inventory.md`, 7 extraction scripts
  authored, cross-reviewed, fixed and run to `data/` (Opus 5.5: scripts 1, 3, 5, 7; Neon: scripts 2,
  4, 6); `older` transcript extraction queued in `DEVICES.md`.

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
- Stage 2: `02-codex-setup.md` (done), `02-inventory-opus.md` (done), `02-inventory-neon.md` (done), `02-inventory.md` (done,
  the merge; § 6 the scripts and their authors), `scripts/` (`owner-kinds.mjs`, `git-histories.mjs`,
  `transcripts-agy.mjs`, `checks-and-gates.mjs`, `transcripts-claude.mjs`, `docs-and-drift.mjs`,
  `reviews-and-lessons.mjs`, `project-quality.mjs` and `*.test.mjs` authored),
  `02-script-review-opus.md` (done),
  `02-script-review-neon.md` (done for 1, 3, 5, 7), `data/` (`git-histories.json`,
  `transcripts-agy-newer.json`, `checks-and-gates.json`, `docs-and-drift.json`,
  `transcripts-claude-newer.json`, `reviews-and-lessons.json`, `project-quality.json` written;
  `transcripts-claude-older.json`, `transcripts-agy-older.json` waiting on the older device),
  `02-evidence.md` (mended 12-18; Opus 5.5 confirms B1/B2 at start of 3a), `02-evidence-review-opus.md` (done).
- Stage 1: `01-scope.md` (agreed), `01-owner-answers.md`, `01-interpret-opus.md`,
  `01-interpret-neon.md`, `01-review-opus.md`, `01-review-neon.md`.
- Stage 0: `00-process.md` (agreed), `00-process-*.md`, `00-review-*.md`.
- `owner-brief.md`: the owner's brief, verbatim.
