# H — Rules, hooks and owner choices

Codex, turn 10, 12-19. I wrote Codex A–C, B and E and labelled newer.
R = templates/AGENTS.md rule. A = Agora, M = Manhwara. Read unless marked
inference. S6/D4 throughout, H6 also S12. B = section b in both
data/topup-ab-compare files since 11-28 UTC. Count commits once.
B includes house-style, where the 15 project rules don't all apply.

## H1. The owner was asked to do work the session could do

R9–10,13. M STATUS:809–814,1193–99 records three corrections in R60,
70 and 72. At ddb8ee1 the owner returned the last check. Doing it
(7f8b380) found **0/5** old names in a cold Library filter, **5/5**
after visiting Home. The rule already says measure first. A numbered
list can satisfy the format while wasting the owner's time.

B rule9 counts 336 showings after commit. 332 show a push, 294 steps,
292 a STATUS edit, 154 a completed check, 110 all four. Pending or
manual checks can disappear. No hook checks the target or signoff.
M 9c2c9e4 measured three flickers before fixing. Inferred cause is
checking the easier state. Prior cold results on that build would
refute it. Owner authority can also be unclear (E2, A 6842036).

## H2. Decisions survive. Their trigger can be lost

R1–3,5,14. M promised links as screens moved. **28** kinds still
weren't links at the owner's middle click (STATUS:825–831). c923e82
records zero remaining failures with one reasoned exception and 29
presses no longer found. In contrast, PROJECT_MANIFEST:1918,1969's
first sync priority survives in AnilistSide.kt:295–316, including three
local exceptions. No hook protects either reason. Check A7 and A's
manifest:912,1020 explain the 28 missing paths as plans, runtime,
examples or history. Counting filenames cannot test the decisions.

Git log since 11-28 UTC, non-merges adding still tracked JS/TS/TSX,
Kotlin, Python or Rust outside copies, tools, scripts, tests and dot
folders. Manifest updated alongside 12/12 A and 28/31 M, no such
commits elsewhere. The three delays closed that day (9ae585e →
7bcd962, 3062be7 → c923e82, 55e997c → b2fe707). The last shared
one error note but committed tests known to fail until screens followed
(R5 tension). Both Playwright additions pinned and explained in place
(ff3e8fd, 6af57c8). M Environment:67–74 also measures service load.
Inferred risk is deferring a promise without an observable due date,
weaker if the links had passed at carry and regressed later.

B rule14 shows 12/33 own-parts runs, 15 listings, 17 either (older adds
no joins). A new file needn't be a new part. own-parts.mjs lists,
check-shared.sh compares copies, pre-commit requires a carry record on
tag advance (M still behind that hook, B4). None checks fit. A missed
available parts (C3 as qualified by check C). 44/258 motion additions
are leads only. INTERFACE:49–50 promises a missing stillness check (C4).

## H3. The hooks mostly correct how work is recorded

B guard, git and both topup-labels files. Of 485 shell blocks, 401
next used the editor, 47 a script file. Of 522 Git refusals, **392**
flagged STATUS size, 19 rule 4 text. 381 had content mended, 138
message only, 3 no mend seen. Reasons overlap. Blind sample of 121
has 49 guard and 69 Git justified, 3 Git unclear, 0 known false.
Probes count. B7's historical 104/129 false belonged to retired Stop.

- .claude/hooks/shell-guard.mjs:91–135 and .agents/hooks/agy.mjs:188–208
  block named shell forms, leaving file scripts and some writes unchecked.
- templates/githooks/pre-commit checks staged patterns, sizes, R6 format
  and carry headings. R4 still needs judgement on samples and secrets.
  commit-msg checks shape (80 long subjects, 17 trailers, 12 missing
  bodies). House .githooks adds reporting numbers (4), planting validity
  (1), two proofs (2 refusals) and record consistency (0 seen).
  No test execution follows from planting validity.
