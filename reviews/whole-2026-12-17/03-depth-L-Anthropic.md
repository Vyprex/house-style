# Area L (Anthropic) — Models, plans and Claude Code CLI (`03-depth-L-Anthropic.md`)

**Author:** Neon (`agy`), 2026-12-19 (turn 11 parts 2–3). **Disclosure:** Author of `Neon A–C`
(`03-design-neon.md`); outside evaluator for Anthropic. Checked by Codex in turn 15.
**Sources (*read* 2026-12-19):** `platform.claude.com/docs/en/` (models/pricing/effort), `claude.com/pricing`, 9 `support.claude.com/en/articles/` IDs, 15 `code.claude.com/docs/en/` slugs, CC `2.1.353`, `02-evidence.md`, `data/{transcripts,topup-ab}-claude-{newer,older}.json`, `data/topup-labels-newer.json`, `03-plan-capacity.md`, `turns.md`, `02-codex-setup.md`, `agy` docs.

## 1. Models, plans and plan-end (*read* 2026-12-19)

| Model (`API ID`) | Ctx/Out | In/Out MTok | 5m/1h W; R | CC def | Notes (`models/overview`, `pricing`, `effort`, `model-config`) |
|---|---|---|---|---|---|
| **Fable 5.2** (`claude-fable-5-2`) | 1M/128K | $8/$40 | $10/$16; $0.20 | `med` (5) | Always-on thinking; `/model fable` only; CC≥2.1.321 |
| **Opus 5.5** (`claude-opus-5-5`) | 1M/128K | $4/$20 | $5/$8; $0.20 | `med` (5) | Always-on; CC `default`(v2.1.280); `med`≥Opus 5 `high` |
| **Sonnet 5.5** (`claude-sonnet-5-5`) | 1M/128K | $2/$10 | $2.50/$4; $0.10 | `med` (5) | Adaptive(`between_tools`≤`high`); ½ Opus price |
| **Haiku 5.5** (`claude-haiku-5-5`) | 1M/128K | $0.10/$0.50 ≤100K; 5x >100K | $0.125/$0.20; $0.01(5x) | `med` (5) | Adaptive(`disabled`≤`high`); 5x cliff >100K input |

All 4 have `low..max` (5 efforts); 4.7+/5.5/Fable tokenizer adds ~30% tokens. 1M standard-priced on
Fable/Opus/Sonnet; Batch -50%; Fast 2x. Mid-session `/effort` keeps cache (5.5/Fable 5.1+); user
`effortLevel` ignored (`modelSettings`/project/local/managed). Mythos 5.2: verification-only.

| Plan | Price (USD; EUR) | 5h / Wk | Pool models | CC & gates (`feature-availability`, `8325606`..`15424964`) |
|---|---|---|---|---|
| **Free** | $0 | Limited | Sonnet, Haiku | **No CC**, no credits, ≤5 Projects |
| **Pro** | $20 ($17 yr; 22 €) | 1x / 1x (fixed wk) | Opus/Sonnet/Haiku (**Fable credits**) | CLI, Cloud, `/schedule`, Remote, Voice, Channels, MCP events; $0 API |
| **Max** | $100 (mo) | 5x / 5x | + **Fable ≤50% wk** (shared) | Same + priority + **$100/mo API** (Console only) |
| **Ultra** | $200 (mo) | **No 5h**(verif.)/10x | + **Fable ≤50% wk** (shared) | Same + **$200/mo API** (Console only) |
| **Team**(2–150) | Std $25/$20; Prem $125/$100 | Per-seat: Std 1.25x, Prem 6.25x Pro | Std: credits; Prem: ≤50% wk | + Code Review, PR Steward, Approvals, SSO, Analytics, ≤$500 API; **no MCP events** |
| **Ent.**(20+) | $20/seat yr + API | Spend limits | Org-set | + SCIM, Audit, ZDR; **no Voice/MCP events** |

**Plan end (`8325617`, `9267323`, `12429409`, `routines`):** Cancel ≥24h pre-renewal; reverts to Free at period end (**CC stops**). Usage credits (12-mo expiry if bought ≥2026-12-07) are non-refundable and **unusable on Free**. Monthly API credits expire at cycle end. `/schedule`/Duet pause; Team member removal locks while cancelled. `ANTHROPIC_API_KEY` restores CC at API rates (5m TTL default).

