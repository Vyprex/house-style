# Retro notes: Manhwara's H7 kit carry (Round 53)

Source: `mw-carry.txt` (times there are UTC; the brief's 18:15–20:16 is local, UTC+1), checked against Manhwara's git log and STATUS.md. **Gaps, other device, not in the file:** (1) 12-04 02:29 → 12-05 14:31: git shows 26 commits 12-04 16:30 → 12-05 14:00 (Library confirmed, Downloads vs branch, New chapters, series chapters, status pickers (A), Home (B), series page (C), Manhwara's own patterns as rules 1–4 with 15 checks and plant-faults, `.device-data`). (2) 12-06 21:30 → 12-09 23:31: no Manhwara commits; one STATUS commit 12-10 00:20 ("every way back, from house-style at H8") is likely the other device. The file's last session (1910c48a) is already Round 54.

## 1. Timeline

| When (UTC) | Step | What |
|---|---|---|
| 12-02 17:30–17:45 | plan, (a) | Plan (a)/(b)/(c) agreed; kit at H7 loaded under unchanged screens (`4e847b3`). The owner never confirmed (a). |
| 12-02 17:48–20:06 | (b1–b3) | Top bar (no blur), bell, search popup (scope cut by the owner), blue ring, bell close-collapse fix |
| 12-02 20:19–22:13 | Library v1 | Library's own rows inside `hk-picks`, selection bar |
| 12-03 16:38–19:18 | Downloads | Plain list, kit menu, motion; top-bar search shape departure; Alt+X fault |
| 12-03 19:24–20:24 | Search page v1 | Rows → kit rows → cards; then the owner finds the `house-kit` branch ignored |
| 12-03 20:27–12-04 02:29 | branch recovery | Search page on branch markup, Library rebuilt from branch parts, top bar kept at kit width |
| 12-04 16:30–12-05 14:00 | (other device) | Downloads/New chapters/series chapters/status pickers/Home/series page |
| 12-05 14:31–15:17 | E1 | Settings + reader panel on settings parts |
| 12-05 15:19–12-06 07:43 | E2 themes | Editor v1 rejected, dialog v2 "better, but still not perfect", ⋮ per card to H8 |
| 12-06 07:44–09:22 | E3, F | Asura login dialog; Settings › Home shelves (two redesigns) |
| 12-06 09:23–21:01 | G | Sync answers (0 differ) |
| 12-06 21:01–12-10 16:07 | H1, H2 | Reader stepper and key editor; sliders found bad, B2 sent to H8 |
| 12-10 16:07–18:44 | H6 | Filters, selection bar, three-state Genres/Tags; three facet-menu requests |
| 12-10 18:44–19:16 | H7 motion, (c) | Animations tab, (J) fixes, closed "on the measurement" |

## 2. The owner's corrections and frustrations

*Comparison and showing method*
- 3f7c85e7 18:26: "would it be better to just check in http://127.0.0.1:5180/? … it might just be easier for you to tell me what to compare there". Agreed, then **lost across /clear**:
- d587cfa5 19:36: "Didn't we agree that you'd just tell me what to check in the comparision site … instead of giving me screenshots?" This led to a house-rules note in § Next ("a look … asked … in the comparison page, not as pictures").
- 453e1096 17:04–17:06: "does the comparing tool run?" / "I meant the local server where I can actually see it" / "thats not what I meant, we had a live comparing page where you can switch between the old and new version". The session didn't know the Old/New page. DEVELOPMENT then defined "the comparing page" (`d90bc63`).
- 453e1096 17:11: "the alt+x swithch doesn't work". Cause: compare.mjs works only at 127.0.0.1 and does nothing silently at localhost. This became a house-rules/tool note (`0497e96`).
- 526763bf 18:59: "why is there a "/" randomly in top-prototype-bar". The compare tool's readout had no label.

*Faults the owner found that the checks missed*
- 726b51c0 18:37: a pasted fix (from a house-style session) for the bell's "+N" badge wrapping to a second row. The bell had been checked and shown. This happened again at 57658d74 20:01: a pasted fix for the bell panel collapsing to 0 wide as it closes, plus house-style's new `closing-layout.mjs`.
- d587cfa5 19:36: "why is there such a blue highlight around the searchbar? that wasn't the case in the kit". An old Manhwara rule was overriding the kit's ring (`e7dfb80`).
- a79d328a 19:54: "the scroll bar is there with 6 recent entries". Recent was cut to 5.
- d18e020a 19:53: "pressing enter with a search doesn't do anything but lose focus". A race with the popup's foot row; fixed.
- 453e1096 17:11: "the "Pause all" button also doesn't seem to be achored to the right side anymore". The kit doesn't allow it, so it went to a kit session.
- 6702fbe8 21:29: "The sliders look small and bad". This led to the B2 request for H8.

*The branch*
- 04f220f5 20:23–20:26: "wait, did you mean that you wanted to replace the view completely…"; "Didn't we plan to have three different "looks" like in the Library? Wasn't that also built like that in the HOuse-Kit branch … Did you just completely ignore that branch?"; "yea, always compare to that branch, and if you are unsure, ask". Effect: work held (`e17a17f`); Search page and Library redone from the branch, Downloads re-compared; a house-rules note (`a7d910a`). Fact: the opening plan named the branch only "as the model for the bridge" (code), not as agreed screen designs (STATUS at `1c01788`), and the owner's "go" approved that framing.

*Kit-or-project boundary*
- 19e2b9b4 17:37: "are you sure about that? pretty sure the kit uses the plan field's shap itself in the Shell pattern". Claude had misread the rule. At 18:03 the owner reworded the request as a Shape pick.
- cfa137b6 01:24: "is that really something the Kit doesn't allow? Can't a a project freely decide things like the width…" → 01:28 "then just go with the kit's".
- 9991901f 23:36: "wouldn't that be a kit change you cannot do yourself?" (Claude had proposed a local slider exception). 15:42: "you sure that that needs a house-style request?" 15:47: a pasted correction: "Don't build it in the panel now: house-style takes it into H8 … the fault is in the kit itself."
- b8423c32 18:13: "Is the description forced?"

*Design quality ("think first")*
- 8bc6141d 14:42: "Just actually think about it and make it clean and user-friendly" (themes).
- 0571b06a 15:44: "ehh not sure if I like the Theme menu like that … think it through and do research to make a actually good one". This caused a redesign (dialog, on branch `theme-dialog`).
- 938bc250 16:26: "better, but still not perfect … if it doesn't, don't create it yourself but report back". The ⋮/new card/reorder went to H8; the owner refined the request by paste at 07:42.
- 938bc250 07:44: "go, make it clean and user-friendly, do research forst" (login). 00e81df1 08:26: "actually think about how to make it clean and user friendly, do research and thinking first" (shelves).
- e3c435d2 08:11: "why is the gap between email and password so big". This led to a local fix and a kit request.
- e16e8982 08:57–08:59: "lets remove "Arrange shelves" after all … these are only questions" / "answer the questions I just asked in the next session". Claude had handed over without answering.
- 60384744 09:07: "Pretty sure the Kit has rules for ordering behaviour … and also a order.js, did you look at that/use it? … Think and research first and make a proposal before applying fixes/changes". This led to ↑↓ buttons, a kit request, and the cursor-flicker prompt for house-style.
- 9991901f 15:33: "why would you pick B? it's not clean that the text isn't at the end".
- b8423c32 18:11: "Looks shit and the description isn't necessary in the first place. Descriptions should only exist when actually needed…". This led to a local departure and a kit request; 18:22: "why did you decide to make the tags menu a search? and the gaps at the sides … look kinda weird", which led to two more requests, both marked "it should talk to me first" (20fb5b0a 18:42).
- 04f220f5 20:21: Claude listed "Three things you asked for loosely that I decided myself" for the cards.

*Fatigue and handing back*
- 0eb464c3 15:49: "your decision". c3aae096 19:00: "make the fixes if you think you should". 874a42c8 19:13: "if you are absolutely sure, then there is no need for me to check". Round 60 later turned this into a house-rules note: what the session can check is never given to the owner as a test.
- d0f1e593 22:13 and b8423c32 16:58: servers killed by memory pressure. 19:18: "stop the shell"; 12-10 15:29 and 18:08: "start the page" / "start it".

## 3. Owner time and attention

Fact: 160 owner turns in the file, **75 of them a bare "go"**, most just to restart after `/clear`. Of the roughly 85 substantive turns:
- **Taste questions (fit for the owner):** blur, Recent count, search shape, row vs cards, covers size, theme editor (3 rounds), shelves, login gap, sliders A–D/B/B2, Animations tab place, Tags in three states, Proton Pass in Brave.
- **Questions that should not have reached the owner:**
  - "Should I fix both problems?" (19:27).
  - "which of 2–8 to keep as the kit's" (E1, where the rule is the kit copied as is). The owner said "sounds good".
  - "is it a kit limit?", answered by the owner four times (shape, top-bar width, Pause all, sliders). Claude got it wrong twice.
  - Confirming (a) and (b1), asked at least six times and never done; parked in *Waiting checks*.
  - Restarting servers.
- **Owner as courier:** four pasted house-style prompts (bell badge, bell close, theme request, B2) and one prompt the owner asked Claude to write for house-style (09:21, flicker).

## 4. Method

- **What was done:** Old dist saved first. compare.mjs Old/New at 1400/1100, and a live Alt+X page for the owner. Because compare.mjs pairs DOM pieces in order, it "stops matching at the first piece" on a rebuilt page (17:05, 10–12 % differ). So each screen got its own `carry-*.mjs` that finds parts by name and runs actions. After the branch lesson, a second baseline: `carry-*-branch.mjs` / port 5190. One screen at a time, each step with a plan, then build, check and show.
- **What it caught:**
  - row heights (72.6 vs 67) and wrapping columns;
  - a page error;
  - the kit's motion switched off by an own timing variable;
  - a clipped menu and lost focus;
  - the scrollbar;
  - the 1 px label;
  - the tick cost (89 ms vs 6.5);
  - the press blocked by `.hk-row-end-swap`;
  - the Win key in `keyOf`;
  - the localhost Alt+X.
- **What it structurally could not catch:**
  - The checks ask "did this screen change from Old/branch?", not "is every behaviour drawn by the kit?". A screen keeping its own Popover/ContextMenu/Esc/Scrollbar/Segmented/dialog/empty note/Undo looks the same, so it passes ("carry-reader.mjs 0 differ", "carry-sync 0 differ").
  - Old as the reference *legitimises old faults*. At 19:03, "focus jumps to the top … The old build does this too, so it isn't new", and it was deferred to the keyboard/focus Round. Those are exactly the reader keys/focus faults the re-audit found.
  - Steps were per screen, never per kit part or per rule, so shared layers (menus, Esc order, dialogs, notices) were never a step of their own.
  - Kit defaults were the target, so the kit's own bad looks (facet line, slider slot, field gap) passed until the owner saw them.

## 5. Handovers and churn

Fact: 65 session headers on this device, median about 10 minutes. 41 of 65 closing messages give context size as the reason. Others ended because of a usage limit (841b6558, 405aafa3 5-hour, 1910c48a), a waiting question, or the end of a step.
- **Plan, build, check and show are often split across sessions.** At 3112d479, 272aefc8, 938bc250 07:47 and cacb61c6, a "go" was recorded and nothing built ("The context has reached 108k" after a 6-minute plan-only session).
- **The fixed boot cost looks large (my reading).** Several sessions hit the limit within 6–10 minutes.
- **Agreements were lost at /clear:** the screenshots agreement, the meaning of "comparing page", and the branch. § Now was trimmed to its 80-line limit ("I cut its notes on the finished steps down to one line each", 09:00).
- 62 of the 169 commits are STATUS-only.

## 6. What went well

- **Nothing was lost:** every handover was committed and pushed, the next session always picked up, and § Done keeps each step with its commit and check.
- **Measurement before change:**
  - the blue ring traced to one old rule;
  - Alt+X measured at both addresses;
  - Enter's race measured (0 vs 1.5 s);
  - the tick cost profiled;
  - the sliders read against Old and the kit.
- **The branch recovery was quick** (12-03 20:24 → 12-04 02:27: Search and Library from the branch).
- **Restraint on kit changes:** the theme ⋮, sliders and facet menu were filed for house-style, not forked. The owner endorsed this ("don't create it yourself but report back").
- **Research-backed redesigns converged:** the login dialog first time; shelves and themes after one or two rounds. The slider-variants comparison page let the owner decide in minutes.
- **Plans came with alternatives and a recommendation** every time. Most were taken with one "go".

## 7. To house-style during the carry

About 25 *For the house interface* entries and 4 *For the house rules* entries raised in Round 53 (§ Next).
- **Real kit faults:**
  - `.hk-row-end-swap` swallowed Mark read's press;
  - `keyOf` had no Win guard;
  - the stepper's search ignores "chapter", leaks `change` and folds on Esc wherever focus is;
  - a slider with no default keeps the reset room;
  - types missing in `elements.d.ts` (`hk-number icon`, hk-status placeholder);
  - `picks.js` marks only the kit's own rows;
  - fades on pick-all scale with list length;
  - an address written in an open layer is lost on Back;
  - compare.mjs works only at 127.0.0.1;
  - the opens-here sign rule.
- **Gaps and wishes:**
  - places.js (visit state, 4 s settle);
  - search Shape pick;
  - Pause all placement;
  - field gap in dialogs;
  - group-head end slot;
  - ↑↓ order buttons;
  - cursor flicker;
  - preset editor / ⋮ per card;
  - password eye;
  - card with links;
  - faint unticked boxes;
  - three facet-menu items;
  - slider B2.
- **House rules:**
  - read agreed branches before building;
  - ask the owner to look in the comparison page, not at pictures;
  - fix the whole, not the hole;
  - compare.mjs address.

## 8. Root causes (my reading, each tied to fact)

1. **The carry was defined as visual parity per screen, not as kit adoption per part or rule.** *Fact:* the brief says "Compare each screen … show me every break"; step (b) lists screens; the checks report "0 differ". *Reading:* own components that drew the same thing survived by design, and Old-parity excused old focus faults. Rounds 63 and 12-12 found what this frame could not see. *Change:* add a carry step "every own part and listener replaced or named as a departure" (a grep- or inventory-based check), and a rule-by-rule pass before closing.
2. **Agreed design context lived outside the handover chain.** *Fact:* the branch was framed as a code model; the screenshots and comparing-page agreements were lost after /clear; § Now was squeezed to 80 lines. *Change:* the carry brief and KIT.md step 5 list every agreed artefact (branches, prototypes, reviews), and the session reads them before step (b).
3. **Session grain too fine for the boot cost.** *Fact:* 65 sessions, 75 bare "go"s, plan-only sessions at 108k. *Reading:* each session re-reads large documents and spends its budget before building, so plan, build, check and show become four handovers, each a chance to lose context. *Change:* a slimmer start-of-session read for carries, and a plan agreed together with its build in one session.
4. **The kit/project boundary was unclear to the session.** *Fact:* Claude was wrong on the shape rule and on the slider exception; the owner asked whether something was a kit limit four times; house-style prompts had to correct course. *Change:* KIT.md gives a short decision table (kit fault, kit option, departure, project's own) with examples from this carry.
5. **The first-pass design bar was below the owner's, and the kit's defaults were untested in real use.** *Fact:* "think it through and do research" was said five times; the themes took three rounds; the facet line, slider slot and field gap are kit defaults. *Reading:* the first carry was the kit's first real-world test, so the owner's eye became the test. *Change:* research and an alternatives page before building any new UI; a kit "looks" review before a carry.
6. **The owner was used as a verifier for checkable things, and owner-only checks were left open.** *Fact:* (a) and (b1) were never confirmed; the bell was OK'd with the badge wrap missed; "if you are absolutely sure…" became a Round 60 rule. *Change:* the session closes what it can measure, and asks the owner only for taste and device-only checks, each once, at a fixed point.
