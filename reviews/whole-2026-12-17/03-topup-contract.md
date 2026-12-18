# Stage 3a top-up — A/B definitions and input contract (`topup-ab/1`)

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
| `result` | `id`, `ok`, `text`, `refusal`: null / `guard` / `otherHook` / `declined` / `denied`, `truncated?` | its answer, paired by `id`. `declined` is the owner's no, `denied` the CLI's own (its permission check, a blocked command). `truncated`: the record holds less than the model was given |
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
- `PLANNER_RESPONSE` writes one record per call (`context = input_tokens + cache_read_tokens`);
  `tool_calls` carry no id and pair FIFO with subsequent `GENERIC` records. Times are whole seconds.
- `GENERIC` results mark `ok: false` on `status: 'ERROR' | 'INVALID'`, non-empty `error`, or (for
  `run_command`) non-zero `exit_code` or multiline `^Command exited with code (\d+)\b`. A
  `WaitMsBeforeAsync` command returns `status: 'RUNNING'` (`ok: true`), so the commit window can
  miss and the interval join applies. Hook refusal heading is `tool call denied by pre-tool hook: `
  (stripped; falls back to `content` when empty after the colon); CLI permission denials
  (`permission check failed ... Permission denied`) map to `denied`; `ask_question` `ok` results
  extract `A\d+:` lines as `via: 'question'`.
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
  commit; else none. Of several kinds the narrowest holds: screen, round, stage, part. Free-text
  units are output as `unit-<n>`, one while the words stay the same item.
- **Status diff:** `STATUS.md` at the commit against its first parent, by section and by item (a
  list item or paragraph, wrapping undone). Two items sharing at least half their words are the
  same item reworded, so a reflow is no change.
- **Roles** (a commit may have several):
  - `shown`: an item new under *Not yet confirmed by the owner*, or the subject says it is ready for
    the owner's check or look.
  - `corrected`: the subject or a new § Now item records the owner's feedback, rejection or report,
    in a commit that touches `STATUS.md`.
  - `confirmed`: § Done gains an item that carries the owner's word (*confirmed*, *agreed*, *signed
    off*, *works*), or the subject closes the unit on it. A plan agreed is none.
  - `deferred`: closed with *no look asked* or *without trying*, or moved to § Next's *Waiting checks*.
  - `fix`: its subject worded as a fix, a file other than a document in it. `rework`: a commit
    touching what is delivered (no document, test, check or hook) on a unit between its first `shown`
    and its `confirmed`. Agora's subjects state the new state and seldom say *fix*, so `fix` alone would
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
  and `rework` commits until `confirmed`.
- **Finder** of each `fix` or `rework` commit, from two sources kept apart:
  - *stated*: the message says who found it (owner, check, gate, review; more than one is `several`).
    "Caught by" is no finding: here it tells of planted faults.
  - *observed*: the **earliest** signal in the session since the commit before: an owner's defect
    report, a failed check, a gate's miss, or a review. The earliest, because a check failing while
    an owner's report is being mended did not find it.
  - Result: `both`, `stated`, `observed`, `conflict`, `carriedOver` (the session opened on a
    resume and shows nothing), or `unclear`. The time gap is neither consent nor minutes spent.
- **Defect report:** `strict` is the Stage 2 rubric's corrections and asking again. `wide` adds a
  lexicon of visible faults (*gap, jumps, overlaps, cut off, misaligned, inconsistent* …). Wide holds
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
- `a.rows` merges by `(project, hash)` while keeping chronological input order (so `episodes`'s
  `shownBy` takes the first `shown` commit). When both CLIs match a commit, `window` outranks
  `interval` (counted in `windowOverInterval`); same-rank overlap (`window`+`window` or
  `interval`+`interval`) stays `cli: 'both'`, `join: 'ambiguous'`, `kind: 'unjoined'`, with
  `observed: null`.
- `a.episodes` and `b.stillness` are deduplicated across CLIs (never added); episodes are tagged
  `cli: 'claude' | 'agy' | 'mixed' | 'none'`. `b.rule14` merges by `(project, hash)`
  (`mergeMode: 'byHash'`) when both outputs carry per-commit `rows` (B4), and otherwise keeps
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
  mended it (content, message only, bypassed, none seen).
- **First reads:** everything read before the first edit, write or commit, by document class, with
  characters and the context at both ends. Tokens from characters (÷ 4) are marked as an estimate.
- **Rules: opportunity, then evidence.** Neither figure alone is a breach.

| Rule | Opportunity | Evidence counted |
|---|---|---|
| 7 | a run of reads and searches over more than 5 files that the session does not later edit, the prescribed start files left out | a subagent in it or within 3 tool uses after |
| 9 | a transcript showing after a commit since the owner's last words | numbered steps, a passing test command, a push, `STATUS.md` rewritten |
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
commits only. The reader adds `reader` (sessions read, left out and dropped, in numbers) and, where
samples were drawn, `sampledFrom`. Both CLIs' outputs hold every commit: merge by hash, never add. The same holds for
`b.rule14` and `b.stillness`, whose opportunities are the repositories'. The writer **refuses to write** if the output holds a drive or home
path, a mail address, a session id or any of the input's own text (rule 4).

## What cannot be told

Why the owner did not answer; minutes the owner spent; defects never reported; whether words on
screen were read; anything on the older device until the scripts run there. A command sent to the
background answers at once: how it ended reaches the model as a notification, which is no event, so a
failure is seen only where its log is read afterwards.
