# Lessons — Archive

Decided lessons moved out of `LESSONS.md`. Nothing reads this file whole; `COLLECT.md` searches it
by keyword when checking whether a new candidate was already decided or rejected, and appends new
decisions here.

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

The first collection read every project's whole history (2026-10-25). The projects keep being
worked on, so what would help them is carried into them as well as into the templates. Every
carry below is done: all seven projects are in sync and pushed, none skipped.

- **2026-10-25 — Measure; don't guess.** From four projects: a stale position dot fixed three
  times on guesses before a timed log found the cause; camera limits built three ways and
  removed, none checkable before the owner saw it; a four-stage plan built on readings of an
  instrument nobody had checked; a rule written because "every obvious signal here lies". The
  Android block already said a symptom is not a measurement, and it was broken anyway, so it
  belongs in the rules read every session. **Lifted** as shared rule 13. Carried into all
  projects.
- **2026-10-25 — A Round closes on the owner's word, and only then reaches § Done.** Rule 9
  had § Done gain a Round before the handover and also said the owner's word closes it. Three
  projects show the result: a run of commits that only call a Round closed (one of them undoing
  a premature close), lists of untried checks carried in § Now for weeks, a Round left open
  while forty others ran, and "built, see § Done" stubs and a built plan left in § Next.
  **Lifted** as the rewritten shared rule 9 (§ Now rewritten at the handover; on the owner's
  word § Done gains its line, the part leaves § Next, untried items wait in § Next as named
  checks or are dropped on the owner's word) and into `templates/STATUS.md`, whose *Not yet
  confirmed* field also says what a partial confirmation did not show. Carried into all
  projects; the untried lists in two projects' § Now moved to § Next, and one project's § Next
  lost its built stubs, its built plan checked against the manifest first.
- **2026-10-25 — Real data is used where it lives, never kept.** Rule 4 forbade the owner's
  recordings in tests outright, while one spec needs the owner's voice to tune against and
  another project works on the owner's own PC; the projects that met it measured real entries
  without keeping them, masked a screen dump before printing it, and kept recordings in a
  git-ignored folder. **Lifted** as the rewritten end of shared rule 4, the *Test material*
  part of `templates/SPEC.md`'s Build Order, and the dump masking in the Android block. Carried
  into all projects.
- **2026-10-25 — A failing check is never a baseline.** A lint error carried as "the one
  pre-existing error" for weeks hid four more; a self-test carried one failure. **Lifted** into
  shared rule 5, with the way to tell an old failure from a new one in *Testing practice*.
  Carried into all projects; one project's stale note on its lint error corrected.
- **2026-10-25 — An outside service's limits are checked before anything is built on it.** Path
  loading was built on a public server — client, parser, queue, rate-limit handling — then
  found to exceed its published daily quota many times over, and deleted. **Lifted** into shared
  rule 3, the Environment comment of `templates/PROJECT_MANIFEST.md`, the writing rules of
  `templates/SPEC.md` and step 3 of `WRITE_SPEC.md`. Carried into all projects (rule 3).
- **2026-10-25 — Taste is agreed in words first; the owner's time is spent last.** Default
  categories coded with a migration and no proposal were rejected, rebuilt and merged again,
  three migrations in all; constants were tuned one install per guess; owner round trips were
  spent on what a self-report or a log would have answered. **Lifted** into shared rule 10, the
  writing rules of `templates/SPEC.md` and steps 2 and 5 of `WRITE_SPEC.md`. Carried into all
  projects.
- **2026-10-25 — Commit before undoing; § Now points only at what exists.** A change was built,
  installed and reverted without a commit; the handoff told the next session to recover it from
  history, where it never was, and it was written again. Recordings that cost phone time sat in
  a session's temporary folder. **Lifted** into shared rule 11 and the *Left on disk* field of
  rule 12 and `templates/STATUS.md`. Carried into all projects.
- **2026-10-25 — The staged diff is read against the message.** A commit described document
  edits that had silently failed to apply. **Lifted** into the shared *Commits*. Carried into
  all projects.
- **2026-10-25 — The commit rules are checked by a hook, not remembered.** "No trailers. Ever."
  stood in every project, and still five commits carried a co-author trailer, injected by the
  agent's environment; fourteen had no body; 74 subjects ran over 72 characters, the last
  shared-text carry among them. **Lifted** as `templates/githooks/commit-msg`, compared by
  `check-shared.sh`, installed by `BOOTSTRAP.md` and `MIGRATE.md`, and named in the shared
  *Commits* and the *Publishing* section of `templates/DEVELOPMENT.md`. Carried into all
  projects.
- **2026-10-25 — This machine's shells have traps every project meets.** The byte-order mark
  from PowerShell, line endings, here-docs breaking on apostrophes, Git Bash rewriting paths,
  Python's console encoding, a command outliving its timed-out call and a worktree too deep to
  remove were each learned separately in two to four projects. **Lifted** as the block
  `templates/DEVELOPMENT.windows.md`, pasted by `BOOTSTRAP.md` into every project. Carried:
  each project's `DEVELOPMENT.md` gains the lines it did not already have.
- **2026-10-25 — Testing practice.** Planting the fault a test guards against was called "the
  standing rule" in one project and written down nowhere; a test harness reported every fix as
  unnecessary three times until it was null-tested itself; a decoder passed a test that built
  its input with the same two wrong field numbers. **Lifted** as *Testing practice* in
  `templates/DEVELOPMENT.md`. Carried into the five projects with tests, without the lines each
  already had.
- **2026-10-25 — Android: the emulator first, Gradle, dumps and gestures.** Two apps wrote the
  same "try it away from the phone" section; the lint `assembleDebug` runs checks fatal
  issues only; Gradle missed edits made outside the IDE; blind gestures landed in other apps; a
  reinstall emptied the fields the owner was asked to tap. **Lifted** into
  `templates/DEVELOPMENT.android.md`. Carried into the three Android apps, without the lines
  each already had.
- **2026-10-25 — A spec names the stand-in for a real target that cannot be risked.** The
  Android apps tried migrations on an emulator and on copies of the real database before the
  phone; a coming project's real target is a reset PC. **Lifted** into the Build Order of
  `templates/SPEC.md` (*Tried first on*, *Test material*), its destination table, `BOOTSTRAP.md`
  step 4 and `WRITE_SPEC.md` steps 2 and 5. New projects only: the existing ones have no spec.
- **2026-10-25 — No figure that changes with ordinary work in a standing document.** Test counts
  in a README and a manifest went stale (512 and 538 against 638), and a schema version with
  them. **Lifted** into the State line of `templates/PROJECT_MANIFEST.md`, the test story of
  `templates/README.md` and *Build and test* of `templates/DEVELOPMENT.md`. Carried: the counts
  leave the projects' State lines and READMEs, and the stale schema version is corrected.
- **2026-10-25 — § Next holds only what was asked for or found.** Two projects reasoned that an
  invented backlog is worse than an empty one; a screenshots item added to three projects was
  removed from each as unwanted; one project ruled that its build plan changes only at the
  owner's word. **Lifted** into `templates/STATUS.md`. New projects only: a template comment.
- **2026-10-25 — A section is cited by its name.** Twenty-seven cross-references by section
  number had to be rewritten when a manifest was reshaped. **Lifted** into
  `templates/PROJECT_MANIFEST.md`. New projects only: the one project that numbered its
  sections has already renamed every reference.
- **2026-10-25 — The pre-push search catches every drive, typed or not.** Found while carrying
  this collection: a command typed into a Bash tool arrives with every doubled backslash halved,
  so the documented search (`C:\\\\`) matched no drive path whenever a session ran it, and named
  only one drive besides; one project's own pattern was broken too (`C:\|`). A scan of every
  tracked file with the pattern read from a file found two paths off this machine published in
  the documents, one of them on another drive. **Lifted** into *Publishing* of
  `templates/DEVELOPMENT.md` (the backslash as `[\]`, any drive letter not after another letter,
  so a registry path is no hit) and the Windows block. Carried into all projects; both paths are
  gone from the documents but remain in those projects' git history.
- **2026-10-25 — A collection carries into the existing projects.** The projects keep being
  maintained, so a lesson carried only into new ones would miss the projects that taught it.
  **Lifted** into `COLLECT.md` (steps 4 to 6) and `README.md`.
- **2026-10-25 — Rejected.** A Round joining two things at the owner's request: what the owner
  asks for already is a Round. A replay mode built from the backlog and removed the next commit:
  rule 8 already forbade it; it was broken, not missing. Stopgap screens moved onto a new kit
  and replaced a commit later, and a behaviour copied to a second screen and removed from both:
  one case each — the first goes into the *Interface* rules if it recurs in a project adopting
  a concept. A declared order of which document wins: rule 1 already makes the manifest the
  source of truth. Committing the working documents from the start: already the style. Naming
  the commands that destroy the owner's data: already in the spec's *Never*, the Android block
  and *Build & run*. A one-line cap with commit ranges for § Done and an age limit for untried
  items: rule 9's rewrite replaces both. Large documents: read by section they cost a tenth of
  reading them whole, and nothing shows their size causing a mistake. Migrating stored formats
  on read, and the other technical decisions in the histories: about technology (criterion 1).

The second collection read the commits of 2026-10-25 to 2026-10-28 (Prospera 10, Sonora 4,
Vocara 26). A project naming a Round in § Now with nothing in flight is carried into, as in the
first collection. All projects stay in sync; MacroManager, Novara, Prospera, Sonora and Ventura
are carried and pushed; Vocara was skipped then and carried in the third collection (below).

- **2026-10-28 — A planted fault is never taken out with `git checkout`.** From Prospera's own
  *Testing practice*: undoing the planted edit by checking the file out throws away every
  uncommitted change in it. **Lifted** into the first bullet of *Testing practice* in
  `templates/DEVELOPMENT.md`. Carried into MacroManager, Novara, Sonora and Ventura; Prospera
  had it, justmymodig and skyblocktorei have no tests. Vocara, skipped then because its concept
  Round had uncommitted work, was carried in the third collection.
- **2026-10-28 — The concept is checked in a real browser, in real time.** Vocara found that
  headless Chrome's virtual time freezes transitions and animation frames, so motion measured
  0 px, and checked every screen after that over the DevTools protocol; Sonora had lost an hour
  to `--dump-dom` showing a script that failed to parse as an empty page, and found virtual time
  never waits for a server's reply. **Lifted** as *Checking the concept* in
  `templates/DEVELOPMENT.md`, for a project whose concept is a browser page. Carried into
  Sonora, beside its own headless lines; Vocara had it.
- **2026-10-28 — Android: an emulator with a PIN keeps the app's storage locked until unlocked.**
  From Prospera: an instrumented migration test failed with `SQLITE_CANTOPEN` while the tests in
  memory passed. **Lifted** into the cold-boot bullet of `templates/DEVELOPMENT.android.md`.
  Carried into Sonora and Ventura; Prospera had it.
- **2026-10-28 — Android: a unit test on the JVM does not run Android's libraries.** From Sonora:
  `BreakIterator` is ICU on the phone, the unit tests passed on the JVM's and a real book split
  wrongly; the fix fed the test ICU's real boundaries. **Lifted** into *Trying a change away
  from the phone* of `templates/DEVELOPMENT.android.md`. Carried into Prospera and Ventura;
  Sonora had it.
- **2026-10-28 — A look that is taste is chosen from variants built side by side.** From
  Vocara, which built the looks, the Mixer, Settings, the setup and a button's mark each as two
  to four variants behind a switch, removed the ones not chosen, and rebuilt none of them.
  **Lifted** into *The concept* in `templates/SPEC.md`. New projects only: Vocara works this
  way and Prospera's concept is agreed.
- **2026-10-28 — Rejected.** A URL with `?` or `&` mangled by PowerShell's `Start-Process`: one
  project so far, and the Windows block holds only what cost time in more than one — lift it
  into `templates/DEVELOPMENT.windows.md` when a second project meets it. One button naming
  the current state for any choice between two states, and nothing unfolding inside a list:
  the owner's interface taste, kept in Vocara's kit, not how the work is done (criterion 1).
  Moving what was held only in the conversation into § Now: rule 11, which worked. Keeping
  the pre-change build to reproduce against: rule 12's *Left on disk*. Rounds closed without a
  try, their checks moved to § Next: rule 9 working as rewritten. A feature built in the
  prototype and removed a commit later: what the prototype is for. A secure screen black on a
  debug build, due days worked out rather than stored, an ellipsis ending a sentence: about the
  project or its technology (criterion 1).

The third collection read the commits of 2026-10-28 after 19:55 (Prospera 4, Sonora 1, Vocara 5;
Sonora's one was the second collection's own carry). Vocara, skipped then, is carried now. All
projects stay in sync; Sonora and Vocara are carried and pushed, none skipped.

- **2026-10-28 — A check reads after it waits.** From Vocara's own traps: a check script that
  clicked, read the page and then waited reported the state from before the click, so a timer
  that worked looked stopped. **Lifted** into *Checking the concept* in
  `templates/DEVELOPMENT.md`. Carried into Sonora, beside its headless lines; Vocara had it.
- **2026-10-28 — Last collected is written to the second.** From house-style itself: the second
  collection wrote 19:55 while its last carry commit landed at 19:55:19, so the check counted
  that carry as new work. **Lifted** into step 6 of `COLLECT.md` and step 2 of *The check*. No
  project carry.
- **2026-10-28 — Rejected.** A feature agreed in the prototype, built, and removed before it was
  tried because the owner judged it did not belong in the app: the process held (rule 10); what
  changed was a judgment about the domain (criterion 1). A month total fixed to count every
  category: about the project (criterion 1). Looks built as variants behind a switch: already
  decided in the second collection, and it held again.

A review of house-style itself (2026-10-29) read every file here and the project commits it
cites, and planted every tooling fault in a scratch repository (`tests/tooling.sh`, which failed
on 21 of its 47 checks before the fixes and passes all 47 after). No project was changed then; the
fourth collection (below) carried every change marked for a project into all eight of them.

- **2026-10-29 — The hook checks every message.** Its exemption for messages git writes ran
  before every check, so a hand-written "Revert the parser change" passed with a trailer or no
  body; and `git commit -v` with only a subject passed, the diff below git's scissors line
  counting as a body. **Lifted** into `templates/githooks/commit-msg`: the trailer check runs
  first, the exemption holds only git's own forms, everything from the scissors line on is cut
  and carriage returns are dropped before any check. Carried into every project.
- **2026-10-29 — `check-shared.sh` lists every folder.** A folder with no git repository, a git
  folder with no CLAUDE.md, and a worktree (whose `.git` is a file) were left out of the output
  with exit 0. The live case, PhoneOnPC, was an abandoned folder, not a project, and is deleted.
  **Lifted** into `check-shared.sh`, and into step 2 of *The check* and of `COLLECT.md`, which
  passed over the same folders. No project carry.
- **2026-10-29 — A graduated CHANGELOG.md or docs/decisions/ row is not a difference.**
  `MIGRATE.md` lets a project keep either; a row for it in *The documents you own* showed as
  differing shared text. **Lifted** into `check-shared.sh`, `README.md` and the comment of
  `templates/CLAUDE.md`, beside the LICENSE row. No project carry.
- **2026-10-29 — The pre-push search finds any mail address, private network and home folder,
  and is compared.** It missed mail domains other than one, `10.` and `172.16`–`31.` addresses,
  `/Users/<name>` and `/home/<name>`; and nothing checked the pattern a project actually runs,
  though one project's had been broken before. **Lifted** into *Publishing* of
  `templates/DEVELOPMENT.md` (still no hit on a registry path or `172.15.`), and into
  `check-shared.sh`, which now requires the template's grep line in every `DEVELOPMENT.md` (and
  exits 2 when it cannot read that line); `README.md` names it shared, with a project's own
  extra pattern in a second grep line. Carried into every project's *Publishing*;
  Prospera's, Sonora's and Ventura's own patterns moved into a second grep line.
