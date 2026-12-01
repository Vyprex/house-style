> Writing or revising the spec a new project is built from. Start a session in the folder the
> spec belongs in (`C:\Coding\Specs` for a draft, or the new project's folder), and paste this
> after one of:
>
> - **New:** a short description of the project, in your own words.
> - **Revise:** "Revise `<path to the spec>`."

---

Write — or revise — the spec for this project, following `C:\Coding\house-style\WRITE_SPEC.md`
exactly. Its steps are fixed; do not skip one or reorder them.

**Step 0 — The lesson check.** Run *The check* in `C:\Coding\house-style\LESSONS.md` and act
on it before anything else.

**Step 1 — Read the template, not other specs.** Read `C:\Coding\house-style\templates\SPEC.md`
in full: its sections, its order, the destination each section has, its writing rules and its
examples. It is the model for structure and style. Do not read the specs of other projects;
what they taught is already in the template. When revising, read the given spec in full too
and keep every decision and reason in it unless the owner changes it.

**Step 2 — Interview.** Ask the owner everything the spec needs, in batches of a few related
questions at a time, section by section in the template's order — purpose and principles
first, then the key decisions, then each area of behaviour, then failure behaviour, the
interface if there is one (read `interface/INTERFACE.md` and run
`node C:\Coding\house-style\tools\own-parts.mjs` first: the spec names only what the
project adds to the house interface, notes anything another project already owns so it can
be promoted rather than rebuilt, and gives any departure with its reason), non-goals and the
build order. Offer concrete options with a
recommendation where one exists, and say what each choice costs. Ask about precedence wherever
two features act on the same thing, and about every number: is it a limit or a goal? Whatever
the owner will judge by taste — a list of categories, presets, names, a default layout — is
asked for in full, or offered as a written proposal for the owner to correct, never left for
the build to invent. Ask where each part is checked when the real target cannot be risked (the
owner's only data, their own system), and what the tests may be made of. Continue until every
section can be filled. Never invent an answer: what the owner leaves open becomes
an Open Question. When revising, ask only about what is missing, contradictory or out of date.

**Step 3 — Check what can be checked.** Verify the technical assumptions the spec rests on —
that an interface or API exists and does what is assumed, platform limits, licences of
anything to be used, realistic performance figures, and the published usage policy and quotas
of every outside service, against one realistic load of what the project will ask of it — by
research, citing what settled each.
What cannot be settled goes into Open Questions with the Build Order part that needs it. Tell
the owner plainly when an assumption turns out wrong, and ask before changing a decision
because of it.

**Step 4 — Write.** Write the spec in the template's structure: the core sections with their
names and in their order, the domain sections in the marked slot, every HTML guidance comment
removed. Follow the template's writing rules: a reason for every decision, a rejected
alternative where re-trying it is the likely mistake, limits and goals told apart, behaviour
rather than implementation, nothing bound to one device.

**Step 5 — Review it as its reader will.** The spec is read by an agent that implements it
literally and fills every gap with a guess it does not report. Go through it section by
section and look for:

1. **Contradictions** — two rules that cannot both hold (check the arithmetic of every pair of
   thresholds).
2. **Impossible or unmeasured numbers** — hard limits nobody has measured; make them goals, or
   say how they are measured.
3. **Rules wrong when taken literally** — "identified by X", "always wins", "never changes":
   name the cases where the literal reading breaks and say what happens there.
4. **Missing precedence** — features acting on the same thing with no rule for which wins.
5. **Missing behaviour** — what happens on failure, on restart, on the first run, with no data,
   with a great deal of data.
6. **Dependencies on the order of building** — a part that needs something a later part
   builds.
7. **Names and device-bound details** — a name (the spec says "the owner"), own devices,
   accounts, paths; the documents made from it carry none (rule 4).
8. **Scattered open points** — every "to be verified" in the text has an entry in Open
   Questions.
9. **Taste left to the build** — a list, a set of presets, names or defaults the owner will
   judge, mentioned but not written out.
10. **Checks that risk the only copy** — a Build Order check on the real target that could
    cost the owner's data or system, with no stand-in named.

Fix what can be fixed without a decision. Bring the rest to the owner as numbered questions,
each with a recommendation, and apply the answers.

**Step 6 — Hand over.** Save the spec as `SPEC.md` (or under the name the owner gives). Report
in a few lines what the spec now fixes, which Open Questions remain, and anything from Step 3
that changed an assumption. The spec is finished when the owner says so.
