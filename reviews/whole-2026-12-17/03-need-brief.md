# Need brief

## The owner

One solo owner builds and maintains personal software using **AI coding tools as the sole developer**. The owner does not write code: they state goals, judge look and behaviour, test running apps on their Windows PCs and Android phone, and report results in plain language. They care closely about visual consistency and UX polish, want minimal time spent policing mistakes or doing routine upkeep, and want a setup that adapts as models, tools, and projects change.

## What gets made

Seven active private, single-user, local-first apps in private GitHub repositories (plus three older personal utilities/game mods set aside for now, possibly brought in later):

- **Three Android apps (Kotlin / Jetpack Compose):** a double-entry personal finance ledger with bank import; an EPUB/PDF book reader with text-to-speech; an offline map tracking walked paths.
- **One desktop + Android comic reader (Java/Kotlin backend, web UI, Android app):** offline chapters and external-account sync.
- **Two Windows desktop apps:** a real-time microphone audio processor and per-app volume mixer (Rust; CLI working, GUI planned); a webnovel-to-EPUB converter (Python + local browser UI).
- **One desktop CLI manager (planned Rust + embedded web view; clickable prototype only):** one window to run multiple AI coding CLI accounts and see their usage and limits together.

**Constraints:** no app cloud backend; no machine-specific paths/names or secrets (passwords, keys, tokens) in Git. The owner wants a coherent look and feel across apps (dark/light themes, consistent controls, calm UI without unrequested motion); how to achieve that is open.

## Devices and environment

Two Windows PCs (newer primary, older secondary) and one Android phone (USB/wireless install and emulator). The owner switches PCs between sittings (never mid-sitting) via Git, so work state must live in Git or be rebuildable from it; personal app data stays on its device. PC RAM runs tight under heavy browser or parallel runs, and Windows shell quirks cause friction.

## Money and subscriptions (paid for today, open to change)

Out-of-pocket spend today (~51 €/month across entry-tier plans):

- **Claude Pro (~22 €/mo)** via Claude Code CLI (plus occasional access to a 0 € Claude Team seat of uncertain size/reliability; an unreliable second Claude Pro seat is not counted).
- **Two Google AI Pro accounts (6 € and 0 €/mo on existing accounts; a new one costs ~22 €/mo)** via Antigravity CLI (`agy`).
- **ChatGPT Plus (~23 €/mo)** via Codex CLI (just added; no project history yet).

Everything here is open to change — adding accounts, upgrading tiers, dropping a provider, or trying others — if accepted work justifies the fee. More usable capacity is always valuable because there is always more to build.

**Capacity limits (rough one-day reading on the newer PC, 3 turns per CLI; chat-app and older-PC use unseen, effort unmatched):** each plan caps a rolling 5-hour window and a weekly allowance; one turn used ~1–5% of a week (~18–30% of a 5-hour window for a heavy turn).

## What is scarce (priority order)

1. **Owner time:** catching obvious mistakes on delivery, re-explaining requirements, resuming interrupted sessions, and routine upkeep.
2. **Subscription capacity:** rolling 5-hour and weekly plan caps.
3. **Wall-clock time (hard constraint):** long blocking runs interrupt the owner; heavy browser/parallel runs fail or stall on tight RAM.
4. **Adaptability:** models, CLIs, and quotas shift; new models arrive and existing ones can regress.

## What went wrong so far (with limits of the figures)

- **Obvious mistakes reaching the owner, especially on UI:** the newest web-UI app repeatedly delivered screens with visual and interaction defects caught immediately by eye. In December on the newer PC (44 tracked delivery-to-signoff cycles; 39 earlier ones excluded), 8 ended in corrections, 4 stayed open, and 12 of 18 marked clean still needed 1–8 rework commits; on that UI app, 6 of 12 ended in corrections and 3 stayed open. *(Limits: older-PC logs are absent, leaving 5 apps without session logs; a blind sample of 120 unclassified owner messages found 18–30% were missed corrections [overlapping 95% CIs; not all product defects]; apps and CLIs were unevenly paired, leaving causes unresolved.)*
- **Repeated mistakes and cross-repo drift:** the same UI and delivery slips recurred. Over six weeks, only ~20% (29/142) of logged written reminders produced a lasting fix (median wait ~10 days; 136 cleared in one bulk cleanup). Syncing shared UI code and conventions across repositories took 9.5% of 3,638 commits (25% followed by fixes), yet 5 of 7 apps lagged on shared UI updates and all 7 drifted whenever shared files changed. *(Limits: repos span different eras from August to December; batched syncs inflate per-repo counts.)*
- **Slow, fragile checks misaligned with real defects:** automated tests on shared UI code grew to ~2.5× the code's bytes (~1.84 MB vs. ~0.74 MB), with large runs taking hours (e.g., 4.6 hours for 297 checks) and hitting low-memory or timeout failures across 41 commits — while real app UIs still reached the owner with obvious mistakes. *(Limits: total historical hours are unknown because many runs were untimed; real-defect yield is unaudited.)*
- **Session restarts and bookkeeping churn:** in December on the newer PC, ~73–74% of short owner replies were session resumes rather than sign-offs; 36% of 3,638 commits touched only progress notes; one CLI opened at ~48–51k tokens median before reading project files (project docs were ~15% of recorded opening text, though ~1/3 of opening tokens are unattributed). *(Limits: newer PC only; text alone cannot always separate a resume from an approval.)*
- **Split quota visibility and narrow usage baseline:** each CLI shows limits only for the single account signed in. Nearly all recorded calls on the newer PC (~99% on each used CLI) ran on one flagship model per provider (99% at highest effort on one CLI; effort unlogged per call on the other), and the third provider has no project history yet.
