# The first kit carry, H7 into Manhwara: a look back (2026-12-12)

The owner's ask (12-12): the carry as a whole, not hole-picking — what was done badly, what worked
well, and what to change so carries go better. Read: `KIT.md` and its history, house-style's and
Manhwara's commits and STATUS, `reviews/manhwara-reaudit-2026-12-12/`, and the owner's messages of
every session in both repositories from 11-20 to 12-12 on this device (four readers in parallel;
their notes, with quotes and references, are the `notes-*.md` beside this file). Not on this
device: Manhwara's sessions of 12-04 02:29 – 12-05 14:31 (26 commits) and 12-06 21:30 – 12-09
23:31 (no commits); git covers the first.

## What it was

Manhwara's Round 53, 12-02 18:15 to 12-10 20:16: its screens from its own `web/src/kit/` onto the
kit at H7, from H0. **169 commits** (62 STATUS alone), 138 files, +18 510 −3 319; **65 sessions**
on this device (median ~10 minutes, 41 ended on context size), 3 801 model calls, ~17 h active
(model 6.3, the owner 5.8, tools 4.8), ~62 M input-token equivalents; 160 owner turns, 75 of them a
bare "go". It closed on "every screen on the kit's parts", every piece confirmed by the owner.

**After it** (12-10 evening – 12-12): about 17 sessions and 25 commits went to what it left
(Rounds 63–66, 68, check mends), and Round 56 (covers slower after a reload, partly the carry's)
11 sessions and 45 commits. House-style's side: about 25 kit requests from the carry, some two
thirds of the 66 kit commits since H7; H8 became the carry's rolling batch, its gate 263 faults.
Still owed: Manhwara's B1–B16 at its H8 carry, ~35 stale checks, the owner's look at steps (a)
and (b1).

## What worked

- **The kit copy stayed word for word** (one commit, `4e847b3`, H7 exact on 12-12); every need the
  kit did not meet went to house-style as a request rather than a local fork, which the owner
  endorsed. ~50 local rules reach into `hk-` classes in Manhwara's `kit.css`, each named.
- **Old against New, screen by screen** (`compare.mjs`, built for this carry, and 38 `carry-*.mjs`):
  every break in looks was measured before it was changed, and the owner settled taste on live
  comparing pages (the reader's sliders in minutes).
- **Nothing was lost at 65 handovers** that was written down; the branch's recovery took ~6 h.
- **The screens held in daily use:** Home, Library, the series page and Settings, used daily
  through Rounds 54–62, drew no complaint about layout. Afterwards the kit made fixes go in one
  place (Round 66's `offLayers`, Round 65's icons by meaning, R4 one `scrollMove`).
- **After the fact the work was rigorous:** Round 63 read INTERFACE.md rule by rule and found 13
  faults in one session; Rounds 64 and 66 saw each test fail before trusting it.

## What went badly, and why

Six causes, each behind several of the faults (evidence in the notes; my reading where said).

1. **A first carry had no procedure.** `KIT.md` Step 5 is a mechanical copy into a project already
   on the kit; anything else is "undo the copy" and an entry *Bring the interface up to H<n>*,
   with nothing on how that Round is done. On 11-24 one session recommended the carry "as Step 5";
   the next found it "can't be done mechanically" (notes-hs-before §1). The brief was written on
   request ("a small prompt", 12-02 17:25) at the end of the H7 tag's session: four bullets, no
   inventory of Manhwara's own `kit/` (14 files), no definition of done, no estimate, the 11-27
   gaps and the house-kit branch left out.
2. **Done was judged by likeness, screen by screen.** Every step closed on "0 differ" against Old
   and the owner's look. That catches drift in looks and structurally cannot see whether the kit
   draws a thing: Manhwara's own Popover, Scrollbar, Segmented, dialogs and message passed (B1–B16,
   the re-audit); "Old does it too" excused old faults; keyboard, `inert`, transient states, the
   locale and the Animations setting are invisible at rest (R1–R5, E1–E7). What spans screens —
   icons, links, tooltips — fell between steps; the owner found icons, the bell and links in use
   ("how did you never notice", 12-12 19:52).
3. **What was agreed lived outside the chain of handovers.** The house-kit branch (32 commits,
   screens designed with the owner) was known to house-style since 11-12 and in Manhwara's § Next,
   but named in the plan only as a model for code; the Search page was rebuilt without it ("Did
   you just completely ignore that branch?", 12-03). An agreement on how the owner checks was lost
   at a `/clear` the same day. Promises tied to "the carry" (links on each screen as it comes, the
   "1 chapters" clean-up, 21 old search checks) had no check when it came.
4. **The project's own checks were left behind.** About 35 scripts read the old class names and
   now find nothing, some passing on nothing (`library-served.mjs`, 45 series shown, "no rows");
   one fault the carry caused (Smart's stand-ins) hid behind one. Reloads got slower (app.js 649 →
   862 KB, `columns.js` ~140 ms) and the owner saw it by eye: nothing timed the carry.
5. **The owner's attention went to the wrong places.** The brief said "show me every break", though
   the owner had said on 11-25 that measuring beats their looking; they were asked kit-or-project
   questions, "should I fix both", restarts — and the two looks only they can give, (a) and (b1),
   were asked six times and never got. They said "think first" five times and, tired, "if you are
   absolutely sure, there is no need for me to check" (since a house rule). They carried 5 prompts
   and 3 transcripts between the repositories.
6. **Sessions were smaller than their own start.** A plan, its build, its check and its showing
   were often four sessions, each re-reading ~50k; 41 of 65 ended on size. My reading: the cost is
   less the tokens than the seams — each a place for an agreement to drop (cause 3).

On house-style's side, cause 1 and an open edge: H8 took the carry's requests as they came, so
its batch had no end and its gate grew to 263 faults (~4½ h).

## The plan (recommended; the owner's to decide)

**One procedure for a first carry in `KIT.md`, with a fixed brief, three passes to done, and the
owner's looks kept for taste.** Concretely:

1. **`KIT.md` gains *A first carry*** (a project onto the kit from H0, or many tags behind), beside
   Step 5, which stays the mechanical copy. Its brief is written from the section, not improvised;
   house-style prepares, the project's session carries (the 11-24 decision stands).
2. **Before any screen: an inventory, written into the project's carry plan file** (`local/` is
   scratch; this one is committed, `docs/carry-H<n>.md`):
   - by part, not by screen: each own component, CSS family, icon set and own key or layer
     listener, against the kit part it becomes or a named departure (`own-parts.mjs` and a grep);
   - every agreed design outside main (branches, prototypes, reviews) re-decided: carried, or
     dropped with the owner's word;
   - every promise tied to the carry (§ Next, manifest), and every check that reads a carried
     screen, to be moved or retired with its screen;
   - its size: screens, parts, an estimate in sessions, told to the owner before the go.
3. **Screen by screen as now** (Old/New, `compare.mjs`, at 1400 and 1100), but each break sorted:
   a measured one Claude settles and reports; only taste goes to the owner, on the comparing page,
   as "what to look at". A session takes one screen whole (plan, build, check, show); agreements go
   into the plan file the moment they are made.
4. **Done is three passes, each with its numbers in the closing commit:**
   (a) likeness — every screen against Old, as now;
   (b) by part — a check that fails where the project still draws what the inventory gave to the
   kit (class names, components, listeners), and every project check rerun, a check that finds
   nothing failing;
   (c) by rule — INTERFACE.md read rule by rule against the code (Round 63's reading), keyboard,
   states, locale and motion included; plus a timing budget (bundle size, a reload) against Old.
   The close names what was not checked, and the owner's own looks on the real target are asked
   once, as a list, at the end.
5. **The carry's kit requests have an edge:** they gather into one kit item, answered and gated
   when the carry closes (or at a named midpoint), not fed into whatever tag is open. House-style
   reads them from the project's § Next itself (`check-shared.sh`), the owner's relay only for
   haste.
6. **After it, projects keep up:** a project on the kit takes each tag at its next interface Round
   (Step 5's rule), so no second H0 → H<n> gap opens.

**First uses:** Manhwara's and Agora's H8 carries take 2, 4 and 5 (they are not first carries, but
B1–B16 is an inventory and both are large); Sonora, Prospera and the rest take the whole of it.

**What it rests on:** the re-audit and Round 63 found in one session each what 9 days of
likeness checks passed (cause 2); every fault the owner found in use spans screens or states;
the branch, the links and the stale checks were all known before and lost in transit (cause 3);
the owner's words on measuring (11-25), on checking (12-12) and on "think first".

**Weighed:**
- *Keep Step 5 and audit after* — what happened: the audit found it, at ~17 sessions of after-work
  and the owner's trust ("how did you never notice").
- *House-style carries into the project itself* — turned down on 11-24 and still: the project's
  session knows its code and its checks; house-style's part is the brief and the inventory.
- *A carry per tag only, never a first carry* — holds once a project is on the kit (point 6), but
  five projects are not yet, so the first carry needs its own way.
- *The part check (4b) by reading alone* — cheaper, but the re-audit itself missed the icons; a
  check that fails holds where a reading slips.
- *Larger sessions for a carry* — the handover rule is the owner's (rule 11); the plan file and a
  screen per session aim at the seams instead.

**Its cost:** `KIT.md` a section (~40 lines) and Step 5's pointer to it; a brief template; a part
check written per carry (its inventory is the input); no kit code. To be written in its own
session, after H8's tag.