## 2. Findings (`LA1`–`LA8`)

- **LA1 — 97.3% of Claude calls use Opus 5.5 at unlogged effort despite 4 models × 5 cache-safe efforts.** *Read:* `transcripts-claude-{newer,older}.json`: 1,272 sessions, 73,982 real calls = 71,996 Opus 5.5 (**97.3%**), 1,401 Sonnet 5.5 (1.9%, `older`), 583 Fable 5.2 (0.8%, `newer`), 2 Haiku (<0.01%); subagents 82.9% Opus (2,425/2,926). Opus `med`≥Opus 5 `high`, Sonnet ½ price, Haiku 40x cheaper (≤100K), `/effort` keeps cache. *Freq:* continuous. *Cause:* `rules` (fixed High; effort unlogged). *S/D:* S9, S13, D12. *Wrong if:* S9.8 shows Opus `med`/Sonnet failing where `high` passes.
- **LA2 — Pro leads measured review yield/€; Max/Ultra give no bulk discount and gate Fable off Pro/Team Std.** *Read:* `03-plan-capacity.md` (Pro wk ≈ $227–264, 5h ≈ $29–37, ratio 7.4), `turns.md` (9 clear Opus High review turns: med **0.85%** wk/turn [0.3–1.1%], +3.4% top-up script; vs Neon 1.1%, Codex 3.2–5.2%), `11049741`, `15424964`. *Inferred:* Max/Ultra stay $20/1x (adding Fable ≤50%, higher/no 5h cap, Console API); a 2nd Pro ($40, 2x; multi-account ok) avoids overbuying. *Freq:* every renewal. *Cause:* pricing. *S/D:* S9, S13, D12. *Wrong if:* Stage 5–6 coding/UI reverses Pro's lead or needs Fable.
- **LA3 — Plan cancel stops CC and strands usage credits; repo assets survive.** *Read:* §1 (`8325617`, `12429409`, `claude.com/pricing`, `authentication`). *Freq:* plan-end. *Cause:* vendor gating. *S/D:* S9, D12. *Wrong if:* CC opens on Free or credits work/refund on Free.
- **LA4 — CC's ~48–51k opening context is mostly harness + synced extras (~25.6k chars), not `AGENTS.md`; model/CLI switches break its 1h cache.** *Read:* `topup-ab-claude-{newer,older}.json`, `02-evidence.md` B10/Top-up B.2: opening med **50,799** `newer` (48,476 win B) / **46,828** `older` (~3.5x `agy` 14,170, Codex 13,498). `newer` meds: `toolSchemas` 65.8k, `instructions` 19.6k (14.7%), `skills` 18.5k, `system` 10.5k, `toolNames` 7.5k, `mcp` 7.1k, `agents` 4.6k (`older` skills 16.5k, mcp 7.6k). With 0 repo skills/MCP, ~25.6k chars are synced claude.ai extras (`skills` L177). `prompt-caching`: main turns get **1h TTL** on subscriptions (5m subagents/credits/API); `/model` (`opusplan`), `/compact`, `/fast`, CLI switches break cache; `/effort` (5.5+), `/advisor`, deferred MCP, `/rewind` keep it. *Freq:* every session. *Cause:* `environment`. *S/D:* S1, S8, S9, D4, D12. *Wrong if:* disabling synced extras saves <5k.
- **LA5 — CC reads `AGENTS.md` natively (v2.1.277+), unifying all 3 CLIs; `templates/AGENTS.md` (266 L) exceeds Anthropic's <200-line limit.** *Read:* `memory` L98, L372–455; CC `2.1.353`; 0 `CLAUDE.md` in house-style + 7 repos; `docs-and-drift.json`; `agy` docs; `02-codex-setup.md`. Ignores `.agents/` & `--add-dir` `AGENTS.md`. *Freq:* every session. *Cause:* `rules`. *S/D:* S1, S6, S9, D4, D12. *Wrong if:* <200 L fails to aid adherence.
- **LA6 — Only `AGENTS.md` & `SKILL.md` format carry across all 3 CLIs, and skills split by path (`.claude/skills/` vs `.agents/skills/`); hooks/agents/plugins/settings stay CLI-specific.** *Read:* `skills` L171, L444 (0 `.agents/skills` hits; symlinks ok), `sub-agents`, `hooks-guide`, `plugins`, `mcp`, `settings`, `agy` docs, `02-codex-setup.md`, `.claude/settings.json`, `.agents/hooks.json`. *Freq:* every config change. *Cause:* `environment`. *S/D:* S2, S6, S9, S10, D12. *Wrong if:* CC adds `.agents/skills/` or shared hook spec ships.
- **LA7 — CC's `/advisor`, `omitClaudeMd`/Haiku subagents, LSP, `/usage` attribution, and output-trim hooks go unused, trading efficiency for portability.** *Read:* `advisor`, `sub-agents`, `hooks-guide`, `costs`, `02-evidence.md` B6/Top-up B.3 (73 subagents/1,098 `newer` = 0.066; Rule 7 **0.4%** = 2/465; 0 repo skills/agents/LSP/advisor). `/advisor` escalates Sonnet/Haiku to Opus server-side cache-safe on subscriptions. *Freq:* every session. *Cause:* `rules`. *S/D:* S6, S9, S10, D6, D12. *Wrong if:* Sonnet+`/advisor` takes more wk share than Opus `med`.
- **LA8 — Claude's `shell-guard` & git hooks had 0% false refusals in the blind sample (40/40); volume reflects bash-write habit & `STATUS.md` cap.** *Read:* `02-evidence.md` Top-up B.1, `topup-labels-newer.json` (win B `newer`: 431 guard [`sed -i` 197, py 154, node 52] + 387 git [281 `statusBudget` = 72.6%]; sample 24/24 + 16/16 justified). *Freq:* 1.9/session. *Cause:* `model` habit + `rules`. *S/D:* S6, S9, D4, D12. *Wrong if:* wider audit finds material false positives.

