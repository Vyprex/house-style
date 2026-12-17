// Checks for tools/statusline (the status line program): the line it prints, and the account
// ledger it keeps in ~/.model-router/accounts.jsonl (one line when a session's account or key
// changes, a key only as a fingerprint, nothing that stops the status line). Each case runs the
// program with its home folder in a temporary directory. It builds the program first, or runs
// the one STATUSLINE names (tests/statusline-faults.sh plants faults in copies that way).
//
// Usage: node tests/statusline.test.mjs

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

let failures = 0;
const check = (cond, what, detail = '') => {
  if (cond) console.log(`ok    ${what}`);
  else { failures++; console.log(`FAIL  ${what}${detail ? `: ${detail}` : ''}`); }
};

let program = process.env.STATUSLINE;
if (!program) {
  const crate = join(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'statusline');
  const build = spawnSync('cargo', ['build', '--release', '--quiet', '--manifest-path', join(crate, 'Cargo.toml')],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  program = join(crate, 'target', 'release', process.platform === 'win32' ? 'statusline.exe' : 'statusline');
  check(build.status === 0 && existsSync(program), 'the program builds', `${build.error ?? ''}${build.stderr ?? ''}`.trim());
  if (failures) process.exit(1);
}

const keyVars = ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_OAUTH_TOKEN', 'GEMINI_API_KEY',
  'GOOGLE_API_KEY', 'CLAUDE_CONFIG_DIR', 'ANTHROPIC_BASE_URL'];
