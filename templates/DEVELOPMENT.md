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
     the machine. -->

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
  must find nothing. A result that is missing means "did not run", never "passed".
- **A test that builds its own input repeats its own mistakes.** A parser is checked against
  data of the real shape; a chain is proven end to end in the conditions it really runs in,
  not one half at a time with input written for it.
- **An old failure is told from a new one on the commit before the change**: check it out in
  a worktree on a short path (`git worktree add --detach <path> <commit>`) and run the same
  check there. A failure there too predates the change.
- **A fault the owner reports is a sample of its class.** A check is built for the whole
  class and run from then on, so the cases not yet seen are found too.

## Checking the concept

<!-- Only for a project with screens whose concept is a page in a browser; delete otherwise. -->

The prototype is checked in a real browser, in real time: start Chrome with
`--headless=new --remote-debugging-port=<port>` and drive it from a short Node script over the
DevTools protocol (Node has `WebSocket` and `fetch` built in, so no package is needed) —
`Runtime.evaluate` with `awaitPromise` runs a check inside the page and reads back any script
error, `Page.captureScreenshot` takes the picture. `--dump-dom` and `--virtual-time-budget` are
for still states only: under virtual time transitions and animation frames do not advance and a
reply from a server never arrives, and `--dump-dom` shows a script that failed to parse as an
empty page with no error. A check reads after it waits: each step clicks, waits, then reads and
takes the picture. Read before the wait, it reports the state from before the click, which looks
like the page not working. It paces its input as a person does: a pause between typing and
leaving the field or pressing Enter, a drag started where a finger would start it; input sent
all at once measures nothing. A check does what the owner will do with the change and reads what
that promises — the scroll kept after a click, the mark gone once an edit is undone, the next step
reached; no script error and a still picture show only that the page drew. A screenshot is read
into the session only where no number can say it, cropped to what is checked: each picture stays
in the context for the rest of the session, and a check that measures says it in one line.

## Traps that have cost time

<!-- One bullet per trap: the symptom as it appeared (it usually looks like something
     else), the actual cause, and the cure. Add as you go; an empty list at the start is
     fine, delete this comment and leave the heading. -->

## Publishing to GitHub

<!-- Only the repository's own rules: which branch, what is ignored, and the pre-push search
     for anything bound to one device, network or account. It runs over every document. -->

There is one branch, `main`. The repository is private (rule 4), and still none of its
documents says who decided something or when (dates and Round numbers in `STATUS.md`
excepted), and none holds a secret or anything bound to one device, network or account: the
work moves between several devices. Before pushing, search the staged files for a mail
address, a path on a drive or in a home folder, and a private network:

```
git diff --cached --name-only | tr '\n' '\0' | xargs -0 \
    grep -n -i -E "[a-z0-9._%+-]@[a-z0-9-]+\.[a-z]|(^|[^a-z])[a-z]:[\]|(^|[^a-z0-9.])/(users|home)/[a-z]|(^|[^0-9.])(10\.[0-9]+\.[0-9]+\.[0-9]+|172\.(1[6-9]|2[0-9]|3[01])\.[0-9]+\.|192\.168\.)"
```

The copyright holder's name in `LICENSE` and `README.md` is expected. **Match any drive, not
only `C:\Users`**: a narrower pattern once let a path through. The backslash is written `[\]`,
never doubled: a command typed into a Bash tool arrives with every doubled backslash halved, and
the doubled pattern then matched no path at all — which let a path off this machine through once
more.

Every commit message passes the commit-msg hook in `.githooks/` (the rules are in
`CLAUDE.md`, *Commits*). A fresh clone turns it on once with
`git config core.hooksPath .githooks`.
