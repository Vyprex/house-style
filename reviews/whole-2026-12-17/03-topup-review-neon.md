# Stage 3a top-up — Neon's review of turn 1 (`03-topup-review-neon.md`)

Reviewed 2026-12-18 by Neon (`agy`) against `03-topup-contract.md` and `01-scope.md`. All three
synthetic suites pass (`topup-ab.test.mjs` 12/12, `topup-git.test.mjs` 11/11,
`topup-claude.test.mjs` 12/12); no live extraction was run. Word lists in `topup-git.mjs` were
checked against recent commit subjects and `STATUS.md` diffs in `Agora` and `Manhwara`.
Per `00-process.md` (*Anti-loop* 3), blocking points are separated from notes; Opus 5.5 mends its
own blocking points.

## Blocking points

1. **B1 — `STATED` (`topup-git.mjs:284,287`) falsely tags `0 failed` as `check` and closing/next-step review lines as `owner`.**
   - `STATED` `check` (`:287`) matches
     `\b(?:tests?|checks?|suites?|builds?|lint|probes?|typecheck)\b[^.;]{0,40}\b(?:found|finds|showed|shows|fails?|failed)\b`
     without excluding `0 failed` (unlike `gate` on `:285`, which requires `[1-9]\d*\s+missed`).
     Real commit messages and `STATUS.md`-echoed summaries routinely write `"npm test: 104 passed, 0 failed"`
     (e.g. `Manhwara@be8b8f7`, `Manhwara@1ae5e095`), which matches `test ... failed` and falsely
     labels `fix`/`rework` commits as `stated: 'check'` (creating spurious `several`/`conflict`
     finders when the owner actually found the fault).
   - `STATED` `owner` (`:284`) matches bare `\bbrowser\s+review\b` (without even `FEEDBACK_RE`'s
     lookahead) and `\bowner'?s?\b[^.;]{0,60}\breview\b`. A `fix`/`rework` commit whose body notes
     `"ready for the owner's browser review"` or `"waiting on the owner's review"` is falsely
     attributed to `stated: 'owner'`.
   - **Mend:** guard `0\s+failed` (and `0\s+failures?` / `no\s+failures?`) in `STATED` `check`, and
     guard prospective review cues (`ready for`, `waiting on/for`, `for (?:the )?owner's`) in
     `STATED` `owner`.

2. **B2 — `FEEDBACK_RE` applied to `exact next step` and `waiting on the owner` (`topup-git.mjs:175,198`) marks showings and proposals as `corrected`.**
   - `rolesOf` (`:198`) sets
     `told = added(/^Now\b/i, /^(?:round|done this session|in flight|exact next step|waiting on the owner)/)`
     and tests every item in `told` against `FEEDBACK_RE` (`:175`), which matches bare `\bfeedback\b`
     and `\bbrowser\s+review\b(?!\s+(?:at|on|of|steps|url)\b)`.
   - Prospective handover lines routinely ask for feedback or browser review — e.g. `Agora@4605260`
     (`**Waiting on the owner:** ... plus any feedback on the proposed fix plan`) or showing commits
     ending `"Wait for the owner's browser review."` / `"Ready for browser review and sign-off."`
     (punctuation or `"and"` bypasses the lookahead). That mislabels a showing or plan commit as
     `corrected` and turns episodes into spurious `corrected`/`ambiguous` outcomes.
   - **Mend:** exclude `exact next step` and `waiting on the owner` from `told` for `corrected`
     (actual received feedback is recorded in the commit subject, `round`, `done this session`, or
     `in flight`), and require `feedback` / `browser review` not to be preceded by prospective cues
     (`wait(ing) for`, `ready for`, `for (?:the )?owner's`, `any`).

3. **B3 — `indexRepo` (`topup-git.mjs:237–240`) misassigns `unit` on free-text closing commits.**
   - When a closing (`confirmed`/`deferred`) commit has no numbered unit in its subject or
     single-unit body — common in Agora's polish rounds (e.g. `Agora@cc9092a`, *"Record closed
     empty-area and elapsed-tick Round in STATUS.md"*) — `indexRepo` falls back to `after`'s
     `**Round:**` line (`:237`).
   - Closing commits rewrite `**Round:**` to `none in flight` (giving `unit: null`) or directly to
     the *next* queued round (in `Agora@cc9092a`, `Prototype polish — Projects ...`), leaving the
     closed unit's episode stuck `open` and tagging the *next* unit with a premature `confirmed`
     (`unmatched`).
   - **Mend:** when a commit carries `confirmed` or `deferred` (and neither subject nor single-unit
     body names a unit), check the newly added `§ Done` item's unit/title and `before`'s `**Round:**`
     before falling back to `after`'s `**Round:**`.

