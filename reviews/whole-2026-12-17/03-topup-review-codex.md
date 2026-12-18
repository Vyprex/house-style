# Stage 3a top-up · Codex review of turn 2

18 December 2026. I read both readers' shared contract, Neon's two scripts, tests and
mutation lists, and ran all five synthetic suites (53 passed). I also exercised the public
functions on invented records. The examples below are counterexamples, with no estimate of
their frequency. I read no live conversations and ran no historical extraction.

## Blocking points for Neon

1. **B1. Commit rates use two populations.** In `topup-compare.mjs:282–303` the denominator
   comes from each CLI before merging. The numerator at 166–177 uses the merged rows.
   With one shared stratum, one session each and the same sole fix joined by Claude's
   window and agy's interval, I got 1/1 and 0/1. The losing side should have no denominator.
   Two intervals lose both numerators and retain both denominators. The merge and rate tests
   exercise these paths separately. Use the same ownership decision on both sides of each
   rate. For rates over all commits this needs hashes even for commits without roles
   (`topup-git.mjs:448–456`, coordinate with Opus). Alternatively keep the two pre-merge
   populations explicitly separate and omit the disputed comparison. Include pooled results.

2. **B2. An ambiguous join becomes positive evidence.** With the same Rule 14 hash joined
   by interval on both sides, only one session running the check and neither listing it,
   `mergeRule14` returned one joined, one run and 100% evidence (`topup-compare.mjs:451–466`).
   Either session could own it. Keep conflicting runs unknown and show the overlap separately.
   Likewise a lone ambiguous showing is labelled mixed at 402–407. Mixed should require
   evidence for two distinct contributors. A fix by agy before a Claude showing and Claude
   confirmation also gave me a mixed clean episode. Restrict contributors to the episode's
   span (`topup-git.mjs:324–350`) and keep unmatched confirmations without a showing.

3. **B3. A started test earns a pass.** The RUNNING fixture in `topup-agy.test.mjs`
   explicitly expects `ok: true` (reader lines 207–220). Substitute `npm test` for its
   long command, then a commit and showing. `topup-ab.mjs:448–450,721` counts a test
   passed before any completion. Carry pending status through and exclude it from pass
   and failure evidence. Keep it as an attempted invocation. Apply the same distinction
   to any known background starts in Claude.

4. **B4. A shell error can hide a Git refusal.** With a git commit call and GENERIC
   ERROR containing both a short error and a separate content line starting with
   `pre-commit: `, I got zero from `gitRefusals`. At `topup-agy.mjs:217` the nonempty
   error replaces the output. Preserve both fields for command diagnostics, avoiding
   duplicate text and keeping the leading refusal check. Stage 2 already looks at both
   (`transcripts-agy.mjs:385–387`).

5. **B5. Mixed call numbering can abort the extraction.** One planner call at step 1,
   then one with usage and no step, produced `a call twice` from `checkSession`.
   Both get id c1 at `topup-agy.mjs:176–178`. The same holds for two step 1s.
   Use one sequence per conversation or disjoint fallback IDs. Exercise mixed records
   through aggregate, which rejects the session.

## Notes

- **N1.** Missing metadata and a failed database query take the same path
  (`topup-agy.mjs:79–108,254–260`). Count unavailable metadata and unclassified workspaces.
  An unreadable database can hide subagent status. A FIFO queue after a missing result
  can also shift subsequent pairings. Report outstanding uses as a coverage check.
- **N2.** The fixture round trip tests aggregate equality with opening removed.
  Compare normalized events as well, allowing for generated IDs and question wrappers.
  In particular a multiline answer loses its continuation at `topup-agy.mjs:70`.
- **N3.** Pooled shares weight the matched strata differently for each CLI. Use the
  within-stratum figures for comparisons. Sums of session counts are session-periods
  (`topup-ab.mjs:827–832`). If heads differ, inspect the mismatches before reading
  any totals. The episode merge takes Claude's version first.
- **N4.** The plant lists cover both join priorities, ordering, missing opening data
  and CLI validation. The harness at the end of `topup-plant.mjs` accepts any nonzero
  exit. Keep replacements executable and add direct assertions for the examples above.
  No second run of Neon's mutations was needed for this review.
