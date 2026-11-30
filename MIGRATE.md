> General migration onto this doc system. Handles any current setup — three docs,
> six, or partial. Open Claude Code in the project, keep it in **plan mode** for the
> first exchange, and paste this.

---

Migrate this project's documentation onto the doc system whose target shape is the
templates in `C:\Coding\house-style\templates`: `AGENTS.md`, `PROJECT_MANIFEST.md`,
`README.md`, `STATUS.md` and `DEVELOPMENT.md` (plus the blocks pasted into DEVELOPMENT.md:
`DEVELOPMENT.windows.md` for every project on this machine, `DEVELOPMENT.android.md` for an
Android app), the two commit hooks in `templates/githooks/`, and the settings and
start-of-session check in `templates/claude/`, and the `agy` hooks in `templates/agents/`.
Plan first (**plan mode**): inventory and propose, then wait for my approval before
changing anything. Lose nothing — above all no design-decision rationale.

**The templates are the specification.** Read them. The target structure is *exactly*
those — same sections, same order, same fixed lines (AGENTS.md's Start-of-session block
and its numbered standing rules, the documents table, the Commits section; the
manifest's *What a source comment may say*, whose last clause names the working
documents the rule reaches; README without a duplicated architecture "short version").
Read structure from the files; do not hand-transcribe it from this prompt.

**The system in one paragraph** (so this prompt stands alone). Five core docs. Standing
docs — what the project *is*: `PROJECT_MANIFEST.md` (source of truth for structure,
rules, decisions and environment), `README.md` (user-facing only), `AGENTS.md` (thin
agent rules, loaded every session), `DEVELOPMENT.md` (the machine, the build, test and
run recipes, the traps that cost time, publishing). Moving doc — what's *happening*:
`STATUS.md` (§ Now = current Round + handoff, § Next = upcoming Rounds, backlog and any
build plan not yet built, § Done = completed Rounds, milestone-level). One home per
concern — history is git's, structure is the manifest's. A section splits into its own
file only when it outgrows its home: a decision needing history → `docs/decisions/`
(ADRs); a *published* history → `CHANGELOG.md`. All of them are committed like the
code: the working documents have a history too, and the manifest's comment philosophy
therefore applies to every one of them.

**Rules are fixed; only detection varies.** Given the same project state, produce the
same result. The steps below are not a menu to reinterpret per project.

**Step 1 — Inventory.** List every doc-like file in the repo (README, AGENTS.md,
PROJECT_MANIFEST.md, DEVELOPMENT.md wherever it lives, any CHANGELOG, docs/BACKLOG,
ADRs, strays). Say which target doc each maps to and what content currently has no
home. Report the current state before touching anything.

**Step 2 — Conform each standing doc to its template (structure only; content kept).**
For `PROJECT_MANIFEST.md`, `README.md`, `AGENTS.md`: reshape the existing file so its
sections and order match the template and it contains every section the template
defines. Project-specific manifest sections go between Architecture rules and Design
decisions. Carry all existing real content into the matching section, verbatim in
meaning. Add the sections/lines the template has that the file lacks. **AGENTS.md's shared
text** (house-style `README.md`, *Shared and project-owned*) is copied from the template
word for word — never filled, reworded or rewrapped; anything the project had added to a
shared rule moves, meaning intact, under *Project constraints*, and the project's build,
test and real-target values go into *Build & run*, where rule 9 refers to them. Afterwards
`bash C:\Coding\house-style\check-shared.sh` must show no difference in the shared text
(it shows "in sync" once Step 6 has installed the hooks). Remove only the duplication the
template removes (README's architecture "short version" that repeats the manifest).
Never replace real content with template placeholder text. If some existing content
fits no template section, keep it and flag it — do not delete. Do not change the
commit format or any code.

**Step 3 — Create or conform DEVELOPMENT.md** at the project root. Move into it the
build, test, run and publishing recipes and every trap, from wherever they live now —
the manifest's Build & run, `docs/DEVELOPMENT.md`, AGENTS.md, a README. The manifest's
Build & run keeps a short command list and the test story and points at
DEVELOPMENT.md; AGENTS.md's Build & run keeps the two or three commands and any
"NEVER run" line. Paste in the blocks that apply, leaving out what the project already
says, and keep *Testing practice* when the project has a test command or a measuring tool.

**Step 4 — Create STATUS.md and seed it from live state** (the one part templates
cannot express — it depends on the repo, not on document shape):
- **§ Now** — reconstruct the current Round/focus from the manifest's `State:` line,
  the latest commits, and any existing "next steps" note. If nothing is in flight, say
  so plainly — that is the correct content at migration time, not a gap.
- **§ Next** — if `docs/BACKLOG.md` or a plan/spec document exists, move its
  unbuilt items here, then delete it. Otherwise collect `TODO`/`FIXME` markers from
  the code. If none, leave the header with an empty body — do not fabricate.
- **§ Done** — one line noting pre-migration history lives in git log. If a
  `CHANGELOG.md` exists AND is internal history, summarise its milestones here at Round
  level, then delete it — UNLESS it is a published, user-facing changelog, in which
  case leave it as a graduated `CHANGELOG.md` and have § Done point to it.

**Step 5 — Reconcile the rest.**
- ADRs (`docs/decisions/`): leave in place only if they can't be folded into the
  manifest's Design decisions cleanly.
- Any stray doc: map to its nearest target home, or flag it — never silently drop it.
- Strip every HTML-comment guidance block and leftover `<placeholder>`; nothing
  shipped mentions the template.

**Step 6 — Commit.** Install the commit hooks first: copy `templates/githooks/commit-msg`
and `templates/githooks/pre-commit` into `.githooks/`, add `.githooks/* text eol=lf` to
`.gitattributes`, stage both with `git add --chmod=+x .githooks/commit-msg
.githooks/pre-commit`, and run `git config core.hooksPath .githooks`. Copy
`templates/claude/` to `.claude/`, `templates/agents/` to `.agents/`, and add `.claude/hooks/* text eol=lf` to `.gitattributes`
(a `.gitignore` that ignores `.claude/` ignores only `.claude/settings.local.json` instead);
the project's own auto memory files on this device are each sorted into its documents (rule
15) and then deleted. Where the pre-commit
hook refuses a line the project means (a name, a path inside it), list it in
`.githooks/accepted` under a comment saying why; trim a `STATUS.md` over its budget. Then
one commit in this project's existing house style (no format
change, no history rewrite, no branch). Subject in that voice, e.g.
`Add STATUS and adopt the standing/moving doc system`. Body: prose naming what moved
where and why, and any file folded-and-deleted.

**Step 7 — Verify and report.** Diff the old docs against their new homes and report
anything dropped. Confirm: the five core docs match the templates; STATUS exists with
its three sections seeded; BACKLOG/CHANGELOG absorbed (deleted, or kept only as a
justified graduated file); no real content lost. Show the summary before I merge.
