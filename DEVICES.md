# For one device

What is to be done on one device alone waits here for a session on that device, and never for the
next session to be there: the start-of-session check (`.claude/hooks/session-start.sh`) reads the
device's one-word name from `~/.claude/house-device`, outside every repository, and says how many
tasks its section below holds; a session there reads them and does them, or asks the owner what is
the owner's, and takes each out in the commit that finishes it. A task for every device is written
under each name, and goes from each as it is done there.

**Telling the devices apart.** Two, by house-style's transcripts in `~/.claude/projects/` (the
folder named after house-style's): the **older**'s from October, the **newer**'s from 11-06. A
device with no name file is told so by the check, with the names that have tasks: tell it, then
write its name, one word, alone on the file's first line. A third device takes a new name here.

## older

- **The compiled status line** (built 12-17 on the newer, `tools/statusline`): build it
  (`cargo build --release` there) and copy `target/release/statusline.exe` to `~/.claude/` and to
  `~/.gemini/antigravity-cli/`, then switch both `statusLine` commands to README's (*A new
  device*, steps 2 and 3) by hand. Not `check-device.mjs --apply` without comparing first: it
  merges the rest of README's settings blocks too, and the newer's settings differed from them in
  more than the status line. Run it as Claude Code does (Git Bash) and as `agy` does (`cmd /c`):
  both print the line. The old `statusline.js` may stay beside it.
- **`agy`'s log watched**, once the compiled line is in: after `agy`'s next sessions here, look in
  `~/.gemini/antigravity-cli/cli.log` for `statusline: command failed` later than
  `statusline.exe`'s time. None: this task goes. Any: into `STATUS.md` § Now, with its time.
- **Codex** (set up on the newer 12-17, `reviews/whole-2026-12-17/02-codex-setup.md`): the
  owner installs and signs in (README, *A new device*, Codex's steps 1 and 3); the block of step
  2 goes into `~/.codex/config.toml` with the owner's yes, by hand. `node tools/check-device.mjs`
  then says ok for Codex, signed in and its three keys; then this task goes.
- **The top-up's two readers** (same review, 3a top-up, queued 12-18; `03-topup-contract.md`, *Samples
  and labels*). With the name file saying `older` and every project's clone up to date, from
  house-style's root, one after the other, with no commit in any of the eight repositories between
  them: `node reviews/whole-2026-12-17/scripts/topup-claude.mjs --samples <folder>`, then
  `topup-agy.mjs` the same way with another folder, then `topup-compare.mjs`. Each folder is outside
  every repository. They write `data/topup-ab-claude-older.json`, `topup-ab-agy-older.json` and
  `topup-ab-compare-older.json`. Read `headMismatches` in the last before any total. With no `agy`
  records here, keep the Claude one alone and say so in § Now. Label both samples without opening
  their `-key.json` files, and commit only the tally, as `data/topup-labels-newer.json` was made.
  Both devices' outputs list the same commits: merge by hash, never add. Then the same rule 4 scan as
  above, and this task goes in their commit.

## newer

(none)
