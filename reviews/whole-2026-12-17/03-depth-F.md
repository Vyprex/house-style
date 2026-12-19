# Area F — Code the projects have in common

Opus 5.5, turn 8, 12-19. Serves S14, S2 and D14. I wrote Opus 1–3 (Opus 2 merges shared code), and
Manhwara is largely Claude's work, so check my wording for a lean to either.
*Read* = code at the heads below, commit bodies, counts. Causes and verdicts are *inferred* unless marked.
Heads: Agora `9f02487`, Manhwara `8d2ab7e`, Novara `2872205`, Prospera `d1cd8e7`, Sonora `e60d8cf`,
Ventura `b1fe25f`, Vocara `316c557`. Uses C (checked) and D (*unchecked*).

**In short:** the only code the projects really share is the look of the three Compose apps, and it is
shared by copying. Elsewhere they share problems, not code. For those, a rule with one test case fits
better than a library of our own.

## Findings

**F1. Code repeated between projects is the Compose look and almost nothing else.** *Read:* I compared
every tracked code file of the seven projects (kit, hooks and recordings left out) for runs of five equal
lines, imports and comments ignored. 34 pairs of files matched. 12 are Gradle build files and 3 an HTML
head or one data-access file. The other 19 are the Compose apps' slider, colour picker, theme, theme
screen, settings rows and Animations screen, with their tests. Nothing matched in requests, storage,
queues, servers or statistics. The heaviest:

| Part | Where | Since the copy |
|---|---|---|
| `SettingSlider.kt` | Sonora → Ventura | 119 lines differ. One commit in Ventura, the copy itself |
| Colour picker | Sonora's `ThemeScreen.kt` → Ventura's `ColorPicker.kt` and Prospera's `ThemeScreen.kt` | one commit in each copy |
| `AppTheme.kt` | Sonora → Prospera, parts in Ventura | D4 |

No copy has needed a mend since, so copying has cost little so far. The apps have also stood still
since 11-06, so this was not tested. *Serves:* S2, S14. *Wrong if:* a looser comparison (renamed
names, other languages) finds shared logic. Mine sees only equal lines.

**F2. The same mistake, a screen's first frame drawn from what is not yet true, was mended in four
projects.** *Read:*
- Sonora `90d784c`: the Bookmarks list at its old place, then a jump to the end.
- Prospera `5fdecb3`: "Edit booking", then "To assign".
- Ventura `5634651`, `9de46bf`: the dot at a cached spot until a newer fix came.
- Manhwara `84a7cb0`: Home now keeps Continue reading's place from the first paint.

Agora's rebuilt screens (C1) are near it. The causes differ: an effect that runs after drawing, a title taken from
data still loading, a cached position, a late answer. So there is no code to share. What is the same
is how to see it: open the screen, and compare its first frames with the settled one. *Serves:* S14,
S4, D5. *Wrong if:* the four were wishes, not faults. The first two commits describe faults.

**F3. How to treat a site that says "slow down" was learnt separately, at least twice.** *Read:*
- Novara `f77d8f8` (08-25): each job had its own limiter, so the first request of each went out
  unpaced. Now one client serves all.
- Ventura `0857125` (09-25): a 429 was counted as a failure and given up on. Now it waits its turn. The
  whole client went a day later (`2eab6b6`).
- Manhwara has two of its own: `SiteGate.kt` (410 lines: a line of waiting requests, pauses, one probe)
  and `Anilist.kt` (a 429 stops every call until `Retry-After`).
- Prospera's two (`HttpTransport.kt`, `JustEtfQuotes.kt`) set timeouts. I looked no further there.

The rule is the same: one limiter per site for all callers, a refusal is a wait and not a failure,
`Retry-After` is obeyed. The code is not: Python and Kotlin, a site that blocks browsers against an API with
a published limit. Sharing it would tie an idle app to the most delicate part of Manhwara. A rule of
three lines with one test case (answer 429 once, expect one wait and no error) would carry it.
*Serves:* S2, S14. *Wrong if:* a third Kotlin app needs a paced client. Then `SiteGate` is worth a look.

