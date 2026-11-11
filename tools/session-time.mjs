// Where house-style's sessions spent their time, from this device's transcripts. A measurement
// to read: it decides nothing and changes nothing.
//   node tools/session-time.mjs [from] [to]      dates as 2026-11-06; without them, everything
// Every stretch between two events of a transcript goes to exactly one bucket, so the buckets
// sum to the sessions' length:
//   model      the model thinking or writing: the only stretch that spends tokens
//   tool: …    a tool running in the foreground, by kind
//   idle: …    the turn had ended and the session sat until a background run reported, by the
//              kind of the background command started last
//   owner      until the owner's next message (under 30 minutes), or away (longer)
// A background run's report arrives in the transcript as a user message: it is told from the
// owner's by its <task-notification> opening. Counted as the owner's, it hid 5.5 hours of
// waiting on fault runs (LESSONS.md, 2026-11-11).
import { readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const dir = join(homedir(), '.claude', 'projects', 'C--Coding-house-style');
const FROM = process.argv[2] ? Date.parse(process.argv[2] + 'T00:00:00') : -Infinity;
const TO = process.argv[3] ? Date.parse(process.argv[3] + 'T24:00:00') : Infinity;
const kindOf = (cmd) => (/faults\.mjs|plant|fault/i.test(cmd) ? 'fault runs'
  : /\.test\.mjs|tooling\.sh|check-shared|align\.mjs|tokens\.mjs/.test(cmd) ? 'suites and checks'
  : /serve\.mjs/.test(cmd) ? 'a server' : /measure\/|picture|screenshot|\.png|\.webp/i.test(cmd) ? 'measuring, pictures'
  : /\bgit (commit|push)/.test(cmd) ? 'git commit, push' : 'other shell');

const bucket = {};
const add = (k, ms) => { bucket[k] = (bucket[k] ?? 0) + ms; };
const runs = {};
const calls = new Set();
let owners = 0, reports = 0, sessions = 0;

for (const f of readdirSync(dir).filter((x) => x.endsWith('.jsonl'))) {
  let prev = null, lastBackground = 'other shell', any = false;
  const started = new Map();
  for (const line of readFileSync(join(dir, f), 'utf8').split('\n')) {
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    if (o.isSidechain || !o.timestamp || !o.message || (o.type !== 'assistant' && o.type !== 'user')) continue;
    const t = Date.parse(o.timestamp);
    if (t < FROM || t >= TO) continue;
    any = true;
    const c = o.message.content;
    const gap = prev === null ? 0 : t - prev.t;
    if (o.type === 'assistant') {
      add('model', Math.min(gap, 15 * 60000));
      if (o.message.id && o.message.usage) calls.add(o.message.id);
      for (const x of Array.isArray(c) ? c : []) {
        if (x.type !== 'tool_use') continue;
        const shell = x.name === 'Bash' || x.name === 'PowerShell';
        const kind = shell ? kindOf(String(x.input?.command ?? '')) : x.name === 'Edit' || x.name === 'Write' ? 'Edit, Write'
          : x.name === 'Read' || x.name === 'Grep' || x.name === 'Glob' ? 'Read, Grep' : x.name === 'AskUserQuestion' ? 'a question asked' : 'other tools';
        const background = shell && Boolean(x.input?.run_in_background);
        started.set(x.id, { kind, t, background });
        if (background) lastBackground = kind;
      }
      prev = { t, type: 'assistant' };
      continue;
    }
    const parts = Array.isArray(c) ? c : [];
    const results = parts.filter((x) => x.type === 'tool_result');
    const text = typeof c === 'string' ? c : parts.filter((x) => x.type === 'text').map((x) => x.text).join(' ');
    if (results.length) {
      const first = started.get(results[0].tool_use_id);
      add(!first ? 'tool: other tools' : first.kind === 'a question asked' ? 'owner (a question asked)'
        : `tool: ${first.kind}${first.background ? ' (started in the background)' : ''}`, gap);
      for (const r of results) {
        const s = started.get(r.tool_use_id);
        if (!s || s.background) continue;
        runs[s.kind] ??= [0, 0];
        runs[s.kind][0]++;
        runs[s.kind][1] += t - s.t;
      }
      prev = { t, type: 'tool' };
    } else if (/^\s*<task-notification>/.test(text)) {
      reports++;
      add(prev?.type === 'assistant' ? `idle: waiting on ${lastBackground}` : 'model', gap);
      prev = { t, type: 'report' };
    } else if (o.isMeta || /^\s*<(local-command|command-name|system-reminder)/.test(text)) {
      add('owner', Math.min(gap, 30 * 60000));
      prev = { t, type: 'meta' };
    } else {
      owners++;
      add(gap < 30 * 60000 ? 'owner' : 'owner away', gap);
      prev = { t, type: 'owner' };
    }
  }
  if (any) sessions++;
}

const hours = (ms) => (ms / 3600000).toFixed(1).padStart(6) + ' h';
const total = Object.values(bucket).reduce((a, b) => a + b, 0);
console.log(`sessions ${sessions}; the owner's messages ${owners}; background reports ${reports}; model calls ${calls.size}`);
console.log(`all stretches: ${hours(total)}\n`);
for (const [k, v] of Object.entries(bucket).sort((a, b) => b[1] - a[1])) {
  if (v > 60000) console.log(`${hours(v)} ${(100 * v / total).toFixed(0).padStart(3)}%  ${k}`);
}
console.log('\nforeground runs by kind (count, total, mean):');
for (const [k, [n, ms]] of Object.entries(runs).sort((a, b) => b[1][1] - a[1][1])) {
  console.log(`${String(n).padStart(5)}  ${hours(ms)}  ${(ms / n / 1000).toFixed(0).padStart(4)} s  ${k}`);
}
