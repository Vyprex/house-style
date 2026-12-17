# The Codex setup (Stage 2, before 2c; Opus 5.5, 2026-12-17)

The minimal part `STATE.md` named, on the newer device. Codex CLI 0.178.0, OpenAI's standalone
installer, signed in with ChatGPT (plan `plus`), installed and signed in by the owner. Plugins,
skills and shared hook wrappers wait for the Stage 4 plan (S9). Facts below are *read* from the
CLI, its docs (developers.openai.com/codex, now served from learn.chatgpt.com) or one test
session, unless marked *inferred*.

## What was set up

- **Settings:** `~/.codex/config.toml` takes README's block (*A new device*, Codex), merged with
  the owner's yes (12-17): model `gpt-6.3-astra`, effort `high` (the round's effort,
  `00-process.md`), and a footer with model and effort, context used and folder. Unset, a
  session ran at effort *none* in its banner and `low` in its transcript: the house's High is not
  Codex's default. Set, the next ran at `high` and `--strict-config` took the file. The footer
  is not seen yet: the owner's first `codex` in a terminal shows it.
- **`tools/check-device.mjs`** checks Codex on hand, signed in, and the block's keys. `--apply`
  leaves `~/.codex` alone: a change there stays the owner's (`01-scope.md`, *Out of scope*).
- **`DEVICES.md`:** the same under `older`.

## AGENTS.md: read whole

- A test session (`codex exec`, read-only, in house-style) quoted `AGENTS.md`'s first heading and
  its last line verbatim; its transcript holds the file as one item of kind
  `agents_md.instructions` (4,277 characters, the whole file).
- The cap is `project_doc_max_bytes`, 32 KiB by default. Codex reads one file per folder from the
  git root down to the working folder, after a global `~/.codex/AGENTS.md` (none here). The
  largest project `AGENTS.md` is Manhwara's, 20,315 bytes, 62 % of the cap; house-style's is
  4,295. No file is cut today; a project's would be past 32 KiB.
- A session's fixed opening in house-style was 13,498 input tokens (Codex's own instructions,
  18,557 characters, plus `AGENTS.md`), 9,728 of them read from the cache.

## The start-of-session check and the status line: not run by Codex yet

