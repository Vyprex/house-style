# house-style — working instructions

house-style is the shared shape of the projects in `C:\Coding\Projects` — see `README.md`. Its
work comes through its prompts: `COLLECT.md` (a collection), `KIT.md` (the house interface and
its kit), `WRITE_SPEC.md`, `BOOTSTRAP.md` and `MIGRATE.md` (which a session elsewhere follows).

## Start of session

Read **`STATUS.md § Now`** first: it holds what a session before this one left unfinished.
Where the projects folder beside this one is missing, the machine is new: set it up as § Now's
*On a new device* says before any other work, asking the owner only for what it cannot find.
Then follow the prompt the owner pasted; with none, report § Now in plain language and ask what
the owner wants.

## How the work is done here

- The standing rules of `templates/CLAUDE.md` are the projects'; here these hold: decisions are
  the owner's (a prompt says where to wait for them); everything is published, so nothing
  private goes into any file (rule 4); edits are made with the editor tools, a script only from
  a file that stops at its first failure (`templates/DEVELOPMENT.windows.md`); a check is seen to
  fail before it is trusted (`bash tests/tooling.sh` plants each fault).
- **Checkpoints and handover:** § Now is rewritten at every natural stopping point of work that
  spans more than one session — what is done, what is half-done, the exact next step — and,
  once the context passes about 200k tokens, the next stopping point is a handover to a fresh
  session.
- **Commits** follow *Commits* in `templates/CLAUDE.md`, checked by the same hook
  (`git config core.hooksPath templates/githooks` in a clone). Before pushing, run the pre-push
  search of `templates/DEVELOPMENT.md`, *Publishing*, over the staged files.