function run(home, input, env = {}) {
  const e = { ...process.env, USERPROFILE: home, HOME: home, ...env };
  for (const k of keyVars) if (!(k in env)) delete e[k];
  return spawnSync(program, [], { input: typeof input === 'string' ? input : JSON.stringify(input), env: e, encoding: 'utf8' });
}
const line = (home, input) => run(home, input).stdout;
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
  // The line: the model and its effort, the context, the folder.
  let home = newHome();
  check(line(home, { model: { display_name: 'Opus', effort: 'high' }, workspace: { current_dir: 'x\\a\\proj' } }) === 'Opus · high | proj',
    'line: the model, its effort and the folder', line(home, { model: { display_name: 'Opus', effort: 'high' }, workspace: { current_dir: 'x\\a\\proj' } }));
  for (const [input, want, what] of [
    [{ model: { display_name: 'Opus' }, effort: { level: 'xhigh' } }, 'Opus · xhigh', 'effort as { level }'],
    [{ model: { display_name: 'Opus' }, effort: 'low' }, 'Opus · low', 'effort as a string'],
    [{ model: { display_name: 'Opus' }, effort_level: 'max' }, 'Opus · max', 'effort_level'],
    [{ model: { display_name: 'Opus' }, effortLevel: 'medium' }, 'Opus · medium', 'effortLevel'],
    [{ model: { display_name: 'Gemini 3 (HIGH)', effort: 'high' } }, 'Gemini 3 (HIGH)', 'an effort the name ends with is not said twice, any case'],
    [{ model: { display_name: 'X (axb)', effort: 'a.b' } }, 'X (axb) · a.b', 'the effort is matched as text, not a pattern'],
    [{ cwd: '/a/b/proj/' }, 'proj', 'the folder from cwd, a trailing separator aside'],
    [{ context_window: { current_usage: { input_tokens: 1000, cache_creation_input_tokens: 2000, cache_read_input_tokens: 3499, output_tokens: 90000 } } },
      '6k context', 'the context: the three input counts summed, rounded down below a half'],
    [{ context_window: { current_usage: { input_tokens: 12500 } } }, '13k context', 'the context rounded up from a half'],
    [{ context_window: { current_usage: { input_tokens: 199999 } } }, '200k context', 'the context under 200k is not red'],
    [{ context_window: { current_usage: { cache_read_input_tokens: 200000 } } }, '\x1b[31m200k context !\x1b[0m', 'the context red with ! from 200k'],
    [{ model: { display_name: 'Opus' }, effort: 'high', context_window: { current_usage: { input_tokens: 1 } }, cwd: 'x/y' },
      'Opus · high | 0k context | y', 'the parts joined by |'],
  ]) {
    const got = line(home, input);
    check(got === want, `line: ${what}`, JSON.stringify(got));
  }
  for (const bad of ['', '{nope', 'null']) {
    const r = run(home, bad);
    check(r.status === 0 && r.stdout === '' && r.stderr === '', `line: input ${JSON.stringify(bad)} prints nothing and fails not`, JSON.stringify(r));
  }

  // The effort, when the input has none, from Claude Code's settings: the project's local file,
  // then its own, then the user's; never for agy.
  const effortIn = (folder, file, level) => {
    mkdirSync(join(folder, '.claude'), { recursive: true });
    writeFileSync(join(folder, '.claude', file), JSON.stringify({ effortLevel: level }));
  };
  home = newHome();
  const proj = join(home, 'proj');
  effortIn(home, 'settings.json', 'high');
  check(line(home, { model: { display_name: 'Opus' }, cwd: proj }) === 'Opus · high | proj', "settings: the user's effort", line(home, { model: { display_name: 'Opus' }, cwd: proj }));
  effortIn(proj, 'settings.json', 'low');
  check(line(home, { model: { display_name: 'Opus' }, workspace: { project_dir: proj } }) === 'Opus · low', "settings: the project's before the user's");
  effortIn(proj, 'settings.local.json', 'max');
  check(line(home, { model: { display_name: 'Opus' }, workspace: { current_dir: proj } }) === 'Opus · max | proj', "settings: the project's local file first");
  writeFileSync(join(proj, '.claude', 'settings.local.json'), '{not json');
  check(line(home, { model: { display_name: 'Opus' }, cwd: proj }) === 'Opus · low | proj', 'settings: a file that does not parse is passed over');
  check(line(home, { product: 'antigravity', model: { display_name: 'Gemini' }, cwd: proj }) === 'Gemini | proj', 'settings: never read for agy');

  const cc = { session_id: 'cc-1', model: { display_name: 'Opus' }, workspace: { current_dir: 'x\\proj' } };

  // Claude Code: the account from ~/.claude.json, once per change.
  home = newHome();
  claudeJson(home, 'acct-a', 'mail-a');
  const before = Date.now();
  let r = run(home, cc);
  check(r.status === 0 && r.stdout.startsWith('Opus') && r.stdout.endsWith('| proj'), 'claude-code: the line is printed', JSON.stringify(r.stdout + r.stderr));
  let l = ledger(home);
  check(l.length === 1 && l[0].tool === 'claude-code' && l[0].session === 'cc-1' && l[0].account.id === 'acct-a'
    && l[0].account.org === 'org-acct-a' && l[0].account.email === 'mail-a' && l[0].account.plan === 'claude_max'
    && l[0].account.tier === 'default_claude_max_20x', 'claude-code: one line with the account', JSON.stringify(l));
  const time = l[0]?.time ?? '';
  check(/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(time) && Date.parse(time) >= before - 1000 && Date.parse(time) <= Date.now() + 1000,
    'claude-code: the time is now, as toISOString writes it', time);
  // The signature as statusline.js kept it: its ledger goes on with no line written again.
  const sigOf = (id) => JSON.stringify({ tool: 'claude-code', session: 'cc-1', account: { id, org: `org-${id}`, email: 'mail-a',
    plan: 'claude_max', tier: 'default_claude_max_20x' } });
  check(readFileSync(join(home, '.model-router', 'accounts-last.json'), 'utf8') === JSON.stringify({ 'cc-1': sigOf('acct-a') }),
    "claude-code: accounts-last.json as statusline.js wrote it, keys in statusline.js's order");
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

  // SHA-256 at lengths either side of a block's padding (55 and 56 bytes, one block, 119).
  home = newHome();
  const keys = { ANTHROPIC_AUTH_TOKEN: 'a'.repeat(55), CLAUDE_CODE_OAUTH_TOKEN: 'b'.repeat(56), GEMINI_API_KEY: 'c'.repeat(64), GOOGLE_API_KEY: 'é'.repeat(59) + 'd' };
  run(home, cc, keys);
  l = ledger(home);
  check(l.length === 1 && Object.entries(keys).every(([k, v]) => l[0].keys?.[k] === fp(v)), 'keys: fingerprints at 55, 56, 64 and 119 bytes',
    JSON.stringify(l[0]?.keys));

  // The ledger's line as JSON.stringify writes it: compact, keys in their order, strings escaped.
  const rawLine = (h) => readFileSync(join(h, '.model-router', 'accounts.jsonl'), 'utf8');
  const account = { id: 'acct-a', org: 'org-acct-a', email: 'm"\\\n\u0001\té😀', plan: 'claude_max', tier: 'default_claude_max_20x' };
  home = newHome();
  writeFileSync(join(home, '.claude.json'), JSON.stringify({ oauthAccount: { accountUuid: 'acct-a', organizationUuid: 'org-acct-a',
    emailAddress: account.email, organizationType: 'claude_max', organizationRateLimitTier: 'default_claude_max_20x' }, primaryApiKey: 'pk' })
    .replace('😀', '\\ud83d\\ude00'));
  run(home, cc, { ANTHROPIC_BASE_URL: 'http://b', ANTHROPIC_AUTH_TOKEN: 'tok' });
  let want = { tool: 'claude-code', session: 'cc-1', account, keys: { primaryApiKey: fp('pk'), ANTHROPIC_AUTH_TOKEN: fp('tok') }, baseUrl: 'http://b' };
  let got = rawLine(home);
  check(got === `${JSON.stringify({ time: JSON.parse(got).time, ...want })}\n`, 'ledger: the line as JSON.stringify writes it, escapes read and written, the tier from the org', got);
  home = newHome();
  claudeJson(home, 'acct-a', 'mail-a');
  run(home, cc, { ANTHROPIC_BASE_URL: 'http://b', ANTHROPIC_AUTH_TOKEN: 'tok' });
  got = rawLine(home);
  want = { tool: 'claude-code', session: 'cc-1', account: JSON.parse(sigOf('acct-a')).account, baseUrl: 'http://b', keys: { ANTHROPIC_AUTH_TOKEN: fp('tok') } };
  check(got === `${JSON.stringify({ time: JSON.parse(got).time, ...want })}\n`, 'ledger: keys from the environment alone come after baseUrl', got);

  // accounts-last.json: a session's signature kept by statusline.js writes nothing again; 200 sessions kept, the latest last.
  home = newHome();
  claudeJson(home, 'acct-a', 'mail-a');
  mkdirSync(join(home, '.model-router'));
  writeFileSync(join(home, '.model-router', 'accounts-last.json'), JSON.stringify({ 'cc-1': sigOf('acct-a') }));
  run(home, cc);
  check(ledger(home).length === 0, 'ledger: a signature statusline.js kept writes no line');
  const many = Object.fromEntries(Array.from({ length: 205 }, (_, i) => [`s${i}`, 'x']));
  writeFileSync(join(home, '.model-router', 'accounts-last.json'), JSON.stringify({ ...many, 'cc-1': 'old' }));
  run(home, cc);
  const kept = Object.keys(JSON.parse(readFileSync(join(home, '.model-router', 'accounts-last.json'), 'utf8')));
  check(ledger(home).length === 1 && kept.length === 200 && kept[0] === 's6' && kept.at(-1) === 'cc-1',
    'ledger: 200 sessions kept, the one written last', `${ledger(home).length} lines, ${kept.length} kept, ${kept[0]} … ${kept.at(-1)}`);

  // agy: the account from the input, its provider settings.
  home = newHome();
  mkdirSync(join(home, '.gemini', 'antigravity-cli'), { recursive: true });
  writeFileSync(join(home, '.gemini', 'antigravity-cli', 'settings.json'), JSON.stringify({ modelProvider: 'gemini', gcp: { project: 'proj-g' } }));
  const agy = { product: 'antigravity', conversation_id: 'conv-1', session_id: 'conv-1', email: 'mail-g',
    plan_tier: 'Pro', model: { display_name: 'Gemini (High)', effort: 'high' }, workspace: { current_dir: 'y\\repo' } };
  r = run(home, agy, { GEMINI_API_KEY: 'AIza-test-key' });
  l = ledger(home);
  check(r.stdout.startsWith('Gemini (High)'), 'antigravity: the line is printed', r.stdout);
  check(l.length === 1 && l[0].tool === 'antigravity' && l[0].session === 'conv-1' && l[0].account.email === 'mail-g'
    && l[0].account.plan === 'Pro' && l[0].provider === 'gemini' && l[0].gcpProject === 'proj-g' && l[0].keys.GEMINI_API_KEY === fp('AIza-test-key'),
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
