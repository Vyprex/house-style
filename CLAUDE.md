# house-style — working instructions

house-style is the shared shape of the projects in `C:\Coding\Projects` — see `README.md`. Its
work comes through its prompts: `COLLECT.md` (a collection), `KIT.md` (the house interface and
its kit), `WRITE_SPEC.md`, `BOOTSTRAP.md` and `MIGRATE.md` (which a session elsewhere follows).

## Start of session

Read **`STATUS.md § Now`** first: it holds what a session before this one left unfinished.
Then follow the prompt the owner pasted; with none, report § Now in plain language and ask what
the owner wants.

## How the work is done here

- The standing rules of `templates/CLAUDE.md` are the projects'; here these hold: decisions are
  the owner's (a prompt says where to wait for them); the repositories are private, and still
  nothing bound to one device and no secret goes into any file (rule 4); edits are made with the editor tools, a script only from
  a file that stops at its first failure (`templates/DEVELOPMENT.windows.md`); a check is seen to
  fail before it is trusted (`bash tests/tooling.sh` plants each fault).
- **What is learnt goes into the repository** (rule 15 of `templates/CLAUDE.md`; auto memory is
  off by `.claude/settings.json`, the same as a project's): about how the work is done, an entry
  under *Open* in `LESSONS.md`; about house-style's own work, its documents. What the
  start-of-session check finds is said first, as in a project.
- **A fault run is told by its numbers** (the owner's word): it is started by saying how many
  faults it runs and about how long that takes, from this rule of thumb and not worked out each
  time: one at a time, the gate about a minute a fault (mostly the configurator's: 19 took 1520 s,
  9 took 674 s), a whole run about 16 s a fault (598 took 9567 s); more at once, shorter, though
  not by as many times. Every report of one — to the owner, in § Now, in a commit — gives how
  many faults ran, how many were caught and how many missed, never "all caught" alone. A run of
  minutes or more (the gate, a whole run) is started by the session itself as a process outside
  Claude Code (PowerShell `Start-Process`, its output to a log), so a stop for low memory never
  reaches it, and watched with Monitor (the owner's word). Tools hold these: a Stop hook
  (`.claude/hooks/fault-run.mjs`) sends a turn back that started or read a run without them, the
  commit-msg hook refuses a message without them, and `faults.mjs` runs every fault only with
  `--whole tag|harness|major`, each checked. A whole run is the owner's to start, never on a
  plan's word: put to them with its hours and when the last ran, it starts once their own latest
  message asks for a whole run, which a hook before each command holds (`.claude/hooks/whole-run.mjs`).
- **Proposals:** one recommended plan, what it rests on and the alternatives weighed (rule 10 of
  `templates/CLAUDE.md`).
- **Checkpoints and handover:** § Now is rewritten at every natural stopping point of work that
  spans more than one session — what is done, what is half-done, the exact next step — and a
  session hands over as rule 11 of `templates/CLAUDE.md` says: at a point where it returns to the
  owner, grown about 50k and on to a new subject, or from about 150k whatever the next step is
  (`.claude/hooks/context.mjs` tells it its size).
- **Commits** follow *Commits* in `templates/CLAUDE.md`, checked by the same hooks and then
  house-style's own (`.githooks/`, turned on by `git config core.hooksPath .githooks` in a clone,
  as in a project): a fault run's numbers in the message, and `faults.mjs --planted` for a commit
  touching `kit/` (the owner's word, 2026-11-20); kit code is committed once its suites pass and
  the gate run after it, `faults.mjs --changed <rev>` from the commit before the change's first,
  its numbers in the commit after (the owner's word, 2026-11-28); what its pre-commit lets
  through is in `.githooks/accepted`. Each commit is pushed as soon as it is made, on the
  owner's standing word; nothing waits to be pushed in a batch.