- **2026-10-29 — § Now names what it points at by its path, and the wind-down looks each one up.**
  Prospera's § Now pointed at a clickable prototype through seven commits (9e619cb to 756fff6)
  that was never in git or the project folder; Sonora built, installed and removed a temporary
  log without a commit (19e45c6). **Lifted** into shared rules 11 (a temporary log or probe is
  committed before it is undone too; every path § Now names exists) and 12 (step 3 looks up every
  path). Carried into every project.
- **2026-10-29 — What waits on the owner's answer is not built, except as variants.** Vocara
  built what its § Now was still asking (6973f93, 1b784fc) and a step never proposed in words
  (c749c45); and rule 10's "agreed before it is coded" contradicted the variants *The concept*
  builds before the owner chooses. **Lifted** into shared rule 10. Carried into every project.
- **2026-10-29 — A concept check does what the owner will do.** Six owner round trips in Vocara
  (7a577a9 to 5021de9, bffc947 to 6973f93, 65a57dc to cd891f6, 10a6aa6 to 23ab063, ef933d2 and
  02d7be0 to bcd319e) followed checks that read "no script error" and a still picture while the
  interaction was broken. Rule 13 already forbids reporting the easier thing; what was missing
  was the concrete check. **Lifted** into *Checking the concept* of `templates/DEVELOPMENT.md`.
  Carried into Sonora, in its headless Chrome trap, and into Vocara, as a trap of its own.
