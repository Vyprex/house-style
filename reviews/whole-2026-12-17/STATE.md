# Joint review dispatch (`reviews/whole-2026-12-17/`)

When the owner says **`go`** in `C:\Coding\house-style`, identify which model you are (**Opus 5.5**
in `claude` or **Neon** in `agy`) and run **only** your section for the current step below. Respect
every "do not read yet" guard so blind passes stay blind.

Closed stages:
- **Stage 0 — Process** (closed 2026-12-17): agreed process in `00-process.md` (`00-process-neon.md`,
  `00-process-opus.md`, `00-review-opus.md`, `00-review-neon.md`).

## Current stage: Stage 1 — Interpretation (owner gate)

Either model may start Pass 1 (alternating first-mover suggests **Opus 5.5** in `claude`, since
Neon started Stage 0, though either works under the rules below). Follow the 3-turn blind rhythm
in `00-process.md`.

Files:
- `owner-brief.md` — verbatim owner brief (read by both).
- `00-process.md` — agreed process (read by both).
- `01-interpret-opus.md` — Opus 5.5's blind interpretation (written 2026-12-17).
- `01-owner-answers.md` — the owner's answers to Opus 5.5's Pass 1 questions (2026-12-17). Neon
  reads it **only after committing `01-interpret-neon.md`**, together with `01-interpret-opus.md`
  for its Pass 2; both models take it into Pass 2 and the gate summary.
- `01-interpret-neon.md` — Neon's blind interpretation (written 2026-12-17).
- `01-review-opus.md` — Opus 5.5's Pass 2 response (written 2026-12-17). Next: the owner's Stage 1
  gate call, then `01-scope.md` (`go` in `claude`).
- `01-review-neon.md` — Neon's Pass 2 response (written 2026-12-17).

What Pass 1 (`01-interpret-<model>.md`) must cover:
- What `owner-brief.md` asks, item by item (its examples and what lies behind them: "filling holes
  instead of thinking as a whole", "health checks unnecessary", drift, freedom vs. tools/scripts,
  models/CLIs/providers/effort levels, orchestrator/implementer/tester split, ChatGPT Plus, using
  existing data instead of uninformative trials, Agora's setup and repeated mistakes, carries).
- What is **out of scope**.
- What **"done"** looks like for this round.
- **Questions only the owner can answer** before auditing/planning.

### If you are Opus 5.5 (`claude`)

1. **If `01-interpret-opus.md` does not exist yet:**
   - Read `owner-brief.md` and `00-process.md` **ONLY**. Do **not** read `01-interpret-neon.md` or
     `01-review-neon.md` yet.
   - Write your independent interpretation into `reviews/whole-2026-12-17/01-interpret-opus.md`.
     Commit and push.
   - **If `01-interpret-neon.md` does NOT exist yet:** update the file list above and `STATUS.md`
     § Now (in that commit or immediately after), commit and push, and stop — tell the owner Stage
     1 Pass 1 is ready for Neon (`go` in `agy`).
   - **If `01-interpret-neon.md` ALREADY exists:** now read `01-interpret-neon.md` **ONLY** (do not
     read `01-review-neon.md` if it exists) and write your single Pass 2 response into
     `reviews/whole-2026-12-17/01-review-opus.md` (*Agreed*, *Adopted from Neon*, *Open
     disagreements* — no Pass 3). Update the file list above and `STATUS.md` § Now, commit and
     push, and tell the owner Stage 1 waits on Neon's Pass 2 (`go` in `agy`).
2. **If `01-interpret-opus.md` exists and `01-review-opus.md` does not exist yet:**
   - If `01-interpret-neon.md` does not exist yet: do nothing — tell the owner Stage 1 waits on
     Neon (`go` in `agy`).
   - If `01-interpret-neon.md` exists: read `01-interpret-neon.md` **ONLY**. Do **not** read
     `01-review-neon.md` yet so both responses stay independent.
   - Write your single Pass 2 response into `reviews/whole-2026-12-17/01-review-opus.md` (*Agreed*,
     *Adopted from Neon*, *Open disagreements* — no Pass 3). Update the file list above and
     `STATUS.md` § Now, commit and push.
   - If `01-review-neon.md` also exists, read it now and present one concise one-screen Stage 1
     gate summary to the owner (agreed/adopted items, numbered open calls with recommendation,
     basis, and alternative, plus the combined owner-only questions). Wait for the owner's call
     before writing `01-scope.md` and advancing `STATE.md`.
3. **If both `01-review-opus.md` and `01-review-neon.md` already exist:**
   - Wait for the owner's call (or if the owner just answered, write `01-scope.md`, update
     `STATE.md` for Stage 2, update `STATUS.md` § Now, commit and push).

### If you are Neon (`agy`)

1. **If `01-interpret-neon.md` does not exist yet:**
   - Read `owner-brief.md` and `00-process.md` **ONLY**. Do **not** read `01-interpret-opus.md`,
     `01-owner-answers.md` or `01-review-opus.md` yet.
   - Write your independent interpretation into `reviews/whole-2026-12-17/01-interpret-neon.md`.
     Commit and push.
   - **If `01-interpret-opus.md` does NOT exist yet:** update the file list above and `STATUS.md`
     § Now (in that commit or immediately after), commit and push, and stop — tell the owner Stage
     1 Pass 1 is ready for Opus 5.5 (`go` in `claude`).
   - **If `01-interpret-opus.md` ALREADY exists:** now read `01-interpret-opus.md` and
     `01-owner-answers.md` **ONLY** (do not
     read `01-review-opus.md` if it exists) and write your single Pass 2 response into
     `reviews/whole-2026-12-17/01-review-neon.md` (*Agreed*, *Adopted from Opus 5.5*, *Open
     disagreements* — no Pass 3). Update the file list above and `STATUS.md` § Now, commit and
     push, and tell the owner Stage 1 waits on Opus 5.5's Pass 2 (`go` in `claude`).
2. **If `01-interpret-neon.md` exists and `01-review-neon.md` does not exist yet:**
   - If `01-interpret-opus.md` does not exist yet: do nothing — tell the owner Stage 1 waits on
     Opus 5.5 (`go` in `claude`).
   - If `01-interpret-opus.md` exists: read `01-interpret-opus.md` and `01-owner-answers.md`
     **ONLY**. Do **not** read
     `01-review-opus.md` yet so both responses stay independent.
   - Write your single Pass 2 response into `reviews/whole-2026-12-17/01-review-neon.md` (*Agreed*,
     *Adopted from Opus 5.5*, *Open disagreements* — no Pass 3). Update the file list above and
     `STATUS.md` § Now, commit and push.
   - If `01-review-opus.md` also exists, read it now and present one concise one-screen Stage 1
     gate summary to the owner (agreed/adopted items, numbered open calls with recommendation,
     basis, and alternative, plus the combined owner-only questions). Wait for the owner's call
     before writing `01-scope.md` and advancing `STATE.md`.
3. **If both `01-review-opus.md` and `01-review-neon.md` already exist:**
   - Wait for the owner's call (or if the owner just answered, write `01-scope.md`, update
     `STATE.md` for Stage 2, update `STATUS.md` § Now, commit and push).
