# Area E — What survives a fresh session

Codex, turn 7, 12-19. I designed Codex A–C and labelled the newer blind sample.
All findings serve S8. *Read* covers records and counts. Use, cause and comparisons
are *inferred*.

**Sample.** A = Agora in agy, M = Manhwara and H = house-style in Claude.
Six starts each on newer, chosen around the return from older on 12-05, consecutive
Settings work, Screen 1 on 12-05 and 12-10, and H9 on 12-13. Each row gives the incoming
commit (STATUS.md § Now and full message), session prefix and zero-based event numbers
from scripts/topup-agy.mjs readAgy or topup-claude.mjs readClaude. First event cited
is a Now read, last shows action or outcome. Purposive sample.

## E1. The next action often lives only in the note (D8, D9)

*Read.* 18/18 opened Now and began with a short resume. In 17 I saw no owner repair
of inherited context. One corrected the PC (E3). New requests, answers to pending
questions and feedback after seeing the result are separate (E2). *Inferred.* Would
the latest message direct a fresh reader to the same first task, allowing a pointer
to a specific plan? **6 yes, 3 partial, 9 no**. This tests current messages. The
subject rule actually reserves progress for Now (templates/AGENTS.md:211–231).

| Repo, commit | Incoming session | Now and action observed | Message alone |
|---|---|---|---|
| A fed43d4 | 0ebf9e15 5–184 | § Next hardening 1, state and switches built | No, hook sync. Earlier 9f491f6 points to the plan |
| A b39236b | 109a6010 4–188 | item 2, Markdown, diffs and Find | No, item 1 results |
| A 73d84d4 | c42e27ac 6–242 | item 3, narrow panes, keyboard and pop-outs (ea14534) | No, item 2 results |
| A 2dc1671 | a8cbd0c4 4–135 | audit folds, test mid-animation | Yes, even the symptom |
| A a535561 | ad153ef8 5–81 | propose workspaces and audit before edits | Yes, both |
| A 6842036 | 7a2661e2 4–224 | § Next 6 cleanup, defer workspaces | Yes, checklist pointer |
| M 5218f5e | 8bc6141d 3–45 | ask again to start Settings, compare two widths | No, hook sync |
| M 2bda4e1 | b8cd80d4 4–216 | E1 groups and controls, reader too | Yes, E1 first |
| M f965a3f | 218f8bf2 5–34 | resume five local files, imports, Accounts and tabs | Partial, broken build and stage only |
| M cbf97d2 | f24799bd 7–27 | ask on eight breaks, centre the page | Partial, offset and pending call, seven others missing |
| M 1b5fe53 | af37b4dc 4–70 | E2 theme picker and inline editor | Yes for E2, editor detail in Now |
| M 7a4b9e1 | 0571b06a 4–70 | compare Themes with old and branch, test drag and Undo | No, implementation and tests passed |
| H 15d3ee7 | 57f37163 3–32 | offer H8 choices, correct device, take About | No, switch review closed |
| H 5df975c | 68d22e63 4–52 | skip ahead to part 3 icons | No, part 1 fixes |
| H f0fa194 | 4199abb1 4–48 | finish mask checks and try verification | Yes, points to remaining steps |
| H ff435af | e07dee5b 4–24 | memory first, five named mask checks outstanding | No, status line. Earlier 45db575 gives count |
| H c63b8f3 | c86a6e9d 5–38 | start with time module under memory pressure | Partial, decisions only. a31c3e8 locates draft |
| H 9606bca | e843c472 4–74 | before variants reread both queues since named heads | No, tooltips done |

The repeatable information is small even where the task is large. A plan pointer
plus the current item did real work. A repeated inventory of completed edits may
do less. Opening a note cannot prove reliance. A blind restart from messages that
include next action, pending decisions and local dependencies could overturn this.

## E2. A restart can carry authority or accidentally create it (D10, D8)

*Read.* Four different outcomes in those starts.

