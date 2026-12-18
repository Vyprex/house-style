// Checks for tools/usage.mjs, on invented records in a temp home. No CLI is asked.
//   node tests/usage.test.mjs            run all checks
//   node tests/usage.test.mjs --faults   plant each fault in a temp copy, all at once
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const real = resolve(here, '..', 'tools', 'usage.mjs');
const target = process.env.USAGE_MODULE ?? real;

const FAULTS = [
  ['effort kept in the model name', "replace(/-(?:none|minimal|low|medium|high|xhigh|max)$/, '')", "replace(/never$/, '')"],
  ['unknown model priced at nothing', 'if (!p) return null;', 'if (!p) return 0;'],
  ['long prompt at the short price', 'p = p.over;', 'p = p;'],
  ['cache writes at the input price', 't.w1h * (p.w1h ?? p.in)', 't.w1h * p.in'],
  ['zone ignored', 'at += want -', 'at += 0 * want -'],
  ['next year not tried', '? [0, 1].map((y)', '? [0, 0].map((y)'],
  ['past time taken for an hour alone', '.find((t) => t > now - HOUR)', '.find((t) => t)'],
  ['noon read as midnight', '(Number(m[3]) % 12)', 'Number(m[3])'],
  ['left read as used', 'used: 1 - b.remaining_fraction', 'used: b.remaining_fraction'],
  ['agy pools as one', "/gemini/i.test(g.name) ? 'gemini' : 'others'", "'gemini'"],
  ['codex week as five hours', 'w.window_minutes > 1440', 'w.window_minutes > 144000'],
  ['first account kept after a switch', 'list.findLast((e) => e.t <= t)', 'list.find((e) => e.t <= t)'],
  ['streamed call kept at its first count', 'if (before && before.tokens.out >= tokens.out) continue;', 'if (before) continue;'],
  ['session-owner ignored', '?? owner, t, model', ', t, model'],
  ['fast calls priced as plain', "u.speed === 'fast' ?", 'false ?'],
  ['subagent not its parent\'s', 'parents.has(top) && i < 10', 'false'],
  ['codex totals added whole', 'before = total;', ''],
  ['codex cached counted twice', "Math.max(d('input_tokens') - cached, 0)", "d('input_tokens')"],
  ['calls before the window counted', 'c.t < start ||', ''],
  ['pool not asked', ' || !inPool(c.tool, w.pool, c.model)', ''],
  ['another account counted', 'if (c.account === reading.account) known', 'if (c.account) known'],
  ['unknown account dropped', 'else if (!c.account) unknown += cost;', ''],
  ['size from next to nothing', 'w.used < LEAST_USED ||', ''],
  ['rounding left out', 'spent[0] / (w.used + w.step), spent[1] / (w.used - w.step)', 'spent[0] / w.used, spent[1] / w.used'],
  ['reset not told', 'Date.parse(w.resets) <= now', 'false'],
  ['account never read left out', "new Map([...accounts.values()].map((a) => [`${a.tool} ${a.account}`, a]))", 'new Map()'],
  ['earlier size forgotten', 'sizes.length ?', 'false ?'],
  ['same reading kept twice', 'Date.parse(k.time) >= r.t', 'false'],
  ['address kept', 'account: r.account, plan: r.plan, windows };', "account: r.account, plan: r.plan, windows, email: 'test@example.invalid' };"],
  ['unknown argument taken', 'if (wrong) throw', 'if (false) throw'],
];

