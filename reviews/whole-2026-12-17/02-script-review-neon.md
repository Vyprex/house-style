# Stage 2c — Neon's review of Opus 5.5's scripts (`02-script-review-neon.md`)

Turn 3 of 2c, 2026-12-17. Reviewed: `scripts/docs-and-drift.mjs` (835cacc),
`scripts/transcripts-claude.mjs` (b804201) and their tests. Blocking points only
(`00-process.md`, *Anti-loop* 3); notes after them are Opus 5.5's to take or leave.

**Run:** `node --test` on both test files: 2 tests, 2 pass (375 ms). Each script dry-run with
`--stdout` on this device (`newer`): `docs-and-drift.mjs` across 8 repos in 32.7 s (19.6 KB);
`transcripts-claude.mjs` across 1,147 sessions (1,097 house, 47 non-house, 3 unknown) in 27.6 s
(14.3 KB). Both outputs scanned for drive letters, home paths, account names, and raw text: none.

**Cross-check against raw sources:**
- `docs-and-drift.mjs`: checked all 6 template files in `templates/` to verify no bare
  `<Placeholder>` heading collapses `templateMatcher` to `.*`; compared `driftManifest` against
  `tools/own-parts.mjs` (`driftManifest` cleanly avoids `own-parts.mjs`'s false positive on
  `#statistics/session/<id>`); verified `driftShared` matches `check-shared.sh` (7 of 7 differing
  on `.claude/hooks/session-start.sh`, Manhwara also `.githooks/pre-commit` + 6 diff lines).
- `transcripts-claude.mjs`: scanned all 1,097 house `.jsonl` transcripts directly; 424 of 424
  `PreToolUse` hook refusals caught (0 unmatched `shell-guard` refusals, 0 other `PreToolUse`
  refusal formats), 0 `<synthetic>`-only phantom sessions, and 2,927 system tags
  (2,874 `<task-notification>`, 53 `<local-command-stdout>`) filtered cleanly.

**Cleared:** both `docs-and-drift.mjs` and `transcripts-claude.mjs`.

## Blocking

None.

## Notes (not blocking)

1. `docs-and-drift.mjs` `rules.standing[].toolFiles` matches literal `/\brule N\b/i` (4 of 15
   rules: 4, 11, 14, 15), as documented in the header; `tools/own-parts.mjs`,
   `.claude/hooks/shell-guard.mjs`, `commit-msg`, and `pre-commit`'s `STATUS.md` budget and 24 KB
   `AGENTS.md` cap enforce rules without citing a rule number. Stage 2d/3 should note this proxy
   boundary in `02-evidence.md`.
2. `transcripts-claude.mjs` `ownerMessages`: 29 of 2,745 non-slash user messages (~1.1%) start
   with `<bash-input>` (14), `<bash-stdout>` (14), or `<system-reminder>` (1), which pass
   `owner-kinds.mjs` `isSystemNoise` into `other`. Negligible at ~1%; no need to touch
   `owner-kinds.mjs` now.
3. `transcripts-claude.mjs` `byModel` includes `<synthetic>` (78 sessions, 92 calls, all 0 tokens,
   never standalone); `02-evidence.md` should exclude `<synthetic>` from model call shares.
4. `transcripts-claude.mjs` `workKinds.carry` (168 sessions, 3,214 min) matches any `CARRY.md` or
   `carry-H\d` mention in tool paths/commands, which groups `house-style` sessions editing
   `CARRY.md` beside project carries; `02-evidence.md` should read it alongside
   `git-histories.json`'s per-project carry estimates.

---

## Turn 5 — scripts 5 and 7 (2026-12-18)

Reviewed: `scripts/reviews-and-lessons.mjs` (518ed2b), `scripts/project-quality.mjs` (cec8332), and
their `*.test.mjs`. Blocking points only (`00-process.md`, *Anti-loop* 3); notes after them are
Opus 5.5's to take or leave.

**Run:** `node --test` on both test files: 4 tests, 4 pass (4.2 s). Each script dry-run to scratch
on this device (`newer`): `reviews-and-lessons.mjs` in 17.6 s (58,825 bytes: 147 open lessons over
179 commits, 74 archived, 19 review folders, 226 owner lines); `project-quality.mjs` across all 7
house projects in 66.4 s (13,127 bytes). Both outputs scanned for drive letters, home/device paths,
account names, and raw text: none (rule 4 clean).

**Status:** blocked on 3 factual bugs (1 in script 5, 2 in script 7); one fix round before running
both to `data/`.

### Blocking

1. **`reviews-and-lessons.mjs:287–288` (`pendingEntries`) undercounts Manhwara's pending
   house-interface requests by 38% (34 reported vs 55 actual).** The regex matches literal
   `/\*\*For the house interface:\*\*/`, missing 21 entries in `Manhwara/STATUS.md` `## Next` that
   carry a batch qualifier before the colon (`**For the house interface (for H9):**` 19,
   `**For the house interface (H8, after the carry and its re-audit):**` 1,
   `**For the house interface (H8):**` 1). Allow an optional parenthetical before the colon
   (`/\*\*For the house (?:rules|interface)(?:\s*\([^)]*\))?:\*\*/`) and cover it in
   `reviews-and-lessons.test.mjs`.