- M 8bc6141d:9 repeated permission to begin, :103 allowed dropping OLED Black and
  left editor design open. 7a4b9e1 maps the old selection to Midnight Blue.
  Only after the showing (0571b06a:190) did the owner reject persistent editing
  and ask for individual reset and creation. a0370cb implements all three.
- A c42e27ac:242–261 took several exchanges to settle Enter versus Tab. e4398fa
  changes ea14534 so Enter sends slash commands and still only inserts file mentions.
- M f24799bd:10 accepted the proposed split unchanged (1b5fe53). H e07dee5b:80
  returned both choices to the builder (c63b8f3, time renewal and dialog tooltip).
- A ad153ef8:81–82 bundled design, timing and cleanup. An ambiguous two-letter
  reply became approval in 6842036, inherited by 7a2661e2 (57e2baf). Intent then
  unclear. The later workspace round did get closure (e11e8dd2:201, 12e683a).

*Inferred.* Restarts inflate B11's 1,661 apparent approvals. In the blind short samples
35/40 newer and 17/21 older read as resumes (02-evidence Top-up A.3, data/topup-labels-older.json
messages, excluding other and other_wide). Even an opening resume may authorize a
specific pending step (H ff435af). Earlier explicit agreement or different outcomes
on replay would weaken the distinction. These examples cannot price lost choices.

## E3. One trip each way shows what Git carries (D9, D8)

*Read.* Match data/topup-ab-{claude,agy}-{newer,older}.json a.commits by repo and hash,
in newer's December order, accepting either CLI per device. Of 1,046 non-merge commits
in these three, 947 newer only, 86 older only, 13 neither, zero both devices. Ignoring
unmatched, each has one older stretch between newer stretches on 12-04/05.
A 917d1ab–9f491f6 (7), M 388084d–c354a10 (45), H 96fe2e7–15d3ee7
(34). 82/86 match commit windows, four A by session interval alone. Six transitions
across repos could be just two physical moves. Earlier work matters too. Older Claude
byProject includes 91 sessions in Prospera, Sonora, Ventura and Vocara, none in Novara
(data/transcripts-claude-older.json).

The return resumed all three. But older needed Playwright, a worktree and a build
(H f4e7176). H 15d3ee7 still directed work to older after the policy changed
(b980ee9). The owner corrected it (57f37163:8–9, 586bc9f). Two later local dependencies
in E1, M f965a3f and H 45db575 at ff435af, survived because work continued on the
same PC. *Inferred.* The note can describe a dirty tree but cannot transfer it.
No demonstrated need to mirror private data. A failed clean checkout needing missing
state, or different device attribution from push logs, would change that reading.

## E4. Waits are measurable in both directions. Owner minutes remain unknown (D10)

*Read.* E4–6 use both readers above on newer, these three repos, sessions wholly
inside Dec 1–16 UTC inclusive (329 Claude, 226 agy). Pairs below in that order.
Sorted seconds at zero-based floor(n/2), rounded. scripts/topup-ab.mjs showings
with afterCommit finds 166 / 88 possible invitations. **100 / 20 end without a
same-session answer**. For 66 / 68 with a next typed message, median 231 / 430 s,
42 / 25 within five minutes and 8 / 15 at least half an hour. A 7a2661e2:368
after 47 s requested launch, feedback followed 359 s later (:375). M 0571b06a:190
took 523 s. The filter also finds planning requests (H 6a7e4ca9:110).

Across typed messages immediately following assistant speech (ignore calls, warnings
and slash events), 381 / 277 gaps, median 129 / 172 s. Going the other way, from
the preceding typed prompt to that speech with a call between (376 / 276 pairs),
median 102 / 111 s. A c42e27ac:187–204 shows a progress query after 1,768 s
and a server address mismatch.

*Inferred.* Activity elsewhere, tests, idle time and missing cross-session answers
confound both directions. B6's owner bucket discards gaps from 30 minutes on
(scripts/transcripts-claude.mjs:192–211 and scripts/transcripts-agy.mjs:301–315).
Older adds 2,915.1 / 88.5 such minutes (transcripts-*-older house time buckets).
Only direct observation or a validated attention measure could turn gaps into effort.