## 3. S9 8-row fit table — Anthropic candidates

| Kind | Candidates left | Ruled out | Basis |
|---|---|---|---|
| **Spec & design** | Opus 5.5 (`high`/`med`); Fable (Max/credits) | Haiku (shallow) | Opus *measured* (`turns.md`); rest *pub* |
| **Planning** | Opus 5.5 (`med`/`high`); Sonnet + Opus `/advisor` | `opusplan` (cache break); Haiku | Opus *measured*; rest *pub* |
| **Frontend w/ kit** | Opus 5.5 (`high`; test `med`); Sonnet (test) | Haiku (CSS/layout) | Opus `high` *measured*; `med`/Sonnet *guessed*; Haiku *pub* |
| **Other code** | Opus 5.5 (`high`/`med`); Sonnet (`high` or `/advisor`) | Haiku (multi-file logic) | Opus `high` *measured* (2.3% defect, Manhwara); rest *pub*/*guessed* |
| **Mech. edits/carries** | Sonnet (`low`/`med`); Opus (`low`/`med`); Haiku (`med`, narrow) | Fable (4x Sonnet, credits) | Opus *measured* (194 carries); rest *pub*/*guessed* |
| **Writing tests** | Opus 5.5 (`med`/`high`); Sonnet (`high`) | Haiku (weak edge checks) | Opus *measured*; rest *pub*/*guessed* |
| **Reviewing** | Opus 5.5 (`high`; test `med`); Fable (Max/credits) | Haiku (misses defects) | Opus `high` *measured* (0.5–1.1%/wk, 0–1 NR); rest *pub*/*guessed* |
| **Long reading** | Sonnet (`low`/`med`) or Haiku (≤100K, `omitClaudeMd`); Opus (`low`) | Haiku >100K (5x cliff) | Opus *measured*; cliff/isolation *pub*; quality *guessed* |

## 4. Claude Code mechanisms & portability (*read* 2026-12-19)

