# Stage 2b — Evidence inventory, merged (`02-inventory.md`)

Merged 2026-12-17 by Opus 5.5 from `02-inventory-neon.md` (N) and `02-inventory-opus.md` (O), both
written blind. Mechanical: the union, duplicates listed, differences of fact named for the script
that will measure them. Nothing is decided here but the script list (§ 6). Sizes are the newer
device's, 12-17.

## 1. Neon on `01-scope.md` § Decisions 2

No objection (N § 1). Neon adds: keep the fixed set of past tasks tiny (3–5, objective pass or
fail). Nothing goes to the owner.

## 2. Data sources (union)

| Source | Where | Size | Named by |
|---|---|---|---|
| Git histories | house-style and the 7 projects | ~3,630 commits: house-style 1,157–1,159, Manhwara 1,464, Ventura 254, Agora 221, Prospera 216, Sonora 158, Vocara 118, Novara 40 | both |
| Claude Code transcripts | `~/.claude/projects/` | house-style 504 top-level files (N: 531 with sidechains), Manhwara 576 (N: 607), Agora 3, `Specs` 15 (N: 28); ~2.2 GB; none for Novara, Prospera, Sonora, Ventura, Vocara | both |
| `~/.claude/stats-cache.json` | home folder | 13 KB, usage totals | N |
| `agy` records | `~/.gemini/antigravity-cli/`: `brain/*/transcript.jsonl` (329, 67 MB; `transcript_full.jsonl` 150 MB; model and tokens in 327) — N; `history.jsonl` (1,243 owner entries with workspace and time: Agora 631, Manhwara 276, house-style 230) and `conversations/*.db` (332 SQLite, 1.2 GB) — O; `cli.log` (60 KB) — both | from 11-30; Gemini 4 Neon in all but a few (Claude Opus 5.5 in 1–2) | both, files differ |
| Reviews and lessons | `reviews/` (19 folders), `LESSONS.md` (5 open), `LESSONS_ARCHIVE.md` (57 KB, 624 lines), projects' *For the house rules* entries (Manhwara 9, Agora 1) and kit requests (Manhwara 33, Sonora 1) | ~400 KB prose | both (project entries N) |
| Projects' own records | `STATUS.md` 1.8–132 KB, `PROJECT_MANIFEST.md` 30–327 KB (Manhwara 327, Sonora 276), `AGENTS.md` 18–20 KB, `DEVELOPMENT.md` 13–95 KB, `docs/carry-H*.md` | — | both (`DEVELOPMENT.md` N) |
| Projects' code and checks | Agora `ui/` and `tests/` (10 Playwright specs), Manhwara `tools/checks/carry-*.mjs` (38, ~35 broken per N), prototypes (`Agora/ui/proto/`, `Manhwara/web/src/proto/`, `Prospera/concept/`, Vocara `concept/`) | — | N (concept folders both) |
| House documents and shared files | root `*.md` ~178 KB (`STATUS.md` 44 KB), `templates/` (8 MD ~74 KB; `templates/AGENTS.md` 238 lines, 19.5 KB), `interface/INTERFACE.md` 127 KB / 1,402 lines, hooks (6, ~34 KB), `checks/` (3), `check-shared.sh`, `kit/web/` 710 KB | — | both |
| Check and fault records | `kit/web/test/` (28 files, 1.8 MB; `faults.mjs` 582 KB), `kit/measure/` (32 scripts incl. `gate-history.mjs`, `gate-misses.mjs`, `fault-selection.mjs`), `tests/*-faults.sh`, `faults-ran.json` (N: not yet on `main`), fault-run lines in commit messages, `STATUS.md` low-memory list | — | both (`kit/measure/` N) |
| Measuring tools already built | `tools/sessions.mjs`, `session-time.mjs`, `lookups.mjs`, `hook-time.sh`, `clear-times.mjs`, `own-parts.mjs`; Agora's Part 7 (usage, transcripts, prices) | reusable, read-only | both (`own-parts.mjs` N, Agora Part 7 O) |

**Differences of fact, for the scripts to settle:** transcript counts (top-level files against
sidechains included); which `agy` files hold the owner's turns, model and tokens best
(`brain/*/transcript.jsonl` against `history.jsonl` and `conversations/*.db`); whether
`faults-ran.json` is on `main` (`STATUS.md` § Now says built 12-16); the number of `agy` sessions per
project (N: Agora 172, Manhwara 57).

