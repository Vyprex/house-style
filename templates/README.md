# <Project>

<!-- One line: what it is and who it's for. -->
<one-sentence description>

<!-- Optional scope note as a blockquote, when the project has a boundary worth
     stating up front (e.g. "Client-side only", "Everything is local"). Delete if
     it doesn't apply. -->
> **<scope note>.** <one or two sentences.>

---

## Requirements

<!-- Delete this section for projects without a runtime host (e.g. an app store
     build). Keep for anything a user drops into an existing environment. -->

| | |
|---|---|
| <host / platform> | **<version>** |
| <runtime> | **<version>** |
| [<required dep>](<link>) | required |
| [<optional dep>](<link>) | optional — <what it adds> |

## Installing

1. <step>
2. <step>
3. <step>

---

## What it does

<!-- OR "## Features" with a category table, whichever fits. Lead with what the
     user gets, not how it's built. Group into sections/tables if there are many. -->

**<Capability>.** <what it does, in plain terms.>

**<Capability>.** <...>

## Network use

<!-- State outbound requests plainly, or "makes no outbound requests." List host +
     purpose. Delete if genuinely nothing applies. -->

| Host | Used for |
|---|---|
| `<host>` | <purpose> |

---

## Building from source

You need **<toolchain>**.

```sh
git clone <repo-url>
cd <project>
<build command>
```

The artifact lands at `<path>`. `<run command>` launches a development build.

### How it is put together

[`PROJECT_MANIFEST.md`](PROJECT_MANIFEST.md) is the architecture reference and the
source of truth for structure: the full package tree, the design decisions that
should not be "simplified" away, and the rules the code depends on. Read it before
changing anything structural. [`DEVELOPMENT.md`](DEVELOPMENT.md) has the environment,
the build and run recipes, and the traps.

<!-- Test story, stated honestly: what the tests cover, never how many there are —
     a count is stale by the next test. Example: "There are no automated tests.
     `<build>` verifies the project compiles and packages; it does not verify
     behaviour. Check <the risky part> with `<run command>`." -->

---

## Licence

<!-- Match the project's actual licence. Existing projects use one of:
     "**All rights reserved.** Copyright © <year> <name>. See [LICENSE](LICENSE)."
     or "**None.** All rights reserved; no permission is granted to use, copy, modify
     or distribute the code." The repository is private (rule 4): no licence offers a
     look at the source or a fork.
     Keep the third-party notices line if the build bundles anything. -->

<licence statement>

<!-- Unofficial-modification disclaimer, for anything that touches a third-party
     platform. Delete if not applicable. -->
This is an unofficial third-party modification. It is not affiliated with, endorsed
by, or associated with <parties>.