- **2026-10-29 — A Round named with nothing in flight is carried into.** `COLLECT.md` step 6
  skipped a project "with a Round in flight", and the third collection carried into Vocara
  while § Now named a Round under "In flight: nothing", as this file had recorded for the second.
  **Lifted** into step 6 of `COLLECT.md`: the test is § Now's *In flight*. No project carry.
- **2026-10-29 — house-style's own commits pass the hook.** `README.md` said its commits follow
  the style and nothing checked them. **Lifted** into `README.md`; this clone runs
  `git config core.hooksPath templates/githooks`. No project carry.
- **2026-10-29 — The hook is committed executable.** Found before the carry: the hook was stored
  as 100644 here and in all eight projects, since a copy made on this machine keeps no executable
  bit, so git on Linux and macOS skips it without a word. **Lifted**: `templates/githooks/commit-msg`
  is 100755; `check-shared.sh` requires the mode (`git ls-files -s`), `tests/tooling.sh` checks
  the template's and plants a project without it; `BOOTSTRAP.md` step 9, `MIGRATE.md` step 6 and
  `COLLECT.md` step 6 stage the hook with `git add --chmod=+x .githooks/commit-msg`, which,
  unlike `git update-index`, also takes the hook when it is not yet tracked.
  Carried, with the hook, into every project.
- **2026-10-29 — Left as it is: a quotation in Sonora's pushed history.** Sonora 650444a quotes a
  line of the owner's book in its commit message and § Now, with the reading position's page,
  against rule 4. Rewriting the history and force-pushing was weighed and rejected: every clone
  and every hash cited in these lessons would break, and "never rewrite history" stands. No
  project change.
