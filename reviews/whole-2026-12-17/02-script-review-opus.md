# Stage 2c — Opus 5.5's review of Neon's scripts (`02-script-review-opus.md`)

Turn 2 of 2c, 2026-12-17. Reviewed: `scripts/owner-kinds.mjs`, `git-histories.mjs`,
`transcripts-agy.mjs`, `checks-and-gates.mjs` and their tests, as committed in 1aa7549.
Blocking points only (`00-process.md`, *Anti-loop* 3); notes after them are Neon's to take or leave.

**Run:** each `*.test.mjs` with `node --test`: 9 tests, 9 pass. Each script dry-run with `--stdout`
on this device (`newer`): `git-histories` 3,636 commits over 8 repositories in 4 s;
`transcripts-agy` 330 conversations (307 house) in 1 s; `checks-and-gates` in 0.4 s. All three
outputs grepped for drive letters, home folders and the account: none.

**Cleared:** `owner-kinds.mjs` and `transcripts-agy.mjs` (its owner messages, 592, agree with
`history.jsonl`'s 596 house prompts). `git-histories.mjs` and `checks-and-gates.mjs` are cleared
once B1 and B2 are mended.

## Blocking

**B1 — `git-histories.mjs`: `fixesAfterDelivery` counts nearly every fix (unmet purpose).** It
feeds the baseline *mistakes the owner caught after a delivery* (`02-inventory.md` § 6, script 2).
A commit is delivery-like when it is not a fix and touches `STATUS.md`, is a carry, or its subject
says *add*, *build*, *implement* and the like (`DELIVERY_MSG_RE`, `isDeliveryLike`). `STATUS.md`
alone is touched by 82–97% of the commits (house-style 82.4%, Agora 97.3%, Manhwara 90.3%), so
almost every fix has a "delivery" within three commits. Dry run: 169 of 186 fix commits counted
(house-style 69 of 75, Agora 18 of 18, Manhwara 56 of 60). The number restates `fixCommits` and
tells nothing about delivery. *Mend, one way:* take as a delivery only what closes something the
owner receives — a round or part closed, a tag, a carry closed (the project's own words for these
differ; Agora's and Manhwara's round subjects can be read for them) — and add to the test a fix
after an ordinary commit that must **not** count.

**B2 — both `git-histories.mjs` and `checks-and-gates.mjs`: `commitsWithLowMemoryOrTimeout` counts
every "not run" (wrong fact).** `LOW_MEM_RE` matches `not run` and `did not run`, which the house
writes for any fault that did not run (an untouched suite, a fault not planted). Over house-style's
history: 73 commits with fault numbers match it, 41 when only *low memory*, *out of time*, *timed
out*, *killed by* and *GB free* are taken. The metric feeds *low-memory reruns* (S7 baseline);
as named it overstates them by ~78%. *Mend:* narrow the expression to those words, or keep both
counts under two names.

## Notes (not blocking)

1. `runsCounted` takes the 98 `0 ran, 0 caught` lines of commits that touched no kit (house-style 455
   runs, 102 with nothing run, per `checks-and-gates`' `runsByScale`). A count of runs with
   something run would read better beside it.
2. Project commits restate house-style's runs when they carry its hooks (Novara's messages hold
   house-style's `4 ran`, `28 ran`, `11 ran`, `8 ran`): the five H0 projects each show the same
   5 runs, 68 faults. `totals.faultsTotalRan` counts those ~340 twice. Counting fault runs in
   house-style alone would avoid it.
3. `owner-kinds.mjs`' `classifyWorkspace` sends Claude Code's `C--Coding-Specs` (spec writing for
   the house projects) and `C--Coding` (sessions opened at the root) to `non_house`, and a
   subfolder slug such as `…-Projects-Agora-ui` to `other`. `transcripts-claude.mjs` keeps `Specs`
   as its own house bucket and reports the root apart; `agy` may want the same.
4. 289 of `agy`'s 592 house owner messages are short approvals (`go`, `continue`): `go` is the
   review's own dispatch word since 12-17. The Stage 3 blind sample of the rubric is where that
   is weighed; nothing to change now.