## 3. By scope item (union; N § 2 and O *By scope item* in full)

Both inventories map every item to the sources above in the same way; what one alone adds:

- **S1:** N measures `INTERFACE.md` and template line counts; O points to the 11-28 measure of a
  session's opening (~49k, mostly Claude Code's own).
- **S2:** N counts carry commits (Manhwara ~300, Agora ~36) and Manhwara's 38 carry checks; O adds
  the carry sessions' time and tokens from transcripts.
- **S3:** N: all 7 projects differ today on `session-start.sh`, Manhwara also on `AGENTS.md` and
  `pre-commit`; 5 at H0, 2 at H8. O: manifest against tree includes commands named that do not
  exist.
- **S4:** N counts health, audit, trim and review commits (Agora 102, Manhwara 61, Ventura 30,
  Sonora 15, Novara 11, Prospera 5, Vocara 5; explicit `health` Agora 5, Manhwara 3, Sonora 3;
  house-style 9); 4 projects have no recorded health run.
- **S5:** N: Agora's kit against hand-made CSS and widgets, its Playwright specs; O: Agora's work runs
  in `agy` with Gemini 4 Neon by default, so its findings bear on S9 and are split by cause first.
- **S6:** N: hook signals in 71 of 72 sampled Claude sessions; both: refusals in transcripts, the
  11-27 104/129.
- **S7:** N: `kit/web/test` is 2.6× `kit/web`; `kit/measure/` scripts reusable.
- **S8:** both: opening and peak context, handovers, STATUS-only commits (house-style 457), shell
  friction; N adds handover seam losses (`carry-h7-retro`: 65 seams).
- **S9:** N: `claude-fable-5-2` seen besides `claude-opus-5-5`; O: quota events in owner entries.
- **S10:** N: sidechain counts (house-style 28, Manhwara 31, `Specs` 13); `agy`'s `invoke_subagent`.
- **S11:** N: projects' pending house-rules entries and kit requests; O: each lesson's day in, day out
  and outcome through `git log -p`.
- **S12:** N: ~341 candidate lines in house-style's documents alone.
- **S13, S14:** the same in both.

## 4. Baselines (union)

