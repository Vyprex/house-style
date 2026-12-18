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
quarter of it. So Plus's limits do not follow API prices, and dollars cannot say how much work a plan
holds. (A week of $26–41 on the other models, written here earlier that day, is withdrawn: it was
fewer dollars, not less work.)

**By work done, the three are close** (12-18, the owner's second doubt). Turns of this review, each
as a share of its own plan's week, from each CLI's meter. API prices only split a plan's use
between its own sessions:

| Like work | Claude Pro (Opus 5.5) | Gemini Pro, one account (Neon) | ChatGPT Plus (6.3 Astra) |
|---|---|---|---|
| 3a, the blind whole view | 0.9% | 1.0% | 1.8% |
| Top-up, the main script turn | 3.4% | 4.8% | 4.5% |
| Top-up, a mending turn | about 1% | 2.2% | 1.7% |
| Together | about 5.3% | 8.0% | 8.0% |

So Plus held about as much of this work as one Gemini Pro account, and about two thirds of Claude
Pro. Rough: three turns each, not the same size, effort settings not matched, quality not weighed,
Codex's meter in whole per cents.

### How plans and models are compared (agreed 12-18, `01-scope.md` S9 point 7)

No one number does it, as three different questions are asked:

1. **Is the model good enough for this kind of work?** Asked first (`01-scope.md`, Decisions 1:
   right when delivered, then usage). Told by what the owner had to correct and what a reviewer
   found. A model that is not is out, however cheap.
2. **What does a piece of work take from its plan?** A share of the plan's week, read from the
   plan's own meter. No dollars.
3. **Is the plan worth its fee?** Euros over the accepted work it really did, and what would not
   have been done without it. Room that lapses unused is worth nothing, so a large plan half used
   is not better than a small one.

Rules that keep the second honest:
- **Read the five-hour meter before and after**, then divide by the five-hour windows a week holds
  (about 7.4 Claude, 3.8 Gemini, 6.5 Plus: the sizes above over each other). The week's meter moves
  in whole per cents on Claude and Codex, too coarse for one piece. Nothing else runs on the account
  meanwhile. A piece over a reset is split by tokens.
- **The whole chain counts.** Finding and mending a mistake is charged to the piece that held it,
  whoever mends it. On two plans, the two shares are given side by side, never added.
- **Like with like.** Best is the same task done blind by each, which this review's blind passes
  give. Else the same kind of work, five pieces or more each. With fewer, less than 1.5 times apart
  counts as equal. Routing hard work to one model makes it look dear, so kinds are never pooled.
- **Model and effort are one choice**, each reading is dated, and a change of either or of a plan's
  limits starts its count anew.
- **Both limits are told.** The five-hour one decides what fits in a sitting: the script turn above
  took about 25% of Claude's, 18% of Gemini's, 30% of Plus's.

Tested on Codex, which writes its meter beside each call: the three turns moved the five-hour meter
11, 29 and 11 points, so 1.7%, 4.5% and 1.7% of a week, as in the table. The API-price split gave
$0.188, $0.181 and $0.177 a point, the same within rounding: good enough for splitting old work
inside one plan and model, where no meter was read. All three had a like mix of tokens, so it does
not show that cached or output tokens are weighed as the API does.

Not known yet: quality per kind of work (3b and Stage 4 judge it), any model but these three, and
whether the three plans' order holds past three turns. To find out, each further turn of this review
reads its meter at its start and end and leaves one line in `turns.md`: kind, model and effort,
share, and later what had to be mended. Stage 4 decides on that, not on the table above.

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

- **A new subscription costs the normal price:** Claude Pro 22 €, Gemini Pro 22 €, ChatGPT Plus 23 €
  a month. The 6 € and 0 € above hold for the accounts there are, not for another.
- **More usage is always of use:** there is always more to do on the projects. So a plan is worth
  what its room gets done, and room saved on one piece goes into the next, not into a lower bill.
- Plans from other providers are open.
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
