# E checked against the records

Neon, turn 9 part 1, 12-19. I wrote Neon A–C and the `agy` transcript extractor.
Opened every cited commit, `STATUS.md § Now`, script line, data file and session event
in `03-depth-E.md` via `readClaude`/`readAgy` and git (read-only; no raw transcript
quotes). Context passed 150k after E, so F moves to turn 9 part 2.

- **E1 confirmed.** All 18 incoming commits, their `STATUS.md § Now`, full messages,
  `templates/AGENTS.md:211–231`, extra commits (`9f491f6`, `ea14534`, `45db575`,
  `a31c3e8`) and sessions (`0ebf9e15`..`e843c472`) reproduce. 18/18 read `STATUS.md` and
  started from a short resume; 17 needed no inherited-context repair while 1 corrected
  the device (`57f37163:9`). The 6 yes / 3 partial / 9 no message-alone split holds:
  code commits follow `AGENTS.md` (next steps in § Now), while handover-only commits
  name them in the message.
- **E2 confirmed.** Every event and commit reproduces: `M 8bc6141d:9,:103` → `7a4b9e1`
  → `0571b06a:190` → `a0370cb`; `A c42e27ac:242–261` → `e4398fa` over `ea14534`;
  `M f24799bd:10` → `1b5fe53`; `H e07dee5b:80` → `c63b8f3`; `A ad153ef8:81–82` (two-letter
  typo treated as approval in `6842036`, inherited by `7a2661e2` / `57e2baf`, closed in
  `e11e8dd2:201` / `12e683a`). Blind short-approval tallies reproduce: 35/40 `newer` and
  17/21 `older` labelled as resumes.
- **E3 confirmed.** Over `newer`'s December list in Agora, Manhwara and house-style
  (1,046 non-merge commits; `older` adds 11 later `house-style` commits to `b91e290`
  past `013994c`), counts reproduce: 947 `newer`-only, 86 `older`-only (82 window,
  4 Agora interval-only), 13 neither, 0 both, in three single `older` stretches
  (`A 917d1ab..9f491f6` [7], `M 388084d..c354a10` [45], `H 96fe2e7..15d3ee7` [34]).
  `transcripts-claude-older.json` holds 91 H0 sessions (Prospera 46, Ventura 26,
  Vocara 15, Sonora 4, Novara 0). `H f4e7176`, `b980ee9`, `586bc9f`, `57f37163:8–9`
  reproduce.
- **E4 confirmed.** In Dec 1–16 UTC (329 Claude, 226 `agy` sessions across A/M/H),
  showings reproduce: 166 / 88 after-commit, 100 / 20 unanswered in-session, 66 / 68
  answered (medians 231 / 430 s; 42 / 25 ≤5 min; 8 / 15 ≥30 min). Reply gaps (381 / 277,
  medians 129 / 172 s), reverse work medians (102 / 111 s; my pair count is 381 / 277 vs
  376 / 276), event gaps (`7a2661e2:368` 47 s, `:375` 359 s; `0571b06a:190` 523 s;
  `6a7e4ca9:110` gate question; `c42e27ac:187–204` 1,768 s, host mismatch), script caps
  (`transcripts-claude.mjs:192–211`, `transcripts-agy.mjs:301–315`) and `older` owner
  minutes (2,915.1 / 88.5) reproduce.
- **E5 confirmed.** Same 329 / 226 window reproduces 183 / 194 past 150k, 102 / 85
  sole-resume crossings (medians 130 / 212 s to last call), Agora hardening peaks
  (246k / 209k / 250k), Manhwara E1 stopping pre-compile (`b8cd80d4`), `H e843c472` →
  `169ccd2` → `cffc5216:14–143`, `compare` rule-11 counts (16/39 and 1/4 `older`;
  225/420 and 215/267 `newer`), 392 status-budget refusals across devices
  (281 + 69 + 41 + 1), `LESSONS_ARCHIVE.md:464–489` and `tools/sessions.mjs:1–11`.
- **E6 confirmed.** Counts reproduce: 1 Claude, 41 across 36 `agy` sessions (14 missing
  `bash`, 6 `npm`/`npx` `PSSecurityException`, 11 German `InvalidEndOfLine` on `&&`/`||`,
  all 11 on Dec 1–2; `0` `psChain` in both `transcripts-agy-*.json`). Pointer split:
  `5a0710ff:121` and `f48b4ff3:13` are double-quoted `&&`/`||` hits (`transcripts-agy.mjs:49`
  routes them to `syntax` via `ParserError`), `5a0710ff:15` is missing `bash` (`cmdNotFound`
  via `Die Benennung`) and `d09cb1b2:29` is a Dec 5 `PSSecurityException` (`other`).

## Independent sample and missed items

Ten resume-started Dec 1–16 handovers outside E1, evenly spaced across Agora (4 `agy`:
`9b1526dd`, `efc323c7`, `6fad5e68`, `c0c4a773`), Manhwara (3 Claude: `c6b5e698`,
`6e86c964`, `a6563be3`) and house-style (3 Claude: `8fc7059b`, `7fde6939`, `79fecb57`).
All 10 read `STATUS.md` (329/329 Claude and 226/226 `agy` did); 6/10 incoming commits
were handover-only commits naming the next step, while 4 code commits omitted it (matches
E1). Three patterns E missed:

1. **Zero-edit read-only handover (`A 9b1526dd`, `49bd6e5`).** Reading `ui/agora.css`
   and `kit.css` in full pushed a fresh session to 173k and forced a handover before any
   edit — sharpening E5's reading-scope point for D8.
2. **Local transcript scavenging (`H 8fc7059b`, `a2716e1`).** Because § Now held only an
   outline, the fresh session searched the prior local transcript for the full plan — a
   hidden device dependency that breaks across PCs (D9).
3. **More dirty-tree handovers and sub-150k churn.** `H 79fecb57` (`49d9dd9` → `30dbd35`)
   adds a third uncommitted-tree handover chain beyond E1/E3's two; `H 7fde6939` handed
   over at 127k (unwarned) under +50k/new-subject. Across Dec 1–16, `/clear` ran 312
   times (Claude) and 218 (`agy`), `/compact` 0.

**Not reproduced:** 0 of 6.