- SessionStart in both configs uses session-start.sh (agy via adapter).
  It updates clean clones, flags local work, memory and kit lag. A failed
  fetch can be silent. E3 found one round trip resumed but setup remained.
  R15 memory off in Claude settings. M filed the links lesson at c923e82,
  yet repeated the R10 lesson twice. No hook applies it.

Inferred cause is feedback at commit, too late to guide writing.
Earlier warnings preventing the same rejections would change the cost case.

## H4. Handover form survives better than scope

R6,8,11,12. M STATUS:3–25 has the wind-down fields and waits after R73.
A STATUS:112–119 still queues Projects while its manifest:1011–22
already describes the choice. LESSONS_ARCHIVE:47–55 records one round
left open through forty others, :247–252 a missing prototype across
seven commits. Older examples predate the current wording.

Claude context.mjs on prompt/tool completion and agy PreInvocation
warn, never stop. B rule11 shows 457 crossings, 376 later STATUS edits.
E1 shows use, E3 local dependencies. B10 has 1,309/3,638 STATUS-only
commits. Inferred cause is repeated manual copying. Matching plans
deliberately kept until acceptance could explain overlap.

## H5. Little evidence of spontaneous compliance

Newer project sessions starting 11-28 through 12-17 UTC, readClaude /
readAgy then topup-ab.mjs aggregate. Of 236/220, manifest first reads
appear in 62/218 (mixed reads can hide them), R7 agents near wide reads
in **1/288 and 4/181**, R9 all four in 64/180 and 32/94 showings.
Among 91/86 with sole owner event go (optional period or !), 39/4
had a numbered showing after commit, 1/4 an agent call. No explicit
wind-down request found in 456. Existing instructions still applied.
B rule7 across both devices gives 7/704. Targeted reading may explain
non-use. No measured harm or hook. A sample of genuinely wide searches
with delegated reads missed by the parser could reverse this.

## H6. Attribution lines mix enduring decisions and events

S12 register. Of 226 ownerWords hits, 92 dated on the line.
Repeated boilerplate and application choices inflate the count.
A different unit of choice would split the groups. Numbers index
data/reviews-and-lessons.json ownerWords.items from 1, house at b5d4aaf.
Dates MMDD in 2026, g denotes git blame date only. Each choice stays
open for Stage 4. Local choices retain their scope.

### House

- Ask before starting g1016, owner closes 1025 including by piece g1105,
  approves rule changes g1025 (1,12–14,50–53,56 plus seven repeats
  103–106,116–119,172–175,176–179,190–193,197–200,217–220, also
  107,221–222,226). Plan changes need assent g1025/26 (180,223).
  Requested/found backlog only g1025 (55). Wait except variants 1029
  (15). Measure what eyes can't g1105 (54,148–149). Ask only for
  necessary checks 1212/16/17 (M STATUS:1193,809 beyond filter).
- Carry agreed designs or ask to drop, reserve taste and close for
  owner g1213 (6–7). Kit choices individually g1105 (10). Ask before
  collecting g1025, uncertain items alone g1106 (11,8).
- Private, commit needed minimum, exclude device details and secrets
  1106 (17–19). Hand over 50/150k, clear 1107 (20). Detached hidden
  tray 1203 (27–29). Git alone between sessions, sync clones on start
  1205 (31,39–42). Device tasks separate 1217 (32,48).
- Fault counts and time before go g1201/1210 (2–3), planting check
  1120 (4), low memory serial, stepper limit with retry, relevant
  faults only and proof at commit 1123 (23–26). Delegated selection
  and single tag gate 1210/13 (36,5).
- Fix across the whole behaviour 1211, optimise against best 1210
  (132,146). Live comparison over pictures 1202 (M fb43b94).

### Interface