- **2026-10-29 — Listed for later, without a change.** `README.md` says the shared part never
  drifts, but a project skipped in step 6 drifts until the next collection; step 6's "commit only
  the files this step changed" and the template-stripping steps of `BOOTSTRAP.md` and
  `MIGRATE.md` have no check that confirms them.

The fourth collection (2026-10-29) found no commits in any project since the third and no local
edit of shared text, so it proposed nothing and carried the review above: rules 10–12, the hook
(staged executable), the pre-push search line and, in Sonora and Vocara, the concept check. The
documents-table rows needed no project change, since `check-shared.sh` already passes over them.
All eight projects are in sync and pushed, none skipped.

The fifth collection read the commits of 2026-10-29 after 17:53 to 2026-11-05 (Manhwara 107, its
whole history since its start on the current style; Prospera 104; Vocara 60). No project had a
local edit of shared text. Its main subject was the owner's: the interface drifting within a
project and between projects. All nine projects are carried, in sync and pushed, none skipped;
the six with screens stand at H0 of H1. Moving Manhwara's agreed pieces out of § Now also took
out a path off this machine that § Now had named; it stays in that project's history.

- **2026-11-05 — The house interface.** From the owner, and from all six recent projects with
  screens: Prospera designed nearly every new screen from nothing (a picker for linking entries
  listed them bare, beside an entries screen that already had search and filters) and added "the
  rule the owner's other projects keep" after the fact (205a378); Manhwara fixed the same classes
  of fault screen by screen (39fa24d, 674b257, 9a18878, 02e93e9) until 32 design rules were agreed
  after ten screens (3ce6c1c, 3d39115); Sonora's look reached Prospera and Manhwara only by being
  copied. The 2026-10-28 rejection of the owner's interface taste as domain is revised: where
  that taste is kept, and how it reaches every project, is how the work is done. **Lifted** as
  `interface/INTERFACE.md` (every platform, Android, desktop; *How it changes* with numbered
  changes, H1 the first), shared rule 14, *The concept* and *Rules for every Round* of
  `templates/SPEC.md`, step 2 of `WRITE_SPEC.md`, step 6 of `BOOTSTRAP.md`, steps 2 and 6 of
  `COLLECT.md`, `README.md`, and `check-shared.sh`, which names each project's house change
  against the last (`tests/tooling.sh` plants it). Decided with it: every app has the themes as
  presets the owner keeps — edited, renamed, duplicated, deleted, added without limit, the nine
  shipped ones restorable, no separate Custom slot; pills for two to four choices compared with
  each other, a cycle button for two modes of one thing (*Hold* / *Toggle*); Lucide icons at
  stroke 1.8, one icon per meaning, chosen from a side-by-side page of five sets; numbers in
  English form. The reference kit page is *Open*. Carried: rule 14 into every project; the
  `**House interface:** up to H0` line into the manifests and a § Next entry *Bring the
  interface up to H1* into Sonora, Ventura, Prospera, Vocara, Manhwara and Novara, done as a
  Round when the owner chooses; Manhwara's next step (its design rules into the manifest) keeps
  in the manifest only what H1 does not say. MacroManager and the two mods get rule 14's text
  alone.
- **2026-11-05 — The house kit holds the interface as code.** From the owner, after H1: a
  description lets two apps build the same part two ways, and a fix the owner wants should be
  made once and reach every app. Decided: the kit holds the look, the parts, the behaviour
  (moving between screens with Back and scroll restored by every means; menus, sheets and dialogs
  as one stack whose topmost layer alone closes — Prospera's Cancel closed two), the screen
  patterns and the checks; `INTERFACE.md` keeps when to use what and why. Every project that
  takes part (its manifest has the *House interface* line; MacroManager and the mods do not)
  copies the kit word for word and never edits it; a copy, not a library or a submodule, so
  every repository builds alone. Two kits: Android as a Compose module without resources, its
  versions fixed, the icons generated as code; web as CSS and web components without a shadow
  DOM, for Preact, plain JavaScript and Tauri alike, with an Android form for prototypes, both
  forms changed together and the theme tested against one table. The checks run from
  house-style. A project asks for what the kit lacks in its § Next (`**For the house
  interface:**`), counted by `check-shared.sh`; `KIT.md` answers all projects' requests
  together, tags the change `H<n>`, and carries it with each project's build and test, a green
  project committed with a named check for the owner on the real target, a red one or one in
  flight left behind with a Round. **Lifted** into `interface/INTERFACE.md`, shared rule 14,
  `KIT.md`, `COLLECT.md` steps 2 and 6, `BOOTSTRAP.md`, `README.md`, `check-shared.sh` and
  `tests/tooling.sh`. Carried: rule 14 into every project. The kit itself is *Open*.
- **2026-11-05 — A session hands over once its context passes about 200k.** Measured from the
  session transcripts since 2026-10-29: Manhwara read 1,076M tokens from the cache in 4,080
  calls, about 264k a call, 83% of them at contexts over 200k and its five largest sessions at
  400–605k; Prospera 802M (61% over 200k, eight compactions), Vocara 612M (74%). A session's
  start costs about 55k in every project, so the documents are not the cost; every call rereads
  the whole context, and sessions ran long past where a fresh one would do. Restarting at about
  200k would have saved roughly half of Manhwara's tokens, a third of Prospera's and 40% of
  Vocara's. **Lifted** into shared rule 11 (the next natural stopping point after about 200k is a
  handover, § Now rewritten as at a wind-down). Carried into every project. The owner's status
  line now shows the context, red from 200k (user settings, `statusline.js`).
- **2026-11-05 — A screenshot only where no number can say it.** Manhwara read 243 screenshots
  into its sessions, each staying in the context to the session's end, most repeating what its
  checks had already reported as numbers. **Lifted** into *Checking the concept* of
  `templates/DEVELOPMENT.md`. Carried into Manhwara, Prospera, Sonora and Vocara.
- **2026-11-05 — house-style keeps a `STATUS.md` and a short `CLAUDE.md`.** The kit is work over
  several sessions, and house-style had no handover. **Lifted**: `STATUS.md` (§ Now names kit
  session 1 as the next step), `CLAUDE.md` (read § Now first; the rules that hold here; commits
  and the pre-push search), `README.md`. No project carry.
