# Area I — Quality at creation, and getting back

Opus 5.5, turn 12, 12-19. Serves S4 and D13. **My own work:** Manhwara is largely Claude's, both the code
the health pass found fault with and most of what came after. The pass itself was `agy`'s (Top-up A
joins its commits to `agy` sessions). I also wrote Opus 3, which asks for a backup before an update.
Check my wording for a lean to either.
*Read* = code, commits, documents and counts at the heads below. Causes and verdicts are *inferred*
unless marked. No build, test or app was run. Uses B, C, F (checked) and D (*unchecked*).
Heads: Agora `9f02487`, Manhwara `8d2ab7e`, Novara `2872205`, Prospera `d1cd8e7`, Sonora `e60d8cf`,
Ventura `b1fe25f`, Vocara `316c557`.

**In short:** what the health pass put under a check has stayed mended. What it only cleaned up came
back within two weeks. On getting back, one app of seven has a test that restores a whole backup, and no
app has had a restore confirmed on the owner's own phone. Sonora, whose library was erased once, has no
backup of its own.

## Findings

**I1. Sonora's library has no backup that anyone has tried, and it has been lost before.** *Read:*
`DEVELOPMENT.md:53` says a test task erased the whole library on 08-15. It holds progress, bookmarks and the
owner's rules (about 49,000 pages of progress, `:115`). The app has no export or restore. Android's own
backup is on (`AndroidManifest.xml:47`), but both rule files are the untouched samples, and no document
says what it saves or that it was ever restored. *Inferred:* if the books count towards it, it may
pass the size Android allows, and then nothing is saved (from memory; neither was looked up). Since 08-15 three
things guard it: a ban on the task, one signing key for both PCs, and each schema change tried on a copy
of the real data. They guard against our mistakes, not a lost or broken phone. *Serves:* D13.
*Wrong if:* a restore was done and not written down, or the owner keeps copies.

**I2. Two apps can restore a backup. Neither restore was confirmed on the phone.** *Read:*
- **Prospera:** `BackupRoundTripTest` writes a ledger, seals it, opens it under another key and compares
  rows, counters, trigger and index. It also refuses a broken one and leaves no file. Run by hand on the
  emulator. The restore on the phone has waited for the owner since 11-03 (`STATUS.md:63`).
- **Ventura:** tests cover the backup's description and file names only (`BackupFormatTest`). Unpacking,
  the integrity check and the swap at the next start have no test. The round was *accepted without the
  owner's own check* (`STATUS.md:394`), and a restore killed midway was *not exercised* (`:194`).
  The code itself is careful: it keeps a copy of what it replaces.

*Serves:* D13. *Wrong if:* a later session records a restore on either phone. I found none.

**I3. The build before cannot open the data after a schema change, in any of the four database apps, and
none says so.** *Read:* Prospera (22 versions), Sonora (21) and Ventura (24) give Room forward migrations
only, and no fallback. Manhwara's desktop acts only if the file is *older* (`Database.kt:139`).
*Inferred:* the three phone apps would stop at the start with the data untouched. Manhwara's older
program would open the newer file without a word, and could write to it. So going back means the old build
**and** a copy of the data from before. Nothing makes that copy at an update. Prospera and Ventura can
make a backup by hand, and refuse one from a newer version. No project has a Git tag, and the version code
was raised in Ventura alone, so *the last working build* is whichever commit someone remembers.
*Serves:* D13. *Wrong if:* an old build is tried on a newer file and opens it properly.

**I4. Forward is well guarded, mostly by hand.** *Read:* Manhwara runs its migrations in the everyday build
(from versions 1, 23 and 24 of 28, `MigrationTest`, `DatabaseTest`). Prospera tests eight of its 21 earlier
versions, by hand on the emulator. Sonora and Ventura have no migration test. Both rely on a written
step: run it on a copy of the owner's real database first. Sonora does not even keep its old schemas
(`exportSchema = false`), so a test cannot be added afterwards without digging them out of Git. I found no
commit that mends data lost by an update, so the written step has held, or nothing was noticed.
*Serves:* D13, S7. *Wrong if:* such a commit exists under words I did not search.

**I5. What got a check stayed mended. What was only cleaned came back.** *Read*, counted the same way at
three commits: before the pass (`2c24799`), after it (`525767b`) and now, 423 commits later.

| Finding | Before | After | Now | Check added? |
|---|---|---|---|---|
| Prototype code importing the app's | 2 imports | 0 | 0 | yes |
| Compiler and lint warnings | not failing | 0 | 0 | yes |
| Browser tests | 0 | 13 | 128 | yes, part of `npm test` |
| Exports nobody uses | 4 | 0 | 0 | no (`knip` declined) |
| Check scripts nothing names | 49 | 1 | **38** | no |
| App files importing from `proto/` | 25 | 25 | **29** | no, put off |
| Copies of the short-title and status-name helpers | 12 | 12 | 11 | no, put off "until H5" |

H5 to H8 were since carried, and the helpers are still there. The dead exports are the one counterexample:
no check, and none returned. *Serves:* S4, S6. *Wrong if:* the 38 are in use from a session's command
line. Some may be, but 37 of them were added after the pass.

**I6. Most of what it found was there because nothing asked for it when the code was written.** *Read*, dated with
`git log -S`:

| Kind of defect | First written | What would have stopped it then |
|---|---|---|
| Warnings, lint and Node version not enforced | project start | the scaffold: one setting each |
| A check that always reported success (`undefined-names.sh`) | 11-28 | seeing it fail once |
| Prototype importing the app | 11-14, 11-18 | an import test, as now |
| No browser tests for ten screens | 11-02 on | the scaffold, with the first screen |
| Failures not shown: a logout that failed said it had worked, a refused login hand-over was dropped | 11-14 on | a test where the call fails. A linter sees only empty `catch` blocks |
| Three HTTP clients never closed | 11-13, 11-14 | review. No usual tool sees it |
| Own database driver, picture fetcher and login hand-over untested | 11-13 on | review, or a test asked for with the code |
| Dead exports | 11-02 to 12-01 | an unused-export check |
| Dead check scripts | 11-14 on | deleting them as their round closes |
| Same helper in several screens | 11-03 on | a search before writing. Text rules did not do it |

Of ten kinds, four fall to the scaffold or a plain tool, three to a habit at the moment of writing, three to
a reader or a test of the failing case. The rule on shared behaviour reached Manhwara only on 12-01, the day before the pass, so most
of these broke no rule then in force. *Serves:* S4, S1. *Wrong if:* the other apps' first pass finds
other kinds. One pass in one app is thin.

**I7. `HEALTH.md` does not look where the owner finds faults.** *Read:* its seven lenses cover duplicates,
logging, dead weight, boundaries, tests, build checks and invariants. None covers look, stillness, wrong
behaviour, data safety or security. Ten days later the interface re-audit found 4 faults and 16 groups
of home-made parts in the same app (`reviews/manhwara-reaudit-2026-12-12/sorted.md`), none from the pass.
B's owner-found faults are of these other kinds too, as are F4's unguarded server and D13's whole subject.
The pass was cheap for what it did: six work commits in under two hours, one confirmation by the owner.
*Serves:* S4. *Wrong if:* a lens is shown to reach one of B's faults.

**I8. Of the 58 recovery pointers, 22 concern stored data, and 1 test file restores a backup.** *Read*, all 58:

| App | Pointers | About stored data | What they show |
|---|---|---|---|
| Prospera | 7 | 7 | the restore (I2), migrations, the sealed file |
| Sonora | 8 | 7 | what an old row means to a new build. One also covers a *newer* value met by an older build |
| Novara | 6 | 4 | saved rules read back, an old profile brought up to date |
| Manhwara | 15 | 2 | two migration tests. A third holds a failed write, not a return |
| Ventura | 3 | 1 | the backup's description |
| Vocara | 3 | 1 | an unreadable settings file is set aside, never overwritten |
| Agora | 16 | 0 | Undo buttons, and a made-up session title containing "upgrades" |

So the count says little about safety: Agora has the most pointers and no data yet. *Serves:* D13.

**I9. What cannot be made again, and where it stands.**

| App | Cannot be made again | Restore | Forward |
|---|---|---|---|
| Prospera | the ledger | tested on the emulator, not on the phone | 8 versions tested |
| Ventura | trips, explored map, pins, photos | built, barely tested | by hand |
| Sonora | progress, bookmarks, rules | none of its own | by hand |
| Manhwara | what AniList does not hold: settings, unlinked series | none, by decision (manifest `:718`) | tested in the build |
| Novara, Vocara | little: profiles, a few settings | none | old files read and tested |
| Agora | nothing yet. Its rules already ask for a copy before it touches the owner's real folders (`AGENTS.md:261`) | — | — |

## What any routine in `HEALTH.md`'s place must do

Candidates, none chosen. Each follows from a finding above.

1. **End every finding in a check, or say why none is worth it** (I5). What was only cleaned came back.
2. **Count the same things before, after and at the next pass**, so a return is seen. Nobody had counted.
3. **Put what is missing from the start into the scaffold**, so a pass need not find it in the next app (I6).
4. **Try the failing case** of each call that can lose or hide something (I6).
5. **Cover what the owner meets and what cannot be made again** (I7, I9): a restore done once for real, and
   the way back named.
6. **Give what is put off a date or a trigger that fires.** "Until H5" passed without a look (I5).
7. **Run small and often enough to see 38 scripts as 5**, or have a script clear itself when its round closes.

## The designs and today

**D13, for a kept build and a fitting backup, with a rehearsed restore (Codex).** For: I1, I2 and I3 are
exactly this gap, and a build alone does not help once the data has moved on. Against: no loss by an update
was found in four months. The one known loss came from a test task, which a backup would have softened and
the ban now stops. Rehearsing every time costs the owner a moment at the phone, which is where I2's
check has waited six weeks.
**For a backup before an update (Opus 3).** For: cheapest answer to I3, and both phone apps that have a
backup could make one themselves. Against: without a tried restore it is a hope (I1).
**For today's way, each project on its own.** For: the two most careful pieces of work, Prospera's test and
Ventura's swap, came from it, as did Manhwara's reasoned decision to have none. The shared Android text
already carries the forward step. Against: that text says nothing of going back, so Sonora fell through.
**What it decides:** the gap is in going back, not forward, and it differs by app. It needs a stated
answer per app more than a shared mechanism. The evidence cannot say how likely a loss is.

**S4.** Checks at creation beat a later pass wherever a check was possible (I5, I6). For the rest the evidence
does not decide between a reader and a test. K and D6 carry that on.

## What could not be seen

- Whether the new checks caught real slips while work was going on. Claude's transcripts since 12-02 hold
  boundary faults (an import cycle, a browser tooltip, console calls), but planted ones are mixed in.
- Whether Android's backup of Sonora works, or how large it is. Needs the phone.
- Whether the owner keeps copies of their own, or made a backup in Prospera or Ventura lately.
- What a pass finds in the six other apps. None has had one.
- An old build opened on newer data. Read from the code, not tried: no build was allowed.
