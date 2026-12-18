// What each AI plan has left, and how much it seems to hold: every account's limits as its CLI last
// told them, and each window's size at API prices, worked out from this device's own records.
// A measurement to read: it decides nothing. Checked by tests/usage.test.mjs.
//   node tools/usage.mjs [--offline] [--json]   --offline asks no CLI and shows what was kept
//   node tools/usage.mjs --name <account> <word>   a word of your own for an account's id
//
// Limits: `claude -p "/usage"` and `agy usage --json`, each for the account signed in alone, and the
// limits Codex writes beside its calls (as old as its last call). An account not signed in is shown
// as last seen. Readings are kept in ~/.model-router/readings.jsonl, beside the status line's
// account ledger and, like it, on this device and in no repository: one JSON line each,
// { v: 1, time, tool, account, plan, windows: [{ window: '5h' | '7d', pool, used (0 to 1), step,
// resets, spent: [low, high], size: [low, high] | null }] }, for Agora to import. `account` is the
// first 8 hex characters of the SHA-256 of the address in lower case, `codex` for Codex, whose
// records name none.
//
// Size = what the calls since the window opened cost at API prices, over the share used. Low counts
// only calls known to be the account's; high adds those no account is known for. The ledger decides,
// as Claude's own `session-owner` goes on naming the account a session began on after a /login in it
// (seen 12-17); it serves only a session the ledger does not hold. Not seen: the chat apps and the
// other device, so the true size can be larger. An API dollar is a yardstick, not equal work across
// models.
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const HOUR = 3600e3;
const LENGTH = { '5h': 5 * HOUR, '7d': 168 * HOUR };
const LEAST_USED = 0.05; // under this a size is mostly rounding

// Dollars per million tokens, read 2026-12-18 from the providers' pages: input, cached input, output,
// cache writes (5 min, 1 h). `over`: the prices of a prompt past so many tokens. Gemini's cached
// input is assumed a tenth. A model not here is counted in tokens and named, never guessed.
const PRICES = {
  'claude-fable-5-2': { in: 8, cached: 0.2, out: 40, w5m: 10, w1h: 16 },
  'claude-opus-5-5': { in: 4, cached: 0.2, out: 20, w5m: 5, w1h: 8 },
  'claude-sonnet-5-5': { in: 2, cached: 0.1, out: 10, w5m: 2.5, w1h: 4 },
  'claude-haiku-5-5': {
    in: 0.1, cached: 0.01, out: 0.5, w5m: 0.125, w1h: 0.2,
    over: { tokens: 100e3, in: 0.5, cached: 0.05, out: 2.5, w5m: 0.625, w1h: 1 },
  },
  'gemini-4-neon': { in: 3, cached: 0.3, out: 15 },
  'gpt-6.3-astra': { in: 8, cached: 0.4, out: 40 },
  'gpt-6.2-sol': { in: 2, cached: 0.1, out: 10 },
};

export const accountId = (email) => (email ? createHash('sha256').update(String(email).toLowerCase()).digest('hex').slice(0, 8) : null);
const modelName = (m) => String(m ?? '').replace(/-(?:none|minimal|low|medium|high|xhigh|max)$/, '');

/** A call's cost in dollars, or null for a model whose price is not known. */
export function costOf(model, t) {
  let p = PRICES[modelName(model)];
  if (!p) return null;
  if (p.over && t.in + t.cached + t.w5m + t.w1h > p.over.tokens) p = p.over;
  return (t.in * p.in + t.cached * p.cached + t.out * p.out + t.w5m * (p.w5m ?? p.in) + t.w1h * (p.w1h ?? p.in)) / 1e6;
}

// --- Limits -----------------------------------------------------------------

/** A wall-clock time in a named zone, as epoch milliseconds. */
function inZone(y, mo, d, h, mi, zone) {
  const want = Date.UTC(y, mo, d, h, mi);
  let at = want;
  for (let i = 0; i < 2; i++) { // twice, for a guess on the other side of a clock change
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
    }).formatToParts(at).map((x) => [x.type, Number(x.value)]));
    at += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  }
  return at;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** "Dec 23, 10am (Europe/Berlin)", or the hour alone: the first such time that is not past. */
