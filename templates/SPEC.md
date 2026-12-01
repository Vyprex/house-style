# SPEC: <Working title>

<!--
  What this file is: the specification a new project is built from. It is written before
  the repository exists (WRITE_SPEC.md), and BOOTSTRAP.md distributes it into the five
  working documents and then deletes it. Every core section below therefore corresponds to
  exactly one destination — keep the sections, their names and their order, so the
  distribution needs no mapping of its own:

  | Section                 | Goes to                                                        |
  |-------------------------|----------------------------------------------------------------|
  | 1 Purpose               | README: the one-line description and the scope note            |
  | 1 Principles            | manifest Architecture rules                                    |
  | 2 Key Decisions         | manifest Design decisions; stack rows also the Environment table |
  | 3 Invariants            | manifest Architecture rules; the most easily broken also       |
  |                         | AGENTS.md Project constraints                                  |
  | Domain sections         | STATUS.md § Next, under the Build Order part that builds them  |
  | Failure Behavior        | STATUS.md § Next, with the part that builds each row           |
  | Known Platform Limits   | manifest, a project section of the same name                   |
  | Interface (optional)    | its Rules for every Round → Architecture rules and AGENTS.md   |
  |                         | Project constraints; the concept and the kit → STATUS.md      |
  |                         | § Next with their Build Order parts                            |
  | Extensibility           | manifest Architecture rules                                    |
  | Non-Goals               | manifest, a project section `## Non-goals`                     |
  | Build Order             | STATUS.md § Next, one entry per part; its stand-ins and its    |
  |                         | Test material → DEVELOPMENT.md (Testing practice, and a        |
  |                         | section on trying a change away from the real target)          |
  | Open Questions          | STATUS.md § Now, Open questions                                |
  | Never                   | AGENTS.md Build & run "NEVER" lines and DEVELOPMENT.md         |

  Writing rules — the spec is read by an agent that implements it literally:
  - Every decision carries its reason; a rejected alternative is named with why it lost.
    The reason is what keeps a later session from "simplifying" the decision away.
  - A number is either a limit (the code must hold it) or a goal (measured and reported).
    Say which. A goal nobody has measured is a goal.
  - Features that touch the same thing get a precedence rule (what wins when both apply).
    An agent fills a missing one with a guess and does not say so.
  - A rule must be right when taken literally. "Identified by X" is implemented as exactly
    X; name the cases where X breaks.
  - Anything not yet known is an Open Question with the part that needs the answer — never
    a guess written as fact. Platform claims (an API exists, a limit holds) are verified
    before they are written, or listed as open — among them the published usage limits of
    every outside service, measured against one realistic load.
  - Whatever the owner will judge by taste — a list of categories, presets, names, a default
    layout — is written out in full, or is an Open Question for the owner. An agent left to
    invent it builds something that is rebuilt once the owner sees it.
  - Behaviour, not implementation: what happens and why, not which function does it. The
    stack is a Key Decision; libraries are chosen by the Round that needs them.
  - Nothing bound to one device: the documents made from the spec carry none (rule 4).
    "The owner", never a name; no own device's name, account or path. The owner's setup,
    where it matters, is stated as a kind ("a Bluetooth headset"), not a product.

  Status and version are drafting aids only; the documents made from the spec carry none.
-->

> Status: Draft v<0.1>
> <One line: what this document fixes and what it leaves to the project.>

---

## 1. Purpose

<!-- What the project is, for whom, and the problem it solves — a short paragraph. Then the
     scope boundary worth stating up front (e.g. "everything is local"). -->

### Principles

<!-- The few product-level rules everything else follows, each a line. Example:
- Free, no accounts, no telemetry, fully offline. -->

- <principle>

## 2. Key Decisions

<!-- One row per decision that shapes the whole project: platform, stack, the big
     architectural choices, and what was deliberately not chosen. Example row:
| Output via a virtual cable instead of a custom driver | A virtual device needs a Microsoft-signed kernel driver; the obstacle is organizational. The output is abstracted so a driver can replace it later. | -->

| Decision | Rationale |
|---|---|
| <decision> | <why — and the alternative it beat> |

## 3. Invariants

<!-- Rules every part of the code must keep, whatever is being built — each with its reason.
     These become Architecture rules from the first commit. Example:
- **Mute is never lifted by an error, a crash or a restart.** Mute is a promise; a wrong
  guess must fail toward silence. -->

- **<rule>.** <reason>

<!-- ======================================================================================
     DOMAIN SECTIONS GO HERE, numbered from 4: one section per area of behaviour, in the order
     a reader needs them. Shapes that have worked:
       - per component: **Job**, **Benefit**, **Defaults**, **Must not** (what it must never
         do — the line an agent most needs)
       - a decision table: Situation | Behaviour | Rationale
       - "Why this order" / "Why this way" lists right after a structure
       - a Precedence subsection where several features act on the same thing
     ====================================================================================== -->

## <N>. Failure Behavior

<!-- What happens when things go wrong, and why that and not something else. Example row:
| Processing fails (a model does not load) | Pass the raw signal, prominent notification | Bad sound beats becoming silent without noticing | -->

| Situation | Behavior | Rationale |
|---|---|---|
| <situation> | <behavior> | <why> |

