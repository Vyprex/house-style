// Claude Code and Antigravity (agy) status line: the model and its effort, the context in use
// (red with "!" from 200k; the handover of rule 11 is told by .claude/hooks/context.mjs and
// .agents/hooks/agy.mjs, not here) and the folder. Reads the status line JSON on stdin. Also keeps
// the account ledger (recordAccount, below). Checked by tests/statusline.test.mjs.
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

  try { recordAccount(j); } catch { /* the ledger never costs the status line */ }
});

// The account ledger: which account and which key each session ran on, for the model router
// (C:\Coding\Specs\SPEC model router.md), as neither tool's transcripts say all of it: agy's
// name no account, Claude Code's name only the account's id (`session-owner`), and neither the
// key. One line in ~/.model-router/accounts.jsonl when a session's account or key changes, kept
// on this device and in no repository. A key is kept only as the first 8 hex characters of its
// SHA-256, never itself.
function recordAccount(j) {
  const os = require('os');
  const crypto = require('crypto');
  const session = j.conversation_id || j.session_id || '';
  if (!session) return;
  const antigravity = j.product === 'antigravity';
  const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  const fp = (v) => crypto.createHash('sha256').update(v).digest('hex').slice(0, 8);

  const entry = { tool: antigravity ? 'antigravity' : 'claude-code', session };
  if (antigravity) {
    entry.account = { email: j.email || null, plan: j.plan_tier || null };
    const s = readJson(path.join(os.homedir(), '.gemini', 'antigravity-cli', 'settings.json')) || {};
    if (s.modelProvider) entry.provider = s.modelProvider;
    if (s.gcp && s.gcp.project) entry.gcpProject = s.gcp.project;
  } else {
    const dir = process.env.CLAUDE_CONFIG_DIR;
    const d = readJson(dir ? path.join(dir, '.claude.json') : path.join(os.homedir(), '.claude.json')) || {};
    const o = d.oauthAccount || {};
    entry.account = {
      id: o.accountUuid || null, org: o.organizationUuid || null, email: o.emailAddress || null,
      plan: o.organizationType || null, tier: o.userRateLimitTier || o.organizationRateLimitTier || null,
    };
    if (dir) entry.configDir = dir;
    if (d.primaryApiKey) entry.keys = { primaryApiKey: fp(d.primaryApiKey) };
    if (process.env.ANTHROPIC_BASE_URL) entry.baseUrl = process.env.ANTHROPIC_BASE_URL;
  }
  for (const name of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_OAUTH_TOKEN', 'GEMINI_API_KEY', 'GOOGLE_API_KEY']) {
    if (process.env[name]) (entry.keys = entry.keys || {})[name] = fp(process.env[name]);
  }

  // Written only when it differs from the session's last line: the status line runs many times a turn.
  const home = path.join(os.homedir(), '.model-router');
  const stateFile = path.join(home, 'accounts-last.json');
  const sig = JSON.stringify(entry);
  const state = readJson(stateFile) || {};
  if (state[session] === sig) return;
  fs.mkdirSync(home, { recursive: true });
  fs.appendFileSync(path.join(home, 'accounts.jsonl'), JSON.stringify({ time: new Date().toISOString(), ...entry }) + '\n');
  delete state[session];
  state[session] = sig;
  const keep = Object.keys(state).slice(-200);
  fs.writeFileSync(stateFile, JSON.stringify(Object.fromEntries(keep.map((k) => [k, state[k]]))));
}
