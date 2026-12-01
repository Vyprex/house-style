# The review before the carry — step 3, the collection

Collected on 2026-12-01 following `COLLECT.md` steps 1–4, over the period since **Last collected**
(2026-11-05 12:19:00). Baseline sizes for the byte budget: `templates/AGENTS.md` 20,298 B,
`LESSONS.md` 1,939 B, `COLLECT.md` 6,355 B, `AGENTS.md` 3,546 B. All project carries and the
**Last collected** bump wait for step 5 (`plan.md`), so every project is touched once.

## Scope, sync, and visibility (`COLLECT.md` steps 2–3)

- **Repositories:** all 9 folders in `C:\Coding\Projects` are git repositories on `main`. Commit
  counts since 2026-11-05 12:19:00: **Manhwara 870** (read via two read-only subagents, all cited
  hashes verified against git), Novara 12, Prospera 12, Sonora 12, Vocara 12, justmymodig 11,
  skyblocktorei 11, Ventura 11, MacroManager 9. Every commit in the other eight projects is either
  a house-style carry or one of the 2026-11-06 private-repo / trim commits.
- **Shared text (`bash check-shared.sh`):** all 9 projects show the **exact same diff** — only
  step 2's template changes (`3e01ad9`, queued for step 5). **Zero local edits** of shared text or
  hooks exist in any project.
- **Visibility (`gh repo list --json name,visibility --limit 200`):** all 16 repositories
  (including all 9 projects, `house-style`, and `Specs`) are **PRIVATE**.
- **`LESSONS.md § Open`:** empty after step 2.

---

## Part 1 — Manhwara's 8 `**For the house rules:**` entries (#1–#8)

All eight live in Manhwara's `STATUS.md § Next` (L767–811) and will be removed from there during
step 5's carry once decided, with `LESSONS_ARCHIVE.md` keeping every decision.