- Share behaviour once 1105 (16,145), web reader first 1113 (43,58),
  only needed parts 1110/24 (45,44), app content 1118 (75), owner
  decides shared patterns 1121 (21–22,57,98,102), layout only 1123
  (69). Carry requester first, target check g1112 (99–100). Consistent
  Back 1206–10 (37–38), layers outside history 1206 (92).
- 1108 lighter hover (59), sort sign/name (66), search then filters,
  More count, inset hover (77–78,81). Quiet See all g1120 (68).
  1121 omit cover rank (101). 1213 status colours, ink links in grey
  (60,67), facet marks removed, search as header (79,82,138–140).
- 1119 popup search, arrows stop at ends (95–96). 1122 subrows size
  independently, tabs link, pills and fields contrast, card border hover
  (76,85–88). 1123 time outside badge, whole rows, inward value sign,
  centred steps, search resets scroll, Enter respects choice, small bell
  count (70–71,89–91,97,93). Centre bar field 1204 (94).
- 1124–25 slide marker, fade arrivals, unfold rows, shimmer immediately,
  page placeholder, three facet states, menu rise/fade (61–65,72,80).
  1205 faint unticked boxes (141). 1206 reorder buttons unless optional,
  theme card menus (83–84,133,142–143). 1210 reset before value, minimal
  explanations (73,137). Dedicated bell allowed 1215 delegated (74).

### Projects

- M 1119 remember sort without reset (126), 1121 consistent filter
  persistence (125), 1128 library-only statistics (127), 1216 one work
  across sources (124). 1212 icon meanings (129), 1206 no generic local
  login alias (144). Blank reader wait 1120 (135) pending adoption of 72.
- M first link accepts remote unless queued g1118 (150,162,164).
  g1114 site access exception (152), device-local linking, ambiguous
  choices manual, retry weekly without overriding rejection (165–169).
  g1115 popular title match for figures (155). g1119 chapterless last
  (153). 1127 tags above half (120,158), g1127 AniList facts, popularity
  as bookmarks, fallback source pill, rating across parts (156–157,160,170).
  English then site title g1217 (147), stable folder names g1113 (161).
- Prospera reset defaults g1106 (186), no contracts 1028 (189).
  Sonora preserve chosen pauses g0912 (195). Ventura changes only by
  permission g1106 (215–216), activity colours g1003 (208), configurable fog
  g1004 (209–210), manual corrections win g1002–05 (211–213).
  Vocara inline settings need explicit exception g1105 (225).

**Separate from standing calls** (retain original dates in index).
One-off actions, observations or pending questions 9,30,33–35,46–47,49,
121–123,128,130–131,134,136,181–185,187–188,194,201–207,224.
Product permissions, settings or user actions 108–115,151,154,159,
163,171,214. Example only 196. No new authority inferred.

## D4 compared (inference)

- Today keeps local reasons and target instructions but repeats them.
  B10, Top-up B.2 give 1,899 rule words, 14.7% of recorded Claude
  opening characters by newer medians. Older instructions 19,879
  versus schemas 50,884. Neither measures savings.
- Opus 1 puts measurements first but one line risks losing H2's
  exception. Codex A asks for awkward cases but buries past choices in
  history. Neon A keeps runnable commands but loses who can authorise
  a trip change. Neon C preserves interaction rules without a check
  for the middle click. Other designs leave length open.
- [Evaluating AGENTS.md](https://arxiv.org/html/2602.11988) §4,
  Tables 2–3 report developer files +2.4% vs absent (p=.21), cost
  up to 19%. Generated files cost 20/23% more. Python tasks cannot
  settle local handovers. [Claude](https://code.claude.com/docs/en/memory)
  targets under 200 lines and scoped rules. [Codex](https://developers.openai.com/codex/guides/agents-md/)
  defaults to 32 KiB combined. Neither establishes a local optimum.

## Limits

No instruction-free control, full decision history or older raw sessions.
Other evidence could change the balance, especially an owner-visible
regression after removing a rule. No design chosen.
