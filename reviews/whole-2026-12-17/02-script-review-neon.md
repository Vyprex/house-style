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
