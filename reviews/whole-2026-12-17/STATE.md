# Joint review dispatch (`reviews/whole-2026-12-17/`)

When the owner says **`go`** in `C:\Coding\house-style`, identify which model you are (**Opus 5.5**
in `claude` or **Neon** in `agy`) and run **only** your part of the current step below. Below, *you*
is that model and *the other* is the other one. Respect every "do not read yet" guard so blind
passes stay blind. One session at a time in this clone (`00-process.md`).

Closed stages:
- **Stage 0 — Process** (closed 2026-12-17): `00-process.md` (from `00-process-*.md`,
  `00-review-*.md`).
- **Stage 1 — Interpretation** (closed 2026-12-17 at the owner's gate): **`01-scope.md`**, the
  scope every later stage works from (from `01-interpret-*.md`, `01-review-*.md`,
  `01-owner-answers.md`).

If ChatGPT Plus has been bought, Codex joins at the next stage boundary (Stage 3) with a section of
its own here (`00-process.md`, *When ChatGPT Plus (Codex) arrives*). Its first task is a blind
"what's missing" pass over `01-scope.md` and `02-evidence.md`, as the one model that neither built
nor ran this system; scope-widening gaps go to the owner.

## Current stage: Stage 2 — Evidence inventory, scripts and baselines (no routine gate)

Read `01-scope.md` and `00-process.md` (rules, and *Stage 2*) at every step. Each `go` is sized to
finish below ~150k. Under `data/` and in every commit, only rule-4-clean aggregates and
repo-relative pointers (`01-scope.md`, § Decisions 3).

**The Codex setup: done** (12-17, Opus 5.5, `02-codex-setup.md`): Codex 0.178.0 reads `AGENTS.md`
whole; its transcripts name model, effort, tokens per request, the owner's turns, the account (an
id) and both limit windows; it runs neither the start-of-session check nor the status line (a hook
wrapper, Stage 4). Codex transcripts are one more source for 2c's scripts, from 12-17 on.