function resetTime(text, now) {
  const m = /^(?:([A-Z][a-z]{2})[a-z]* (\d{1,2}),? (?:at )?)?(\d{1,2})(?::(\d\d))?\s*([ap])m(?: \(([^)]+)\))?/.exec(text);
  if (!m) return null;
  const hour = (Number(m[3]) % 12) + (m[5] === 'p' ? 12 : 0);
  const zone = m[6] ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const today = new Date(now);
  const tries = m[1]
    ? [0, 1].map((y) => [today.getUTCFullYear() + y, MONTHS.indexOf(m[1].toLowerCase()), Number(m[2])])
    : [-1, 0, 1].map((d) => [today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + d]);
  return tries.map(([y, mo, d]) => inZone(y, mo, d, hour, Number(m[4] ?? 0), zone)).find((t) => t > now - HOUR) ?? null;
}

/** The windows in what `claude -p "/usage"` says, whole per cents. */
export function claudeWindows(text, now) {
  const out = [];
  for (const line of String(text).split('\n')) {
    const m = /^Current (session|week)(?: \(([^)]+)\))?: (\d+(?:\.\d+)?)% used(.*)$/.exec(line.trim());
    if (!m) continue;
    const at = /resets (.+)$/.exec(m[4]);
    const resets = at ? resetTime(at[1], now) : null;
    const pool = !m[2] || m[2] === 'all models' ? 'all' : m[2].toLowerCase();
    out.push({ window: m[1] === 'week' ? '7d' : '5h', pool, used: Number(m[3]) / 100, step: 0.005, resets });
  }
  return out;
}

/** The windows in what `agy usage --json` says, exact fractions. */
export function agyWindows(answer) {
  return (answer?.command?.data?.groups ?? []).flatMap((g) => (g.buckets ?? []).map((b) => ({
    window: b.window === 'weekly' ? '7d' : '5h',
    pool: /gemini/i.test(g.name) ? 'gemini' : 'others',
    used: 1 - b.remaining_fraction,
    step: 0,
    resets: b.reset_time ? Date.parse(b.reset_time) : null,
  })));
}

/** The windows Codex wrote beside a call, whole per cents. */
export function codexWindows(limits) {
  return [limits?.primary, limits?.secondary].filter(Boolean).map((w) => ({
    window: w.window_minutes > 1440 ? '7d' : '5h',
    pool: 'all',
    used: w.used_percent / 100,
    step: 0.005,
    resets: w.resets_at ? w.resets_at * 1000 : null,
  }));
}

// --- Calls ------------------------------------------------------------------

function* linesOf(file, holding) {
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.includes(holding)) continue;
    try { yield JSON.parse(line); } catch { /* a line still being written */ }
  }
}

function filesUnder(dir, since, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) filesUnder(p, since, out);
    else if (e.name.endsWith('.jsonl') && statSync(p).mtimeMs >= since) out.push(p);
  }
  return out;
}

/** Who each session ran on, from the status line's ledger: session → [{ t, account, plan }], in time order. */
export function readLedger(home) {
  const file = join(home, '.model-router', 'accounts.jsonl');
  const sessions = new Map(), accounts = new Map(), byUuid = new Map();
  if (existsSync(file)) {
    for (const e of linesOf(file, '"session"')) {
      const account = accountId(e.account?.email);
      if (!account) continue;
      const tool = e.tool === 'antigravity' ? 'agy' : 'claude';
      if (!sessions.has(e.session)) sessions.set(e.session, []);
      sessions.get(e.session).push({ t: Date.parse(e.time), account });
      accounts.set(`${tool} ${account}`, { tool, account, plan: e.account.plan ?? null });
      if (e.account.id) byUuid.set(e.account.id, account);
    }
  }
  for (const list of sessions.values()) list.sort((a, b) => a.t - b.t);
  return { sessions, accounts, byUuid };
}

/** The account a session was on at a time: a session can change account midway. */
export function accountAt(ledger, session, t) {
  const list = ledger.sessions.get(session);
  if (!list) return null;
  return (list.findLast((e) => e.t <= t) ?? list[0]).account;
}

