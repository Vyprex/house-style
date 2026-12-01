// Checks for tools/statusline.js: the line it prints, and the account ledger it keeps in
// ~/.model-router/accounts.jsonl (one line when a session's account or key changes, a key only
// as a fingerprint, nothing that stops the status line). Each case runs the script with its home
// folder in a temporary directory.
//
// Usage: node tests/statusline.test.mjs

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'statusline.js');
let failures = 0;
const check = (cond, what, detail = '') => {
  if (cond) console.log(`ok    ${what}`);
  else { failures++; console.log(`FAIL  ${what}${detail ? `: ${detail}` : ''}`); }
};

const keyVars = ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_OAUTH_TOKEN', 'GEMINI_API_KEY',
  'GOOGLE_API_KEY', 'CLAUDE_CONFIG_DIR', 'ANTHROPIC_BASE_URL'];
function run(home, input, env = {}) {
  const e = { ...process.env, USERPROFILE: home, HOME: home, ...env };
  for (const k of keyVars) if (!(k in env)) delete e[k];
  return spawnSync(process.execPath, [script], { input: JSON.stringify(input), env: e, encoding: 'utf8' });
}
const ledger = (home) => {
  const f = join(home, '.model-router', 'accounts.jsonl');
  return existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
};
const claudeJson = (dir, id, email) => writeFileSync(join(dir, '.claude.json'), JSON.stringify({
  projects: {}, oauthAccount: { accountUuid: id, organizationUuid: `org-${id}`, emailAddress: email,
    organizationType: 'claude_max', userRateLimitTier: 'default_claude_max_20x' },
}));
const fp = (v) => createHash('sha256').update(v).digest('hex').slice(0, 8);

const root = mkdtempSync(join(tmpdir(), 'statusline-test-'));
let n = 0;
const newHome = () => { const h = join(root, `home${++n}`); mkdirSync(h); return h; };
try {
  const cc = { session_id: 'cc-1', model: { display_name: 'Opus' }, workspace: { current_dir: 'x\\proj' } };

  // Claude Code: the account from ~/.claude.json, once per change.
  let home = newHome();
  claudeJson(home, 'acct-a', 'mail-a');
  let r = run(home, cc);
  check(r.status === 0 && r.stdout.startsWith('Opus') && r.stdout.endsWith('| proj'), 'claude-code: the line is printed', JSON.stringify(r.stdout + r.stderr));
  let l = ledger(home);
  check(l.length === 1 && l[0].tool === 'claude-code' && l[0].session === 'cc-1' && l[0].account.id === 'acct-a'
    && l[0].account.org === 'org-acct-a' && l[0].account.email === 'mail-a' && l[0].account.plan === 'claude_max'
    && typeof l[0].time === 'string', 'claude-code: one line with the account', JSON.stringify(l));
  run(home, cc); run(home, cc);
  check(ledger(home).length === 1, 'claude-code: the same account again writes nothing', String(ledger(home).length));
  claudeJson(home, 'acct-b', 'mail-b');
  run(home, cc);
  l = ledger(home);
  check(l.length === 2 && l[1].account.id === 'acct-b', 'claude-code: a switched account writes a line', JSON.stringify(l));
  run(home, { ...cc, session_id: 'cc-2' });
  run(home, cc);
  check(ledger(home).length === 3, 'claude-code: two sessions in turn write once each', String(ledger(home).length));

  // CLAUDE_CONFIG_DIR is where Claude Code keeps .claude.json when set.
  home = newHome();
  const cfg = join(home, 'cfg2'); mkdirSync(cfg);
  claudeJson(home, 'acct-home', 'mail-h');
  claudeJson(cfg, 'acct-cfg', 'mail-c');
  run(home, cc, { CLAUDE_CONFIG_DIR: cfg });
  l = ledger(home);
  check(l.length === 1 && l[0].account.id === 'acct-cfg' && l[0].configDir === cfg, 'claude-code: CLAUDE_CONFIG_DIR is read', JSON.stringify(l));

  // Keys: a fingerprint, never the key; a changed key writes a line.
  home = newHome();
  claudeJson(home, 'acct-a', 'mail-a');
  const secret = 'sk-ant-test-0123456789-secret';
  run(home, cc, { ANTHROPIC_API_KEY: secret, ANTHROPIC_BASE_URL: 'http://127.0.0.1:9999' });
  const raw = readFileSync(join(home, '.model-router', 'accounts.jsonl'), 'utf8')
    + readFileSync(join(home, '.model-router', 'accounts-last.json'), 'utf8');
  l = ledger(home);
  check(l.length === 1 && l[0].keys && l[0].keys.ANTHROPIC_API_KEY === fp(secret) && l[0].baseUrl === 'http://127.0.0.1:9999',
    'keys: the fingerprint and base URL are kept', JSON.stringify(l));
  check(!raw.includes(secret) && !raw.includes('0123456789'), 'keys: the key itself is written nowhere');
  run(home, cc, { ANTHROPIC_API_KEY: secret + 'x' });
  check(ledger(home).length === 2, 'keys: another key writes a line', String(ledger(home).length));

  // agy: the account from the input, its provider settings.
  home = newHome();
  mkdirSync(join(home, '.gemini', 'antigravity-cli'), { recursive: true });
  writeFileSync(join(home, '.gemini', 'antigravity-cli', 'settings.json'), JSON.stringify({ modelProvider: 'gemini' }));
  const agy = { product: 'antigravity', conversation_id: 'conv-1', session_id: 'conv-1', email: 'mail-g',
    plan_tier: 'Pro', model: { display_name: 'Gemini (High)', effort: 'high' }, workspace: { current_dir: 'y\\repo' } };
  r = run(home, agy, { GEMINI_API_KEY: 'AIza-test-key' });
  l = ledger(home);
  check(r.stdout.startsWith('Gemini (High)'), 'antigravity: the line is printed', r.stdout);
  check(l.length === 1 && l[0].tool === 'antigravity' && l[0].session === 'conv-1' && l[0].account.email === 'mail-g'
    && l[0].account.plan === 'Pro' && l[0].provider === 'gemini' && l[0].keys.GEMINI_API_KEY === fp('AIza-test-key'),
  'antigravity: one line with the account, provider and key', JSON.stringify(l));
  run(home, { ...agy, email: 'mail-other' }, { GEMINI_API_KEY: 'AIza-test-key' });
  l = ledger(home);
  check(l.length === 2 && l[1].account.email === 'mail-other', 'antigravity: a switched account writes a line', JSON.stringify(l));

  // No session yet: nothing written.
  home = newHome();
  run(home, { product: 'antigravity', conversation_id: '', email: 'mail-g' });
  check(!existsSync(join(home, '.model-router')), 'no session: nothing written');

  // The ledger unwritable: the status line still prints.
  home = newHome();
  writeFileSync(join(home, '.model-router'), 'a file where the folder goes');
  claudeJson(home, 'acct-a', 'mail-a');
  r = run(home, cc);
  check(r.status === 0 && r.stdout.startsWith('Opus') && r.stderr === '', 'unwritable ledger: the line is still printed', JSON.stringify(r.stdout + r.stderr));
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
