# Setting up a new device

A one-time file: a session that finds no projects folder beside house-style follows it from the
top, asking the owner only for what it cannot find or may not do itself (the git identity, an
install, a GitHub sign-in). Its last step deletes it and everything that points to it; nothing
of the move stays in the house style. Each step is checked before the next.

## 1. The repositories

house-style belongs at `C:\Coding\house-style` (the prompts name that place); move it there
first if it was cloned elsewhere. The projects go beside it as `C:\Coding\Projects\<folder>`,
as `check-shared.sh` expects, each cloned from `https://github.com/Vyprex/<repo>.git`, the repo
named as its folder save one:

| Folder | Repository |
|---|---|
| `Manhwara`, `Novara`, `Prospera`, `Sonora`, `Ventura`, `Vocara`, `justmymodig`, `skyblocktorei` | the same name |
| `MacroManager` | `Macro-Manager` |

In the house-style clone: `git config core.hooksPath templates/githooks`. In every project
clone: `git config core.hooksPath .githooks` where that folder exists. Where git has no global
identity, ask the owner for the GitHub name and no-reply address; commits then go with
`git -c user.name=… -c user.email=… commit`, or set them per clone with `git config`.

## 2. The tools

Node 22 or later (the checks use its built-in `WebSocket`) and Chrome; `checks/browser.mjs`
looks for Chrome in its Windows place, elsewhere set `CHROME` to its path. Manhwara's `web/dist`
is not in git: build it once in `C:\Coding\Projects\Manhwara\web` with `npm ci` and
`npm run build`. Then run every suite of `STATUS.md`'s *To run* once and see it green.

## 3. The status line

The owner's Claude Code status line: the model and its effort, the context in use (red with "!"
from 200k, when a session hands over) and the folder. Write the script below to
`.claude/statusline.js` in the user's home folder, and set in that folder's
`.claude/settings.json`, keeping everything already there:

```json
"statusLine": { "type": "command", "command": "node <home>/.claude/statusline.js" }
```

with `<home>` the home folder written out in forward slashes. It shows from the next session.

```js
// Claude Code status line: the model and its effort, the context in use (red with "!" from 200k,
// when a session should hand over) and the folder. Reads the status line JSON on stdin.
const fs = require('fs');
const path = require('path');
let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  let j = {};
  try { j = JSON.parse(raw); } catch { /* print what can be printed */ }

  // The effort level: from the input if it carries one, else from the settings files.
  let effort = (j.effort && (j.effort.level || j.effort)) || j.effort_level || j.effortLevel || '';
  if (typeof effort !== 'string') effort = '';
  if (!effort) {
    const dir = (j.workspace && j.workspace.project_dir) || (j.workspace && j.workspace.current_dir) || j.cwd || '';
    const files = [
      dir && path.join(dir, '.claude', 'settings.local.json'),
      dir && path.join(dir, '.claude', 'settings.json'),
      path.join(require('os').homedir(), '.claude', 'settings.json'),
    ].filter(Boolean);
    for (const f of files) {
      try {
        const s = JSON.parse(fs.readFileSync(f, 'utf8'));
        if (s.effortLevel) { effort = s.effortLevel; break; }
      } catch { /* missing or unreadable: try the next */ }
    }
  }

  const model = (j.model && j.model.display_name) || '';
  const modelPart = [model, effort].filter(Boolean).join(' · ');

  const u = (j.context_window || {}).current_usage;
  let ctx = '';
  if (u) {
    const used = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
    ctx = `${Math.round(used / 1000)}k context`;
    if (used >= 200000) ctx = `\x1b[31m${ctx} !\x1b[0m`;
  }

  const folder = ((j.workspace && j.workspace.current_dir) || j.cwd || '').split(/[\\/]/).filter(Boolean).pop() || '';
  process.stdout.write([modelPart, ctx, folder].filter(Boolean).join(' | '));
});
```

Check it by piping a sample in, e.g. `{"model":{"display_name":"Opus"},"context_window":
{"current_usage":{"input_tokens":210000}},"workspace":{"current_dir":"C:/x/house-style"}}`: it
prints the model, the effort, `210k context !` in red and `house-style`.

## 4. Clean up

Once steps 1–3 hold, take the move out of house-style:

- delete this file;
- in `CLAUDE.md`, *Start of session*, the sentence pointing here;
- in `STATUS.md` § Now, the *Round* line's sentence pointing here;

then commit (`Remove NEW_DEVICE.md now that the new device is set up`, with a body saying what
was set up and checked) and push. Tell the owner the device is ready and report § Now.
