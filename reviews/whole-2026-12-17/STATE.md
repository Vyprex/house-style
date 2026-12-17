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

**Next, first: the Codex setup** (ChatGPT Plus bought 12-17; the owner: before Neon's next turn),
one session of Opus 5.5 (`go` in `claude`), the minimal part only, each change to `~/.codex` the
owner's to approve: install and sign in on this device, settings, a Codex block in README's *A new
device* and in `tools/check-device.mjs`; proof Codex reads house-style's `AGENTS.md` (its byte cap);
the start-of-session check and the compiled status line if Codex runs them; one short test session,
then what its transcripts record (model, effort, tokens, time, the owner's turns, **the account
used**) against what Agora's statistics need, read from Agora's repository (`STATUS.md` Parts 3, 4,
7 and 8, its manifest); a `DEVICES.md` task under `older`. Plugins, skills and shared hook wrappers
wait for the Stage 4 plan (S9). Then:

**Next after it:** step 2c, turn 1 — **Neon** (`go` in `agy`): author scripts 2, 4 (with
`scripts/owner-kinds.mjs`) and 6 of `02-inventory.md` § 6, as *Step 2c* says. Steps 2a and 2b are
done (`02-inventory.md`). The turns of 2c, one `go` each, each below ~150k:
1. Neon authors 2, 4, 6.
2. Opus 5.5 reviews them (`02-script-review-opus.md`) and authors 1 and 3.
3. Neon fixes its own once if blocked and runs those cleared; reviews 1 and 3
   (`02-script-review-neon.md`).
4. Opus 5.5 fixes once and runs 1 and 3; authors 5 and 7.
5. Neon reviews 5 and 7 (appended to its review file); runs any of its own still waiting.
6. Opus 5.5 fixes once and runs 5 and 7; writes the `DEVICES.md` task under `older` for 3 and 4.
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

- Stage 2: `02-inventory-opus.md` (done), `02-inventory-neon.md` (done), `02-inventory.md` (done,
  the merge; § 6 the scripts and their authors), `scripts/`, `02-script-review-*.md`, `data/`, `02-evidence.md` (all waiting).
- Stage 1: `01-scope.md` (agreed), `01-owner-answers.md`, `01-interpret-opus.md`,
  `01-interpret-neon.md`, `01-review-opus.md`, `01-review-neon.md`.
- Stage 0: `00-process.md` (agreed), `00-process-*.md`, `00-review-*.md`.
- `owner-brief.md`: the owner's brief, verbatim.
