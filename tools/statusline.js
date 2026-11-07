// Claude Code status line: the model and its effort, the context in use (yellow once it has grown
// 50k since the session opened, when rule 11 hands over on a new subject; red with "!" from 150k,
// when it hands over whatever the subject) and the folder. Reads the status line JSON on stdin.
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
    // What the session opened with: the first call in the transcript's first megabyte.
    let opened = 0;
    try {
      const fd = fs.openSync(j.transcript_path, 'r');
      const buf = Buffer.alloc(1 << 20);
      const n = fs.readSync(fd, buf, 0, buf.length, 0);
      fs.closeSync(fd);
      for (const l of buf.toString('utf8', 0, n).split('\n')) {
        if (!l.includes('"usage"')) continue;
        let o;
        try { o = JSON.parse(l); } catch { continue; }
        const v = o.type === 'assistant' && !o.isSidechain && o.message && o.message.usage;
        if (!v) continue;
        opened = (v.input_tokens || 0) + (v.cache_creation_input_tokens || 0) + (v.cache_read_input_tokens || 0);
        if (opened) break;
      }
    } catch { /* no transcript: no yellow */ }
    if (used >= 150000) ctx = `\x1b[31m${ctx} !\x1b[0m`;
    else if (opened && used - opened >= 50000) ctx = `\x1b[33m${ctx}\x1b[0m`;
  }

  const folder = ((j.workspace && j.workspace.current_dir) || j.cwd || '').split(/[\\/]/).filter(Boolean).pop() || '';
  process.stdout.write([modelPart, ctx, folder].filter(Boolean).join(' | '));
});
