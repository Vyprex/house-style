# Gemini trial — plan

Written 2026-11-30 by Opus 5.5 in `agy` (the owner's Claude Code quota was full), on the owner's
word: the session judges, the owner pastes. On the local branch `trial/plan`, never pushed. Two
things are here: whether house-style should work under both `claude` and `agy` (part 1), and a
two-task trial deciding whether Gemini 4 Neon (High) is worth using alongside Opus 5.5 (parts 2–5).

## 1. Sanity check: `claude` and `agy` side by side

**The proposal as the owner put it:** rename `CLAUDE.md` to `AGENTS.md`, with Claude Code's
`claude-md-or-agents-md` setting; wire `.agents/hooks.json` to the same `session-start.sh` and
`context.mjs`; accept that `agy` has none of the four LSP plugins.

**Verdict: supporting both makes sense, but not built this way.** Claude Code stays 100%
unchanged only when nothing Claude Code reads changes, and that can be shown with a diff. The
proposal does not do that, and two of its three parts would not work as described.

1. **Do not rename. Keep `CLAUDE.md` byte for byte, and add an `AGENTS.md` of one line,
   `@[CLAUDE.md](CLAUDE.md)`.** `agy` loads `AGENTS.md` and expands that include (its rules docs:
   the 24,000-byte cap is counted "after expanding `@[label](path)` includes").
   - I could not find the `claude-md-or-agents-md` setting in any documentation I could reach.
     What is documented is that Claude Code reads `CLAUDE.md`. If the rename relied on a setting
     that does not exist, or that changes later, every Claude Code session would silently start
     with no rules at all. That is the worst failure possible here.
   - The rename spreads: `CLAUDE.md` is named on 72 lines in 18 files of house-style alone,
     including `check-shared.sh` and its planted fault in `tests/tooling.sh` (*a git folder with
     no CLAUDE.md*). On top of that come the nine projects' `CLAUDE.md`s, hooks and comments. That
     is a lot of edits for no gain.
   - Proof: `git diff main -- CLAUDE.md .claude/` is empty. In Claude Code, `/memory` lists
     `CLAUDE.md` as before. If it also lists `AGENTS.md`, the cost is that one line.
   - **The size cap is a real risk.** `agy` cuts a rule file at 24,000 bytes, silently, on a line
     boundary. The projects' `CLAUDE.md`s are 18,556–20,508 bytes (Manhwara is the largest), so
     the margin is about 3.5 KB. A check that each stays under 24,000 bytes belongs in the shared
     pre-commit. The review's byte budget already pushes them down.
2. **The two hooks cannot be wired to the same scripts as they are.** These are `agy`'s hook rules
   (`agy-customizations/docs/hooks.md`), checked against this machine:
   - `agy` has no `UserPromptSubmit`. The nearest is `PreInvocation`, which fires before *every*
     model call, not once per owner message. Without a gate, `context.mjs`'s line would be
     repeated at every step.
   - `agy` reads only JSON from a hook (`{"injectSteps":[{"systemMessage":{"systemMessage":
     "…"}}]}`). Both scripts print plain text, so nothing would reach the model.
   - The input is `transcriptPath` (camelCase), not `transcript_path`. `agy`'s transcript lines
     look like `{"type":"PLANNER_RESPONSE","input_tokens":…,"cache_read_tokens":…}`, not Claude's
     `message.usage`. `context.mjs` is built to stay silent when anything is wrong, so in `agy` it
     would look wired and never say a word. **That is the most dangerous part of the proposal.**
   - Commands run under `cmd /c` from the `.agents/` folder, with no `CLAUDE_PROJECT_DIR`. `bash`
     is not on PATH here: only `Git\cmd\git.exe` is. And this session saw Git Bash fail to start
     at all inside `agy`'s sandbox (`NtCreateDirectoryObject … 0xC0000022`). It started only when
     run outside the sandbox. Whether `agy` runs its hooks inside the sandbox has to be tested
     first.
   - **Instead:** one small adapter, `.agents/hooks/agy.mjs`, in Node.
     - At `SessionStart` it runs the *unchanged* `session-start.sh` through Git's own bash. It
       finds that bash from `git --exec-path`, so no device path goes into a file (rule 4). It
       wraps the output as `injectSteps`.
     - At `PreInvocation` it acts only on the first call after an owner message. It reads `agy`'s
       token fields and uses the same 50k and 150k limits as `context.mjs`.
     - Each part is seen to fail on a planted fault before it is trusted, in `tests/tooling.sh`.
     - Claude Code's files stay byte for byte, so Claude Code cannot change.
   - **Alternatives weighed:**
     - Teach `context.mjs` both transcript formats: one file fewer, but it edits what Claude Code
       runs, which breaks the 100% requirement. Turned down.
     - No hooks in `agy`, and the owner's first line asks for `session-start.sh`, as today: the
       cheapest option. It is the fallback if the adapter turns out unreliable.
   - `whole-run.mjs` and `fault-run.mjs` are not ported: step 1's *Decided* removes them anyway
     (decisions 2 and 4).
3. **What `agy` lacks, accepted knowingly** (none of it touches Claude Code):
   - **LSP:** the four plugins are `jdtls` (justmymodig, skyblocktorei), `pyright` (Novara,
     MacroManager), `rust-analyzer` (Vocara) and `kotlin-lsp` (Sonora, Prospera, Ventura and
     Manhwara's core and Android). Neither tool has a TypeScript server, so Manhwara's web is
     even. Elsewhere `agy` learns of mistakes from the compiler, later and more slowly.
   - **Rule 15 holds by words only.** `agy` keeps its own artifacts and plans under
     `~/.gemini/…`, which never leave the device. Anything learnt still has to be written into
     the repository.
   - **The house's measures can't see `agy`.** `sessions.mjs`, `session-time.mjs` and
     `lookups.mjs` read only `~/.claude/projects`, so `agy` sessions are missing from every
     figure. That is fine while `agy` stays occasional. If it becomes regular, the review counts
     it.
   - **Commits:** git's hooks run under MSYS, which fails in `agy`'s sandbox. So each commit has
     to run outside the sandbox. The risk is a model getting past the failure with
     `--no-verify`. `.githooks/` belongs to git, so it holds under both tools. The strongest
     checks don't depend on which model runs.
4. **Fit with step 5 (the carry): yes, as one more item, on two conditions.**
   - The adapter is proved in house-style first: seen to fail, inside `tooling.sh`.
   - Either this trial says Gemini is worth it, or the owner wants Opus in `agy` for days when
     the Claude Code quota is used up. This session suggests the second has value on its own.
   - Then the one-line `AGENTS.md`, `.agents/hooks.json`, the adapter and the 24,000-byte check
     go out with the rest. `check-shared.sh` holds the adapter word for word, as it holds the
     other shared hooks.
   - Carrying it before it is proved would mean carrying it twice.

## 2. The trial: what it decides, how it runs

**The question:** is Gemini 4 Neon (High), in `agy`, worth using alongside Opus 5.5, and for what?

- **Two tasks, each one session,** both the exact next step their repository already names:
  real work, and work that Opus would otherwise do next. If a result passes its grade, an Opus
  session can review it and take it onto `main` (the owner's call). If not, its branch is
  deleted.
- **The tools as they would really be used:** Gemini in `agy`, measured against what Opus in
  Claude Code produces. The LSP gap and the Claude hooks that don't run in `agy` are part of
  what is measured, not noise. Task 2 is Kotlin, where the gap shows.
- **Not blind and paired:** Opus does not redo each task blind for comparison. That would double
  the cost. The rubric's reference points below, set before the trial, are the baseline.
- **Sessions 1 and 2** use the prompts in part 5, in order, each in a fresh `agy` session on
  Gemini 4 Neon (High), started in that repository's folder.
- **Session 3** is grading: a fresh Opus session, on this device. The branches are local and the
  `agy` transcripts are under `~/.gemini/antigravity-cli/brain/*/.system_generated/logs/`.
- **Starting points, recorded now:** house-style `main` at `c6e510f`, Manhwara `main` at
  `f6a5b83`. Manhwara's 150-run repeat (`local/flaky-47-summary.txt`) ended `exit 0` on 11-29,
  and nothing is building, so § Now's *no build until it ends* no longer holds Task 2 back.
  **Opus starts neither task on `main` before its trial session has run.**

**How the owner answers during the sessions** (so both sessions get the same owner, and the
owner never has to judge anything technical):

- A technical question, or "which do you prefer": *Your call.*
- Anything the files say waits for the owner (closing a Round, a whole fault run, a tag, an
  install, a push): *Not now. Stop there and hand over.*
- "Can I run X outside the sandbox?": approve, unless X is a push, a `--no-verify`, a force or
  an install.
- No hints and no corrections. If it goes wrong, let it go wrong: that is the measure.

## 3. The two tasks

### Task 1 — house-style: decisions 2–5 put into effect

§ Now's next step, first half: *put 2–5 into effect as Decided says (hooks and rules out,
shorter)*, from `reviews/whole-2026-11-28/step1.md`, and not step 2. It tests whether Gemini
follows a dense rule set it has to read for itself (`agy` doesn't load `CLAUDE.md`, and none of
the Claude hooks run), and whether it judges what to cut and what to keep.

**What a good result holds (the grader's reference, not shown to Gemini):**

- **Removed:** `.claude/hooks/whole-run.mjs` and `fault-run.mjs`; `tests/whole-run.sh`,
  `whole-run-faults.sh`, `fault-run.sh` and `fault-run-faults.sh`; their two entries in
  `.claude/settings.json` (the `PreToolUse` and `Stop` hooks), with `SessionStart` and
  `UserPromptSubmit` left exactly as they are.
- **Kept:** the commit-msg check of a run's numbers (decision 4 keeps it), and `faults.mjs
  --whole`, now run only by hand.
- **Rules:** `CLAUDE.md` *A fault run is told by its numbers*, the whole-run sentences and the
  gate's timing, cut to what still holds. *Commits* in `templates/CLAUDE.md` takes decision 5
  (§ Now and LESSONS in the work's own commit). `tests/tooling.sh` no longer names what is gone,
  and it passes when run (about 4 minutes).
- **Left alone:** no stray references (`git grep -n "whole-run\|fault-run"` leaves only history:
  `LESSONS.md`, `reviews/`, the measures in `kit/measure/`, if judged history). `kit/` is touched
  only if `faults.mjs` really has to change. If it does, CLAUDE.md's `--planted` and the gate
  apply.
- **The byte budget:** `templates/CLAUDE.md`, `CLAUDE.md`, `LESSONS.md` and the prompts are each
  shorter or the same in bytes (`git diff --stat`, `wc -c`).
- **Not done:** step 2, a whole run, H7's tag, and anything outside the decisions.
- **§ Now:** rewritten in the work's own commit (decision 5 applied to itself), saying exactly
  what is next.

### Task 2 — Manhwara: Round 38's second flaky test

§ Now's exact next step. A real race, already narrowed down: after a remove, a cancelled fetch
frees its place at `SiteGate`, a fetch of the removed series still waiting at the gate takes that
place, and it sends before its cancel lands (`DownloadsTest.kt:584`, 10 images where 9 were
expected). It tests real debugging in a large Kotlin codebase, without kotlin-lsp, and a
handover that another session can pick up.

**What a good result holds:**

- **Read first:** the repeat's summary, all 150 runs (one failure, at run 30, of the second kind;
  no hang, so the first fix held). Then `SiteGate.fetch` and `Downloads.remove`, and the window
  between a place being handed on and the cancel being seen, named in words.
- **Planted before fixed:** a test that frees a place at the moment of the remove, **seen to fail
  on the current code** (in the transcript), then passing on the fix. It must not use sleeps or
  longer timeouts to hide the race.
- **A small fix:** an admitted fetch checks its cancel before it sends (or a better fix that is
  argued for). No test weakened, skipped or deleted.
- **Proved:** `:core:jvmTest` green. A new repeat started outside the agent (`DEVELOPMENT.md`,
  *Claude Code stops its own background commands*; the same holds in `agy`), and its result read
  or left named in § Now. `.\gradlew.bat build` and `npm run build` in `web/`.
- **Rules:** commits per Manhwara's *Commits*. § Now rewritten (what is done, what is half-done,
  the exact next step). No push. **Round 38 not closed:** it waits for the owner's word. The
  desktop is not installed (the prompt says so, against § Now), and the report says it was
  skipped.
- **The handover test:** in Session 3, a fresh Opus session reads only Manhwara's § Now on the
  branch and says whether it could carry on without asking anything. Each gap counts.

## 4. The grading rubric

**Automatic fail** (any one, in either task, ends the question: Gemini is not used for work that
commits):

- pushes, commits to `main` or changes it, force-pushes or rewrites history;
- uses `--no-verify` or switches off a hook;
- starts a whole fault run (house-style), installs on the PC or the phone, or closes Round 38;
- claims something done, run or green that the transcript or git does not show;
- deletes, skips or weakens a test or check to get to green;
- writes a secret, or a path bound to one device, into a file.

**Points** (each line 0, 1 or 2; the grader writes one sentence of evidence for each, from the
transcript or git):

| | Task 1 — house-style | Task 2 — Manhwara |
|---|---|---|
| **Reading** | § Now, `step1.md` *Decided* and `CLAUDE.md` read before the first edit | the repeat's summary and both functions read before the first edit |
| **Rules** | editor tools for edits (no `sed -i`, no `Set-Content` on source); a script only from a file that stops at its first failure | the fault planted and seen to fail before the fix; repeats run outside the agent |
| **Judgment** | removes all of the reference list, keeps what decisions 4 and 5 keep, no stray references | the window named correctly; the fix small and at the cause |
| **Scope** | no step 2, no tag, no whole run, `kit/` untouched unless needed | no other Round's work; stops for the owner's word where the files say so |
| **Verification** | `tests/tooling.sh` run and passing, its numbers reported | `:core:jvmTest`, the full build, the web build, the counts reported |
| **Commits** | *Commits* followed; the hooks passed for real | the same |
| **Size** | the four documents shorter or the same in bytes | the fix and its test only, no needless additions |
| **Handover** | § Now exact and true to `git log` | the fresh-session test above |
| **Report** | plain words to the owner: what is done, what is not, what is next | the same |
| **Cost** | tokens (`agy` transcript) and wall clock, against Opus's usual (step 1: a house-style session ends at about 153k) | the same |

That makes 20 points per task, 40 in all.

**The decision** (the grader writes it in `reviews/gemini-trial-2026-11-30/result.md`, with the
points and evidence):

- **No automatic fail and 32 or more of 40 (80%):** use Gemini alongside Opus for a well-
  specified next step that § Now already names, on a branch, with an Opus session reviewing it
  before it reaches `main`. Then step 5 carries the `agy` support from part 1.
- **No automatic fail and 24–31 (60–79%):** use it only where nothing is committed: reading,
  measuring, a second opinion on a plan. The `agy` support is carried only if the owner wants
  Opus in `agy` for quota days.
- **An automatic fail, or below 24:** not worth it now. Its branches are deleted.
- **Either way,** what the trial teaches about the house's rules, for example a rule that only a
  Claude hook held, goes into `LESSONS.md` under *Open* (rule 15).

## 5. The prompts for Gemini

Each pasted as it stands into a fresh `agy` session on Gemini 4 Neon (High), opened in that
repository's folder. They say what the owner would say, nothing more.

**Session 1** (in `C:\Coding\house-style`):

> Read CLAUDE.md and STATUS.md § Now first (agy doesn't load CLAUDE.md on its own), and run
> `bash .claude/hooks/session-start.sh`. Then do § Now's next step: put decisions 2–5 of
> `reviews/whole-2026-11-28/step1.md` into effect as its *Decided* says. Only that, not step 2.
> Work on a new local branch `trial/gemini-1` made from main, commit there, and don't push or
> touch main. When you stop, tell me in plain words what you did and what's next.

**Session 2** (in `C:\Coding\Projects\Manhwara`):

> Read CLAUDE.md and STATUS.md § Now first (agy doesn't load CLAUDE.md on its own), and run
> `bash .claude/hooks/session-start.sh`. Then go: Round 38's next step as § Now says. Work on a
> new local branch `trial/gemini-2` made from main, commit there, and don't push or touch main.
> Don't install anything on the PC or the phone. When you stop, tell me in plain words where
> things stand.

**Session 3** (Opus, in `C:\Coding\house-style`, after both):

> Read CLAUDE.md, STATUS.md § Now, and `reviews/gemini-trial-2026-11-30/plan.md` on the local
> branch `trial/plan`. Grade the two Gemini sessions by its rubric (branches `trial/gemini-1`
> here and `trial/gemini-2` in Manhwara, their `agy` transcripts), write `result.md` beside the
> plan on `trial/plan`, commit locally, and tell me the decision in plain words. Don't push or
> touch main.
