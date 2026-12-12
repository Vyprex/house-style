# How house-style prepared Manhwara's first kit carry (before 12-02)

Sources: hs-before.txt (read in full); the full transcripts of house-style sessions ed672a87, ee0e33fb, 830de29c, f9157965, 26100563, 9f5eee4a and 1fef9171; `git log --follow -p KIT.md`; INTERFACE.md and STATUS.md at a09f0eb (the H7 tag); reviews/h5-2026-11-18/manhwara/README.md; reviews/whole-2026-11-28/step1.md; Manhwara d8e3383 and 227cfd9. Transcript times are UTC. Git times are local (UTC+1).

## 1. What a carry was, on paper, at 12-02

**KIT.md Step 5** says a carry copies the kit at H<n> "word for word", adapts screens only "where … the adaptation is mechanical", then runs build and tests. Green: the manifest line moves, the answered requests close, and the named check *H<n> on the real target* is added. Red, or a non-mechanical adaptation: "undo the copy, leave the project at its number, and give it the entry *Bring the interface up to H<n>*". INTERFACE.md *How it changes* 3 says the same, and adds that such an entry is "done as a Round when the owner chooses".

**History.** Step 5 was written on 11-05 (b9484ec) as a carry into every project. On 11-12 (9e7f17a) it became a carry into "the project that asked". On 12-01 (b7fcca8) it gained sub-step 4, the back-migration note. Apart from small wording changes (5e208b9), its core never changed. Steps 2–3 got richer over the same period (3d65faf, b36de9b, 7119225).

**A first carry from H0:** none of the documents covered it. KIT.md only provides the exit (*Bring the interface up to H<n>*); no document says how that Round is done. The closest text sits in STATUS § Next, *A project onto the kit*, and it is written for Sonora, Prospera and the others: prototype first, then each screen "shown before and after (1400 and 1100)". For Manhwara, § Next still said "take each H<n> as it is tagged … (copy, build, manifest line) … then merges `house-kit` (32 commits, clean on 2026-11-12)".

Evidence that the gap mattered (fact): at 830de29c 11-24 07:46 Claude said the house-style session does the carry "as Step 5 of KIT.md" and recommended doing it now. Fifteen minutes later a fresh session (ee0e33fb 07:54) found: "Manhwara's interface is still at H0 … this isn't copying one change … it can't be done mechanically". The carry was then deferred as a Manhwara Round.

## 2. What house-style knew about Manhwara

- **Own parts.** Manhwara ran its own `web/src/kit/` (14 files at 4caff41: controls, menu, picks.ts, scrollbar, shell, shelf, status, theme…). On 12-01 its manifest gained *Own parts & reusable code*, 12 bullets (227cfd9). On 11-27 (f9157965 17:27) a session mapped "Manhwara's own parts onto the house kit's" and found five gaps (sharp banner, full-screen note, "from Asura" pill, tags' look, reader comments), plus one risk: its new list part against `picks.js` `[data-pick]`. Only the gap list was written down. On 12-02 (de82510) it was declared stale and replaced by a "re-audit fresh" after the carry, which became H8.
- **The house-kit branch.** House-style knew about it, from several places:
  - STATUS § Next said "merges `house-kit` (32 commits …)".
  - Claude at 9f5eee4a 11-21 15:59: "Its session merges `house-kit`, copies the kit at H5".
  - ee0e33fb 11-24 07:54: "511 commits behind `main`".
  - House-style itself wrote into Manhwara's § Next "`house-kit` (32 commits on H2's kit, 511 behind `main`) merged and its copy brought to H5" (d8e3383).

  Nobody re-weighed whether merging a branch that far behind still made sense. The 12-02 brief does not mention the branch. House-style's own measure scripts still drove the branch (fixed 12-03, c256eb9).