4. **B4 — `b.rule14` (`topup-git.mjs:381–402`) emits no per-commit hashes and cannot be merged across CLIs as `03-topup-contract.md:206–207` requires.**
   - The contract states: *"Both CLIs' outputs hold every commit: merge by hash, never add. The same
     holds for `b.rule14` and `b.stillness`, whose opportunities are the repositories'."*
   - Unlike `b.stillness` (pure git, identical across CLIs), `b.rule14` joins against `sessions` for
     `ownPartsRun`, `joined`, `both`, `neither`, and `byProject[p].evidence` (`run || listed`).
     Without per-commit rows, a commit made in `agy` that ran `own-parts.mjs` appears as `neither`
     in Claude's report and `ownPartsRun` in `agy`'s report, while a `listed: true` commit counts
     `evidence: 1` in both reports — making exact cross-CLI merge impossible in `topup-compare.mjs`.
   - **Mend:** add a rule-4-clean `rows` array to `b.rule14`
     (`{ project, hash, join, run, listed }`, 10-char hash as in `a.rows`), so `topup-compare.mjs`
     can merge `b.rule14` by hash and recompute combined `joined`, `ownPartsRun`, `ownPartsListed`,
     `both`, `neither`, and `byProject`.

5. **B5 — `VISIBLE_FAULT_RE` (`topup-ab.mjs:348`) leaks unverified upper-bound hits into `observedFinder` (`:477,493–495`).**
   - `VISIBLE_FAULT_RE` includes bare English negations (`doesn't`, `didn't`, `does not`, `did not`,
     `isn't`) and unguarded `issues?` / `problems?` (matching `"no issues"`, `"no problem"`,
     `"doesn't need to be in H9"`, `"I didn't try that yet"`).
   - `a.strata.defectWide` carries `NOTES.wide` marking it an upper bound until sampled, but
     `findSignals` (`:477`) emits every `m.wide` hit as `{ who: 'owner', strict: m.strict }` and
     `observedFinder` (`:494`) returns bare `'owner'`, dropping `strict`. Because `observedFinder`
     takes the **earliest** signal since the prior commit, any routine owner reply with `"doesn't"`
     or `"no problem"` before a check or gate failure overwrites `finder.observed` to `'owner'` in
     `a.git` and `a.rows` (and turns `stated: 'check'` into `'conflict'`).
   - **Mend:** remove bare negations (`doesn't`/`didn't`/`does not`/`did not`/`isn't`) and guard
     `no (?:issues?|problems?)` in `VISIBLE_FAULT_RE`, and either restrict `observedFinder` to
     `strict` (or emit `'ownerWide'` apart from `'owner'` so unverified wide hits never mask a
     deterministic `check`/`gate`/`review` signal).

6. **B6 — `refusalOf` (`topup-claude.mjs:56`) classifies every `<tool_use_error>` on shell tools as `denied`.**
   - Line 56 returns `'denied'` for any `tool === 'shell'` whose error starts with `<tool_use_error>`.
   - Per `03-topup-contract.md:41`, `denied` means the CLI's permission check or a blocked command.
     In Claude Code, `<tool_use_error>` also wraps non-policy failures such as
     `<tool_use_error>Sibling tool call errored</tool_use_error>` (when a parallel call errors) and
     `<tool_use_error>InputValidationError:...` — inflating `b.denied` whenever parallel shell calls
     abort together.
   - **Mend:** match explicit block/denial wording inside `<tool_use_error>` (e.g. `Blocked:` /
     `Permission` / `denied`) or exclude sibling-cancellation and validation errors, verified against
     the ~30 real `<tool_use_error>` prefixes on the device before turn 4 extraction.

## Notes (non-blocking)