- **2026-11-05 — Documents are edited with the editor tools, never by a script.** Manhwara: an
  edit script failed and the commit claimed it anyway (39fa24d, repaired in 5a5484c), a `node -e`
  edit lost backticked words (512f570), a scripted CSS cut removed unrelated rules (6ad872e);
  Vocara: a one-line read and write emptied a file (d15051b), a quoted here-doc halved a
  backslash (02dac3c), an apostrophe was lost (dd59160); Prospera met the here-doc trap
  (cc924f9), and so did this collection, writing these lines. Two of these are also "read the
  staged diff against the message" broken (39fa24d, Prospera adeb31f). **Lifted** into
  `templates/DEVELOPMENT.windows.md`. Carried into every project's shells section.
- **2026-11-05 — The owner opens the new build, and judges only what can be told apart.**
  Prospera's owner looked for a change on a build that was never installed (28cf1b5, 9d6fd50) and
  tried a published page that still held the copy from before the Round (ee888ec). Vocara's owner
  could not tell processed sound files apart by ear (b9f34c1, d0781f5), and the project rebuilt
  every *Owner checks* as measured checks with a physical part for the owner (1adc5b6); the
  template's own example, "processed files sound as described", was that check. **Lifted** into
  shared rule 10 and the Build Order example of `templates/SPEC.md`. Carried into every project.
- **2026-11-05 — A reading names the script that took it.** Vocara's readings came from scripts
  kept only in a session's scratch folder (6d72ecb, e2b77f0, f3d2ff8) until 2e49505 moved them;
  rule 11 asked only for the paths § Now named. **Lifted** into shared rule 11. Carried into
  every project.
- **2026-11-05 — A Round agreed piece by piece puts each piece in § Done.** Manhwara's concept,
  one Round of about 100 commits, filled § Now to 390 lines with 36 *Done this session* items from
  three sessions, since § Done gained a line only at the Round's close. **Lifted** into shared rule
  9 and `templates/STATUS.md` (*Done this session* holds this session only; a Round agreed piece
  by piece has its heading in § Done and a line per piece). Carried into every project; Manhwara's
  agreed pieces moved from § Now into § Done.
- **2026-11-05 — The git-ignored folder holds the owner's material only.** Prospera's prototype,
  the one a 2026-10-29 lesson found was never in git, moved into its git-ignored `private/`
  folder (a8bf7b0) as the only copy besides a published page. **Lifted** into the end of shared
  rule 4. Carried into every project; Prospera's prototype is committed, the owner having said it
  holds none of their data.
- **2026-11-05 — The concept check paces its input as a person does.** Manhwara: typing and
  leaving a field in one go measured nothing (9d752ef), typing and Enter in one instant left a
  value unset (c570ba9), a drag aimed at the wrong edge read a wrong speed (512f570). **Lifted**
  into *Checking the concept* of `templates/DEVELOPMENT.md`. Carried into Sonora and Vocara beside
  their concept checks; Manhwara had it.
- **2026-11-05 — Prospera's concept check, carried wrongly on 2026-10-28.** That lesson was
  carried into Sonora and Vocara only, while Prospera still builds a browser prototype every
  Round and checked it "headlessly … no script error" (9be2db9, 3d516fe, e70a7e0). Carried now:
  *Checking the concept* into Prospera's `DEVELOPMENT.md`.
- **2026-11-05 — A fault the owner reports gets a check for its whole class.** Manhwara built
  `align.mjs` "to find every such case rather than the ones seen" (9a18878), found a second
  fault with it, and found more the same way (c026954, 9393e6b). **Lifted** into *Testing
  practice* of `templates/DEVELOPMENT.md`. Carried into the seven projects with *Testing practice*.
- **2026-11-05 — Android: unlocking the emulator, and three wireless adb traps.** From Prospera:
  `wm dismiss-keyguard` alone left the keyguard showing (0423a59), which made the block's
  cold-boot line wrong; the phone no longer trusting the PC (c236079), a fresh adb server listing
  nothing (adeb31f) and an install failing on a slow link (e41e010, 3f7a820). **Lifted** into
  `templates/DEVELOPMENT.android.md`. Carried into Sonora, Ventura and Manhwara; Prospera had them.
- **2026-11-05 — Rejected.** Asking in words after a second set of variants is turned down
  (Manhwara's reader heads, eight variants in five rounds, cb4f832 to 4b50f68): the owner
  sometimes needs more variants to know what is wanted. Loosening rule 10 for prototype details
  (96946e5, b4bf184): the rule held; 02e93e9 shows the cost of loosening it. Restating the
  owner's remark before building (762319c, b66df1c): cheap one-commit misreadings. Recording what
  was removed with its reason (fd6db00, bf7871f): already the style, and it worked. A fault that
  vanishes under a probe read off the probe's diff (374a0bc): one case, the mechanism Kotlin's. A
  repeated run keeping every failure's output (c159a88): rule 5 covers it. A result reported
  against the agreed target (Vocara f06e491): rule 13 broken, not missing. Asking the owner what
  they were doing (c5480a3): one episode. A summary score checked against its worst case
  (e2ee836, 82cde35): about audio metrics. A program started from Git Bash without Windows Error
  Reporting (7dbcec4): one project, held until a second meets it. Commit bodies wrapped two ways:
  no harm shown. Broken, not missing, and left standing: Manhwara's `downloads.mjs` distrusted for
  about 20 commits (rule 5), Vocara's manifest a commit behind its code (931795b, rule 1),
  Prospera's sixteen untried checks in § Next (rule 9, watched). Manhwara's `downloads.mjs` is
  named to the owner to fix in its next session.
- **2026-11-06 — The repositories are private; rule 4 keeps what has its own reason.** The
  owner's word: every repository is private (measured: all 14), and a project made public
  would be a new repository. Rule 4 had kept everything private out of every file because
  "all of them are published". **Lifted** into the shared rule 4 of `templates/CLAUDE.md`,
  *Commits*, *Publishing* of `templates/DEVELOPMENT.md`, the manifest's *What a source comment
  may say*, `templates/SPEC.md`, `templates/STATUS.md` and `WRITE_SPEC.md`: everything the
  project needs is committed, the owner's knowledge and material included, so nothing the work
  depends on lives on one device — and, for every file and not only private material, reduced
  to what the work uses (the owner's word: a small-sample rule would have left needed data
  local), and what the work does not need is not kept at all; a test runs on invented
  data or a reduced real sample; a public project is a cleaned copy in a new repository, never
  one switched to public. Kept, each for a reason of its own: no who, when or quotations (the
  reader needs the reason, git has the rest); nothing bound to one device, network or account
  — the pre-push search stays unchanged, by the owner's word, since such a line ties the work
  to one device; no secret's value, newly named (the owner's choice: everything else about a
  secret is committed, the value lives in the password manager); the trailer ban, its reason reworded. Carried
  into every project.