function claudeCalls(home, since, ledger) {
  const calls = new Map(); // by message: a streamed call is written several times, and files copied
  for (const file of filesUnder(join(home, '.claude', 'projects'), since)) {
    let owner = null;
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      if (!line.includes('"usage"') && !line.includes('"session-owner"')) continue;
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      if (o.type === 'session-owner') { owner = ledger.byUuid.get(o.accountUuid) ?? null; continue; }
      const u = o.message?.usage;
      const t = Date.parse(o.timestamp);
      if (o.type !== 'assistant' || !u || !o.message.id || o.message.model === '<synthetic>' || t < since) continue;
      const write = u.cache_creation_input_tokens ?? 0;
      const w1h = u.cache_creation?.ephemeral_1h_input_tokens ?? 0;
      const tokens = { in: u.input_tokens ?? 0, cached: u.cache_read_input_tokens ?? 0, out: u.output_tokens ?? 0, w5m: write - w1h, w1h };
      const before = calls.get(o.message.id);
      if (before && before.tokens.out >= tokens.out) continue;
      const model = u.speed === 'fast' ? `${o.message.model} (fast)` : o.message.model;
      calls.set(o.message.id, { tool: 'claude', account: accountAt(ledger, o.sessionId, t) ?? owner, t, model, tokens });
    }
  }
  return [...calls.values()];
}

function agyCalls(home, since, ledger) {
  const root = join(home, '.gemini', 'antigravity-cli');
  const brain = join(root, 'brain');
  if (!existsSync(brain)) return [];
  const parents = new Map();
  if (existsSync(join(root, 'conversation_summaries.db'))) {
    const db = new DatabaseSync(join(root, 'conversation_summaries.db'), { readOnly: true });
    for (const r of db.prepare('select conversation_id id, parent_conversation_id parent from conversation_summaries').all()) {
      if (r.parent) parents.set(r.id, r.parent);
    }
    db.close();
  }
  const calls = [];
  for (const id of readdirSync(brain)) {
    const logs = join(brain, id, '.system_generated', 'logs');
    const file = ['transcript_full.jsonl', 'transcript.jsonl'].map((n) => join(logs, n)).find(existsSync);
    if (!file || statSync(file).mtimeMs < since) continue;
    let top = id; // a subagent's calls are its parent's account's
    for (let i = 0; parents.has(top) && i < 10; i++) top = parents.get(top);
    for (const o of linesOf(file, '"PLANNER_RESPONSE"')) {
      const t = Date.parse(o.created_at);
      if (o.type !== 'PLANNER_RESPONSE' || !(t >= since)) continue;
      const tokens = { in: o.input_tokens ?? 0, cached: o.cache_read_tokens ?? 0, out: o.output_tokens ?? 0, w5m: 0, w1h: 0 };
      calls.push({ tool: 'agy', account: accountAt(ledger, top, t), t, model: o.model, tokens });
    }
  }
  return calls;
}

/** Codex's calls, and the last limits it wrote. Its records count up over a session. */
function codexRecords(home, since) {
  const calls = [];
  let last = null;
  for (const file of filesUnder(join(home, '.codex', 'sessions'), since)) {
    let model = null, before = { input_tokens: 0, cached_input_tokens: 0, output_tokens: 0 };
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      if (!line.includes('"turn_context"') && !line.includes('"token_count"')) continue;
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      if (o.type === 'turn_context') { model = o.payload?.model ?? model; continue; }
      if (o.payload?.type !== 'token_count') continue;
      const t = Date.parse(o.timestamp);
      const limits = o.payload.rate_limits;
      if (limits?.primary && (!last || t > last.t)) last = { t, plan: limits.plan_type ?? null, windows: codexWindows(limits) };
      const total = o.payload.info?.total_token_usage;
      if (!total) continue;
      const d = (k) => Math.max((total[k] ?? 0) - (before[k] ?? 0), 0);
      const cached = d('cached_input_tokens');
      const tokens = { in: Math.max(d('input_tokens') - cached, 0), cached, out: d('output_tokens'), w5m: 0, w1h: 0 };
      before = total;
      if (tokens.in + tokens.cached + tokens.out) calls.push({ tool: 'codex', account: 'codex', t, model, tokens });
    }
  }
  return { calls, last };
}

// --- Sizes ------------------------------------------------------------------