**F4. Two web apps run a server on the PC. One guards it, the other does not.** *Read:* Manhwara's
`Server.kt` refuses any `Host` but its own `localhost:port`, any call from another site, and any
without the run's secret. Novara's `server/app.py` and `routes.py` listen on 127.0.0.1 by default but hold no
check of host, origin or secret, over 14 routes that change something, among them `DELETE /cache` and
`POST /export`. *Inferred, not tried:* a web page open in the same browser could press its pause or
cancel, and one that makes its own name point at 127.0.0.1 could reach the rest. At stake are cached chapters and a running job, no
account. Sonora's listening server is meant for other devices and asks for a code in the address. Agora
will need such a guard most, as it will start CLIs. *Serves:* S2, S14, S4. The knowledge sits in one
project with no way to the others. *Wrong if:* a request with a foreign `Host` is refused by the running app.

**F5. Typed text lost on leaving the app came back inside one project, not across them.** *Read:*
Prospera mended it for the login form (`a9da3d7`, 10-16) and, after the owner met it, for the account and category editors
(`374a0bc`, 11-03). The second had a new cause: the draft store existed, but its type was
inferred as `Unit`, so it kept nothing. Its lock throws screens away, which the other two apps do
not have. They keep state in their own ways (`rememberSaveable` on 22 lines in Ventura, 6 in
Prospera, 2 in Sonora, which uses 13 view models). One case, *type, leave, return*, per editor would have caught
it. *Serves:* S14, S4. *Wrong if:* `older` transcripts show the same loss in Sonora or Ventura.

**F6. Two download queues and two backups look alike and should stay apart.** *Read:* Novara's `jobs.py`
(400 lines) and Manhwara's `Downloads.kt` (780) both pause, resume and wait out a refusal. Novara writes one book per job.
Manhwara keeps a queue in its database, with a disk limit, a chosen folder and locked chapters. Prospera
writes an encrypted copy of its ledger, Ventura a zip with photos and a safety copy. Both store the
database version with it. What is common is small, and the
difference is the point of each. Sonora has no backup of its own and leaves it to Android
(`allowBackup="true"`, off in the other two): for I. *Serves:* S2. *Wrong if:* I finds the same
fault in both restores.

**F7. Most Compose screens are plain. They hold little over half of the screen code.** *Read:* files
named `*Screen.kt` with no drawing or gesture code of their own:

| | Plain | With own drawing or gestures |
|---|---|---|
| Prospera | 15 files, 3,192 lines | 2, 845 lines (Overview, Theme) |
| Sonora | 9, 3,131 | 5, 3,446 (Reader, Library, Entry, Onboarding, Theme) |
| Ventura | 13, 1,783 | 2, 1,456 (Map, Look) |
| **All** | **37 of 46, 8,106 of 13,853 lines (59%)** | 9, 5,747 |