| Mechanism | Claude Code (`code.claude.com`) | Candidate here | To `agy` / `codex`? |
|---|---|---|---|
| **Rules** | Native `AGENTS.md`(v2.1.277+); `.claude/rules/` globs; `@import`; auto-mem off (`memory`) | Single `AGENTS.md`; scoped kit/carry | `AGENTS.md` **Yes** (all 3); `.claude/rules/` **No** (`.agents/rules/`, nested `AGENTS.md`) |
| **Skills/cmds** | `.claude/skills/<name>/SKILL.md` (cmds merged); `disable-model-invocation`, `context: fork`, 1% cap, symlinks (`skills`) | On-demand prompts (`CARRY`..`COLLECT`) | **Format yes** (`SKILL.md`); **path no** (`.agents/skills/` — symlink; CC fields ignored) |
| **Agents/`/advisor`** | `.claude/agents/*.md`, `omitClaudeMd`, `model`, `effort`, `worktree`; `/advisor` (`sub-agents`, `advisor`) | Rule 7 search (`omitClaudeMd`+Haiku/Sonnet), `/advisor` | **Concept yes, config no** (`define_subagent`; `agents/*.toml`; `/advisor` CC-only) |
| **Hooks** | `.claude/settings.json`; 10+ events; `command`/`http`/`prompt`/`agent` (`hooks-guide`) | Keep current 4; `PreToolUse` log trim | **Scripts yes, wiring no** (`.agents/hooks.json`, `.codex/hooks.json`+`/hooks`; `prompt`/`agent` CC-only) |
| **Plugins/LSP** | Bundled extensions + LSP (`plugins`, `costs`) | Typed navigation (TS/Kotlin/Rust) | **No** (proprietary; 12-02 `agy` audit cut unused) |
| **MCP** | `.mcp.json`; deferred Tool Search; Channels/events (Pro+) (`mcp`) | Only where CLI lacks tool (`costs` prefers `gh`) | **Protocol yes, config no** (`mcp_config.json`, `config.toml`; Tool Search CC-only) |
| **Scheduled** | `/loop`, Desktop, `/schedule` cloud (100/hr, Pro+ preview) (`scheduled-tasks`, `routines`) | Nightly/off-path checks or polling | **No** (`agy` `schedule`; Codex none; cloud lacks local files) |
| **Settings/`/usage`** | Layered `settings.json`, `modelSettings`, `cleanupPeriodDays`(30d), `promptCacheTtl`, `/usage`+`f` (`settings`, `costs`) | Per-model effort; audit bloat (`LA4`) | **No** (`~/.gemini/config/`, `config.toml`; `tools/usage.mjs` needed) |

## 5. D12 verdict & 6. Not seen

- **One tool (`Neon A`/`Opus 1`):** *For:* drops 3x glue (`LA6`), spares 1h cache (`LA4`), Pro leads review yield/€ (`LA2`). *Against:* cancel cliff (`LA3`), loses cross-model review (D6), strands 6 €/0 € Gemini room.
- **Fixed roles (`Neon B`)/Builder+auditor (`Neon C`):** *For:* CC splits work internally (subagents/`/advisor`) cache-safe (`LA1`, `LA7`); Opus reviews ~0.85%/wk (`LA2`). *Against:* rigid cross-plan roles strand quota; cross-CLI audits belong at task boundaries (`LA4`).
- **Whichever is free (`Codex A–C`):** *For:* drains quota. *Against:* mid-task switches break 1h cache (`LA4`) & lose CC-only hooks/LSP/advisor (`LA6`, `LA7`).
- **Today (S9 8 pts):** *For:* spares 1h cache & multi-plan room (`LA2`, `LA4`). *Against:* 97.3% Opus 5.5 at unlogged effort (`LA1`), ~25.6k synced bloat (`LA4`), duplicate hook wiring (`LA6`). **Undecided:** S9.8 tasks must test Opus `med`/`low`, Sonnet, Haiku, `/advisor`.
- **Not seen:** Historical CC effort; unpublished Pro/Max/Ultra/Team caps & cache weights; whether owner's Team seat (unread) is Std or Prem; real-work acceptance of Sonnet/Haiku/Opus-`med`/`/advisor` (`older` Sonnet unsplit).