- **2026-11-06 — A hook searches every commit, and STATUS has a budget.** From house-style and
  every project: the pre-push search was a command typed by hand, skipped without a trace, and
  its whole-file reading showed old lines each time, which trained skipping its output; and
  the documents grew far too long far too fast (§ Now 828 lines here, Manhwara 220; § Done
  665 in Sonora), the template's "one line per Round" never enforced. **Lifted:** the
  pre-commit hook in `templates/githooks/`, shared word for word, searching the added lines
  only, never printing a hit, refusing a file over 1 MB and a staged `STATUS.md` over its
  budget — § Now 80 lines, a § Done entry 3, nothing struck through, a line over 100
  characters counting once per 100 begun (else an unwrapped paragraph passes, as Ventura's
  § Done is written) — a refusal, not a report, since a report is ignored and a refusal
  comes while the context is there; a project's own patterns, texts and large files in
  `.githooks/accepted`. Rule 4 gains: a download or a build committed as its recipe unless
  small or its source may vanish; a secret's value never printed into a session; access to a
  repository is access to all of it. Rule 1 gains: the plan leaves § Next once its Round is
  closed. `templates/STATUS.md` says each text's home and end; `COLLECT.md` lists the
  repositories' visibility; `templates/DEVELOPMENT.android.md` commits the debug key.
  Carried into every project, each STATUS trimmed first.
- **2026-11-06 — A recording the work reads is committed whole while the set stays small.**
  Rule 4's example, a minute of a recording and not the hour, contradicted what Vocara needed:
  its analysis reads four takes by path and timing, and a cut copy can break those readings,
  while a recording never changes, so git stores it once. **Lifted** into the shared rule 4,
  up to about 50 MB a project, reduced above that. Carried into every project.
- **2026-11-07 — A session hands over when its context stops being what the next step needs.**
  Measured with `tools/sessions.mjs` on one device's 20 sessions (1,302 calls, house-style but
  one): the cost was 19% rereading each session's opening, 42% rereading what it added (a third
  of that file reads by the shell, a quarter `Read`; tests 8%, faults and pictures 3%), 21%
  writing, 19% output. A handover replayed at the first owner message past a threshold saved
  8% at 80–150k when the next step is a new subject and cost 10–43% more at 80–100k when it
  needs the same files again (40k reread), 2–3% saved at 150–200k; with a cached read weighed
  up to a full input token the direction held and 150k beat 200k by 2–3 points. So the size
  is not the measure: what the next step does not need is. Four of the eight sessions past 200k
  ran 48–88 calls on, three without a word of a handover: a session cannot see its size. A
  guess of the session before (hand over at 80–100k; the fault runs and pictures the dead
  weight) was wrong on both counts. From Claude Code's documentation: Opus 5.5 compacts by
  itself at about 967k; `/compact` keeps a summary the session writes, checked by no one and
  outside git, and costs no less than `/clear`, after which the start-of-session check runs.
  **Lifted**, on the owner's word, into the shared rule 11 (a handover at a point where the
  session returns to the owner: grown ~50k and a new subject, or from ~150k; `/compact` not
  used), `templates/claude/hooks/context.mjs` with its entry in `templates/claude/settings.json`
  (checked in `tests/tooling.sh`, each fault planted by `tests/context-faults.sh` caught),
  `check-shared.sh`, `tools/statusline.js` (yellow, red) and `README.md`. To carry into every
  project; the older device runs `tools/sessions.mjs` on the projects' sessions.
  **Re-measured 2026-12-04** on the older device: 133 sessions, 12,108 calls, every project
  (131 of them up to 11-07, 72 past 200k; 2 since, neither past 150k). Cost: 16% the opening,
  48% what was added (shell reads 42% of it, `Read` 18%), 20% writing, 16% output. A replayed
  handover, new subject: 22% saved at 60k, 26–27% at 80–150k, 22% at 200k; same files (40k
  reread): 15% *more* at 60–80k, 7% saved at 100k, 16% at 150–200k; read weight 1: 46–49% and
  33–40%. The direction holds, larger: rule 11's ~50k and a new subject, or from ~150k, stands.
- **2026-11-07 — A proposal comes as one plan, and the better way is said unasked.** A session
  laid out options for the owner to choose between where the research was its own to do, and
  recommended a guess without saying it was one; the house interface came only when the owner
  asked about it. Lifts two of the auto memories' candidates under *Open* (*Say the better way
  unasked*, *A point analysis can settle is the session's to settle*). **Lifted**, on the
  owner's word, into the shared rule 10 (one recommended plan for "go" or change, what it rests
  on, the alternatives weighed; a better way said unasked; work of a new kind starts with how it
  is best done elsewhere) and `COLLECT.md` step 4 (what the house lacks, looked up). To carry
  into every project.