**Next:** step 2d fix — **Neon** (`go` in `agy`): mend `02-evidence.md` for the 2 blocking points
in `02-evidence-review-opus.md` (B1 B8's restatement adjustment, B2 B10's `STATUS.md` range; its
4 notes yours to take or leave), one fix round, commit and push. Then **Next** becomes Stage 3a
(blind whole views, opening with the clean-sheet sketch; Codex joins at the Stage 3 boundary per
`00-process.md`); Opus 5.5 confirms the two mends at the start of its 3a turn, a point still wrong
going to the owner (*Anti-loop* 4).
Step 2d verified 12-18 (Opus 5.5, `02-evidence-review-opus.md`): every figure in B1–B11 and S12
recomputed from its `data/` key, 21 commit pointers, every cited review note, the `older` gap, the
Codex figures and both outside-view doc limits (Claude Code's memory page read): all hold but B1
(the tags `a09f0eb` and `b39da9a` parse as 387 and 322 ran, not 90 and 297; `f7910e8` and
`STATUS:` commits restate too) and B2 (`STATUS.md` touched 12.5–97.3%, not 82.4–97.3%).
Step 2d written 12-18 (Neon): `02-evidence.md` compiles all 11 `01-scope.md` baselines (B1–B11) plus
supplementary S5/S10/S12 facts from the 7 `data/` files and `02-codex-setup.md`, incorporating all
review notes from `02-script-review-neon.md` (turn 3 notes 1–4; turn 5 notes 1–3, 5, 6 and note 4's
two untaken parts) and `02-script-review-opus.md` (notes 1–4), documenting the `older` device
transcript gap (`DEVICES.md`), flagging `gitFaultHistory` summary/tag restatements (`da1072e`,
`a09f0eb`, `b39da9a`), and verifying the two outside-view doc limits (`02-inventory.md` § 7:
Anthropic's 200-line `CLAUDE.md` guideline and Codex's 32 KiB `project_doc_max_bytes` default).
Scanned rule-4 clean (no drive letters, home paths, or account names).
Turn 6 done 12-18 (Opus 5.5): Neon's 3 blocking points fixed, each fixture seen to fail first:
B1 `pendingEntries` takes a batch before the colon (Manhwara 55 interface entries, as Neon
counted); B2 `health` reads `health pass` or `HEALTH.md` only, a carry seeding one as a backlog
entry counted apart (`seeded`): health passes in 1 of 7 projects (Manhwara, 2 commits), seeded
by Manhwara's and Sonora's 12-01 carries; B3 the prototypes' app code leaves out `.claude/`,
`.agents/`, `.githooks/`, checks and tests, `appCodeFiles` added, and with none (Prospera,
Vocara) `importedBy`, `classesInApp`, `propertiesInApp` are null. Note 4's `: none` taken:
`motionNone` apart from `motion` (Agora 22 of 120, as Neon counted; `none` as the first word, so
`transition: none var(--motion)` too); its `@media` selectors and per-line `hk-` left as noted.
Planted faults 6 ran, 6 caught, 0 missed; `node --test` 4 of 4. Scripts 5 and 7 run to `data/`
(`reviews-and-lessons.json` 12.7 s, `project-quality.json` 55.2 s), scanned clean of drive
letters, home paths and account names. The `DEVICES.md` task for scripts 3 and 4 written under
`older`.
Turn 5 done 12-18 (Neon): ran `node --test` on scripts 5 and 7 (4 of 4 passing), dry-ran both to
scratch (rule-4 clean; 17.6 s / 58.8 KB and 66.4 s / 13.1 KB), cross-checked outputs against raw
repos, appended 3 blocking points and 6 notes to `02-script-review-neon.md`; all 3 of Neon's own
scripts (2, 4, 6) were already committed to `data/`.
Turn 4 part 2 done 12-18 (Opus 5.5): script 7's test on a two-repo fixture; planted faults 21
ran, 21 caught, 0 missed (one, a lower against an upper median, missed at first and its fixture
mended); the trial run's false readings mended: prototypes' classes now read from markup in
JS/TSX/HTML (literal `class`/`className`, `classList`), side-effect imports read, refs into
`node_modules` or git-ignored build output (Manhwara's `web/dist/`) no longer missing, and refs
above the repo's root counted apart (`withOutsideRefs`). Turn 4 part 1 done 12-17 (Opus 5.5): scripts 1 and 3 run to `data/`
(`docs-and-drift.json`: 8 repos, 7 of 7 differing, 4 of 15 rules named by a tool;
`transcripts-claude-newer.json`: 1,148 sessions, 1,098 house), both scanned clean of paths and
names; Neon's four notes left for `02-evidence.md`. Script 5 (`reviews-and-lessons.mjs`) authored
with its test: planted faults 20 ran, 20 caught, 0 missed; its trial run agrees with
`reviews/whole-2026-11-28/step2.md` (136 lessons pruned in 3e01ad9) and `LESSONS.md` (5 open).
Turn 3 done 12-17 (Neon): fixed B1
(`fixesAfterDelivery` narrowed to milestone/round/carry/tag closing subjects + git tags, 9 of 187
fixes instead of 169 of 186) and B2 (`LOW_MEM_RE` narrowed to exclude generic "not run", shared
between scripts 2 and 6: 41 low-memory/timeout commits vs 42 with not-run; added `runsNonZero`
and house-style-only fault totals), verified new tests failed first then 9 of 9 passing; ran
scripts 2 (`git-histories.json`, 3,638 commits / 8 repos), 4 (`transcripts-agy-newer.json`, 260
house sessions / 10,689 calls), and 6 (`checks-and-gates.json`, 2,318 faults / 456 runs) to
`data/` (all rule-4-clean); reviewed and cleared scripts 1 and 3 in `02-script-review-neon.md`.
Steps 2a, 2b and 2c turns 1–3 are done (`02-inventory.md`). The turns of 2c, one `go` each, each
below ~150k:
1. Neon authors 2, 4, 6 (done 12-17).
2. Opus 5.5 reviews them (`02-script-review-opus.md`) and authors 1 and 3 (done 12-17).
3. Neon fixes its own once if blocked and runs those cleared; reviews 1 and 3
   (`02-script-review-neon.md`) (done 12-17).
4. Opus 5.5 fixes once and runs 1 and 3; authors 5 and 7 (part 1 done 12-17: 1 and 3 run, 5
   authored, 7 drafted; part 2 done 12-18: 7's test, its trial run's false readings mended).
5. Neon reviews 5 and 7 (appended to its review file); runs any of its own still waiting (done 12-18).
6. Opus 5.5 fixes once and runs 5 and 7; writes the `DEVICES.md` task under `older` for 3 and 4
   (done 12-18).
Then 2d: Neon writes `02-evidence.md` (it did not write `02-inventory.md`), Opus 5.5 verifies.

### Step 2a — Inventory (both, blind)

If `02-inventory-<you>.md` does not exist: do **not** read `02-inventory-<other>.md`. Look at the
data sources themselves (repositories, `reviews/`, `LESSONS*.md`, `STATUS.md` histories, session
transcripts on this device, the projects' own records) and write `02-inventory-<you>.md`, kept
short:
- For each scope item S1–S14 and each baseline in `01-scope.md`: what existing data bears on it,
  where it lives, its rough size, and whether a script can extract it or it needs reading.
- What only the older device holds, if anything (it then gets a `DEVICES.md` task in 2c).
- A proposed list of extraction scripts, **one per data source** (e.g. git histories, transcripts,
  reviews and lessons, `check-shared.sh` and template drift), each with the baselines it feeds.
- **The outside view** (the owner's word, 12-17): research how agentic coding is done today —
  the providers' own documentation and guidance for Claude Code, `agy` and Codex (instruction
  files, skills, subagents, hooks, memory, context handling) and published practice from others
  doing multi-project, multi-model work — and end with a section **"What `01-scope.md` is
  missing"**. A gap that fits a scope item goes under it; one that would widen the scope is listed
  for the owner, decided at the start of Stage 3 before any audit.
- If you are Neon: whether you object to `01-scope.md` § Decisions 2 (once; an objection goes to
  the owner).

Update the file list, commit and push. If the other's inventory does not exist yet, stop and tell
the owner step 2a waits on the other (`go` in its CLI). If it exists, go on to 2b.

### Step 2b — Merge (the second to finish 2a; mechanical, no gate)

Read both inventories and write `02-inventory.md`: the union, duplicates listed, nothing decided
except the script list. Scripts are assigned **by alternation**, Opus 5.5 taking the first, unless
data in the inventories shows a strength. Update **Next** to step 2c, commit and push.

### Step 2c — Scripts (each its own, reviewed by the other)

- **Author:** write your scripts under `reviews/whole-2026-12-17/scripts/`, each with a small check
  on a known answer, seen to fail first. Commit and push; set **Next** to the other's review.
- **Reviewer:** read the diff, run the checks, and write `02-script-review-<you>.md`, blocking
  points only (`00-process.md`, *Anti-loop* 3). One fix round. A point raised twice goes to the
  owner.
- **Run once** by the author when cleared. Outputs go to `data/`, committed. A script that needs
  the older device's data goes into `DEVICES.md` under `older` with the command to run.
- Neither model runs more than one `go` of scripting past ~150k; split into numbered parts here.

### Step 2d — Baselines (one writes, the other verifies)

The model that did not write `02-inventory.md` writes **`02-evidence.md`**. For each baseline in
`01-scope.md`: the number, the `data/` file it comes from, and what it cannot tell (gaps, causes
marked *unclear*). The other checks every pointer (blocking-only). Then **Next** becomes Stage 3a:
blind whole views (`00-process.md`). Each 3a whole view **opens with a clean-sheet sketch**: how
you would set up the whole system today for these seven projects, the owner and the three plans,
written before re-reading the current structure, then compared with it. Every difference is either
a gap or a reason to state.

**Top-up after 3a (once, 12-17, left to Claude by the owner):** the scripts are designed from the
scope, so a gap the clean sheets, the outside view or Codex find would otherwise have no data. Gaps
3a names get their own extraction scripts — written, reviewed and run once as in 2c, added to
`02-evidence.md` — and scope-widening ones go to the owner first. Only then does 3b begin. One
top-up, no more (`00-process.md`, *No loops*).

## Files

- Stage 2: `02-codex-setup.md` (done), `02-inventory-opus.md` (done), `02-inventory-neon.md` (done), `02-inventory.md` (done,
  the merge; § 6 the scripts and their authors), `scripts/` (`owner-kinds.mjs`, `git-histories.mjs`,
  `transcripts-agy.mjs`, `checks-and-gates.mjs`, `transcripts-claude.mjs`, `docs-and-drift.mjs`,
  `reviews-and-lessons.mjs`, `project-quality.mjs` and `*.test.mjs` authored),
  `02-script-review-opus.md` (done),
  `02-script-review-neon.md` (done for 1, 3, 5, 7), `data/` (`git-histories.json`,
  `transcripts-agy-newer.json`, `checks-and-gates.json`, `docs-and-drift.json`,
  `transcripts-claude-newer.json`, `reviews-and-lessons.json`, `project-quality.json` written;
  `transcripts-claude-older.json`, `transcripts-agy-older.json` waiting on the older device),
  `02-evidence.md` (written; verified with 2 blocking points), `02-evidence-review-opus.md` (done).
- Stage 1: `01-scope.md` (agreed), `01-owner-answers.md`, `01-interpret-opus.md`,
  `01-interpret-neon.md`, `01-review-opus.md`, `01-review-neon.md`.
- Stage 0: `00-process.md` (agreed), `00-process-*.md`, `00-review-*.md`.
- `owner-brief.md`: the owner's brief, verbatim.