Both map all eleven baselines; N's caveats kept: 4 of 7 projects have no health run; owner-caught
mistakes and owner-message kinds need a classifier checked on a blind sample in Stage 3; Pro quota
percentages are not logged per session (tokens and `stats-cache.json` only); hook refusals' false
share needs a sample read. O adds: house work must be counted apart from the rest of the plans'
use (school and research folders appear in both CLIs' records).

## 5. Only on the older device (duplicates: both)

Claude Code transcripts of house-style before 11-06, of Manhwara 11-02..11-12 and its 12-04..12-09
carry sessions (N, from `carry-h7-retro`), and of all five of Novara, Prospera, Sonora, Ventura and
Vocara; its `agy` records and `stats-cache.json` if any; fault-run logs kept outside git (O). Scripts
3 and 4 below tag their output by device and get a `DEVICES.md` task under `older` in 2c.

## 6. The scripts (decided here)

Seven, one per data source, under `scripts/`, read-only, aggregates only to `data/` (rule 4), each
with a check on a small fixture with a known answer, seen to fail first. Assigned by alternation,
Opus 5.5 first: no data yet shows either model stronger at scripting.

| # | Script | Source | Feeds | Author | Reviewer |
|---|---|---|---|---|---|
| 1 | `docs-and-drift.mjs` | house documents, templates, hooks and the projects' root files today (`check-shared.sh`, `own-parts.mjs`) | document sizes and what a start reads; drift a, b, c; rules in words against tools | Opus 5.5 | Neon |
| 2 | `git-histories.mjs` | the 8 git logs | carry cost; STATUS churn; health and fix cadence; fixes after a delivery; fault-run numbers in messages; document sizes at each tag | Neon | Opus 5.5 |
| 3 | `transcripts-claude.mjs` | `~/.claude/projects/`, `stats-cache.json` (from `tools/sessions.mjs`, `session-time.mjs`) | session cost by model, kind and project; context and handovers; hook refusals; subagents; owner messages by kind; shell friction | Opus 5.5 | Neon |
| 4 | `transcripts-agy.mjs` | `~/.gemini/antigravity-cli/` (`brain/`, `history.jsonl`, `conversations/` as needed, `cli.log`) | the same for `agy`; quota events | Neon | Opus 5.5 |
| 5 | `reviews-and-lessons.mjs` | `reviews/`, `LESSONS*.md` and their git history, dated owner words, projects' pending entries | the lesson loop; prior review counts; owner preferences (S12) | Opus 5.5 | Neon |
| 6 | `checks-and-gates.mjs` | `kit/web/test/`, `kit/measure/`, `tests/*-faults.sh`, `faults-ran.json`, fault-run lines | check and gate overhead against catches; misses, not run, low-memory reruns | Neon | Opus 5.5 |
| 7 | `project-quality.mjs` | the projects' code, checks and records | health findings per project; owner-caught mistakes listed; Agora's kit use and Stillness; stale project checks; prototype against app | Opus 5.5 | Neon |

**Shared parts.** Scripts 3 and 4 sort the owner's messages by one rubric, the owner's six kinds
(corrections, asking again, re-explaining, decisions, approvals, waiting), in one module
`scripts/owner-kinds.mjs`, written with script 4 (the first turn of 2c); raw text never leaves the device. Both tag output
by device and project, and count house work apart from the rest.

## 7. The outside view (union)

The two agree on: short always-loaded instruction files; skills loaded on demand (the same
`SKILL.md` format in all three CLIs); hooks for what must hold; subagents for isolated work;
Codex's byte cap on `AGENTS.md` (32 KiB, from secondary sources in O); the ETH Zürich study
(arXiv 2602.11988: context files slightly lower success, raise cost >20%); Anthropic's long-running
harness (structured progress, descriptive commits). N adds a cross-CLI mechanism matrix (N § 6 A),
OpenAI's *Harness Engineering* (the repository as control surface, automated pruning), fresh-context
evaluators with default-FAIL acceptance, and `/compact` and subagents against hard handovers. O adds
plugins and private marketplaces as a distribution form, arXiv 2601.20404 (faster runs with an
`AGENTS.md`), and that published cross-model review is anecdotal (narrow lenses, bounded rounds).
**To verify in 2d:** N's "Anthropic's docs recommend under ~200 lines" (O found it in community
guides only) and the 32 KiB figure.

## 8. What `01-scope.md` is missing (union)

**Within items** (duplicates marked ⇄):

1. S1/S6/S8: documents measured against the CLIs' limits and adherence, the projects' own
   (`STATUS.md` to 132 KB, `PROJECT_MANIFEST.md` to 327 KB) included in what a start reads (N, O ⇄).
2. S1: the seven prompts as on-demand skills (N).
3. S2: plugins or a private marketplace as a distribution form (O).
4. S9: `AGENTS.md` + `.agents/skills/` + one hook script behind thin per-CLI wrappers as the
   CLI-neutral contract (N, O ⇄).
5. S8: structured progress state against prose § Now (N, O ⇄); subagents and `/compact` against hard
   handovers (N).
6. S4/S10: a fresh-context verifier before delivery, default-FAIL acceptance (N).
7. S4/S6: static UI and CSS lint (raw hex, widgets not from the kit, Stillness) at edit or commit
   (N).
8. S6 baseline: rule breaches per session, so adherence is measured, not only refusals (O).
9. S11: automated pruning of stale checks and documents (N).
10. S13: house work counted apart from the plans' other use (O).
11. S10: weight published cross-model review as anecdotal; measure our own two passes (O).
12. S5: Agora's findings split by cause before any is laid on its default model (O).

**Widening, for the owner at the start of Stage 3:**

- **W1 Checkable acceptance criteria** in specs and rounds, default-FAIL (N W1) ⇄ **delivery
  acceptance as its own item**, what a session shows before "done" (O A).
- **W2 User-global skills and rules** (`~/.claude`, `~/.gemini`, `~/.codex`) as a distribution
  option, edits still the owner's to approve (N W2).
- **W3 A shared live-UI verification runner** for web, later Android (N W3); overlaps W1.
- **W4 Agora's Part 7 as the measuring tool** instead of review-only scripts (O B).
- **W5 Memory features** against rule 15's auto memory off (O C).