- **2026-11-21 — A plan's wording went past the owner's goal, and the work followed the wording.**
  The kit was begun to share parts, icons, rules and motion, each project keeping its own layout;
  `INTERFACE.md` said *"not alike, the same"* and *a screen fills a kit screen pattern*, and H5
  built patterns from Manhwara's screens alone (item 12 checked against no other project). The
  owner saw it only on asking how patterns work. **Lifted**, on the owner's word, into
  `INTERFACE.md`: its opening and *The house kit* 4 (a pattern the kit's only where several
  projects share it or the owner wants it alike, else the project's own), *Working* and *How it
  changes* 1 and 2 (a pattern only where two projects' screens, drawn side by side, already stand
  the same way; before a batch builds, the owner told in plain words what it binds the projects
  to). The patterns built from Manhwara's alone leave the kit for its H5 carry (`STATUS.md`).
- **2026-11-21 — The rule "under 2.5 GB free, a fault run goes 1 at once" slipped, held only in
  words.** It lived in `STATUS.md` § Now. The gate for item 20 step 6 was started with 1.2 GB
  free and no `--at-once`, so it ran 4 at once, `faults.mjs`'s default (half the logical cores),
  and ended well (9 ran, 8 caught, 0 missed, 1 did not run, a suite throwing) by luck. **Built**,
  on the owner's word (2026-11-23), into the tools: `atOnceOf` in `kit/web/test/runs.mjs`, which
  `faults.mjs`, `all.mjs` and `tools/clear-times.mjs` share, reads the free memory and, with no
  `--at-once`, goes 1 at once under 2.5 GB, saying so on its first line; a number given is kept
  and said as under it. Its proof (*under low memory one run at a time, said*) and five faults in
  `tests/faults-tool-faults.sh`. The rule left § Now.
- **2026-11-21 — Controls' stepper timing fails a clean pass under low memory even 1 at once.**
  § Now had it failing once 4 at once. The gate for H5 item 10, 1 at once with 0.78 GB free (1.9
  GB in Windows' memory compression), stopped at controls' clean pass: *5000 rows open … quickly*
  took 272 ms to open, its limit 250 (110 measured at 0.9 GB free); the rows off screen were not
  laid out, as they should not be. Controls alone straight after, 3 runs one after another: 3 of 3
  passed, 172 checks each, 22–24 s. The limit catches no planted fault (*stepper rows all laid
  out* opens in 195 ms and is caught by the `auto` reads), only a gross slowness. **Kept** at 250,
  on the owner's word (2026-11-23, *"I'll trust you about it"*): one failure at an extreme of
  memory, and since item 8a a run under 2.5 GB goes 1 at once by itself; a higher limit, tuned to
  that moment, would let a real slowing from 110 to 300 ms pass unheard. So a clean pass of
  controls that fails on that line alone, at low memory, is run again alone before anything is
  read into it; the check's comment says so.
- **2026-11-22 — The gate ran 101 faults where 46 bore on the change.** Item 17's `--changed`
  chose 101 faults; the owner found ~100 minutes too long ("only run the relevant ones"). The run
  was stopped 10 faults in (10 ran, 10 caught, 0 missed) and replaced by 46 named ones (the 34 new,
  the catalogue's state checks, the configurator's *parts:* checks, the controls suite's wait).
  Proposed then: in a data statement, `touchedBy` and `harnessIn` take the changed entry, not the
  whole statement. **Not built**, on the owner's word (2026-11-23, *"if that's the right thing to
  do, go for it"*), after the change was replayed (item 17's parent with its diff, the same 101):
  34 new; **0** from `options.js`'s `parts`, where `blockOf` already takes the entry (its outermost
  braces); **47** through `parts-css.mjs`'s `roots`, a map read whole (`placed.mjs` finds every
  part on a stage by `querySelectorAll(Object.values(roots))`, and `restyles` matches each element
  against every root), so an added root can move any check over it, and those 47 are reached in
  fact, not by the statement's length; **14** planted in the changed `fixture.html`, and 6 in
  changed test files, every one of a changed test-folder file by design. The 35 dropped by hand
  were a judgment no rule can make safely. So a session may still trim a long `--changed` list,
  reading it first, and names in the commit what it left out and why. Not built either, weighed:
  `fixture.html`'s faults by the section a changed line is in (about 14 of item 17's).
- **2026-11-23 — A tool proof's list of suites went stale for a day, and nothing ran it.** The
  proof *a change's faults* names by hand which suites load the stages' shared file and the
  checks' page; 71fb836 and 26489dc (11-22) made both lists wrong, and `--proof` runs only after
  a change to the tools, so item 8a's run found it (13 tool proofs: 12 proved, 1 not proved).
  **Built**, on the owner's word (2026-11-23, *"I'll trust you about it"*): `.githooks/pre-commit`
  runs `faults.mjs --proof "a change's faults"` for a commit touching `kit/web/test/` or
  `checks/browser.mjs`, so a suite that comes to load a shared file says so in its own commit.
  It takes about 8 s, not the 2 s first guessed (mostly the copy). Weighed: leaving it to the
  whole run (found a tag late), a proof that works out its own lists (proves nothing), all 13
  tool proofs per commit (longer, and only this one hangs on what a suite loads).
