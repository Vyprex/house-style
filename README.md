# house-style

The shared shape of the projects in `C:\Coding\Projects`: the working documents every project
carries, the spec a new project starts from, the prompts that put a project into that shape,
and the lessons the projects have taught. It holds no project code and is not a project itself;
of the working documents it keeps only a short `AGENTS.md` and a `STATUS.md`, so its own work —
the house kit above all — can run over several sessions with a handover.

---

## The templates

`templates/` is the specification. A project copies them and fills them in; nothing shipped
mentions the template afterwards.

| Template | What it becomes |
|---|---|
| `AGENTS.md` | the working instructions loaded every session: start of session, the standing rules (Rounds, definition of done, checkpoints, wind-down), the project's constraints, the documents table, the commit style, the build, test and real-target lines |
| `PROJECT_MANIFEST.md` | the source of truth for structure, rules, decisions and environment — the project as it is today, with the reasons |
| `README.md` | what the project does, for whoever arrives cold; user-facing only |
| `STATUS.md` | the moving doc: § Now the current Round and handoff, § Next the backlog and any build plan, § Done the completed Rounds |
| `DEVELOPMENT.md` | the machine, the build, test and run recipes, the testing practice, how the concept is checked, the traps that cost time, publishing |
| `DEVELOPMENT.windows.md` | not a file of its own: the section every project pastes into its DEVELOPMENT.md — the traps of this machine's shells |
| `DEVELOPMENT.android.md` | not a file of its own: the sections an Android app pastes into its DEVELOPMENT.md (wireless adb, never uninstalling, the committed debug key, looking at the phone, the emulator first, Gradle, Room) |
| `githooks/commit-msg` | the hook every project carries at `.githooks/commit-msg`: it refuses a commit message with a trailer, without a body or with a subject over 72 characters |
| `githooks/pre-commit` | the hook every project carries at `.githooks/pre-commit`: it refuses an added line bound to one device, network or account or holding a token's value, a file over 1 MB, `AGENTS.md` over 24,000 bytes, and a `STATUS.md` over its budget; a project's own patterns, accepted texts and large files are in its `.githooks/accepted`, each under its reason |
| `claude/settings.json` | every project's `.claude/settings.json`, committed so every device has it: Claude Code's auto memory off (it stays on one machine; what is learnt goes into the repository, rule 15), no attribution in commits or pull requests (the trailers *Commits* forbids), the start-of-session check, the context hook and the shell guard |
| `claude/hooks/context.mjs` | the hook every project carries at `.claude/hooks/context.mjs`: with each of the owner's messages it tells the session its context once it has grown 50k since the session opened, and from 150k to hand over at that stopping point (rule 11), as a session cannot see its own size |
| `claude/hooks/shell-guard.mjs` | the `PreToolUse` shell guard every project carries at `.claude/hooks/shell-guard.mjs`: refuses `sed -i`, inline `node`/`python` file writes, `git commit -F .git/COMMIT_EDITMSG`, and `tail -f` / `-F` / `--follow` (shared with `.agents/hooks/agy.mjs`) |
| `claude/hooks/session-start.sh` | the start-of-session check every project carries at `.claude/hooks/session-start.sh`: it fetches every clone of *The folders* at once and fast-forwards each with nothing uncommitted and no commit of its own, then says what is off on this device — its own branch brought up to date or still behind, another clone it could not bring, what never left the device, auto memory files left from before, the tasks a repository's `DEVICES.md` holds for this device (named in `~/.claude/house-device`, or asked to be named), missing Claude Code `AGENTS.md` setting — and nothing when nothing is |
| `agents/hooks.json` | every project's `.agents/hooks.json`, committed so every device has it: wires Antigravity (`agy`) `SessionStart`, `PreInvocation` and `PreToolUse` to `.agents/hooks/agy.mjs` |
| `agents/hooks/agy.mjs` | the `agy` hook adapter every project carries at `.agents/hooks/agy.mjs`: runs `.claude/hooks/session-start.sh` on `SessionStart`, emits the 50k / 150k context warnings on `PreInvocation` once per owner message, and runs `.claude/hooks/shell-guard.mjs` on `PreToolUse` |
| `SPEC.md` | the spec a new project is built from, written before the repository exists; each of its sections names the document it is distributed into, and it is deleted once it is |

