# Process proposal — Neon (blind, 2026-12-17)

Neon's independent proposal for how Neon (`agy`) and Opus 5.5 (`claude`) should collaborate
equally on `reviews/whole-2026-12-17/`. Opus 5.5 should write `00-process-opus.md` before reading
this file, then both cross-review and agree on `00-process.md` with the owner.

## Proposed setup

Two equal live sessions (`agy` Neon and `claude` Opus 5.5) working in `C:\Coding\house-style` and
communicating through versioned files in `reviews/whole-2026-12-17/`.

## Stages

1. **Interpret the brief (blind first, then merge):**
   - Each reads `owner-brief.md` and writes `01-interpret-neon.md` / `01-interpret-opus.md` without
     reading the other's file first (prevents anchoring / whoever goes first framing the round).
   - Each then reads the other's file, critiques blind spots and disagreements, and both produce
     `01-scope.md` with open calls surfaced for the owner.
2. **Evidence & audit (split, then cross-check):**
   - Split evidence gathering across the repos, transcripts, `CARRY`/`HEALTH` history, Agora's
     setup and repeated mistakes, project drift, and existing usage/benchmark data (`02-audit-*.md`).
   - Before planning, each spot-checks the other's claims against the real files/logs so no
     unverified claim enters the plan.
3. **Plan (blind first on architecture, then merge):**
   - Independent proposals (`03-plan-neon.md`, `03-plan-opus.md`), cross-critique, then one merged
     `03-plan.md` with explicit disagreements highlighted for the owner's go/no-go.
4. **Implementation (non-overlapping ownership + cross-review):**
   - Split work by non-overlapping files or alternate commits.
   - Neither model lands unreviewed changes alone: the other reviews each diff.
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