- **N1 — `topup-git.mjs` word lists & unit/phase details:**
  - `READY_RE` (`:173`) and `WORD_RE` (`:177`) match real Manhwara and Agora phrasing well
    (`for the owner's check`, `"looks good"`, `"works"`, `confirmed`, `agreed`, `owner's word/look`).
  - `indexRepo` (`:243`) updates `phase` to `'confirmed'` on `confirmed` but leaves it `'shown'` on
    `deferred` (`no look asked`), so a later product commit sharing a free-text unit after a
    deferred close would be tagged `rework`.
  - Multi-unit closing commits (e.g. `Agora@225b1fb` closing Screen 5 + H8 carry and starting
    Round A) take only `unitsIn(subject)[0]`; an expected single-unit-per-commit limit to keep in
    mind during Stage 3b reading.
  - `uiRules` (`:395`) checks `e.kind === 'tool'` for `runsOwnParts` without checking that the tool
    use was not refused (unlikely for `own-parts.mjs`, worth matching `hasRun`).
  - `a.git` aggregates non-role commits without emitting them in `a.rows`, so cross-CLI comparison
    can merge exact join/finder states by hash for all `a.rows` commits (showing, outcome, `fix`,
    `rework`), while non-role commits remain per-CLI in `a.git`.

- **N2 — `topup-ab.mjs` word lists & command/rule edge cases:**
  - `SHOWING_RE` (`:353`)'s numbered-list branch (`1. Open/Run/Switch/...`) can match plan proposals
    or handover next-step lists (not owner test steps), potentially inflating `showings` and `rule9`
    opportunities after plan/handover commits.
  - `ASKING_RE` (`:354`) matches `say go/yes` but not `reply with go` (frequent in Agora handovers).
  - `TEST_RE` (`:419`) requires forward slash in `tests\/`, missing PowerShell backslash paths
    (`node tests\run.mjs`), as well as `kit/web/test/all.mjs`, `tools/checks/`, `cargo test`, and
    `pytest`.
  - `showings` (`:722`) counts `pushed: true` via `hasRun(u)` without checking `u.result.ok`, so a
    failed `git push` still satisfies the push check for Rule 9.
  - `readTargets` (`:242`) does not list PowerShell `-Pattern` as a pattern-taking option for
    `Select-String`, so `Select-String -Path a.js -Pattern x` drops `a.js` via `files.slice(1)`.
  - `placeOf` (`:202–207`) classifies non-scratch absolute paths outside a repository (e.g. expanded
    `C:/Users/.../.claude/...` or `agy`'s `brain/<id>/plan.md`) as `'repo'`.
  - `gitRefusals` (`:617`) treats any next `git commit` lacking a hook line as mended, even if it
    failed with a non-hook git error (`ok: false`).

- **N3 — `topup-claude.mjs` `openingOf`, `eventsOf`, left-out sessions & contract wording:**
  - `openingOf` (`:66`) stops at the first `o.type === 'assistant'` without skipping `o.isSidechain`
    or `model === '<synthetic>'`, and `:83` passes `prompt_snapshot.systemPrompt` to `lengthOf`,
    which uses `list()` and would return `0` if `systemPrompt` were ever a plain string instead of
    an array.
  - `eventsOf` (`:152`) only checks `!SHELL_ECHO_RE.test(text.trim())` when `o.origin` is absent;
    checking it unconditionally guards against newer records attaching `origin: { kind: 'human' }`
    to `!` shell echoes.
  - `readClaude` (`:185–198`): sorting JSONL files alphabetically for `seen` deduplication over the
    5 copied session pairs can strip the opening of the later file, leaving it with a mid-session
    `openingContext` and skewed `grownReturns`; sorting by first event timestamp (or skipping
    stripped-prefix continuations in `firstReads`/`openingContext`) avoids that minor skew. Also
    the `mtimeMs < SINCE` fast-path (`:187`) counts pre-window empty/scripted files under
    `beforeWindow` rather than `noCalls`/`scripted`.
  - `03-topup-contract.md:31` writes *"House projects only (`owner-kinds.mjs`, `Specs` apart)"*,
    which reads ambiguously; `topup-ab.mjs:52` and `topup-claude.mjs:183` both **include** `Specs`
    as its own project. `topup-agy.mjs` will include `Specs` identically. Also `03-topup-contract.md:168`
    notes the 11-28..11-30 retired Stop hook; because Stop hooks are not `PreToolUse` `tool_result`s,
    `topup-claude.mjs` already excludes them from `b.guard` and `b.otherHookRefusals` (worth noting
    in the contract).