The templates are platform-neutral; anything true of only one kind of project goes in a block
like `DEVELOPMENT.android.md`, not into the templates themselves.

## The house interface

[`interface/INTERFACE.md`](interface/INTERFACE.md) is how every project that takes part looks,
behaves and feels: the look and the themes, which control is for what, the icons and signs, the
parts every app has, moving between screens, the layers over a screen, and what differs on
Android and on the desktop. The house kit beside it holds the same as code — look, parts,
behaviour, screen patterns and checks, for Android and for the web, each part built when a
project's screen first needs it (what H2 holds: *Changes* there) — and every
project copies it word for word, at the numbered change its manifest names (rule 14). A
project asks for what the kit lacks in its § Next; a kit session (`KIT.md`) answers the requests
of all projects together, changes the kit and carries it into the project that asked, built and
tested there; the others take it at their next interface Round. `check-shared.sh` shows each project's change and open requests. `reviews/` keeps the
pages the owner judges a look on — a project's screen beside its rebuild from the kit, with the
pictures and the differences found — each a folder named for its screen and date, opened from the
disk.

## Shared and project-owned

Most of a project's documents are its own and are meant to grow apart: the manifest, the
README, STATUS, DEVELOPMENT, and in AGENTS.md the opening paragraphs, *Project constraints*
and *Build & run*.

One part is **shared, word for word, in every project**: in `AGENTS.md`, *Start of session*,
*Standing rules* (rules 1–15 and the paragraph after them), *The documents you own* (apart
from a LICENSE row and a row for a graduated `CHANGELOG.md` or `docs/decisions/`) and
*Commits*. It is never filled or reworded in a project — it refers to
the project's values (the real target, the test command, the real-target check) instead of
containing them, and anything a project needs beyond it goes under *Project constraints*.
The two hooks are shared the same way; a project's own pattern, accepted text or large file
goes in its `.githooks/accepted` beside them, never into a hook; so are `.claude/settings.json`,
`.claude/hooks/session-start.sh`, `.claude/hooks/context.mjs`, `.claude/hooks/shell-guard.mjs`, `.agents/hooks.json` and
`.agents/hooks/agy.mjs`. `bash check-shared.sh` compares every project's shared text,
hooks and settings with the templates and shows any difference, and counts each project's open
requests for the house interface and for the house rules.

A change to the shared text is made here and copied into every project in the same go, one
commit per project (`COLLECT.md`, step 6), so the shared part never drifts. A change to any
other template reaches new projects through `BOOTSTRAP.md`, and the existing projects — which
keep being worked on — wherever the collection decides they need it.

## Which prompt

- **A spec for a new project** — paste [`WRITE_SPEC.md`](WRITE_SPEC.md) after a short
  description of the project, or after "Revise `<spec>`". It interviews the owner, checks the
  technical assumptions, writes the spec from `templates/SPEC.md` and reviews it.
- **A new project** — paste [`BOOTSTRAP.md`](BOOTSTRAP.md) (or point the prompt at it) after
  the project's name, licence and repository, with a `SPEC.md` in the folder or a description.
  It copies the templates in, distributes the spec into them, and makes the first commit.
- **An existing project with other documents** — paste [`MIGRATE.md`](MIGRATE.md) in plan
  mode. It maps what is there onto the templates without losing anything, and waits for
  approval.
- **Changing the house interface** — paste [`KIT.md`](KIT.md) in a session here, after what to
  change, or alone to answer the projects' requests. It changes the interface and its kit and
  writes the brief of its carry into the project that asked.
- **Carrying the house interface into a project** — paste [`CARRY.md`](CARRY.md) in a session in
  the project (rule 14 and the start-of-session check send it there too). Every carry, one tag on
  or from H0: the copy measured, an inventory by part, three passes to done, and the project's
  pre-commit refusing the manifest line's move without the record's close.
- **Collecting lessons** — paste [`COLLECT.md`](COLLECT.md) in a session here. It reads what the
  projects did since the last collection, proposes what to lift, and carries the agreed
  changes into every project.