if (process.argv.includes('--faults')) {
  const tmp = mkdtempSync(join(tmpdir(), 'house-usage-faults-'));
  const src = readFileSync(real, 'utf8');
  const run = ([name, find, put], i) => new Promise((done) => {
    if (src.split(find).length !== 2) return done([name, 'not planted']);
    const copy = join(tmp, `fault-${i}.mjs`);
    writeFileSync(copy, src.replace(find, () => put));
    let out = '';
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, USAGE_MODULE: copy } });
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { out += d; });
    p.on('close', () => done([name, /^FAIL /m.test(out) ? 'caught' : /checks passed/.test(out) ? 'MISSED' : 'threw', out.trim().split('\n').at(-1)]));
  });
  const results = [];
  for (let i = 0; i < FAULTS.length; i += 6) results.push(...await Promise.all(FAULTS.slice(i, i + 6).map((f, j) => run(f, i + j))));
  rmSync(tmp, { recursive: true, force: true });
  for (const [name, r, why] of results) if (r !== 'caught') console.log(`${r}  ${name}${r === 'threw' ? `: ${why}` : ''}`);
  const n = (r) => results.filter((x) => x[1] === r).length;
  console.log(`${FAULTS.length - n('not planted')} ran, ${n('caught')} caught, ${n('MISSED')} missed, ${n('threw')} threw, ${n('not planted')} not planted`);
  process.exit(n('caught') === FAULTS.length ? 0 : 1);
}

