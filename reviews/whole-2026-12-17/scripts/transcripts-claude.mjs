// Extracts rule-4-clean aggregate metrics from Claude Code's local records on this device:
//   - projects/<slug>/<session>.jsonl (top-level sessions) and projects/<slug>/<session>/subagents/*.jsonl
//   - stats-cache.json (account-wide tokens by model and month; not split by project)
// For the house projects (owner-kinds.mjs; Claude Code's C--Coding-Specs, spec writing for them, is a
// house bucket of its own): sessions, calls, tokens by model, opening and peak context, context
// warnings (context.mjs) and compactions, /clear, hook refusals by rule, owner declines, shell
// errors by kind, edit misses, subagent calls and files, time by bucket, work kind, and the owner's
// messages by the six kinds. Excluded projects and all other folders are counted in totals only,
// never by name. Raw text, session ids and paths never reach the output.
// Usage: node reviews/whole-2026-12-17/scripts/transcripts-claude.mjs [--claude <dir>] [--device <name>] [--out <file> | --stdout]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  classifyWorkspace,
  createOwnerCounters,
  isSystemNoise,
  readDeviceName,
  recordOwnerMessage,
} from './owner-kinds.mjs';

const WARN_RE = /Context \d+k \(opened at \d+k\): past \d+k/;
const MAX_STEP_MS = 15 * 60_000;
const MAX_OWNER_GAP_MS = 30 * 60_000;
const MAX_BACKGROUND_GAP_MS = 2 * 60 * 60_000;
const SHELLS = new Set(['Bash', 'PowerShell']);
const AGENT_TOOLS = new Set(['Agent', 'Task']);

// The same rules as transcripts-agy.mjs, so the two CLIs' counts compare.
function classifyHookRefusal(text) {
  if (/Do not edit files in place with sed -i|sed-in-place/i.test(text)) return 'sedInPlace';
  if (/Do not write files from an inline node|inline-node-write/i.test(text)) return 'inlineNodeWrite';
  if (/Do not write files from an inline python|inline-python-write/i.test(text)) return 'inlinePythonWrite';
  if (/Do not pass -F \.git\/COMMIT_EDITMSG|commit-editmsg/i.test(text)) return 'commitEditmsg';
  if (/Do not watch logs with tail|tail-follow/i.test(text)) return 'tailFollow';
  return 'other';
}

function classifyShellFailure(text) {
  if (/Token '&&'|Token '\|\|'|not a valid statement separator|unexpected token '&&'/i.test(text)) return 'psChain';
  if (/CommandNotFoundException|not recognized as|command not found|Die Benennung/i.test(text)) return 'cmdNotFound';
  if (/ParserError|SyntaxError|MissingEndCurlyBrace|UnexpectedToken/i.test(text)) return 'syntax';
  if (/pre-commit:|commit-msg:|hook declined/i.test(text)) return 'gitHook';
  if (/\bFAIL\b|AssertionError|not ok |failed \d+/i.test(text)) return 'testFail';
  return 'other';
}

function classifyWorkKind(s) {
  if (s.carryHits > 0) return 'carry';
  if (s.testCmds > 0 && s.codeEdits === 0 && s.docEdits === 0) return 'checks_and_tests';
  if (s.codeEdits > 0) return 'coding';
  if (s.docEdits > 0) return 'docs_and_review';
  if (s.reads > 0) return 'exploration_read_only';
  return 'other';
}

/** A Claude Code project folder's slug to a project and group; Specs is house work, the root apart. */
export function classifySlug(slug) {
  if (/(?:^|--)Coding-Specs$/i.test(slug)) return { project: 'Specs', group: 'house' };
  if (/--Coding$/i.test(slug)) return { project: 'Coding root', group: 'unknown' };
  return classifyWorkspace(slug);
}

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return Math.round(sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))]);
}

const minutes = (ms) => Math.round((ms / 60_000) * 10) / 10;
const monthOf = (ms) => (Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString().slice(0, 7) : 'unknown');
const emptyTokens = () => ({ input: 0, cacheWrite: 0, cacheRead: 0, output: 0 });
function addTokens(dst, src) {
  for (const k of Object.keys(dst)) dst[k] += src[k] || 0;
}
const bump = (obj, key, n = 1) => { obj[key] = (obj[key] || 0) + n; };

