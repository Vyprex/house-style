# Stage 3a top-up — A/B definitions and input contract (`topup-ab/1`), C/D evidence

Written 2026-12-18 by Opus 5.5 (top-up turn 1, first half), mended where the three
scripts showed it wrong or open (same day). Both readers (Claude, `agy`) turn their
own records into the **same event stream**. One shared module does every count, so that a
difference between the CLIs is never a difference between two definitions. No live extraction has
been run. The record shapes below were read from this device's files (*read*). The word lists and
thresholds are chosen here (*declared*) and are the reviewer's to challenge.

## Files

| File (`scripts/`) | Holds | Author |
|---|---|---|
| `topup-ab.mjs` | this contract's check, every definition below, sampling, label tally, output guard | Opus 5.5 |
| `topup-git.mjs` | the git index (commits, units, roles), the join to sessions and `buildReport`, which both readers call for the whole output | Opus 5.5 |
| `topup-plant.mjs` | plants each script's faults in a copy and runs its test (`node … topup-plant.mjs ab`) | each script's author adds its list |
| `topup-claude.mjs` | Claude reader → sessions → `data/topup-ab-claude-<device>.json` | Opus 5.5 |
| `topup-agy.mjs` | `agy` reader → the same sessions → `data/topup-ab-agy-<device>.json` | Neon |
| `topup-compare.mjs` | matched comparison over the two outputs | Neon |
| `topup-runners.mjs` | C, declared checks and observed requests | Codex |
| `topup-history.mjs` | D, gate reports and later opportunities | Codex |
| `fixtures/topup-sessions.json` | normalized sessions and the aggregate they must give | Opus 5.5 |
| `*.test.mjs` | one for each script, synthetic records only | its author |

Neon's reader is accepted when an `agy`-shaped fixture gives the same normalized sessions as
`topup-sessions.json`, and so the same `aggregate(sessions)`. Its figures are worked out by hand in `topup-ab.test.mjs`.
Stage 2 scripts and `data/` files stay unchanged.

## The normalized session (in memory only, never written out)

    { contract: 'topup-ab/1', cli: 'claude' | 'agy', project, key, opening, events: [...] }

House projects only (`owner-kinds.mjs`, `Specs` apart), top-level sessions only. `key` is local and
never output. `events` are in time order, and `t` is epoch milliseconds.

| `kind` | Fields | Meaning |
|---|---|---|
| `owner` | `text`, `via`: `typed` / `queued` / `question` | the owner's own words, wrappers and system noise removed |
| `slash` | `name` | `clear`, `resume`, … |
| `call` | `id`, `model`, `context`, `output` | one model call, a streamed call once. `context` = input + cache read + cache write |
| `say` | `text` | the model's visible words |
| `tool` | `id`, `tool`: `read` / `search` / `edit` / `write` / `shell` / `agent` / `other`, `path?`, `command?` | one use |
| `result` | `id`, `ok`, `text`, `refusal`: null / `guard` / `otherHook` / `declined` / `denied` / `invalid`, `truncated?`, `pending?` | its answer, paired by `id`. `declined` is the owner's no, `denied` the CLI's own (its permission check, a blocked command), `invalid` a shell call that never ran because its input was wrong or a call beside it failed (counted apart, `b.invalid`). `truncated`: the record holds less than the model was given. `pending: true`, only with a null refusal: the command was started and its end is not in the answer, so it is an attempt, neither passed nor failed |
| `warning` | — | the context hook's 150k line |

`opening` = `{ instructions, skills, mcp, toolNames, agents, system, toolSchemas }` in characters,
**null where the CLI does not record it, never 0**.

**Claude, read from the records:**
- Owner turns carry `origin.kind`: only `human` counts, and no record marked `isMeta`. `task-notification` and messages handed
  back from another agent do not. Older records without `origin` go through `isSystemNoise`.
- Words typed while the model works are `attachment` / `queued_command` records with
  `commandMode: 'prompt'` and a human origin. Stage 2's script 3 did not read them (3 in about 120
  recent sessions, so B11 stands). `AskUserQuestion` answers are `question`, counted apart.