## <N>. Known Platform Limits

<!-- What the platform does not allow, stated as expected behaviour rather than a defect, so
     no Round tries to fix it. Example: "Overlays cannot appear over exclusive-fullscreen
     games; the change itself still applies." -->

- <limit — and what the project does instead>

## <N>. Interface

<!-- Only for a project with screens; delete otherwise. Fixed content — adapt the list of
     screens and the realistic data, keep the three parts:

### The concept
The interface follows the house interface (`house-style/interface/INTERFACE.md`): its look,
which control is for what, the parts every app has. This section names only what the project
adds to it, and any departure with its reason.
Before any interface is built, a clickable prototype covers the whole app: <every screen,
dialog, notification, overlay>. It uses invented data in realistic amounts (<the large and
awkward cases: many entries, long names, several at once>), kept in one place and never the
owner's own, so it is committed like code; visual treatments over media (overlays, blur,
contrast) are judged on a small real sample, not synthetic placeholders. It is made of the house kit's parts, from the
project's copy of the kit, and what the kit lacks is asked for as rule 14 says. It is agreed
with the owner screen by screen, and the agreed prototype is the specification the interface
Rounds build.
Where the interface is a web page (in a browser or a desktop window), the prototype is that
interface, in its own technology: its invented data and its switches in one `proto/` folder
beside the screens, and one place choosing invented or real data, so nothing is built twice.
That same switch gates every mock timer, prototype switcher, and unbacked section or shortcut
so none runs in the live app.
Where the interface is Android, the prototype is a page in `prototype/` at the repository's
top — the page, its scripts, its invented data and its kit copy `prototype/house-kit/` — on
the web kit's Android form, and each screen is then built in Compose to match it.
Every change to it is committed and pushed as it is made, so any version the owner saw can be
got back, and a screen the owner agrees gets its § Done line; it is never in the git-ignored
folder and never a published page (rule 4). The owner opens it in the desktop browser, by the
one command in `DEVELOPMENT.md`, *Checking the concept*.
Where a screen's look or arrangement is a matter of taste, two or three variants are built
side by side, switched in the prototype bar outside the app (a kit part; the project's own
until the kit has it) beside the screen's states — empty, full, an error; once the owner
chooses, the others are removed, so the kit holds only what the agreed screens use.

### The screen kit
Built from the agreed prototype before the first real screen: the design tokens and the
components. It is the only place styling lives.

### Rules for every Round
- Every screen is assembled from the kit, never given its own way of showing or editing.
- The same kind of thing is shown by the same part everywhere it appears, a picker included.
- The project's interface rules are written and numbered from the first agreed screen; every
  remark of the owner's that holds beyond one screen becomes one, or a candidate for the house
  interface.
- What the kit lacks is added to the kit first, as a reusable part, then used.
- A screen is done when it matches the agreed prototype; nothing ships as "good enough".
- A change to a screen — including one real data forces — is made in the prototype first and
  agreed by the owner there, then in the app. A difference found between the prototype and the
  app is mended in the Round that finds it, never left standing.

Reason, to keep with it: screens built each as the smallest thing that shows their feature
end up with as many ways of editing as features, and get rebuilt in a clean-up at the end. A
prototype drawn with parts of its own is rebuilt once the kit comes, and one change made in the
app alone leaves the prototype behind for good. -->

## <N>. Extensibility

<!-- What must stay easy to add or replace, and the structural rule that keeps it easy. -->

- <what — and the rule that keeps it open>

## <N>. Non-Goals

- <non-goal — with a reason where it is not obvious>

## <N>. Build Order

<!-- Round-sized parts, nearest first. Each: what is built, and what the owner checks on the
     real target afterwards. The first part that produces code also produces the way it is
     tested (the test command rule 9 refers to). A project with an Interface starts with the
     concept. Where a check on the real target would risk the owner's only data or their own
     system, the part names the stand-in it is tried on first — an emulator, a virtual
     machine, a copy of the data — and the real target is checked after it. Example:
2. **Offline harness and the simple modules.** A command-line tool that runs a file through
   the chain and reports … The harness is the test command from here on.
   *Measured checks:* the harness reports each module's effect on the test material within
   the limits agreed. *Owner checks:* one real recording runs through it without a fault
   (the owner checks only what the owner can reliably tell apart; anything finer is
   measured — rule 10).
     The section ends with Test material: what committed tests are made of, and where the
     owner's real material stays. -->

1. **<part>.** <what is built>
   *Tried first on:* <the stand-in, where the real target cannot be risked; otherwise drop the line>
   *Owner checks:* <behaviour on the real target>

### Test material

- Committed tests use <invented data: synthetic signals, generated records, public data whose
  licence allows it> and <reduced samples of the owner's real material, where the real thing
  is the point>.
- <The owner's own material the work needs — recordings, files, a copy of the data> is
  committed reduced to <what the work uses>; the rest is used where it lives (rule 4).

## <N>. Open Questions

<!-- Numbered, each with the Build Order part that needs the answer and who answers it when
     it is the owner. -->

1. <question> (part <n>)

## <N>. Never

<!-- What a development session must never do on this machine or the real target, each with
     its reason. Example: "Never uninstall the app or clear its data: the data exists only on
     the device." -->

- <never — and why>
