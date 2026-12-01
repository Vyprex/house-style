> Changing the house interface and its kit, and carrying the change into the project that asked
> for it. Start a session in `C:\Coding\house-style` and paste this, after what to change
> ("the search field's cross is too small") or nothing, to answer the projects' requests.

---

Change the house interface following `C:\Coding\house-style\KIT.md` exactly. Plan first:
nothing changes before the owner has agreed the change in words, and a look is agreed on
`kit.html`, as variants side by side where it is a matter of taste.

**Step 1 — Where things stand.** Read `STATUS.md § Now` here, if it holds work in flight, then
`interface/INTERFACE.md` in full: its rules, *Declined* and *Changes*. Run
`bash check-shared.sh`: it names every project that takes part, the change it follows and its
open requests.

**Step 2 — The requests.** Run `node tools/own-parts.mjs` to see every project's listed own parts,
patterns and reusable code beside *Declined*. For every project with open requests, read each
entry starting `**For the house interface:**` in its `STATUS.md § Next`, and look at the screen it
names. Put them beside the owner's own ask and group what asks for the same part (or matches
another project's own part).

**Step 3 — Propose.** First sort each piece of a request, or of a batch's item: a part used as
it is, a part's new option or kind, or a new part named for what it is, never for the app's
screen; a pattern only places parts and owns no piece of its own. A measured figure unlike an
existing part's for the same kind of thing is named, then becomes the part's for all or gives
way. Then answer each request by the first case that holds in *How it changes* 2 of
`interface/INTERFACE.md`. For each group: what each project needs, one answer that fits all of
them — in the kit's look, parts, behaviour, screen patterns or checks — and what it changes in
every project that takes part, the ones that did not ask included. Where projects differ in their
own content (which comes first, which stays, how many, its words), the part takes it from the
project's markup with a kit default, checked once, and the configurator shows it as what it is
(an order as rows to move and switch), never as a list of its combinations; how it looks stays
the kit's, by options (*What each part may vary*, the app's own). Or decline it, with the
reason. A change to how a screen calls a part says so: the carry then adapts the screens. Wait
for the owner's word on each.

**Step 4 — Apply in house-style.** Change `interface/INTERFACE.md` and the kit in one commit: the
rule and its reason in the file, the code in `kit/web/` and, once `kit/android/` exists (it
starts with the first Android screen a project needs), for anything Android has, there too in
the same commit, or the reason one form does not need it. Show the result on `kit.html` and,
for Android, on the emulator beside it; the owner agrees it there. Run the
kits' own tests and the house checks on `kit.html`. Add the change to *Changes* as the next
`H<n>` and each declined request to *Declined*. Commit in the house commit style, tag `H<n>`,
push with the tag.

**Step 5 — Carry** (*How it changes* 3). Into the project whose request the change answers (for
the owner's own ask, the project that uses it first), unless its `STATUS.md § Now` has something
*In flight* or it has uncommitted changes to the kit's folder; every other project takes the
latest at its next Round that works on its interface, and nothing is carried into it now:

1. Copy the kit at `H<n>` into its folder, word for word; adapt the screens where the change
   altered how a part is called and the adaptation is mechanical.
2. Run the project's build and its test command. Red, or an adaptation that is not mechanical:
   undo the copy, leave the project at its number, and give it the entry *Bring the interface
   up to H<n>* in § Next with the changes it lacks.
3. Green: move its manifest's `**House interface:**` line to `H<n>`, take the answered requests
   out of its § Next, and add the named check *H<n> on the real target: <what changed>*.
   Commit only those files, in the project's own style, closing with the build and test run,
   through its hooks; then push.
4. When `H<n>` promoted a part, pattern or UI/interaction module from another project's
   `### Own parts & reusable code`, leave that project's code untouched for now and add one note
   in its `STATUS.md § Next` naming the local path replaced at `H<n>` so its next interface Round
   migrates to the kit part and removes the manifest bullet (skip and report if its `STATUS.md`
   has uncommitted changes).

Run `bash check-shared.sh` again: the carried project shows `H<n>`, every copy unedited.

**Step 6 — Report.** In a few lines: what changed and why, what was declined, which project is
at `H<n>` or why it is not, and what the owner checks on its real target.
