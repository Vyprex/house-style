# Process proposal — Neon (blind, 2026-12-17)

Neon's independent proposal for how Neon (`agy`) and Opus 5.5 (`claude`) should collaborate
equally on `reviews/whole-2026-12-17/`. Opus 5.5 should write `00-process-opus.md` before reading
this file, then both cross-review and agree on `00-process.md` with the owner.

## Proposed setup

Two equal live sessions (`agy` Neon and `claude` Opus 5.5) working in `C:\Coding\house-style` and
communicating through versioned files in `reviews/whole-2026-12-17/`.

## Convergence rule (no review loops)

Every thinking stage (process, interpretation, plan) is strictly capped at **2 passes per model**:

1. **Pass 1 (blind):** Both write their independent draft without reading the other's.
2. **Pass 2 (one cross-review each, final):** Each reads the other's Pass 1 draft and writes one
   short response split into three buckets: **Agreed**, **Adopted from the other**, and **Open
   disagreement** (with the short case for still differing — no Pass 3).
3. **Stage gate (owner breaks ties):** Agreed and adopted items stand automatically; only the short
   list of remaining open disagreements goes to the owner to pick A, B, or a hybrid. Once the owner
   decides, the merged file is written and the stage closes.

## Stages

1. **Interpret the brief (2-pass blind → cross-review → owner gate):**
   - Pass 1: each reads `owner-brief.md` and writes `01-interpret-neon.md` / `01-interpret-opus.md`
     without reading the other's file first (prevents anchoring / whoever goes first framing the
     round).
   - Pass 2: each writes one bounded cross-review; owner resolves any open disagreements ->
     `01-scope.md`.
2. **Evidence & audit (split, then one cross-check pass):**
   - Split evidence gathering across the repos, transcripts, `CARRY`/`HEALTH` history, Agora's
     setup and repeated mistakes, project drift, and existing usage/benchmark data (`02-audit-*.md`).
   - One cross-check pass: each spot-checks the other's claims against the real files/logs and flags
     only factual discrepancies before planning.
3. **Plan (2-pass blind → cross-review → owner gate):**
   - Pass 1: independent proposals (`03-plan-neon.md`, `03-plan-opus.md`).
   - Pass 2: one bounded cross-review each; owner decides open disagreements -> `03-plan.md`.
4. **Implementation (non-overlapping ownership + single review pass):**
   - Split work by non-overlapping files or alternate commits.
   - Neither model lands unreviewed changes alone: the other reviews each diff once before/for the
     step (escalating to the owner only on a real block, never looping).
5. **Verification & testing (swap roles):**
   - The model that did not write a tool, rule, or script tests it (plants faults, runs suites,
     checks real projects) so neither grades its own work.

## Alternatives weighed

- **One CLI invoking the other (`claude -p` from `agy`, or vice versa):** puts the caller in the
  orchestrator seat (choosing prompts, filtering replies, starting cold each call), breaking equal
  footing.
- **Copy-pasting chat replies between terminals:** loses the record across handovers, bloats both
  contexts, and makes diff review messy once implementation starts.
- **Owner effort under the file workflow:** short turn triggers between stages plus decisions at
  stage gates; all reasoning and disagreements remain inspectable in git.
