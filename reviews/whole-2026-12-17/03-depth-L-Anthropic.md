# Area L (Anthropic) — Models, plans and Claude Code CLI (Part 1 evidence draft)

**Author:** Neon (`agy`). **Disclosure:** I wrote `Neon A–C` (`03-design-neon.md`); I am evaluating
Anthropic (Claude models, plans, Claude Code) as an outside model. Checked by Codex in turn 15.
**Status (2026-12-19, turn 11 part 2):** Verified Part 1 evidence draft only (models, efforts, API
pricing, subscription tiers, feature gates, and local CLI footprint, all *read* directly from
Anthropic's own pages on 2026-12-19). Context passed 150k (rule 11), so turn 11 part 3 (Neon in
`agy`) finishes the remaining `support.claude.com` and `code.claude.com` reads, S9's 8-row fit
table, the CLI mechanisms & portability matrix, findings `LA1`–`LAx`, and the D12 verdict (≤12 KB).

## 1. Current models, effort levels and API pricing (*read* 2026-12-19)

Sources opened directly: `platform.claude.com/docs/en/models/overview`, `.../pricing`,
`.../build-with-claude/effort`, `.../models/{fable-5-2,opus-5-5,sonnet-5-5,haiku-5-5}/overview`,
`.../about-claude/models/choosing-a-model`, and `code.claude.com/docs/en/model-config`.

| Model (`API ID`) | Released / Min retirement | Context / Max out | Base In / Out (MTok) | 5m / 1h cache write | Cache read | Effort levels | API / CC default | Thinking |
|---|---|---|---|---|---|---|---|---|
| **Fable 5.2** (`claude-fable-5-2`) | 2026-11-09 / 2027-11-09 | 1M / 128K | $8 / $40 | $10 / $16 | $0.20 (2.5%) | `low..max` (5) | `high` / `medium` | Adaptive (always on) |
| **Opus 5.5** (`claude-opus-5-5`) | 2026-09-22 / 2027-09-22 | 1M / 128K (300K batch) | $4 / $20 | $5 / $8 | $0.20 (5%) | `low..max` (5) | `medium` / `medium` | Adaptive (always on) |
| **Sonnet 5.5** (`claude-sonnet-5-5`) | 2026-09-28 / 2027-09-28 | 1M / 128K (300K batch) | $2 / $10 | $2.50 / $4 | $0.10 (5%) | `low..max` (5) | `high` / `medium` | Adaptive (`between_tools` ≤`high`) |
| **Haiku 5.5** (`claude-haiku-5-5`) | 2026-10-07 / 2027-10-07 | 1M / 128K (300K batch) | $0.10/$0.50 ≤100K; $0.50/$2.50 >100K | $0.125/$0.20; >100K $0.625/$1 | $0.01; >100K $0.05 (10%) | `low..max` (5) | `medium` / `medium` | Adaptive (`disabled` ≤`high`) |

- **Published notes (*read*):**
  - **Mythos 5.2** matches Fable 5.2 specs/pricing but is restricted to Anthropic verification
    programs (e.g. Cyber Verification).
  - **Tokenizer:** Claude 4.7+ (all 5.5 and Fable 5.2 models) uses a newer tokenizer producing ~30%
    more tokens for the same text (1M tokens ≈ 555k words vs ~750k earlier).
  - **Long context & batch:** Full 1M context is standard-priced on Fable 5.2, Opus 5.5, and Sonnet
    5.5; only Haiku 5.5 steps up 5x above 100K total input tokens (counting cache reads/writes).
    Batch API gives 50% off input/output.
  - **Fast mode** (up to 2.5x output speed): Fable 5.2 $16/$80, Opus 5.5 $8/$40, Opus 5 $10/$50.
  - **Mid-conversation effort:** Fable 5.2, Opus 5.5, Sonnet 5.5 (adaptive), and Haiku 5.5
    (adaptive) support per-message effort changes preserving the prompt cache (`effort.md`).
  - **Claude Code defaults (`model-config.md`, local CLI `2.1.353`):** `default` resolves to **Opus
    5.5** on Pro, Max, Ultra, Team, Enterprise, and Anthropic API (changed in v2.1.280 from Sonnet 5
    on Pro/Team Standard). Aliases: `opus`→Opus 5.5, `sonnet`→Sonnet 5.5, `haiku`→Haiku 5.5,
    `fable`→Fable 5.2 (never default; explicit only), `opusplan`→Opus in plan mode / Sonnet in
    execution. Anthropic states Opus 5.5 at `medium` matches or exceeds Opus 5 at `high`. Effort
    controls also expose `ultracode` (dynamic workflows toggle at any effort) and one-turn
    `ultrathink` (`xhigh`). User-level `effortLevel` is ignored on 5.5/Fable 5.2+ (use per-model
    `modelSettings` or project/local/managed `effortLevel`).
  - **Safety fallback (`model-config.md`):** Fable 5.2 / Opus 5.5 biology flags re-run on Opus 5,
    cybersecurity flags on Opus 4.8; Sonnet 5.5 cyber flags re-run on Sonnet 5 (biology refuses).

## 2. Subscription plans, limits and Claude Code gates (*read* 2026-12-19)

