# <Project> — Status

<!--
  The MOVING doc: the state of work in three tenses. Volatile — touched most
  sessions. It ships with the code, so the manifest's comment philosophy applies to
  it: dates, Round numbers and plain intent are fine here, but nothing anyone said
  and nothing bound to one device.

  Now  — the current Round: what's being built, what's half-done, the exact next
         step, open questions. This is the session handoff — a fresh session reads
         it first, and it is rewritten at every checkpoint, before the context is
         cleared and when a Round ends. A field with nothing to say is dropped. It
         holds only the Round in flight: when the owner closes a Round, what they
         did not try moves to § Next (rule 9).
  Next — upcoming Rounds and the backlog, roughly ordered, nearest first.
  Done — completed Rounds, newest first, one short entry each (at most 3 lines),
         milestone-level, written
         when the owner closes the Round. NOT a commit mirror — git is the
         commit-level history. Pre-STATUS history lives in git log.

  Standing truth — structure, rules, decisions — is in PROJECT_MANIFEST.md. This file
  is state, not truth.

  Git is the archive: every word deleted here stays in the history, so a text that has
  done its work is deleted, not kept in case. Each kind has its home and its end: a
  decision goes to the manifest when it is made and leaves this file then; a measurement
  or a concept lives with its plan in § Next and goes when the plan is built (its result
  is in the manifest and the commit); a Round closed is one entry in § Done; the handover
  in § Now is replaced at each checkpoint, never added to; a finished item is deleted,
  never struck through. The pre-commit hook holds the budget: § Now at most 80 lines,
  each § Done entry at most 3, a line over 100 characters counting once for every 100
  begun. § Next has no budget — a plan for a coming Round may be long — but ends as said.
-->

## Now

**Round:** <the current Round — its goal in one line; "none in flight" when nothing is.>
**Build:** <green or red, and the test count.>
**Done this session:** <what landed in this session only; what an earlier session did is in § Done or in git.>
**In flight:** <what's half-done; which files are open.>
**Left on disk:** <what a later step needs that rule 4 keeps out of git — the app's own state on a device, a build — and where, as a kind; usually nothing.>
**Exact next step:** <the one thing a fresh session does first.>
**Not yet confirmed by the owner:** <numbered: what of this Round the owner has not yet tried on the real target — and, beside an item confirmed only in part, what the confirmation did not show.>
**Waiting on the owner:** <answers or checks only the owner can give.>
**Open questions:** <decisions not yet made that block or shape the next step. Empty is fine.>

---

## Next

<!-- Upcoming Rounds and backlog, nearest at top. Each: what, and why if not obvious.
     Only what the owner asked for or a Round found: an empty § Next beats an invented
     one. Promote an item into § Now when it becomes the current Round. On a project built
     from a plan or a spec, the plan lives here until it is built and changes only on the
     owner's word: when a Round builds a part, its rules and decisions graduate into
     PROJECT_MANIFEST.md in the same commit, and when the owner closes the Round the part
     leaves this section — no "built, see § Done" stub stays behind. What a closed Round
     left untried waits here as a named check: what to try, and what it waits for. -->

- <upcoming Round or backlog item — and its point, if not obvious>
- <item>

---

## Done

<!-- One entry of at most 3 lines per completed Round, newest first, milestone-level: what
     it delivered, not how — the how is in the manifest and git. Commit-level detail
     stays in git; this is the "how far along" view. A Round the owner agrees piece by
     piece (a concept, screen by screen) gets its heading here at the first piece agreed,
     and a line beneath it for each piece on the owner's word (rule 9). -->

- <Round N — what it delivered>