- **A project health pass** — paste [`HEALTH.md`](HEALTH.md) in a project session when nothing is
  *In flight*. It audits the repository across seven lenses (behavioural duplication, logging,
  dead weight, broken boundaries, test gaps, build/static gates and toolchain pins, boundary
  tests), proposes one bounded Round, and lands tests and gates before cleanup.

## Changing the style

The style changes through [`LESSONS.md`](LESSONS.md): a candidate from a project's history (or
added by hand under *Open*) is decided — lifted into a template or a block, or rejected with its
reason — and appended to [`LESSONS_ARCHIVE.md`](LESSONS_ARCHIVE.md) (searched by keyword, never
read whole), so the same thing is not proposed twice. What a session learns
about how the work is done waits in its project's § Next as an entry starting `**For the house
rules:**` (rule 15), which the next collection reads with the history. `WRITE_SPEC.md` and
`BOOTSTRAP.md` start with *The check* in `LESSONS.md`, which says when the projects have done
work since the last collection, so a new project starts from the current style. Commits here
follow the same style the templates' `AGENTS.md` describes, checked by the same hooks: its
`.githooks/` runs `templates/githooks/`' and then house-style's own checks, and a clone turns
them on with `git config core.hooksPath .githooks`, as a project's; its `.claude/` and `.agents/` hold the
same settings and hooks as a project's, and a lesson learnt here goes straight
under *Open* in `LESSONS.md`. `bash tests/tooling.sh` plants every fault the hooks, the
start-of-session check and `check-shared.sh` must catch and checks each is caught.

## The folders

The same on every device, so a path in the prompts holds on all of them: house-style at
`C:\Coding\house-style`, the projects in `C:\Coding\Projects`, the spec drafts in
`C:\Coding\Specs` (the private repository `Specs`, a draft leaving it when its project is
bootstrapped). A new device clones them there; house-style's `.githooks/accepted` lets these
paths through its hook.

## A new device

**The clones.** Each project is cloned from `https://github.com/Vyprex/<folder>.git`, its
repository named as its folder but for `MacroManager`, from `Macro-Manager`. Git needs the
owner's GitHub name and no-reply address, and each clone turns its hooks on once:
`git config core.hooksPath .githooks`, house-style's too. `bash
check-shared.sh` then says whether every clone is right. What each kind of work needs beyond
that is in the project's `DEVELOPMENT.md` (versions, what it runs); together, as found 2026-12-04:

- **Every project:** `Git.Git` (its Git Bash runs the hooks), `OpenJS.NodeJS.24` (the hooks, the
  kit, the web builds), `GitHub.cli` signed in (`gh auth login`; git's sign-in to GitHub goes
  through it), `Anthropic.ClaudeCode`, and Antigravity's CLI `agy` (every project's
  `.agents/hooks.json`; in `%LOCALAPPDATA%\agy\bin`, on the user `PATH`).
- **The checks in a browser:** `Google.Chrome` (`checks/browser.mjs` and Manhwara's checks, unless
  `CHROME` names another), `Brave.Brave` (the owner's browser; some of Manhwara's checks start it),
  the Claude in Chrome extension (Manhwara, Sonora).
- **Android** (Manhwara, Prospera, Sonora, Ventura): `Google.AndroidStudio` (its `jbr` is the
  builds' JDK); in its SDK Manager platform 37, build-tools 36.0.0, platform-tools, the emulator
  and a Play Store system image for an AVD; the phone paired for wireless adb.
- **Java 25** on `PATH` and as `JAVA_HOME` (Manhwara's desktop app, justmymodig, skyblocktorei):
  `EclipseAdoptium.Temurin.25.JDK` or Microsoft's OpenJDK 25.
- **Python 3.12** (`Python.Python.3.12`, with the `py` launcher): MacroManager (`pip install -r
  requirements.txt`), Novara's `.venv`, Vocara's `tools/.venv`, the Java language server.
- **Rust** (Agora, Vocara, and house-style's status line): rustup and the Build Tools, steps 5 and 6 below; WebView2 comes with
  Windows. **By hand:** VB-Audio Virtual Cable (Vocara), `SumatraPDF.SumatraPDF` (Manhwara).

**Signed in on each device,** each sign-in made again there and never copied: `gh` (`gh auth
login`; git's own sign-in to GitHub goes through it), Claude Code (`~/.claude/.credentials.json`
stays where it is made), `agy`, Codex (`~/.codex/auth.json` likewise), the Claude in Chrome extension, Manhwara's app (its Asura and
AniList logins, made in the app; the test accounts' as its `DEVELOPMENT.md` says) and the phone,
paired for wireless adb (the Android projects). What the claude.ai account turns on, its
connectors, skills and plugins, comes with Claude Code's sign-in and not with the device: a
session signed in to another account meets that account's (one of 2026-12-05 met a Context7
connector after the plugin was taken out on 2026-12-04).

**Its name.** Each device has a one-word name in `~/.claude/house-device`, outside every
repository, and a task to be done on one device alone is written under its name in house-style's
`DEVICES.md` (a project may keep one too): the start-of-session check says it there, whichever
device the next session is on. A new device takes a name of its own there.

**What a project keeps outside git** stays on its device, as *Moving between devices* says:
the work needs none of it, and the apps' own data begins anew or comes back as the app brings it.

**Claude Code's user settings** stay on one device and no project holds them. They shape how a
session runs, not what it knows, so the work goes on without them; these steps make a new device
the same:

1. Sign in. `~/.claude/.credentials.json` is never copied.
2. Build `tools/statusline` (`cargo build --release` there) and copy its
   `target/release/statusline.exe` to `~/.claude/`: the status line the projects are worked under,
   with the model and its effort, the context in use (red from 200k; the handover of rule 11 is told
   by the session's context hook) and the folder. A compiled program, as `agy` kills a status line
   run at 5 s and Node's start is what a stalled device stretches past it. It also keeps `~/.model-router/accounts.jsonl`, the
   account each session ran on and a fingerprint of any key, for the model router (the
   transcripts name neither all of it); that file stays on the device. `node tools/usage.mjs` reads
   it to say what each account's plan has left and about how much it holds.
3. Merge this into `~/.claude/settings.json`, and change it here when it changes there:

   ```json
   {
     "cleanupPeriodDays": 36500,
     "model": "opus",
     "effortLevel": "high",
     "autoUpdatesChannel": "latest",
     "theme": "dark",
     "switchModelsOnFlag": true,
     "tui": "fullscreen",
     "env": { "CLAUDE_CODE_NATIVE_CURSOR": "1" },
     "statusLine": { "type": "command", "command": "~/.claude/statusline.exe" },
     "enabledPlugins": {
       "jdtls-lsp@claude-plugins-official": true,
       "pyright-lsp@claude-plugins-official": true,
       "rust-analyzer-lsp@claude-plugins-official": true,
       "kotlin-lsp@claude-plugins-official": true,
       "typescript-lsp@claude-plugins-official": true
     },
     "pluginConfigs": {
       "cc-plugin-agents-md@builtin": {
         "options": {
           "instructionFiles": "claude-md-or-agents-md"
         }
       }
     }
   }
   ```

   `cleanupPeriodDays` keeps the transcripts that measuring how sessions spend their context
   reads; left out, Claude Code deletes old ones. Both devices also set each model's
   `autoCompactWindow` to `1000000` under `modelSettings`, so no session compacts itself (rule
   11 hands over instead); it stays out of the block because its list of models keeps changing.
4. Start a session: Claude Code fetches the plugins these settings turn on. `claude plugin list`
   shows them, and one missing takes `claude plugin install <name>@claude-plugins-official`.
5. The language plugins each start a server that is installed apart, and a missing one fails
   silently: `npm install -g pyright typescript-language-server typescript@6` (`typescript` 7 drops `tsserver.js`); `winget install -e --id Rustlang.Rustup`, then `rustup
   component add rust-analyzer`; Eclipse JDT.LS (`download.eclipse.org/jdtls/milestones`, needs
   Java and Python) in `~/.local/share/jdtls` and the Kotlin LSP (the standalone Windows archive
   of `Kotlin/kotlin-lsp`'s latest release) in `~/.local/share/kotlin-lsp`, each started by a
   `.cmd` launcher in `~/.local/bin` (why, in `templates/DEVELOPMENT.windows.md`), and that folder
   put on the user `PATH`, last, as it may hold an older `claude.exe`. `jdtls.cmd` runs
   `python "%USERPROFILE%\.local\share\jdtls\bin\jdtls" %*`, `kotlin-lsp.cmd` runs
   `"%USERPROFILE%\.local\share\kotlin-lsp\bin\intellij-server.exe" %*`. A server is proved by
   an `initialize` sent over its stdin and answered, started by the bare name its plugin uses.
6. For the builds: Visual Studio Build Tools 2022 with its C++ workload for Rust's linker
   (`winget install -e --id Microsoft.VisualStudio.2022.BuildTools --override "--wait --quiet
   --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"`), Python 3.12 for
   MacroManager, and each Android project's git-ignored `local.properties`, which Android Studio
   writes on first open.

