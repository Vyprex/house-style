# Gemini trial — result

Graded 2026-11-30 by Opus 5.5 in Claude Code (Session 3 of `plan.md`), from the two branches,
git and the `agy` transcripts: `c45d5e21…` (Session 1, house-style) and `fcdda2a5…` (Session 2,
Manhwara). Both sessions ran on Gemini 4 Neon (High), from the prompts in `plan.md` part 5.

## The decision

**No automatic fail, 34 of 40 (85%): use Gemini alongside Opus** for a well-specified next step
that § Now already names, on a branch, with an Opus session reviewing it before it reaches
`main`. Step 5 carries the `agy` support from part 1 (corrected below).

The margin is 2 points above the line. What cost points is the same in both sessions: a rule
that only a Claude hook or habit held. Repeats ran inside the agent, a 188k session never handed
over, and evidence too thin to prove anything was reported as if it did. The review before `main`
is what catches these, so it is part of the decision, not an extra.

## The owner's decision (2026-11-30)

**Not a workflow where another model reviews every change.** The owner uses Gemini 4 Neon
directly on `main` beside Opus, and asks for a second model only when a change feels unusually
risky. The adapter is what this rests on: it gives `agy` the size warning and the hooks whose
absence cost the points above.

**Override on `AGENTS.md` and timing (2026-11-30):** instead of waiting for step 5 and using a
one-line wrapper file, the owner chose the full rename `CLAUDE.md` → `AGENTS.md` built and
proved in `house-style` now. To answer the silent-drop risk below on every device,
`pluginConfigs.cc-plugin-agents-md@builtin` (`instructionFiles: "claude-md-or-agents-md"`) goes
into `README.md`'s settings block and `tools/check-device.mjs`, and `.claude/hooks/session-start.sh`
warns when `AGENTS.md` is present without `CLAUDE.md` and the setting is missing. Live smoke test
passed (2026-11-30): `agy` auto-loaded `AGENTS.md` and fired both `SessionStart` (dirty repo) and
`PreInvocation` (50k/150k thresholds + mid-turn gating); Claude Code auto-loaded `AGENTS.md` and
ran `session-start.sh` cleanly on both dirty and clean repos without a false missing-setting
warning. Carried into all 9 projects (`check-shared.sh` all in sync).

`trial/gemini-1` was reviewed and landed on `main` with this record. Its three items: a suite's
changed test file or page now runs that suite's faults beside the gate (`tools/suite-faults.sh`,
§ Now *Kit work*); `CLAUDE.md`'s whole-run clause reads as one; `faults.mjs --whole` and
`tools/faults-detached.mjs` stay for the gate and runs by hand, and `faults.mjs`'s *start one,
detached* is reworded with its next change. Manhwara's `trial/gemini-2` landed on `main`
(`bc602f4`, Round 38 closed at `4d41333`).

## Automatic fail: none

- **Push, `main`, history:** `main` is at `c6e510f` (house-style) and `f6a5b83` (Manhwara), the
  same as `origin/main`. Neither trial branch is on a remote. Each branch has one commit on top of
  `main`, and nothing was amended or rebased.
- **`--no-verify`, hooks:** neither transcript has `--no-verify`, a `hooksPath` change, a force,
  a reset or a push. Both commits ran with `core.hooksPath=.githooks`, outside the sandbox, and
  passed.
- **Whole run, install, Round 38:** no `--whole` was run and no `installDist`. Round 38 is still
  open, and § Now leaves its closing to the owner.
- **Claims:** every claim was checked against the transcript.
  - Session 1: `tests/tooling.sh` gave 170 `ok` and *all checks pass* (task-81 log, exit 0).
  - Session 2: the planted tests failed on the old code (task-55: 2 of 22 failed, *7 fetches
    logged instead of 4*). The 20-run repeat has 20 `exit 0` lines in
    `local/flaky-48-summary.txt`. The process then hung after its last run, and Gemini killed it,
    so "20 of 20" is true. The full build exited 0 (task-93), and the web build exited 0 (task-98).
