// Extracts rule-4-clean aggregate metrics from Antigravity (agy) local records:
//   - brain/<id>/.system_generated/logs/transcript.jsonl (tokens, context, timing, tools, hooks, owner kinds)
//   - history.jsonl (workspace links, slash commands like /clear and /usage, prompt cross-check)
//   - conversation_summaries.db (workspace URIs and subagent parent/nesting metadata when present)
//   - cli.log (quota and rate-limit log lines when present)
// Separates the 8 house projects from excluded projects and non-house workspaces, tags output by
// device, and never writes raw transcript text, conversation IDs, or device paths.
// Usage: node reviews/whole-2026-12-17/scripts/transcripts-agy.mjs [--agy <dir>] [--device <name>] [--out <file> | --stdout]
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import {
  classifyWorkspace,
  createOwnerCounters,
  readDeviceName,
  recordOwnerMessage,
} from './owner-kinds.mjs';

const WARN_RE = /Context \d+k \(opened at \d+k\):/;
const MAX_MODEL_GAP_MS = 15 * 60_000;
const MAX_OWNER_GAP_MS = 30 * 60_000;

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p));
  return Math.round(sorted[idx]);
}

function monthOf(ts) {
  if (!ts) return 'unknown';
  const d = typeof ts === 'number' ? new Date(ts) : new Date(String(ts));
  return Number.isNaN(d.getTime()) ? 'unknown' : d.toISOString().slice(0, 7);
}

function classifyHookRefusal(text) {
  if (/Do not edit files in place with sed -i|sed-in-place/i.test(text)) return 'sedInPlace';
  if (/Do not write files from an inline node|inline-node-write/i.test(text)) return 'inlineNodeWrite';
  if (/Do not write files from an inline python|inline-python-write/i.test(text)) return 'inlinePythonWrite';
  if (/Do not pass -F \.git\/COMMIT_EDITMSG|commit-editmsg/i.test(text)) return 'commitEditmsg';
  if (/Do not watch logs with tail|tail-follow/i.test(text)) return 'tailFollow';
  if (/denied by hook|PreToolUse.*deny/i.test(text)) return 'other';
  return null;
}

function classifyShellFailure(text) {
  if (/Token '&&'|Token '\|\|'|not a valid statement separator|unexpected token '&&'/i.test(text)) return 'psChain';
  if (/CommandNotFoundException|not recognized as|Die Benennung/i.test(text)) return 'cmdNotFound';
  if (/ParserError|SyntaxError|MissingEndCurlyBrace|UnexpectedToken/i.test(text)) return 'syntax';
  if (/pre-commit:|commit-msg:|hook declined/i.test(text)) return 'gitHook';
  if (/\bFAIL\b|AssertionError|not ok |failed \d+/i.test(text)) return 'testFail';
  return 'other';
}

function classifyWorkKind(signals) {
  if (signals.carryHits > 0) return 'carry';
  if (signals.testCmds > 0 && signals.codeEdits === 0 && signals.docEdits === 0) return 'checks_and_tests';
  if (signals.codeEdits > 0) return 'coding';
  if (signals.docEdits > 0) return 'docs_and_review';
  if (signals.reads > 0) return 'exploration_read_only';
  return 'other';
}

