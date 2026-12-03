<!--
  BLOCK for DEVELOPMENT.md — every project developed on this Windows machine. Not a project
  file: paste the section below into the project's DEVELOPMENT.md (after "The machine",
  before "Traps that have cost time"), leave out a line the project cannot meet, and do not
  copy this comment. Every line here cost time in more than one project.
-->

## The shells on this machine

Two shells, each for what it does well: **Git Bash** for pipelines, here-docs, anything that
handles binary output, and the commands in these documents written in POSIX form;
**PowerShell 5.1** for the registry and Windows cmdlets. Git checks text files out with CRLF
endings (`core.autocrlf` is on); `.gitattributes` keeps shell scripts and `.githooks/` at LF.

- **A `.ps1` does not run directly**: the execution policy is `Restricted`. Run it as
  `powershell -ExecutionPolicy Bypass -File <script>`, or through a `.cmd` shim.
- **PowerShell 5.1 writes a byte-order mark** with `Set-Content -Encoding utf8` and
  `Out-File`, and its `>` re-encodes whatever passes through it, so binary output (a
  screenshot, a database pulled off a device) comes out corrupt. Edit files with the editor
  tools; take binary output in Git Bash.
- **A script that writes `\n` turns a whole CRLF file into LF**, and the diff shows every line
  changed. Read the file as bytes and write back the line endings it had.
- **A long quoted here-doc chokes on apostrophes and backticks** in code or Markdown. Write
  the text with the Write tool into the scratchpad and use the file.
- **A document or source file is edited with the editor tools, never by a script** —
  `node -e`, `python -c`, `sed`, a here-doc. A quoted one-liner loses backticks and
  apostrophes, a doubled backslash arrives halved even inside a quoted here-doc, a pattern
  that no longer matches changes nothing and says nothing, and a read and a write in one line
  empty the file. A script that must edit lives in a file, stops at its first failure (an
  edit that finds nothing to replace is one), and the commit follows it only through `&&`.
- **Pass commit messages with `git commit -F <scratch-file>`**, never PowerShell `-F -`
  (which splits on quotes) and never `-F .git/COMMIT_EDITMSG` (a refused `pre-commit` never
  writes it, so retrying reuses the previous commit's message). Chain `git push` and
  `git tag` with `&&`.
- **A command typed into a Bash tool arrives with every doubled backslash halved**:
  `printf '%s\n' 'a\\b'` prints `a\b`. A pattern that needs a backslash writes it as `[\]`;
  anything longer goes into a file the command reads.
- **Git Bash rewrites any argument that looks like a Unix path** — `/sdcard/x` reaches the
  program as a path under the Git install. `export MSYS_NO_PATHCONV=1` stops it, and then a
  local path has to be given in Windows form, drive letter and backslashes.
- **Python dies with `UnicodeEncodeError: 'charmap' codec` when its output is piped or
  redirected**, and it looks like the script failing part-way. Set `PYTHONIOENCODING=utf-8`.
- **Python starts a `.bat` or `.cmd` only through the shell**:
  `subprocess.run("gradlew.bat …", shell=True)`. The list form fails with `'.' is not
  recognized` or `WinError 2`.
- **A command keeps running when the tool call that started it times out**; its output goes
  to the task's output file. Read that instead of starting it again, which only queues behind
  the first (a Gradle build waits on its lock).
- **Start multi-minute runs detached to a log with a closing sentinel**
  (`run ended: exit <code>`), never watched with `tail -f` / `tail -F` (leaked watchers
  outlive the run). PowerShell `*>` writes UTF-16LE, so Bash readers strip `\0`.
- **What stays up for the owner is started through Windows, under any tool**, so it is no
  child of the session: under `agy` a command ends every process it started when it finishes
  (a server or app is gone about a second later), and a background task, `agy`'s or Claude
  Code's, is the session's (`agy`'s lasts only for the session, Claude Code's is stopped when
  the machine runs short of memory) and shows the owner nothing to stop it by. It is started
  hidden, under house-style's `tools/tray.ps1`: it runs the command with no window,
  as one icon in the notification area (its name and port as tooltip; **Open**, or a click,
  opens the address; **Stop** ends it), gone when the command ends; on a fixed port, since
  its output reaches no one:
  `$si = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ ShowWindow = [uint16]0 }; Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = 'powershell -NoProfile -ExecutionPolicy Bypass -File ..\..\house-style\tools\tray.ps1 -Name "<what> :<port>" -Url <address> -Command "<full command>"'; CurrentDirectory = "$PWD"; ProcessStartupInformation = $si }`.
  Seen outliving the `agy` session (Agora's prototype server, 2026-12-02).
- **Windows open-file locks block delete, rename, and atomic replace:** close file handles as
  soon as reads finish, and retry atomic replaces and temp-folder deletions briefly past
  Windows scanner and helper locks.
- **Finding where a tool is installed costs minutes if you guess.** Ask the registry rather
  than searching the disk:
  `Get-ChildItem HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*,HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\* | ForEach-Object { Get-ItemProperty $_.PSPath } | Where-Object DisplayName -like "<name>*" | Select-Object DisplayName, InstallLocation, DisplayIcon`.
- **A language server for one of Claude Code's LSP plugins is started by a hand-written
  `.cmd` launcher** in a folder on `PATH`, never by the one its distribution ships: Eclipse
  JDT.LS's `bin/jdtls.bat` ends in `pause`, which reads stdin — the very pipe the server
  speaks JSON-RPC on — so the launcher calls `python bin\jdtls` itself; the Kotlin LSP's
  shipped `kotlin-lsp.cmd` is deprecated and only calls `bin\intellij-server.exe`, which the
  launcher calls directly. The `.cmd` ending is needed: `PATHEXT` is how the bare name the
  plugin starts is found. A broken launcher fails silently — the diagnostics just stop — so
  when they do, the plugin's errors in `/plugin` come before any change to a launcher.
- **A worktree inside the scratchpad cannot be removed by git** once a build has nested deep
  in it (`Filename too long`). Put a worktree on a short path; to clear one that is stuck,
  `rm -rf <path>` from Git Bash, then `git worktree prune`.