2. **`project-quality.mjs:87` (`health`) counts Agora's own "Health" Settings tab and 12-01 carry
   seeding commits as health passes.** Matching `/\bhealth\b/i` against full commit bodies reports
   4 health-pass commits in Agora (`23f0c88`, `b180331`, `bba7dbf`, `f7d8118`), 3 in Manhwara
   (`2d2f26c`, `2c24799`, `6034047`), and 1 in Sonora (`5b6155a`). Checking `git show` on all 8:
   all 4 Agora hits refer to Agora's UI `Settings -> Health` tab ("health dot", "Health tab",
   "health check copy") — Agora has 0 `HEALTH.md` passes; Sonora `5b6155a` and Manhwara `6034047`
   are the 2026-12-01 house-rules carry commits that only *"seed a one-line Health pass entry in
   STATUS.md § Next"*. Only Manhwara (`2c24799`, `2d2f26c`, Round 52) actually ran a health pass.
   Bare `\bhealth\b` flips the Stage 2 health-pass baseline from 1 of 7 projects to 3 of 7 with
   Agora leading. Narrow the matcher to actual health-pass commits (e.g. `/\bhealth pass\b|\bHEALTH\.md\b/i`
   excluding carry-seeding commits) and add fixture coverage for an app's own "Health" UI feature
   and a carry commit seeding a backlog line.
3. **`project-quality.mjs:230` (`prototypes`) matches concept CSS classes against house-style's
   own hook scripts in non-web apps.** `appCode` takes all `CODE_EXT` files outside
   `proto|concept|house-kit|node_modules` without excluding `.claude/` or `.agents/`. In `Prospera`
   (Kotlin) and `Vocara` (Rust), the only three files in `appCode` are `.agents/hooks/agy.mjs`,
   `.claude/hooks/context.mjs`, and `.claude/hooks/shell-guard.mjs`. That produces pure false
   positives — `Prospera.concept.classesInApp: 8` (`on`, `s`, `in`, `line`, `empty`, `status`,
   `path`, `file`) and `Vocara.concept.classesInApp: 13` (`line`, `text`, `on`, `check`, `run`,
   `past`, `now`, `out`, `skipped`, `in`, `stays`, `ends`, `r`) — while zero `.kt` or `.rs` app
   files were read. Exclude `.claude/`, `.agents/`, `.githooks/`, `checks/`, and `tests?/` from
   `appCode`, and emit `null` for `classesInApp` / `propertiesInApp` when `appCode` is empty (or
   non-web), with a fixture case in `project-quality.test.mjs`.

### Notes (not blocking)

1. `reviews-and-lessons.mjs` `ownerWords`: 38 of 226 lines are in `AGENTS.md` files (mostly the 4
   shared-rule boilerplate lines from `templates/AGENTS.md` repeated across all 7 projects), and
   `Sonora/PROJECT_MANIFEST.md:54` (`2026-08-17`) is a quoted example of a forbidden comment. Worth
   noting in `02-evidence.md` / Stage 3 S12 (or skipping copied project `AGENTS.md`).
2. `reviews-and-lessons.mjs` `openLessons` tracks only entries that passed through `LESSONS.md § Open`
   (147 entries: 136 pruned in `3e01ad9`, 5 lifted in Nov, 1 moved to `## Decided` as "Not built"
   in `04bbeac` and classed `dropped` before `LESSONS_ARCHIVE.md` existed, 5 open); collections 1–5
   wrote directly to `## Decided` / `LESSONS_ARCHIVE.md` (74 archived). Read both together in
   `02-evidence.md`.
3. `reviews-and-lessons.mjs` `reviews.folders['whole-2026-12-17']` includes this active review
   folder (40 files, 457 KB at dry-run time), so `reviews.summary` grows across turns.
4. `project-quality.mjs` `kitUse`: `css.motion` counts `: none` declarations (`animation: none`,
   `transition: none` — 22 of Agora's 120 hits, 18%), which represent Stillness suppression rather
   than added motion; `selectors()` misses 4 `.hk-` overrides nested inside `@media` blocks in
   `Agora/ui/agora.css` (167 vs 171); `nativeWithKitClass` checks `hk-` per line (Agora: 353
   line-based vs 357 own-attribute; Manhwara: 97 vs 88). Worth noting in `02-evidence.md` (or
   splitting `: none` out if convenient).
5. `project-quality.mjs` `checks`: `CHECK_EXT` is JS/shell only (so Novara's 11 `.py`, Prospera's
   48 `.kt`, Sonora's 74 `.kt`, Ventura's 81 `.kt`, and Vocara's 1 `.rs` test files read as 0); and
   of Manhwara's 242 `wired` checks, 101 are referenced only in `.md` prose (`STATUS.md`,
   `PROJECT_MANIFEST.md`, `DEVELOPMENT.md`, `docs/carry-H8.md`, including 20 of 36 `carry-*.mjs`)
   and 111 only by other files under `tools/checks/`. `02-evidence.md` should state that `wired`
   means "named in any tracked repo text", not "invoked by a test runner".
6. `project-quality.mjs` `ownerCaught`: Agora has only 2 commits matching `OWNER_CAUGHT_RE` (vs
   Manhwara's 33), largely because Agora's commit messages rarely name "the owner" (following rule 4);
   `02-evidence.md` should pair this with `transcripts-agy-newer.json` `ownerMessages`.
