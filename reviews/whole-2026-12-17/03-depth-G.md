# Stage 3b — Area G: Gates and planted faults (`03-depth-G.md`) — PART 1 DRAFT

**Status:** Part 1 of 2 (61/61 miss commits read & classified; handover past 150k per rule 11). Part 2 completes: (a) verify 3 source commits behind handover/restatement miss entries (`71fb836`, `90e8778`, `2339e7f`'s Stop-hook fix); (b) deduplicate `topup-history.json` `possiblePrior` / `residual` rows + include `older` device transcript hours; (c) separate plain-suite catches vs gate catches vs owner/project-found kit bugs; (d) read Top-up D recurrence samples (`04bbeac`, `e85318f`, `5581276`, lesson #131); (e) finalize `G1`–`G10`, D7 verdict, *What could not be seen*, and trim to ≤ 12 KB.

**Author:** Neon (`agy`, High), 2026-12-18. **Scope:** S7, D7 (B8, Top-up D).
**Disclosures:** I authored `03-design-neon.md` (Neon A–C, where Neon A deletes and Neon B replaces the 4.6 h check under the mistaken premise that it was a slow app E2E suite — `03-design-differences.md`, *What the designs could not know* #1). Checker: Codex (turn 5, also weighing Area B's faults). *No fault or kit run executed; records only.*

## Part 1 Verified Findings (from reading all 61 miss commits + gate tools)

### Verified mechanism separation (Decision 4 caution)
- *Read* `kit/web/test/faults.mjs:34-54` and `.githooks/pre-commit:23-49`:
  - Per-commit hook on `kit/` runs `faults.mjs --planted` (<1 s, **runs 0 faults**; checks text uniqueness + check-name existence only).
  - Per-commit hook on `kit/web/test/` or `checks/browser.mjs` runs `faults.mjs --proof "a change's faults" "faults edited since the last commit"` (~8 s).
  - Heavy execution is **separate**: (a) new/edited faults run by name when written (rule since `bad4cca`, 12-13), and (b) the tag gate (`faults.mjs --changed <last tag>` with `faults-ran.json`), e.g. H9 gate `5581276` = 297 faults, 4.6 h.

### Complete audit of all 61 miss commits in `data/topup-history.json` (`gates.misses`: 125 raw / 91 retained misses)
Every one of the 61 commits was read (`git show --no-patch` + `--stat`):
1. **Excluded restatements (already removed in Top-up D; 4 commits, 38 raw / 0 retained):**
   - `c89cf68` (1, repeats `86ee80d`), `da1072e` (33, 11-28 summary), `a09f0eb` (2, H7 tag), `b39da9a` (2, H9 tag).
2. **Unexcluded restatements / in-flight handovers / intra-commit duplicates (12 handover/restatement commits + 3 re-runs/double-counts = 25 retained misses inflate `91` down to ~66 unique misses; exact count verified after inspecting `71fb836`, `90e8778`, `2339e7f` in Part 2):**
   - Pure `STATUS.md`/handover duplicates of another miss commit: `615e77e` (3, repeats `15be85b`), `fafafc4` (1, pre-commit of `2fb8f8e`), `900b45d` (1, repeats `2fb8f8e`), `056c933` (1, repeats `cf5d0e1`), `3626cbd` (1, repeats `243a94a`), `49bc8ef` (1, partial 10/73 of `f9fa42e`), `2f2fdc2` (2, pre-commit of `338b47c`), `b9df1c0` (2, pre-commit of `83c90e0`), `26e10d9` (1, partial 135/297 of `5581276`), `f9d7c25` (1, partial 206/297 of `5581276`). (Subtotal: 10 commits, 15 retained misses.)
   - `STATUS.md`/doc commits citing a separate non-listed source commit (to inspect in Part 2): `e200664` (2, cites `71fb836`), `2339e7f` (4, cites retired fault-run Stop hook fix), `88fc884` (1, uncommitted recipes handover — dead guard in `controls.js:49` dropped before commit), `f9fa42e` (5, uncommitted `kit.html` rework handover — committed in `90e8778`).
   - Same miss counted twice across/within commits: `c42e0a3` (2 = same 1 miss at HEAD & `fad9ae6~1`), `5fd11f2` (2 = same 1 miss stated twice in one commit msg), `d39e72d` (1 = re-run of 1 of `bad4cca`'s 5 misses before deletion).
3. **Classification of unique misses across all 45 non-duplicate miss events (~66 unique misses):**
   - **Weak / imprecise test check or fixture (~42 misses, ~64%):** `15be85b` (1/3), `a5bcc6d` (1), `b001f03` (1), `2fb8f8e` (1), `d20322c` (1), `02da0f7` (1), `86ee80d` (1), `115eee1` (1), `243a94a` (1), `a6870a4` (2, hook), `5b1b289` (2), `0003889` (1, hook Windows awk CR), `f9fa42e` (4/5, verify `90e8778`), `e9ba049` (1), `bedf434` (1), `9a62503` (1), `c934265` (1, hook), `960b703` (2, deleted `switch.mjs`), `793b235` (2), `543680d` (1), `e85318f` (2), `824ad21` (1, `faults.mjs`), `12e7140` (1), `99dd3d5` (2), `d50a805` (1), `c42e0a3` (1, `faults.mjs`), `5fd11f2` (1, `faults.mjs`), `55541f3` (2/3), `338b47c` (1/2), `bad4cca` (3/5), `5df975c` (1/2), `83c90e0` (1/2), `5342f80` (1), `5581276` (2, H9 gate).
   - **Dead / redundant code or CSS removed (~15 misses, ~23%):** `15be85b` (2/3), `e44b4fd` (1), `54abc46` (1), `d376b75` (1), `88fc884` (1), `8d2547c` (1), `338b47c` (1/2), `bad4cca` (1/5, `regionOf` blur), `5df975c` (1/2), `9606bca` (1), `b10085f` (2), `8135f7b` (2, hook Windows CR).
   - **Fault-spec bug or unobservable in Chrome (~4 misses, ~6%):** `cf5d0e1` (1), `55541f3` (1/3), `bad4cca`/`d39e72d` (1/5), `83c90e0` (1/2).
   - **Real product / kit bugs caught by a planted-fault miss (2 found so far, ~3%):**
     1. **`8ea626d` (`kit/web/columns.js`, H5 item 11):** `continue unmeasured at first` miss revealed `fitContinue` only measured visible cards after `fitOneRow` hid overflow cards (135 vs 150 px on re-measure). **Only 1 confirmed `kit/web/` runtime bug across all 61 miss commits.**
     2. **`f9fa42e` / `90e8778` (`kit.html` configurator):** 1 of 5 misses fixed a configurator bug ("a found part clicked with the pointer went nowhere" — confirm exact diff in `90e8778` in Part 2; internal configurator, not shipped to apps).
   - **Pending 2 source commits to verify in Part 2:** `71fb836` (2 misses cited in `e200664`), Stop-hook commit cited in `2339e7f` (4 misses).
   - **Notable contrast already seen in the miss commits:**
     - `bedf434`'s gate ran 40 faults, found 1 weak check, and **missed** the real `:has()` performance regression `bedf434` itself introduced (which broke `controls`' 5,000-row stepper for 7 days until `e85318f` bisected it — caught by `controls`' **plain clean pass**, not planted faults!).
     - `99dd3d5`: writing the plain `themes` suite caught **2 real `themes.js` bugs** (dialog events bubbling out of `hk-themes`, redraw losing opener focus); its 41 planted faults (322 s) found only 2 missing defensive non-pointer checks.
     - `5581276` (H9 tag gate, 297 faults, 4.6 h, 1 at once): caught **0 real kit bugs** (2 weak checks + 2 low-memory/timeout did-not-run).