This is a ceiling for *plain*. Prospera's recurring payments and bank screens count as plain, and
their work is in rules, not layout. Large parts in files not named so are left out (Prospera's `Booking.kt`,
1,104). The web apps, by name and not by reading: of Manhwara's ten pages five are lists or settings
(Settings, request log, Sync, Downloads, Updates), four are picture grids and one is the reader. Agora's
Settings and first run are plain, its three large screens are not. Novara is one page with a form and a list.
Each Compose app already has its own rows (Prospera's `Kit.kt` 553 lines, Ventura's `SettingsUi.kt` 133,
Sonora's `CommonUi.kt` 114). *Serves:* D14, D2, S14. *Wrong if:* a
count by dialogs and states, not files, turns it round.

**F8. The parts promised for later led to copies, and the Android one weighs most.** *Read:* with C7:
the prototype bar (three forms), the field of several lines and the code block (Agora built both), icons
(Agora drew two). `kit/android/` is deferred, and F1's copies are what stands in its place. On the owner's lead:
of the four faults C7 found with the controls, three were about *where* they show (under
the bar, over Send, in the real app) and one about controls without effect. A paragraph covers all
four: outside the measured page, never in the build, only controls that do something. A shared frame
could hold the first two by itself, but what the bars switch is most of the code and differs by app.
*Serves:* S2, S14, D2. *Wrong if:* the owner's trouble is the different looks themselves. Then only a shared frame helps.

**F9. The largest files grew almost without a break, and the one health pass did not turn that.** *Read:* lines at
intervals of twelve commits: Agora `agora.css` 934 → 10,808 in 15 days, Manhwara `appLibrary.ts` 167 → 2,352,
`Reader.tsx` 344 → 1,281, Sonora `PlaybackSession.kt` 704 → 1,739, Ventura `MapScreen.kt` 187 → 1,195. Agora's
`session-view.js` shrank once by some 300 lines. From Manhwara's health commit
(`2d2f26c`, 12-02) to its head, `appLibrary.ts` went 2,284 → 2,352, `Reader.tsx` 1,204 → 1,281 and
`Api.kt` 1,495 → 1,567. Growth is not decay: features came too, and no fault here is traced to a file's
size. *Serves:* D14, S4. *Wrong if:* I shows that faults gather in these files. Then size is a cause.

**F10. What nothing above names (S14): a lesson in one project has no road to the others.** F2 to F4
are lessons about behaviour. The kit carries looks, `LESSONS.md` takes only what is general, and
its road is a carry. F4's guard shows the gap: Manhwara knew, Novara was never asked. A
short list of such cases (*first frame*, *429*, *local server*, *type, leave, return*), read when a
project gains that kind of part, is a candidate. It would be four cases, not a library. *Wrong if:* J finds these
in `LESSONS.md` or a template, and they were read.

## D14 and S2 compared (*inferred*)

| | For | Against |
|---|---|---|
| **Today** (rule 5, `HEALTH.md`, copying) | The copies have cost no mends (F1). The projects differ where it matters (F6) | The large files keep growing (F9), one pass in seven projects, lessons stay where they were learnt (F10) |
| **Own less code** (Opus 1 and 3) | Fits F3 and F6: nothing shared means nothing to keep up | Whether a library does the pacing or the backup was not looked up. The largest files are the apps' own matter, which no library takes over (reader, map, session view) |
| **Screens as data** (Codex C) | 37 of 46 Compose screens are plain (F7), and four kinds of app repeat the same settings rows | The apps already have short rows of their own, so little is left to save. The faults sit in behaviour (F2, F5), which a description does not reach. Two stacks need two builders |
| **Merge what is shared** (Opus 2, Neon B) | One real case: the Compose look, three apps, a few hundred lines (F1, F8) | Nothing else to merge. These apps stand still, so it pays only once they move again |

**What the evidence says.** For S2: outside the interface *nothing is worth sharing as code today*. For D14: F9
cannot decide whether growth does harm. I's count of returned defects can. SlopCodeBench was not opened by me, as
the dispatch gives it to this file's checker.

## What could not be seen

- Logic that is the same but written differently. My search finds equal lines only, and the pairs in F2 to
  F6 come from commit subjects and names I searched for. Others may exist, Vocara's above all, which
  I hardly read (Rust, sound, no second project like it).
- F4 was read, not tried: nothing was started in a project.
- Agora's and Novara's handling of slow or missing answers against Manhwara's new note (`1d01cda`,
  `7039c18`). Agora has no live answers yet, so the comparison comes too early.
- The web screens were sorted by name, and the Compose ones by a search for drawing code.
- The `older` sessions of the Compose apps (aggregates only), so F2 and F5 rest on commits.
- What any of it cost in hours.