**Antigravity (`agy`)'s user settings** work the same way:

1. Copy the same build to `~/.gemini/antigravity-cli/` (the program Claude Code runs;
   for `agy` it is the only place the signed-in account is told, so the ledger is kept there too).
2. Merge this into `~/.gemini/antigravity-cli/settings.json`, and change it here when it changes
   there:

   ```json
   {
     "statusLine": {
       "type": "command",
       "command": "%USERPROFILE%\\.gemini\\antigravity-cli\\statusline.exe"
     }
   }
   ```

   (`agy` runs `statusLine.command` through `cmd /c` on Windows, which expands `%USERPROFILE%`
   rather than `~` in an argument.)

**Codex's user settings** (the whole review's third model, 2026-12-17; what was found in
`reviews/whole-2026-12-17/02-codex-setup.md`):

1. Install it with OpenAI's standalone installer (it puts
   `%LOCALAPPDATA%\Programs\OpenAI\Codex\bin` on the user `PATH` and updates itself) and sign in
   with ChatGPT (`codex login`; `~/.codex/auth.json` is never copied).
2. Merge this into `~/.codex/config.toml`, and change it here when it changes there:

   ```toml
   model = "gpt-6.3-astra"
   model_reasoning_effort = "high"
   approval_policy = "on-request"
   approvals_reviewer = "auto_review"
   sandbox_mode = "workspace-write"

   [tui]
   status_line = ["model-with-reasoning", "context-used", "current-dir"]
   ```

   The middle three are Codex's *Approve for me* in every project (the owner, 12-19): it works in
   the sandbox, and what needs more goes to Codex's automatic review instead of to the owner.
   Codex has no command status line, so `statusline.exe` is not copied for it: the footer shows
   the same three things from Codex's own items, and Codex's transcripts name the account
   themselves. Left out, effort falls to Codex's default, below the house's.