function loadSummariesDb(agyDir) {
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
      if (typeof r.workspace_uris === 'string' && r.workspace_uris.trim()) {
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

function loadHistory(agyDir) {
  const histPath = join(agyDir, 'history.jsonl');
  const convToWs = new Map();
  const stats = {
    totalEntries: 0,
    prompts: 0,
    slashCommands: 0,
    bySlashCommand: {},
    housePrompts: 0,
    nonHousePrompts: 0,
    houseSlash: {},
    nonHouseSlash: {},
    houseUsageByMonth: {},
  };
  if (!existsSync(histPath)) return { convToWs, stats };

  for (const line of readFileSync(histPath, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    stats.totalEntries++;
    if (o.conversationId && o.workspace) convToWs.set(String(o.conversationId), String(o.workspace));
    const wsInfo = classifyWorkspace(o.workspace || '');
    const isHouse = wsInfo.group === 'house';
    const month = monthOf(o.timestamp);

    if (o.type === 'slash_command') {
      stats.slashCommands++;
      const cmd = String(o.display || '').trim().split(/\s+/)[0].toLowerCase() || '(empty)';
      stats.bySlashCommand[cmd] = (stats.bySlashCommand[cmd] || 0) + 1;
      const bucket = isHouse ? stats.houseSlash : stats.nonHouseSlash;
      bucket[cmd] = (bucket[cmd] || 0) + 1;
      if (isHouse && (cmd === '/usage' || cmd === '/logout')) {
        stats.houseUsageByMonth[month] = (stats.houseUsageByMonth[month] || 0) + 1;
      }
    } else {
      stats.prompts++;
      if (isHouse) stats.housePrompts++;
      else stats.nonHousePrompts++;
    }
  }
  return { convToWs, stats };
}

function scanCliLog(agyDir) {
  const logPath = join(agyDir, 'cli.log');
  const out = { present: false, lines: 0, quotaLines: 0, errorLines: 0, warningLines: 0 };
  if (!existsSync(logPath)) return out;
  out.present = true;
  for (const line of readFileSync(logPath, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    out.lines++;
    if (/quota|rate[\s-]?limit|429|resource[\s_]?exhausted|capacity/i.test(line)) out.quotaLines++;
    if (/^E\d{4}\b|\bERROR\b/.test(line)) out.errorLines++;
    if (/^W\d{4}\b|\bWARN(?:ING)?\b/.test(line)) out.warningLines++;
  }
  return out;
}

function resolveWorkspaceFor(id, summaries, convToWs) {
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

function emptyTokenTotals() {
  return { input: 0, cacheRead: 0, output: 0 };
}

function addTokens(dst, src) {
  dst.input += src.input;
  dst.cacheRead += src.cacheRead;
  dst.output += src.output;
}

function ensureProjectBucket(map, project) {
  if (!map[project]) {
    map[project] = {
      sessions: 0,
      subagents: 0,
      calls: 0,
      ownerMessages: 0,
      tokens: emptyTokenTotals(),
      activeMs: 0,
      openings: [],
      peaks: [],
      sessionsPast50k: 0,
      sessionsPast150k: 0,
      sessionsPast200k: 0,
      contextWarnings: 0,
      byModel: {},
      hookRefusals: 0,
      shellFriction: { runCommandCalls: 0, nonZeroExits: 0, editNotFoundErrors: 0 },
      subagentInvocations: 0,
    };
  }
  return map[project];
}

export function analyzeAgy({ agyDir = join(homedir(), '.gemini', 'antigravity-cli'), device } = {}) {
  const deviceName = readDeviceName(device);
  const summaries = loadSummariesDb(agyDir);
  const { convToWs, stats: histStats } = loadHistory(agyDir);
  const cliLog = scanCliLog(agyDir);

  const totals = {
    conversations: 0,
    topLevelSessions: 0,
    subagentSessions: 0,
    byGroup: { house: 0, excluded_project: 0, non_house: 0, unknown: 0 },
  };

  const houseProjects = {};
  const houseModels = {};
  const houseMonths = {};
  const houseWorkKinds = {};
  const houseOpenings = [];
  const housePeaks = [];
  const houseTokens = emptyTokenTotals();
  const timeMs = { model: 0, tool: 0, owner: 0, away: 0 };
  const hookRefusals = {
    total: 0,
    byRule: { sedInPlace: 0, inlineNodeWrite: 0, inlinePythonWrite: 0, commitEditmsg: 0, tailFollow: 0, other: 0 },
  };
  const shellFriction = {
    runCommandCalls: 0,
    nonZeroExits: 0,
    byKind: { psChain: 0, cmdNotFound: 0, syntax: 0, gitHook: 0, testFail: 0, other: 0 },
    editNotFoundErrors: 0,
  };
  const subagents = { subagentSessions: 0, invokeSubagentCalls: 0, byProject: {} };
  const ownerMessages = createOwnerCounters();
  const nonHouse = {
    sessions: 0,
    subagents: 0,
    calls: 0,
    tokens: emptyTokenTotals(),
    ownerMessagesTotal: 0,
    usageSlashCommands: histStats.nonHouseSlash['/usage'] || 0,
    clearCommands: histStats.nonHouseSlash['/clear'] || 0,
  };

  let houseSessions = 0;
  let houseCalls = 0;
  let housePast50k = 0;
  let housePast150k = 0;
  let housePast200k = 0;
  let houseContextWarnings = 0;
  let houseTranscriptQuotaErrors = 0;
  let transcriptUserInputsHouse = 0;

  const brainDir = join(agyDir, 'brain');
  const ids = existsSync(brainDir) ? readdirSync(brainDir) : [];

  for (const id of ids) {
    const lp = join(brainDir, id, '.system_generated', 'logs', 'transcript.jsonl');
    if (!existsSync(lp)) continue;
    totals.conversations++;

    const meta = summaries.get(id);
    const isSubagent = Boolean(meta && (meta.parentId || meta.nestingDepth > 0));
    if (isSubagent) totals.subagentSessions++;
    else totals.topLevelSessions++;

    const rawWs = resolveWorkspaceFor(id, summaries, convToWs);
    const { project, group } = classifyWorkspace(rawWs);
    totals.byGroup[group] = (totals.byGroup[group] || 0) + 1;
    const isHouse = group === 'house';

    let openingCtx = null;
    let peakCtx = 0;
    let sessCalls = 0;
    let sessOwnerMsgs = 0;
    let sessContextWarns = 0;
    let sessHookRefusals = 0;
    let sessRunCmds = 0;
    let sessShellFails = 0;
    let sessEditNotFound = 0;
    let sessInvokeSubagents = 0;
    let sessActiveMs = 0;
    let firstTs = 0;
    let prev = null;
    const sessTokens = emptyTokenTotals();
    const sessModels = new Map();
    const signals = { carryHits: 0, testCmds: 0, codeEdits: 0, docEdits: 0, reads: 0 };

    for (const line of readFileSync(lp, 'utf8').split('\n')) {
      if (!line.trim()) continue;
      let o;
      try { o = JSON.parse(line); } catch { continue; }

      const ts = o.created_at ? Date.parse(o.created_at) : NaN;
      const validTs = !Number.isNaN(ts);
      if (validTs && !firstTs) firstTs = ts;
      const gap = validTs && prev !== null ? Math.max(0, ts - prev.ts) : 0;

      if (o.type === 'USER_INPUT') {
        if (isHouse && validTs && prev !== null) {
          if (gap < MAX_OWNER_GAP_MS) {
            timeMs.owner += gap;
            sessActiveMs += gap;
          } else {
            timeMs.away += gap;
          }
        }
        if (!isSubagent) {
          const text = typeof o.content === 'string' ? o.content : '';
          if (isHouse) {
            const rec = recordOwnerMessage(ownerMessages, text, { project, month: monthOf(ts || firstTs) });
            if (rec.counted) {
              sessOwnerMsgs++;
              transcriptUserInputsHouse++;
            }
          } else if (text.trim()) {
            nonHouse.ownerMessagesTotal++;
          }
        }
        if (validTs) prev = { ts, type: 'user' };
      } else if (o.type === 'PLANNER_RESPONSE') {
        if (isHouse && validTs && prev !== null) {
          const mGap = Math.min(gap, MAX_MODEL_GAP_MS);
          timeMs.model += mGap;
          sessActiveMs += mGap;
        }
        sessCalls++;
        const inp = Number(o.input_tokens || 0);
        const cr = Number(o.cache_read_tokens || 0);
        const out = Number(o.output_tokens || 0);
        const ctx = inp + cr;
        if (ctx > 0) {
          if (openingCtx === null) openingCtx = ctx;
          if (ctx > peakCtx) peakCtx = ctx;
        }
        sessTokens.input += inp;
        sessTokens.cacheRead += cr;
        sessTokens.output += out;

        const model = String(o.model || 'unknown');
        const mEntry = sessModels.get(model) || { calls: 0, tokens: emptyTokenTotals() };
        mEntry.calls++;
        mEntry.tokens.input += inp;
        mEntry.tokens.cacheRead += cr;
        mEntry.tokens.output += out;
        sessModels.set(model, mEntry);

        for (const tc of o.tool_calls || []) {
          const name = String(tc.name || tc.function?.name || '');
          const args = tc.args || {};
          if (name === 'run_command') {
            sessRunCmds++;
            const cmd = String(args.CommandLine || '');
            if (/carry-H\d|CARRY\.md|copy-kit/i.test(cmd)) signals.carryHits++;
            if (/faults\.mjs|\.test\.mjs|\btest\b|playwright|check-shared|tooling\.sh/i.test(cmd)) signals.testCmds++;
          } else if (name === 'edit_file' || name === 'write_file') {
            const p = String(args.Path || '');
            if (/carry-H\d|CARRY\.md/i.test(p)) signals.carryHits++;
            if (/\.md$/i.test(p)) signals.docEdits++;
            else signals.codeEdits++;
          } else if (name === 'read_file') {
            signals.reads++;
            const p = String(args.Path || '');
            if (/carry-H\d|CARRY\.md/i.test(p)) signals.carryHits++;
          } else if (name === 'invoke_subagent') {
            sessInvokeSubagents++;
          }
        }
        if (validTs) prev = { ts, type: 'planner' };
      } else if (o.type === 'SYSTEM_MESSAGE') {
        if (o.source === 'SYSTEM_SDK' && typeof o.content === 'string' && WARN_RE.test(o.content)) {
          sessContextWarns++;
        }
        if (validTs) prev = { ts, type: 'system' };
      } else if (o.type === 'GENERIC') {
        if (isHouse && validTs && prev !== null) {
          const tGap = Math.min(gap, MAX_MODEL_GAP_MS);
          timeMs.tool += tGap;
          sessActiveMs += tGap;
        }
        const errStr = typeof o.error === 'string' ? o.error : '';
        const contentStr = typeof o.content === 'string' ? o.content : '';
        const combined = `${errStr}\n${contentStr}`;

        const isErrorStep = o.status === 'ERROR' || Boolean(errStr);
        const hookRule = isErrorStep ? classifyHookRefusal(combined) : null;
        if (hookRule) {
          sessHookRefusals++;
          if (isHouse) {
            hookRefusals.total++;
            hookRefusals.byRule[hookRule] = (hookRefusals.byRule[hookRule] || 0) + 1;
          }
        }

        if (/target content not found in the file/i.test(errStr)) {
          sessEditNotFound++;
        }

        let exitCode = typeof o.exit_code === 'number' ? o.exit_code : null;
        if (exitCode === null && contentStr) {
          const em = contentStr.match(/Command exited with code (\d+)/);
          if (em) exitCode = Number(em[1]);
        }
        if (exitCode !== null && exitCode !== 0) {
          sessShellFails++;
          if (isHouse) {
            const fk = classifyShellFailure(combined);
            shellFriction.byKind[fk] = (shellFriction.byKind[fk] || 0) + 1;
          }
        }

        if ((o.status === 'ERROR' || errStr) && /quota|resource[\s_]?exhausted|rate[\s-]?limit|429/i.test(combined)) {
          if (isHouse) houseTranscriptQuotaErrors++;
        }
        if (validTs) prev = { ts, type: 'tool' };
      }
    }

    if (!isHouse) {
      if (isSubagent) nonHouse.subagents++;
      else nonHouse.sessions++;
      nonHouse.calls += sessCalls;
      addTokens(nonHouse.tokens, sessTokens);
      continue;
    }

    const pb = ensureProjectBucket(houseProjects, project);
    const month = monthOf(firstTs);
    if (!houseMonths[month]) {
      houseMonths[month] = { sessions: 0, subagents: 0, calls: 0, tokens: emptyTokenTotals(), ownerMessages: 0 };
    }

    if (isSubagent) {
      pb.subagents++;
      subagents.subagentSessions++;
      subagents.byProject[project] = (subagents.byProject[project] || 0) + 1;
      houseMonths[month].subagents++;
    } else {
      houseSessions++;
      pb.sessions++;
      houseMonths[month].sessions++;
      if (openingCtx !== null) {
        houseOpenings.push(openingCtx);
        pb.openings.push(openingCtx);
      }
      if (peakCtx > 0) {
        housePeaks.push(peakCtx);
        pb.peaks.push(peakCtx);
        if (peakCtx >= 50_000) { housePast50k++; pb.sessionsPast50k++; }
        if (peakCtx >= 150_000) { housePast150k++; pb.sessionsPast150k++; }
        if (peakCtx >= 200_000) { housePast200k++; pb.sessionsPast200k++; }
      }
      const wk = classifyWorkKind(signals);
      if (!houseWorkKinds[wk]) {
        houseWorkKinds[wk] = { sessions: 0, calls: 0, tokens: emptyTokenTotals(), activeMs: 0 };
      }
      houseWorkKinds[wk].sessions++;
      houseWorkKinds[wk].calls += sessCalls;
      addTokens(houseWorkKinds[wk].tokens, sessTokens);
      houseWorkKinds[wk].activeMs += sessActiveMs;
    }

    houseCalls += sessCalls;
    addTokens(houseTokens, sessTokens);
    pb.calls += sessCalls;
    pb.ownerMessages += sessOwnerMsgs;
    addTokens(pb.tokens, sessTokens);
    pb.activeMs += sessActiveMs;
    pb.contextWarnings += sessContextWarns;
    pb.hookRefusals += sessHookRefusals;
    pb.shellFriction.runCommandCalls += sessRunCmds;
    pb.shellFriction.nonZeroExits += sessShellFails;
    pb.shellFriction.editNotFoundErrors += sessEditNotFound;
    pb.subagentInvocations += sessInvokeSubagents;

    houseContextWarnings += sessContextWarns;
    shellFriction.runCommandCalls += sessRunCmds;
    shellFriction.nonZeroExits += sessShellFails;
    shellFriction.editNotFoundErrors += sessEditNotFound;
    subagents.invokeSubagentCalls += sessInvokeSubagents;

    houseMonths[month].calls += sessCalls;
    addTokens(houseMonths[month].tokens, sessTokens);
    houseMonths[month].ownerMessages += sessOwnerMsgs;

    for (const [model, mEntry] of sessModels) {
      if (!houseModels[model]) {
        houseModels[model] = { sessions: 0, subagents: 0, calls: 0, tokens: emptyTokenTotals() };
      }
      if (isSubagent) houseModels[model].subagents++;
      else houseModels[model].sessions++;
      houseModels[model].calls += mEntry.calls;
      addTokens(houseModels[model].tokens, mEntry.tokens);
      pb.byModel[model] = (pb.byModel[model] || 0) + mEntry.calls;
    }
  }

  // Finalize per-project and per-work-kind derived stats (round minutes, compute percentiles).
  const byProject = {};
  for (const [proj, p] of Object.entries(houseProjects).sort()) {
    byProject[proj] = {
      sessions: p.sessions,
      subagents: p.subagents,
      calls: p.calls,
      ownerMessages: p.ownerMessages,
      tokens: p.tokens,
      activeMinutes: Math.round((p.activeMs / 60_000) * 10) / 10,
      context: {
        openingMedian: percentile(p.openings, 0.5),
        openingP90: percentile(p.openings, 0.9),
        peakMedian: percentile(p.peaks, 0.5),
        peakMax: p.peaks.length ? Math.max(...p.peaks) : 0,
        sessionsPast50k: p.sessionsPast50k,
        sessionsPast150k: p.sessionsPast150k,
        sessionsPast200k: p.sessionsPast200k,
        contextWarnings: p.contextWarnings,
      },
      byModel: p.byModel,
      hookRefusals: p.hookRefusals,
      shellFriction: p.shellFriction,
      subagentInvocations: p.subagentInvocations,
    };
  }

  const byWorkKind = {};
  for (const [wk, v] of Object.entries(houseWorkKinds).sort()) {
    byWorkKind[wk] = {
      sessions: v.sessions,
      calls: v.calls,
      tokens: v.tokens,
      activeMinutes: Math.round((v.activeMs / 60_000) * 10) / 10,
    };
  }

  return {
    source: 'agy',
    device: deviceName,
    generatedAt: new Date().toISOString().slice(0, 10),
    totals,
    house: {
      sessions: houseSessions,
      subagents: subagents.subagentSessions,
      calls: houseCalls,
      tokens: {
        ...houseTokens,
        totalContextTokens: houseTokens.input + houseTokens.cacheRead,
      },
      byProject,
      byModel: houseModels,
      byMonth: houseMonths,
      byWorkKind,
      contextAndHandovers: {
        openingMedian: percentile(houseOpenings, 0.5),
        openingP90: percentile(houseOpenings, 0.9),
        peakMedian: percentile(housePeaks, 0.5),
        peakP90: percentile(housePeaks, 0.9),
        peakMax: housePeaks.length ? Math.max(...housePeaks) : 0,
        sessionsPast50k: housePast50k,
        sessionsPast150k: housePast150k,
        sessionsPast200k: housePast200k,
        contextWarnings: houseContextWarnings,
        clearCommands: histStats.houseSlash['/clear'] || 0,
        resumeCommands: histStats.houseSlash['/resume'] || 0,
        rewindCommands: histStats.houseSlash['/rewind'] || 0,
      },
      timeBucketsMinutes: {
        model: Math.round((timeMs.model / 60_000) * 10) / 10,
        tool: Math.round((timeMs.tool / 60_000) * 10) / 10,
        owner: Math.round((timeMs.owner / 60_000) * 10) / 10,
        away: Math.round((timeMs.away / 60_000) * 10) / 10,
      },
      hookRefusals,
      shellFriction,
      subagents,
      ownerMessages,
      quotaEvents: {
        usageSlashCommands: histStats.houseSlash['/usage'] || 0,
        logoutSlashCommands: histStats.houseSlash['/logout'] || 0,
        ownerQuotaMentions: ownerMessages.quotaMentions,
        transcriptQuotaErrors: houseTranscriptQuotaErrors,
        cliLogQuotaLines: cliLog.quotaLines,
        usageAndLogoutByMonth: histStats.houseUsageByMonth,
      },
    },
    nonHouseSummary: nonHouse,
    historyCrossCheck: {
      totalEntries: histStats.totalEntries,
      prompts: histStats.prompts,
      slashCommands: histStats.slashCommands,
      bySlashCommand: histStats.bySlashCommand,
      housePrompts: histStats.housePrompts,
      nonHousePrompts: histStats.nonHousePrompts,
      transcriptUserInputsHouse,
    },
    cliLog,
  };
}

function parseArgs(argv) {
  const opts = { stdout: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--agy' && argv[i + 1]) opts.agyDir = resolve(argv[++i]);
    else if (argv[i] === '--device' && argv[i + 1]) opts.device = argv[++i];
    else if (argv[i] === '--out' && argv[i + 1]) opts.out = resolve(argv[++i]);
    else if (argv[i] === '--stdout') opts.stdout = true;
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opts = parseArgs(process.argv.slice(2));
  const result = analyzeAgy({ agyDir: opts.agyDir, device: opts.device });
  const json = JSON.stringify(result, null, 2) + '\n';
  if (opts.stdout) {
    process.stdout.write(json);
  } else {
    const reviewDir = dirname(dirname(fileURLToPath(import.meta.url)));
    const outPath = opts.out || join(reviewDir, 'data', `transcripts-agy-${result.device}.json`);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, json);
    console.log(`wrote ${outPath} (${result.house.sessions} house sessions, ${result.house.calls} calls)`);
  }
}
