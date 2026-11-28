# The review before the carry — step 1, the whole picture

Measured on 2026-11-28, on the newer device, over the time since **Last collected** (2026-11-05
12:19). The older device's figures (§ Now) are not here: they need that device's transcripts.
The scripts that took the measures ran once and are not kept; each figure names what it was
measured from.

## Where the time and the tokens went

`node tools/session-time.mjs 2026-11-05`: 361 sessions, 380 hours of wall clock.

| | hours |
|---|---|
| the owner away, or reading (to their next message) | 198 |
| **fault runs**: waiting on one (94) and running one in the foreground (13) | **107** |
| the model thinking and writing | 43 |
| the suites and checks | 12 |
| everything else (shell, edits, git, pictures, servers) | 20 |

The 94 hours of waiting came from the transcripts, sorting each wait by what was being watched
when it ended: a Monitor on a fault run (72 h) or a fault run started in the background (22 h).
`session-time.mjs` reports 35 h of it as fault runs and 64 h as "other shell", because it does
not see a Monitor. Fault runs took **2½ times** the model's own working time.

`node tools/sessions.mjs`: **house-style's 360 sessions cost 420M** input-token equivalents and
**Manhwara's 368 cost 364M**. The repository that serves the projects cost more than the project
it serves. Of house-style's cost, rereading what a session added is 31% and its opening 27%. Of
what a session adds, shell reads are 44%.

## Where the commits went

House-style's 839 commits since the collection, by the files they touch:

| | commits |
|---|---|
| only STATUS, LESSONS or reviews/ | 491 (59%) |
| the kit or `INTERFACE.md` | 298 |
| hooks, tests of the hooks, tools | 26 |
| templates and prompts, which the projects actually take | 22 |

683 commits touch `STATUS.md`. The kit's work was H3 to H7: five tags in three weeks (H6 tagged,
H7 still open). **Manhwara, the one project on the kit, is at H0**, and no other project has
taken any of them. H1–H7 have not reached any app.

## What the kit's assurance costs and catches

- Sizes in git: the kit's code is 598 KB, its suites 986 KB, the fault list (`faults.mjs`,
  1,504 faults) 430 KB, the configurator 231 KB and the measures 230 KB. That is 2.4 bytes of
  tests and faults for every byte of code.
- Across the 225 runs whose numbers the commit messages give: 7,075 faults ran, 7,019 were
  caught and 33 missed (some runs are told in two commits). 23 runs had a miss.
- Of the 15 commits with a miss whose messages were read, most of the misses were a weak check
  on that change's own new code. One was a real bug (a part found and clicked with the pointer
  went nowhere, f9fa42e). Two were lines that did nothing, and were deleted (15be85b, 8d2547c).
- **Whole runs caught no missing check.** H5's whole run: 1,156 ran, 1,155 caught, 0 missed, 1
  did not run. What it found was three faults that were themselves written wrong. Each whole
  run takes about 5–6½ hours, and at least two were started without being asked (`LESSONS.md`,
  11-24 and 11-25).
- A gate after every commit costs about 25 minutes (a minute a fault, one at a time). Many
  items needed two or three gates.

## What the work taught, and where those lessons landed

The 135 open entries in `LESSONS.md` (160 KB) group by their headlines like this:

| | entries | KB |
|---|---|---|
| the fault machinery: gates, whole runs, watches, their hooks | 58 | 48 |
| plans, figures, measuring, handovers | 27 | 19 |
| how a kit check reads the page | 21 | 16 |
| edits by the shell instead of the editor tools | 8 | 6 |
| other | 22 | 17 |

So 43% of the lessons are about running the checks, not about how a project is made. The
fault-run Stop hook's send-backs were 104 of 129 false (`LESSONS.md`, 11-27).

## The projects' code, sampled

I sampled Manhwara (958 commits, about 25k lines of product code) and Sonora (149 commits, 13k
lines of main code). Duplication was measured on blocks of 6 or 8 code lines that appear in more
than one place. Normalised compares lines after trimming spaces and comments. Abstracted compares
them after replacing every name, string and number with a placeholder.

