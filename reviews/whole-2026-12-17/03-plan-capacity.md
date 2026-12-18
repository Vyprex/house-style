# Plans: what each gives, what it costs (2026-12-18, Opus 5.5)

Input for S9, S10 and S13, asked by the owner. **Agreed 12-18** (the owner's `go`), in
`01-scope.md` under S9. One day's reading on the newer device: good for order of size, not for fine differences.

## Method

Tokens in the local transcripts since a window opened, priced at the model's API price, divided by
the share the CLI says is used (`claude -p "/usage"` from PowerShell, as Git Bash rewrites the
slash; `agy usage --json`; Codex's `rate_limits` in its transcripts). Use in the chat apps or on
the older device is not seen, so the true size can be larger. `agy`'s cached input is taken as a
tenth of its input price (assumed). That limits are drawn by API price is Google's word for Gemini;
for Claude and Codex it is assumed. An API dollar is a yardstick, not equal work across models.

## Measured

| Plan | Owner pays | Used, at API prices | Size of a week | Size of five hours |
|---|---|---|---|---|
| Claude Pro | 22 € | 38% = $74–86 | about $195–226 | about $29–36 |
| Gemini Pro, each of two | 6 € and 0 € | 30.4% = $41–43 | about $135–141 (a third party measured $121) | about $38 (third party $30) |
| ChatGPT Plus, Astra | 23 € | 8% = about $9.6 | about $113–128 | about $18 |
| Claude Team, Standard or Premium not known | 0 € | not read | not published; 50–100% of it usable | Standard 1.25x Pro, Premium 6.25x |

- Claude Pro's use this week: 43% cache writes, 29% cache reads, 28% output.
- `agy` has a second, separate pool for Claude models, unused on the account read. Its size on Pro
  is not published; a third party measured $24–26 a week on one Ultra 5x account, so likely small.
- API prices, input / cached / output per million: Astra $8 / $0.40 / $40, Opus 5.5 $4 / $0.20 /
  $20, GPT-6.2 Sol $2 / $0.10 / $10, Sonnet 5.5 $2 / $0.10 / $10, Gemini 4 Neon $3 / – / $15.
- Larger plans: Claude Max $100 is 5x Pro, Ultra $200 is 10x Pro a week, so no discount for size.
  ChatGPT Pro publishes no multiple. Google Ultra 20x ($200) measured about 18x Pro (third party).
- Others: GLM Lite $18, OpenCode Go $10, Kimi from $15–19. One site's estimates put GLM a little
  above the three providers per dollar. No coding scores could be read for any of them.

### Read again by `tools/usage.mjs` (12-18, 14:02)

Gemini Pro (one of the two) about $139 a week and $37 for five hours, ChatGPT Plus $109–124 and $18,
**Claude Pro $227–264** and $29–37. The Claude week in the table is too low: it left out about $13
from three sessions begun on the second Claude account and gone on with on this one. The status
line's ledger splits them by time. In one the `/login` is on record, and Claude's own
`session-owner` still named the old account an hour after it. In the other two the login was made in
another terminal, so that they followed it is likely, not proven. The high end also holds about $12
from the desktop app's sessions, whose account no record read here names.

**ChatGPT Plus's size holds for GPT-6.3 Astra alone** (the owner's doubt, 12-18; OpenAI's pricing
page, `learn.chatgpt.com/docs/pricing`, read that day). Every call priced here was Astra's. Bought credits
follow API prices exactly (25 to the API dollar, Astra and Sol alike), but the messages included in
Plus's five hours do not: 6.3 Astra 18–150, 6.2 Astra 6–50 at the same price, 6.2 Sol 17–180 at a
quarter of it. So 6.3 Astra gets about 3 to 4 times the API dollars the others do. Inferred, if a
message costs about the same tokens on each: a week on Sol or 6.2 Astra is about $26–41, not
$109–124. OpenAI calls the ranges estimates and gives no weekly figure. A measurement would settle
it: one real task on Sol alone, `tools/usage.mjs` before and after. Until then the capacity table
gives Plus a size per model, and a size read over mixed models is not used.

## Agreed

1. Two tables: **fit** (models good enough per kind of work, in order) and **capacity** (accounts,
   price, size, reset). A model change reruns tasks; a plan change edits capacity alone.
2. Compare by cost per accepted piece of work, the owner's corrections and redone work included.
3. Route each new task among the models good enough: first the plan whose room would lapse soonest,
   keeping a scarce plan for work where its lead is largest. No switch in the middle of a task.
4. Before each renewal: what does this plan's money buy here, against the best other use of it?
5. `tools/usage.mjs`: reads every plan's limits, keeps them on the device, works out the sizes as
   above. In a form Agora can import when its parts 5 and 7 are built.

## The owner's answers (12-18)

- The second Claude Pro account in the records (used 12-14 to 12-17) is not reliably available: it
  is not counted as capacity.
- Several accounts in Claude Code or in `agy` are no problem (the owner's word), so a second account
  is an open choice beside a larger plan.
- The gap that matters: not every account's usage can be seen now. Each CLI reads only the account
  signed in. Agora is expected to help most here.

Agreed on that (12-18): `tools/usage.mjs` keeps each account's last reading with its time
and reset, an account not signed in shown as last seen. Stage 4 weighs moving Agora's accounts and
limit readings (its parts 3 to 5, on part 2's core) ahead of its session screens, as it gives live
figures for all accounts at once.
