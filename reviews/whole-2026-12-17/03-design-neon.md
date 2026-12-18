# Design Options for Personal AI-Built Software

---

## 1. Where the Brief Hints at an Answer

Before comparing designs, six places in [brief.md](file:///C:/Coding/designs/neon/brief.md) quietly point toward specific solutions—either through how requirements are phrased or through traces of the workflow already in place:

1. **A shared UI component library or single cross-platform UI stack ([brief.md](file:///C:/Coding/designs/neon/brief.md#L17-L21)).**  
   Asking that an improvement to a menu's keyboard navigation benefit *every* app "without anyone having to implement the improvement again" steers directly toward shared runtime UI code. Across five languages (Kotlin, Java, Rust, Python, web) and two OSes (Android, Windows), true once-and-done propagation is only possible if apps share a UI framework or delegate controls to the same upstream toolkit.
2. **A custom multi-tool orchestration and quota manager ([brief.md](file:///C:/Coding/designs/neon/brief.md#L33), [L48-L58](file:///C:/Coding/designs/neon/brief.md#L48-L58), [L74-L77](file:///C:/Coding/designs/neon/brief.md#L74-L77)).**  
   The seventh project is already a desktop prototype for managing AI coding sessions and subscription usage, and the brief details three overlapping consumer plans (€51/mo), 5-hour/weekly quotas, and uncollected session logs on the older PC. Together these nudge toward building a meta-tool and running multi-subscription routing—rather than simplifying subscriptions or dropping the meta-app.
3. **Git-synced handoff files across two independent Windows setups ([brief.md](file:///C:/Coding/designs/neon/brief.md#L41-L44), [L69-L70](file:///C:/Coding/designs/neon/brief.md#L69-L70)).**  
   Framing two-PC continuity around "secrets and details specific to one device must stay out of version control" alongside 1,309 progress-note-only commits reflects a dual-clone Git workflow with committed handoff logs. It implicitly bypasses the alternative of keeping one PC as the sole workspace and accessing it remotely from the other.
4. **Cross-repo template or harness synchronization ([brief.md](file:///C:/Coding/designs/neon/brief.md#L66-L68)).**  
   Recording 344 of 3,638 changes to "keep projects in step" points to a polyrepo setup with copied rules, conventions, or scripts across projects. That nudges toward either consolidating into a monorepo or tightening the sync mechanism, rather than questioning whether cross-project syncing pays off at all.
5. **Visual/pixel inspection replacing or augmenting passing functional tests ([brief.md](file:///C:/Coding/designs/neon/brief.md#L62-L65)).**  
   Highlighting three differently sized controls in one row, clipped text, and mismatched elapsed-time figures *despite passing automated checks* points toward layout assertions or screenshot/vision-model checks—because existing tests clearly verify DOM/code properties rather than rendered geometry or semantic consistency.
6. **Cutting back a heavy browser-based E2E verification pipeline ([brief.md](file:///C:/Coding/designs/neon/brief.md#L71-L73)).**  
   A 4.5-hour check, RAM exhaustion from heavy browsers and concurrent jobs, and no evidence of bugs prevented strongly hint at replacing sprawling E2E suites and parallel runs with fast, serial, targeted checks.

Each design below intentionally challenges a different subset of these hints.

---

## 2. Web Research: How Others Meet a Need Like This

Research across empirical software engineering, HCI, UI quality assurance, cross-platform tooling, and solo-developer practice reveals six well-documented patterns directly relevant to this brief:

1. **Context files and progress logs often cost more than they save.**  
   Controlled empirical benchmarks in 2026 show that verbose `AGENTS.md` / `CLAUDE.md` files increase token/inference cost by ~20–23% while often hurting or barely moving task success; Chroma's 2025 "Context Rot" study similarly shows model accuracy drops sharply as input context grows with distractors. Anthropic's November 2025 long-running harness recommends *minimal*, structured JSON state (`feature_list.json`) plus Git history—specifically warning against bloated prose logs.
2. **Vision models alone miss subtle alignment/truncation bugs; geometric assertions catch them in milliseconds.**  
   2025–2026 CVPR/ICML benchmarks (*UI-Lens*, *UI-Vision*) find frontier VLMs are "semantically strong, spatially fragile": resizing full screenshots hides 2–4px height mismatches and minor text clipping, and unguided screenshot-fix loops can spiral into hallucinated CSS edits. Practitioners and testing frameworks instead combine **deterministic geometric checks** (`scrollWidth <= clientWidth`, `getBoundingClientRect` / Compose bounds equality) with **cropped, state-stabilized screenshots** (Playwright locators, Android JVM screenshot runners like Paparazzi/Roborazzi) and **executable proof documents** (e.g., Simon Willison's *Showboat*).
3. **Slow, browser-heavy E2E suites have poor defect-per-hour ROI.**  
   Since Google's 2015 "Just Say No to More End-to-End Tests," industry evidence consistently finds large E2E suites are slow, flaky, resource-hungry, and bad at isolating defects compared to fast unit tests, geometric/layout invariants, and headless component previews.
4. **Maintaining a custom cross-app UI library is a heavy tax for one person.**  
   Design-system maintenance analyses estimate 10–20% ongoing bandwidth even for teams. Solo builders avoid writing custom controls by either (a) delegating accessibility and keyboard navigation to mature upstream kits/primitives (Material 3 on Android, Radix/Base UI/React Aria/shadcn on web), (b) converging apps onto a single cross-platform UI stack (Compose Multiplatform, Flutter, or Tauri v2), or (c) sharing only **W3C DTCG (`v2025.10`) design tokens** compiled via Style Dictionary to each native platform—accepting that tokens synchronize appearance, not interactive behavior.
5. **Non-programmer "vibe coding" hits a maintenance wall ("cognitive debt" / "cognitive void").**  
   2025–2026 empirical studies (FSE 2026, GitClear, DORA 2025, METR 2025) show AI accelerates initial generation while increasing code churn, duplication, and debugging difficulty—and humans systematically overestimate how much AI sped them up. Essays on "home-cooked software" (Sloan, Appleton, Willison, Litt) emphasize keeping personal tools small, narrow, and "allowed to be finished," or auditing AI work with strict behavioral verification rather than trusting code the owner cannot read.
6. **Two-PC continuity is often solved by removing the second workspace, not synchronizing it.**  
   Local-first solo developers increasingly run a private WireGuard mesh (**Tailscale**) with **RDP / Moonlight+Sunshine / SSH** from a secondary PC into one primary workstation—eliminating cross-PC Git handoff, duplicate tool installs, and secret synchronization—or pair Git (for code) with **Syncthing** over Tailscale (for private data/artifacts).
7. **Flat-rate consumer AI plans buy far more tokens per euro than API billing, but punish bloated context.**  
   In 2025–2026, Claude Pro ($20/€22) and ChatGPT Plus ($20/€23) enforce rolling 5-hour windows plus weekly caps metered heavily by cumulative context size per turn, while Google AI Pro / Gemini CLI uses high daily request ceilings and large native context windows. Trimming redundant context and avoiding multi-hour automated loops typically expands effective weekly capacity more than switching plans.

### Source Evidence Table

| Source & Work | Date | Strength | Key Finding & Caveat for This Brief |
| :--- | :--- | :--- | :--- |
| **Gloaguen et al.** (ETH Zurich & LogicStar.ai), *"Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?"* (`arXiv:2602.11988`) | Feb 2026 | **High** (multi-model empirical benchmark on SWE-bench Lite & AGENTbench; preprint) | Auto-generated context files lowered success ~2–3% and raised cost 20–23%; human-written files averaged +4% (often non-significant on frontier Claude) with the same ~20% cost penalty. Keep context files tiny and non-inferable. *Caveat:* bug-fixing benchmarks, not greenfield personal UI apps. |
| **Lulla et al.**, *"On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents"* (ICSE 2026 JAWs, `arXiv` v1 Jan / v2 Mar) | Jan–Apr 2026 | **Medium-High** (peer-reviewed workshop paper) | Structured repository guides can improve runtime/output-token efficiency on specific PR tasks. Balances Gloaguen et al.: concise operational commands help, bloated prose hurts. |
| **Hong, Troynikov & Huber** (Chroma Research), *"Context Rot: How Increasing Input Tokens Impacts LLM Performance"* | Jul 2025 | **High** (systematic empirical study across 18 frontier/open models) | Accuracy drops 20–50%+ as inputs scale toward 100k+ tokens, accelerated by related-but-irrelevant distractors. Directly explains why long progress logs and multi-session chat histories degrade first-sight quality. |
| **Anthropic Engineering** (Justin Young et al.), *"Effective harnesses for long-running agents"* | Nov 26, 2025 | **Medium-High** (first-party frontier-lab engineering report; vendor source, no independent cost/defect data) | Recommends structured JSON feature checklists (`passing`/`failing`), startup script (`init.sh`), Git history, and one-feature-per-session loops to prevent premature "done" claims. Designed for long autonomous runs, not quick human-guided tweaks. |
| **UI-Lens** (CVPR 2026), *"Assessing General MLLMs' Potential to Automate UI Display Quality Assurance"* | 2026 (CVPR) | **High** (peer-reviewed top-tier CV benchmark on real UI defects) | Evaluates alignment, overlap, and text truncation across apps; shows general VLMs miss fine-grained spatial/clipping defects when downscaling full screens. *Caveat:* Chinese-language UI dataset. |
| **Nayak et al.**, *"UI-Vision: A Desktop-centric GUI Benchmark for Visual Perception and Interaction"* (ICML 2025, `arXiv:2503.15661`) | Mar–May 2025 | **High** (peer-reviewed ICML benchmark across 83 real desktop apps) | Confirms VLMs are semantically strong but spatially fragile on dense desktop layouts; supports pairing programmatic bounds/cropped regions with vision checks rather than raw full-screen VLM review. |
| **Chou et al.**, *"Building Software by Rolling the Dice: A Qualitative Study of Vibe Coding"* (FSE 2026 / *Proc. ACM Softw. Eng.*) | 2026 (FSE) | **High** (peer-reviewed distinguished qualitative study) | Documents non-code-reading builders hitting a "cognitive void" during debugging, where stochastic LLM fixes introduce hidden regressions and turn maintenance into "rolling the dice." |
| **Becker, Rush, Barnes & Rein** (METR), *Randomized Controlled Trial of Early-2025 AI Coding Tools* (+ early-2026 follow-up notes) | Jul 10, 2025 (notes 2026) | **High** internal validity / **Medium** transferability (gold-standard RCT, n=16, 246 tasks) | Experienced OSS devs were 19% slower with early-2025 AI tools while *believing* they were 20% faster. *Caveat:* different user profile and older models, but strong warning against trusting intuition over measured outcomes. |
| **DORA / Google Cloud**, *State of AI-assisted Software Development* | Sep 2025 | **High** (large-scale survey, ~5,000 professionals) | AI acts as an amplifier of existing workflow stability or dysfunction; value comes from fast feedback loops and small batches, not piling on tools. *Caveat:* team/enterprise population. |
| **GitClear**, *AI Code Quality & Code Churn Reports* | 2024–2025 | **Medium** (large observational repo dataset; vendor-published, correlational) | Code churn rose from ~3.3% to 5.7–7.1% alongside declining refactoring and code reuse—matching the brief's observation of recurring mistakes and duplicated UI fixes. |
| **W3C Design Tokens Community Group**, *Design Tokens Specification v2025.10* (+ Style Dictionary) | Oct 28, 2025 | **High** (official stable W3C CG standard) | Production-ready JSON standard for cross-platform colors (light/dark, OKLCH), spacing, and sizing compiled to Android, CSS, and desktop. Standardizes look/metrics, *not* widget behavior. |
| **Simon Willison**, *"Here's how I use LLMs to help me write code"*, *"Showboat and Rodney"*, *"Agentic Engineering Patterns"* | Mar 2025; Feb 10, 2026; early 2026 | **Medium** (deep practitioner field reports + open-source tools; expert programmer) | Demonstrates Red/Green TDD, verbose logs, browser checks, and executable proof documents (*Showboat*) so agents prove visual/functional behavior before human review. |
| **Robin Sloan**, *"An app can be a home-cooked meal"* & *"Five years of home-cooked apps"*; **Maggie Appleton**, *"Barefoot Developers"* | Feb 2020; May 30, 2024; Feb 2025 | **Low-Medium** (conceptual essays & 5-year single-case retrospective) | Frames sustainable personal software as narrow, situated, and allowed to be "finished," rather than perpetually expanded like a commercial product suite. |
| **Mike Wacker** (Google Testing Blog), *"Just Say No to More End-to-End Tests"* | Apr 22, 2015 | **Medium-High** (widely corroborated engineering report; pre-AI era) | Large E2E suites are slow, flaky, and poor at pinpointing bugs; shift checks down to fast isolated tests. |
| **Potvin & Levenberg** (Google), *"Why Google Stores Billions of Lines of Code in a Single Repository"* (*CACM*) | Jun 2016 | **High** at scale / **Low-Medium** solo (peer-reviewed ACM article) | Atomic cross-project updates eliminate version drift and sync churn, but monorepos only pay off if the build/tooling overhead stays small. |
| **Tooling & Ecosystem Docs**: Paparazzi / Roborazzi (Android JVM screenshots), Playwright layout & ARIA snapshots, Radix/Base UI/shadcn/Material 3, Compose Multiplatform / Flutter / Tauri v2, Tailscale + RDP/Moonlight + Syncthing, Claude/Codex/Gemini CLI rate-limit docs | 2025–2026 | **Medium** (vendor docs + practitioner consensus; pricing/limits shift rapidly) | Establishes practical capabilities: JVM screenshot tests without emulators, millisecond DOM geometry checks, headless a11y primitives, single-workstation remote access, and subscription quota mechanics. |

---

## 3. Three Distinct Designs

The three designs below differ on every major structural axis: how UI consistency is achieved, how first-sight defects are caught, how two Windows PCs stay in sync, how the €51 budget is used, and how much process machinery exists at all.

**Design A** is deliberately far smaller than seems enough. **Design B** restructures the software into one shared stack with fast mathematical verification. **Design C** keeps the five-language codebase intact and standardizes the *delivery contract* and cross-model review instead.

---

### Design A: The Single-Machine Stock-UI Atelier *(Far smaller than seems enough)*

**Core bet:** Most of the owner's frustration comes from maintaining an enterprise-sized process—progress-note commits (36% of all changes), cross-repo syncs (9%), 4.5-hour test suites, three competing subscriptions, two synced dev machines, and a meta-app—for seven single-user tools. Strip the entire apparatus down to one PC, stock upstream UI components, one active AI session at a time, and fast live human inspection.

#### How it works day to day
- **One workspace, accessed from anywhere:** All repositories, tools, secrets, and local builds live *only* on the newer Windows PC. When the owner sits at the older Windows PC, they connect to the newer PC over a private **Tailscale** mesh using Windows RDP or Moonlight/Sunshine. There is nothing to pull, merge, configure, or hand off between PCs, and device secrets never leave that one machine.
- **No custom cross-app UI kit:** The owner stops trying to share custom controls across Kotlin, Rust, Python, and web. Every app uses stock, unmodified upstream defaults—Material 3 Jetpack Compose on Android, native Fluent/WinUI or unstyled-primitive defaults (e.g., stock shadcn/Radix or standard web controls) on Windows. Keyboard navigation, control heights, focus rings, and light/dark palettes come from upstream libraries; the agent is forbidden from writing custom layout CSS or custom widget wrappers unless a stock control genuinely cannot do the job.
- **Shelf the meta-app and prune the portfolio:** The AI session/quota manager prototype is frozen or deleted. Older utilities and game mods stay archived until a concrete week when the owner actually misses them.
- **No progress-note files, no cross-repo syncing, no multi-hour checks:** Delete cross-repo rule syncing and progress-note logs; each repo keeps at most a 20-line file with exact build/run commands. Delete the 4.5-hour browser suite and run only fast compile + core logic tests (under 2 minutes).
- **Short, live "show me in 5 minutes" loop:** The owner uses **one** primary coding CLI (e.g., Claude Code or Codex CLI) serially—never parallel jobs—keeping the free Google AI Pro account purely as overflow if a 5-hour window hits. The owner asks for one small change in plain language; within 2–5 minutes the agent builds, launches the app (or prints one screenshot of the touched screen), and the owner inspects alignment, themes, and numbers live on screen while context is still fresh. When it feels right, the agent makes one clean Git commit whose message *is* the entire historical record.

#### What it costs
- **Money:** Drops from ~€51/mo to **~€22–€29/mo** (one paid CLI plan + the €0 or €6 Google AI Pro overflow; Tailscale personal tier is free). Optionally, freeing ~€25/mo could instead pay for one stronger tier if a single plan proves clearly best, without increasing total spend.
- **Upfront effort:** Very low—1–2 afternoons to set up Tailscale + RDP/Moonlight, strip dead E2E suites and progress-note rules, and freeze the meta-app.
- **Ongoing owner attention:** Active presence during short building bursts (15–30 minute focused sessions), but near-zero time spent on sync hygiene, waiting hours for checks, triaging RAM crashes, or tending tooling.
- **Quota & compute:** Minimal token waste (no 20% context-file tax, no multi-hour agent loops, no parallel browser RAM spikes).

#### What it gives up
- **True cross-app UI unification:** Android apps and Windows apps look native to their respective platforms, *not* identical to each other. A bespoke menu keyboard-navigation tweak made in one app does **not** propagate to the other six automatically.
- **Offline development on the older PC:** If the newer PC is powered off, asleep without Wake-on-LAN, or unreachable over the network, the owner cannot build from the older PC.
- **First-sight perfection before the owner looks:** Because there is no automated visual gate, the owner's own eyes remain the first visual QA pass—meaning minor alignment glitches will still appear occasionally, though corrected in 2 minutes instead of after a 4.5-hour wait.
- **Empirical cross-tool comparison:** Consolidating onto one primary plan sacrifices systematic evidence on whether another vendor's newer model delivers better value per euro.

#### What would show it wrong
- **Repeat visual annoyance:** After 4 weeks of using stock upstream components, the owner still hits obvious alignment, truncation, or theme bugs on more than ~1 in 4 newly opened screens (showing stock defaults + short prompts aren't enough to prevent first-sight defects).
- **Real cross-app divergence pain:** The owner repeatedly pays to re-implement the *same* custom UI control or keyboard behavior across 3+ apps within a quarter (showing stock upstream controls genuinely fail to cover their shared UI needs).
- **Remote-access friction:** Using the older PC over Tailscale + RDP/Moonlight feels laggy, breaks audio/microphone testing on the older machine, or leaves the owner blocked when the newer PC is unavailable more than once or twice a month.
- **Interruptions from active supervision:** Staying present for 5-minute interactive loops feels more disruptive to the owner's day than handing off larger asynchronous tasks.

---

### Design B: One-Stack Local-First Monorepo with Deterministic Layout Gates

**Core bet:** First-sight UI failures and cross-app drift are architectural problems, not prompting problems. As long as seven apps span five languages with no shared component code—and automated checks test DOM presence instead of rendered geometry—AI agents will keep breaking alignment and repeating fixes. Converge the UI onto **one** cross-platform stack inside one private monorepo, and replace slow E2E tests with millisecond mathematical layout gates.

#### How it works day to day
- **One UI stack, one monorepo:** Over time (starting with the active apps, migrating others only when next touched), UIs converge onto a single cross-platform UI layer housed in one private Git repository:
  - *Either* **Tauri v2 + TypeScript/React (Radix/React Aria headless primitives + Tailwind)** for Windows & Android webviews, keeping Rust/Python local cores as thin backend modules;
  - *Or* **Compose Multiplatform (Kotlin)** for the three Android apps plus desktop readers/utilities, leaving only Windows-specific audio/OS APIs (live mic/volume mixer) as a small native sidecar or JNI/FFI bridge.
  - All shared buttons, menus, dialogs, row layouts, and light/dark theme tokens live in one `packages/ui` workspace package. Improving keyboard navigation in the shared `Menu` component genuinely updates every app on the next build, with **zero** cross-repo sync commits.
- **Millisecond deterministic layout & invariant gates:** Every task must pass a strict, serial, sub-2-minute local check before the agent is allowed to say "ready":
  1. **Geometric layout assertions:** Automated checks on every touched screen/dialog verify that controls in the same row share height/baseline within `1px` (`getBoundingClientRect` or Compose semantics bounds), no text node overflows its box (`scrollWidth <= clientWidth` / non-ellipsized assertions), no interactive elements overlap, and no unexpected layout shift occurs across light/dark themes and narrow/wide viewports.
  2. **Logic/number invariants:** Fast unit tests verify calculated values (such as elapsed-time vs. displayed figures and bank-import totals) against fixed seed data.
  3. **Fast headless preview snapshots:** Headless JVM renders (Paparazzi/Roborazzi for Compose) or single-component Playwright crops run *only* on changed components, strictly one job at a time with a hard RAM cap. The 4.5-hour full-browser suite is gone.
- **Clean two-PC continuity without prose logs:** Both Windows PCs clone the single monorepo from a private Git remote (e.g., private Git repo or self-hosted Forgejo/bare repo over Tailscale). Device-specific secrets live strictly in gitignored local files or Windows Credential Manager; private app data syncs peer-to-peer via **Syncthing** over Tailscale. Instead of 1,309 progress-note commits, one small structured file (`tasks.json`) records open/done tasks and the next concrete step, updated only when a task changes state.
- **Fixed-role use of the existing ~€51 budget:** No custom session-manager app. The three existing subscriptions serve distinct, simple roles: one CLI builds features inside the monorepo; a second CLI runs strictly as a fresh-context code/invariant reviewer when needed (or steps in on 5-hour cap hits); Google's large-context CLI handles cross-monorepo refactors (e.g., upgrading `packages/ui` across all apps).

#### What it costs
- **Money:** Roughly unchanged at **~€51/mo** (or slightly less if one redundant plan is dropped later). All monorepo/testing/sync tooling is open source and €0.
- **Upfront migration cost (high):** Converging existing Kotlin/Java/Rust/Python/web UIs onto one UI stack is substantial work—months of incremental AI quota and owner testing before all seven apps actually share `packages/ui`. Some apps (especially the Windows live-microphone/volume mixer) remain awkward to fit cleanly into a cross-platform UI shell.
- **Ongoing maintenance:** Moderate. A shared `packages/ui` library requires discipline so changes for one app don't break another (though atomic monorepo builds catch compile/layout regressions immediately). Writing and maintaining geometric layout tests adds ~15–25% more test code per screen.
- **Compute:** Low-to-moderate. Serial builds and headless component tests stay well within RAM limits and finish in 1–2 minutes, though Gradle/Rust monorepo builds still consume noticeable disk and CPU on the older PC.

#### What it gives up
- **Near-term feature velocity during migration:** Quota and owner time go into migrating existing working apps onto the shared UI stack instead of building the "always more to build" backlog.
- **Best-fit native OS integration per app:** A single cross-platform UI toolkit always compromises somewhere—Tauri v2 webviews feel less native on Android and require responsive CSS discipline; Compose Multiplatform has thinner Windows desktop/system-tray/audio-mixer ergonomics.
- **Freedom to revive legacy utilities cheaply:** Bringing back older utilities or game mods in other languages still falls outside the monorepo's shared UI unless rewritten.
- **Subjective aesthetic polish checks:** Geometric assertions catch mismatched heights, clipping, and overlap, but cannot judge whether a screen feels visually cramped, awkward, or unintuitive.

#### What would show it wrong
- **Migration stall:** After 8–10 weeks, fewer than half the active apps actually consume `packages/ui`, or the owner spends more than ~30% of monthly AI quota on framework glue/migrations rather than new app value.
- **Brittle geometric tests:** Agents frequently game layout assertions (e.g., relaxing tolerances, hiding scrollbars, or hardcoding widths) or spend repeated turns fixing false-positive layout test failures while real visual defects still slip through.
- **Cross-platform friction:** Native OS needs (Android background reading/GPS mapping, Windows WASAPI live audio mixing, offline comic rendering) repeatedly force platform-specific escape hatches that re-create per-app UI divergence.
- **Older-PC build pain:** Compiling the unified monorepo on the older Windows PC proves too slow or memory-hungry, breaking seamless switching between the two PCs.

---

### Design C: Spec-First "Proof-Pack" Workshop with Cross-Model Audit

**Core bet:** Rewriting seven working apps across five languages into one stack is an unnecessary tax, and live-babysitting agents wastes the owner's time. Keep each app in whatever language fits it best, standardize **appearance via W3C design tokens** rather than shared UI code, and enforce a strict asynchronous **"Proof-Pack" gate** audited by a *second* model before the owner ever opens an app.

#### How it works day to day
- **Heterogeneous code, unified tokens & interaction spec:** Each app stays in its native repo and best-fit language (Kotlin/Compose on Android, Rust/Python/web on Windows). One tiny central `design-tokens` repo holds **W3C DTCG (`v2025.10`) JSON tokens** (light/dark colors, spacing scale, standard control heights such as `control.height.md`, typography) plus a 1-page **UI Interaction Contract** (keyboard navigation rules, truncation policy, alignment rules). Style Dictionary compiles the tokens into native constants for Kotlin, CSS, Rust, and Python. Appearance updates propagate mechanically; behavioral updates (like a better menu keyboard pattern) are rolled out by queuing a short, scripted patch task per affected app rather than sharing runtime UI widgets.
- **Asynchronous "Proof-Pack" delivery (inspired by *Showboat* + Anthropic's harness):** The owner writes a plain-language request card and goes back to their day—no waiting around. An agent works within a strict **15-minute hard timebox** and single-process RAM cap (no 4.5-hour suites, no parallel browser jobs). Before the task can reach the owner, the agent must emit a self-contained **Proof Pack** (a single local HTML/Markdown bundle synced via Syncthing/Tailscale to both PCs and readable on the Android phone):
  1. Cropped **before/after screenshots** of every touched screen in **both light and dark themes** (and narrow/wide sizes), captured with frozen clocks/seed data.
  2. **Programmatic evidence of figures & state** (e.g., actual stdout/table showing elapsed time matching the rendered UI figure, plus basic overflow/height metrics).
  3. **Independent cross-model audit:** A *second* subscription/model that did **not** write the code (e.g., Codex CLI or Antigravity inspecting Claude Code's Proof Pack, or vice versa) reviews the cropped screenshots + DOM/layout bounds against the UI Interaction Contract and flags defects back to the builder for up to 2 fix cycles before escalating to the owner.
- **2-minute owner triage on any device:** Whenever convenient—on either Windows PC or the Android phone—the owner skims the Proof Pack in 1–2 minutes. Only once the Proof Pack looks right does the owner open or install the real app. Handoff state between the two PCs lives in the synced Proof-Pack queue + Git branches, replacing free-form progress-note commits.
- **Timeboxed empirical bake-off across subscriptions (re-scoping App #7):** Rather than building a full custom session-management app, a tiny passive wrapper script logs four numbers per task across *both* Windows PCs for 6 weeks: `(tool/plan, approx % quota used, passed first-sight review Y/N, wait minutes)`. After 6 weeks of comparable tasks across the same apps, the owner has real data to drop or swap whichever subscription buys the least first-sight-right work.

#### What it costs
- **Money:** Starts at the current **~€51/mo** (needed to run builder + independent auditor across separate subscriptions), with explicit intent to prune underperforming plans after the 6-week bake-off (potentially down to ~€25–€45/mo).
- **Upfront effort:** Medium—1–2 weeks to define W3C DTCG tokens + Style Dictionary export targets, set up the Proof-Pack generator template (Playwright crops / Android JVM screenshot capture / desktop window capture), configure Syncthing across both PCs + phone, and add the 4-field passive logger.
- **Quota cost (highest per task):** Running a builder *plus* a second-model multimodal Proof-Pack audit consumes roughly **1.3×–1.6×** the quota of a single-pass build—trading raw task count for higher first-sight pass rate.
- **Ongoing maintenance:** Low-to-moderate. Native desktop screenshot/bounds capture on Windows (for Rust/Python non-web UIs) is trickier than web/Android and requires small per-app capture hooks.

#### What it gives up
- **True zero-reimplementation behavioral sharing:** W3C DTCG tokens synchronize colors, spacing, and heights automatically, *not* interactive behavior. Upgrading menu keyboard navigation across four apps still requires applying and verifying four separate patches (just guided by one shared contract).
- **Maximum raw feature volume per euro:** Spending quota on an independent second-model audit and screenshot generation leaves fewer weekly tokens for building new features—this design explicitly trades throughput for first-sight quality.
- **Instant interactive tinkering:** Asynchronous Proof Packs add a few minutes of packaging and audit latency compared to poking a live window side-by-side with an agent.
- **Simplicity of a single toolchain:** Still requires keeping multiple CLI tools, token compilation, and Proof-Pack capture scripts working as tools and OSes evolve.

#### What would show it wrong
- **Auditor misses the same bugs:** Over 20–30 real tasks, the second-model VLM + Proof Pack still misses subtle alignment, truncation, or numeric mismatches that the owner spots immediately on opening the real app (confirming *UI-Lens*/*UI-Vision* spatial fragility even with cropped views).
- **Quota squeeze outweighs rework savings:** The 1.3×–1.6× audit overhead exhausts 5-hour/weekly caps faster than the rework cycles it prevents, leaving *less* finished work per €51 than single-pass building.
- **Proof-Pack upkeep becomes the new churn:** Maintaining capture scripts, token exporters, and cross-tool wrappers generates >15% of total commits—re-creating the exact 344-sync / 1,309-progress-note overhead it was meant to cure.
- **Native Windows capture breaks down:** Capturing deterministic light/dark cropped views of the Rust/Python Windows apps proves too brittle to automate reliably within the 15-minute timebox.

---

## 4. Side-by-Side Structural Comparison

| Dimension | Design A: Single-Machine Stock-UI Atelier *(far smaller)* | Design B: One-Stack Monorepo + Layout Gates | Design C: Spec-First Proof-Pack Workshop |
| :--- | :--- | :--- | :--- |
| **Core lever** | Subtract process, sync, and custom UI | Unify code stack + mathematical layout checks | Standardize delivery proof + cross-model audit |
| **Cross-app UI consistency** | Stock upstream OS toolkits (zero custom sharing) | One shared `packages/ui` codebase (true behavioral propagation) | W3C DTCG tokens (auto look/sizing) + contract-guided patches (behavior) |
| **How first-sight bugs are caught** | Live owner eyeballs in 2–5 min loops | Millisecond geometric/unit invariants + fast component snapshots | Cropped light/dark Proof Packs audited by a *second* model before owner looks |
| **Two-PC continuity** | One primary PC; second PC connects via Tailscale + RDP/Moonlight | Single Git monorepo + Syncthing for private data + tiny `tasks.json` | Polyrepo + Syncthing-synced Proof Packs readable on both PCs & Android |
| **Fate of App #7 (AI manager)** | Shelved / dropped | Dropped (fixed role per subscription) | Shrunk to a 4-field passive logger for a 6-week bake-off |
| **Monthly cost** | ~€22–€29/mo | ~€51/mo | ~€51/mo initially, pruned after 6-week data |
| **Biggest upfront cost** | Almost none (1–2 afternoons) | High (incremental multi-app UI migration) | Medium (tokens + Proof-Pack capture + logger) |
| **Primary risk** | Owner still acts as visual QA; no shared custom controls | Migration eats months of quota; cross-platform compromises | Cross-model audit still misses spatial bugs or burns too much quota |

*No design is chosen here.* Each optimizes a different part of the owner's stated priorities—Design A minimizes overhead and wait time immediately, Design B is the only one that achieves literal write-once behavioral sharing across apps, and Design C protects the existing five-language apps while attacking first-sight defects and measuring subscription ROI directly.