**Copied code is not the problem.** Manhwara's product code: 0.0% normalised, 0.2% abstracted.
Sonora's: 0.0% and 0.6%, mostly its three settings entities and two of its settings screens. A
duplicate-code check at the pre-commit (step 4's example) would find almost nothing. Neither
project has a TODO, FIXME or HACK. Sonora's two deprecated APIs are used on purpose and say why
in their comments.

What the sample did find:

1. **One thing done in three places (Manhwara).** `SiteGate`, `Anilist` and `AnilistArt` each
   build the same `OkHttpClient`, with the same 15 s and 30 s timeouts, so there are three
   connection pools. Two of them log their calls, to separate tables (`RequestLog` and
   `AnilistLog`). `AnilistArt`'s calls are logged nowhere. No call is logged twice.
2. **One shape written nine times (Manhwara web).** Nine `load…()` functions in nine files each
   wrap `localStorage.getItem` in try, parse it, check the value and fall back to a default.
   Time-ago is said two ways: comments say "30 days ago" (`proto/comments.ts`), the library
   says "4 weeks ago" (`proto/library.ts`).
3. **An assumption no longer true (Manhwara web).** `web/src/proto/` (2,097 lines) is named the
   prototype, but 22 of the app's own files import from it. It holds the app's model, mixed with
   the stand-in site's code.
4. **The largest gap: Manhwara's web UI has no suite.** The UI is 14k lines and its
   `package.json` checks types and nothing else. Its checks are 213 scripts under `tools/checks`,
   each run by hand, and 38 of them are named nowhere else. In house-style it is the other way
   round: the kit has 1 MB of suites and 1,504 faults.
5. **Sonora logs nothing.** There is no `Log`, `Timber` or `println` in `app/src/main`, so a
   failure on the phone leaves no trace. That may be wanted. It is the owner's call.

Long functions in both projects are screen components (Manhwara's `Reader` is 351 lines,
Sonora's `SpeechSettingsScreen` 244). That is usual for Preact and Compose, and not a finding on
its own.

## The direction recommended

**Put the effort where the apps are.** The kit is three weeks and five tags ahead of the one
project on it. Its checks are the deepest part of the house, yet they produced the most lessons
and took the most time. Manhwara's own UI, meanwhile, has no suite. The lesson from 11-12 (*a
shared part is built when a project's screen needs it, not ahead of every…*) already says this;
the work went the other way.

The recommended plan has four parts. **(a)** The kit stops at H7 until Manhwara has carried it.
**(b)** Whole runs end: a tag is cut on its gates, as H6 was. **(c)** The gate runs once per
item, not after every commit. **(d)** § Now and the lessons go into the work's own commit.

Alternatives weighed:

- **Keep the gate after every commit but run several faults at once.** That is shorter, but not
  by as many times (`CLAUDE.md`), and it leaves the 58 fault-machinery lessons where they are.
- **Fault runs only at a tag, no gate.** That is cheapest, but it loses the misses the gates do
  find: 33, including one real bug. The gate once per item keeps most of them.
- **A duplicate-code hook for the projects.** The measure above says it would find nearly
  nothing.

## Decisions for the owner

1. **The kit holds at H7** until Manhwara has carried H5–H7. Kit work after that starts only
   from a project's screen.
2. **Whole runs end.** A tag is cut on its items' gates (H6's way), and the whole-run hook
   (`.claude/hooks/whole-run.mjs`) and its rules go.
3. **The gate runs once per item**, at its end, plus a re-run by name for what it missed. Not
   after each commit.
4. **The fault-run Stop hook goes** (104 of 129 send-backs false). The commit-msg check of a run's
   numbers stays, because it can only be right or wrong.
5. **§ Now and LESSONS in the work's own commit**, with a STATUS-only commit only at a handover.
   That would have cut about 400 of the 839 commits a collection reads.
6. **Manhwara's health pass** (step 4) starts from the five findings above, the web suite first.
   It is a reading by the prompt, not a duplicate-code tool.
7. **Sonora's logging:** none, as it is now, or a minimal log of failures?

If 1–4 are taken, step 2 can close most of the 58 fault-machinery lessons as moot, not one by one.

## Decided

On 2026-11-28 the owner left all seven decisions to the session's judgment. 1–6 are taken as
recommended. For 7, Sonora gets a minimal log of failures (a caught failure is written once,
where it is handled), done at its health pass in its own Round, not now.

**Putting 2–5 into effect comes first and leaves things shorter.** The whole-run hook and its
tests go. So does the fault-run Stop hook, with its tests and its `.claude/settings.json` entry.
`faults.mjs` keeps `--whole`, run only by hand. The rules in `CLAUDE.md` (*A fault run is told by
its numbers*, the whole-run sentences and the gate's timing) are cut to what still holds, and
`templates/CLAUDE.md` *Commits* takes decision 5. H7 is tagged on its gates when Manhwara is
ready. Then step 2 runs, with decisions 1–4 closing the fault-machinery lessons together.
