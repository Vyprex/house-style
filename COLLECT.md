> Collecting what the projects have taught, and carrying what is lifted into every project.
> Start a session in `C:\Coding\house-style` and paste this.

---

Collect lessons from the projects in `C:\Coding\Projects` into the house style, following
`C:\Coding\house-style\COLLECT.md` exactly. Plan first: nothing outside `LESSONS.md` changes
before the owner has decided every candidate.

**Step 1 — What is already decided.** Read `LESSONS.md` in full — the criteria, *Open* and
*Decided* — and `README.md`. Nothing under *Decided* is proposed again unless a project shows
it was decided wrongly; then say so and why.

**Step 2 — Read the history.** For every folder in `C:\Coding\Projects` — naming to the
owner any that is no git repository, whose history cannot be read — read the commits since
**Last collected**
(`git log --since="<its date and time>"`; subjects and bodies) and the entries of `STATUS.md § Done` from that period. A commit body in the
house style already says what the situation was, what was tried and rejected and why — that is
where lessons are written down. Use one read-only subagent per project with a long history and
take its conclusions, each with the commit hashes that show it. Look for:

- work done twice — built, then rebuilt — and what would have prevented it;
- a rule a project added to its own documents that would hold anywhere;
- a trap in `DEVELOPMENT.md` that is not about the project's technology;
- friction with the documents themselves: a rule repeatedly ignored, a section nobody reads,
  a handoff that lost something;
- an interface decision the owner agreed in a project — every one marked *for the house
  interface* in its manifest, and any other that `interface/INTERFACE.md` lacks or contradicts.

**Step 3 — The shared text.** Run `bash check-shared.sh`. Each difference is either a change
the template has and the project lacks, or a project's local edit of shared text or of the
hook; the second kind is a candidate like any other.

**Step 4 — Propose.** Show the owner every candidate, numbered: what happened (project and
commits), the general rule it suggests, which criterion in `LESSONS.md` it meets or fails, and
the proposed decision — lift into a template (which one, and the exact wording), lift into a
block for one kind of project, or reject (why) — and, for anything lifted, whether the existing
projects get it too: the projects keep being worked on, so a lesson that would help them is
carried, and the proposal names what carrying it means in each one (which file, what moves).
Add any *Open* entry the same way. Wait for the owner's decision on each.

**Step 5 — Apply in house-style.** Make the agreed changes to the templates, the prompts and
`README.md`. Write every decided candidate under *Decided* in `LESSONS.md` — dated, with its
origin, its decision, where it went and which projects it is carried into. Commit and push
house-style in the house commit style.

**Step 6 — Carry it into the projects.** When a change touched the shared text of
`templates/CLAUDE.md` or the hook (see `README.md`, *Shared and project-owned*), copy it into
every project word for word — the shared text into its `CLAUDE.md`, leaving everything
project-owned untouched, the hook to `.githooks/commit-msg`, staged executable with
`git add --chmod=+x .githooks/commit-msg`. Run `bash check-shared.sh` again:
every project must show "in sync". When a change touched `interface/INTERFACE.md`, it is a new
numbered change there (*How it changes*): the project it came from moves its
`**House interface:**` line to that number, and every other project with screens gets, in
`STATUS.md § Next`, the entry *Bring the interface up to H<n>* naming the changes — one entry,
extended if it is already there. Then make, in each project the decisions name, the changes
decided for it — adding only what the project does not already say, and losing none of its
own text. Then, per project:

- Commit only the files this step changed — never anything else in the working tree. A
  project whose `STATUS.md § Now` has something *In flight* — a Round named there with
  nothing in flight does not count — or with uncommitted changes to those same files is
  skipped: name it in the report, and in the `LESSONS.md` entry as still to carry.
- One commit per project, in its own commit style, saying what changed in its working
  documents and why, and closing with the check that was run.
- Before pushing, run the project's own pre-push check from its `DEVELOPMENT.md`
  (*Publishing*), then push.

A change to a template that is not shared text — the manifest, README, STATUS or DEVELOPMENT
templates, a block, `templates/SPEC.md`, the prompts — reaches new projects through
`BOOTSTRAP.md`, and existing ones only where the decision says so.

When every project is done, set **Last collected** in `LESSONS.md` to the date and time now, to
the second (`2026-10-28 19:55:39`) — after the last carry commit, so the next check does not
count the carry as new work; a time cut to the minute can fall before it — record in each
entry any project still to carry, and commit and push house-style again.

**Step 7 — Report.** In a few lines: what was lifted and where, what was rejected, which
projects were updated and pushed, and which were skipped and why.
