# house-style — working instructions

house-style is the shared shape of the projects in `C:\Coding\Projects` — see `README.md`. Its
work comes through its prompts: `COLLECT.md` (a collection), `KIT.md` (the house interface and
its kit), `WRITE_SPEC.md`, `BOOTSTRAP.md`, `MIGRATE.md` and `CARRY.md` (which a session elsewhere
follows).

## Start of session

Read **`STATUS.md § Now`** first: it holds what a session before this one left unfinished.
Then follow the prompt the owner pasted; with none, report § Now in plain language and ask what
the owner wants.

## How the work is done here

- The standing rules of `templates/AGENTS.md` are the projects'; here these hold: decisions are
  the owner's (a prompt says where to wait for them); the repositories are private, and still
  nothing bound to one device and no secret goes into any file (rule 4); edits are made with the editor tools, a script only from
  a file that stops at its first failure (`templates/DEVELOPMENT.windows.md`); a check is seen to
  fail before it is trusted (`bash tests/tooling.sh` plants each fault).
- **What is learnt goes into the repository** (rule 15 of `templates/AGENTS.md`; auto memory is
  off by `.claude/settings.json`): `LESSONS.md § Open` takes only short candidates meeting its
  three criteria (general across projects); kit-internal test, CSS and fault-writing notes stay
  in their commit messages, and house-style's own rules in its documents. Say what the
  start-of-session check finds first, as in a project.
- **A fault run is told by its numbers** (the owner's word): start by saying how many faults
  it runs and about how long; a run of more than a few dozen faults (a gate, an hour or more)
  starts only once the owner says go after hearing them, never started first and told after
  (the owner, 12-10, said before) (rule of thumb: ~1 min/fault one at a time; shorter in parallel,
  though not proportionally). Every report — to the owner, in § Now, in a commit — gives how
  many ran, caught and missed, never "all caught" alone (enforced by `commit-msg`). Any
  multi-minute fault run (a gate, or faults by name) runs detached (PowerShell `Start-Process` to
  a log), watched with Monitor: a background shell of Claude Code's own is stopped when memory
  runs low (12-14: 3 of 14 ran). A tag is cut
  on its one gate; `faults.mjs --whole` runs only when the owner asks.
- **Proposals:** one recommended plan, what it rests on and the alternatives weighed (rule 10 of
  `templates/AGENTS.md`).
- **Checkpoints and handover:** § Now is rewritten at every natural stopping point of work that
  spans more than one session — what is done, what is half-done, the exact next step — and a
  session hands over as rule 11 of `templates/AGENTS.md` says: at a point where it returns to the
  owner, grown about 50k and on to a new subject, or from about 150k whatever the next step is
  (`.claude/hooks/context.mjs` tells it its size).
- **Commits** follow *Commits* in `templates/AGENTS.md`, checked by the same hooks and then
  house-style's own (`.githooks/`, turned on by `git config core.hooksPath .githooks` in a clone,
  as in a project): a fault run's numbers in the message, and `faults.mjs --planted` for a commit
  touching `kit/` (the owner's word, 2026-11-20); kit code is committed once its suites pass, and
  new and edited faults run by name as soon as they are written, while the check is fresh (misses
  are mostly theirs); the gate runs once, before the tag, over all its items together
  (`faults.mjs --changed <the last tag>`, plus a re-run by name for anything missed; each fault
  from the latest commit the run record `faults-ran.json` holds it caught on, which every run writes
  and goes in the work's commit, its new entries on the tree committed or pre-commit refuses them;
  `--no-record` takes every fault from the tag), not after
  each item (left to Claude by the owner, 12-13), its numbers in the next commit; § Now and `LESSONS.md` go into the work's own commit, a STATUS-only commit
  only at a handover; what its pre-commit lets through is in `.githooks/accepted`. Each commit is
  pushed as soon as it is made, on the owner's standing word; nothing waits to be pushed in a
  batch.