function textOf(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((x) => (typeof x === 'string' ? x : x?.text ?? (typeof x?.content === 'string' ? x.content : ''))).join('\n');
  return '';
}

function readLines(path) {
  try { return readFileSync(path, 'utf8').split('\n'); } catch { return []; }
}

/** Calls of one file by message id (a streamed message is written more than once; the last usage holds). */
function readCalls(lines) {
  const calls = new Map();
  for (const line of lines) {
    if (!line.includes('"assistant"')) continue;
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    const u = o.message?.usage;
    if (o.type !== 'assistant' || !u || !o.message.id) continue;
    calls.set(o.message.id, {
      model: String(o.message.model || 'unknown'),
      input: u.input_tokens || 0,
      cacheWrite: u.cache_creation_input_tokens || 0,
      cacheRead: u.cache_read_input_tokens || 0,
      output: u.output_tokens || 0,
    });
  }
  return calls;
}

/** One top-level session: everything counted for it, raw text dropped once classified. */
function readSession(lines) {
  const s = {
    calls: new Map(),
    tools: new Map(), // tool_use id -> name
    signals: { carryHits: 0, testCmds: 0, codeEdits: 0, docEdits: 0, reads: 0 },
    shellCalls: 0,
    agentCalls: 0,
    hookRefusals: {},
    ownerDeclines: 0,
    shellErrors: {},
    editNotFound: 0,
    contextWarnings: 0,
    compactions: 0,
    clearCommands: 0,
    compactCommands: 0,
    owner: [], // { ts, text }
    time: { model: 0, tool: 0, owner: 0, background: 0, away: 0 },
    firstTs: NaN,
  };
  let prevTs = NaN;
  for (const line of lines) {
    if (!line.trim()) continue;
    if (WARN_RE.test(line)) s.contextWarnings++;
    if (!line.includes('"user"') && !line.includes('"assistant"') && !line.includes('compact')) continue;
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    if (o.type === 'system' && o.subtype === 'compact_boundary') s.compactions++;
    if (o.isCompactSummary) continue;
    if (o.type !== 'user' && o.type !== 'assistant') continue;
    if (o.isSidechain || o.isMeta) continue;

    const ts = Date.parse(o.timestamp);
    const gap = Number.isFinite(ts) && Number.isFinite(prevTs) ? Math.max(0, ts - prevTs) : NaN;
    if (Number.isFinite(ts) && !Number.isFinite(s.firstTs)) s.firstTs = ts;
    const content = o.message?.content;
    let bucket;

    if (o.type === 'assistant') {
      bucket = 'model';
      const u = o.message?.usage;
      if (u && o.message.id) {
        s.calls.set(o.message.id, {
          model: String(o.message.model || 'unknown'),
          input: u.input_tokens || 0,
          cacheWrite: u.cache_creation_input_tokens || 0,
          cacheRead: u.cache_read_input_tokens || 0,
          output: u.output_tokens || 0,
        });
      }
      for (const x of Array.isArray(content) ? content : []) {
        if (x?.type !== 'tool_use' || s.tools.has(x.id)) continue;
        const name = String(x.name || '');
        s.tools.set(x.id, name);
        const inp = x.input || {};
        const path = String(inp.file_path || inp.notebook_path || inp.path || '');
        const cmd = String(inp.command || '');
        if (/CARRY\.md|carry-H\d/i.test(path + cmd)) s.signals.carryHits++;
        if (SHELLS.has(name)) {
          s.shellCalls++;
          if (/faults\.mjs|\.test\.mjs|node --test|tooling\.sh|check-shared|playwright|suite/i.test(cmd)) s.signals.testCmds++;
        } else if (AGENT_TOOLS.has(name)) {
          s.agentCalls++;
        } else if (name === 'Edit' || name === 'Write' || name === 'NotebookEdit') {
          if (/\.md$/i.test(path)) s.signals.docEdits++;
          else s.signals.codeEdits++;
        } else if (name === 'Read' || name === 'Grep' || name === 'Glob') {
          s.signals.reads++;
        }
      }
    } else if (Array.isArray(content) && content.some((x) => x?.type === 'tool_result')) {
      bucket = 'tool';
      for (const x of content) {
        if (x?.type !== 'tool_result' || !x.is_error) continue;
        const text = textOf(x.content);
        const tool = s.tools.get(x.tool_use_id) || '';
        if (/PreToolUse:\w+ hook error/i.test(text)) bump(s.hookRefusals, classifyHookRefusal(text));
        else if (/doesn't want to proceed|tool use was rejected|Permission for this action was denied/i.test(text)) s.ownerDeclines++;
        else if (/String to replace not found/i.test(text)) s.editNotFound++;
        else if (SHELLS.has(tool)) bump(s.shellErrors, classifyShellFailure(text));
      }
    } else {
      const text = textOf(content);
      const slash = text.match(/<command-name>\/?([\w-]+)<\/command-name>/);
      if (slash) {
        if (slash[1] === 'clear') s.clearCommands++;
        if (slash[1] === 'compact') s.compactCommands++;
        bucket = 'owner';
      } else if (isSystemNoise(text)) {
        bucket = 'background';
      } else {
        bucket = 'owner';
        s.owner.push({ ts, text });
      }
    }

    if (Number.isFinite(gap)) {
      const cap = bucket === 'owner' ? MAX_OWNER_GAP_MS : bucket === 'background' ? MAX_BACKGROUND_GAP_MS : MAX_STEP_MS;
      if (bucket === 'owner' || bucket === 'background') {
        if (gap < cap) s.time[bucket] += gap;
        else s.time.away += gap;
      } else {
        s.time[bucket] += Math.min(gap, cap);
        s.time.away += Math.max(0, gap - cap);
      }
    }
    if (Number.isFinite(ts)) prevTs = ts;
  }
  return s;
}

function newProjectBucket() {
  return {
    sessions: 0,
    subagentFiles: 0,
    calls: 0,
    tokens: emptyTokens(),
    subagentTokens: emptyTokens(),
    byModel: {},
    openings: [],
    peaks: [],
    endedPast150k: 0,
    contextWarnings: 0,
    compactions: 0,
    clearCommands: 0,
    compactCommands: 0,
    hookRefusals: { total: 0, byRule: {} },
    ownerDeclines: 0,
    shellFriction: { shellCalls: 0, errors: 0, byKind: {} },
    editNotFound: 0,
    agentCalls: 0,
    ownerMessages: 0,
    activeMs: 0,
  };
}

function summary() {
  return { sessions: 0, subagentFiles: 0, calls: 0, tokens: emptyTokens() };
}

function sumCalls(calls) {
  const t = emptyTokens();
  for (const c of calls.values()) addTokens(t, c);
  return t;
}

function readStatsCache(claudeDir) {
  const p = join(claudeDir, 'stats-cache.json');
  if (!existsSync(p)) return { present: false };
  let s;
  try { s = JSON.parse(readFileSync(p, 'utf8')); } catch { return { present: true, parseError: true }; }
  const modelUsage = {};
  for (const [m, u] of Object.entries(s.modelUsage || {})) {
    modelUsage[m] = {
      input: u.inputTokens || 0,
      cacheWrite: u.cacheCreationInputTokens || 0,
      cacheRead: u.cacheReadInputTokens || 0,
      output: u.outputTokens || 0,
    };
  }
  const byMonth = {};
  for (const d of s.dailyModelTokens || []) {
    const month = String(d.date || '').slice(0, 7) || 'unknown';
    byMonth[month] ||= {};
    for (const [m, n] of Object.entries(d.tokensByModel || {})) bump(byMonth[month], m, n);
  }
  return {
    present: true,
    accountWide: true,
    lastComputedDate: s.lastComputedDate || null,
    firstSessionMonth: String(s.firstSessionDate || '').slice(0, 7) || null,
    totalSessions: s.totalSessions || 0,
    modelUsage,
    byMonth,
  };
}

export function analyzeClaude({ claudeDir = join(homedir(), '.claude'), device } = {}) {
  const projectsDir = join(claudeDir, 'projects');
  const totals = { sessions: 0, byGroup: { house: 0, excluded_project: 0, non_house: 0, unknown: 0 } };
  const byProject = {};
  const byModel = {};
  const byMonth = {};
  const workKinds = {};
  const subagents = { files: 0, byModel: {} };
  const time = { model: 0, tool: 0, owner: 0, background: 0, away: 0 };
  const ownerMessages = createOwnerCounters();
  const others = { excluded_project: summary(), non_house: summary(), unknown: summary() };
  const openings = [];
  const peaks = [];

  const slugs = existsSync(projectsDir) ? readdirSync(projectsDir).filter((n) => statSync(join(projectsDir, n)).isDirectory()) : [];
  for (const slug of slugs) {
    const { project, group } = classifySlug(slug);
    const dir = join(projectsDir, slug);
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.jsonl'))) {
      const lines = readLines(join(dir, f));
      const subDir = join(dir, f.replace(/\.jsonl$/, ''), 'subagents');
      const subFiles = existsSync(subDir) ? readdirSync(subDir).filter((n) => n.endsWith('.jsonl')) : [];

      if (group !== 'house') {
        const calls = readCalls(lines);
        if (!calls.size) continue;
        totals.sessions++;
        totals.byGroup[group] = (totals.byGroup[group] || 0) + 1;
        const o = others[group] || others.unknown;
        o.sessions++;
        o.calls += calls.size;
        addTokens(o.tokens, sumCalls(calls));
        for (const sf of subFiles) {
          o.subagentFiles++;
          addTokens(o.tokens, sumCalls(readCalls(readLines(join(subDir, sf)))));
        }
        continue;
      }

      const s = readSession(lines);
      if (!s.calls.size) continue;
      totals.sessions++;
      totals.byGroup.house++;
      const pb = (byProject[project] ||= newProjectBucket());
      const month = monthOf(s.firstTs);
      const mb = (byMonth[month] ||= { sessions: 0, calls: 0, tokens: emptyTokens() });
      const list = [...s.calls.values()];
      const ctx = list.map((c) => c.input + c.cacheWrite + c.cacheRead).filter((n) => n > 0);
      const tokens = sumCalls(s.calls);

      pb.sessions++;
      pb.calls += list.length;
      addTokens(pb.tokens, tokens);
      mb.sessions++;
      mb.calls += list.length;
      addTokens(mb.tokens, tokens);
      if (ctx.length) {
        const peak = Math.max(...ctx);
        pb.openings.push(ctx[0]);
        pb.peaks.push(peak);
        openings.push(ctx[0]);
        peaks.push(peak);
        if (ctx[ctx.length - 1] >= 150_000) pb.endedPast150k++;
      }
      const sessionModels = new Set();
      for (const c of list) {
        bump(pb.byModel, c.model);
        const m = (byModel[c.model] ||= { sessions: 0, calls: 0, tokens: emptyTokens() });
        m.calls++;
        addTokens(m.tokens, c);
        sessionModels.add(c.model);
      }
      for (const m of sessionModels) byModel[m].sessions++;

      pb.contextWarnings += s.contextWarnings;
      pb.compactions += s.compactions;
      pb.clearCommands += s.clearCommands;
      pb.compactCommands += s.compactCommands;
      for (const [rule, n] of Object.entries(s.hookRefusals)) {
        pb.hookRefusals.total += n;
        bump(pb.hookRefusals.byRule, rule, n);
      }
      pb.ownerDeclines += s.ownerDeclines;
      pb.shellFriction.shellCalls += s.shellCalls;
      for (const [kind, n] of Object.entries(s.shellErrors)) {
        pb.shellFriction.errors += n;
        bump(pb.shellFriction.byKind, kind, n);
      }
      pb.editNotFound += s.editNotFound;
      pb.agentCalls += s.agentCalls;

      let active = 0;
      for (const [k, ms] of Object.entries(s.time)) {
        time[k] += ms;
        if (k !== 'away') active += ms;
      }
      pb.activeMs += active;

      for (const { ts, text } of s.owner) {
        const rec = recordOwnerMessage(ownerMessages, text, { project, month: monthOf(Number.isFinite(ts) ? ts : s.firstTs) });
        if (rec.counted) pb.ownerMessages++;
      }

      const wk = classifyWorkKind(s.signals);
      const w = (workKinds[wk] ||= { sessions: 0, calls: 0, tokens: emptyTokens(), activeMinutes: 0 });
      w.sessions++;
      w.calls += list.length;
      addTokens(w.tokens, tokens);
      w.activeMinutes = Math.round((w.activeMinutes + active / 60_000) * 10) / 10;

      for (const sf of subFiles) {
        pb.subagentFiles++;
        subagents.files++;
        for (const c of readCalls(readLines(join(subDir, sf))).values()) {
          addTokens(pb.subagentTokens, c);
          const m = (subagents.byModel[c.model] ||= { calls: 0, tokens: emptyTokens() });
          m.calls++;
          addTokens(m.tokens, c);
        }
      }
    }
  }

  const projectsOut = {};
  for (const [name, p] of Object.entries(byProject).sort(([a], [b]) => a.localeCompare(b))) {
    const { openings: o, peaks: pk, activeMs, ...rest } = p;
    projectsOut[name] = {
      ...rest,
      activeMinutes: minutes(activeMs),
      context: {
        openingMedian: percentile(o, 0.5),
        openingP90: percentile(o, 0.9),
        peakMedian: percentile(pk, 0.5),
        peakP90: percentile(pk, 0.9),
        peakMax: pk.length ? Math.max(...pk) : 0,
        sessionsPast50k: pk.filter((n) => n >= 50_000).length,
        sessionsPast150k: pk.filter((n) => n >= 150_000).length,
        sessionsPast200k: pk.filter((n) => n >= 200_000).length,
        endedPast150k: p.endedPast150k,
        contextWarnings: p.contextWarnings,
        compactions: p.compactions,
      },
    };
    delete projectsOut[name].endedPast150k;
    delete projectsOut[name].contextWarnings;
    delete projectsOut[name].compactions;
  }

  return {
    source: 'claude-code',
    device: readDeviceName(device),
    generatedAt: new Date().toISOString().slice(0, 10),
    totals,
    house: {
      byProject: projectsOut,
      byModel,
      byMonth,
      workKinds,
      subagents,
      context: {
        openingMedian: percentile(openings, 0.5),
        peakMedian: percentile(peaks, 0.5),
        sessionsPast150k: peaks.filter((n) => n >= 150_000).length,
      },
      timeMinutes: Object.fromEntries(Object.entries(time).map(([k, ms]) => [k, minutes(ms)])),
      ownerMessages,
    },
    excludedProjects: others.excluded_project,
    nonHouse: others.non_house,
    unknown: others.unknown,
    statsCache: readStatsCache(claudeDir),
  };
}

function parseArgs(argv) {
  const opts = { stdout: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--claude' && argv[i + 1]) opts.claudeDir = resolve(argv[++i]);
    else if (argv[i] === '--device' && argv[i + 1]) opts.device = argv[++i];
    else if (argv[i] === '--out' && argv[i + 1]) opts.out = resolve(argv[++i]);
    else if (argv[i] === '--stdout') opts.stdout = true;
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opts = parseArgs(process.argv.slice(2));
  const result = analyzeClaude({ claudeDir: opts.claudeDir, device: opts.device });
  const json = JSON.stringify(result, null, 2) + '\n';
  if (opts.stdout) process.stdout.write(json);
  else {
    const reviewDir = dirname(dirname(fileURLToPath(import.meta.url)));
    const outPath = opts.out || join(reviewDir, 'data', `transcripts-claude-${result.device}.json`);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, json);
    console.log(`wrote ${outPath} (${result.totals.sessions} sessions, ${result.totals.byGroup.house} house)`);
  }
}
