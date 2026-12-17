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

## newer

- **`agy`'s log watched**: the compiled line in place here since 12-17 11:25, and `agy` not run
  here since (`cli.log` last written 12-16, its one failure the Node line's, 1 of 30). After
  `agy`'s next sessions here, look in `~/.gemini/antigravity-cli/cli.log` for `statusline:
  command failed` later than 12-17 11:25. None: this task goes. Any: into `STATUS.md` § Now.
- **The owner's call: `~/.claude/settings.json` against README's block.** It differs in more
  than the status line: no `theme`, `tui`, `autoUpdatesChannel`, `switchModelsOnFlag` or
  `pluginConfigs` (12-17). Merge README's block in (`check-device.mjs --apply`) or leave it.
- **The owner's call: Manhwara's two archives** in its `local/`: `carry-h7-2026-12-04.zip`
  (192 MB) and `app-2026-12-04.zip` (1.2 GB). Delete or keep.
- **The owner's call: `house-chrome-*` folders in the temp folder** (309 on 12-17), left by
  browser checks. Delete or keep.
- **The owner's call: a WinGet Claude Code** (2.1.330, `Anthropic.ClaudeCode`) beside the one
  in use. Uninstall or keep.
- **The owner's call: the Context7 plugin**, installed here (`claude plugin uninstall
  context7@claude-plugins-official`), taken out on 12-04 (README, *A new device*).
- **The owner's call: `check-device.mjs`** fails here only `kotlin-lsp` (exits 7) and VB-Audio
  Virtual Cable (not found). Install, mend or leave.