- `Monitor` runs a command and the guard covers it, so it is `shell`.
- Opening parts come from the attachments `instructions` (`files[].content`), `skill_listing`,
  `mcp_instructions_delta`, `deferred_tools_delta`, `agent_listing_delta` and `prompt_snapshot`.
- Reading is mostly done in the shell (`cat`, `sed -n`, `grep`), not by `Read`. The shared module
  therefore finds read targets in shell commands too, or first reads would be badly undercounted.

**Commands in PowerShell's blocks** (12-18, the first live run): `segmentsOf` did not open `{ … }`, so
`if ($LASTEXITCODE -eq 0) { git push }` was no push. Of `agy`'s commands naming a push 339 of 443
went unread and of those naming a commit 72 of 448, against 69 of 3,284 and 3 of 3,446 for Claude.
That run's outputs were not kept. Mended: 14 of 443 and 10 of 448 stay unread for `agy`. `$_` in a
filter is no program.

**Settled by `topup-claude.mjs`** (12-18, read as names, counts and the CLI's fixed phrases over this
device's files since 11-14). The points marked (both) hold for `agy` too:
- (both) A hook's heading (`PreToolUse:Bash hook error:`) is cut from a refusal's text. The guard is told
  from other hooks by `isGuardText` in `topup-ab.mjs`, and only an error's first words tell a refusal.
- (both) `denied` is new: the CLI itself kept about 30 uses from running, which would have stood as the
  owner's no or as failed checks. A failed edit wrote nothing (about 60), as a refused command.
- (both) Pasted text stays in an owner's message, without its tags. The owner's `!` commands are not words.
- (both) An owner's words stand at the time they were typed, not when the model took them.
- (both) A session started by a script (`claude -p`, the SDK: 3) is left out and counted.
- Five files hold a copy of another's records. A record is taken once, in the first file by name, so
  such a pair's later file may open on a large context and without its opening parts.
- A slash command is written twice: the `<command-name>` tag counts, `commandRun` does not.
- Claude's records hold what the model was given, a long output's preview included: never `truncated`.
- `pending` (12-18): a result with a `backgroundTaskId` (asked for, or moved there by the CLI: about 690
  since 11-14) and every `Monitor` that started (591).
- `<tool_use_error>` on a shell call is `denied` after `Blocked:` (15 of 27), else `invalid` (12).
- The CLI's own messages and side chains neither end the opening nor add to it.
- The opening is what stands before the first call. `toolSchemas` adds the tools given whole beside
  the request and leaves out deferred ones; it is null where the request's shape was not kept.
- Sessions ending over 14 days before window B are left out, as the git index reads no further.

**Settled by `topup-agy.mjs`** (12-18, read as field names, counts and CLI fixed phrases across this
device's 337 conversations; no live extraction run):
- `transcript_full.jsonl` sits beside `transcript.jsonl` with matching step counts and no
  `truncated_fields`; the reader prefers `transcript_full.jsonl` (avoiding truncated `CommandLine`
  and `read_file` previews) and falls back to `transcript.jsonl`, setting `truncated: true` whenever
  `truncated_fields` includes `'content'`.
- `opening`: `agy` does not record any of the seven opening parts in its logs or database, so all
  seven stay `null` (never `0`).
- `USER_INPUT` carries `source: 'USER_EXPLICIT'` (`typed`) or `'USER_QUEUED'` (`queued`); wrappers
  (`<USER_REQUEST>`, `<ADDITIONAL_METADATA>`, `<USER_SETTINGS_CHANGE>`) are stripped via
  `unwrapOwnerText`. `SYSTEM_MESSAGE` `[Message]` notifications (subagents/tasks/system) and
  `SessionStart` hooks are not owner words; only `source: 'SYSTEM_SDK'` matching `past \d+k` emits
  `warning`.
- `PLANNER_RESPONSE` writes one record per call (`context = input_tokens + cache_read_tokens`),
  numbered sequentially (`c1`, `c2`, …) per conversation so missing or repeated `step_index` values
  never collide; `tool_calls` carry no id and pair FIFO with subsequent `GENERIC` records. Times are
  whole seconds.
- `GENERIC` results mark `ok: false` on `status: 'ERROR' | 'INVALID'`, non-empty `error`, or (for
  `run_command`) non-zero `exit_code` or multiline `^Command exited with code (\d+)\b`. Non-empty
  `error` and `content` are both kept (`error` first, avoiding duplicates) so a shell error cannot
  hide a `pre-commit:`/`commit-msg:` line in `content`. A `WaitMsBeforeAsync` command returning
  `status: 'RUNNING'` carries `pending: true` (`ok: true`, `refusal: null`): it counts as an
  attempted invocation (and commit call), never as a passed or failed check. Hook refusal heading is
  `tool call denied by pre-tool hook: ` (stripped; falls back to `content` when empty after the
  colon); CLI permission denials (`permission check failed ... Permission denied`) map to `denied`;
  `status: 'INVALID'` without a higher-priority refusal maps to `invalid`; `ask_question` `ok`
  results extract `A\d+:` answers (including continuation lines) as `via: 'question'`.
- Slash commands (`/clear`, `/usage`, …) live in `history.jsonl` (`type: 'slash_command'`,
  `conversationId`, epoch-ms `timestamp`) and are merged into their session in time order.
- Subagent sessions (`parent_conversation_id` or `nesting_depth > 0` in
  `conversation_summaries.db`) are left out and counted. `Coding/Specs` maps to `Specs` (`house`),
  matching `topup-claude.mjs`.

**Seen on 12-18 for `topup-claude.mjs`** (*read*, field names only): an owner's message is a `user`
record with `origin.kind: 'human'`, its `content` a string or a list (text beside images); other
origins are `task-notification` and `peer` (an agent's words handed back, also as a
`queued_command` with `commandMode: 'prompt'`, so the origin decides, not the mode). `/clear` is
a `system` / `local_command` record (`commandRun.command`) or a `<command-name>` text.
`api-request-shape` records hold `shape.system[].text` and `shape.tools[]` with their schemas, beside
`prompt_snapshot` (`systemPrompt`, `leadingTools`). The context line is in `hook_success`
(UserPromptSubmit, a string) and `hook_additional_context` (PostToolUse, a list).

## The git index

`git-histories.mjs`'s `readCommits` is not exported, reads the author's time alone and no parents,
and stays unchanged: `topup-git.mjs` reads its own log (`%H %at %ct %P`, subject, body, files). From
`topup-ab.mjs` it takes `commitCalls`, `findSignals`, `observedFinder`, `isCarriedOver`,
`workKind`, `halfMonth`, `aggregate`, `guardBlob`, `NOTES` and `assertClean`.

Windows: **A from 2026-12-01**, **B from 2026-11-28**, UTC. All commits reachable from `HEAD` in
house-style and the seven projects, merges kept but given no role. They are read from 14 days before
B, so a unit shown before a window is known as such (`startedBeforeWindow`) and not counted in it.
`topup-git.mjs`'s word lists were written from subjects read in Agora and Manhwara and have run on
invented repositories alone: how they do on the real ones is the reviewer's to ask first.

- **Unit:** `Round` / `Screen` / `Part` / `Stage` + its number from the subject; else from the body
  where it names one alone (a body names others in passing); else from § Now's `**Round:**` in that
  commit; else none. A closing commit (`confirmed` or `deferred`) that names none already holds the
  next round in § Now: it takes the unit in its new § Done item's title, else `**Round:**` in its
  first parent, and only then its own. Of several kinds the narrowest holds: screen, round, stage, part. Free-text
  units are output as `unit-<n>`, one while the words stay the same item.
- **Status diff:** `STATUS.md` at the commit against its first parent, by section and by item (a
  list item or paragraph, wrapping undone). Two items sharing at least half their words are the
  same item reworded, so a reflow is no change.
- **Roles** (a commit may have several):
  - `shown`: an item new under *Not yet confirmed by the owner*, or the subject says it is ready for
    the owner's check or look.
  - `corrected`: the subject or a new item of § Now's *Round*, *Done this session* or *In flight*
    records the owner's feedback, rejection or report, in a commit that touches `STATUS.md`. A review
    still to come (*ready for*, *waiting on*, *for the owner's*, *any feedback*) is none.
  - `confirmed`: § Done gains an item that carries the owner's word (*confirmed*, *agreed*, *signed
    off*, *works*), or the subject closes the unit on it. A plan agreed is none.
  - `deferred`: closed with *no look asked* or *without trying*, or moved to § Next's *Waiting checks*.
  - `fix`: its subject worded as a fix, a file other than a document in it. `rework`: a commit
    touching what is delivered (no document, test, check or hook) on a unit between its first `shown`
    and its `confirmed` or `deferred`; shown again after a deferral, it is open again. Agora's subjects state the new state and seldom say *fix*, so `fix` alone would
    miss them.

**Commit to session.** Commits here are made with `-q` and print no hash (2 of 287 sampled did), so
the join is by time:
1. `window`: the commit's author or committer time lies between a `git commit` call and its result
   (±2 s). A command that names repositories made commits in those alone. If it names none and
   several match, the session's own.
2. `interval`: exactly one session of that project has events on both sides within 5 minutes.
3. `ambiguous` (several) or `unmatched` (none). Both are counted, never dropped. A commit unmatched
   in one CLI's output may be matched in the other's, so rows are merged by hash afterwards.

## A. Review episodes

- **Episode:** a unit's first `shown` to its first outcome: `corrected`, `clean` (confirmed, no
  correction between), `deferred`, `open`, or `ambiguous` (both in one commit). Units confirmed
  with no `shown` on record are counted as unmatched. An outcome counts from the commit after the
  first `shown`. A unit confirmed with some states kept as checks is `clean`, marked
  `partlyDeferred`. As a unit can go round several times, each episode also carries its `corrected`
  and `rework` commits until `confirmed`. `hashes` are its commits with a role from the showing to
  the outcome (all so far while `open`), so who took part is read from its own span. An `unmatched`
  confirmation holds its own commit alone.
- **Finder** of each `fix` or `rework` commit, from two sources kept apart:
  - *stated*: the message says who found it (owner, check, gate, review; more than one is `several`).
    "Caught by" is no finding: here it tells of planted faults. Nor is a count of none (*0 failed*)
    or a review still to come.
  - *observed*: the **earliest** signal in the session since the commit before: an owner's defect
    report, a failed check, a gate's miss, or a review. The earliest, because a check failing while
    an owner's report is being mended did not find it. A report only the wide words tell is
    `ownerWide`, and stands only where the span holds no other signal. With a message naming the
    owner it gives `both`; it contradicts no message.
  - Result: `both`, `stated`, `observed`, `conflict`, `carriedOver` (the session opened on a
    resume and shows nothing), or `unclear`. The time gap is neither consent nor minutes spent.
- **Defect report:** `strict` is the Stage 2 rubric's corrections and asking again. `wide` adds a
  lexicon of visible faults (*gap, jumps, overlaps, cut off, misaligned, inconsistent* …). A negation
  counts only with what a screen does or is (*doesn't open*, *isn't visible*), and *no problem* is
  none. Wide holds
  the strict ones and is an upper bound until sampled, so the two are never added.
- **Short approvals** split, in this order: `resume` (the session's first typed words), `signoff`
  (the words before it showed something), `answer` (the words before it asked), `continue`.
- **Showing in a transcript:** the last `say` before the owner's next words, asking for a look, try
  or check. The owner's next words are sorted: defect strict, defect wide only, approval, decision,
  other, none.
- **Strata:** project × half-month × work kind, per CLI, each with its denominators (sessions, typed
  messages, showings, joined commits). One work-kind rule for both CLIs.

**Matched comparison (Neon):** only strata both CLIs hold are compared. Every other stratum is
listed with its size, Agora's `agy`-only ones first. Rates carry their counts. No cause is named,
and Codex is not ranked. Settled by `topup-compare.mjs` (12-18):
- Inputs must carry `contract: 'topup-ab/1'`, `cli: 'claude'` and `cli: 'agy'` (never Codex or
  duplicate/swapped CLIs), and matching `windows`; repo `heads` drift is flagged in `headMismatches`.
- `a.rows` and `a.commits` both merge by `(project, hash)` using the exact same ownership decision
  so commit-rate numerators and denominators (per-stratum and pooled) share one population. When
  both CLIs match a commit, `window` outranks `interval` (counted in `windowOverInterval`);
  same-rank overlap (`window`+`window` or `interval`+`interval`) stays `cli: 'both'`,
  `join: 'ambiguous'`, `kind: 'unjoined'`, with `observed: null` (counted in `commitsSummary` /
  `rowsSummary`, never in either CLI's denominator or numerator). `a.rows` keeps chronological input
  order.
- Strict `ownerFoundObservedRate` / `ownerFoundAnyRate` count `observed === 'owner'` only; wide
  upper-bound hits (`ownerWide`) are reported apart in `ownerFoundObservedWideRate` /
  `ownerFoundAnyWideRate` (including strict), matching `defectStrictRate` / `defectWideRate`.
  `b.claude.invalid` and `b.agy.invalid` forward `b.invalid`.
- `a.episodes` and `b.stillness` are deduplicated across CLIs (never added); episodes attribute
  contributors strictly over each episode's own `hashes` span as
  `cli: 'claude' | 'agy' | 'mixed' | 'ambiguous' | 'none'` (`mixed` requires both CLIs on distinct
  commits; a lone or partial `both` overlap is `ambiguous`; unmatched confirmations carry `shownBy: 'none'`).
  `b.rule14` merges by `(project, hash)` (`mergeMode: 'byHash'`) when both outputs carry per-commit
  `rows`, keeping ambiguous overlaps (`cli: 'both'`) out of `joined` and `ownPartsRun` and reporting
  them separately in `ambiguousOverlap`, `unknownRun` and `unknownEvidence`; without `rows`, it keeps
  repository totals once with per-CLI counts apart (`mergeMode: 'perCliOnly'`).
- `b.rule11.warnedRate` uses `rule11.sessions` as denominator (warnings can fire before 150k).
- Writes `data/topup-ab-compare-<device>.json` (or `--stdout`), gated by `assertClean`.

## B. Refusals, opening, rules

- **Guard refusals:** by rule, with the target (`scratch`, `repo`, `mixed`, `unclear`, and `none` for the two rules on commands that write
  no file), whether
  **today's guard** still refuses the same command (its git blob named in the output), and what
  came next (editor, script file, refused again, another shell write, other). The shell guard
  began on 2026-12-01 (`3e01ad9`), so 11-28 to 11-30 holds the retired Stop hook only. The
  historical 104 of 129 is not its figure.
  A refused command wrote nothing: it is no work, no edit and no first write anywhere below.
- **Git refusals:** a result holding `pre-commit:` or `commit-msg:` lines from a `git commit` or
  `push`, **whatever its exit code**: a piped or chained commit is refused with `is_error` false,
  which Stage 2 could not see. By reason (trailers, subject length, no body, status budget, rule 4
  text, large file, carry record, fault numbers, planted, run record, tool proof, other) and by what
  mended it (content, message only, bypassed, none seen). A next commit that failed or is `pending`
  mends nothing.
- **First reads:** everything read before the first edit, write or commit, by document class, with
  characters and the context at both ends. Tokens from characters (÷ 4) are marked as an estimate.
- **Rules: opportunity, then evidence.** Neither figure alone is a breach.

| Rule | Opportunity | Evidence counted |
|---|---|---|
| 7 | a run of reads and searches over more than 5 files that the session does not later edit, the prescribed start files left out | a subagent in it or within 3 tool uses after |
| 9 | a transcript showing after a commit since the owner's last words | numbered steps, a passing test command, a push that went through, `STATUS.md` rewritten |
| 11 | a session reaching 150k; apart, each return to the owner past opening + 50k (new subject or not is unknown) | calls after 150k, `STATUS.md` written after it, end context |
| 14 | a commit adding a UI file outside the kit copy, from the commit that brought the rule into each repository, read from git (house-style 2026-12-01 19:03 UTC, Manhwara 12-01, Agora 12-02) | `own-parts.mjs` run earlier in the joined session, *Own parts* touched in the commit |
| Stillness | a commit touching UI styles or scripts outside the kit copy | added `transition`, `animation` or `@keyframes` other than `none`; apart, a message about holding still |

Added motion is a candidate only. A subagent not used may be the CLI's own instruction rather than
the rule's failure: the cause stays *unclear* there.

## Samples and labels

A fixed seed picks the items, so a rerun picks the same ones. Two samples per CLI: 60 messages the
rubric calls `other` mixed with 20 short approvals, and 40 refusals (guard and git). The text goes
to a folder **outside every git repository** (the script refuses one inside), with the automatic
label in a separate key file, so the labelling is blind. Only the tally enters `data/`: counts,
shares and a 95% Wilson interval. Labels: messages as the six kinds, `resume` or `other`;
refusals as `justified`, `false` or `unclear`.

## Output

`a.strata` (sessions) and `a.git` (commits: join, roles, finders; those no session holds under the
work kind `unjoined`), `a.episodes`, `a.rows` and `b`. Rows are
`{ project, hash, unit, roles, join, when, kind, finder }`, for showing, outcome, `fix` and `rework`
commits only. `a.commits` holds **every** commit counted in `a.git`, as
`{ project, hash, join, when, kind }`, so both halves of a rate follow one choice of its owner.
`b.rule14.rows` are `{ project, hash, join, run, listed }`, one for each opportunity. A hash is the first
10 characters, there and in an episode's `hashes`. The reader adds `reader` (sessions read, left out and dropped, in numbers) and, where
samples were drawn, `sampledFrom`. Both CLIs' outputs hold every commit: merge by hash, never add. The same holds for
`b.rule14` and `b.stillness`, whose opportunities are the repositories'. The writer **refuses to write** if the output holds a drive or home
path, a mail address, a session id or any of the input's own text (rule 4).

## What cannot be told

Why the owner did not answer; minutes the owner spent; defects never reported; whether words on
screen were read; anything on the older device until the scripts run there. A command sent to the
background answers at once: how it ended reaches the model as a notification, which is no event, so a
failure is seen only where its log is read afterwards.

## C. Project runners

Codex, 12-18. After review run `node scripts/topup-runners.mjs` from this review folder.
It reads the seven project heads through Git without checking them out and writes
`data/topup-runners.json`. Both C and D accept `--stdout` instead of writing. A missing
clone stops the run. Neither script starts project code.

- `roots` groups declarations in package scripts or DEVELOPMENT by command. Each gives
  the declaration lines, files reached, copied kit inputs (`pinned` to the project tree),
  sibling house-style paths (`live`) and unresolved sites. The latter include missing
  local imports, dynamic imports and unsupported npm steps. The recognizer follows
  literal npm calls, relative imports, Agora's resolve/runStep variables and Playwright's
  local testDir and naming patterns. For examples see Agora `tests/run.mjs:10–15,91–96,102–156`
  and Manhwara `web/package.json:8–11`. Reaching a helper says nothing about assertions.
- Native discovery uses pytest testpaths and test functions, Rust workspace members
  with test attributes, and Kotlin test annotations in the declared source sets.
  Android instrumentation has a separate entry where documented. For Gradle, infer
  `build` → `check` → `test` for top-level Kotlin JVM modules included literally in
  `settings.gradle.kts` with a recognized plugin in their `build.gradle.kts`. Each
  of these tasks reaches annotated Kotlin files under `src/test` in those modules,
  limited to the named module for a qualified task such as `:desktop:test`.
  Manhwara's aggregate `build` also reaches the two documented core suites
  (`DEVELOPMENT.md:123–131`, `core/build.gradle.kts:37–50`). Assembly alone implies
  no test execution.
  `flags` points to enabled compiler and lint settings or documented command options.
- `files` classifies candidate check files in order of precedence. Reachable means
  static evidence from a root, manual means a direct command in Markdown, prose means
  only a filename mention found in Markdown, and unlinked means none of those.
  `recovery` points to the first update or recovery keyword per topic in a file
  (line 1 for a filename alone). Read the assertion in 3b. Restoring a UI selection
  and recovering stored data can both match.
- `buildReport` in `topup-git.mjs` now calls `observed` during each A/B read.
  Compare the per-project `runners` counts on each original CLI output with these roots.
  Since window B, one count per recognized command segment or named Gradle task with
  a non-refused shell result. Gradle tasks following `-x` or `--exclude-task` are
  skipped. Only fixed labels leave the reader. A request can be
  backgrounded, fail, or follow a failed step in a chain. Session project is a proxy
  for directory. Historical revisions may differ from the head. No count establishes
  a particular test ran or passed. Absence of observations includes missing coverage.

This is a static inventory tailored to the checked-in forms. Conditions, generated
tasks, filters, aliased imports and computed filenames can defeat it. Observations can
miss wrapped commands such as `timeout 600 npm test`, `cmd /c "gradlew.bat build"`,
shell assignments, conditional blocks and options before the npm task such as
`npm --prefix web test`. Unresolved sites are a lower bound. No claim about installed dependencies
or the device is made.

## D. Gate history and later opportunities

After review run `node scripts/topup-history.mjs` here for `data/topup-history.json`.
House history ends at `835cacc`, the parent of the Stage 2 extraction commit. Project
histories end at the recorded heads. `readCommits` takes an optional revision for this.
The CLI checks B8's five raw totals and every baseline miss pointer before writing.

- `gates.baseline` reuses Stage 2's parser unchanged. `rows` identifies each nonzero
  report by commit and ordinal. The second pass splits adjacent reports, also accepts
  “N faults ran” and restores the split H5 whole-run report in `2ab5e3e`. `extra` holds
  those forms separately. The two parses can differ at a boundary. `residual` flags
  counts that do not balance. Check them before using the figures.
- `excluded` removes the aggregate in `da1072e`, H6/H7 tag recaps with an earlier equal
  tuple (`f7910e8`, `a09f0eb`), and named references with matching counts. H7 A
  (`c89cf68`) restates `a21986c`, `86ee80d` and `30433d3`. `d021a2e` cites the third
  again. H7 D (`b2cae95`) repeats `8ec3609`. H9 (`b39da9a`) repeats `5581276`.
  The H5 run is also cited in H6. Elsewhere `possiblePrior` only points to the most
  recent retained equal tuple. Keep those rows until identity is established. H8's
  `00a5fb7` is the first report of its 263. Its separate 12 stays in the ceiling.
- `anchors` gives a conservative floor from five distinct read-back runs at H5,
  H7 D, H8 themes (`d50a805`), H8 tag and H9. `upper` is a ceiling for represented
  reports only. This expanded population differs from B8. `time.anchorSeconds` is
  documented run time for those anchors. The parser accepts attached seconds, a
  same-day gate clock and the split H5 record. `timedReportSeconds` may repeat time.
  `untimed` reports have no measured duration and the time ceiling stays null.
  `suiteTimes` collects explicit named clean passes in run reports separately.
- `misses` is per commit. Causes are candidates. For example `5581276` documents
  two weak checks alongside separate feature work. `e85318f` combines a real slowdown
  found by a clean suite and weak checks. `d39e72d` drops a fault. Neither a planted
  miss nor a product edit proves a real defect was prevented. Read the diff in 3b.
- `samples` keeps the first three later touching commits and the number available.
  The lifted lesson is #131 in `reviews/whole-2026-11-28/step2.md:113–116`, adopted
  at each project's first DEVELOPMENT blob with that rule. Examine hooks and check
  scripts for new diff-only checks. The dropped proposal (`04bbeac`) concerns selection
  in faults and trace. The gate repairs are `e85318f` (CSS and its checks, including
  project CSS after the repaired selector first arrived in each web kit copy) and
  `5581276` (two house suites). Merges, named shared syncs and the copied kit itself
  are excluded from later touches. `notAdopted` means no marker found, `unexposed`
  means no later touch. Inspect remaining syncs, applicability and recurrence by hand.
  A touch alone proves none of them.
