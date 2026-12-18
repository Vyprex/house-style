// The Antigravity (agy) reader of the Stage 3a top-up (03-topup-contract.md, `topup-ab/1`): turns
// agy's local records (brain/<id>/.system_generated/logs/transcript_full.jsonl or transcript.jsonl,
// conversation_summaries.db and history.jsonl) into the normalized sessions topup-ab.mjs counts and
// hands them to topup-git.mjs's buildReport. Nothing is counted here but what was left out; raw text
// stays in memory, or goes to the sample folder, which must lie outside every repository.
// Usage, once reviewed: node reviews/whole-2026-12-17/scripts/topup-agy.mjs [--agy <dir>]
//   [--house <dir>] [--projects <dir>] [--device <name>] [--samples <folder>] [--out <file> | --stdout]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { classifyWorkspace, isSystemNoise, readDeviceName, unwrapOwnerText } from './owner-kinds.mjs';
import { assertClean, bump, CONTRACT, drawSamples, isGuardText, OPENING_PARTS, WINDOW_B, writeSamples } from './topup-ab.mjs';
import { findRepos } from './topup-claude.mjs';
import { buildReport, LEAD } from './topup-git.mjs';

const SINCE = WINDOW_B - LEAD; // as far back as the git index reads
const PAST_RE = /Context \d+k \(opened at \d+k\): past \d+k/; // context.mjs; its line below 150k says no "past"
const HOOK_RE = /^tool call denied by pre-tool hook:\s*/i;
const EXIT_RE = /^Command exited with code (\d+)\b/m;

const TOOL_KINDS = {
  read_file: 'read',
  grep_search: 'search',
  find_by_name: 'search',
  edit_file: 'edit',
  write_file: 'write',
  run_command: 'shell',
  invoke_subagent: 'agent',
};

const isText = (v) => typeof v === 'string';
const emptyOpening = () => Object.fromEntries(OPENING_PARTS.map((p) => [p, null]));

/** A workspace URI or path to a project and group; Specs is house work, matching topup-claude.mjs. */
export function classifyAgyWorkspace(raw) {
  if (isText(raw)) {
    let s = raw.trim();
    try { s = decodeURIComponent(s); } catch { /* keep as-is */ }
    s = s.replace(/^file:\/\/\/?/i, '').replace(/[\\/]+$/, '');
    if (/(?:^|[\\/])Coding[\\/]Specs$/i.test(s)) return { project: 'Specs', group: 'house' };
  }
  return classifyWorkspace(raw);
}

/** A tool call's kind, path and command. */
function toolOf(tc) {
  const name = String(tc?.name || tc?.function?.name || '');
  const args = tc?.args || {};
  const kind = Object.hasOwn(TOOL_KINDS, name) ? TOOL_KINDS[name] : 'other';
  if (kind === 'shell') return isText(args.CommandLine) ? { tool: 'shell', command: args.CommandLine } : { tool: 'other' };
  const path = args.Path ?? args.SearchPath ?? args.SearchDirectory ?? args.DirectoryPath;
  return kind !== 'other' && kind !== 'agent' && isText(path) ? { tool: kind, path } : { tool: kind };
}