- **The check.** Codex's hooks are on by default (`features.hooks`, stable) and take Claude
  Code's shape: `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop` and more;
  a `SessionStart` hook's plain output becomes context. A project's hooks live in
  `.codex/hooks.json`, load only in a project the owner has trusted, and each runs only after the
  owner reviews it in `/hooks` (trust is bound to the hook's hash, so a changed hook stops until
  reviewed again). **But** `session-start.sh` needs Git's bash, which is on no fresh `PATH` on
  this device (none of the machine's or user's `PATH` folders holds a `bash.exe`); `agy` reaches
  it through `.agents/hooks/agy.mjs`, which finds it from `git --exec-path`. A Codex hook would
  need the same: a shared hook wrapper, so it waits for Stage 4. Until then a Codex session reads
  `STATUS.md § Now` as `AGENTS.md` says, and the check's work (clones behind, `DEVICES.md` tasks,
  unpushed work) goes unsaid in it. The context hook (rule 11's 50k / 150k) and the shell guard
  wait likewise.
- **The status line.** Codex has no command status line: `tui.status_line` takes the names of
  its own footer items (found in the program: `model-with-reasoning`, `context-used`,
  `context-remaining`, `current-dir`, `git-branch`, `five-hour-limit`, `weekly-limit` and others;
  the docs list none). So `statusline.exe` does not run under Codex, and it need not: the ledger
  it keeps (the account, for Agora) is in Codex's own transcript (below). The footer block shows
  what the house's line shows.

## What a Codex transcript records, against Agora's statistics

Agora's `STATUS.md` Part 7 (§9.1 what is kept, §11.4 the status-line command, §8.6 room left),
Part 8 (§10 sharing) and Parts 3–4 (the accounts and the adapter table); its manifest gives
Codex its own module later (`app-server`, `CODEX_HOME` for a profile), and its *Later* list a
second CLI family. One file per session: `~/.codex/sessions/YYYY/MM/DD/rollout-<time>-<id>.jsonl`,
one JSON record per line, each with its UTC `timestamp`.

| Agora needs | Where a Codex transcript has it |
|---|---|
| time, session, folder | every line's `timestamp`; `session_meta`: `session_id`, `cwd`, `git` (commit, branch, remote), `cli_version`, `originator`/`source` (`exec`, the TUI) |
| model | per turn in `turn_context.model`; per request in `token_usage_record.model` |
| effort | set in `config.toml`: `turn_context.effort`, `thread_settings_applied`'s `reasoning_effort`, and a `configuration_update` item (`reasoning.effort`); unset, only the last, *read* `low` |
| tokens (input, output, cache read, cache write) | `token_usage_record.usage`: `input_tokens`, `cached_input_tokens`, `cache_write_input_tokens`, `output_tokens`, `reasoning_output_tokens`; also per turn and per thread |
| each request counted once | `token_usage_record.response_id`. The `token_count` event repeats the same usage and is not counted again. Whether a fork or resume copies lines into a new file: *unknown* |
| time per turn | `task_complete`: `duration_ms`, `time_to_first_token_ms`, start and end |
| the owner's turns | `response_item` messages of role `user` whose `content_item_kinds` is `user.text`. `AGENTS.md` too comes as role `user` (`agents_md.instructions`), so counting by role alone counts it as the owner's |
| **the account used** | `session_meta.creator_account_id` and `creator_user_id` (ids, no mail); the plan in each `token_count`'s `rate_limits.plan_type`. So Codex, like Claude Code and unlike `agy`, names its account in its own transcript: §9.1 rule 2 takes the id, matched once by the owner (rule 3), and §11.4's status-line record is not needed for Codex. An account changed mid-session (a `/login`, Codex's account switching, still in development): *unknown* |
| limit figures (§8, §8.6) | each `token_count`'s `rate_limits`: `primary` (300-minute window) and `secondary` (10,080 minutes), each `used_percent` and `resets_at`; `credits`; `rate_limit_reached_type` |
| context size | `token_count.info.model_context_window` (258,400 for `gpt-6.3-astra` here) and the last request's input |

For Stage 2's scripts: Codex transcripts are one more data source (`02-inventory.md` § 6), from
12-17 on, on this device; none before. Under `data/` only aggregates, never the ids, `cwd` or the
remote these records hold (rule 4).

## Open, for later stages

- Hooks for Codex (the check, rule 11's context warning, the shell guard): Stage 4 (S9), with
  one CLI-neutral wrapper rather than a third copy.
- Rule 11 under Codex: no context hook tells it its size; the footer shows it to the owner.
  Codex compacts itself by its own default (`model_auto_compact_token_limit`), where Claude Code
  here is set never to (README): left at its default for now, a Stage 4 question.
- Codex's memories (`features.memories`) are off by default; rule 15 wants them off. Left so.
- **Plugins:** seven come installed and on with the ChatGPT sign-in (`codex plugin list`, 12-17):
  `openai-templates`, `pages`, `sites`, `plugin-management`, `work-pets`, `video-tool`,
  `visualize`; none was added here. What they put in a session's context, and whether any
  earns its place, is S9's (Stage 4), with Claude Code's and `agy`'s.
- **Whether Codex deletes old transcripts** is *unknown*: the docs read name no setting for it
  (only `history.max_bytes`, for `history.jsonl`) and none was found in the program. Claude Code
  deletes after 30 days unless told not to (README). Settled by the docs or by the 12-17
  transcripts still being there in late January; until then nothing is set.
- The sandbox: Codex's default here (read-only folders, network closed, asking on request) holds
  until a Codex session must write and push; then the owner allows it in the session, as with
  Claude Code's prompts.