| # | Candidate & commits | Criteria | Outcome | Target (carry in step 5) |
|---|---|---|---|---|
| 1 | **`commit-msg` refuses a non-blank second line** (`2ef7d0b`, `b0993fe`, `fa004fe`, `f71803b`). Body text on line 2 passed the hook and turned whole paragraphs into one-line subjects. | 1, 2, 3 met | **Clear lift** | `templates/githooks/commit-msg` (after the auto-message bypass) + planted fault in `tests/tooling.sh`. Carry: all 9 `.githooks/commit-msg`. |
| 2 | **Share reusable behaviour parts (like `web/src/movement/`), not only text rules** (`6c830b3`, `aa1a5e8`, `2e8ab85`). Owner noted being unsure whether to start now beside the kit. | 1, 2, 3 met; collides with step 1 decision 1 | **For the owner (Decision 2)** | Recommend: defer shared behaviour code until a **second** project needs it; keep *Movement* as prose rules in `KIT.md` after H7. |
| 3 | **Look up how others solve an outside obstacle before proposing a plan** (`c83ceb6`, `1b1e423` → `f3cc92e`). Building a browser-pass plan around Cloudflare before checking other readers wasted commits; rule 10 only named *"work of a new kind"*. | 1, 2, 3 met | **Clear lift** (with #4) | `templates/AGENTS.md` rule 10: *"work of a new kind or around an outside obstacle starts with how others handle it — as a start, not a ceiling — proposed first."* Carry: all 9 `AGENTS.md`. |
| 4 | **How others do a thing is a start, not a ceiling** (`e1f9112`, `c78d448`). Copying public sites caps what a single-user local app can do. | 1, 2, 3 met | **Clear lift** (with #3) | Folded into the single rule 10 sentence above. Carry: all 9 `AGENTS.md`. |
| 5 | **Close speed / sub-perceptual changes on agreed readings, not by eye** (`553a8df`, `af695af`, `b256ab3`, `ab7a7e0`, `3e1304d`). Rule 9's unconditional *"owner's word closes a Round"* conflicted with rule 10's *"only where they can reliably tell"*. | 1, 2, 3 met | **Clear lift** | `templates/AGENTS.md` rule 9: *"**The owner's word on the real target — or the agreed measurement where eyes cannot tell (rule 10) — closes a Round**, not your own testing."* Carry: all 9 `AGENTS.md`. |
| 6 | **When a passing reading disagrees with the owner's eyes, audit the reading against full output / recorded frames first** (`204c1cc`, `7ab394d`, `2ef7d0b`, `8c5fc03`, `3463cdc`). Proxy checks (DOM attributes, wholly-blank frames, first frame only) missed what the owner saw. | 1, 2, 3 met | **Clear lift** | `templates/DEVELOPMENT.md` *Testing practice* (under *An instrument is checked*): *"When a passing reading disagrees with what the owner sees, audit it against the full output or recorded frames before asking the owner to describe it."* Carry: projects with *Testing practice*. |
| 7 | **Behaviour shared by two places lives once; fix cross-cutting faults centrally; judge optimizations on normal use** (`plan.md`'s main candidate; `aa1a5e8`, `f55b5fe`, `4ef40ff`, `1b7e8cf`, `2e8ab85`, `a4b2b82`, plus step 1's 3 `OkHttpClient`s and 9 `localStorage` wrappers). Per-screen fixes duplicated and drifted (7 LRUs, 4 queues, 5 idle loops, 15 covers), and stress speeds drove complexity everyday use never repaid. | 1, 2, 3 met | **For the owner (Decision 1)** | (a) `templates/AGENTS.md` rule 5: *"**Behaviour shared by two places lives once:** fix a cross-cutting fault at the shared layer rather than patching place by place."* (b) `templates/DEVELOPMENT.md` *Testing practice*: *"**Judge speed and optimizations on normal use.** Keep a mechanism only while normal-use readings prove its gain; stress runs diagnose, never judge."* Carry: all 9 `AGENTS.md`, and *Testing practice* where present. |
| 8 | **Stop log watchers when a run ends; take timing readings with free memory logged and interleaved A/B under everyday load** (`86d80d3`, `5bb5c22`, `07d5251`, `d8facfc`, `c608cc7`, `d822182`). 51 leaked `tail -f \| grep` watchers held ~0.45 GB for 5 days; sequential A/B blocks drifted over an hour. | 1, 2, 3 met | **Clear lift** | (a) `templates/DEVELOPMENT.windows.md`: multi-minute runs start detached to a log with a closing sentinel (`run ended: exit <code>`), never watched with `tail -f`/`tail -F`; PowerShell `*>` writes UTF-16LE so Bash watches strip `\0`. (b) `templates/DEVELOPMENT.md` *Testing practice*: alternate A/B runs (`A, B, A, B`) with free memory logged and instrumentation cost checked; normal-use baselines run under everyday load. Carry: Windows block to all 9; *Testing practice* where present. |

---

## Part 2 — New candidates from project histories (#9–#17)

| # | Candidate & commits | Criteria | Outcome | Reason / target |
|---|---|---|---|---|
| 9 | **Gate all prototype mocks (timers, switchers, unbacked sections & shortcuts) on one switch from day one, and verify live API wiring before sending the owner to check a backend fix on screen** (Manhwara `1b7e8cf`, `a7ba503`, `bc14bde`, `d15e30b`, `54b205a`, `1954881`). Ungated prototype clocks caused 191 ms stalls in the live app, forced 3 cleanup Rounds, and sent the owner to check backend fixes on mock screens three times. | 1, 2, 3 met | **Clear lift** | `templates/SPEC.md` *Interface* (new projects): *"That same switch gates every mock timer, prototype switcher, and unbacked section or shortcut so none runs in the live app."* `templates/DEVELOPMENT.md` *Checking the concept*: *"Before asking the owner to check a backend change on screen, confirm that screen reads the live API rather than prototype data."* Carry: projects with *Checking the concept*. |
| 10 | **Headless-browser checks use absolute paths, one shared temp-profile cleaner, and unoccluded windows** (Manhwara `2b920a2`, `3e52eae`, `1207294`, `b263441`, `d822182`). 86 scripts leaked 1,033 Chrome profiles (40.30 GiB) and house-style's old fault runs leaked 35.9 GiB, filling the disk; relative `--user-data-dir` hijacked the owner's browser; covered Chromium windows paused painting. | 1, 2, 3 met | **Clear lift** | `templates/DEVELOPMENT.md` *Checking the concept*: pass absolute Windows paths for `CHROME` and profile via one shared helper that deletes profiles on exit (retrying past Windows helper locks), and keep automated windows unoccluded (`--disable-backgrounding-occluded-windows`). Carry: projects with *Checking the concept*. |
| 11 | **A flaky test is a real bug until proved otherwise; read run duration against timeouts** (Manhwara `bcb902d`, `a604b53`, `0fd4909`, `bc602f4`, `d340130`, `20df44e`). Every "flake" initially blamed on antivirus or slow builds was a real bug (`mkdirs()`, file-replace race, TOCTOU lock, uncancellable OkHttp call, single-connection in-memory DB). | 1, 2, 3 met | **Clear lift** | `templates/DEVELOPMENT.md` *Testing practice*: *"**A flaky test is a real bug until proved otherwise:** read its run time and state before blaming the machine — a duration matching a wait or timeout signals a race or uncancellable block."* Carry: projects with *Testing practice*. |
| 12 | **Judge visual treatments over media on a small real sample, not synthetic placeholders** (Manhwara `b35aca5`, `16f6f67`, `086104e`). Three banner looks built on SVG skylines were invalidated the moment 12 real banners loaded. | 1, 2, 3 met | **Clear lift** | `templates/SPEC.md` *Interface* (one clause beside invented data): *"visual treatments over media (overlays, blur, contrast) are judged on a small real sample, not synthetic placeholders."* New projects only (`BOOTSTRAP.md`). |
| 13 | **Windows open-file locks block delete, rename, and atomic replace** (Manhwara `17ffa9f`, `bcb902d`, `3e52eae`; also seen in house-style's Chrome cleanup). Reading a file blocks `Files.move(..., REPLACE_EXISTING)` (823/2,000 failed) and open archives block deletion. | 1, 2, 3 met (two repos hit it) | **Clear lift** | `templates/DEVELOPMENT.windows.md`: close file handles as soon as reads finish; retry atomic replaces and temp-folder deletions briefly past Windows scanner/helper locks. Carry: all 9 projects' shells section. |
| 14 | **Other Manhwara-only traps: `.cmd` CRLF / `=` splitting (`0895cd3`, `b8c0d2b`), `node --check` missing undefined identifiers (`a3a885a`), `\t` doc-path corruption (`c9593d8`, `3794de1`, `a7e685c`), SQLDelight `JdbcSqliteDriver` (`d340130`, `20df44e`)** | Fails criterion 2 (single project / stack-specific) or already held | **Clear reject** | Keep in Manhwara's `DEVELOPMENT.md` until a second project hits `.cmd` or `node --check`; `\t` corruption came from escaped shell edits (now guarded by step 2's shell guard); SQLDelight is Manhwara-only. |
| 15 | **Server-side soft-delete Undo for background workers (`c7f6cce` → `681ac1d`), external API rate-limit probing & two-lane reserve (`fb46d9c`, `7e2a6d0`), probing API edge cases (`c802bff`, `328e041`)** | Fails criterion 1 or already covered | **Clear reject** | Soft-delete Undo and two-lane limiters are domain architecture patterns, not general working rules; probing outside API limits and real shapes is already covered by rules 3 and 13 and *Testing practice*. |
| 16 | **State manifest reasons before reversing a decision (`c4540a8`), never leave uncompilable code at handover (`061bcbc`), verify installed artifact matches fresh build (`87533e8`, `38e1f0f`)** | Already covered | **Clear reject** | Already held by rules 2, 10 (*confirm the target holds the new build*), 11, and 12. |
| 17 | **Non-carry commits in the other eight projects** (`7105692` Novara `[tool.pyright]` `.venv`, `0a9d3fb` Prospera FinTS ID, `6bb21a1` skyblocktorei `.githooks/accepted`, `2af3d3f` Sonora recordings, `65fc8f4`/`8ae8016` Vocara recordings) | Already lifted or single-project | **Clear reject** | Four executed the 2026-11-06 rule 4 / private-repo carry; Novara's `pyproject.toml` `[tool.pyright]` stays project-specific (revisit if a second Python project adopts Pyright + `.venv`). |

---

## Part 3 — Beyond what history shows (looked up, #18–#22)

`COLLECT.md` step 4 asks what a well-run set of projects of these kinds (Kotlin/Android, Preact/TS
web, Python, Rust, Java) uses that the house lacks, looked up rather than recalled:

| # | Missing piece & how others handle it | Outcome | Proposal |
|---|---|---|---|
| 18 | **Automated Web UI test suite (Playwright + CDP escape hatch) vs ad-hoc CDP scripts.** Industry practice uses Playwright for UI regression suites (semantic `getByRole` locators, auto-waiting, isolated browser contexts with zero leaked temp profiles, parallel runner) and drops to `context.newCDPSession(page)` only when raw CDP traces/metrics are needed. Step 1 found Manhwara has 14k lines of web UI, 0 test suite, and 213 ad-hoc Node CDP scripts (38 unreferenced). | **For the owner (Decision 3)** | Recommend: adopt Playwright as the standard UI test runner for web / desktop-web apps (note in `templates/DEVELOPMENT.md` *Checking the concept*, distinguishing repeatable UI suites from one-off CDP perf probes) and use it for Manhwara's web suite in step 4 (step 1 decision 6). *Alternative weighed:* keep zero-dependency Node CDP scripts + a custom runner (avoids a devDependency, but repeats every sleep, selector, and temp-profile failure Manhwara already hit). |
| 19 | **Per-ecosystem static analysis & dead-code checks (`knip` + `tsc --checkJs` for JS/TS, `detekt` for Kotlin, `ruff` for Python, `cargo clippy -- -D warnings` for Rust).** Compiler warnings alone miss orphaned files/exports/scripts (`knip` finds unused scripts and exports; `tsc --checkJs` catches undefined identifiers like `a3a885a`) and language-specific smells. | **For the owner (Decision 4)** | Recommend: place in **step 4's health-pass prompt** (each project opts into its stack's analyzer during its health pass), rather than mandating new tools across all 9 repos in `AGENTS.md`. *Alternative weighed:* wire linters into shared pre-commit (slow and fragile across 5 languages on Windows). |
| 20 | **Lightweight architecture boundary tests (Konsist / ArchUnit / small source-import tests).** Industry practice enforces critical boundaries in the normal test suite rather than prose alone — directly addressing Manhwara's 3 `OkHttpClient`s and 22 app files importing from `proto/`. | **For the owner (Decision 5)** | Recommend: include a boundary-test check in **step 4's health-pass prompt** (a handful of plain JUnit/Node import tests for each project's real invariants, using Konsist only if a Kotlin repo warrants it), not a mandatory framework everywhere. |
| 21 | **Pin language toolchains in standard repo files** (`rust-toolchain.toml`, Gradle JVM toolchains, `.python-version` / `requires-python`, `package.json` `engines`). `STATUS.md § Next` already flagged Vocara's unpinned Rust version, and Manhwara sets `$env:JAVA_HOME` manually every command. | **Clear lift** | `templates/DEVELOPMENT.md` *The machine*: *"Where the ecosystem has a standard toolchain file (`rust-toolchain.toml`, Gradle toolchains, `.python-version`, `package.json` `engines`), commit it rather than naming the version only in prose."* New projects via `BOOTSTRAP.md`; existing projects opt in at their next Round. |
| 22 | **Dedicated secret scanner (`gitleaks`) vs shared `pre-commit` regex hook.** Gitleaks adds entropy scanning and history audits, but requires a binary per device and does not check rule 4's device paths, mail addresses, 1 MB cap, `AGENTS.md` 24 KB cap, or `STATUS.md` 80-line budget. | **Clear reject** | Keep the zero-dependency shared `pre-commit` hook (already caught a real base64 leak in `2a9ac40`); revisit `gitleaks` only if a repository is ever cleaned to go public. |

---

## Open `**For the house interface:**` requests & unfiled interface findings

Per `COLLECT.md` step 2 and step 1 decision 1 (*kit holds at H7 until Manhwara carries H5–H7*),
nothing in `interface/` or `kit/` changes now; these are recorded for the next `KIT.md` session:

- **Three open `**For the house interface:**` requests** (`check-shared.sh`):
  1. Manhwara (`STATUS.md` L705): short loading state for a reader chapter opened cold.
  2. Manhwara (`STATUS.md` L708–751): *Movement* section under *Every platform* in `INTERFACE.md`.
  3. Sonora (`STATUS.md` L422): single-value dialogs open focused and selected; filled-form edit
     dialogs raise no keyboard.
- **Unfiled interface findings from Manhwara's history** (queued beside the 6 items already in
  house-style `STATUS.md § Now` L31–40):
  1. `Folded` text-folding rule: measure rendered lines on draw and resize; fold only when saving
     more vertical room than the *More* control costs (`004d277`, `ebfba54`).
  2. Three-tier kept-state rule for view options: persisted (`localStorage`), URL-default
     (Back/reload keeps, fresh nav resets), or Settings default (`6c830b3`, `3764735`).
  3. Optional home shelf omitted when empty vs whole-screen empty-state note (`7e22a54`).
  4. Hidden/disabled features' keyboard shortcuts removed from both handler and overview
     (`bc14bde`).
  5. Stillness check catching inline forms that shift sibling rows and hide their trigger
     (`2d3b863`).
  *(Verified against `kit/web/layers.js` L254–255: Manhwara's `Popover` viewport-clamping bug
  `6c58aed` was in its H0 `web/src/kit/menu.tsx`; house-style's kit already clamps both axes to
  8 px.)*

---

## Byte budget and recommended plan

**Byte budget (`plan.md`):** the three additions to `templates/AGENTS.md` (#3+#4, #5, #7a) add
about 235 B, offset by tightening repetitive phrasing in rules 4, 11, and 12 so
`templates/AGENTS.md` finishes **strictly under 20,298 B**. `LESSONS.md` stays at **1,939 B** (or
shorter), and no prompt grows.

**Recommended plan:** take Decisions 1–5 below plus the clear lifts (#1, #3–#6, #8–#13, #21),
apply the template, hook, and `LESSONS_ARCHIVE.md` edits in house-style, prove the updated
`commit-msg` hook in `tests/tooling.sh`, and hold all 9 project carries (including removing
Manhwara's 8 `**For the house rules:**` entries and updating `LESSONS.md`'s **Last collected**)
for step 5 so every project gets one clean carry commit.

## Decisions for the owner

1. **Main candidate (#7) — shared behaviour lives once + normal-use optimization rule:** add one
   sentence to `templates/AGENTS.md` rule 5 (*"Behaviour shared by two places lives once: fix a
   cross-cutting fault at the shared layer rather than patching place by place"*) and one bullet to
   `templates/DEVELOPMENT.md` *Testing practice* (judge optimizations on normal use; keep a
   mechanism only while normal-use readings prove its gain; stress runs diagnose).
2. **Sharing reusable non-UI behaviour code (#2, e.g. `web/src/movement/`):**
   - **Recommended (2A — pointer now, extract on the second project):** keep *Movement* as prose
     rules in `INTERFACE.md` (via `KIT.md` after H7) with a one-line pointer naming the first
     implementation (`Manhwara/web/src/movement/`): *"a second web project that needs this extracts
     it into `kit/web/` via `KIT.md` rather than rebuilding it."* Avoids building speculative kit
     code now while ensuring a future project sees it exists and lifts it instead of writing a
     second copy.
   - **Alternative (2B):** lift `web/src/movement/` into `kit/web/` right after H7, ahead of a
     second project.
3. **Playwright for Web UI regression suites (#18):** adopt Playwright (an open-source dev-only
   browser test runner that clicks by visible labels, auto-waits, isolates browser contexts with no
   leaked temp profiles, and can use the machine's installed Chrome/Brave plus a CDP escape hatch
   for telemetry) as the standard UI test runner for web / desktop-web apps in
   `templates/DEVELOPMENT.md` *Checking the concept* and use it for Manhwara's web suite in step 4
   (keeping ad-hoc CDP scripts only for specialized perf probes). Alternative: keep zero-dependency
   Node CDP scripts with a custom shared runner.
4. **Per-ecosystem static analyzers (#19 — `knip`, `detekt`, `ruff`, `clippy`) in step 4:** put
   them into step 4's health-pass prompt (opted into per stack during a project's health pass),
   not mandated across all 9 repos in `AGENTS.md` or pre-commit.
5. **Lightweight architecture boundary tests (#20) in step 4:** include a boundary-check item in
   step 4's health-pass prompt (small JUnit/Node import tests for each project's real invariants),
   not a mandatory framework everywhere.

*(Clear lifts #1, #3–#6, #8–#13, #21 and clear rejects #14–#17, #22 are decided above per
`COLLECT.md` step 4; say if you want any of them flipped.)*

## Decided

On 2026-12-01 the owner agreed all five decisions as recommended (*sounds good*, with 2A — pointer
now, extract on the second project — and Playwright for Web UI suites) plus the clear lifts (#1,
#3–#6, #8–#13, #21) and clear rejects (#14–#17, #22). Alternatives turned down: lifting
`web/src/movement/` into `kit/web/` ahead of a second project (2B), keeping zero-dependency Node
CDP scripts as the default UI regression runner, wiring multi-language linters into shared
pre-commit, mandating an architecture-test framework across all repos, and replacing shared
`pre-commit` with `gitleaks`.

Also decided on 2026-12-01 (*sounds good*, retiring the 2026-11-07 `PostToolUse` question in
`STATUS.md § Now`): **mid-turn context warnings at `150k` and every `+50k` after (`200k`, `250k`,
…) on both Claude Code and `agy`**, bundled into step 3's house-style edits and carried to all 9
projects in step 5. Measured on this device's transcripts: across 14 live `agy` sessions, 10/10
owner messages after +50k growth fired (0 misses) while 5/14 ran past 150k inside a single `"go"`
turn (up to 312k / 267k); across 737 Claude Code sessions (`house-style` + `Manhwara`), 300 turns
crossed 150k (138 past 170k, 55 past 200k, max 310k), and `node .claude/hooks/context.mjs` takes
~55 ms/call. Each crossed band (`MAX + floor((last - MAX) / STEP) * STEP`, default `STEP = 50000`)
emits `past <milestone>k` once per band per turn, deduplicated statelessly from the transcript (`50k`
new-subject warnings stay gated to owner messages; if an owner message already emitted `past 150k`,
mid-turn stays silent until `200k`). Alternatives turned down: `agy`-only, one-shot at `150k`
without `+50k` repeats, mid-turn warnings below `150k`, and restricting Claude Code's `PostToolUse`
matcher to write/shell tools only.

**Exact next step (applying step 3 + mid-turn context hooks in house-style; all 9 project carries
and `LESSONS.md`'s *Last collected* bump wait for step 5):** (1) update
`templates/githooks/commit-msg` to refuse a non-blank second line after the auto-message bypass
(#1) and add a planted fault in `tests/tooling.sh` (verify `bash tests/tooling.sh` passes); (2)
apply the three `templates/AGENTS.md` lifts (#3+#4 rule 10, #5 rule 9, #7a rule 5), clarify rule 11
for mid-turn `150k+` handovers, and trim repetitive phrasing in rules 4, 11, and 12 so
`templates/AGENTS.md` finishes strictly under 20,298 B; (3) apply the lifts to
`templates/DEVELOPMENT.md` (#6, #7b, #8b, #9, #10, #11, #18, #21),
`templates/DEVELOPMENT.windows.md` (#8a, #13), and `templates/SPEC.md` (#9, #12); (4) update both
context hooks and their `templates/` copies — `.agents/hooks/agy.mjs` (`PreInvocation`) and
`.claude/hooks/context.mjs` + `.claude/settings.json` (`UserPromptSubmit` + `PostToolUse`, verifying
live with `claude` that `PostToolUse` `additionalContext` is logged in the transcript for stateless
deduplication) — to emit `past <milestone>k` at `150k` and every `+50k` after (`200k`, `250k`, …),
and prove both with `tests/context-faults.sh`, `tests/agy-faults.sh`, `tests/tooling.sh`, and live
checks on both hosts; (5) append the step 3 collection and mid-turn context-hook decisions (dated
2026-12-01, noting carries pending step 5) to `LESSONS_ARCHIVE.md` and keep `LESSONS.md` ≤ 1,939 B
(do not bump *Last collected* until step 5's last carry commit); (6) record the 5 unfiled Manhwara
interface findings and the 2A pointer note for `KIT.md` after H7, update `STATUS.md § Now`, commit
and push. Then step 4 (`plan.md` — the groundwork and health-pass prompt for the projects).