## E5. Work splits inside implementation and verification (D8, D10)

*Read.* In E4, handover() finds 183 / 194 sessions reaching 150k. Even restricting
to a sole owner message marked resume by ownerMessages(), 102 / 85 crossed, median
130 / 212 s from crossing to last call. A hardening took three starts, peaks
246k, 209k, 250k. M E1 stopped before compiling. H e843c472 handed off after research
(169ccd2), cffc5216:14–143 built the fixes. Window B adds 16/39 and 1/4 older
crossings to newer's 225/420 and 215/267 (compare files b.*.rule11).

*Inferred.* Reading scope matters. Newer median context at first work was 92k / 119k,
code reads 20.78M / 43.99M chars versus status 3.69M / 5.67M (Top-up B.2).
Shortening notes alone looks insufficient despite 1,309 status-only commits (B10)
and 392 status-budget refusals across devices (compare b.*.git.byReason).
LESSONS_ARCHIVE.md:464–489, tools/sessions.mjs:1–11 model older Claude saving
26–27% on new subjects at 80–150k but paying 15% extra at 60–80k with 40k reread.
This prices tokens at owner returns. Matched plan shares and mistakes after clear,
compact or continuing mid-task could reverse it. B10 records just one Claude compaction.

## E6. Windows shell errors are misclassified (D8, S13)

*Read.* E4 failed shell results matching ParserError, CommandNotFoundException or
PSSecurityException case-insensitively occur once in Claude and 41 times across 36
agy sessions. In agy, 14 missing bash, six policy errors on npm/npx and **11**
InvalidEndOfLine on && or ||, all eleven Dec 1–2 (5a0710ff:15,121,
f48b4ff3:13, d09cb1b2:29). Yet both transcripts-agy files show zero psChain.
*Inferred.* German PowerShell diagnostics with double quotes evade the English
patterns (scripts/transcripts-agy.mjs:48–55). These are separate from prevented
shell writes and other guard refusals (Top-up B.1). Reclassifying by error ID or
finding nested diagnostics unrelated to the command would test the count.

## Designs against the same evidence

- **D8.** Today preserves decisions but repeats work and stale claims. Neon A's
  final commit leaves no mid-build record. Codex A adds the next move at pause,
  Opus 1 a replaceable line. Both fit plan pointers but need somewhere for M's
  unfinished list. Opus 2's short list or Neon B's tasks.json can track partial
  steps at the cost of updates even before a task changes state. Neon C's queue
  helps after showing, less before. Codex B/C add useful pending consumers or
  batch order but neither covers local edits by itself. Opus 3 records patches,
  leaving interrupted work unclear. No design settles the threshold.
- **D9.** Today has clean fast-forwards and DEVICES.md for local setup, still
  two installations. Opus 1–3 push unfinished work. Codex A–C add branches and
  verification, valuable for E3, but bundles duplicate the available remote.
  Neon A avoids duplicate setup at the cost of host dependence. Neon B/C add
  private-data or evidence sync to Git, useful for offline inspection, with extra
  copies to protect and no demonstrated handover gain.
- **D10.** Today's questions preserve choices but also repeat starts. Neon A fits
  67/134 replies within five minutes, strains the rest. Opus 1 and Codex A offer
  a single trial, good for taste, weaker on multi-step use. Opus 2 shows only
  changed screens but needs migration approvals. Neon B's quick checks and Codex
  B's reviewer could spare retries but miss preference. Neon C's later pack and
  Codex C's batch suit delayed replies but defer interactive discovery. Opus 3's
  week of use tests fit at unknown owner cost.

## What could not be seen

No older raw sessions here, no controlled restart or lost-work rate, no attribution
of gaps to attention. PC availability, remote audio suitability and whether the
owner wants live or deferred review remain open for Stage 4.
