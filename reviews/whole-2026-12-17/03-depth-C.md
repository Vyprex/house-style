# Area C — Agora

Opus 5.5, turn 4 part 3, 12-19. Serves S5 and S13. I wrote one of the designs (Opus 1–3), and the kit
and Agora's setup are largely Claude's work, while `agy` built nearly all of Agora, so check my
wording for a lean towards the kit. Decision 5 holds: no finding blames a model.
*Read* = commits, files, counts at a commit. Causes are *inferred* unless marked. Owner messages are
taken from `03-depth-B.md` (B3) and `03-check-B.md`, not read again. Hashes are Agora's unless named.

## The owner's leads (`01-owner-answers.md`, answer 5)

| Lead | Verdict | Where |
|---|---|---|
| The kit not used where it applies, several times | confirmed, with two other causes beside it | C3 |
| Weak frontend work | confirmed as faults in use, most of one few kinds | C1, C2 |
| Stillness broken again and again | confirmed, on every screen | C1 |
| Rounds delivered with mistakes seen at once | confirmed: seven reviews broken off | C4, `03-check-B.md` |
| Inconsistency | confirmed, mostly from second copies of one thing | C5 |

## Findings

**C1. Stillness broke on every screen, and in five ways, not many.** *Read:* 18 reviews or mends that
the owner set off concern something that moved, resized, restarted or flashed, or a caption that
acted (one, `5c0a235`, is only probably the owner's). Grouped by what went wrong (*inferred*, some in two groups):

| Kind | Where |
|---|---|
| A width that follows its words or a state | `023de89` title rename, `d974fcf` repo, `5c0a235` and `7d4e19f` workspace tabs, `59b4d99` pills, `9f02487` account |
| A screen or dialog rebuilt for a small change | `fb9a3c1` motion restarts, `c9549bd`, `b722d89`, `b26a05f` notices |
| Something that comes and goes takes room | `fb9a3c1` scrollbar, `ab44ffe` dots when Find opens, `2a47547` Clear filters, `56871c0` a warning |
| A fold that ends in a snap | `ab44ffe`, `34106ba`, `67753eb`, `d974fcf` |
| A dialog as high as its contents | `fb9a3c1`, `c9549bd`, `67753eb` |

The other three are `2ef4c9b` (a moving bar), `e9d9aca` (Find's marks shifted the text) and `05835d3` (a
caption that lit its field). All kinds but the fold came back on a later screen or pane. The fold came
back on Sessions itself. On Screen 5 it was the setup guide, not Settings. Renaming alone was mended four times: title 12-03, repo
12-13, tab 12-14, its swatch 12-15 (`f082d90`).
*Wrong if:* the messages show several of these were wishes for a new look.

**C2. Hardly any of them were the kit's own.** *Read:* of the faults in C1, one is shared: the kit's
`folding.js` moves only a group's next siblings, and Agora had wrapped the groups (`d974fcf`). Two
more came out of the same review as `ab44ffe` and were filed for the kit: a field losing its look
as its dialog closes (house-style `5626a55`, a real kit fault), and arrows flashing at load
(house-style `c6adc63`: not reproduced in Agora, but a related kit fault found). So about
two or three kit faults against some 20 of Agora's own. The kit had the answer to two kinds:
`<hk-fit>` (as wide as the longest of its values) and `<hk-scrollbar>` were in the first copy.
*But* `<hk-fit>` needs the list of values, and an account's name or a typed title has none. There the
rule gives no part, and the mends were fixed widths. *Wrong if:* a replay shows kit code at fault.

**C3. "The kit not used" has three origins.** *Read:*
1. *There and passed over.* `hk-scrollbar` and `folding.js` were in the copy from 12-02. Screen 1 used
   neither until 12-08 (0 uses at `2cb8e49`, 45 at `79fe753`), after the owner's review. At
   `b180331` Settings used no `hk-facts`, `hk-dialog-hint` or `hk-on-heading`, all in its copy.
2. *Used and worked around.* Seven field labels had a `for=` that switched off what the kit's field does
   for a caption (`05835d3`). `agora.css` had 11 lines selecting kit classes on 12-02 and 188 at `b180331`
   (a count of lines, not all overrides).
3. *Not there yet.* The same Settings audit (`6d3a3b7`) also asks for the theme cards and order arrows
   that only H8 brought. Of the 22 requests open in `STATUS.md`, H9 answers 16 and six wait for
   H10 (`docs/carry-H9.md`). Each was built locally meanwhile.

Agora was built while the kit was being built, so some hand-made parts were the
plan (rule 14, *the closest kit part meanwhile*). The first two are the lead's. Both were found by
audits that read Agora beside the kit, after the owner had looked. *Wrong if:* a commit before the reviews gives a reason.

**C4. The plan's two guards against this were late or missing.** *Read:*
- The plan at `efdf7d9` says part 1 brings a Playwright suite. It came on 12-05 (`ff3e8fd`), three days
  and some 45 commits in, after a message asked for it (`d09cb1/1`), and after Screen 1 had
  been reviewed several times on scripts nobody could rerun.
- `INTERFACE.md:49–50` says alignment, **stillness**, Back and scroll are checked *from house-style on
  every app's screens before the owner sees them*. `checks/` holds `align.mjs` and `tokens.mjs`
  (and a browser helper). No stillness check for apps exists. Agora was set up under a promise the house did not keep.

So each stillness test was written by the builder for a case already met, and `03-check-B.md`
shows one that compared only `y`. This is the cause I hold most likely for C1 coming back.
*Wrong if:* one general check, run on the parents of C1's mends, misses most of them. Nobody has tried.

**C5. A lesson was written down where nobody acts on it.** *Read:* on 12-06 the Screen 1 audit named the
root cause, screens rebuilt whole by `innerHTML` (`de35f9d`), mended 12-08. On 12-10 the Screen 2 dialogs
were rejected for the same thing, and `c9549bd` says they repeat mistakes *already solved in Screen 1*.
That entry, *For the house rules*, still stands in `STATUS.md` § Next and is a rule nowhere: not in
Agora's `AGENTS.md`, `DEVELOPMENT.md` or manifest, not in house-style's templates, `LESSONS.md` or
`INTERFACE.md`. Screen 3, begun 12-11, did it again in three dialogs (`6b68063`) and its
notices (`b26a05f`). Lines assigning `innerHTML` went from 10 to 140. Not each is a fault, but the
way of building stayed.
Inconsistency has the same shape: one thing made several times. Flyout, resizer and rename existed
three times each and had drifted (`de35f9d`, `aa8d1bc`), and the New session composer differed from the running one
(`56871c0`). *Wrong if:* the later sessions read the entry and broke it knowingly.

**C6. The setup held what it said. What it left open cost more.** *Read:* the invented data in one
`proto/` folder, the kit copied, screens agreed one by one, variants side by side: all done as
written. Not foreseen:
- *The size.* § 14 puts the whole app into one prototype before any build. After 15 days and 221 commits
  part 1 is still open, with no build (`STATUS.md` § Now). The prototype is meant to become the
  interface, so this is not lost work, but none of it has met a real CLI.
- *The records.* 103 of the 221 commits are records by their subject (*Record …*, *STATUS …*, *Close*, *Brief*).
- *The styling.* `agora.css` grew from 934 to 10,808 lines. The kit's own is 2,037. The manifest says
  the screen kit is *the only place styling lives*, and nothing measured it.
- *One rule against another.* The manifest says what the kit lacks *is added to the kit first, then
  used*. § Next says use the closest part meanwhile and ask. Practice followed the second.

*Wrong if:* the owner wanted the whole app clickable first whatever it took. The plan suggests so.

**C7. Each project made its own prototype controls. That cost little. Where they showed cost more.** *Read:*

| | Form | Own code | What went wrong |
|---|---|---|---|
| Agora | a bar on top that folds to a pill: five states, first run, tray, reset. Kit parts | `bar.js` 336 lines, 22 commits | messages placed under it (`b384529`), the pill over Send (`36d6b8b`) |
| Manhwara | a floating panel per screen that folds to a tag: variants, actions. Own `.segmented`, though the kit has one | 88 lines in two files, 13 commits | shown in the real app until `a7ba503`. On three screens 13 controls, most without effect, now six (`0965c4e`) |
| Vocara | a strip above a drawn window, own buttons | within `concept/` | none found |

The lead is confirmed: they look and work differently. But what they switch differs by app, and that
is most of the code. Shared could be the frame: place, look, folding, a gate that keeps it out of the app, and out of
the measured page. A short convention could give the same (candidate, F weighs it). The kit part has been
promised in four manifests and house-style's queue and moved from H9 to H10.
**Other parts promised for later:** the field of several lines and the code or diff block,
asked for by Agora, Novara and Vocara. Agora built both itself. Icons: Agora drew its own pin and branch,
in two copies (`de35f9d`). *Wrong if:* the owner's trouble was with how the bars are used, which no commit says.

## Where the failures come from (S13, *inferred*)

| Origin | What | Weight |
|---|---|---|
| Local implementation, model unknown | C1's causes, C3.1, C3.2 | the most faults |
| The checks | C4: no general stillness check, suite late, tests by the builder for known cases | lets them through and back |
| Rules and their place | C5's entry never made a rule, C6's two rules that disagree | brings them back |
| The task | a dense desktop app, one prototype for all of it, a kit still growing | real, not measured |
| Environment | none of C1's. Sessions end at about 150k, and whether that lost C5 is E's to ask | unclear |
| Owner | taste and new wishes (B3's T) are not counted as failures | – |

Whether another model would have done better cannot be told: no like task was done by two (B6, B11).

## The designs

No D belongs to this area. What it says on two:

- **D5 (what catches a visible fault).** *For today:* once tests named a case, that case mostly held.
  *Against:* the same kind came back on the next screen, with 19 to 94 tests passing. Checks written for a
  state standing still, as in Opus 1 and Neon B, miss C1's kinds unless they press a control and
  measure again. Neon C's frozen pictures miss them too. Codex B's shared cases would serve if each case is
  a kind from C1, not a screen. Neon A would leave them to the owner, as today.
- **D2 (who makes the controls).** *For the kit:* few faults were its own (C2). *Against:* it did not stop
  faults in what stands between its parts, where nearly all were. A stock library would have the
  same gap. It might have had the several-line field from the start (not looked up). This
  area cannot decide D2. *Keep the kit* is not weakened by Agora, nor is it shown to pay.

## What could not be seen

- The owner's screenshots, and the sessions on `older` (15 messages, aggregate only).
- A true rate: the owner broke off seven reviews, so C1 is a floor.
- Whether a general stillness check would cry wolf. Nothing was run or measured this turn.
- The hours behind any finding. How often the bars were used by the owner.
- C1's grouping is mine, from commit bodies. A second reader may move a few between groups.
