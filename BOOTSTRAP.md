> Setting up a new project. Start a session in the project's folder and paste — or point the
> prompt at this file — after the project's name, licence and GitHub repository, and either a
> project description or a `SPEC.md` in the folder (written with `WRITE_SPEC.md`).

---

**Repository setup.** Before implementation, set up the repository from
`C:\Coding\house-style\templates`, following `C:\Coding\house-style\BOOTSTRAP.md` exactly. The
project's name, licence and GitHub repository are given in the prompt; ask for any of them that
is missing.

0. **The lesson check.** Run *The check* in `C:\Coding\house-style\LESSONS.md` and act on it
   before anything else.

1. **Copy the templates.** Copy AGENTS.md, PROJECT_MANIFEST.md, README.md, STATUS.md and
   DEVELOPMENT.md from the templates into the repository. Paste `DEVELOPMENT.windows.md` into
   DEVELOPMENT.md (every project is developed on this machine) and, for an Android app, the
   sections of `DEVELOPMENT.android.md` that apply. In AGENTS.md the shared
   text (see `C:\Coding\house-style\README.md`, *Shared and project-owned*) stays exactly as
   the template has it: it is never filled, reworded or rewrapped. Only the project-owned parts
   are filled.

2. **Fill what is already known**, from the spec or the description: the project name and
   one-line purpose; the real target in AGENTS.md's opening paragraph; the manifest's
   Environment table (language and build tool with the versions installed on this machine —
   read them, do not guess; no library dependency yet, each one arrives with the Round that
   needs it); the build, test and real-target lines in AGENTS.md's *Build & run*, the
   manifest's Build & run and DEVELOPMENT.md. A test command that does not exist yet is
   written as "none yet — <the part that builds it>". Ask only for facts that cannot be read
   or inferred.

3. **With a spec: check it first.** Compare `SPEC.md` with `templates/SPEC.md`. Report any
   core section that is missing, and any open point in its text that is not under Open
   Questions; ask the owner how to proceed before distributing.

4. **With a spec: distribute it — do not copy it.** Every section of `SPEC.md` goes where the
   destination table at the top of `templates/SPEC.md` says. In particular:
   - Principles, Invariants, Extensibility and the Interface's rules for every Round become
     the manifest's **Architecture rules**; Key Decisions its **Design decisions**, each with
     its rationale; Non-Goals a project section `## Non-goals`; Known Platform Limits a project
     section of that name. The two or three invariants the code is most likely to break also
     go into AGENTS.md's **Project constraints**, each pointing at its manifest section.
   - **The manifest and README describe only what exists.** Behaviour not yet built lives in
     STATUS.md § Next and moves into the manifest in the commit of the Round that builds it.
     README's *What it does* is one short paragraph on what the project is for and that it is
     not usable yet. Package tree stays empty.
   - **STATUS.md § Next** holds the Build Order, one entry per part, nearest first. Each entry
     carries the spec text of the sections that part builds — complete, with every reason —
     and the owner's check for it. Failure Behavior rows go with the part that builds them.
   - **STATUS.md § Now:** no Round in flight; the spec's Open Questions are its open
     questions, each with the part that needs it.
   - Never: AGENTS.md's *Build & run* "NEVER" lines, and DEVELOPMENT.md.
   - The Build Order's stand-ins (*Tried first on*) and its Test material: DEVELOPMENT.md —
     the stand-ins as a section on trying a change away from the real target, the Test
     material under *Testing practice*. A git-ignored folder it names goes into .gitignore.

   **Plan first:** before writing any document, show the owner where each section of the
   spec goes and wait for approval.

5. **Without a spec**, from the description alone: leave Package tree and Architecture rules
   mostly empty — they grow as the code does; do not invent structure. Rules and decisions the
   description already fixes for all the code (principles, security, key decisions with their
   reasons) go in Architecture rules and Design decisions from the start. § Next stays empty
   unless the description brings a plan, which is then § Next as given, its open points in
   § Now. Do not invent focus or tasks.

6. **The rest of the documents.** README.md from the same facts: delete any section that does
   not apply (Requirements, Network use, the unofficial disclaimer), keep "How it is put
   together" pointing at PROJECT_MANIFEST.md and DEVELOPMENT.md. DEVELOPMENT.md with what is
   known about the machine and the build; *Testing practice* kept when the project will have a
   test command or a measuring tool; *Traps that have cost time* as a bare heading.
   STATUS.md § Done stays empty — git holds the first commit. A project with screens gets, in
   the manifest's interface section, `**House interface:** up to H<n>` with the last change in
   `C:\Coding\house-style\interface\INTERFACE.md` (rule 14), a `### Own parts & reusable code`
   subsection (starting `- None.`, scanned by `tools/own-parts.mjs`), and a copy of the house kit
   at that change for its platform, word for word, which its concept and its screens are built
   from.

7. **Strip the template.** In all five files, remove every HTML-comment guidance block and
   every leftover <placeholder>. Nothing shipped mentions the template. A recipe's own
   arguments (`<device>`, `<ip:port>`) are not placeholders.

8. **With a spec: lose nothing.** Compare `SPEC.md` with the documents section by section and
   report anything dropped or changed in meaning; above all no rationale may be lost. When
   nothing is missing, delete `SPEC.md`: from now on the documents are the only source of
   truth.

9. **Licence, ignores and the commit hooks.** Add a LICENSE that matches the README's licence
   statement and a .gitignore for the toolchain (and for any local folder the spec keeps out
   of the repository). Copy `templates/githooks/commit-msg` and `templates/githooks/pre-commit`
   into `.githooks/` and add `.githooks/* text eol=lf` to `.gitattributes`; once the
   repository exists, stage both with `git add --chmod=+x .githooks/commit-msg
   .githooks/pre-commit`, or git on Linux and macOS skips them. Copy `templates/claude/` to
   `.claude/` (the settings that turn Claude Code's auto memory off, and the start-of-session
   check) and `templates/agents/` to `.agents/` (`agy` hooks), and add `.claude/hooks/* text eol=lf` to `.gitattributes`; a `.gitignore` leaves
   `.claude/` committed, ignoring only `.claude/settings.local.json`.

10. **First commit.** Initialise the repository, run `git config core.hooksPath .githooks`, and
    make the first commit in the house style: subject `<Project>: <one-line tagline>`, body a
    short prose summary of what the project is and how it is put together, closing with what
    was verified. The hooks accept it as written; never bypass them. Run
    `bash C:\Coding\house-style\check-shared.sh` — the project shows "in sync" — and push to
    the given repository.

No application code in this session. From here on, follow AGENTS.md — it carries the standing
rules and the commit style and loads every session, so this file is never needed again for the
project. End with AGENTS.md's start-of-session report: where things stand, and which Round the
owner wants to start.
