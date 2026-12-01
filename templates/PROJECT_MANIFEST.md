# <Project> — Project Manifest

<!--
  What this file is: the source of truth for structure, rules and conventions.
  It describes the PRESENT — what the project is today, not how it got here.
  Moving state lives in STATUS.md (§ Now current Round + handoff, § Next upcoming,
  § Done completed Rounds). A section graduates to its own file only when it outgrows
  its home — a decision needing history to docs/decisions/, a published history to
  CHANGELOG.md. (How to build, test, drive the target and publish lives in DEVELOPMENT.md
  from the start, not here.) Keep this file in sync in the
  SAME commit as any structural change. Read it before changing anything structural.

  Frame below is fixed. Fill the required sections; insert project-specific sections
  only in the marked slot. Do not rename or reorder the required core. Cite a section
  — here, in another document or in a source comment — by its name, never by a
  number: numbers shift when a section is added.
-->

**State:** <one line — version, feature-completeness, "build warning-free" if true. No figure that changes with ordinary work (test or line counts): the commits and STATUS § Now carry those.>

---

## What a source comment may say

The code is read by people and sessions that have none of these documents, so a
comment explains **the code** and nothing about the people around it.

**A comment carries:** what the thing does and **why it is that way** (above all the
reason invisible in the code); the trap it exists to prevent; an alternative that was
tried and failed, when re-trying it is the likely mistake; what the code costs, when
that cost is the reason for its shape.

**A comment never carries:** *who* (no "the owner", no "we agreed", no names, no
attribution); *when* (no dates, no "recently", no round numbers); quotations of
anything anyone said; anything bound to one device, network or account (paths off
the project, device names and ids, mail addresses), a secret, or real content. The
reason stays; only its provenance moves. This rule applies to `README.md` and this
file too — and, as they sit beside it, to `STATUS.md`, `DEVELOPMENT.md` and
`AGENTS.md`. The one licence the working documents keep is
dates and Round numbers: those are the project's own history, not anyone's personal
detail.

---

## Environment

<!-- Tech stack & pinned versions. One row per dependency that matters, and one per
     outside service the code talks to, with its published usage limits and the load
     measured against them (rule 3). Note any version that is deliberately held back
     and why. Record a new dependency HERE the moment a change adds one. -->

| Piece | Version | Notes |
|---|---|---|
| <language> | <x.y.z> | |
| <build tool> | <x.y.z> | |
| <key dep> | <x.y.z> | <"do not bump past X until Y" if pinned> |

<!-- Any manifest/config facts a reader needs (permissions, largeHeap, queries,
     entry points). Keep to what the code depends on. -->

---

## Package tree

<!-- Annotated tree of the source root. One line per package saying what lives
     there and, where it matters, the ONE rule about it (e.g. "the only
     format-aware code", "the only class that touches the parser"). -->

```
<src-root>/
├── <pkg>/        <what lives here — and its one rule, if any>
├── <pkg>/        ...
└── <pkg>/        ...
```

---

## Architecture rules

<!-- The load-bearing rules that keep the shape intact. Summary here; if a project
     keeps a longer version in AGENTS.md, say so on this line. Each rule states the
     rule and its reason. Include the "recipe" for the most common change
     (e.g. "add a feature", "add a category") if there is one. -->

- <rule — and its reason>
- <rule — and its reason>

<!-- ============================================================================
     PROJECT-SPECIFIC SECTIONS GO HERE (between Architecture rules and Design
     decisions). Use consistent ## headings. Examples from existing projects:
       ## Feature table              (feature | what it does | gating)
       ## <domain> component table   (category | what feeds it)
       ## Documented Mixin Deviations (each deviation + its justification)
       ## Gating / platform checks
       ## Data model                 (schema + what nullable columns mean)
       ## External reflective consumers — do not rename
       ## Version-sensitive surface  (port-risk notes)
       ## Config extraction candidates (hardcoded tunables not yet persisted)
       ### Own parts & reusable code   (house-interface projects: local UI parts, patterns & UI/interaction modules with repo-relative path, one bullet each; scanned by tools/own-parts.mjs)
     Keep only the ones this project actually needs. Do not force another
     project's sections onto this one.
     ============================================================================ -->

---

## Design decisions

<!-- Decisions that are easy to "simplify" away by accident and must not be. Each:
     the decision, and why — the trap it avoids, the alternative that failed. This
     is the section that protects the project from well-meaning cleanup. -->

- **<decision>.** <why — and what breaks if undone.>
- **<decision>.** <why.>

---

## Build & run

<!-- The exact commands. The build JDK / toolchain. Where the artifact lands. Any
     command that is dangerous and must NOT be run, stated plainly. Test story:
     how to run them, or "no automated tests — `build` verifies compile/package
     only; check behaviour with <run command>." Keep it to a short command list;
     recipes and traps belong in DEVELOPMENT.md. -->

- Build: `<cmd>`
- Run: `<cmd>`
- Artifact: `<path>`
- <"NEVER run <cmd>" — with the one-line reason, if applicable.>

The recipes, the environment and the traps are in [`DEVELOPMENT.md`](DEVELOPMENT.md).
