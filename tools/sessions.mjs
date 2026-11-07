// How the house's sessions spent their context, from this device's transcripts, and what a
// handover at a given context would have cost instead. A measurement to read: it decides nothing
// and changes nothing.
//   node tools/sessions.mjs [reread] [read-weight]
// reread: what a fresh session reads again to go on (default 0: the next step is a new subject;
// try 40000 for one on the same files). read-weight: a cached read against an input token
// (default 0.1, the API's price; a subscription's limits may count it higher).
// Cost is in input-token equivalents at the API's prices: input 1, cache write 1.25 (5 min) or
// 2 (1 h), cache read the read weight, output 5. A replayed handover comes at the first owner
// message after the context passes the threshold: the fresh session opens as the real one did,
// plus the reread, both written, plus 4,000 tokens of output for § Now.
import { readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const REREAD = Number(process.argv[2] ?? 0);
const RW = Number(process.argv[3] ?? 0.1);
const HANDOVER_OUT = 4000;
const root = join(homedir(), '.claude', 'projects');

const shellKind = (cmd) => (/faults\.mjs/.test(cmd) ? 'faults' : /\.test\.mjs|suite|tooling\.sh|check-shared/.test(cmd) ? 'tests'
  : /screenshot|picture|png/i.test(cmd) ? 'pictures' : /\bgit /.test(cmd) ? 'git' : /\b(cat|sed -n|head|tail|grep|awk)\b/.test(cmd) ? 'reading' : 'other');

const sessions = [];
for (const folder of readdirSync(root).filter((n) => /--Coding-/.test(n))) {
  for (const n of readdirSync(join(root, folder)).filter((f) => f.endsWith('.jsonl'))) {
    const calls = new Map();
    let human = false;
    for (const line of readFileSync(join(root, folder, n), 'utf8').split('\n')) {
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      if (o.isSidechain) continue;
      const content = o.message?.content;
      if (o.type === 'user' && (typeof content === 'string'
        || (Array.isArray(content) && content.some((x) => x.type === 'text') && !content.some((x) => x.type === 'tool_result')))) human = true;
      const u = o.message?.usage;
      if (o.type !== 'assistant' || !u || !o.message.id) continue;
      const c = calls.get(o.message.id) ?? { t: Date.parse(o.timestamp), human, tools: [] };
      c.input = u.input_tokens ?? 0;
      c.cc = u.cache_creation_input_tokens ?? 0;
      c.w1h = u.cache_creation?.ephemeral_1h_input_tokens ?? 0;
      c.w5m = u.cache_creation ? (u.cache_creation.ephemeral_5m_input_tokens ?? 0) : c.cc;
      c.cr = u.cache_read_input_tokens ?? 0;
      c.out = u.output_tokens ?? 0;
      c.ctx = c.input + c.cc + c.cr;
      for (const x of content ?? []) {
        if (x.type !== 'tool_use') continue;
        const name = x.name === 'Bash' || x.name === 'PowerShell' ? `shell (${shellKind(String(x.input?.command ?? ''))})`
          : x.name.startsWith('mcp__') ? 'connectors' : x.name;
        c.tools.push(name);
      }
      calls.set(o.message.id, c);
      human = false;
    }
    const list = [...calls.values()].filter((c) => c.ctx > 0).sort((a, b) => a.t - b.t);
    if (list.length >= 3) sessions.push({ id: n.slice(0, 8), project: folder.replace(/^.*--Coding-(Projects-)?/, ''), calls: list });
  }
}

const writes = (c) => 1.25 * c.w5m + 2 * c.w1h;
const rate = (c) => (c.cc ? writes(c) / c.cc : 2);
const cost = (c) => c.input + writes(c) + RW * c.cr + 5 * c.out;
const rebuilt = (c) => c.cc > 0.5 * c.ctx; // the cache was gone: the whole context written again

function replay(s, T) {
  const open = s.calls[0].ctx;
  let offset = 0, total = 0, handovers = 0, due = false;
  for (const c of s.calls) {
    if (c.ctx - offset > T) due = true;
    if (due && c.human && c.ctx - offset > open + REREAD) {
      handovers++;
      total += 2 * (open + REREAD) + 5 * HANDOVER_OUT;
      offset = c.ctx - (open + REREAD);
      due = false;
    }
    if (!offset) { total += cost(c); continue; }
    const written = rebuilt(c) ? Math.max(c.cc - offset, 0) : c.cc;
    total += c.input + rate(c) * written + RW * Math.max(c.ctx - offset - c.input - written, 0) + 5 * c.out;
  }
  return { total, handovers };
}

const k = (x) => `${Math.round(x / 1000)}k`;
const M = (x) => `${(x / 1e6).toFixed(1)}M`;
const pct = (a, b) => `${Math.round((a / b) * 100)}%`;
const Ts = [60e3, 80e3, 100e3, 150e3, 200e3, 300e3];

let all = 0, base = 0, reads = 0, wr = 0, outs = 0, nCalls = 0, multi = 0;
const replayed = Object.fromEntries(Ts.map((T) => [T, 0]));
const growth = {};
let carriedAll = 0;
console.log(`session  project      calls  opened  peak  cost   past 200k`);
for (const s of sessions) {
  const open = s.calls[0].ctx;
  const sCost = s.calls.reduce((a, c) => a + cost(c), 0);
  all += sCost; nCalls += s.calls.length;
  for (const c of s.calls) {
    base += RW * Math.min(open, c.cr); reads += RW * c.cr; wr += writes(c); outs += 5 * c.out;
    if (c.tools.length > 1) multi++;
  }
  // Each call's growth over the one before is put to what the call before ran, or to the owner's
  // message; carried is that growth reread by every later call of the session.
  for (let i = 1; i < s.calls.length; i++) {
    const g = Math.max(s.calls[i].ctx - s.calls[i - 1].ctx, 0);
    const carried = g * RW * (s.calls.length - 1 - i);
    carriedAll += carried;
    const keys = s.calls[i].human ? ['owner message and reply'] : s.calls[i - 1].tools.length ? [...new Set(s.calls[i - 1].tools)] : ['own text'];
    for (const key of keys) { growth[key] ??= 0; growth[key] += carried / keys.length; }
  }
  for (const T of Ts) replayed[T] += replay(s, T).total;
  const i = s.calls.findIndex((c) => c.ctx > 200e3);
  const past = i < 0 ? '' : `${s.calls.length - i} calls, ${s.calls.slice(i).filter((c) => c.human).length} owner messages`;
  console.log(`${s.id} ${s.project.slice(0, 12).padEnd(12)} ${String(s.calls.length).padStart(5)} ${k(open).padStart(7)} ${k(Math.max(...s.calls.map((c) => c.ctx))).padStart(5)} ${M(sCost).padStart(6)}  ${past}`);
}
console.log(`\n${sessions.length} sessions, ${nCalls} calls (${multi} ran more than one tool), cost ${M(all)}:`);
console.log(`  rereading each session's opening ${pct(base, all)}, rereading what it added ${pct(reads - base, all)}, writing ${pct(wr, all)}, output ${pct(outs, all)}`);
console.log(`what was added, by the cost of carrying it to the session's end:`);
for (const [key, v] of Object.entries(growth).sort((a, b) => b[1] - a[1]).slice(0, 10)) console.log(`  ${key.padEnd(24)} ${pct(v, carriedAll).padStart(4)}`);
console.log(`a handover from (reread ${k(REREAD)}, read weight ${RW}), saved against what happened:`);
console.log('  ' + Ts.map((T) => `${k(T)} ${Math.round((1 - replayed[T] / all) * 100)}%`).join(', '));
