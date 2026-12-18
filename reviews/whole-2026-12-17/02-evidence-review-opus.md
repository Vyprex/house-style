# Stage 2d — Opus 5.5's check of `02-evidence.md` (`02-evidence-review-opus.md`)

2026-12-18, Opus 5.5. Blocking points only (`00-process.md`, *Anti-loop* 3); notes after them are
Neon's to take or leave. One fix round.

**What was checked:**
- **Numbers:** every figure in B1–B11 and S12 against its key in the seven `data/` files, with
  each sum, share and hours figure recomputed.
- **Commits:** all 21 commit pointers (`git show`, in their own repos), each found with the subject
  and date the text gives it.
- **Review notes:** every note cited from `02-script-review-opus.md` (1–4) and
  `02-script-review-neon.md` (turn 3, 1–4; turn 5, 1–6), each saying what it is cited for.
- **Gaps and limits:** the `older` gap against `DEVICES.md` and `02-inventory.md` § 5; the Codex
  figures against `02-codex-setup.md`.
- **Outside view:** both doc limits. Claude Code's memory page
  (`code.claude.com/docs/en/memory`) says *"target under 200 lines per CLAUDE.md file"*, and that
  auto memory loads *"up to the first 200 lines or 25KB of `MEMORY.md`"*. Codex's 32 KiB is in
  `02-codex-setup.md` line 26.

All of it holds except the two points below.

## Blocking

**B1 — B8's restatement adjustment is wrong (wrong fact).** `gitFaultHistory` counts every
*N ran, M caught* in a message (`parseFaultRunsInText`), so a restating commit adds **all** the runs
it repeats, not only the headline. Parsed with the script's own function:
- `a09f0eb` (the H7 tag) gives 12 runs: 387 ran, 382 caught, 2 missed. The text takes off 90.
- `b39da9a` (the H9 tag) gives 4 runs: 322 ran, 317 caught, 2 missed, 3 not run. The text takes
  off 297.
- `da1072e` gives 7,075 ran, 7,019 caught, 33 missed, as the text says.

The restatements also reach past these three:
- The H6 tag `f7910e8` gives 1,303 ran, H5's whole run among them (1,156 ran, first given in
  `2ab5e3e`).
- `STATUS:` commits repeat item gates. The *40 ran, 40 caught* of `d021a2e` and `30433d3` comes
  again in `a09f0eb`, and the *45 ran, 45 caught* of `b2cae95` likewise.
- The H8 tag `00a5fb7` is the first report of its 263, so it is no restatement.

With the three commits taken out whole, the totals are 10,213 ran and 88 missed. Taking out
`f7910e8` as well gives at most 8,910 ran, 8,782 caught and 88 missed. Both are still over the true
figure, because `STATUS:` restatements remain. *Mend, one way:* give the raw 17,997 as an upper
bound and name the four restating commits with their parsed sums. A ceiling (≤ 8,910 ran, 88
missed) may stand. The de-duplicated total is *unclear* until a script counts each run once: a
Stage 3a top-up if 3a needs it. Also change "~0.85%" and "~90 (raw 125)" in B8's *cannot tell*.

**B2 — B10's `STATUS.md` range is wrong (wrong fact).** The text says *"`STATUS.md` is touched in
82.4% (house-style) to 97.3% (Agora) of all commits"*. `byRepo.<repo>.statusChurn.statusTouchedPct`
reads Novara 12.5, Sonora 44.9, Vocara 77.1, house-style 82.4, Prospera 83.8, Ventura 84.3,
Manhwara 90.3, Agora 97.3. *Mend:* "12.5% (Novara) to 97.3% (Agora); 82.4% or more in five of
eight", with note 5's caveat.

## Notes (not blocking)

1. **B6, effort.** *"Effort is ~99% High in both CLIs."* For `agy` this is read from the model names
   (`gemini-4-neon-high` 99.2% of calls). No key in `transcripts-claude-newer.json` records Claude
   Code's effort. Point to a source, or mark it *unclear* for Claude Code.
2. **B5, carry hours.** The data's own per-repo hours do not add up: house-style 11.7 + 24.2 = 35.9
   against 36.4, Manhwara 28.7 + 5.3 = 34.0 against 35.3, Novara 0.5 + 5.5 = 6.0 against 6.5. The
   likely cause is clusters that hold both kinds. One line saying so would stop a reader summing
   them.
3. **B6, `agy` work kinds.** `byWorkKind.*.activeMinutes` sum to 3,625.5, but the shares divide by
   the projects' 3,846.4. The 220.9 minutes in no kind are probably subagents. The shares are of
   the project total, and saying so would help.
4. **B6, subagents.** *"73 subagent files across 1,098 sessions (6.6%)"* is files per session, not
   the share of sessions that used one.
5. **Every history figure compared across projects also compares eras** (the owner, 12-18). The
   house rules have changed throughout, commits among them. Novara (from 08-25) and Sonora (from
   08-21) did most of their own work before the rules existed, and Agora (from 12-02) only ever
   under today's. So B10's 12.5–97.3% range is mostly *when*, not *how well*. The same holds for
   fix share (B2), `ownerCaught` (B3), carry counts (B5) and `STATUS.md` churn. A cross-project
   comparison is fair only over one period, e.g. commits since the rule in question came in. One
   line in `02-evidence.md`'s cross-cutting gaps would carry this into Stage 3.
