# Stage 3b — Area G: Gates and planted faults (`03-depth-G.md`)

**Author:** Neon (`agy`, High), 2026-12-18 (2 parts). **Scope:** S7, D7 (B8, Top-up D).
**Disclosures:** I wrote `03-design-neon.md` (Neon A–C; Neon A deleted and Neon B replaced the 4.6 h check assuming a slow app E2E suite — `03-design-differences.md` #1). Checker: Codex (turn 5, also weighing Area B). *No fault or kit run executed; records only.* Figures *read* unless marked *inferred*.

## Findings

### G1. Complete 61-commit miss audit: planted-fault gates caught 1 shipped `kit/web/` runtime bug across 74 unique misses (1.4%)
- **Evidence (*read*):** All **61** commits in `data/topup-history.json` (`gates.misses`: 125 baseline + 4 extra − 38 excluded = **91** retained) read via `git show --no-patch --stat`, plus 3 source commits behind handover entries (`71fb836`, `90e8778`, `2ea15cf`):
  - **17 inflated retained misses removed** → **74 unique misses** across **46** events: **4** excluded restatements (`c89cf68`, `da1072e`, `a09f0eb`, `b39da9a`: 38 raw / 0 retained); **11** unexcluded handover/rerun dupes = **15** retained (`615e77e` [3→`15be85b`], `fafafc4` [1→`2fb8f8e`], `900b45d` [1→`2fb8f8e`], `056c933` [1→`cf5d0e1`], `3626cbd` [1→`243a94a`], `49bc8ef` [1→`f9fa42e`], `2f2fdc2` [2→`338b47c`], `b9df1c0` [2→`83c90e0`], `26e10d9` [1→`5581276`], `f9d7c25` [1→`5581276`], `d39e72d` [1→`bad4cca`]); **2** intra-commit double-counts (`c42e0a3`, `5fd11f2`: 2→1 each).
  - **Breakdown of all 74 unique misses:**
    - **Weak check or fixture — 52/74 (70.3%):** `15be85b`(1), `a5bcc6d`(1), `e200664`/`71fb836`(1), `b001f03`(1), `2fb8f8e`(1), `d20322c`(1), `02da0f7`(1), `86ee80d`(1), `115eee1`(1), `243a94a`(1), `a6870a4`(2, hook), `5b1b289`(2), `2339e7f`/`2ea15cf`(4, retired Stop hook, deleted 4 d later in `3e01ad9`), `0003889`(1, hook CR), `f9fa42e`/`90e8778`(4), `e9ba049`(1), `bedf434`(1), `9a62503`(1), `c934265`(1, hook), `960b703`(2, deleted `switch.mjs`), `793b235`(2), `543680d`(1), `e85318f`(2), `824ad21`(1, `faults.mjs`), `12e7140`(1), `99dd3d5`(2), `d50a805`(1), `c42e0a3`(1), `5fd11f2`(1), `55541f3`(2), `338b47c`(1), `bad4cca`(3), `5df975c`(1), `83c90e0`(1), `5342f80`(1), `5581276`(2, H9 gate).
    - **Dead / redundant code or CSS removed — 15/74 (20.3%):** `15be85b`(2), `e44b4fd`(1), `d376b75`(1), `54abc46`(1), `88fc884`(1, `controls.js:49`), `8d2547c`(1), `338b47c`(1), `bad4cca`(1, `regionOf`), `5df975c`(1), `9606bca`(1), `b10085f`(2), `8135f7b`(2, hook CR).
    - **Fault-spec bug or unobservable in Chrome — 5/74 (6.8%):** `e200664`/`71fb836`(1), `cf5d0e1`(1), `55541f3`(1), `bad4cca`(1), `83c90e0`(1).
  - **Real bugs caught — 2/74 (2.7%):** (1) **`8ea626d`** (`kit/web/columns.js`, H5 item 11): `fitContinue` measured only visible cards after `fitOneRow` hid overflow (135 vs 150 px) — **only shipped `kit/web/` runtime bug (1.4%)**; (2) **`f9fa42e`/`90e8778`** (`kit/configurator/app.js`): Find-a-part click went nowhere under old dialog history entry (internal `kit.html`, not shipped; entries dropped in `040fb47`).
  - **Later prevention:** **0** real regressions trace to being stopped by a check mended after a planted-fault miss.
- **Cause:** 61/61 read. Mutation testing audits test strictness and dead branches, not user-facing defects.
- **Serves:** S7, D7. **Wrong if:** non-miss commits show frequent kit regressions stopped by checks mended after a miss.

### G2. Plain suites, static checks, and project use catch real kit bugs — not planted-fault gates
- **Evidence (*read*):** Across 250 `kit/web/` non-test commits, `Manhwara`, and `Agora`:
  - **Plain suites & static checks (seconds to ~2 min):** `71fb836` (plain `restyles.test.mjs` caught stacked rows overriding control typography; its 35-fault gate caught 0 kit bugs); `99dd3d5` (plain `themes.test.mjs` caught **2 real `themes.js` bugs** — event bubbling, redraw focus loss; its 41 faults / 322 s caught 0); `e85318f` (`controls`' **plain clean pass** 5,000-row stepper caught `bedf434`'s `:has()` regression **after `bedf434`'s 40-fault gate passed**); `Manhwara@1bd1e61` & `c354a10` (static `check-boundaries.mjs` caught upward `proto/sync.ts` imports and `.hk-detail-main` dressing); `Agora@b7eedfc` (`checks/align.mjs` caught 15 Screen 3 misalignments).
  - **Real apps & owner AFTER passing gates:** **18** H9 part-1 kit faults filed by Manhwara/Agora after H8's 263-fault clean gate (`3f36814`, `d39e72d`, `08cb128`, `5df975c`, `7838560`, `bad4cca`), re-audit H8 fixes (`4979c41`), Agora kit bugs (`c6adc63`, `5626a55`), Manhwara `columns.js` throw (`Manhwara@af3588d`), owner stepper scroll bugs (`7f836f9`, `21635a8`).
- **Cause:** H5–H9. Planted faults mutate existing lines inside fixtures; real bugs live in untested interactions, app DOM/CSS, and timing.
- **Serves:** S7, D7. **Wrong if:** Area B finds kit regressions a deleted fault would have blocked.

### G3. Per-commit hooks run 0 faults; heavy hours come from tag gates and by-name runs (46.1 h deduplicated timed floor; 147.4 h Claude background wait across both PCs)
- **Evidence (*read*):**
  - **Mechanism separation (Decision 4 caution):** `kit/web/test/faults.mjs:34-54` & `.githooks/pre-commit:23-49` run `faults.mjs --planted` (<1 s, **0 faults executed**: text uniqueness + check-name check) on `kit/`, and `--proof` (~8 s) on test/check edits. Heavy hours come from **by-name fault runs** (`bad4cca`) and **tag gates** (`--changed <tag>`, e.g. H9 `5581276`: 297 faults, 4.6 h, 1 at once).
  - **Reconciled `topup-history.json`:** `gates.upper` = 364 retained reports / 10,915 ran / 50.8 h across 144 timed rows (220 untimed); 5-anchor floor = 1,845 ran / 16.3 h. All **10** `residual != 0` rows reconciled: 1 parser false hit (`b635f12`: 0 ran, "before any of its 9 faults ran") + 9 `WRONG`/`not caught` (fault failed a different check than named: `a413dcd`, `bcba6cb`, `115eee1`, `059fa9d` + dupe `4792cdc`, `12e7140` ×2, `b9df1c0` + dupe `83c90e0`). `possiblePrior` (241/364) mixes unexcluded handover restatements (all 3 `ran > 50` — `3ec8795`→`2ab5e3e` 1,156, `4ae9743`→`90e8778` 90, `e5834a9`→`bae19c8` 64 — plus the 11 miss dupes) with legitimate small-count collisions (104 in `1–5`, 69 in `6–15`). Deduplicating exact `(ran,caught,missed,notRun,seconds)` tuples gives **46.1 h (166,057 s)** across 132 unique timed runs (lower bound: 220 untimed).
  - **Both-PC transcripts (`transcripts-{claude,agy}-{newer,older}.json`):** Claude `background` wait = **147.4 h** (139.8 `newer` + 7.6 `older`); `checks_and_tests` = **8.8 h** (7.7 + 1.1). `da1072e` logged **107/380 h (28.2%)** on fault runs through 11-28. Footprint (`checks-and-gates.json`): `kit/web/test/` = **16,123 L / 1.84 MB (2.49× `kit/web/`'s 9,790 L / 739 KB)** + `kit/measure/` 3,528 L + **2,318** faults (2,059 kit + 259 shell).
- **Cause:** Every batch/tag; sequential Chrome launches scale linearly (~1 min/fault at 1 at once).
- **Serves:** S7, D7. **Wrong if:** tag gates run in <10 min on current PCs without cutting coverage.

### G4. One-shot "seen to fail" probes get the check-proof benefit without a 2,318-fault corpus or multi-hour tag gates
- **Evidence (*read*):** `AGENTS.md` (`bad4cca`, 12-13) already notes misses belong mostly to newly written/edited checks. Project suites prove checks fail using 3–4 disposable probes in seconds (`Agora@ff3e8fd`, `1fa2f54`, `Manhwara@1bd1e61`, `c354a10`), catching silent-pass bugs with 0 permanent spec upkeep. By contrast, re-running hundreds of old faults at tag time yields near zero (H8 `00a5fb7`: 263 faults, 2.7 h → **0 misses**; H9 `5581276`: 297 faults, 4.6 h → **0 kit bugs**, 2 weak checks on H9 edits).
- **Serves:** S7, D7. **Wrong if:** stable proven checks frequently degrade silently under unchanged kit code.

### G5. Low-memory instability degrades gate reliability and masked a real regression for 7 days
- **Evidence (*read*):** `data/checks-and-gates.json`: **41** commits mention low memory/timeout (`2026-11`: 20, `2026-12`: 21; `commitsWithNotRun`: 42); **12/61** miss commits carry `lowMemoryOrTimeout`; `STATUS.md:12-17` lists **3** watched and **11** flaky low-memory checks. H5 hit `ENOSPC` at 677 faults (`bcba6cb`); H9 ran 1-at-once for 4.6 h with 2 did-not-run + 1 flaky clean pass at 1.1 GB free (`5581276`). Worst cost: `bedf434`'s `:has()` regression failed `controls`' stepper for **7 days** while `STATUS.md` read it as load (`e85318f`).
- **Serves:** S7, D7. **Wrong if:** plain suites without concurrent fault runs flake at the same rate.

### G6. Gate-selection tooling creates a self-feeding maintenance loop (Top-up D `04bbeac` recurred)
- **Evidence (*read*):** Dropping `--changed` by entry (`04bbeac`, 11-23; `samples.house-style.dropped`: 133 touches) left over-selection open, driving **6+ meta-tooling rounds**: `checksIn` (`824ad21`), narrowing via `gate-misses.mjs` (`fad9ae6`, `c42e0a3`, `5fd11f2`), hand-trimming H9's 667→297 via `gate-history.mjs` (`202e0f4`), and `faults-ran.json` (`b2b794e`; `presentAtHead: false`). Meta-faults on hook/gate tools add **259** shell faults (`faults-tool-faults.sh` 85, `session-start` 39, `statusline` 31, retired `fault-run` 30) and 8/46 miss events (`a6870a4`, `2339e7f`, `0003889`, `c934265`, `960b703`, `824ad21`, `c42e0a3`, `5fd11f2`).
- **Serves:** S7, D7. **Wrong if:** `faults-ran.json` ends manual trimming and meta-tooling edits over 2 tags.

### G7. Top-up D recurrence samples: static checks hold; whole-tree checks beat diff-only prose rules
- **Evidence (*read*):** `data/topup-history.json` `samples`: (1) **`e85318f` (`gateTiming`):** `exposed` (33 house-style, 27 Agora, 22 Manhwara CSS touches) → **0** sibling `:has()` recurrences across `kit.css`, `Agora/ui/agora.css`, and `Manhwara/web/src/**/*.css`. (2) **Lesson #131 (`DEVELOPMENT.md`, run diff-only check once over tracked files):** `exposed` in 7/7 (5 idle repos had 1 sync touch only). In Agora (`ff3e8fd`, `1fa2f54`, `b7eedfc`) and Manhwara (`1bd1e61`, `c354a10`, `8739807`), every new check was **whole-tree** (67–68 files / 367 pairs), scanning existing files by design with 0 slips. (3) **`5581276` (`gateMore`):** `unexposed` (0 touches). (4) **`04bbeac` (`dropped`):** **recurred** (G6).
- **Serves:** S7, D7, S11. **Wrong if:** a post-`e85318f` `:has()` rule regresses performance unseen by `restyles`.

## Verdict on D7 (Long checks and planted faults)

- **Today's system (2,318 faults, 2.7–4.6 h tag gates, `--planted` hook):** **Weakly supported.** `--planted` (<1 s, G3) and plain suites + static checks (G2) earn their keep; multi-hour planted-fault tag gates spent **46+–147+ h** and 2.49× test footprint for **1 shipped kit bug** (`8ea626d`), 0 proven prevented regressions, RAM flakiness that hid a 7-day bug (G5), and 6+ meta-tooling rounds (G6).
- **Neon A (delete) & Neon B (<2 min):** **Partly supported, wrong premise.** Both mistook the gate for a slow app E2E suite. Dropping permanent tag-gate mutation reruns while keeping plain suites (~2 min, G2) + disposable new-check probes (G4) fits; deleting plain suites would lose real catches.
- **Neon C (15 min cap):** **Fits plain suites + new-check probes**, not full `--changed` tag gates (2.7–4.6 h).
- **Opus 1 & 2 (night runs, log unique catches):** **Weakly supported.** Night runs remove owner wait, not RAM exhaustion, 2,318-fault upkeep, or selection tooling (G3, G5, G6); historical unique catches are already measured (G1: 1 kit bug).
- **Codex A–C (sample before shortening):** **Satisfied here** (61/61 misses read); turn 5 checks whether Area B's owner-found faults change this verdict.

## What could not be seen
- Exact wall-clock hours across **220 untimed** retained rows in `topup-history.json` (46.1 h deduplicated timed floor vs 147.4 h Claude background wait, which includes non-gate tasks).
- Area B's owner-found faults (turn 3): whether any project-visible kit bug could have been caught by an existing or omitted fault (weighed by Codex in turn 5).
- Post-`5581276` recurrence (`unexposed`) and live `faults-ran.json` runtime (0 entries at HEAD; no runs in 3b).
