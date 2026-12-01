# The review before the carry — step 4, groundwork and health-pass prompt

Measured on 2026-12-01 across all 9 projects in `C:\Coding\Projects` (~130k LOC across Kotlin,
Java, TypeScript/JS, Python, and Rust) and across this device's transcripts (`56,033` Claude Code
`Bash` calls, `519` Claude Code `Monitor` calls, and `557` `agy` `run_command` calls). Baseline
sizes for the byte budget: `templates/AGENTS.md` 18,708 B, `LESSONS.md` 1,939 B, the five existing
prompts (`BOOTSTRAP.md`, `COLLECT.md`, `KIT.md`, `MIGRATE.md`, `WRITE_SPEC.md`) 31,345 B total.
All project carries wait for step 5 (`plan.md`).

---

## 1. Survey of all 9 projects

Every project's build/test config, `AGENTS.md` (*Project constraints*, *Build & run*),
`DEVELOPMENT.md`, `STATUS.md`, and source tree were surveyed by a read-only subagent and key
figures verified directly against the repositories:

| Project | Stack (approx. prod LOC) | Tests | Warnings = errors? | Static analysis & toolchain pins | Logging & silent catches | Key health signals |
|---|---|---|---|---|---|---|
| **justmymodig** | Java 25, Fabric MC (10.9k) | 0 | No | None; `options.release = 25`, no `jvmToolchain` | SLF4J (52); 10/46 silent | Prose-only feature/mixin/keybind isolation; 0 automated tests |
| **MacroManager** | Python 3.12, CustomTkinter (6.6k) | 1 custom GUI file (662 checks) | No | None; loose `>=` deps, no `.python-version` | None; 57/69 silent | 1 pre-existing 1 px size test failure in § Next |
| **Manhwara** | Kotlin KMP + TS/Preact (24.6k) | 38 JVM/Android/feasibility; **0** web | Web `tsc` only; No for Kotlin | `tsc` strict, `lintDebug` in `build`, ad-hoc `undefined-names.sh`; no `jvmToolchain`/`engines` | HTTP DB table only (0 app log); 42/95 silent | **24** non-proto web files have **55** `proto/` imports; **3** prod `OkHttpClient`s; **248** `tools/checks/` files (~52 unreferenced); 1 UTF-8 BOM (`SiteGateTest.kt`); 11 open *Found faults* |
| **Novara** | Python 3.12 FastAPI + JS (4.5k) | 10 `pytest` files (216 tests) | No | `[tool.pyright]` & 5 `# noqa` comments, neither in test cmd; loose `>=` deps | None (HTTP/SSE); 4/24 silent | Pyright/ruff not wired into test command |
| **Prospera** | Kotlin Android Compose (19.1k) | 33 unit (260) + 15 instrumented (100) | No | Room schema export; `assembleDebug` skips `lintDebug`; no `jvmToolchain` | **None — deliberate** (financial privacy); 1/43 silent | `lintDebug` carries 12 warnings incl. 1 unused string; 1 flaky emulator test |
| **skyblocktorei** | Java 25, Fabric MC (5.3k) | 0 | No | None; `options.release = 25`, no `jvmToolchain` | SLF4J (44); 9/28 silent | 0 automated tests; v1.0.0 stable |
| **Sonora** | Kotlin Android Compose (27.5k) | 69 unit (649) + 5 instrumented + WSH JS | No | `assembleDebug` skips `lintDebug`; **no** `room.schemaLocation`; no `jvmToolchain` | None (step 1 dec. 7: minimal failure log); 5/29 silent | Known dead symbols (`sleepQuietly`, `WANTS_MORE_POLL_MS`); untouched `ExampleUnitTest` / `ExampleInstrumentedTest` |
| **Ventura** | Kotlin Android Compose (20.6k) | 81 unit (587), 0 instrumented | No | Room schema export; `assembleDebug` skips `lintDebug`; no `jvmToolchain` | `android.util.Log` (52); 2/28 silent | `assembleDebug` bypasses `lintDebug` |
| **Vocara** | Rust 2024 + Python tools (9.9k) | 36 inline + 1 integration (131 tests) | **Yes** (`clippy -D warnings`) | `clippy`, `rustfmt`, `unsafe_code = "forbid"`, `pyrightconfig.json` (not in test cmd); no `rust-toolchain.toml` | Rotating `diagnostics.log` (PII-masked) | 15/27 Python scripts in `tools/analysis/` unreferenced; unpinned Rust toolchain |

Cross-project totals verified directly:

- **`TODO` / `FIXME` / `HACK` markers:** **0** across all 9 repos' tracked source files.
- **UTF-8 BOM files:** **1** across all 9 repos (`Manhwara/.../SiteGateTest.kt`).
- **Double logging (`log + rethrow`):** **0** observed across all 9 repos.
- **Compiler warnings as errors:** enforced in **1 of 9** repos (`Vocara`; plus `Manhwara/web` `tsc`).
- **Android `lintDebug`:** bypassed by `assembleDebug` (`lintVitalDebug` only) in **all 3** single-app Android repos (`Prospera`, `Sonora`, `Ventura`).
- **Per-ecosystem static analyzers / dead-code checks in test commands:** **0 of 9** repos (`Novara` and `Vocara` even carry `pyright` config without running it).
- **Architecture boundary tests:** **0 of 9** repos (only `Vocara` enforces `unsafe_code` at compile time).
- **Root toolchain pin files** (`rust-toolchain.toml`, `.python-version`, `.nvmrc`, Gradle `jvmToolchain`, `engines`): **0 of 9** repos.

---

## 2. Part A — Tool prevention: shared hooks vs per-project gates

### What belongs in shared hooks (`shell-guard.mjs`)

Step 3 (#8) added the prose rule to `templates/DEVELOPMENT.windows.md` never to watch detached
logs with `tail -f` / `tail -F`, after **51 orphaned `tail -f | grep` watchers held ~0.45 GB for
5 days** in Manhwara and multiple gate watches leaked in house-style. Replaying the exact
`maskQuotes` + `splitHeredocs` guard pattern across all transcripts on this device shows:

| Candidate guard | `Bash` (56,033) | `Monitor` (519) | `agy` `run_command` (557) | Verdict |
|---|---:|---:|---:|---|
| **`tail -f` / `tail -F` / `tail --follow`** | **0** | **104** (all real) | **0** | **Add as rule 4 of `shell-guard.mjs` + widen Claude Code `PreToolUse` matcher to `Bash\|PowerShell\|Monitor`** |
| `Get-Content -Wait` | 0 | 0 | 0 | Drop (0 occurrences) |
| `git commit --no-verify` / `-n` | 0 | 0 | 0 | Drop (never slipped) |
| `Set-Content -Encoding utf8` / `Out-File` | 3 (1 `Out-Null`, 2 heredocs) | 0 | 0 | Drop (only 1 BOM across 9 repos) |
| `git checkout --` | 51 (mostly deliberate rollbacks) | 0 | 0 | Drop (high false-alarm risk) |

`Monitor`'s `tool_input` uses the same `command` field as `Bash` (`["description", "timeout_ms",
"command"]`). Widening `templates/claude/settings.json`'s `PreToolUse` matcher from
`Bash|PowerShell` to `Bash|PowerShell|Monitor` and adding rule 4 to `shell-guard.mjs` catches all
104 leaking watchers with **0 false alarms across 56,590 shell commands**. When applying, we will
prove rule 4 with planted faults in `tests/shell-guard.sh` and `tests/shell-guard-faults.sh` and
verify live with `claude` that `PreToolUse` intercepts `Monitor` (and with `agy` on `run_command`).

### What stays OUT of shared `pre-commit`

Nothing new is added to `templates/githooks/pre-commit`:

- **Duplicate-code check** (`plan.md`'s example): measured 0.0% normalised / 0.2%–0.6% abstracted
  in step 1 — would catch almost nothing.
- **`TODO`/`FIXME`/`HACK` check:** measured **0** across all 9 repos.
- **UTF-8 BOM check:** only **1** tracked file across all 9 repos (fix in Manhwara's health pass).
- **Multi-language linters (`detekt`, `ruff`, `knip`, `clippy`, `lintDebug`):** already turned down
  for shared pre-commit in step 3 decision 4 (slow and fragile across 5 languages on Windows). They
  belong in each project's own build/test command, adopted during its health pass.

---

## 3. Part B — The health-pass prompt (`HEALTH.md`)

One prompt at `C:\Coding\house-style\HEALTH.md` (~4.5 KB, matching `KIT.md`'s scale), listed under
*Which prompt* in `README.md`. Pasted in a project session when nothing else is *In flight*, run as
one Round of its own (rule 8).

### Shape of `HEALTH.md`

- **Step 0 — Pre-flight & deliberate decisions.** Confirm nothing is *In flight* in `STATUS.md §
  Now`. Read `AGENTS.md` (*Project constraints*, *Build & run*), `PROJECT_MANIFEST.md` (*Architecture
  rules*, *Design decisions*, *Environment*, *Non-goals*), `DEVELOPMENT.md` (*Build and test*,
  *Traps*), and `STATUS.md § Next` (so known items — e.g. step 1's findings, open *Found faults*,
  lint debt — seed the pass). Honour rule 2: never flag a deliberate manifest decision as a fault
  (for example, intentional no-logging for financial privacy, or documented deprecated-API uses).
- **Step 1 — Audit across seven lenses** (using a read-only subagent for wide sweeps per rule 7,
  verifying every finding directly against the repo before reporting):
  1. **One thing in many places** — behavioural duplication that can drift (multiple HTTP clients,
     repeated storage/parse wrappers, competing formatters, per-screen caches/queues; rule 5), not
     raw copy-paste counts. Note UI scaffolding waiting on the house kit once without rebuilding it.
  2. **Logging & failure visibility** — double logging (`log + rethrow`), silent catches without a
     reason comment, and missing failure traces on real-target failures (respecting intentional
     no-log rules; never log secrets or user content).
  3. **Needless complexity & dead weight** — unused symbols/strings/exports, leftover template tests
     (`ExampleUnitTest`), unreferenced `tools/` scripts, stale check scripts, and optimizations not
     proved by normal-use readings. Never flag long Compose/Preact screens on line count alone.
  4. **Assumptions no longer true & broken boundaries** — modules whose documented role no longer
     holds (e.g. production files importing `proto/`), ungated mocks, or code drifting from manifest
     rules and *Project constraints*.
  5. **Test gaps & baseline health** — unguarded surfaces with 0 automated tests (for web /
     desktop-web UIs, adopt Playwright per `DEVELOPMENT.md` *Checking the concept* and retire stale
     ad-hoc CDP scripts), flaky/failing baseline tests (rule 5), and missing DB schema exports
     (e.g. Room `room.schemaLocation`).
  6. **Build gates, static analyzers & toolchain pins** (step 3 #19 & #21) — wire stack-appropriate
     checks into the project's own build/test command: compiler warnings as errors; Android
     `lintDebug` (not bypassed by `assembleDebug`); opt-in static analyzers (`tsc --checkJs` +
     `knip` for JS/TS, `detekt` for Kotlin where it earns its keep, `ruff` + `pyright` for Python,
     `clippy -- -D warnings` + `fmt` for Rust, measured `-Xlint` for Java); and standard root
     toolchain pins (`rust-toolchain.toml`, Gradle `jvmToolchain`, `.python-version`, `package.json`
     `engines`).
  7. **Lightweight architecture boundary tests** (step 3 #20) — turn the project's 2–5 load-bearing
     prose invariants (from *Project constraints* and *Architecture rules*) into fast, plain
     source/import tests in the existing test suite (Konsist only if a Kotlin repo genuinely
     warrants it).
- **Step 2 — Propose & wait for "go".** Present measured findings (file paths, counts, commands
  run — rule 13) grouped by lens, recommend what lands in this Round vs what splits into separate
  `§ Next` Rounds so the pass stays bounded, state alternatives weighed (rule 10), and wait for the
  owner's "go" before editing anything.
- **Step 3 — Execute (gates and tests first, cleanup second).** Add missing test suites, boundary
  tests, and build/static checks first — seeing each new check fail on a planted fault
  (`DEVELOPMENT.md` *Testing practice*) — then fix agreed findings in small, green, pushed commits.
- **Step 4 — Close & report (rule 9).** Update `PROJECT_MANIFEST.md` (structure, toolchain pins,
  enforced invariants) and `DEVELOPMENT.md` (updated test/lint commands, retired traps), clear
  resolved `§ Next` items, record deferred work in `§ Next`, rewrite `§ Now`, commit & push, and
  give the owner numbered real-target checks (or agreed readings).

### Seeding `STATUS.md § Next` in step 5's carry

Step 1 explicitly decided starting points for **Manhwara** (decision 6: its 5 findings, Playwright
web suite first) and **Sonora** (decision 7: minimal failure logging at its health pass). Seeding a
1-line *Health pass* entry in `STATUS.md § Next` for those two projects during step 5's carry
preserves those decisions where their sessions look first, while keeping the other 7 projects'
`§ Next` clean (avoiding invented backlog items on finished v1.0.0 mods like `justmymodig` and
`skyblocktorei`).

---

## Byte budget and recommended plan

**Byte budget (`plan.md`):** `templates/AGENTS.md` (18,708 B), `LESSONS.md` (1,939 B), and all five
existing prompts (`BOOTSTRAP.md`, `COLLECT.md`, `KIT.md`, `MIGRATE.md`, `WRITE_SPEC.md`, 31,345 B)
remain untouched (0 B added). The new `HEALTH.md` prompt required by `plan.md` step 4 stays compact
(~4.5 KB, matching `KIT.md`), with one bullet added to `README.md` *Which prompt* and one clause for
`shell-guard.mjs` rule 4.

**Recommended plan:** take Decisions 1–4 below, implement `shell-guard.mjs` rule 4 + `settings.json`
`Monitor` matcher (proved by faults + live host check), write `HEALTH.md` and update `README.md`,
and hold all 9 project carries (including Manhwara/Sonora `§ Next` health-pass seeds) for step 5.

Alternatives weighed:
- **Separate per-language health prompts** (`HEALTH.kotlin.md`, `HEALTH.web.md`, etc.): multiplies
  prompt text and drifts across stacks; one shape with a compact per-stack list in lens 6 fits all
  9 projects in ~4.5 KB.
- **Skip the `tail -f/-F` shell guard and rely on prose:** prose already failed 104 times in
  `Monitor` and leaked 51 watchers / 0.45 GB; a narrow guard has 0 false alarms across 56,590
  commands.
- **Seed a *Health pass* item in all 9 projects' `§ Next` in step 5:** clutters finished repos whose
  `§ Next` is intentionally empty; seeding only Manhwara and Sonora honours step 1 decisions 6–7
  while keeping the rest clean.

---

## Decisions for the owner

1. **Add `tail -f` / `tail -F` / `tail --follow` as rule 4 of `shell-guard.mjs` and widen Claude
   Code's `PreToolUse` matcher to `Bash|PowerShell|Monitor`** (carried to all 9 in step 5): catches
   all 104 leaking `Monitor` watchers with 0 false alarms across 56,590 shell commands; proved with
   planted faults and verified live on `Monitor` when applied.
2. **Add nothing new to shared `pre-commit`:** duplicate code (0.0%–0.6%), `TODO`/`FIXME`/`HACK`
   (0 across 9 repos), UTF-8 BOM (1 file across 9 repos), `git --no-verify` (0 hits), and `git
   checkout --` (51 mostly legitimate rollbacks) do not earn a shared hook; stack-specific checks
   live in each project's own build/test command.
3. **Add `HEALTH.md` (~4.5 KB, listed in `README.md` *Which prompt*):** one plan-first health-pass
   prompt for every project covering all seven lenses (behavioural duplication, logging/silent
   catches, dead weight/complexity, broken assumptions/boundaries, test gaps incl. Playwright,
   per-ecosystem warnings/`lintDebug`/analyzers/toolchain pins #19/#21, and lightweight boundary
   tests #20), respecting manifest decisions and landing tests/gates before cleanup.
4. **Seed a 1-line *Health pass* entry in `STATUS.md § Next` for Manhwara and Sonora only during
   step 5's carry** (carrying step 1 decisions 6 and 7 into their backlogs), leaving the other 7
   projects' `§ Next` untouched until you choose to run `HEALTH.md` there.

---

## Decided

On 2026-12-01 the owner agreed all four decisions as recommended (*go*). Alternatives turned down:
prose-only for `tail -f/-F` log watchers, adding duplicate-code / `TODO` / BOM / `--no-verify` /
`git checkout --` checks to shared hooks, writing separate per-language health-pass prompts, and
seeding *Health pass* entries into all 9 projects' `STATUS.md § Next`.

**Exact next step (applying step 4 in house-style; all 9 project carries, Manhwara/Sonora `§ Next`
health-pass seeds, and `LESSONS.md`'s *Last collected* bump wait for step 5):** (1) add rule 4
(`tail -f` / `tail -F` / `tail --follow`, unquoted via `maskQuotes` + `splitHeredocs`, advising a
bounded poll loop ending on `run ended: exit <code>`) to `templates/claude/hooks/shell-guard.mjs`
and `.claude/hooks/shell-guard.mjs`, and widen `PreToolUse` matcher from `Bash|PowerShell` to
`Bash|PowerShell|Monitor` in `templates/claude/settings.json` and `.claude/settings.json`; (2) add
planted-fault tests in `tests/shell-guard.sh` and `tests/shell-guard-faults.sh` (plus `tests/agy.sh`
if needed), run `bash tests/shell-guard-faults.sh` (report ran/caught/missed numbers), `bash
tests/agy-faults.sh`, and `bash tests/tooling.sh`, and verify live that Claude Code's `PreToolUse`
intercepts `Monitor` (and `agy` `run_command` denies `tail -f`); (3) write `HEALTH.md` (~4.5 KB,
one plan-first 7-lens health-pass prompt matching the style of `KIT.md`/`COLLECT.md`) and add one
bullet under *Which prompt* plus the rule-4 note in `README.md`, keeping `templates/AGENTS.md`
(18,708 B), `LESSONS.md` (1,939 B), and the five existing prompts (31,345 B) untouched; (4) update
`STATUS.md § Now`, commit and push. Then start **step 5** (`plan.md` — single carry across all 9
projects + bump `LESSONS.md` *Last collected*).
