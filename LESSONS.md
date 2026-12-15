# Lessons

**Last collected:** 2026-12-01 17:41:01

What the projects have taught that might belong in the house style. Candidates come from a
collection (`COLLECT.md`), which reads the projects' commits and `STATUS.md § Done` since the date
and time above; the owner or a session may also add a short candidate under *Open* when it meets
all three criteria below. Decided entries live in `LESSONS_ARCHIVE.md` (searched by keyword, never
read whole), so a later collection does not propose the same thing twice.

A lesson is lifted only when all three hold:

1. It is about **how the work is done** — the documents, the Rounds, specs, testing, the
   interface process — not about the project's domain or technology.
2. It would have helped **a project of a different kind**. One that holds only for one kind
   (Android apps, desktop tools) goes into a block for that kind, like
   `templates/DEVELOPMENT.android.md`.
3. It can be stated **without naming the project** it came from.

---

## The check

`WRITE_SPEC.md` and `BOOTSTRAP.md` both run this before anything else:

1. Read **Last collected** above.
2. For every folder in `C:\Coding\Projects`, count its commits since that date and time, to
   the second (`git -C <folder> log --oneline --since="<date> <time>"`); a folder that is no
   git repository is counted as such.
3. If every count is zero and every folder is a repository, say nothing and continue.
4. Otherwise stop and tell the owner, in one short list, how many commits each project has
   since the last collection, and ask: **collect first** (a separate session in
   `C:\Coding\house-style` with `COLLECT.md`, then come back) **or continue without it**.
   Continue only on the owner's answer.

---

## Open

<!-- Only short candidates meeting all three criteria above. Kit-internal test, CSS and
     fault-writing notes stay in commit messages, not here. Decided entries go to
     LESSONS_ARCHIVE.md. -->

- **A kit fix a project's own code can repeat leaves the kit as a check, not a comment**
  (2026-12-02): the kit learnt at one batch that a panel's layout tied to its open state is lost
  as it closes, and wrote the rule as a comment in its own stylesheet; a project then built its own
  panel on that very kit and repeated the fault. When the kit fixes a fault, it asks whether
  project code can make it too: if a static check can find it, the check ships with the kit for
  the projects' own check step; if not, the rule goes into the interface document they read.
- **Before building how things move, ask of each item whose it is and who needs it there**
  (2026-12-05): a tool to carry what lives outside version control between devices was agreed,
  built, tested and run on a list drawn up as "everything outside git"; sorted afterwards by
  whose each item was, it held session scratch made again from commits and the owner's own app
  data, nothing the work needed, and the tool went the same day. A proposal for a mechanism
  first asks of each thing it would handle what the goal needs of it; the answers may leave no
  mechanism to build.
- **A release's notes are written in the change's own commit, or nobody writes them**
  (2026-12-15): over two days, sessions of two tools built a dozen parts of one release, each
  writing its rules where they belong but none adding its line to the release's list of changes,
  which only the tag would have shown, after every session had ended. Where a project keeps such
  a list, the commit that changes what it lists carries the line, and a hook can ask for it.
- **A bare "go" opening a session answers nothing the status says waits on the owner**
  (2026-12-06): a fresh session read a choice between two long test runs as waiting on the owner,
  took the owner's one word as a yes to the one it had recommended, and started hours of work the
  owner then stopped as out of all proportion to the change. What waits on the owner is asked
  again in the session that acts on it, with its cost beside the size of the change it guards.
- **A timing check put down to load is measured quiet, and at the commit that set its limit,
  before the load is believed** (2026-12-10): a speed check failed for a week, each time read as
  other work running on the machine, and the status file watched it as such; run with the machine
  quiet it still failed, and at the commit that wrote its limit it passed at a sixth of the time.
  A change a week old had slowed what it measures, and a bisect found it in nine runs. "Slow
  under load" is a claim with two cheap tests: quiet, and before.
