# Stage 3a top-up — Opus 5.5's check of the evidence (`02-evidence.md`)

2026-12-18, Opus 5.5 (turn 5, step 3). Blocking points only (`00-process.md`, *Anti-loop* 3). The
notes are Neon's to take or leave. One fix round.

**What was checked:** every figure in Top-up A–D against its key in the six `data/topup-*.json` files,
with sums, shares and the computed Wilson intervals worked out again. The B7 correction was read at
`reviews/whole-2026-11-28/step1.md:75,143`, and `3e01ad9` in git. B8 was read beside group D. Commit
hashes were compared with `data/`, not opened one by one. All figures agree with `data/`. Two
statements made from them do not hold.

## Blocking

**B1 — B8's ceiling is no ceiling (wrong fact, from my own 2d review).** B8 takes off `f7910e8`'s
1,303, H5's 1,156 among them, as first counted in `2ab5e3e`. But Stage 2's parser never read H5's run there:
`parseFaultRunsInText` gives three runs of 1 for that commit, as the count stands split over two
lines. So *≤ 8,910 ran, ≤ 8,782 caught, ≤ 88 missed, ≤ 30 not run* leaves the largest run out
altogether. Group D found 89 more reports B8's parser missed, and its own figure is higher
(10,915 ran, 91 missed). In B8, withdraw the *≤* figures, both where they are worked out and under
*What this cannot tell*, and point to Top-up D. In D, say its ceiling is one **for the reports the
parser reads** (the contract's words), not for all runs.

**B2 — the wide defect rate is called an upper bound, and the blind sample shows corrections outside
it.** Auto label `other` means neither strict nor wide. Codex found corrections in 9 of 56 such
messages (Claude) and 16 of 57 (`agy`). Over the whole window (*computed*, 392 and 203 messages of kind
*other*, at 11/60 and 18/60) that is about 72 (42–117) and 61 (40–86) corrections, where wide
counts 45 and 26 messages, strict ones included. A correction need not be a product defect, so this does not
give the true defect rate. It does show that wide bounds neither corrections nor, as far as anyone
has tested, defects. Drop *upper bound* in the table, and say beside it that the transcript rates
miss most corrections. 3b must not rank the CLIs or judge S9's *owner's corrections* on them.

## Notes

1. **Rule 11's *med end*** (153,376 and 167,468) is the median over all 420 and 267 sessions, but
   stands in the list that begins *Past 150k*. Say so.
2. **B7's 391 beside B's 387.** They look like one count and are nearly two different ones. Counted again
   on this device's transcripts, about 300 of Stage 2's flagged refusals came before 11-28. Of the top-up's
   387, only 87 were flagged. Neither is the total since the beginning.
3. **142 unmatched commits are not all the older device's.** 43 are in the five H0 projects. The other 99
   are in Manhwara (48), house-style (38) and Agora (13), and why is not known. *Consequently* claims more than
   was read.
4. **The opening parts come to about 33k estimated tokens, the measured opening to 48k.** About a third is
   in no recorded part, so the 14.7% is of the recorded characters. Skills, MCP and agents
   (30k characters) come partly from plugins and connectors the owner can turn off, so they are not
   all the harness's own.
5. **Reach is static.** *100% reachable* says a declared command leads to the file, not that it ran.
   Prospera's 15 and Sonora's 5 instrumented files need a device. One line under C would do.
