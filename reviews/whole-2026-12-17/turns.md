# What each turn took from its plan

One line for every turn of this review from turn 4, step 3 on (`01-scope.md`, S9 point 7; the rules
in `03-plan-capacity.md`, *How plans and models are compared*). Stage 4 reads it.

**At the turn's start, before anything else, and again just before its last commit:**
- Opus 5.5 and Neon: `node tools/usage.mjs`, the `5h` line of your own account (Neon: `5h gemini`).
- Codex: nothing to run. Its records hold the meter beside each call; the next turn, whichever
  model's, fills in its line from the first and last `rate_limits` of that session.

**The line.** *5h* is the five-hour meter at start and end. *Week* is the difference over the
five-hour windows a week holds: 7.4 Claude, 3.8 Gemini, 6.5 Plus. Where the window was reset
midway, or another session ran on the account, say so and write *unclear* for the share rather than
a guess. *Mended later* is filled in by whoever finds a fault in the piece: how many blocking
points, and the turn that mended them. No account, address or path (rule 4).

| Turn | Kind of work | Model, effort | 5h | Week | Mended later |
|---|---|---|---|---|---|
| 3a, whole view (12-18) | independent review | GPT-6.3 Astra, high | 0 → 11 | 1.7% | |
| Top-up 3: C/D scripts, review of turn 2 (12-18) | scripts and review | GPT-6.3 Astra, high | 11 → 40 | 4.5% | 1 blocking point, turn 4 step 2 |
| Top-up 4, step 2: C mended, Neon's fixes checked (12-18) | mending and checking | GPT-6.3 Astra, high | 41 → 52 | 1.7% | |
| Top-up 4, step 3: A/B extracted, the command reader mended (12-18) | extraction and mending | Opus 5.5, high | 0 → 6 | 0.8% | |
| Top-up 5, step 1 (12-18) | blind labels and tally | GPT-6.3 Astra, high | 52 → 57, reset, 0 → 9 | unclear (window reset midway) | |
| Top-up 5, step 2: scope/process diffs checked, top-up evidence written (12-18) | evidence write-up and review | Neon, high | 26 → 30 | 1.1% | 1 blocking point (the wide rate), mended in open designs turn 1 |
| Top-up 5, step 3: top-up evidence checked, open designs dispatched (12-18) | checking figures | Opus 5.5, high | 8 → 12 | 0.5% | |
| Open designs, turn 1: evidence mended (B1/B2 + notes), need brief written (12-18) | mending and brief writing | Neon, high | 32 → 36 | 1.1% | |
| Open designs, turn 2 (12-18) | evidence check and brief review with owner | GPT-6.3 Astra, high | 10 → 34, then 41 → 42 after its design session | 3.8% | |
| Open designs, step 3 (12-18) | research and design, blind | Opus 5.5, high | 13 → 21 at most | unclear (no reading at its start or end, and other sessions ran on the account) | |
| Open designs, step 3 (12-18) | research and design, blind | Neon, high | 0 → 3 (its window opened with the session) | 0.8% | |
| Open designs, step 3 (12-18) | research and design, blind | GPT-6.3 Astra, high | 34 → 41 | 1.1% | |
| Open designs, step 4, first half: designs copied in, their independence checked (12-18) | checking and records | Opus 5.5, high | 21 → 23 | 0.3% | |
| Open designs, step 4, second part: designs and today's system compared (12-18) | reading and judging | Opus 5.5, high | 25 → 28 | 0.4% | |
| Open designs, step 4, last part: the audit split into areas, 3b dispatched (12-18) | planning and records | Opus 5.5, high | 31 → 34 (first read a few calls in) | 0.4% | |
| 3b, turn 1, part 1: Area A reads and draft (12-18) | audit reading and draft | Neon, high | 3 → 5 | 0.5% | |
| 3b, turn 1, part 2: Area A completed (`03-depth-A.md`) (12-18) | audit sampling and write-up | Neon, high | 6 → 11 | 1.3% | 1 not reproduced (A2, turn 3 part 1, Manhwara and idle), 0 more for Agora (turn 4 part 1, A2 again) |
| 3b, turn 2, part 1: Area G reads and 61-miss audit draft (12-18) | audit reading and draft | Neon, high | 13 → 15 | 0.5% | |
| 3b, turn 2, part 2: Area G completed (`03-depth-G.md`) (12-18) | audit reconciliation and write-up | Neon, high | 1 → 4 | 0.8% | 1 not reproduced (G4, turn 5) |
| 3b, turn 3, part 1 (12-19) | Area A check and Area B evidence draft | GPT-6.3 Astra, high | 0 → 33 | 5.1% | |
| 3b, turn 3, part 2 (12-19) | Area B verification and D5 comparison | GPT-6.3 Astra, high | 0 → 15 | 2.3% | 0 not reproduced (Agora in turn 4 part 2, rest in turn 6 part 1) |
| 3b, turn 4, part 1: Agora's carry in Area A checked (12-19) | checking | Opus 5.5, high | 6 → 13 (first read a few calls in) | 0.9% | |
| 3b, turn 4, part 2: Agora's faults in Area B checked (12-19) | checking | Opus 5.5, high | 17 → 24 (first read a few calls in) | 0.9% | |
| 3b, turn 4, part 3: Area C completed (`03-depth-C.md`) (12-19) | audit reading and write-up | Opus 5.5, high | 28 → 35 (first read a few calls in) | 0.9% | 0 not reproduced (turn 5) |
| 3b, turn 5 (12-19) | Area G and C checks | GPT-6.3 Astra, high | 16 → 44 | 4.3% | |
| 3b, turn 6, part 1: turn 5 meter filled, Area B non-Agora checked, Area D reads begun (12-19) | checking and audit reading | Neon, high | 1 → 5 | 1.1% | |
| 3b, turn 6, part 2: Area D evidence draft (`03-depth-D.md`) (12-19) | audit reading and draft | Neon, high | 7 → 11 | 1.1% | |
| 3b, turn 6, part 3: Area D completed (`03-depth-D.md`) (12-19) | audit reading and write-up | Neon, high | 13 → 19 | 1.6% | 0 not reproduced (turn 10, seven partly) |
| 3b, turn 7 (12-19) | Area E handovers and session audit | GPT-6.3 Astra, high | 44 → 65 | 3.2% | 0 not reproduced (turn 9 part 1) |
| 3b, turn 8: Area F completed (`03-depth-F.md`) (12-19) | audit reading and write-up | Opus 5.5, high | 40 → 48 (first read a few calls in) | 1.1% | 0 not reproduced (turn 9 part 2; F4 partly) |
| 3b, turn 9, part 1: Area E checked (`03-check-E.md`) (12-19) | checking | Neon, high | 20 → 25 | 1.3% | |
| 3b, turn 9, part 2: Area F checked (`03-check-F.md`) (12-19) | checking | Neon, high | 28 → 32 | 1.1% | |
| 3b, turn 10 (12-19) | Area D check and Area H rules, hooks and preferences | GPT-6.3 Astra, high | 65 → 99 | 5.2% | |
| 3b, turn 11, part 1: turn 10 meter filled, Area J completed (`03-depth-J.md`) (12-19) | audit reading and write-up | Neon, high | 36 → 42 | 1.6% | |
| 3b, turn 11, part 2: Area L (Anthropic) official model/plan reads and Part 1 evidence draft (`03-depth-L-Anthropic.md`) (12-19) | provider docs reading and draft | Neon, high | 45 → 47 | 0.5% | |
| 3b, turn 11, part 3: Area L (Anthropic) completed (`03-depth-L-Anthropic.md`) (12-19) | provider docs reading and write-up | Neon, high | 49 → 57 | 2.1% | |
| 3b, turn 12: Area I completed (`03-depth-I.md`) (12-19) | audit reading and write-up | Opus 5.5, high | 51 → 59 (first read a few calls in) | 1.1% | |
