# Lessons

**Last collected:** never — the first collection reads every project's whole history.

What the projects have taught that might belong in the house style, and what was decided about
each. Candidates come from a collection (`COLLECT.md`), which reads the projects' commits and
`STATUS.md § Done` since the date above; the owner may also add one by hand under *Open*. Every
candidate ends up under *Decided*: lifted (and where to), or rejected (and why), so a later
collection does not propose it again.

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
2. For every folder in `C:\Coding\Projects` that is a git repository, count its commits since
   that date (`git -C <folder> log --oneline --since=<date>`; every commit when it says
   *never*).
3. If every count is zero, say nothing and continue.
4. Otherwise stop and tell the owner, in one short list, how many commits each project has
   since the last collection, and ask: **collect first** (a separate session in
   `C:\Coding\house-style` with `COLLECT.md`, then come back) **or continue without it**.
   Continue only on the owner's answer.

---

## Open

None.

---

## Decided

- **2026-10-25 — Design the whole interface before building any screen.** From Prospera: its
  screens were each built as the smallest thing that showed their feature, every one invented
  its own way of editing, and features were rebuilt until a concept of the whole app was agreed
  in a clickable prototype and a screen kit was built from it; the Rounds after it needed no
  rebuild. **Lifted** into `templates/SPEC.md`, section *Interface*: the concept, the screen kit
  and the rules for every Round, for any project with screens.
- **2026-10-25 — A spec is distributed into the documents, not copied.** From Prospera, whose
  rule 1 gained it by hand, and the next project's start, which needed it as an override. A
  spec copied whole into § Next carries its errors along and leaves the manifest empty of the
  decisions that already hold. **Lifted** into `BOOTSTRAP.md` (step 4), the shared rule 1 in
  `templates/CLAUDE.md`, and `templates/SPEC.md`, whose sections each name their destination.
- **2026-10-25 — No real personal data, test data invented.** From Prospera's rule 4 (no real
  financial data); the next project needed the same for voice recordings. **Lifted** into the
  shared rule 4.
- **2026-10-25 — A spec is read by an agent that implements it literally.** From reviewing a
  spec before its project started: hard numbers no one had measured, a rule that broke on its
  own literal reading, features acting on the same thing with no precedence rule, and open
  points scattered through the text. **Lifted** into the writing rules of `templates/SPEC.md`
  and the review in `WRITE_SPEC.md`.
- **2026-10-25 — The shared text drifts when projects edit it.** Ventura's wind-down had lost
  its `DEVELOPMENT.md` step; Prospera and Sonora had added project sentences inside shared
  rules, so no copy could tell the shared part from the project's. **Lifted** as the structure
  itself: the shared text is word for word the template's and refers to project values instead
  of containing them, project additions live under *Project constraints*, `check-shared.sh`
  shows any difference, and a change is copied into every project when it is made
  (`COLLECT.md`, *Apply*).
