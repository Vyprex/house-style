# <Project> — Status

<!--
  The MOVING doc: the state of work in three tenses. Volatile — touched most
  sessions. It ships with the code, so the manifest's comment philosophy applies to
  it: dates, Round numbers and plain intent are fine here, but nothing anyone said
  and nothing private.

  Now  — the current Round: what's being built, what's half-done, the exact next
         step, open questions. This is the session handoff — a fresh session reads
         it first, and it is rewritten at every checkpoint, before the context is
         cleared and when a Round ends. A field with nothing to say is dropped.
  Next — upcoming Rounds and the backlog, roughly ordered, nearest first.
  Done — completed Rounds, newest first, one line each, milestone-level. NOT a commit
         mirror — git is the commit-level history. Pre-STATUS history lives in git log.

  Standing truth — structure, rules, decisions — is in PROJECT_MANIFEST.md. This file
  is state, not truth.
-->

## Now

**Round:** <the current Round — its goal in one line; "none in flight" when nothing is.>
**Build:** <green or red, and the test count.>
**Done this session:** <what landed.>
**In flight:** <what's half-done; which files are open.>
**Exact next step:** <the one thing a fresh session does first.>
**Not yet confirmed by the owner:** <numbered: changes the owner has not yet tried on the real target.>
**Waiting on the owner:** <answers or checks only the owner can give.>
**Open questions:** <decisions not yet made that block or shape the next step. Empty is fine.>

---

## Next

<!-- Upcoming Rounds and backlog, nearest at top. Each: what, and why if not obvious.
     Promote an item into § Now when it becomes the current Round. On a project built
     from a plan or a spec, the plan lives here until it is built: when a Round builds a
     part, its rules and decisions graduate into PROJECT_MANIFEST.md in the same commit
     and the part leaves this section. -->

- <upcoming Round or backlog item — and its point, if not obvious>
- <item>

---

## Done

<!-- One line per completed Round, newest first, milestone-level. Commit-level detail
     stays in git; this is the "how far along" view. -->

- <Round N — what it delivered>
