# Batch H7, D10's motion pass — the survey

**The batch** (STATUS § Now; the owner's *sure*, 11-24, on doing it before Manhwara's carry, so
its Round 2 takes H3–H7 in one): chikari's D10 as the owner widened it (`reviews/chikari-2026-11-18`,
*Your answers*): the sliding pill, and motion wherever else it looks good, built as central
animation options every project can use. With it Manhwara's request (its `STATUS.md § Next`): a
short loading state for the reader. And the owner's answer of 11-24: the system's *reduce motion*
starts *Animations* at Off, the person can turn it back on. This file is step 1: where motion is
missing, put to the owner in words; the looks of what is taken are drawn next as variants
(`taste.html`), nothing built before the owner's word.

## What bounds it: Manhwara's movement rules

Round 19's rules are agreed (Manhwara's `PROJECT_MANIFEST.md`, *Movement*). They judge how fast a
screen answers, not how it animates, but four of them bound what the kit may move:

1. **A click is answered within 50 ms, complete.** No motion may hold a screen back: a change of
   screen is complete at once, and anything that moves plays over what is already there.
2. **No frame held over 34 ms.** Only what the browser moves cheaply: `opacity`, `transform`,
   `translate`, `scale`. Nothing that lays the page out again each frame (`height`, `width`,
   `top`) on anything long.
4. **Idle is quiet.** Nothing loops when nothing is happening; a loading pulse runs only while
   loading.
8. **One place for every number.** The kit's timings stay its tokens (`--motion-quick` 120,
   `--motion` 240, `--motion-slow` 400, `--motion-close` 90, `--ease`) in `kit.css`; Manhwara's
   `web/src/movement/` reads them, never a second copy.

## What moves now

Hover and press colours (240); the switch's knob slides; menus and panels open in a fade and a
rise of 4 (120) and close in a fade (90); a dialog fades and grows (240); the tooltip, the message
and the selection bar fade in (120); progress bars and rings run (400); rows make way while one
is dragged (120); a row's chevron turns (120); the scrollbar's handle widens. The *Animations*
setting scales every duration (Off / Fast / Normal / Slow) and can switch off a kind — but the
kit names no kinds: each app was to name its own.

## Where it snaps — and the recommendation for each

**A. Markers that jump** — one *slides* kind:

1. **A row of pills**: the chosen ground jumps to the pill pressed. *Slide it* (D10's own
   origin): one marker under the row, sliding in 240, its width following pills of their own
   widths. Separate pills (`hk-apart`) keep their fade.
2. **The rail and upright tabs**: the lit block jumps to the new place. *Slide it the same way.*
   The screen itself changes at once (rule 1); only the marker travels.

**B. Things that appear at once** — one *fades* kind:

3. **A dialog closing** vanishes, while it opens in a fade. *Close it in 90, as a menu does
   (H6).*
4. **A tick box**: the tick appears at once. *The tick grows in from 0.6 in 120.*
5. **A setting's reset arrow**: appears at once. *Fades in 120* (its room is kept already).
6. **A field's error line**: appears at once. *Fades in 120* (its room is kept already).
7. **The notice bar**: appears at once. *Fades in and slides down 4 in 120.*
8. **A cycle button**: its icon swaps at once. *A quick cross-fade in 120.*

**C. Things that open** — one *unfolds* kind:

9. **A row's sub-rows**, **a long text, folded**, **tags' *Show N more***: open at once while the
   chevron turns. Two ways, a matter of taste (variants): *a fade and a drop of 4 in 240*, what
   opens taking its room at once (cheap, rule 2 safe); or *a true unfold* (its height growing in
   240), smoother but laying the page out each frame — safe on a short fold, not on a long list.
   Recommended: the fade, kept to what opens; the unfold only where it is short (the long text).

**D. Waiting** — one *loading* kind, and Manhwara's request:

10. **The placeholder** (`.hk-waiting`) is a still block. Three ways (variants): *still* (now), *a
    slow pulse* of its surface (1.6 s, while loading only), *a shimmer* passing over it. And
    **it shows only after 300 ms**, so a fast load shows nothing at all. Recommended: the pulse.
11. **The reader's loading state** (Manhwara's): a chapter opened cold shows a plain blank until
    its pages' sizes come. A new kind of placeholder, *a page waiting*: the reader's width, a
    page's usual height, the same pulse, with the chapter's title and *Loading…* on it after 300
    ms. A part's new kind, not a reader of the kit's (the reader stays Manhwara's screen).

## Left out, and why

- **A change of screen** (a cross-fade or slide between places): it would hold the new screen back
  past rule 1's 50 ms. Declined.
- **Rows appearing and leaving** as a search or filter changes them: on a long list each would
  lay the page out per frame (rule 2); chikari has none either. Declined.
- **Pictures fading in as they arrive**: Round 19's one picture part is being built in Manhwara
  now; settled there and brought back as its *For the house interface* entry, not here.
- **A badge popping in, figures counting up**: no project has asked; ornament for its own sake.

## The central options

The kit names its kinds, each one switch under *Animations*: **slides** (A), **fades** (B, with
the menus', dialogs', tooltips' and messages' that move now), **unfolds** (C), **loading** (D).
An app may add its own beside them. Off stops all; the system's *reduce motion* starts the
setting at Off (`theme.js`, `setMotion`), the person's own choice kept over it once made. The
Motion part on `kit.html` gains one switch per kind and a line saying what each moves.

## The owner's answers (11-24)

All four groups taken, A to D, as recommended; the central options as four kit kinds under
*Animations* (slides, fades, unfolds, loading), an app adding its own beside them. Next: the
looks that are a matter of taste drawn as variants in `taste.html` — C's fade or true unfold, D's
still, pulse or shimmer, and the reader's page waiting.

## The owner's picks on `taste.html` (11-24)

1. **The marker's time: 240** (`--motion`). The owner: *"Isn't that just the speed that is
   adjustable?"* — it is: *Animations* scales it, so this sets Normal alone; 120 turned down.
   And: *"something … feels unclean … when you switch away from a tab that had an icon … the icon
   flickers more than just the accent to white"*. Found: the icon had no transition of its own,
   so it snapped from the accent to the tab's colour, still full ink while that faded, then went
   grey. Fixed on the page (the icon's colour and the word's thickening on the marker's time),
   read by `reviews/h7-2026-11-24/tools/icon-fade.mjs`: before, the left icon at 0 ms rgb(242, 242, 242); after, it
   goes from the accent straight to grey. **The kit must do the same**: the icon's colour, the
   word's colour and its thickening all on the marker's time, in pills, tabs and the rail.
2. **What opens: fade and drop** (*"fade and drop"*); the true unfold turned down, the long text
   included.
3. **The placeholder: a shimmer** (*"go with a shimmer"*), not the recommended pulse; still
   turned down. After 300 ms, only while loading.
4. **The reader's page waiting: with the chapter's title** and *Loading…* (*"go with 'With the
   chapter's title'"*); the bare page turned down.
5. **C again, once built as the fade** (the owner, 11-24: *"how hard would it be replace these two
   … with real animations?"*, then *"go with that"* on the recommendation): measure first. A row's
   sub-rows opened with a true unfold (its height growing in 240, a fade with it; closing folds
   back) on a list of about 500 rows, the CPU slowed 4×, its longest frame read. Well under 34 ms:
   both the sub-rows and the long text unfold, closing too. Not: the long text unfolds (nothing
   long below it), the sub-rows keep the fade. The long text's "…" goes at the press.
