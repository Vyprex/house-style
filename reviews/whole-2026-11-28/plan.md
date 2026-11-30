# The review before the carry — plan

Agreed by the owner on 2026-11-28 (*sounds good*, and: the projects' code quality is not to be
lost). The kit's next work and Manhwara's carry both wait on Manhwara's tags Round, so house-style
looks at its whole now, before carrying anything more, and carries once afterwards.

## Measured at the start (2026-11-28, the newer device)

- Since **Last collected** (2026-11-05 12:19): 848 commits in Manhwara, 838 in house-style, 8–11
  in each other project.
- `LESSONS.md`: 160 KB (about 40k tokens), 135 entries under *Open*, all since the last
  collection, none decided; `COLLECT.md` step 1 reads it whole.
- House-style's 838 commits: 409 are `STATUS:` commits (§ Now rewritten about 7,500 lines' worth);
  152 are on faults, gates or whole runs. Of the 135 open lessons, 32 are on those.
- Rules held in words slip again: "Edits by `sed -i` a fifth time", "The watch's lesson, a third
  time", "A whole run started on § Now's word again, a day after the entry against it". A hook in
  their place costs too: the fault-run hook's send-backs were 104 of 129 false.
- Tokens (`node tools/sessions.mjs`, 740 sessions): a house-style session opens at about 49k,
  mostly Claude Code's own; house-style's own reading at a start is a few thousand. It ends at
  about 153k. Of all cost, rereading what a session added is 31%, its opening 27%; of what it
  adds, shell reads are 44%. The tokens go in the work, not in reading the rules at a start.

## The budget

Each step leaves `templates/CLAUDE.md`, `LESSONS.md` and the prompts shorter in bytes than it found
them; anything new replaces something.

## The steps

Each about a session, each ending in numbered decisions for the owner.

1. **The whole picture, top down.** House-style, the kit, the interface, the projects, the hooks
   and checks, the prompts: each part's cost (commits, time, tokens, lessons it produced) against
   what it caught or spared; deeper only where the cost is. Whether another direction is better
   (for example: fault runs only at a tag; § Now written in the work's own commit). And **the
   projects' code**, sampled in Manhwara and one other: one thing done in many places (Manhwara's
   screens drifted until centralised), logging twice, needless complexity, assumptions no longer
   true — measured, so its size is a figure. The older device's figures (§ Now) go in if they come.
2. **The lessons pruned.** Each of the 135: held by a tool already → closed; slipped again and a
   tool can see it → one hook or check; folded into a rule that exists; or dropped. *Decided* moves
   to an archive nothing reads whole.
3. **The collection** (`COLLECT.md`), by the same filter: Manhwara's commits read by a subagent; its
   screens' drift until centralised is the main candidate (behaviour two places share lives once).
4. **The groundwork for the projects.** Prevention by tools where one can see it (for example
   duplicated code at the pre-commit), and one prompt for a project's health pass on the list of
   step 1 (one thing in many places, logging twice, needless complexity, assumptions no longer
   true), one shape for every project, done in each project at its Round.
5. **The carry,** once, with all of it: the trimmed rules, the hooks, *Commits*, rule 14's change,
   the health-pass prompt, and the `agy` support (`reviews/gemini-trial-2026-11-30/`: the one-line
   `AGENTS.md`, `.agents/hooks/agy.mjs` seen to fail in `tooling.sh` first, the 24,000-byte check),
   after which Gemini works on `main` beside Opus with no second model by routine (the owner,
   11-30).
