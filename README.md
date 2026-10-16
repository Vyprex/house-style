# house-style

The shared shape of the projects in `C:\Coding\Projects`: the working documents every project
carries, and the two prompts that put a project into that shape. It holds no code and is not a
project itself, so it has none of those documents of its own.

---

## The templates

`templates/` is the specification. A project copies them and fills them in; nothing shipped
mentions the template afterwards.

| Template | What it becomes |
|---|---|
| `CLAUDE.md` | the working instructions loaded every session: start of session, the standing rules (Rounds, definition of done, checkpoints, wind-down), the documents table, the commit style, the two or three build commands |
| `PROJECT_MANIFEST.md` | the source of truth for structure, rules, decisions and environment — the project as it is today, with the reasons |
| `README.md` | what the project does, for whoever arrives cold; user-facing only |
| `STATUS.md` | the moving doc: § Now the current Round and handoff, § Next the backlog and any build plan, § Done the completed Rounds |
| `DEVELOPMENT.md` | the machine, the build, test and run recipes, the traps that cost time, publishing |
| `DEVELOPMENT.android.md` | not a file of its own: the sections an Android app pastes into its DEVELOPMENT.md (wireless adb, never uninstalling, looking at the phone, Room) |

The templates are platform-neutral; anything true of only one kind of project goes in a block
like `DEVELOPMENT.android.md`, not into the templates themselves.

## Which prompt

- **A new project** — paste [`BOOTSTRAP.md`](BOOTSTRAP.md) after the project description. It
  copies the templates in, fills what the description already says, and makes the first commit.
- **An existing project with other documents** — paste [`MIGRATE.md`](MIGRATE.md) in plan mode.
  It maps what is there onto the templates without losing anything, and waits for approval.

## Changing the style

A rule that grows useful in one project and makes sense everywhere is lifted into the templates,
and the projects in `C:\Coding\Projects` are brought in line in a commit of their own. Commits
here follow the same style the templates' `CLAUDE.md` describes.
