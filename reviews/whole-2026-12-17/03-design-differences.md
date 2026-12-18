# Where the open designs and today's system differ

Written 2026-12-18 by Opus 5.5 (open designs, step 4) from `03-design-opus.md`, `03-design-neon.md`,
`03-design-codex.md`, `02-evidence.md` and the files named below. **Nothing is chosen here.** Each
difference names what would decide it, for 3b to look for. Today's system is one candidate among the
others, and the cost of moving away from it counts (`01-scope.md`, *Against our own bias*).

I wrote one of the three designs and much of today's system. Check my wording for a lean either way.

**Names.** Designs: *Opus 1–3*, *Neon A–C*, *Codex A–C*. They are not the O, N, C points of the whole
views in `STATE.md`. The smallest ones are Opus 1, Neon A and Codex A.
**Marks.** *Read* is from a file or a command. *Inferred* is my conclusion from it. No web source of the
designs has been opened. Where one matters, it is named for opening.

## What the designs could not know

The brief named no part of today's system, so some of their reasoning rests on guesses. These facts
change how the designs read, before any difference is weighed.

1. **The 4½-hour check is not a browser test of the apps.** It is H9's gate, which plants faults in the
   kit to see whether the kit's own tests catch them (B8, `house-style@5581276`). Neon A deletes it and
   Neon B replaces it as a slow end-to-end suite, with sources about such suites. That argument does not
   reach it. Whether planting faults is worth its hours is still open (D7).