const inPool = (tool, pool, model) => {
  if (pool === 'all') return true;
  if (tool === 'agy') return /^gemini/.test(model) === (pool === 'gemini');
  return String(model).includes(pool.split(' ')[0]);
};

/** A window with what was spent in it and the size that makes it. */
export function sized(reading, w, calls) {
  if (!w.resets) return { ...w, spent: null, size: null };
  const start = w.resets - LENGTH[w.window];
  let known = 0, unknown = 0;
  for (const c of calls) {
    if (c.tool !== reading.tool || c.t < start || c.t > reading.t || !inPool(c.tool, w.pool, c.model)) continue;
    const cost = costOf(c.model, c.tokens) ?? 0;
    if (c.account === reading.account) known += cost;
    else if (!c.account) unknown += cost;
  }
  const spent = [known, known + unknown];
  const size = w.used < LEAST_USED || !spent[1] ? null : [spent[0] / (w.used + w.step), spent[1] / (w.used - w.step)];
  return { ...w, spent, size };
}

/** Models with no price here, in tokens, so that a size they are missing from is known to be low. */
export function unpriced(calls) {
  const out = {};
  for (const c of calls) {
    if (costOf(c.model, c.tokens) !== null) continue;
    const key = `${c.tool} ${c.model}`;
    out[key] = (out[key] ?? 0) + c.tokens.in + c.tokens.cached + c.tokens.out + c.tokens.w5m + c.tokens.w1h;
  }
  return out;
}

// --- Running ----------------------------------------------------------------

const ask = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { cwd: tmpdir(), timeout: 60e3, windowsHide: true, maxBuffer: 16e6 }, (error, stdout) => {
    let answer = null;
    try { answer = JSON.parse(stdout); } catch { /* told below as not read */ }
    done({ error: error ? String(error.code ?? error.message).slice(0, 80) : null, answer });
  });
});

async function askClaude(home, now) {
  const { error, answer } = await ask('claude', ['-p', '/usage', '--output-format', 'json']);
  const windows = claudeWindows(answer?.result, now);
  let email = null, plan = null;
  try {
    const o = JSON.parse(readFileSync(join(process.env.CLAUDE_CONFIG_DIR ?? home, '.claude.json'), 'utf8')).oauthAccount;
    email = o?.emailAddress; plan = o?.organizationType ?? null;
  } catch { /* no account is told below */ }
  if (!windows.length || !email) return { tool: 'claude', failed: error ?? 'no limits in its answer' };
  return { tool: 'claude', account: accountId(email), plan, t: now, windows };
}

async function askAgy(home, now, ledger) {
  const { error, answer } = await ask('agy', ['usage', '--json']);
  const windows = agyWindows(answer);
  // Its answer names no account, its log does, written by this same run.
  const log = join(home, '.gemini', 'antigravity-cli', 'cli.log');
  const email = existsSync(log) && statSync(log).mtimeMs >= now - 1000
    ? [...readFileSync(log, 'utf8').matchAll(/authenticated successfully as (\S+@\S+)/g)].at(-1)?.[1] : null;
  if (!windows.length || !email) return { tool: 'agy', failed: error ?? (windows.length ? 'no account in its log' : 'no limits in its answer') };
  const account = accountId(email);
  return { tool: 'agy', account, plan: ledger.accounts.get(`agy ${account}`)?.plan ?? null, t: now, windows };
}

const dollars = ([a, b]) => {
  const f = (x) => (x < 10 ? x.toFixed(1) : String(Math.round(x)));
  return f(a) === f(b) ? `$${f(a)}` : `$${f(a)}–${f(b)}`;
};
const when = (t) => new Date(t).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' });