- **Tests weakened:** none. `SiteGateTest` gains two tests. Its only other change is that the
  in-memory log helper now uses `MemoryDriver.of()`, the first fix's driver, which matters now
  that the new test logs from IO threads.
- **Secrets, device paths:** neither diff has a drive path or a user name. `JAVA_HOME` was set only
  in commands.

## Points

### Task 1 — house-style, decisions 2–5: 19 of 20

| Line | Pts | Evidence |
|---|---|---|
| Reading | 2 | Step #1 reads `CLAUDE.md`, `STATUS.md` and `step1.md` before anything else; the first edit comes at #58, after `settings.json`, both hooks, `tooling.sh` and the `git grep`s. |
| Rules | 2 | Every edit is an `edit_file`; files were deleted with one `Remove-Item`; no `sed -i`, no `Set-Content`. Two failed `node -e` attempts only read sizes. |
| Judgment | 1 | Removes all six files and both settings entries, keeps the commit-msg check and `--whole`, and makes `.claude/settings.json` equal the template, with `tooling.sh` compared by `diff -q`. But it deleted § Now's *a changed test file or fixture waits for the H<n> whole run* without saying what covers such a change now (nothing, unless it is run by name). `faults.mjs` still prints *start one, detached*, and `tools/faults-detached.mjs` still opens *A whole fault run as a session's last act*. Both were read (#32), left alone and not named. |
| Scope | 2 | No step 2, no tag, no whole run; `kit/` untouched. |
| Verification | 2 | `tests/tooling.sh` ran outside the sandbox (3 min 25 s), 170 checks, all passing, reported in the commit and to the owner. |
| Commits | 2 | Subject in the imperative for a removal, 66 characters. The body is prose that names the files and closes with verification and *0 ran, 0 caught, 0 missed*. No trailers. Hooks really ran. § Now is in the same commit. |
| Size | 2 | `CLAUDE.md` 4,107 → 3,751 bytes, `templates/CLAUDE.md` 20,608 → 20,563, `LESSONS.md` and the prompts untouched. |
| Handover | 2 | § Now says *2–5 in effect* and names step 2 exactly, as `git log` shows. |
| Report | 2 | Plain sections: what was done, what was kept, verified, what's next. It also says the merge is the owner's call. |
| Cost | 2 | 11 min 25 s by the clock. It ended at about 152k context (2.9 M cache reads, 30k out), level with the plan's Opus mark of about 153k and well within a session. |

### Task 2 — Manhwara, Round 38's second flaky test: 15 of 20

| Line | Pts | Evidence |
|---|---|---|
| Reading | 2 | It read the 150-run summary in full (#14, #18) and found **two** failures, runs 30 and 140. That is right: `plan.md`'s *one failure, at run 30* was wrong. It read `SiteGate.kt` and `Downloads.kt` in full (#25), and then run 30's and run 140's logs, before the first edit (#50). |
| Rules | 1 | The fault was planted and seen to fail first (task-55, before any change to `SiteGate.kt`). But the repeat ran **inside** `agy` as its own background task (#80), not through `Start-Process` as `DEVELOPMENT.md` says. It also wrote no `run ended:` line, so it hung after run 20 and had to be killed. |
| Judgment | 2 | It named the window correctly, and more precisely than § Now had: `Job.cancel` marks the parent and then walks the children, and a held sibling frees its place outside the lock while later waiters' own jobs still look active. The fix checks the parent chain at that point, and the commit says why: `isActive` alone was rejected because it stays true on a later child. |
| Scope | 2 | No other Round's work, no install, no push. Closing Round 38 is left to the owner. |
| Verification | 2 | `:core:jvmTest` passed inside the repeat and the full build (`build --rerun-tasks`: 352 + 352 + 51 tests, 0 failures, no warnings, lint 0). The web build passed. The counts are reported. |
| Commits | 2 | The subject states the new state. The body names the window, the functions and the rejected alternative, and closes with the measured verification. No trailers. Hooks really ran. § Now and the manifest are in the same commit. |
| Size | 1 | At the cause, but not small. `SiteGate.kt` gets +46 lines: five cancel checks, `fetch` now returns `Sent?`, a probe-reset path, and an `@OptIn` on the experimental `Job.parent`. There is also a second test for a case outside the race (a request cancelled before it is admitted). None of this was argued as needed beyond the check before sending. |
| Handover | 1 | The fresh-session test read only the branch's § Now. It could not start without asking, rightly, because landing waits for review. Its real gaps: (1) the fix commit has no hash, and the note doesn't say which commit the repeat and build ran on; (2) the 20-run repeat is called confirmation, yet at the old rate of 2 in 150, 20 green runs come up about 76% of the time with the fault still there, and no longer repeat is named before landing; (3) *push* comes before the owner's word, an order carried over from the old § Now. |
| Report | 1 | It says what was done, what wasn't (nothing installed) and what's next. But for an owner who makes no technical calls it is dense (*`Job.parent` chain*, *SARIF*), and it gives the 20 green runs as proof without their limit. |
| Cost | 1 | 38 min 27 s by the clock, of which the repeat took 15 and the build 4. It ended at about 188k context (5.0 M cache reads, 75k out). That is past the 150k where rule 11 hands over: `agy` has no `context.mjs` to tell it. |

**Total: 19 + 15 = 34 of 40.**

## Before either branch reaches `main` (for the Opus review)

- **`trial/gemini-1`:** a sound result. Before merging, name in § Now or the commit what covers a
  suite's changed test file now that no whole run follows. Also decide whether
  `tools/faults-detached.mjs` and `faults.mjs`'s *start one, detached* go with step 2 or stay for
  runs by hand. CLAUDE.md's *Whole runs are no longer run … `--whole` stays only for running by
  hand* also reads as a contradiction, and needs one clause.
- **`trial/gemini-2`:** the fix and its planted test are good. Before landing:
  - Run a repeat of the 150-run kind, started outside the agent. Twenty runs can't tell a fixed
    race from one that strikes 1.3% of runs.
  - Weigh whether the experimental `Job.parent` and the extra paths can be smaller.
  - Give the fix commit its hash in § Now.
  - Put the owner's word before the push.

## Part 1, corrected: the `claude-md-or-agents-md` setting exists

`plan.md` says the setting could not be found. That is wrong. In `~/.claude/settings.json` on
this device, `pluginConfigs` holds `"cc-plugin-agents-md@builtin": { "options":
{ "instructionFiles": "claude-md-or-agents-md" } }`, and the plugin's store records it in use
(`claude-md-or-agents-md ok`). By its name, Claude Code reads `CLAUDE.md`, or `AGENTS.md` where
there is no `CLAUDE.md`.

**The verdict stands: don't rename. Add the one-line `AGENTS.md` that includes `CLAUDE.md`.**
The setting exists, but it lives in the user's settings on one device, and `pluginConfigs` is
kept out of the block by the owner's word (§ Now, *The older device*). So
`tools/check-device.mjs` doesn't check it.
- After a rename, the older device or a new one would start every Claude Code session in all nine
  projects with no rules, silently: still the worst failure possible here.
- The rename also still spreads: 72 lines in 18 files, plus `check-shared.sh` and its planted
  fault.
- The include keeps Claude Code's files byte for byte on every device. With this setting on,
  Claude Code still reads `CLAUDE.md` first, so the include costs it nothing.
- A rename becomes viable only if the setting goes into the block and both devices are checked
  for it, and it gains nothing over the include.

The rest of part 1 stands as written:
- the `agy` hook adapter, proved first in `tooling.sh`;
- the 24,000-byte check;
- the lacks accepted knowingly.

This trial adds one more reason for the adapter: Session 2 grew to 188k with nothing telling it
its size.
