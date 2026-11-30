# The review before the carry — step 2, the lessons pruned

Measured on 2026-11-30 against `LESSONS.md` as it stands today: **160,451 bytes** across 1,886
lines — **136 entries under *Open*** (106.8 KB: the 135 counted on 11-28 plus 1 added on 11-30)
and **70 entries under *Decided*** (46.2 KB), plus 3.5 KB of criteria and *The check*. Baseline
sizes for the byte budget: `templates/AGENTS.md` 20,539 B, `COLLECT.md` 6,603 B, `AGENTS.md`
3,743 B.

Entry numbers below (#1–#136) follow top-to-bottom order in `LESSONS.md § Open` (newest first,
2026-11-30 down to 2026-11-05).

## How the 136 Open entries sort

| Outcome | Entries | KB | Entry numbers |
|---|---:|---:|---|
| Moot by step 1 decisions 1–4 | 21 | 18.8 | #8, #10, #12, #17, #20, #22, #27, #31, #35, #36, #40, #41, #44, #46, #49, #54, #57, #59, #69, #71, #79 |
| Already held by a tool, check or doc | 27 | 23.1 | #1, #2, #37, #52, #68, #72, #74, #81, #82, #83, #87, #91, #92, #93, #97, #98, #99, #100, #101, #112, #116, #120, #124, #126, #128, #133, #134 |
| Slipped repeatedly → hook or check | 13 | 10.0 | #11, #16, #23, #24, #25, #29, #30, #50, #56, #63, #67, #118, #132 |
| Folded into an existing rule or doc | 11 | 8.0 | #3, #62, #78, #94, #96, #102, #104, #125, #129, #131, #136 |
| Dropped: kit CSS, DOM and test specifics | 47 | 36.0 | #4, #5, #7, #9, #14, #15, #18, #19, #21, #26, #28, #33, #34, #38, #39, #42, #43, #47, #48, #53, #55, #60, #61, #64, #65, #66, #70, #73, #77, #80, #84, #85, #86, #88, #89, #90, #106, #107, #109, #110, #111, #113, #114, #115, #119, #121, #122 |
| Dropped: existing rule covers it, or one-off | 17 | 10.9 | #6, #13, #32, #45, #51, #58, #75, #76, #95, #103, #105, #108, #117, #123, #127, #130, #135 |
| **Total** | **136** | **106.8** | all 136 accounted for, zero overlap |

### 1. Moot by step 1 decisions 1–4 (21 entries, 18.8 KB)

Step 1 removed the fault-run Stop hook, ended whole runs, moved gates to once per item and held
the kit at H7. That closes these together:

- **Fault-run Stop hook false send-backs (4):** #10 (104 of 129 false), #20 *(also a shell-edit
  slip)*, #22, #35.
- **Whole runs started unasked or over-broad (4):** #31, #41, #69, #71.
- **Gate watches, Monitors, `tail -F` and `faults-run.txt` locks (13):** #8, #12, #17, #27, #36,
  #40, #44 *(also `--planted`)*, #46, #49 *(also `cp` onto tracked files)*, #54, #57, #59, #79.

### 2. Already held by a tool, check or document (27 entries, 23.1 KB)

Nothing new is needed; each is already built, lifted or enforced:

- **Hooks and tools already built (20):** #1 (`.agents/hooks/agy.mjs` carried to all 9), #2
  (`.githooks/pre-commit` runs both tool proofs), #37 (`atOnceOf` in `runs.mjs`; `all.mjs` runs
  every suite in ~83 s), #52 (`catalogue.test.mjs` *ids:* check), #68 (`.githooks/commit-msg`
  checks fault-run numbers), #74 / #112 / #116 (`.githooks/pre-commit` runs `faults.mjs
  --planted`), #81 (`atOnceOf` enforces the 2.5 GB memory floor), #82 (`faults.mjs --changed`,
  superseded by step 1 decision 3), #87 (configurator stage capped to window height), #91
  (`slowed()` in `waits.mjs`), #92 / #100 / #101 (`faults.mjs` / `runs.mjs` cleanup and Chrome
  waits, proved in `tests/faults-tool-faults.sh`), #99 (`tools/faults-detached.mjs`), #120
  (`faults.mjs` built; kit-only, not lifted to *Testing practice*), #126 (`serve.mjs 0` in
  `DEVELOPMENT.md`, `browser.mjs` port 0), #128 (shared `pre-commit` caught base64 `eyJ`), #133
  (`tools/check-device.mjs` proves device setup; `tar` / Python `PATH` traps seen once so far).
- **Already lifted or decided (7):** #72 (`KIT.md` step 3 and `INTERFACE.md`), #83 (`STATUS.md §
  Now` tells devices apart by transcript dates), #93 (already lifted into `templates/SPEC.md`,
  `templates/DEVELOPMENT.md` and `INTERFACE.md`), #97 (step 1 decision 1 and `README.md`), #98
  (step 1 and `STATUS.md § Next` *The guard*), #124 (the house kit H2–H7 built and
  `check-shared.sh` updated), #134 (`templates/DEVELOPMENT.md` *Checking the concept* and rule 10).

### 3. Slipped repeatedly and a tool can see it (13 entries, 10.0 KB)

Two real patterns recurred despite being written down, plus two tiny unbuilt kit-test checks:

- **Shell edits instead of the editor tools (9 primary entries: #16, #23, #24, #29, #30, #50, #67,
  #118, #132; plus 8 more incidents inside #11, #14, #15, #20, #49, #85, #86, #88, #89 — 18
  incidents in 20 days, and 7 more in Manhwara, Vocara and Prospera before 11-05).** Inline `sed
  -i`, `node -e` and Python heredocs broke syntax three times (`options.js` twice, `faults.mjs`
  once), rewrote CRLF files to LF and silently matched nothing. Words did not hold even minutes
  after writing a lesson about them.
- **Refused commit retried with `-F .git/COMMIT_EDITMSG` (2 entries: #11, #25).** Twice in two
  days, after `pre-commit` refused a commit, retrying with `-F .git/COMMIT_EDITMSG` reused the
  *previous* commit's message (a refused pre-commit never writes that file) and pushed it, forcing
  an amend and force-push.
- **One narrow `PreToolUse` shell guard catches both under Claude Code and `agy`.** Both Claude
  Code (`PreToolUse`, matcher `Bash`) and `agy` (`PreToolUse`, matcher `run_command`) inspect the
  command string before execution and can refuse it. Keeping the patterns deliberately narrow
  avoids the fault-run hook's 104/129 false-alarm failure:
  1. `sed` with `-i` / `--in-place`;
  2. inline `node` / `python` (`-e`, `-c`, or heredoc `<<`) containing a file-write call
     (`writeFileSync`, `writeFile`, `write_text`, `write_bytes`, `open(..., 'w'`/`"w"`);
  3. `git commit` with `-F .git/COMMIT_EDITMSG` (zero false positives).
  General `>` redirections stay allowed so logs, scratch files and test pipelines are never
  blocked. Before keeping the hook, it is tested with planted faults in `tests/tooling.sh` and
  replayed over this device's transcripts to confirm near-zero false alarms. Because the same slip
  hit four repositories, it belongs in `templates/claude/` and `templates/agents/` (carried in
  step 5).
- **Two unbuilt kit-test checks (2 entries: #56, #63).** `kit/web/test/theme.test.mjs` still checks
  only keys present in `kit/theme-table.json` rather than every key `paletteOf` returns (#56), and
  `kit/web/test/trace.mjs` `checkAt` still falls back to `${…}` wildcard strings, which let
  `--planted` pass two renamed checks in one day (#63). Per step 1 decision 1 (*the kit holds at
  H7*), neither should reopen `kit/` now: queue both as one line beside `faults.mjs`'s noted
  follow-ups in `STATUS.md § Now` for when kit work resumes.

### 4. Folded into existing rules or documents (11 entries, 8.0 KB)

Five compact additions meet all three criteria of `LESSONS.md` (about how the work is done,
general across project kinds, project-neutral) and fit inside the byte budget:

1. **Verify subagent findings against the repo before acting (#129, #136) → `templates/AGENTS.md`
   rule 7.** Rule 7 currently says *"send a read-only Explore subagent and take its conclusion"*,
   which invites acting on wrong subagent judgments (seen twice) and names a Claude-only subagent
   type. Reword to a tool-neutral read-only subagent and check its findings against the repository
   before acting.
2. **Check plans against the record, and let the owner look before asking (#3, #62, #94, #102,
   #104) → `templates/AGENTS.md` rule 10.** Tighten *"what it rests on, measured or guessed"* to
   *"checked against the code or history, or stated as a guess"*, and add one clause that where a
   choice waits on seeing a build or picture, show it and end the turn before asking.
3. **Push after each commit (#125, retired auto-memory sub-item 1) → `templates/AGENTS.md`
   *Commits*.** Rules 9 and 12 already say commit and push, and `session-start.sh` flags unpushed
   commits, but *Commits* says *"Code is committed once its tests pass"* without *"and pushed"*.
   (The other 8 sub-items of #125 — 6 at L1233–1247 and 2 misplaced under #126 at L1258–1262 — are
   already lifted into rules 8, 10 and 13 or single-project.)
4. **Commit messages via a scratch file and `&&`-chained pushes (#78, #96, paired with #11 and
   #25) → `templates/DEVELOPMENT.windows.md`.** One bullet: pass commit messages with `git commit
   -F <scratch-file>` (never PowerShell `-F -`, which splits on quotes, and never `-F
   .git/COMMIT_EDITMSG`), and chain `git push` / `git tag` with `&&`.
5. **Run a new diff-only check once over existing files (#131) → `templates/DEVELOPMENT.md`
   *Testing practice*.** One sentence: a check that guards only added lines or staged files is run
   once over existing tracked files when introduced, so pre-existing violations are not left
   hidden until a later edit.

**Byte budget:** trimming wordy repetition in rules 7, 10, 11 and *Commits* offsets folds 1–3 so
`templates/AGENTS.md` finishes **strictly under 20,539 B**. `COLLECT.md` finishes **strictly under
6,603 B**, `AGENTS.md` **strictly under 3,743 B**, and `LESSONS.md` drops from **160,451 B to
about 2.5 KB** (a 98% reduction, saving ~39k tokens on every collection).

### 5. Dropped (64 entries, 46.9 KB)

- **Kit CSS, DOM, browser-check and fault-writing specifics (47 entries, 36.0 KB):** #4, #5
  *(watched configurator flake is already recorded in `STATUS.md § Now`)*, #7, #9, #14, #15, #18,
  #19, #21, #26, #28, #33, #34, #38, #39, #42, #43, #47, #48, #53, #55, #60, #61, #64, #65, #66,
  #70, #73, #77, #80, #84, #85, #86, #88, #89, #90, #106, #107, #109, #110, #111, #113, #114, #115,
  #119, #121, #122. These are house-style kit implementation notes, not cross-project working rules
  (criteria 1 and 2). Git history keeps every word; where any also noted a shell-edit or
  `--planted` slip, that part is covered under buckets 2 and 3.
- **Existing rule already covers it, or one-off quirk (17 entries, 10.9 KB):**
  - Already rule 10: #32, #51, #123.
  - Already rule 13 / *Testing practice*: #13, #58, #95, #103, #105, #108, #135.
  - Already rule 4: #76 (Claude artifact).
  - Already rules 1, 9, 12 / `templates/STATUS.md`: #45, #117, #130.
  - One-off tool or review quirks failing criterion 2: #6 (PowerShell inside Claude's `!` bash
    prompt), #75 (unnumbered prose notes in the chikari review), #127 (auto mode refusing `git add`
    on `debug.keystore`, once per Android repo).

## Archiving *Decided* and keeping *Open* short

`LESSONS.md` grew to 160 KB for two reasons: (a) `COLLECT.md` step 1 reads all 70 *Decided*
entries (46.2 KB) whole on every collection, and (b) house-style sessions treated *Open* as a
running log of kit test and fault-watch incidents (106.8 KB in three weeks).

- **Archive *Decided* to `LESSONS_ARCHIVE.md`.** All 70 decided entries move there unchanged, plus
  a short summary entry recording this pruning pass. `COLLECT.md` step 1 reads `LESSONS.md`
  (criteria, *The check*, *Open*) and `README.md`, and searches `LESSONS_ARCHIVE.md` by keyword
  only when checking whether a new candidate was already decided or rejected. Step 5 appends new
  decisions to `LESSONS_ARCHIVE.md`. Nothing reads the archive whole.
- **Narrow what goes into `LESSONS.md § Open`.** Update `AGENTS.md` (house-style's own) so *Open*
  takes only candidates that meet `LESSONS.md`'s three criteria — short (a few lines), general
  across projects. Kit-internal test, CSS and fault-writing findings stay in their commit messages,
  not in *Open*.

## Recommended plan and alternatives weighed

**Recommended:** take all five decisions below, apply the document and archive edits here in step
2, build and replay-test the narrow shell guard, and hold the template carries for step 5 (one
carry across all nine projects, as `plan.md` says).

Alternatives weighed:

- **Skip the shell-edit hook and keep the rule in prose only.** Cheapest to build, but the rule is
  already in both `AGENTS.md` and `templates/DEVELOPMENT.windows.md` and still slipped 18 times in
  20 days (plus 7 times across three other projects). A narrow hook on `sed -i`, inline script
  writes and `-F .git/COMMIT_EDITMSG` has near-zero false-alarm surface and runs under both Claude
  Code and `agy`.
- **Block all shell `>` redirections into the repo.** Catches `cat > file` (#50) too, but risks
  blocking legitimate test, scratch and log commands — the exact failure mode that made the
  fault-run Stop hook noisy (104/129 false). Staying narrow avoids it.
- **Keep a one-line index of *Decided* inside `LESSONS.md`.** Avoids searching the archive, but
  grows linearly forever (70 lines now, 200+ later) and duplicates the archive. Keyword search on
  `LESSONS_ARCHIVE.md` when a candidate arises costs almost nothing and keeps `LESSONS.md` tiny.
- **Fix the two kit-test checks (#56, #63) now.** Small edits, but step 1 decision 1 holds the kit
  at H7 until Manhwara carries H5–H7, and touching `kit/web/test/` triggers `--proof` and suite
  checks for no immediate project benefit. Queueing them beside `faults.mjs`'s follow-ups honours
  step 1.

## Decisions for the owner

1. **Prune all 136 *Open* entries:** close the 21 moot (step 1 decisions 1–4) and 27 already held,
   drop the 64 kit-specific / already-covered / one-off entries, fold the 11 below, and leave
   *Open* empty (one summary line in the archive; git keeps the full text).
2. **Move *Decided* to `LESSONS_ARCHIVE.md` and narrow *Open*:** `LESSONS.md` keeps only the
   criteria, *The check*, **Last collected** and *Open* (~2.5 KB, down from 160 KB); `COLLECT.md`
   searches `LESSONS_ARCHIVE.md` by keyword instead of reading it whole; house-style's `AGENTS.md`
   keeps kit-internal test notes in commit messages instead of *Open*.
3. **Apply the 5 folds within the byte budget** (carried into projects in step 5):
   - `templates/AGENTS.md` (ends strictly under 20,539 B): rule 7 verify subagent findings against
     the repo (tool-neutral); rule 10 check proposals against code/history and let the owner look
     before asking; *Commits* push after each commit.
   - `templates/DEVELOPMENT.windows.md`: commit messages via `-F <scratch-file>`, never PowerShell
     `-F -` or `-F .git/COMMIT_EDITMSG`, and chain `git push`/`git tag` with `&&`.
   - `templates/DEVELOPMENT.md` *Testing practice*: run a new diff-only check once over existing
     tracked files.
4. **Add one narrow `PreToolUse` shell guard for both Claude Code and `agy`** (carried in step 5):
   refuses `sed -i`, inline `node`/`python` file writes, and `git commit -F .git/COMMIT_EDITMSG`
   without blocking normal `>` redirections; proved with planted faults in `tests/tooling.sh` and
   replayed on this device's transcripts before keeping.
5. **Queue the 2 unbuilt kit-test checks (#56 `theme.test.mjs` key completeness, #63 `trace.mjs`
   `checkAt` wildcard fallback)** in `STATUS.md § Now` beside `faults.mjs`'s follow-ups until kit
   work resumes past H7.

## Decided

On 2026-11-30 the owner agreed all five decisions (*sounds good*). Alternatives turned down:
prose-only for shell edits, blocking all `>` redirections, keeping a one-line *Decided* index
inside `LESSONS.md`, and fixing #56/#63 now while the kit holds at H7.

**Exact next step (putting 1–5 into effect; project carries wait for step 5):** (1) move all 70
*Decided* entries to `LESSONS_ARCHIVE.md` with a summary of this pruning pass and empty
`LESSONS.md § Open` (~2.5 KB), updating `COLLECT.md` (< 6,603 B, keyword search on the archive)
and `AGENTS.md` (< 3,743 B, kit-internal test notes stay in commit messages); (2) apply the five
doc folds to `templates/AGENTS.md` (< 20,539 B), `templates/DEVELOPMENT.windows.md` and
`templates/DEVELOPMENT.md` *Testing practice*; (3) add the narrow `PreToolUse` shell guard to
`templates/claude/` and `templates/agents/` (and house-style's `.claude/` and `.agents/`), prove
it with planted faults in `tests/tooling.sh` and replay it on this device's transcripts; (4) queue
#56 and #63 beside `faults.mjs`'s follow-ups in `STATUS.md § Now` (and drop stale `LESSONS.md`
pointers there). Then step 3 (`plan.md` — the collection).