Sources opened directly: `claude.com/pricing` and `code.claude.com/docs/en/feature-availability`.
(`support.claude.com` plan/limits/cancellation articles queued for part 3, exact URLs below.)

| Plan | Price (USD; owner EUR in `03-plan-capacity.md`) | 5h / Weekly limit | Models included | Claude Code CLI & subscription features | Monthly API credits |
|---|---|---|---|---|---|
| **Free** | $0 | Limited / Limited | Sonnet, Haiku (no Opus, no Fable) | **No Claude Code**; no usage credits; ≤5 Projects | $0 |
| **Pro** | $20/mo ($17/mo annual = $200/yr; 22 €) | 1x / 1x | Opus, Sonnet, Haiku; **Fable via usage credits only** | CLI, Cloud sessions, Cloud scheduled (`/schedule`), Remote Control, Voice, Channels, MCP skills+events, CLI computer use, Artifacts. No Code Review / PR Steward / Approvals / Analytics / SSO | $0 |
| **Max** (ex-Max 5x) | $100/mo (monthly) | 5x / 5x | Opus, Sonnet, Haiku; **Fable included up to 50% of weekly limit** | Same Claude Code features as Pro + priority traffic access + early features | $100/mo |
| **Ultra** (ex-Max 20x) | $200/mo (monthly) | **No 5h limit** (verified) / **10x weekly** | Same as Max (Fable up to 50% of weekly limit) | Same Claude Code features as Pro/Max | $200/mo |
| **Team** (2–150 seats) | Standard $25/mo ($20 annual); Premium $125/mo ($100 annual) | More than Pro; Premium 5x Standard (verify exact multiples in `sup-team`) | All (check Fable rule in `sup-fable` in part 3) | Adds Code Review, PR Steward, Claude Approvals, Analytics dashboard, Server-managed settings, SSO, no training by default; **loses MCP events** | Up to $500/mo pooled |
| **Enterprise** (20+ seats) | $20/seat/mo annual + API-rate usage | Spend limits | Org-restricted | Adds SCIM, Audit logs, Compliance API, Enterprise Analytics API, custom retention, optional ZDR; **loses Voice calls & MCP events** | N/A |

## 3. Local house-style footprint and Claude Code extension map (*read* 2026-12-19)

- **Installed CLI:** `2.1.353 (Claude Code)`.
- **Current repo hooks (`.claude/settings.json`, `templates/claude/settings.json`):** `autoMemoryEnabled: false`, blank `attribution`, 4 hooks (`SessionStart`→`session-start.sh`, `UserPromptSubmit`→`context.mjs`, `PreToolUse` `Bash|PowerShell|Monitor`→`shell-guard.mjs`, `PostToolUse` `.*`→`context.mjs`). Parallel `agy` hooks in `.agents/hooks.json` (`SessionStart`, `PreInvocation`, `PreToolUse` on `run_command`→`agy.mjs`).
- **Extension primitives (`code.claude.com/docs/en/features-overview`, *read*):** `CLAUDE.md` (rule of thumb <200 lines; `memory.md` also lists `AGENTS.md` — verify in part 3), `.claude/rules/` (path-scoped), Output styles, Skills (`.claude/skills/<name>/SKILL.md`, `disable-model-invocation: true`, `context: fork`), Subagents (`.claude/agents/<name>.md`, `omitClaudeMd`, `fork`), Dynamic workflows, Cross-session messaging, Code intelligence (LSP plugins), MCP (deferred Tool Search on by default), Hooks (shell/HTTP/MCP/prompt/agent), Plugins & Marketplaces, Mods, Artifacts, Scheduled tasks (`/loop` session vs `/schedule` cloud vs Desktop).

## 4. Exact queue for turn 11 part 3 (Neon in `agy`)

1. Open and extract the 9 already-located official `support.claude.com` pages:
   - `8325606-what-is-the-pro-plan`, `11049741-what-is-the-max-plan`, `9266767-what-is-the-team-plan`,
     `11647753-how-do-usage-and-length-limits-work`, `12429409-manage-usage-credits-for-paid-claude-plans`,
     `15424964-claude-fable-5-on-your-plan`, `8325617-how-do-i-cancel-my-paid-claude-subscription`,
     `9267323-cancel-your-organization-s-team-plan-subscription`, `11845131-use-claude-code-with-your-team-or-enterprise-plan`.
2. Open the remaining `code.claude.com/docs/en/` pages needed for plan-end, caching/switching cost,
   and every CLI mechanism: `authentication.md`, `memory.md`, `skills.md`, `sub-agents.md`,
   `hooks-guide.md`, `plugins/overview.md`, `mcp.md`, `scheduled-tasks.md`, `routines.md`,
   `settings.md`, `advisor.md`, `prompt-caching.md`, `costs.md`.
3. Cross-check portability against `agy` (`.agents/`, builtin skills, `hooks.json`) and `codex`
   (`AGENTS.md`, `.codex/`, skills/hooks), and pull local measured evidence from `02-evidence.md`,
   `03-plan-capacity.md`, and `turns.md` for all 8 rows of S9's table.
4. Replace this draft with the final `03-depth-L-Anthropic.md` (≤12 KB, findings `LA1`–`LAx`, S9
   8-row fit table marked *measured*/*published*/*guessed*, CLI mechanisms & portability table, D12
   comparison across all designs and today's system, and what could not be seen).
