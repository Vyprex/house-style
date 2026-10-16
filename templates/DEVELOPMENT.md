# <Project> — how to work on it

<!--
  What this file is: everything a session needs to build, test and run the project, and the
  traps that have already cost time. DURABLE — unlike STATUS.md § Now, which is rewritten
  every session, nothing here should have to be re-learned. Add to it whenever something
  costs you time. It is published with the code, so the manifest's comment rule applies
  (no who, no when, nothing private).

  On a fresh project keep the four sections below and fill only what is already known;
  delete a section that does not apply, and leave nothing but real content. Project-type
  sections are added as the project needs them: for an Android app, paste from
  DEVELOPMENT.android.md; for anything else, write the section when the first trap earns it.
  Strip every comment block and <placeholder> once the real content is in.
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

<!-- The exact commands, what "green" means (test counts, zero warnings), where the artifact
     lands, and any command that must NEVER be run with the reason. -->

```
<build command>
<test command>
```

## Traps that have cost time

<!-- One bullet per trap: the symptom as it appeared (it usually looks like something
     else), the actual cause, and the cure. Add as you go; an empty list at the start is
     fine, delete this comment and leave the heading. -->

## Publishing to GitHub

<!-- Only the repository's own rules: which branch, what is ignored, and the pre-push search
     for anything personal. Every document is published, so the check runs over all of them. -->

There is one branch, `main`. Every document is published, so none of them says who decided
something or when (dates and Round numbers in `STATUS.md` excepted) and none holds anything
personal. Before pushing, search the staged files for anything that identifies a person, a
machine or a network:

```
git diff --cached --name-only | tr '\n' '\0' | xargs -0 \
    grep -n -i -E "@gmail|C:\\\\|192\.168"
```

The copyright holder's name in `LICENSE` and `README.md` is expected. **Match any `C:\`, not
only `C:\Users`**: a narrower pattern once let a path through.