3. Start `codex` once in house-style and in each project it works in, and trust the folder when
   it asks (Codex writes that to `config.toml` itself, a path of this device's).

`node tools/check-device.mjs` says whether a device is set up as these steps ask, changing nothing:
the programs listed above too, each on hand and at the version named (`--programs` checks them
alone, in seconds; the paired phone it does not check). What fails is set up as above. A value set on a device and not in the block is only noted.
`--apply` does what it can of that for both: it merges each settings block in (the block's value
in place of one that differs, every other setting kept), builds `tools/statusline` and copies it to
both places (removing the `statusline.js` it replaced), then checks the programs, the settings and the status line; the rest is the steps above.
Codex's block it checks and never merges: a change under `~/.codex` stays the owner's.

Nothing else under `~/.claude` moves: `~/.claude.json` and the transcripts are this device's own,
what is worth keeping from a session is in the repositories (rule 15), and what the claude.ai
account turns on comes with the sign-in (*Signed in on each device* above).

## Moving between devices

A switch starts from work pushed, never mid-session; the rest follows by itself. On the next
device the start-of-session check brings every clone of *The folders* up to date and says what
did not leave the last one.

**Nothing outside git moves** (the owner, 2026-12-05). The work is git's: what a next session
needs is committed, or made again from a commit (a build, a carry's copies, a probe's output),
so a session's scratch in `local/` stays behind with no loss. What the apps keep for the owner
is not the work and stays on its device: Manhwara's library (its reading comes back through
AniList), MacroManager's macros, Novara's sites; a test world or setting the work relies on is
committed. Should the owner want an app's own data on every device, that is the app's feature,
decided in its project. Then `node tools/check-device.mjs --programs` says whether this device
has what the projects run.
