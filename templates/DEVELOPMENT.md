# <Project> — how to work on it

<!--
  What this file is: everything a session needs to build, test and run the project, and the
  traps that have already cost time. DURABLE — unlike STATUS.md § Now, which is rewritten
  every session, nothing here should have to be re-learned. Add to it whenever something
  costs you time. It is committed with the code, so the manifest's comment rule applies
  (no who, no when, nothing bound to one device, no secret).

  On a fresh project keep the sections below and fill only what is already known; delete a
  section that does not apply, and leave nothing but real content. Blocks are pasted in
  where they apply: DEVELOPMENT.windows.md into every project developed on this machine,
  DEVELOPMENT.android.md into an Android app; for anything else, write the section when the
  first trap earns it. Strip every comment block and <placeholder> once the real content is
  in.
-->

---

## The machine

<!-- Toolchain and where it lives on this machine: the build JDK / interpreter, the SDK or
     runtime paths that a shell does not find on its own, the shell to use, line endings. Say
     HOW to find a path that costs time to guess, not the path itself when it identifies
     the machine. Where the ecosystem has a standard toolchain file (`rust-toolchain.toml`,
     Gradle toolchains, `.python-version`, `package.json` `engines`), commit it rather than
     naming the version only in prose. -->

| | |
|---|---|
| <toolchain> | <how a shell finds it> |
| Shell | <PowerShell / Git Bash> |

## Build and test

<!-- The exact commands, what "green" means (every test passing, zero warnings — not a
     count, which is stale by the next test), where the artifact lands, and any command
     that must NEVER be run with the reason. -->

```
<build command>
<test command>
```

## Testing practice

<!-- For any project with a test command or a measuring tool; delete it for one with
     neither. Add a project's own practice beneath these. -->

- **A new test is seen to fail.** Plant the fault it guards against, watch the test catch
  it, then take the fault out. A test that has never failed has not shown that it can.
  Take it out by undoing that one edit, or from a copy made before it — never with
  `git checkout -- <file>`, which throws away every uncommitted change in the file with it.
- **An instrument is checked before a plan rests on it.** A script, a simulator or a reading
  of a log runs first on a case whose answer is known, and once on the clean tree, where it
  must find nothing. A result that is missing means "did not run", never "passed". When a
  passing reading disagrees with what the owner sees, audit it against the full output or
  recorded frames before asking the owner to describe it.
- **A test that builds its own input repeats its own mistakes.** A parser is checked against
  data of the real shape; a chain is proven end to end in the conditions it really runs in,
  not one half at a time with input written for it.
- **A flaky test is a real bug until proved otherwise:** read its run time and state before
  blaming the machine — a duration matching a wait or timeout signals a race or uncancellable
  block.
- **Judge speed and optimizations on normal use.** Keep a mechanism only while normal-use
  readings prove its gain; stress runs diagnose, never judge.
- **Take timing readings cleanly:** alternate A/B runs (`A, B, A, B`) with free memory logged
  and instrumentation cost checked; run normal-use baselines under everyday load.
- **An old failure is told from a new one on the commit before the change**: check it out in
  a worktree on a short path (`git worktree add --detach <path> <commit>`) and run the same
  check there. A failure there too predates the change.
- **A fault the owner reports is a sample of its class.** A check is built for the whole
  class and run from then on, so the cases not yet seen are found too.
- **A new diff-only check runs once over existing tracked files when introduced**, so
  pre-existing violations are not left hidden until a later edit.

## Checking the concept

<!-- Only for a project with screens; delete otherwise. -->

The prototype is opened by one command: <the command>. A page that loads the kit is served by
the kit copy's own `tools/serve.mjs` (which serves the folder holding the copy; a browser
refuses the kit's modules from a file), given port `0` for a free one, and opened at the
address it prints, `/index.html`, in the desktop browser; a prototype that is built first is
built and opened from its built page. The session starts it for the owner on a fixed port, as a
tray icon started through Windows (*The shells on this machine*), never as its own background
task, and gives the address.

The prototype is checked in a real browser, in real time: for repeatable Web UI regression
suites, use Playwright (semantic locators, auto-waiting, isolated browser contexts with no
leaked temp profiles, installed Chrome/Brave, and `context.newCDPSession(page)` when raw CDP
telemetry is needed); keep ad-hoc Node CDP scripts (`--headless=new --remote-debugging-port=<port>`
with built-in `WebSocket` and `fetch`, `Runtime.evaluate` with `awaitPromise`,
`Page.captureScreenshot`) for one-off checks and specialized perf probes. Pass absolute
Windows paths for `CHROME` and `--user-data-dir` via one shared helper that deletes temp
profiles on exit (retrying past Windows helper locks), and keep automated windows unoccluded
(`--disable-backgrounding-occluded-windows`). `--dump-dom` and `--virtual-time-budget` are
for still states only: under virtual time transitions and animation frames do not advance and a
reply from a server never arrives, and `--dump-dom` shows a script that failed to parse as an
empty page with no error. A check reads after it waits: each step clicks, waits, then reads and
takes the picture. Read before the wait, it reports the state from before the click, which looks
like the page not working. It paces its input as a person does: a pause between typing and
leaving the field or pressing Enter, a drag started where a finger would start it; input sent
all at once measures nothing. A check does what the owner will do with the change and reads what
that promises — the scroll kept after a click, the mark gone once an edit is undone, the next step
reached; no script error and a still picture show only that the page drew. Before asking the owner
to check a backend change on screen, confirm that screen reads the live API rather than prototype
data. A screenshot is read
into the session only where no number can say it, cropped to what is checked: each picture stays
in the context for the rest of the session, and a check that measures says it in one line.

## Traps that have cost time

<!-- One bullet per trap: the symptom as it appeared (it usually looks like something
     else), the actual cause, and the cure. Add as you go; an empty list at the start is
     fine, delete this comment and leave the heading. -->

## Publishing to GitHub

<!-- Only the repository's own rules: which branch, what is ignored, and what this project's
     .githooks/accepted lets through, and why. -->

There is one branch, `main`. The repository is private (rule 4), and still none of its
documents says who decided something or when (dates and Round numbers in `STATUS.md`
excepted), and none holds a secret or anything bound to one device, network or account: the
work moves between several devices.

Every commit passes the two hooks in `.githooks/` (`AGENTS.md`, *Commits*). The pre-commit
hook searches every added line for a mail address, a path on a drive or in a home folder, a
private network, an adb serial and a token's value, refuses a file over 1 MB and `AGENTS.md`
over 24,000 bytes, and measures a staged `STATUS.md` against its budget; it names the file and
line of a hit and never prints
the hit itself. What this project accepts beyond that is listed in `.githooks/accepted`, each
line under a comment saying why — a pattern of its own to search for as well (`find`), a text
that is meant (`text`), a file that plants these very texts (`skip`), a large file the work
needs (`large`). A fresh clone turns the hooks on once with
`git config core.hooksPath .githooks`.
