> Carrying the house interface into a project: every carry, one tag on or from H0. Start a
> session in the project and paste this; a session sent here by rule 14 or by the
> start-of-session check follows it the same way, read whole before its first step.

---

Carry the house interface into this project following `C:\Coding\house-style\CARRY.md` exactly.
A carry moves the manifest's `**House interface:** up to H<m>` line to a later tag `H<n>`, and
the kit copy with it; nothing else moves either. A large or first carry changes no screen before
the owner has heard its size and said go. The project's pre-commit refuses the line's move unless
`docs/carry-H<n>.md` holds its close (Step 6). `../../house-style` is house-style beside the
project (house-style's README, *The folders*).

**Step 1 — Where things stand.** Read `STATUS.md § Now`: when something other than this carry is
*In flight*, or the kit's folder holds uncommitted changes, stop and ask the owner. The project is
at `H<m>`, its manifest's line; `H<n>` is house-style's latest tag (`git -C ../../house-style tag
--list 'H*' --sort=-v:refname`) unless the owner names one, and house-style's kit is as at it
(`git -C ../../house-style diff --quiet H<n> -- kit/web`; else ask: it holds kit work past the
tag). Read `../../house-style/interface/INTERFACE.md` *Changes* `H<m+1>` to `H<n>` whole and the
rules they name; from H0, the whole file.

**Step 2 — The record.** `docs/carry-H<n>.md`, committed in the project, holds the carry from its
brief to its close, and every agreement goes into it when it is made, never into a session alone.
Its head is the brief: written by house-style (`KIT.md` Step 5, the project's § Next entry *Bring
the interface up to H<n>* pointing there), it stands as written; otherwise this session writes it
first, from the template below, never improvised.

**Step 3 — The copy alone, measured.** `bash ../../house-style/kit/copy-kit.sh <the kit's
folder>`, the screens adapted where the change altered how a part is called and the adaptation is
mechanical, then the project's build and its test command; their numbers go into the record under
`## The copy alone`. They give the carry's size, written into the brief:
- **Small:** green, and every adaptation mechanical. The copy stays; then Steps 6 and 8, the
  owner told the size, not waited for.
- **Large:** red, or an adaptation that is not mechanical, in a project already on the kit. The
  copy is undone; Steps 4 to 8. It lands with the first step that makes it green, never alone.
- **First:** from H0, or when the brief says so. The copy is undone; Steps 4 to 8, a Round of its
  own when the owner chooses.

**Step 4 — The inventory, before any screen** (large and first), under `## Inventory`:
- By part, not by screen: each own component, CSS family, icon set and own key or layer listener
  (`node ../../house-style/tools/own-parts.mjs` and a grep), beside the kit part it becomes or a
  named departure: the project's own part (*How it changes* 1 of `INTERFACE.md`) or a request.
- Every agreed design outside main (branches, prototypes, reviews) re-decided: carried, or dropped
  on the owner's word.
- Every promise tied to the carry (§ Next, the manifest), and every check that reads a carried
  screen, each with the screen it moves or retires with.
- Its size: screens, parts, an estimate in sessions, told to the owner before their go.

**Step 5 — Screen by screen** (large and first). The kit is copied at `H<n>` word for word; a
departure is a named rule in the project's own CSS, never an edit to the copy. Old beside New
(`node ../../house-style/tools/compare.mjs <old> <new> --proto`, Old built from main before the
carry; at 1400 and 1100, Android on the emulator; against an agreed prototype too, where the
project has one). Each break is sorted: one a measurement or a rule settles, the session settles
and reports; only taste goes to the owner, on the comparing page, as what to look at, gathered
for the closing list. A session takes one screen whole (plan, build, check, show).

**Step 6 — Done is three passes**, their numbers under `## Close` in the record, which the
project's pre-commit reads: a line for each, its numbers on the line itself.

```markdown
## Close
- **Likeness:** <screens compared Old beside New>, <breaks found>, <settled>, <put to the owner>
- **By part:** <left to the part check>, <project checks rerun>, <finding nothing>; <build, tests>
- **By rule:** <rules read>, <faults found and mended>; <bundle and a reload, Old → New>
- **Not checked:** <what, and why>
```

(a) **Likeness:** screens against Old (or the prototype). (b) **By part:** a check in the project,
written from the inventory and kept, failing where the project still draws what the inventory
gave to the kit (class names, components, listeners); every project check rerun, one that finds
nothing failing; the build and the test command. (c) **By rule:** `INTERFACE.md` read rule by rule
against the code, keyboard, states, locale and motion included; a timing budget against Old
(bundle size, a reload). A small carry's passes cover what `H<m+1>`–`H<n>` changed — the screens
that use its parts, the rules it changed, the part check an earlier carry left; a large or first
carry's, every screen and every rule. The owner's looks on the real target are asked once, as one
list: the named check *H<n> on the real target: <what changed, or the carry>* in § Next.

**Step 7 — Its kit requests have an edge.** Written in § Next by *How it changes* 1, the closest
part used meanwhile, they gather into one kit item answered and gated when the carry closes (or at
a midpoint the record names), not fed into whatever tag is open. House-style reads them by
`check-shared.sh`; the owner relays one only for haste.

**Step 8 — Close.** One commit, in the project's own style, through its hooks, then pushed: the
manifest's line at `H<n>` and its *Own parts & reusable code* current, the kit copy and its stamp,
the record's close, the answered requests and *Bring the interface up to H<n>* out of § Next, the
named check in; the message gives the passes' numbers and the build and test run. Then `bash
../../house-style/check-shared.sh`: the project shows `H<n>`, every copy unedited. Report in a few
lines: the size, the passes' numbers, what was not checked, the owner's list of looks. From then
on the project takes each later tag by this file at its next Round that works on its interface,
so no second gap opens.

The brief's template, its `<…>` filled in by whoever writes it (Step 2):

```markdown
# The carry onto the house interface at H<n> (house-style `CARRY.md`)

From H<m> to H<n>: what each tag adds is `interface/INTERFACE.md` *Changes* H<m+1>–H<n>.
- **Size:** <small, large or first: Step 3>
- **Own parts** (`own-parts.mjs`), with the kit part each likely becomes: <…>
- **Designs outside main**, each re-decided in the inventory: <branches, prototypes, reviews>
- **Open requests and earlier gaps:** <…>
- **Old:** <how main is built before the carry, and where it is served from>
- **Order:** `CARRY.md` Steps 3 to 8: the copy measured; the inventory and its size told before
  the go; a screen per session; requests by Step 7; the owner asked for taste and the closing
  list only.
- **Done:** `## Close` with the three passes' numbers and what was not checked (Step 6), the
  manifest's `**House interface:**` line at H<n>, and *H<n> on the real target: …* in § Next.

## The copy alone

## Inventory

## Close
```