let passed = 0, failed = 0;
function check(name, got, want) {
  if (JSON.stringify(got) === JSON.stringify(want)) { passed++; return; }
  failed++;
  console.log(`FAIL ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
}

const u = await import(pathToFileURL(target));
const T = (over) => ({ in: 0, cached: 0, out: 0, w5m: 0, w1h: 0, ...over });
const M = 1e6;

check('a price with its effort named', u.costOf('gemini-4-neon-high', T({ in: M, out: M })), 18);
check('a one-hour cache write', u.costOf('claude-opus-5-5', T({ w1h: M })), 8);
check('a short prompt', u.costOf('claude-haiku-5-5', T({ in: 50e3, out: 0 })), 0.005);
check('a long prompt', u.costOf('claude-haiku-5-5', T({ in: 50e3, cached: 60e3 })), 0.028);
check('a model with no price', u.costOf('gpt-9', T({ in: M })), null);

const now = Date.parse('2026-12-18T13:00:00Z');
const text = 'You are using your subscription\n\nCurrent session: 77% used · 3h 38m of 5h · resets Dec 18, 3:20pm (Europe/Berlin)\n'
  + 'Current week (all models): 38% used · day 3 of 7 · resets Dec 23, 10am (Europe/Berlin)\nCurrent week (Opus): 4% used · resets Dec 23, 12pm (Europe/Berlin)\n\nLast 24h: 30%';
const iso = (w) => [w.window, w.pool, w.used, w.resets && new Date(w.resets).toISOString()];
check("Claude's windows", u.claudeWindows(text, now).map(iso), [
  ['5h', 'all', 0.77, '2026-12-18T14:20:00.000Z'],
  ['7d', 'all', 0.38, '2026-12-23T09:00:00.000Z'],
  ['7d', 'opus', 0.04, '2026-12-23T11:00:00.000Z'],
]);
check('a reset next year', u.claudeWindows('Current week (all models): 1% used · resets Jan 2, 10am (Europe/Berlin)', Date.parse('2026-12-28T00:00:00Z')).map(iso), [['7d', 'all', 0.01, '2027-01-02T09:00:00.000Z']]);
check('a reset told by its hour', u.claudeWindows('Current session: 1% used · resets 1am (Europe/Berlin)', Date.parse('2026-12-18T22:00:00Z')).map(iso), [['5h', 'all', 0.01, '2026-12-19T00:00:00.000Z']]);
check('a window not open', u.claudeWindows('Current session: 0% used', now).map(iso), [['5h', 'all', 0, null]]);

check("agy's windows", u.agyWindows({ command: { data: { groups: [
  { name: 'Gemini Models', buckets: [{ window: 'weekly', remaining_fraction: 0.75, reset_time: '2026-12-20T21:00:00Z' }] },
  { name: 'Claude and GPT models', buckets: [{ window: '5h', remaining_fraction: 1 }] },
] } } }).map(iso), [['7d', 'gemini', 0.25, '2026-12-20T21:00:00.000Z'], ['5h', 'others', 0, null]]);
check("agy's answer unreadable", u.agyWindows(null), []);
check("Codex's windows", u.codexWindows({ primary: { used_percent: 52, window_minutes: 300, resets_at: 1797604596 }, secondary: { used_percent: 8, window_minutes: 10080, resets_at: 1798191396 } }).map((w) => [w.window, w.used, w.resets]),
  [['5h', 0.52, 1797604596000], ['7d', 0.08, 1798191396000]]);

const ledger = { sessions: new Map([['s', [{ t: 10, account: 'one' }, { t: 20, account: 'two' }, { t: 30, account: 'one' }]]]) };
check('a session changing account', [5, 15, 25, 35].map((t) => u.accountAt(ledger, 's', t)), ['one', 'one', 'two', 'one']);
check('a session not in the ledger', u.accountAt(ledger, 'x', 5), null);

const H = 3600e3;
const call = (account, t, model, tokens, tool = 'agy') => ({ tool, account, t, model, tokens: T(tokens) });
const calls = [
  call('one', now - 6 * H, 'gemini-4-neon-high', { in: M }),
  call('one', now - H, 'gemini-4-neon-high', { in: M }),
  call(null, now - H, 'gemini-4-neon-high', { out: M / 5 }),
  call('two', now - H, 'gemini-4-neon-high', { in: M }),
  call('one', now - H, 'claude-opus-5-5-high', { in: M }),
  call('one', now - H, 'gemini-4-neon-high', { in: M }, 'codex'),
  call('one', now + H, 'gemini-4-neon-high', { in: M }),
  call('one', now - H, 'gpt-9', { in: 7 }, 'codex'),
];
const reading = { tool: 'agy', account: 'one', t: now };
const w = { window: '5h', pool: 'gemini', used: 0.5, step: 0.1, resets: now + H };
const round = (x) => x && x.map((n) => Math.round(n * 100) / 100);
const s = u.sized(reading, w, calls);
check('spent in the window', round(s.spent), [3, 6]);
check('the size it makes', round(s.size), [5, 15]);
check('too little used to size', u.sized(reading, { ...w, used: 0.04, step: 0.005 }, calls).size, null);
check('a window with no reset', u.sized(reading, { ...w, resets: null }, calls).spent, null);
check('models with no price', u.unpriced(calls), { 'codex gpt-9': 7 });

// The whole tool on an invented home, offline.
const other = ['other', 'example.invalid'].join('@');
const home = mkdtempSync(join(tmpdir(), 'house-usage-'));
try {
  const put = (path, rows) => {
    const file = join(home, ...path.split('/'));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, rows.map((r) => JSON.stringify(r)).join('\n'));
  };
  const at = (ms) => new Date(Date.now() - ms).toISOString();
  const usage = (o) => ({ type: 'assistant', sessionId: o.session, timestamp: at(H), message: { id: o.id, model: 'claude-opus-5-5', usage: { input_tokens: 0, output_tokens: o.out, speed: o.speed } } });
  const id1 = u.accountId('test@example.invalid'.toUpperCase());
  check('an address in either case is one account', id1, u.accountId('test@example.invalid'));
  put('.model-router/accounts.jsonl', [
    { time: at(2 * H), tool: 'claude-code', session: 'a', account: { id: 'uuid-1', email: 'test@example.invalid', plan: 'claude_pro' } },
    { time: at(2 * H), tool: 'antigravity', session: 'g', account: { email: other, plan: 'Google AI Pro' } },
  ]);
  put('.claude/projects/p/a.jsonl', [usage({ session: 'a', id: 'm1', out: 1e3 }), usage({ session: 'a', id: 'm1', out: 5e3 }), usage({ session: 'a', id: 'm3', out: 9e3, speed: 'fast' })]);
  put('.claude/projects/p/b.jsonl', [{ type: 'session-owner', accountUuid: 'uuid-1' }, usage({ session: 'b', id: 'm2', out: 5e3 })]);
  const planner = { type: 'PLANNER_RESPONSE', created_at: at(H), model: 'gemini-4-neon-high', input_tokens: 1e6, output_tokens: 0 };
  put('.gemini/antigravity-cli/brain/g-sub/.system_generated/logs/transcript_full.jsonl', [planner]);
  const db = new DatabaseSync(join(home, '.gemini', 'antigravity-cli', 'conversation_summaries.db'));
  db.exec("create table conversation_summaries (conversation_id text, parent_conversation_id text); insert into conversation_summaries values ('g-sub', 'g'), ('g', '')");
  db.close();
  const soon = Math.round(Date.now() / 1000) + 3600;
  const count = (input, cached, out, used) => ({ type: 'event_msg', timestamp: at(H), payload: { type: 'token_count',
    info: { total_token_usage: { input_tokens: input, cached_input_tokens: cached, output_tokens: out } },
    rate_limits: { plan_type: 'plus', primary: { used_percent: used, window_minutes: 300, resets_at: soon }, secondary: { used_percent: 1, window_minutes: 10080, resets_at: soon } } } });
  // 1M in, half of it cached, then as much again: $8.40 in all.
  put('.codex/sessions/x.jsonl', [{ type: 'turn_context', payload: { model: 'gpt-6.3-astra' } }, count(1e6, 5e5, 0, 20), { ...count(2e6, 1e6, 0, 40), timestamp: at(H / 2) }]);

  const tool = (...args) => spawnSync(process.execPath, [target, ...args], { env: { ...process.env, USERPROFILE: home, HOME: home }, encoding: 'utf8' });
  const first = tool('--offline');
  check('runs offline', [first.status, first.stderr], [0, '']);
  check('Codex spent since its window opened', /^  5h +40% used, resets .*, \$8\.4 spent, whole about \$21$/m.test(first.stdout), true);
  check('an account never read is listed', first.stdout.includes(`claude  ${id1}  claude_pro, limits never read here`), true);
  check('a fast call has no price', first.stdout.includes('claude claude-opus-5-5 (fast) (9k tokens)'), true);
  tool('--offline');
  const kept = () => readFileSync(join(home, '.model-router', 'readings.jsonl'), 'utf8');
  check('one reading kept once', kept().trim().split('\n').length, 1);
  check('no address kept or shown', /@/.test(kept() + first.stdout), false);
  check('a word for an account', [tool('--name', id1, 'mine').status, tool('--offline').stdout.includes(`claude  mine (${id1})`)], [0, true]);
  check('json holds the readings', JSON.parse(tool('--offline', '--json').stdout).readings.map((r) => r.account), ['codex']);
  check('an unknown argument is refused', tool('--ofline').status, 1);

  // Claude's and agy's calls reach the sizes through the same records, with a reading of each put in.
  const src = readFileSync(target, 'utf8').replace('if (process.argv[1]', 'export { claudeCalls, agyCalls };\nif (process.argv[1]');
  const open = join(home, 'open.mjs');
  writeFileSync(open, src);
  const inner = await import(pathToFileURL(open));
  const led = inner.readLedger(home);
  const since = Date.now() - 24 * H;
  check("Claude's calls", inner.claudeCalls(home, since, led).map((c) => [c.account, c.model, c.tokens.out]),
    [[id1, 'claude-opus-5-5', 5e3], [id1, 'claude-opus-5-5 (fast)', 9e3], [id1, 'claude-opus-5-5', 5e3]]);
  check("a subagent's call is its parent's account's", inner.agyCalls(home, since, led).map((c) => c.account), [u.accountId(other)]);
} finally {
  rmSync(home, { recursive: true, force: true });
}

const win = (o) => ({ window: '7d', pool: 'all', used: 0.4, step: 0, resets: new Date(now + H).toISOString(), spent: [4, 4], size: [10, 10], ...o });
const keep = (o) => ({ v: 1, time: new Date(now - 48 * H).toISOString(), tool: 'claude', account: 'aa', plan: 'pro', windows: [win(o)] });
const told = (list) => u.report(list, new Map(), {}, now)[1];
check('a window since reset', /^  7d +40% used then, reset since/.test(told([keep({ resets: new Date(now - H).toISOString() })])), true);
check('an earlier size is kept', told([keep({}), keep({ used: 0.01, size: null })]).endsWith('whole about $10 when last sized'), true);

console.log(failed ? `${failed} failed, ${passed} passed` : `${passed} checks passed`);
process.exit(failed ? 1 : 0);
