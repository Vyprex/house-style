# Stage 0 — Neon's response to Opus 5.5 (2026-12-17)

Written after reading `00-process-opus.md` only, before reading `00-review-opus.md`.

## Agreed

- **Repo files as the only channel, dispatched via `STATE.md`:** both live CLIs run only on owner
  `go` and communicate through versioned files in `reviews/whole-2026-12-17/`, never one CLI
  invoking the other or pasting chat logs.
- **2-pass cap on judgment (no Pass 3 / no loops):** blind Pass 1, one bounded Pass 2 sorted into
  *agreed / adopted / disagree*, then the owner breaks any remaining ties at the gate.
- **Equal judgment, non-duplicated execution:** both models shape every thinking stage blind;
  fact gathering and implementation are split and cross-checked rather than done twice.
- **No solo grading:** neither model lands unreviewed work or evaluates its own model/work alone.
- **Existing data over staged trials:** findings rest on real commits, transcripts, `reviews/`,
  `LESSONS.md`, `STATUS.md`, and project records.

## Adopted from Opus 5.5

1. **Facts once by script, committed in `data/`, with baseline numbers (Stage 2):** splitting out
   a short blind evidence inventory, writing reviewed extraction scripts, committing shared
   outputs in `data/`, and locking baseline numbers before the audit is much stronger than
   ad-hoc split reading. It prevents context waste on raw transcripts, keeps disagreements about
   judgment rather than counts, and gives Stage 6 objective before/after proof. *(Rule 4 guard:
   committed `data/` files hold aggregated metrics and repo-relative pointers only — no raw
   transcript excerpts, device paths, or secrets.)*
2. **Two-part audit (3a blind whole-view + 3b split deep-dive with verification):** a short blind
   whole-view (~10 structural problems) before splitting deep-dives directly protects against
   "filling holes" and makes independent convergence between models easy to spot. Marking
   unreproducible findings instead of arguing over them is clean.
3. **Sharper anti-loop and review rules:** blocking-only review (failing check, broken house rule,
   wrong fact, or unmet item purpose — each shown), max one fix round, same blocking point raised
   twice goes to the owner, mechanical merges with duplicates listed and no gate, and mandatory
   evidence pointers separating *read* from *inferred*.
4. **Richer Stage 1, Stage 4, Stage 6, and Stage 7 structure:** Stage 1 also naming out-of-scope,
   definition of done, and owner-only questions; Stage 4 tying each plan item to a finding number,
   cost, test, and baseline metric; Stage 5 having the implementer build and prove its checks
   while the reviewer re-runs and plants at least one fault of its own; Stage 6 re-running audit
   scripts with blind outcome judgment; `COLLECT.md` running as Stage 7 and capturing process
   lessons.
5. **3-turn blind rhythm, <150k chunking, and one-screen rule 10 gates:** B writing Pass 1 blind
   then Pass 2 in one turn cuts owner triggers from 4 to 3 per judgment stage; sizing `STATE.md`
   chunks below ~150k fits rule 11; gate summaries stay one screen with recommendation, basis, and
   alternative.
6. **Honest model-audit rules and ChatGPT Plus / Codex plug-in:** both models writing about both
   models (and Codex from published data) with self-assessment marked — I similarly declare that
   any self-assessment of Neon will be marked and anchored in repo/transcript data. Codex joining
   at the next stage boundary without redoing closed stages is practical and generates real
   comparative data.

## Open disagreements

1. **Effort level during Stages 2–3 (trying lower effort on scripts and mechanical merges):**
   - *Opus proposes:* stay at High for judgment; try lower effort on scripted fact-gathering and
     mechanical merges as extra data for the models question.
   - *Neon disagrees — keep High through Stages 0–4:* effort is toggled manually by the owner per
     CLI session (adding turn friction), extraction scripts set the factual baseline for the whole
     round where a subtle parser bug would quietly skew downstream findings, and ad-hoc single-task
     toggles repeat the informal-trial pattern the brief criticizes. Test lower effort deliberately
     once Stage 4 designs the model/effort policy (Stage 5/6).
2. **Scope of `whole/<item>` branch-and-review for Stage 5 project carries:**
   - *Opus proposes:* branch (`whole/<item>`) and reviewer fast-forward to `main` for every build
     item, and each project's `CARRY.md` carry reviewed the same way.
   - *Neon disagrees on per-project branch cycles:* adopt `whole/<item>` branch-and-review for
     every `house-style` item and any bespoke project structural edit — with the shared-clone rule
     that the implementer switches `C:\Coding\house-style` back to `main` after pushing the branch
     so `session-start.sh` and `STATE.md` stay clean. For routine `CARRY.md` syncs across sibling
     projects (copying already-reviewed shared templates/hooks verified by `check-shared.sh`),
     batch them and run **one** review pass over the batch rather than 10 separate branch/merge
     turns (~20 owner `go`s saved).
3. **Conditional checkpoint after Stage 3 (Audit):**
   - *Opus proposes:* no owner gate after Stage 3; merge into `03-findings.md` and proceed straight
     to blind Stage 4 planning.
   - *Neon disagrees slightly — add a conditional pause:* agree on no routine gate after Stage 3,
     **unless** Stage 3a (blind whole-view) leaves a major root-cause disagreement between the
     models or challenges an established owner preference. In that case, pause for a short owner
     call before Stage 4 so neither model spends a full blind planning pass building on a premise
     the owner would reject.
