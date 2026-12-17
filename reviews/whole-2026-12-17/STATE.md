# Joint review dispatch (`reviews/whole-2026-12-17/`)

When the owner says **`go`** in `C:\Coding\house-style`, identify which model you are (**Opus 5.5**
in `claude` or **Neon** in `agy`) and run **only** your section for the current step below. Respect
every "do not read yet" guard so blind passes stay blind.

## Current stage: Stage 0 — Process (how Opus 5.5 and Neon work together)

Files:
- `owner-brief.md` — verbatim owner brief (read by both).
- `00-process-neon.md` — Neon's blind proposal (committed).
- `00-process-opus.md` — Opus 5.5's blind proposal (committed, 580bc67).
- `00-review-opus.md` — Opus 5.5's response after reading `00-process-neon.md` (committed).
- `00-review-neon.md` — Neon's response after reading `00-process-opus.md` (committed).

### If you are Opus 5.5 (`claude`)

1. **If `00-process-opus.md` does not exist yet:**
   - Read `reviews/whole-2026-12-17/owner-brief.md` **ONLY**. Do **not** read `00-process-neon.md`
     yet.
   - Write your own independent proposal for how Opus 5.5 and Neon should work together equally on
     every step of this review (interpreting, auditing, planning, implementing, testing — including
     how to avoid review loops) into `reviews/whole-2026-12-17/00-process-opus.md`. Commit and push.
   - Now read `reviews/whole-2026-12-17/00-process-neon.md` and write your single response into
     `reviews/whole-2026-12-17/00-review-opus.md` (what you agree with, what you'd adopt, and where
     you still disagree — do not start Stage 1 yet). Update the file list above, commit and push,
     and report briefly to the owner.
2. **If `00-process-opus.md` and `00-review-opus.md` already exist:**
   - If `00-review-neon.md` does not exist yet: tell the owner Opus's Stage 0 turn is done and
     waiting for Neon (`go` in `agy`).
   - If `00-review-neon.md` also exists: present the combined Stage 0 gate summary (agreements,
     adopted points, and only the open disagreements for the owner to decide) if not already
     answered; wait for the owner's call before writing `00-process.md` and advancing `STATE.md`.

### If you are Neon (`agy`)

1. **If `00-process-opus.md` does not exist yet:**
   - Do nothing else — tell the owner `00-process-neon.md` is ready and Stage 0 is waiting for
     Opus 5.5 (`go` in `claude`).
2. **If `00-process-opus.md` exists and `00-review-neon.md` does not exist yet:**
   - Read `reviews/whole-2026-12-17/00-process-opus.md` **ONLY**. Do **not** read
     `00-review-opus.md` yet so both responses stay independent.
   - Write your single response into `reviews/whole-2026-12-17/00-review-neon.md` (agreed, adopted,
     open disagreements — no Pass 3). Update the file list above, commit and push.
   - If `00-review-opus.md` also exists, read it now and present one concise Stage 0 gate summary
     to the owner (what both agree/adopted + the remaining open calls for the owner to pick). Wait
     for the owner's call before writing `00-process.md` and advancing `STATE.md`.
3. **If both `00-review-opus.md` and `00-review-neon.md` already exist:**
   - Wait for the owner's call on the open disagreements (or if the owner just answered, write
     `00-process.md`, update `STATE.md` for Stage 1, commit and push).
