// Claude Code and Antigravity (agy) status line: the model and its effort, the context in use
// (red with "!" from 200k; the handover of rule 11 is told by .claude/hooks/context.mjs and
// .agents/hooks/agy.mjs, not here) and the folder. Reads the status line JSON on stdin.
const fs = require('fs');
const path = require('path');
let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  let j = {};
  try { j = JSON.parse(raw); } catch { /* print what can be printed */ }

  // The effort level: from the input if it carries one, else from Claude Code's settings files.
  let effort = (j.model && j.model.effort) || (j.effort && (j.effort.level || j.effort)) || j.effort_level || j.effortLevel || '';
  if (typeof effort !== 'string') effort = '';
  if (!effort && j.product !== 'antigravity') {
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
  const hasEffort = effort && new RegExp(`\\(${effort.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\)$`, 'i').test(model);
  const modelPart = [model, hasEffort ? '' : effort].filter(Boolean).join(' · ');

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
