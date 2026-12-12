# house-style during and after the H7 carry (12-02 to 12-12)

Sources: `hs-during.txt` (31 house-style sessions that mention Manhwara), house-style `git log` (146 commits from 12-02 to 12-12; 157 since tag H7 at a09f0eb on 12-02; 66 of them touch `kit/` or `INTERFACE.md`), `STATUS.md § Now`, `reviews/manhwara-reaudit-2026-12-12/sorted.md`, `KIT.md`, and Manhwara's `STATUS.md` and git log, used to check facts.

## 1. Requests that reached house-style

- **How many (fact):** Manhwara's `STATUS.md` now holds about 35 `**For the house interface:**` entries. Going by `git blame`, which gives the date an entry was last edited rather than filed:
  - 26 date from the carry window (12-02 to 12-10);
  - 1 from 12-11;
  - 7 from 12-12 (Rounds 61–65, after the carry closed);
  - 1 from before the carry (*Movement*, 11-27).
  The re-audit counted 29 open.
- **How they arrived (fact):** some came as entries in Manhwara's § Next. Many came because the owner noticed something in Manhwara and brought it to house-style directly:
  - the bell's badge and time (12-02 18:29), and its movement question (18:45);
  - the search hover that stayed lit (18:56);
  - the bell's closing squeeze (19:38);
  - *Pause all* (12-03 17:23);
  - the search shape (12-03 18:02, pasted in);
  - the theme cards (12-06 07:07, pasted in);
  - the sliders (12-10 15:44, pasted in).