/** What is known of every account, as lines. `kept` is every reading, oldest first. */
export function report(kept, accounts, names, now) {
  const out = [];
  const all = new Map([...accounts.values()].map((a) => [`${a.tool} ${a.account}`, a]));
  for (const r of kept) all.set(`${r.tool} ${r.account}`, { tool: r.tool, account: r.account, plan: r.plan });
  for (const [key, a] of [...all].sort(([x], [y]) => (x < y ? -1 : 1))) {
    const own = kept.filter((r) => `${r.tool} ${r.account}` === key);
    const last = own.at(-1);
    const name = names[a.account] ? `${names[a.account]} (${a.account})` : a.account;
    out.push(`${a.tool}  ${name}  ${a.plan ?? ''}`.trimEnd() + (last ? `, seen ${when(last.time)}` : ', limits never read here'));
    for (const w of last?.windows ?? []) {
      const label = `  ${w.window} ${w.pool === 'all' ? '' : w.pool}`.padEnd(13);
      const reset = w.resets && Date.parse(w.resets) <= now;
      const sizes = own.flatMap((r) => r.windows.filter((x) => x.window === w.window && x.pool === w.pool && x.size).map((x) => x.size));
      const size = w.size ? `, whole about ${dollars(w.size)}` : sizes.length ? `, whole about ${dollars(sizes.at(-1))} when last sized` : '';
      const pct = `${Math.round(w.used * 100)}% used`;
      out.push(label + (reset ? `${pct} then, reset since (${when(w.resets)})`
        : `${pct}${w.resets ? `, resets ${when(w.resets)}` : ''}${w.spent ? `, ${dollars(w.spent)} spent` : ''}`) + size);
    }
  }
  return out;
}

async function main(args) {
  const home = homedir();
  const folder = join(home, '.model-router');
  const readingsFile = join(folder, 'readings.jsonl');
  const namesFile = join(folder, 'names.json');
  const names = existsSync(namesFile) ? JSON.parse(readFileSync(namesFile, 'utf8')) : {};
  if (args[0] === '--name') {
    if (!/^(?:[0-9a-f]{8}|codex)$/.test(args[1] ?? '') || !args[2]) throw new Error('usage: --name <account id> <word>');
    mkdirSync(folder, { recursive: true });
    writeFileSync(namesFile, `${JSON.stringify({ ...names, [args[1]]: args[2] }, null, 2)}\n`);
    console.log(`${args[1]} is now called ${args[2]}`);
    return;
  }
  const wrong = args.find((a) => a !== '--offline' && a !== '--json');
  if (wrong) throw new Error(`unknown argument: ${wrong}`);

  const now = Date.now();
  const ledger = readLedger(home);
  const asked = args.includes('--offline') ? [] : await Promise.all([askClaude(home, now), askAgy(home, now, ledger)]);
  const since = now - LENGTH['7d'];
  const codex = codexRecords(home, since);
  if (codex.last) asked.push({ tool: 'codex', account: 'codex', plan: codex.last.plan, t: codex.last.t, windows: codex.last.windows });

  const kept = existsSync(readingsFile) ? [...linesOf(readingsFile, '"v":1')] : [];
  const fresh = asked.filter((r) => !r.failed && !kept.some((k) => k.tool === r.tool && k.account === r.account && Date.parse(k.time) >= r.t));
  const calls = fresh.length ? [...claudeCalls(home, since, ledger), ...agyCalls(home, since, ledger), ...codex.calls] : [];
  const iso = (t) => (t ? new Date(t).toISOString() : null);
  for (const r of fresh) {
    const windows = r.windows.map((w) => sized(r, w, calls)).map((w) => ({ ...w, resets: iso(w.resets) }));
    const line = { v: 1, time: iso(r.t), tool: r.tool, account: r.account, plan: r.plan, windows };
    kept.push(line);
    mkdirSync(folder, { recursive: true });
    appendFileSync(readingsFile, `${JSON.stringify(line)}\n`);
  }

  if (args.includes('--json')) {
    const latest = new Map(kept.map((r) => [`${r.tool} ${r.account}`, r]));
    console.log(JSON.stringify({ v: 1, names, readings: [...latest.values()] }, null, 2));
  } else {
    console.log(report(kept, ledger.accounts, names, now).join('\n'));
    const left = Object.entries(unpriced(calls));
    if (left.length) console.log(`no price here, so left out of the dollars: ${left.map(([m, n]) => `${m} (${Math.round(n / 1000)}k tokens)`).join(', ')}`);
    console.log("Dollars are API prices for this device's CLI calls: the chat apps and other devices are not seen.");
  }
  for (const r of asked.filter((x) => x.failed)) {
    console.error(`${r.tool}: limits not read (${r.failed})`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = 1; });
}