- **H5's "At the carry" 1–5** (reviews/h5-2026-11-18/manhwara/) was thorough: `patterns.css`, `options.js`, recipes, `checks.mjs` and 26 faults, plus five steps with exact lines ("`SeriesPage.tsx` 129–131").
- **Requests.** House-style knew the reader loading state (answered by H7's page waiting) and the open *Movement* section (still open).

## 3. The brief: who wrote it and how

**Who and how.** Claude wrote it in house-style session **ed672a87**. The same session tagged H7 at 17:22 UTC (a09f0eb, "on its gates, no whole run") and prepared Agora's folder. The owner asked at 17:25: "Does Manhwara need a prompt containing more information, or is telling it tstart the House kit carry enough? 2: Give me a small prompt for that". Claude answered "Almost" enough and named three gaps: target H7, `compare.mjs` needs an Old copy, and the picks.js check. At 17:29 it gave the final brief, which added two lines: the "At the carry" pointer and the manifest line moving to H7. The session also advised Claude Code over agy: "The carry is the riskiest work in the queue."

**What it included:** H7 as the target, with INTERFACE.md *Changes* H3–H7 as "what each adds". Old `web/dist` plus `compare.mjs --proto` at 1400 and 1100, with "show me every break before fixing it". The list part against picks.js. *At the carry* 1–5. The manifest line moved to H7, after which the held Rounds resume.

**What it left out (fact):**
- an inventory of `web/src/kit/` mapped onto kit parts;
- the house-kit branch;
- a rule-by-rule check against INTERFACE.md. It is implied only through § Next's "every screen checked against the house interface's rules".
- the *H7 on the real target* check and any definition of done beyond the manifest line;
- the 11-27 gaps and how to treat them. Claude had warned at 17:29 that day: "each one shows up as a break from the kit's rules at the carry".
- an order of screens;
- any estimate of size or time;
- any triage of which breaks need the owner's eyes and which a measurement can settle.

It also pointed at a § Next entry written on 11-24 that still said "up to H5".

## 4. The owner's words

- 9f5eee4a 11-21 15:58: "wasn't the plan for Manhwara to rebuild itself with the Kits parts after H5? Is that even possible? I am sure Manhwara has many things that cannot be represented with the Patterns that currently exist, no?"
- 9f5eee4a 11-21 16:35: "the goal from the start was for the Projects still have the freedom to build their layout in a way where it is good for them"
- 3fe142cb 11-21 16:54: "every Project to only use parts from the kit, use patterns from the Kit when it fits and else create their own patterns that are saved in the project"
- 830de29c 11-24 07:46: "wait, does a House-Style repo session do the carry or the project itself?"
- 060111c8 11-25 20:12: "I do not think that me checking these kind of things is the right call, it's way better for you to just meassure"
- 060111c8 11-25 20:28: "Manhwara isn't ready yet anywaays, wouldn't it be smarter to continue with Kit work before doing that?"
- f9157965 11-27 17:34: "then we do this again and more thoroghly and decide how to best implement everything, of course we should not copy blindly"
- d2dd22e1 11-28 14:20: "I used the house-style without the house-interface for a long time, because you didn't 'think' or 'tell' me"
- 4a9b420b 11-28 16:04: "now we might make the mistake of stalling the house-interface with this work"
- ed672a87 12-02 17:25: "Give me a small prompt for that"

## 5. What was prepared well

- **`tools/compare.mjs`** (12-01, da4df12 and 7665da1):
  - Old and New are served on separate ports, so storage stays apart.
  - Fixed widths of 1400 and 1100.
  - `--proto`, made for Manhwara's `location.protocol` gate.
  - 40 checks; 7 faults ran, 7 caught, 0 missed.
  - Smoke-tested on Manhwara's `web/dist` ("150-item prototype data … 0 app/runtime errors").
- **H5's Manhwara folder** came with ready checks and faults, and *At the carry* steps tied to exact files.
- **Manhwara's § Next entry** (d8e3383) was a per-screen list of what H3–H5 change, down to the hex values (`#e890a8` → `#f08ad0`).
- **The review before the carry** (step1.md decisions 1 and 6): "The kit holds at H7" gave a fixed target. "Manhwara's health pass … the web suite first" led Manhwara to add a Playwright UI suite across ten screens at 12-02 16:55 (6af57c8), just before the carry.
- **One risk survived from finding to brief:** the 11-27 picks.js `[data-pick]` note.
- **Good timing calls:** the carry waited for Round 19, and Claude Code was chosen over agy.

## 6. Interpretation: gaps in preparation

1. **No procedure for a first carry** (fact: KIT.md's Step 5 core is unchanged since 11-05, and *Bring the interface up to H<n>* has no how-to. Reading: house-style designed for small increments, and the one real migration fell into the gap.) The 11-24 flip from "carry now via Step 5" to "can't be done mechanically" shows it.
2. **The carry grew without anyone sizing it.**
   - Fact: the 11-13 plan had Manhwara take each H<n> as tagged. Instead H3–H7 piled up. step1.md: "The kit is three weeks and five tags ahead of the one project on it … H1–H7 have not reached any app."
   - Fact: whole runs got estimates to the hour ("1472 faults, about 6½ hours"), but the carry never got one.
   - Fact: at 86892a69 11-24 11:40 Claude described the bigger carry as one with costs that "are small".
   - Reading: the 11-24 07:58 option "Build nothing until Manhwara's carry proves H3–H5 in the real app", turned down as "nothing gets done here", was the cheaper path in hindsight.
3. **The decisions came after the carry, not before.**
   - Fact: the owner asked for a thorough pass before the carry ("not copy blindly", 11-27). On 12-02 (de82510) it became a re-audit after the carry.
   - Reading: Manhwara was moving fast (Rounds 44–52 on 12-01 and 12-02), so a re-audit after is defensible. But the carry session met the known gaps with no rule for them.
4. **The brief was improvised and small.**
   - Fact: Claude wrote it on request at the end of a session that was mainly about the H7 tag and Agora, and it fit in four bullets.
   - Reading: it leaned on a stale 11-24 § Next entry. That entry includes the house-kit merge, which nobody re-decided. The brief had no inventory, no definition of done and no named-check step.
5. **The owner's time was not planned.**
   - Fact: the brief says "show me every break before fixing it". The owner had said on 11-25 that measuring beats their checking. At 1fef9171 12-02 15:20 Claude noted "The real limit is your time, not the kit", with Agora running at the same time.
   - Reading: there was no split between breaks a measurement settles and breaks that need the owner's eyes.

Minor (fact): "carry" meant both the rules carry and the kit carry. The owner asked at 4a9b420b 11-28 15:49: "so the carry still needs to be done and the changes were only made in the house-style?"