- **Built into H8 (fact):**
  - the row-end *Stacked* layout and `choosing.js`'s pointer row, both 12-02 to 12-05;
  - 2d66088 (the bell's foot switch);
  - bedf434 (state line; asked and built 12-03);
  - 1e66af3 (search shape; asked 12-03, built 12-04);
  - 41226e9, 75926d8, 07e72c7 (built the same day it was asked, 12-05);
  - 9a62503 (`places.js` takes what Manhwara's `places.ts` did; asked 12-02, built 12-05);
  - 94646b4 (*Movement*; asked 11-27, built 12-05);
  - e9df70c and 77fca46 (*Order*);
  - 838cb16 and 040fb47 (no layer takes a history entry). They came from 6dea0ab: "Manhwara's flicker is the history step";
  - the themes editor and theme cards, about 10 commits from 12e7140 to d50a805 (asked 12-06, built 12-10);
  - 4e41761 (sliders; asked and built 12-10, about 80 minutes later);
  - the 12-11 batch of 8: 2120c60, 1b7b412, b25a870, 55541f3, d49f039, 7259dd8, 85c44e4, 7576293. These had waited 1 to 8 days;
  - on 12-12: 4979c41 (the re-audit's fixes), 34afb9c, 40ec429, 5293cc4, a2c4955.
- **Sent to H9 (fact):** icons, a greyed stacked setting, A1–A5 and B14. Splitting H9 off was Claude's own sorting of 12-11 and 12-12. Claude said so on 12-12 at 12:13: "You never made this call yourself."
- **Declined (fact):** one request, "a fault seen on one screen is met by a rule for every screen", as already covered (94646b4).
- **Narrowed rather than declined (fact):** the reorder rule, on the owner's word (e9df70c).
- **Still open:** the facet menu's search field, sides and width (filed 12-10, to talk over after the tag), the cursor probe (the owner: "later"), and C1.
- **How much of H8 came from the carry (estimate):** of the 66 kit and INTERFACE commits since H7, about 45 trace to Manhwara or to the owner looking at Manhwara, roughly two-thirds. About 9 trace to Agora (ee0e298 to c2ac589, 338b47c, part of 77fca46), 1 to Sonora (ae99e14), and about 10 are gate tooling (824ad21, fad9ae6, c42e0a3, 5fd11f2, f257937, …). In practice H8 became the carry's rolling batch:
  - c642ad7: "H8 stays open until Manhwara's re-audit, no tag mid-carry";
  - 6237833: "H8 takes fixes as they come up".

## 2. Tools built or changed for the carry

- **`tools/compare.mjs`** (fact): built 12-01 (da4df12, 7665da1 `--proto`). The bare "/" was hidden on the owner's word (33a9a3b, 12-02; 2 faults ran, 2 caught, 0 missed), and a localhost redirect added (28271df, 12-12). The carry prompt made it the method: "Compare each screen … at 1400 and 1100, and show me every break before fixing it." Reading: it served well. Manhwara built about a dozen `tools/checks/carry-*.mjs` probes of its own around it.
- **`kit/web/tools/closing-layout.mjs`** (af59dc3, 12-02; second gate: 17 ran, 17 caught, 0 missed): this came from the owner asking, "Is it normal for such faults to appear in a carry, or is there something we should have done…?" It turned a fix that existed only in the kit into a check that runs over project code. It joins each project's check step from H8 on, so it did not guard this carry. Manhwara ran it by hand.
- **Fixes to Manhwara's search-page drivers** (c256eb9, 54c8624, 2375845; they read Manhwara's main, not its `house-kit` branch).
- **Probes:** `back-probe.mjs` and the cursor probe (6dea0ab).
- **Around the carry rather than for it:**
  - `tools/tray.ps1` (f65780a, 9497ced). The trigger was a Manhwara session running its compare server as a background shell (12-03 19:01).
  - The agy server note, carried into all 10 projects.
  - `check-device.mjs` taking the programs (96fe2e7). This was set off by moving the carry to the other device on 12-04: the carry's `local/` lives outside git, so it went over as a 192 MB zip plus a 1.2 GB zip.
  - Gate changes (`--changed`, `checksIn`, `faults-detached.mjs`), driven by the size of the gate, which grew to 237 and then 263 faults, about 4½ hours.
- **`own-parts.mjs`** (fact) counted Manhwara as never brought in until 3434b80 on 12-10, because its manifest still said **H0**.

## 3. The 12-12 re-audit

- **Why (fact):** it was in the plan from the start (12-02, 15:24): "Manhwara carries H5–H7. I then re-audit Manhwara, and that becomes H8." On 12-12, § Now contradicted itself about whether the re-audit came before H8's tag or after H9. The owner settled it: "before" (b4d89e43, 12:16).
- **What it found (fact):**
  - "most of what Manhwara draws itself the kit has had since H7 … That is Manhwara's own carry work, not kit work";
  - B1–B16: Manhwara's own `Popover`/`ContextMenu`/`MenuList` handle Esc and outside clicks outside `layers.js`; it also draws its own `Scrollbar`, `Segmented` (7 uses), `Chips`, `Switch`, dialogs, message with Undo, `SearchField`, empty notes, section heads, `FitText`, ring and cover;
  - 4 faults: comment tabs 28 px past their ground (own `Segmented`), a global `kbd` rule restyling the kit's key sign, Ctrl+A under Caps Lock (a kit fault), and the placeholder light running out of view;
  - 3 points of house prose (C1–C3).
- **Against what the carry claimed (fact):** 3434b80 (12-10) says "the own parts were read against the code … the carry added none", and da9f56d closed Round 53 with "every item of it built".
- **The re-audit's own limits (fact):** it did not see the running app, the reader or the open search. Manhwara's Round 63 (f3028da, 15:48) then found that "the later re-audit, which compared parts with parts, did not name" the app's own icons drawn beside the kit's.
- **Plan, approved by the owner** (e90ee4ac 12:39, "sure"):
  - faults 3 and 4 plus C2 and C3 into H8;
  - A1–A5 and B14 into H9;
  - faults 1–2, B1–B13 and B16 into Manhwara's H8 carry (702d0dd);
  - C1 left to the owner.

## 4. The owner's words (verbatim)

- 1fef9171 15:17: "Manhwara's Health Pass is currently running, after that comes the Kit Carry. How will we continue after that?"
- ed672a87 17:25: "Does Manhwara need a prompt containing more information, or is telling it tstart the House kit carry enough?"
- dbfbec20:
  - 18:29: "Manhwara just rebuild their bell with the kit parts, but something looks a bit weird to me"
  - 18:43: "it fixed it, I can live with it for now, but we should talk about adding a option"
  - 18:48: "Not sure if your recommended fix looks clean in practice, we should take a look at it together"
  - 18:56: "that just isn't clean"
  - 19:02 (on compare's "/"): "that's just misleading"
- 1ed325d3 19:38: "idk if it the fault is in the Kit or in the way Manhwara rebuild it from the Kit"
- 1ed325d3 19:41: "Is it normal for such faults to appear in a carry, or is there something we should have done so things like these don't happen in the first place?"
- f5afdb2d 19:58: "The kit carry is already running, that's where I noticed that fault in the first place...?"
- aa082be9 20:50: "you said I should do the Manhwara Kit move exclusively with Claude, but you think agy is good enough for Agora?"
- f637e163 12-03 16:34: "Manhwara shouldn't have a running session..?"
- c0ca75df 17:24: "not sure if that even obeys the movement rules"
- c0ca75df 18:03: "okay, so can I just write "go" in manhwara?"
- e4b8a714 19:01: "a Manhwara session started their Old/New comparision page server as a background shell, is that how it's supposed to be?"
- c668435a 16:47: "you sure that's everything needed? … actually check thoroughly"
- af0db2ea 15:40: "nothing else we should do in the pipeline while Manhwara and Agora run seperately at the same time?"
- 320654ca:
  - 07:41: "I do not think we need that rule, if reordering is the main purpose … we can just add buttons … But the Reordering of Themes is purely an optionial QoL feature"
  - 07:46: "either there is a open request or Agora decided to keep it to itself"
  - 07:57: "I'll let you decide the details."
- ec41b025 15:50: "aren't we already doing H8 at the same time?"
- 2369110d 16:25: "Is running it while agy and the other cc session are at a stopping point enough?"
- b4d89e43:
  - 12:11: "can we skip it without a problem"
  - 12:12: "is this supposed to be the final check for H8 or what"
  - 12:13: "wait h9?"
  - 12:14: "what does h9 contain for manhwara?"
  - 12:16: "before"
- ae870735:
  - 17:39: "Any reason to not just combine H8 and H9?"
  - 17:48: "is everything we assigned to H8 done?"
  - 17:51: "should I really stop the other sessions and stop reading drúring the faukt run?"
  - 19:59: "We should thoroughly check it out, see what was done badly, what worked well … not pluck holes, but look at it as whole"
- Choices left to Claude: "your decision" or "I'll let you decide" at 12-02 15:26, 12-05 16:30, 12-10 00:20, 16:47 and 18:09, and 12-12 14:20.

## 5. Coordination costs

- **The owner as messenger (fact):**
  - In house-style, 5 prompts were written for the owner to carry to Manhwara (12-02 17:29, 18:36 and 19:58; 12-06 07:28; 12-10 15:47).
  - 3 Manhwara transcripts were pasted into house-style (12-03, 12-06, 12-10).
  - 1 correction had to follow a relayed decision: "Tell the Manhwara session the theme cards move with Shift+arrows, not Alt" (12-06 08:06).
  - The owner was asked 3 times whether Manhwara was idle before house-style could commit into it (12-03 16:34, 17:16, 19:23).
- **house-style's view lagged Manhwara's state (fact):**
  - On 12-02 19:57, house-style planned a fix "for the carry session" while that carry was already running.
  - On 12-03 16:34 it skipped Manhwara, thinking a session was open when none was.
  - On 12-03 17:05 it held back because Manhwara had uncommitted carry files.
- **Duplicate work (fact):**
  - Manhwara's `places.ts` (`carryUnderLayer`) did what the kit's `places.js` lacked, until 9a62503 caught up.
  - Manhwara's `menu.tsx` closed menus on popstate where `layers.js` did not.
  - The re-audit's B1 found its own layer handling bypassing `layers.js`.
  - Its own `focus.ts` became C2.
  - Its themes editor became the model for the kit's `hk-themes`.
  - Agora's `reorder.js` duplicated `order.js` without a request (12-06).
  - Patches Manhwara keeps until its H8 carry: `.hk-tag`, `.login-fields`, `.search-results`.
- **The machine (fact):**
  - Chrome load from the carry, Agora's Playwright run and the gates made the stepper's timing check fail (12-05; 12-10 16:24–17:26). On 12-10 the owner idled the other sessions, and Claude bisected the slowdown.
  - Claude Code killed suites at 0.5 GB free (12-12).
- **Session churn (fact):** 56 of the 146 commits are STATUS or handover commits. Again and again, § Now had to be cut to its 80-line limit, dropping notes such as compare.mjs's.

## 6. What worked well

- **Fast turnaround (fact):** the state line and sliders were answered the same day, the search shape the next day.
- **Requests went to the kit instead of being worked around** (fact):
  - Manhwara declined to build theme-card buttons around the kit ("It breaks the rule that the kit is copied unchanged") and filed a request instead;
  - the slider stayed as it was rather than becoming a local B2 departure (12-10).
- **Owner judgement in front of real screens (fact):** `kit.html` previews and links were used, and Manhwara built `docs/slider-variants.html` for side-by-side choices.
- **A lesson turned into a check, not prose (fact):** closing-layout, with its `LESSONS.md` candidate.
- **Gate discipline (fact):** every report gives how many ran, caught and missed, and runs of hours were held for the owner's go (87d5f1e).
- **The re-audit itself (fact):** a clear sort into A/B/C/D, two real faults found, and a plan the owner approved in one word.
- **Claude flagged its own unowned decisions (fact):** H9 and the re-audit's place (12-12 12:13).

## 7. Root causes (reading, with the evidence)

1. **`KIT.md` has no carry of this kind** (reading).
   - Fact: its Step 5 is "copy the kit … adaptations mechanical". What actually happened was an 8-day migration of every screen, from a manifest at H0, with no definition of done. There was no "every own part replaced where the kit has one" and no rule-by-rule check of `INTERFACE.md`.
   - So the carry closed while claiming its own parts were all checked, and two later audits each found what the other missed.
2. **The only link between the sessions is the owner plus two STATUS files** (reading).
   - Facts: the relays, corrections and lagging state in §5.
   - No session can see whether another is running or what it decided.
3. **Holding requests for "H8 after the re-audit" invited local copies and a batch with no edge** (reading).
   - Facts: `places.ts`, `menu.tsx` and `focus.ts`; c642ad7 and 6237833.
   - H8 grew to about 45 carry commits, and its gate to 263 faults, deferred to the tag.
4. **The handover economy blurs decisions** (reading).
   - Facts: 56 handover commits and repeated cuts to § Now; § Now contradicted itself about the re-audit's order; H9 was presented as the plan without the owner's word.
5. **One shared, low-memory PC** (fact) runs the carry, Agora, the gates and the owner's browser at once. Timing checks then fail for reasons unrelated to the code under test, and gates wait until "the PC is free".