2. **There are two kinds of interface, not five.** *Read* in the manifests and build files: four use
   Compose with Material 3 (Prospera, Sonora, Ventura, Manhwara's Android app). Four are drawn, or so far
   only prototyped, with web technology (Agora, Manhwara's desktop reader, Novara, Vocara's
   `concept/`). Rust and Python sit behind them. So Codex B's "compatible groups" are two groups of
   four, and Neon C's reason for sharing only colours and sizes (five languages) is weaker than it
   looked. How Vocara's finished window will be drawn was not looked up.
3. **Fewer than half the carry commits concern the interface:** 160 of 344, against 184 for shared
   rules, hooks and templates (B5's table, summed). 150 of the 160 are in house-style, Manhwara and Agora. Opus
   asked for this number and says few would weaken Opus 2.
4. **The house kit reaches two of seven projects** (Agora and Manhwara, at H8). Five are at H0. The
   Compose kit that `interface/INTERFACE.md` describes does not exist yet, so today nothing is shared
   between the four Compose apps as code (*inferred*).
5. **Five projects already stand still.** Last commit touching anything but documents and hooks:
   Prospera, Sonora and Ventura 11-06. Novara and Vocara show 12-05, but that was one shared file
   added and taken out again, and before it also 11-06. Since 12-01 each still took 7–9 commits. (*Read*: `git log -1 --format=%cs -- . ':!*.md' ':!.claude' ':!.githooks' ':!.agents'
   ':!.gitattributes'` and `git rev-list --count --since=2026-12-01 HEAD` in each.)
6. **Both PCs already share a private remote,** pushed at every commit. Codex's Git bundles on a stick
   answer an unknown that does not exist here.
7. **First showings have a partial count.** Of the 26 review episodes since 12-01 that ended clean or
   corrected, 8 were corrected: 6 of 8 in Agora, 2 of 18 in Manhwara (Top-up A.1). This is a floor. The
   finder is unknown for 58 of 106 fixes, and the blind sample found corrections the filters had missed.

## Where the designs agree against today

Agreement here is weak evidence. The models share training, sources and one brief, whose examples
point at several of these (all three say so). Each still needs its own proof in 3b.

| What they share | Designs | Today |
|---|---|---|
| The rendered screen is checked before the owner looks | all but Neon A and Opus 3, which say nothing or leave it to the owner | Rule 14 asks for the house checks, which run in a browser only. See D5 |
| Instructions of a page or less | Opus 1, Neon A and C, Codex A | 266 lines copied into each project |
| A handoff of one line, a commit message or a small list | Opus 1 and 2, Neon A and B, Codex A | `STATUS.md`, 36% of commits touch it alone |
| One heavy job at a time, long checks off the owner's path | all but Opus 3 | One at a time when memory is low, and the gate holds up the tag |
| No design depends on Agora | all | Agora is planned to take over terminals, accounts and limits |

## The differences

### D1. Build everything, or borrow first
- **Designs:** Opus 3 tries an existing app for each need and builds only what is missing. The others
  build, though Codex A first tries an app already there for a new small utility.
- **Today:** everything is built. Rule 10 looks at how others do it for new kinds of work, not whether
  to build.
- **Would decide:** per project, the requirements in its spec or manifest that the named candidate
  cannot meet, read from the candidate's own documents. Then whether the owner would live with a different look.
  One requirement the owner will not give up ends it for that app. *Owner:* which apps are opened
  each week.
- **Limit:** replacing a working app is a product decision. 3b reports and proposes no replacement.

### D2. Who makes the controls
- **Designs:** stock controls from the platform or a library (Opus 1, Neon A, Codex A). An own shared
  set on top of stock ones (Opus 2, Neon B, Codex B and C). Only colours, sizes and a page of
  behaviour shared (Neon C).
- **Today:** an own web kit (9,790 lines, with 16,123 lines of tests) with a configurator. Compose apps
  restyle Material each for itself.
- **Would decide:**
  - For each of the kit's 29 elements: does a stock control or a maintained library do it, what did the
    owner ask for by name that it lacks, and which app uses it (Agora uses 17, Manhwara 27)?
  - Where the owner's corrections in Agora and Manhwara fell: on kit parts, on kit parts overridden
    (167 and 65 overrides), or on the project's own parts. Faults mostly off the kit favour more
    sharing. Faults on it favour stock parts.
  - The same wish or mend in two or more apps, from the 83 waiting interface entries and the mend
    commits. Opus 1 and Neon A fail if this is frequent.
  - For the four Compose apps, the same mistake mended separately.
- **Sources to open first:** Opus S11 and S12 (both called weak there), Neon's "10–20% ongoing" upkeep
  figure, which has no source in its table.

### D3. How a shared change reaches the apps
- **Designs:** one source tree, every app always current (Opus 2, Neon B, Codex C). Numbered packages
  that an app can hold back (Codex B). The supplier's release (Opus 1, Codex A). One patch per app
  (Neon C).
- **Today:** separate repositories. The kit is copied word for word under a tag and brought in by a
  written carry with its own record. Rules and hooks are copied too.
- **Would decide:**
  - What a carry's time goes to: copying, adapting screens, recording, or mending. Only the first goes
    away with a new way to distribute. Read Manhwara's H7 and H8 and Agora's H8 carries.
  - The 86 carry-fix commits, read: did the shared change break the app, or had the app drifted?
    Many breakages speak for holding back, few for one tree.
  - How often one wish changed house-style and an app together, and how long an app waited for it.
  - Whether one tree builds on the older PC, and what moving the histories, hooks and paths costs.
- **Limit:** removing all carries frees at most the share they take. That is 9.5% of commits and 11.4% of
  Claude's active time on the newer PC, and both figures are loose (B5).

### D4. How much is written down as rules
- **Designs:** four rules (Opus 1), one saved instruction (Codex A), at most 20 lines of commands (Neon
  A), one page on interaction (Neon C). The rest do not say.
- **Today:** 15 rules in 1,899 words, seven copies, hooks, and prompts of 641 lines. 184 carry commits
  kept these in step.
- **Would decide:**
  - Per rule: followed or not, and what happened when it was not. Top-up B.3 has rates for 7, 9, 11, 14
    and Stillness. All four signs of rule 9 show in about a third of showings, rule 7 in under 3% of chances.
  - Rules that a tool already holds, or that the models follow unasked, are candidates to go. A rule
    that prevented a fault the owner would have seen stays, in some form.
  - Cost is the weaker argument: instructions are about 15% of the recorded opening characters, and code read
    before the first edit is far larger (Top-up B.2).
- **Sources to open first:** *Evaluating AGENTS.md* (arXiv 2602.11988). Opus reads it as little or no
  gain, Neon as about +4% for files written by people. Both call it bug-fixing or Python work.

### D5. What catches a visible fault before the owner does
- **Designs:** measured positions on every changed screen (Opus 1 and 2, Neon B). Cropped pictures and figures
  in both themes, judged by a second model (Neon C). The agent uses the changed path and its awkward
  case itself (Codex A, and B's and C's shared examples). The owner's own eyes within minutes (Neon A).
- **Today:** `checks/align.mjs` and `checks/tokens.mjs`, in a browser. **They passed the brief's example.**
  *Read* in Agora `c374816`: one row with three different control heights, with align 366 of 366, tokens 60
  of 60 and Playwright 41 of 41. The check compares middles and baselines and never equal heights
  (`checks/align.mjs`, its opening comment). The Compose apps have no such check.
- **Would decide:** take the faults the owner found (the 46 commits of B3, the 8 corrected episodes) and
  sort each: arithmetic could have caught it, a picture shows it, only use shows it, or it is taste.
  Where a fault can be measured, check the commit before its mend with the measure. The largest group
  says what is worth building. This is the cheapest strong test on the list, and it serves D2 and D6 too.
- **Sources to open first:** UI-Lens (Opus S2, Neon), as both rest "pictures alone miss it" on it and
  Opus saw an excerpt only.

### D6. A second pair of eyes
- **Designs:** a fresh session, the same model allowed (Opus 1 on pictures, Codex B on the running
  app). Another provider's model on every delivery (Neon C), at its guess of 1.3–1.6 times the quota. None
  as routine (Opus 2, Neon A, Codex A and C). Neon B when needed.
- **Today:** none required in a project's rounds. This review uses all three models.
- **Would decide:** for D5's faults, whether a reader with only the request and the build would have met
  them. What this review's cross-checks found that the author had missed, per share of a week
  (`turns.md`, 0.3–4.5% a turn). That is review work, so it says little about app work. Existing records
  cannot settle this alone, so it is a candidate for the fixed task set (S9, point 8).
- **Sources to open first:** Opus S4 and S5, one author and 30 items for both.

### D7. Long checks and planted faults
- **Designs:** delete (Neon A), replace with under two minutes (Neon B), cap at 15 minutes (Neon C), run
  at night and note what only they catch (Opus 1 and 2), shorten only after sampling what only the full
  run finds (Codex).
- **Today:** 2,318 defined faults, a gate before each tag (4.6 hours for H9). No design has anything like planted faults.
- **Would decide:** the misses read one by one (61 commits, 48 still *unclear*): did a mended check
  later stop a real fault, or would one have reached an app? Separately, what the kit's plain suites
  caught before a tag. They are cheap and must not be judged with the gate. If no real fault can
  be traced to planting, the case for it rests on belief.

### D8. Notes, handovers and context
- **Designs:** the commit message is the whole record (Neon A, Codex A), one replaced line (Opus 1),
  `tasks.json` (Neon B), a short list (Opus 2), a queue of deliveries (Neon C).
- **Today:** `STATUS.md` with a size limit that refused 281 Claude and 69 `agy` commits since 11-28, and a
  handover at 150k of context.
- **No design answers the context limit.** Half of Claude's sessions and 80% of `agy`'s pass 150k
  (Top-up B.3). Handovers come from that, not only from changing PCs. A smaller note does not remove them.
- **Would decide:** for a sample of past handovers, what the next session used from § Now and what the
  commit messages alone would have told it. Also whether the owner had to explain again after it. If messages
  suffice, § Now can shrink. If decisions were lost where notes were thin, it earns its place.

### D9. Two PCs
- **Designs:** one PC holds everything, the other looks in remotely (Neon A). Both hold everything and
  share through Git (Opus, Neon B, Codex). Files also synced between them (Neon B and C).
- **Today:** Git remote, a check at the start of each session, `DEVICES.md`.
- **Would decide:** how often work really moves between the PCs and what went wrong when it did (commits
  and transcripts, *waits on the older PC's data*). *Owner:* can the newer PC be on and reachable
  whenever the older is used? Sound and microphone work over a remote desktop is a known doubt of
  Neon's.

### D10. How much the owner is asked, and when
- **Designs:** present for five-minute loops (Neon A). One thing to try (Codex A, Opus 1). A pack to look
  over later, on the phone too (Neon C). Changes collected for an agreed time (Codex C).
- **Today:** a `go` to start, questions on taste in advance, numbered test steps, the owner's word to
  close. About three in four short approvals only resume a session (Top-up A.2).
- **Would decide:** the time from a showing to the owner's answer, the waits inside sessions, and which
  questions changed what was built. Approvals that never changed anything can go. *Owner:* the kind of
  day they want, short and present or away and later. Data cannot answer that.

### D11. Projects standing still
- **Designs:** only one app open, the rest untouched until they break or are wanted (Opus 1). Dormant
  apps left out of routine builds and checked again on return (Codex).
- **Today:** shared changes go to all seven. The decision of 12-18 already allows deferring updates until
  next use (`STATE.md`, decision 1).
- **Would decide:** what the 7–9 commits since 12-01 in each idle project gave it. And what an update from
  far behind costs, once, against small steps. No case is named yet.

### D12. Models, CLIs and plans
- **Designs:** one main tool (Neon A, perhaps Opus 1), fixed roles per plan (Neon B), builder plus
  auditor and a six-week log (Neon C), whichever is free (Codex).
- **Today:** S9's eight agreed points: good enough first, then the plan whose room lapses soonest.
- **Would decide:** `turns.md`, the fixed task set and real project work, as agreed. No transcript rate
  ranks the CLIs (Top-up A.3). New from the designs: what it costs to keep three CLIs' hooks and
  settings alike, against one plan's fee and room.

### D13. Getting back to a working version
- **Designs:** the last working build and a fitting backup are kept, and a restore is rehearsed before
  risky changes (Codex). Backup before an update (Opus 3).
- **Today:** left to each project. 58 pointers to existing tests are waiting (Top-up C).
- **Would decide:** the pointers read: for each app that holds data that cannot be made again (finances,
  paths, reading progress), is there a tested restore, and can the previous build open the data after an
  update?

### D14. Code that grows
- **Designs:** own less code (Opus 1 and 3), describe ordinary screens as data (Codex C), merge what is
  shared (Opus 2, Neon B).
- **Today:** rule 5 and `HEALTH.md`, whose full pass ran once, in one project.
- **Would decide:** Manhwara's health findings and how many came back since. And the reading of shared
  code already set for 3b. For Codex C, how many of the apps' screens are plain settings, lists and dialogs.
- **Source to open first:** SlopCodeBench (Opus S7), for its claim that instructions do not slow the decline.

## What only today's system has

No design has these. The brief did not mention them, so their absence says nothing against them.
Each is asked: **what would have gone wrong without it?** If nothing can be shown, it is a candidate to go.

- the configurator, and looks and variants the owner picks from side by side
- `INTERFACE.md`, the written record of interface decisions
- shell and Git hooks (no false refusal found in 80 sampled, two unclear)
- the manifest as the source of truth, with deliberate decisions recorded
- the lesson loop and `COLLECT.md`. Codex alone retires instructions on evidence. No design says how a
  mistake becomes a lasting change
- planted faults (D7)

## What both leave out

- How a long piece of work is cut so it fits one session (D8).
- What happens when a plan ends or a CLI changes its rules, beyond repeating a small job.
- The owner's time as a number. All three want it. Today there is only the
  transcripts' *owner* time (B6), which cannot tell work from absence.
- Existing apps' faults outside the interface. D5 and D13 touch them only in part.

## In what order to look

The same evidence serves several differences, so it should be read once:

1. **The owner-found faults, sorted** (D5) serves D2, D6, D7 and D14.
2. **Three carries read through** (D3) serves D4 and D11.
3. **A sample of handovers** (D8) serves D9 and D10.
4. **The kit's elements against stock ones** (D2) serves D3 and D14.
5. **The misses** (D7) and **the recovery pointers** (D13) stand alone.

**For the owner, at the Stage 4 gate and not before:** which apps are opened each week (D1), whether a
different look per platform is acceptable (D2), whether one PC can always be on (D9), and present or
later (D10). 3b can be done without the answers.
