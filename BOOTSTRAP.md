**Repository setup** Before implementation, copy CLAUDE.md, PROJECT_MANIFEST.md,
README.md, STATUS.md and DEVELOPMENT.md from `C:\Coding\house-style\templates` into the
repository — for an Android app, also paste the sections of `DEVELOPMENT.android.md`
that apply into DEVELOPMENT.md — and apply the standard bootstrap procedure to those
copies.

GitHub repository: <https://github.com/Vyprex/...>

1. From my project description above, fill what is already known: the project name
   and one-line purpose; the manifest's Environment table (language, build tool,
   pinned deps and why any is held back); and the build/run commands in CLAUDE.md, the
   manifest's Build & run and DEVELOPMENT.md. Ask me only for facts you cannot infer
   — licence, host/runtime versions, anything genuinely unknown. Don't guess.

2. Leave Package tree and Architecture rules in the manifest mostly empty. They grow
   as the code does — do not invent structure that does not exist yet. Rules and
   decisions my description already fixes for all the code (principles, security,
   key decisions with their reasons) go in Architecture rules and Design decisions
   from the start.

3. Fill README.md from the same facts. Delete any section that does not apply
   (Requirements, Network use, the unofficial disclaimer). Keep "How it is put
   together" pointing at PROJECT_MANIFEST.md and DEVELOPMENT.md.

4. Create STATUS.md from the skeleton. § Now says no Round is in flight. § Next stays
   empty unless my description brings a plan or a spec: then that plan is § Next,
   worded as I gave it, and its open points are § Now's open questions. § Done stays
   empty — git holds the first commit. Do not invent focus or tasks that don't exist.

5. Fill DEVELOPMENT.md with what is known about the machine and the build; leave
   *Traps that have cost time* as a bare heading.

6. In all five files, strip every HTML-comment guidance block and every leftover
   <placeholder> once the real content is in. Nothing shipped should mention the
   template. A recipe's own arguments (`<device>`, `<ip:port>`) are not placeholders.

7. Add a LICENSE that matches the README's licence statement and a .gitignore for the
   toolchain.

8. Initialise the repo and make the first commit in the house style: subject
   `<Project>: <one-line tagline>`, body a short prose summary of what the project is
   and how it is put together, closing with what was verified.

From here on, follow CLAUDE.md — it carries the standing rules and the commit style,
and it loads every session, so this bootstrap block is never needed again for this
project.
