> Collecting what the projects have taught, and carrying what is lifted into every project.
> Start a session in `C:\Coding\house-style` and paste this.

---

Collect lessons from the projects in `C:\Coding\Projects` into the house style, following
`C:\Coding\house-style\COLLECT.md` exactly. Plan first: nothing outside `LESSONS.md` changes
before the owner has decided every candidate.

**Step 1 — What is already decided.** Read `LESSONS.md` in full — the criteria, *Open* and
*Decided* — and `README.md`. Nothing under *Decided* is proposed again unless a project shows
it was decided wrongly; then say so and why.

**Step 2 — Read the history.** For every folder in `C:\Coding\Projects` that is a git
repository, read the commits since **Last collected** (subjects and bodies; all of them when it
says *never*) and the entries of `STATUS.md § Done` from that period. A commit body in the
house style already says what the situation was, what was tried and rejected and why — that is
where lessons are written down. Use one read-only subagent per project with a long history and
take its conclusions, each with the commit hashes that show it. Look for:

- work done twice — built, then rebuilt — and what would have prevented it;
- a rule a project added to its own documents that would hold anywhere;
- a trap in `DEVELOPMENT.md` that is not about the project's technology;
- friction with the documents themselves: a rule repeatedly ignored, a section nobody reads,
  a handoff that lost something.

**Step 3 — The shared text.** Run `bash check-shared.sh`. Each difference is either a change
the template has and the project lacks, or a project's local edit of shared text; the second
kind is a candidate like any other.

**Step 4 — Propose.** Show the owner every candidate, numbered: what happened (project and
commits), the general rule it suggests, which criterion in `LESSONS.md` it meets or fails, and
the proposed decision — lift into a template (which one, and the exact wording), lift into a
block for one kind of project, or reject (why). Add any *Open* entry the same way. Wait for the
owner's decision on each.

**Step 5 — Apply in house-style.** Make the agreed changes to the templates, the prompts and
`README.md`. Write every decided candidate under *Decided* in `LESSONS.md` — dated, with its
origin, its decision and where it went — and set **Last collected** to today. Commit and push
house-style in the house commit style.

**Step 6 — Carry it into every project.** When a change touched the shared text of
`templates/CLAUDE.md` (see `README.md`, *Shared and project-owned*), copy that text into every
project's `CLAUDE.md` word for word, leaving everything project-owned untouched. Run
`bash check-shared.sh` again: every project must show "in sync". Then, per project:

- Commit only the files this step changed — never anything else in the working tree. A
  project with a Round in flight (`STATUS.md § Now`) or with uncommitted changes to those same
  files is skipped: name it in the report, and in the `LESSONS.md` entry as still to carry.
- One commit per project, in its own commit style, saying what changed in its working
  instructions and why, and closing with the check that was run.
- Before pushing, run the project's own pre-push check from its `DEVELOPMENT.md`
  (*Publishing*), then push.

A change to a template that is not shared text — the manifest, README, STATUS or DEVELOPMENT
templates, a block, `templates/SPEC.md` — reaches new projects through `BOOTSTRAP.md` and is
not carried into existing ones unless the owner asks.

**Step 7 — Report.** In a few lines: what was lifted and where, what was rejected, which
projects were updated and pushed, and which were skipped and why.