- **2026-11-30 — Step 2 pruning of 136 open lessons (`reviews/whole-2026-11-28/step2.md`).**
  All 70 prior *Decided* entries moved here and all 136 *Open* entries sorted (full text kept in
  git): 21 closed moot by step 1 decisions 1–4; 27 closed as already held by a tool, check or doc;
  64 dropped (47 kit CSS/DOM/test specifics, 17 covered by existing rules or one-offs); 2 kit-test
  checks (#56 `theme.test.mjs` key completeness, #63 `trace.mjs` `checkAt` wildcard fallback)
  queued in `STATUS.md § Now` until kit work resumes past H7. **Lifted** (to carry in step 5):
  (1) `templates/AGENTS.md` rule 7 verifies subagent findings against the repo (tool-neutral),
  rule 10 checks proposals against code/history and shows a build or picture before asking, and
  *Commits* pushes after each commit; (2) `templates/DEVELOPMENT.windows.md` passes commit
  messages via `-F <scratch-file>` (never PowerShell `-F -` or `-F .git/COMMIT_EDITMSG`) and
  chains `git push`/`git tag` with `&&`; (3) `templates/DEVELOPMENT.md` *Testing practice* runs a
  new diff-only check once over existing tracked files; (4) one narrow `PreToolUse` shell guard
  in `templates/claude/` and `templates/agents/` refuses `sed -i`, inline `node`/`python` file
  writes, and `git commit -F .git/COMMIT_EDITMSG` without blocking general `>` redirections.
  `AGENTS.md` narrows `LESSONS.md § Open` to cross-project candidates meeting the three criteria.
- **2026-12-01 — Step 3 collection (`reviews/whole-2026-11-28/step3.md`) and mid-turn context
  warnings.** Read commits since 2026-11-05 12:19:00 across all 9 projects (Manhwara 870, others
  9–12; zero local shared-text edits; all 16 repos private) and decided all 8 Manhwara
  `**For the house rules:**` entries (#1–#8), 9 history candidates (#9–#17), and 5 looked-up
  practices (#18–#22). **Lifted in house-style (project carries and `LESSONS.md` *Last collected*
  bump held for step 5):** (1) `templates/githooks/commit-msg` refuses a non-blank second line
  after the auto-message bypass (#1; proved in `tests/tooling.sh` and `tests/shared-hook-faults.sh`);
  (2) `templates/AGENTS.md` (18,708 B, under 20,298 B baseline): rule 5 shared behaviour lives
  once / fix cross-cutting faults centrally (#7a), rule 9 agreed measurement closes a Round where
  eyes cannot tell (#5), rule 10 look up how others handle a new kind or outside obstacle as a
  start not a ceiling (#3+#4), rule 11 mid-turn `150k+` handover; (3) `templates/DEVELOPMENT.md`:
  toolchain files in *The machine* (#21), audit disagreeing readings against full output / frames
  (#6), judge optimizations on normal use (#7b), interleaved A/B timings with free memory (#8b),
  flaky tests are real bugs until proved otherwise (#11), Playwright for repeatable Web UI suites
  (#18), absolute `CHROME`/profile paths with shared temp-profile cleanup and unoccluded windows
  (#10), confirm live API before sending the owner to check backend fixes on screen (#9);
  (4) `templates/DEVELOPMENT.windows.md`: detached multi-minute runs with closing sentinel and
  UTF-16LE `*>` note (#8a), Windows open-file lock handle-close and retry (#13);
  (5) `templates/SPEC.md` *Interface*: one prototype switch gates mock timers/switchers/unbacked
  sections (#9), visual treatments over media judged on a small real sample (#12);
  (6) `.claude/hooks/context.mjs` + `.claude/settings.json` (`PostToolUse` `additionalContext`)
  and `.agents/hooks/agy.mjs` (`PreInvocation`): mid-turn warnings at `150k` and every `+50k`
  band (`200k`, `250k`, …), deduplicated statelessly per turn from the transcript. **Deferred /
  queued:** reusable non-UI behaviour code (#2, 2A: keep *Movement* as prose in `INTERFACE.md`
  with a pointer to `Manhwara/web/src/movement/` and extract into `kit/web/` on a second web
  project); per-ecosystem static analyzers (#19) and lightweight architecture boundary tests (#20)
  go into step 4's health-pass prompt; 5 unfiled Manhwara interface findings queued for `KIT.md`
  after H7. **Rejected:** Manhwara-only traps (#14), domain patterns (#15), already-covered rules
  (#16), single-project config (#17), replacing shared `pre-commit` with `gitleaks` (#22);
  alternatives turned down for #2 (extracting ahead of a second project), #18 (keeping ad-hoc CDP
  scripts as default UI suite), #19/#20 (mandatory linters in pre-commit or mandatory architecture
  frameworks everywhere), and mid-turn context hooks (`agy`-only, one-shot `150k`, mid-turn below
  `150k`, write/shell-only `PostToolUse` matcher).
- **2026-12-01 — Step 4 groundwork (`reviews/whole-2026-11-28/step4.md`) and Step 5 carry across
  all 9 projects.** Step 4 added rule 4 (`tail -f` / `tail -F` / `tail --follow`) to
  `shell-guard.mjs` and widened Claude Code's `PreToolUse` matcher to `Bash|PowerShell|Monitor`
  (24c544c; nothing added to shared `pre-commit`), plus `HEALTH.md` and `README.md`. Step 5
  carried all steps 2–4 changes into all 9 projects in one commit each, pushed through their hooks
  (0 skipped; `check-shared.sh` all 9 `in sync`): shared `AGENTS.md`, `.githooks/commit-msg`
  (`+x`), `.claude/` (`shell-guard.mjs`, `context.mjs`, `settings.json`), `.agents/`
  (`hooks.json`, `agy.mjs`), and `DEVELOPMENT.md` lifts (*The shells on this machine* in all 9;
  *Testing practice* in 7; *Checking the concept* in 6), plus Manhwara's 8 decided
  `**For the house rules:**` entries removed and 1-line *Health pass* entries seeded in Manhwara
  and Sonora `STATUS.md § Next` (`justmymodig` e50dbea, `skyblocktorei` 0d097ef, `MacroManager`
  43a5594, `Novara` 8a3efd8, `Prospera` 5e7d648, `Ventura` 083a9ba, `Vocara` 94dfc23, `Sonora`
  5b6155a, `Manhwara` 6034047). `LESSONS.md` *Last collected* bumped to `2026-12-01 17:41:01`.
- **2026-12-02 — Under `agy`, what stays up for the owner is started through Windows.** From
  Manhwara (7c9dad8: its app died a second after an `agy` command started it) and Agora (its
  `agy` session left the prototype server to the owner). A command's processes end with it;
  `Win32_Process Create`, minimized, on a fixed port, outlived the `agy` session (the owner).
  Decided by the owner outside a collection: `templates/DEVELOPMENT.windows.md` and the prototype
  paragraph of `templates/DEVELOPMENT.md` (d4dcdfc); carried 12-03 into 9 projects, one commit
  each (`Agora` 0fdcfc9, `MacroManager` 7fd4e2d, `Novara` 85fc31b, `Prospera` fc45d94, `Sonora`
  a5022b7, `Ventura` 5981a92, `Vocara` 3577520, `justmymodig` 60fee1a, `skyblocktorei` 903ed08;
  the prototype line in the 6 that serve one), then `Manhwara` 84194ba (its desktop app's own trap
  points to the bullet; its *Waiting checks* keeps only the tab). Nothing left to carry.
  Then (12-03) the minimized windows crowded the taskbar (the owner): what stays up runs hidden
  under `tools/tray.ps1`, one notification-area icon each with Open and Stop (f65780a); carried
  12-03 into 9, one commit each (`Agora` c3a48db, `MacroManager` 5cc5536, `Novara` 21f46fa,
  `Prospera` b240bfe, `Sonora` 8f43329, `Ventura` c4dacb9, `Vocara` 89ce0e0, `justmymodig`
  4ad9d09, `skyblocktorei` 9d60f86), then `Manhwara` ab5cb81 (its desktop app stays out of the
  tray script, minimized: its own icon; `launch.cmd` waits for a key on a failure). Nothing left.
  Then (12-03) a Manhwara session under Claude Code started the comparing page as its own
  background task, "detached" being said with no how outside `agy` (the owner's catch): the tray
  icon is for any tool, never a session's background task; carried 12-03 into all 10, one commit
  each (`Agora` a637a03, `MacroManager` e94dcb8, `Manhwara` 4d87900, its comparing page's line too,
  `Novara` d0fe598, `Prospera` 231705a, `Sonora` 5a257d1, `Ventura` e10d7a5, `Vocara` f6e79fc,
  `justmymodig` 99ffc2c, `skyblocktorei` 159a5a1). Nothing left.