/** Who kept a tool from running, or null. Only an error's first words tell: a file read may quote them. */
function refusalOf(text) {
  if (HOOK_RE.test(text)) return isGuardText(text) ? 'guard' : 'otherHook';
  if (/^(?:The user|User) (?:declined|rejected|cancell?ed|denied|doesn't want to)\b/i.test(text)) return 'declined';
  if (/^permission check failed\b[^\n]*permission denied\b|^permission (?:for this action was |to use \S+[\s\S]*? has been )?denied\b|^[^\n]* blocked by (?:policy|sandbox|permission)\b/i.test(text)) {
    return 'denied';
  }
  return null;
}

/** Preserves both error and output while keeping err first for leading refusal checks and avoiding duplicates. */
function combineResultText(err, content) {
  const e = err.trim();
  const c = content.trim();
  if (!e) return content;
  if (!c || e === c || err.includes(c)) return err;
  if (c.startsWith(e)) return content.trimStart();
  return `${err}\n${content}`;
}

/** The owner's answers from an ask_question result, metadata lines removed. */
function askQuestionAnswers(content) {
  const lines = content.split(/\r?\n/);
  const picked = [];
  let inAnswer = false;
  for (const line of lines) {
    const m = /^A\d+:\s*(.*)$/.exec(line);
    if (m) {
      picked.push(m[1].trim());
      inAnswer = true;
    } else if (/^(?:Q\d+:|Created At:|Completed At:|Duration:|Asked At:|Answered At:)/i.test(line.trim())) {
      inAnswer = false;
    } else if (inAnswer && line.trim()) {
      picked[picked.length - 1] = picked[picked.length - 1] ? `${picked[picked.length - 1]}\n${line.trim()}` : line.trim();
    }
  }
  const nonEmpty = picked.filter(Boolean);
  if (nonEmpty.length) return nonEmpty.join('\n');
  return lines
    .filter((l) => !/^(?:Created At|Completed At|Duration|Asked At|Answered At):/i.test(l.trim()))
    .join('\n')
    .trim();
}

/** Workspace URIs and subagent metadata from conversation_summaries.db when present. */
function loadSummaries(agyDir) {
  const dbPath = join(agyDir, 'conversation_summaries.db');
  const map = new Map();
  if (!existsSync(dbPath)) return map;
  let db;
  try {
    db = new DatabaseSync(dbPath, { readOnly: true, readBigInts: true });
    const rows = db.prepare(
      'SELECT conversation_id, workspace_uris, parent_conversation_id, nesting_depth FROM conversation_summaries',
    ).all();
    for (const r of rows) {
      let ws = '';
      if (isText(r.workspace_uris) && r.workspace_uris.trim()) {
        try {
          const parsed = JSON.parse(r.workspace_uris);
          ws = Array.isArray(parsed) ? String(parsed[0] || '') : String(parsed || '');
        } catch {
          ws = r.workspace_uris.replace(/^[\["\s]+|[\]"\s]+$/g, '').split(',')[0] || '';
        }
      }
      map.set(String(r.conversation_id), {
        workspace: ws,
        parentId: r.parent_conversation_id ? String(r.parent_conversation_id) : '',
        nestingDepth: Number(r.nesting_depth || 0),
      });
    }
  } catch {
    return map;
  } finally {
    try { db?.close(); } catch { /* ignore */ }
  }
  return map;
}

/** Workspace links and per-conversation slash commands from history.jsonl when present. */
function loadHistory(agyDir) {
  const histPath = join(agyDir, 'history.jsonl');
  const convToWs = new Map();
  const slashesByConv = new Map();
  if (!existsSync(histPath)) return { convToWs, slashesByConv };
  for (const line of readFileSync(histPath, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    const id = o.conversationId ? String(o.conversationId) : '';
    if (id && o.workspace) convToWs.set(id, String(o.workspace));
    if (o.type === 'slash_command' && id) {
      const t = typeof o.timestamp === 'number' ? o.timestamp : Date.parse(o.timestamp);
      const name = String(o.display || '').trim().split(/\s+/)[0].replace(/^\//, '').toLowerCase();
      if (Number.isFinite(t) && name) {
        let list = slashesByConv.get(id);
        if (!list) {
          list = [];
          slashesByConv.set(id, list);
        }
        list.push({ t, kind: 'slash', name });
      }
    }
  }
  return { convToWs, slashesByConv };
}

function resolveWorkspace(id, summaries, convToWs) {
  const seen = new Set();
  let cur = id;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const meta = summaries.get(cur);
    if (meta?.workspace) return meta.workspace;
    if (convToWs.has(cur)) return convToWs.get(cur);
    cur = meta?.parentId || '';
  }
  return '';
}

/** One conversation's records and history slash commands to normalized events in time order. */
function eventsOf(records, slashes, dropped) {
  const events = [];
  const pending = [];
  let callSeq = 0;
  let toolSeq = 0;

  for (const o of records) {
    const t = Date.parse(o.created_at);
    if (!Number.isFinite(t)) continue;

    if (o.type === 'USER_INPUT') {
      const src = o.source;
      if (src && src !== 'USER_EXPLICIT' && src !== 'USER_QUEUED') continue;
      const raw = isText(o.content) ? o.content : '';
      if (!src && isSystemNoise(raw)) continue;
      const words = unwrapOwnerText(raw).trim();
      if (words) events.push({ t, kind: 'owner', text: words, via: src === 'USER_QUEUED' ? 'queued' : 'typed' });
    } else if (o.type === 'PLANNER_RESPONSE') {
      const hasUsage = o.input_tokens !== undefined || o.cache_read_tokens !== undefined || o.output_tokens !== undefined;
      if (hasUsage) {
        const id = `c${++callSeq}`;
        events.push({
          t,
          kind: 'call',
          id,
          model: String(o.model ?? 'unknown'),
          context: (o.input_tokens || 0) + (o.cache_read_tokens || 0),
          output: o.output_tokens || 0,
        });
      }
      if (isText(o.content) && o.content.trim()) events.push({ t, kind: 'say', text: o.content });
      for (const tc of Array.isArray(o.tool_calls) ? o.tool_calls : []) {
        const id = `t${++toolSeq}`;
        const name = String(tc?.name || tc?.function?.name || '');
        const mapped = toolOf(tc);
        pending.push({ id, name, tool: mapped.tool });
        events.push({ t, kind: 'tool', id, ...mapped });
      }
    } else if (o.type === 'GENERIC') {
      const use = pending.shift();
      if (!use) {
        bump(dropped, 'resultsWithoutUse');
        continue;
      }
      const content = isText(o.content) ? o.content : '';
      const err = isText(o.error) ? o.error : '';
      const hasErr = o.status === 'ERROR' || o.status === 'INVALID' || err.length > 0;
      let ok = !hasErr;
      if (ok && use.name === 'run_command') {
        let exitCode = typeof o.exit_code === 'number' ? o.exit_code : null;
        if (exitCode === null) {
          const m = EXIT_RE.exec(content);
          if (m) exitCode = Number(m[1]);
        }
        if (exitCode !== null && exitCode !== 0) ok = false;
      }
      const rawText = combineResultText(err, content);
      const refusal = ok ? null : (refusalOf(rawText) ?? (o.status === 'INVALID' ? 'invalid' : null));
      const isPending = ok && o.status === 'RUNNING';
      const text = refusal ? rawText.replace(HOOK_RE, '') : rawText;
      const truncated = Array.isArray(o.truncated_fields) && o.truncated_fields.includes('content');
      events.push({
        t,
        kind: 'result',
        id: use.id,
        ok,
        text,
        refusal,
        ...(truncated ? { truncated: true } : {}),
        ...(isPending ? { pending: true } : {}),
      });
      if (use.name === 'ask_question' && ok) {
        const words = askQuestionAnswers(content);
        if (words) events.push({ t, kind: 'owner', text: words, via: 'question' });
      }
    } else if (o.type === 'SYSTEM_MESSAGE') {
      if (o.source === 'SYSTEM_SDK' && isText(o.content) && PAST_RE.test(o.content)) {
        events.push({ t, kind: 'warning' });
      }
    }
  }

  for (const s of slashes) events.push(s);
  return events.sort((a, b) => a.t - b.t);
}

/** Every house top-level session of this device the windows need, normalized, and what was left out. */
export function readAgy(agyDir = join(homedir(), '.gemini', 'antigravity-cli')) {
  const summaries = loadSummaries(agyDir);
  const { convToWs, slashesByConv } = loadHistory(agyDir);
  const sessions = [];
  const leftOut = { subagents: 0, noCalls: 0, beforeWindow: 0 };
  const dropped = { resultsWithoutUse: 0, unreadableLines: 0 };
  const brainDir = join(agyDir, 'brain');
  if (!existsSync(brainDir)) return { sessions, reader: { sessions: 0, leftOut, dropped } };

  for (const id of readdirSync(brainDir).sort()) {
    const logDir = join(brainDir, id, '.system_generated', 'logs');
    const fullPath = join(logDir, 'transcript_full.jsonl');
    const compactPath = join(logDir, 'transcript.jsonl');
    const logPath = existsSync(fullPath) ? fullPath : existsSync(compactPath) ? compactPath : null;
    if (!logPath) continue;

    const meta = summaries.get(id);
    const { project, group } = classifyAgyWorkspace(resolveWorkspace(id, summaries, convToWs));
    if (group !== 'house') continue;
    if (meta && (meta.parentId || meta.nestingDepth > 0)) {
      leftOut.subagents++;
      continue;
    }
    if (statSync(logPath).mtimeMs < SINCE) {
      leftOut.beforeWindow++;
      continue;
    }

    const records = [];
    for (const line of readFileSync(logPath, 'utf8').split('\n')) {
      if (!line.trim()) continue;
      try { records.push(JSON.parse(line)); } catch { bump(dropped, 'unreadableLines'); }
    }
    const events = eventsOf(records, slashesByConv.get(id) ?? [], dropped);
    if (!events.some((e) => e.kind === 'call')) leftOut.noCalls++;
    else if (events.at(-1).t < SINCE) leftOut.beforeWindow++;
    else sessions.push({ contract: CONTRACT, cli: 'agy', project, key: id, opening: emptyOpening(), events });
  }

  return { sessions, reader: { sessions: sessions.length, leftOut, dropped } };
}

/** The whole output for this device; the samples are drawn only where a folder for them is named. */
export function reportAgy({ agyDir, device, repos, samples }) {
  const { sessions, reader } = readAgy(agyDir);
  const report = { ...buildReport({ cli: 'agy', device, sessions, repos }), reader };
  if (samples) {
    const drawn = drawSamples(sessions);
    writeSamples(samples, drawn);
    report.sampledFrom = drawn.drawnFrom;
  }
  return assertClean(report, sessions);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const names = ['--agy', '--house', '--projects', '--device', '--samples', '--out'];
  const opts = {};
  const args = process.argv.slice(2);
  while (args.length) {
    const name = args.shift();
    if (name === '--stdout') opts.stdout = true;
    else if (names.includes(name) && args.length) opts[name.slice(2)] = args.shift();
    else throw new Error(`not an option, or without its value: ${name}`);
  }
  const review = dirname(dirname(fileURLToPath(import.meta.url)));
  const house = resolve(opts.house ?? join(review, '../..'));
  const device = readDeviceName(opts.device);
  const report = reportAgy({
    agyDir: opts.agy && resolve(opts.agy),
    device,
    repos: findRepos(house, resolve(opts.projects ?? join(house, '../Projects'))),
    samples: opts.samples && resolve(opts.samples),
  });
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (opts.stdout) process.stdout.write(json);
  else {
    const out = resolve(opts.out ?? join(review, 'data', `topup-ab-agy-${device}.json`));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, json);
    console.log(`written for ${device}: ${report.reader.sessions} sessions`);
  }
}
