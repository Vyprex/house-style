> Auditing a project's code quality, build gates and test coverage, and cleaning up what is
> agreed as one bounded Round. Start a session in the project when nothing is *In flight* and
> paste this.

---

Run a health pass on this project following `C:\Coding\house-style\HEALTH.md` exactly. Plan first:
nothing changes before the owner has agreed the findings and scope in words.

**Step 0 — Pre-flight and deliberate decisions.** Read `STATUS.md § Now` first. If a Round is
already *In flight*, stop and tell the owner — a health pass is one Round of its own (rule 8).
Then read `AGENTS.md` (*Project constraints* and *Build & run*), `PROJECT_MANIFEST.md`
(*Architecture rules*, *Design decisions*, *Environment*, *Non-goals*), `DEVELOPMENT.md` (*Build
and test*, *Traps*), and `STATUS.md § Next` so known items — open *Found faults*, lint debt,
seeded health-pass notes — feed the pass. Honour rule 2 throughout: never flag a deliberate
manifest decision as a fault (for example, intentional no-logging for financial privacy, or a
documented deprecated-API use).

**Step 1 — Audit across seven lenses.** Use a read-only subagent for wide sweeps (rule 7), and
verify every finding directly against the repository before reporting (file paths, counts,
commands run — rule 13):

1. **One thing in many places.** Behavioural duplication that can drift — multiple HTTP clients,
   repeated storage or parse wrappers, competing formatters, per-screen caches or queues (rule 5)
   — not raw copy-paste counts. Note UI scaffolding waiting on the house kit once without
   rebuilding it.
2. **Logging and failure visibility.** Double logging (log then rethrow), silent catches without
   a reason comment, and missing failure traces on real-target failures — respecting any
   deliberate no-log rule and never logging secrets or user content (rule 4).
3. **Needless complexity and dead weight.** Unused symbols, strings or exports, leftover template
   tests (`ExampleUnitTest`, `ExampleInstrumentedTest`), unreferenced `tools/` or check scripts,
   and optimisations not proved by normal-use readings. Never flag long Compose or Preact screens
   on line count alone.
4. **Assumptions no longer true and broken boundaries.** Modules whose documented role no longer
   holds (for example, production files importing `proto/`), ungated mocks, code drifting from
   manifest rules and *Project constraints*, and — in a house-interface project — stale or missing
   entries in `### Own parts & reusable code` (`node ../../house-style/tools/own-parts.mjs` flags
   `[MISSING PATH]`).
5. **Test gaps and baseline health.** Unguarded surfaces with zero automated tests (for web and
   desktop-web UIs, adopt Playwright per `DEVELOPMENT.md` *Checking the concept* and retire stale
   ad-hoc CDP scripts), flaky or failing baseline tests (rule 5), and missing database schema
   exports (for example, Room `room.schemaLocation`).
6. **Build gates, static analysers and toolchain pins.** Wire stack-appropriate checks into the
   project's own build or test command: compiler warnings as errors; Android `lintDebug` (not
   bypassed by `assembleDebug`); opt-in static analysers where they earn their keep (`tsc
   --checkJs` and `knip` for JS/TS, `detekt` for Kotlin, `ruff` and `pyright` for Python, `clippy
   -- -D warnings` and `rustfmt` for Rust, measured `-Xlint` for Java); and standard root
   toolchain pins (`rust-toolchain.toml`, Gradle `jvmToolchain`, `.python-version`, `package.json`
   `engines`).
7. **Lightweight architecture boundary tests.** Turn the project's 2–5 load-bearing prose
   invariants (from *Project constraints* and *Architecture rules*) into fast, plain source or
   import tests inside the existing test suite (Konsist only if a Kotlin repo genuinely warrants
   it).

**Step 2 — Propose and wait for "go".** Present the measured findings grouped by lens, naming any
lens with zero findings. Recommend one bounded Round for "go" or change: what lands in this Round
versus what splits into separate `STATUS.md § Next` Rounds, what each recommendation rests on,
and the alternatives weighed (rule 10). Wait for the owner's "go" before editing anything.

**Step 3 — Execute (gates and tests first, cleanup second).** Add missing test suites, boundary
tests, and build or static checks first — seeing each new check fail on a planted fault
(`DEVELOPMENT.md` *Testing practice*) — then fix the agreed findings in small, green, pushed
commits (*Commits* in `AGENTS.md`). Respect rule 11's handover limits if the pass grows large.

**Step 4 — Close and report (rule 9).** Update `PROJECT_MANIFEST.md` (structure, toolchain pins,
enforced invariants) and `DEVELOPMENT.md` (updated build/test/lint commands, retired traps) in
the commits that change them; clear resolved `STATUS.md § Next` items and record deferred work in
`§ Next`; rewrite `STATUS.md § Now`; commit and push. Report in a few lines what landed, what was
deferred, the test, lint and boundary counts, and the numbered checks on the real target (or
agreed measurements) that close the Round.
