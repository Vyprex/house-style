// The Claude reader of the Stage 3a top-up (03-topup-contract.md, `topup-ab/1`): turns Claude Code's
// records (projects/<slug>/<session>.jsonl) into the normalized sessions topup-ab.mjs counts and
// hands them to topup-git.mjs's buildReport. Nothing is counted here but what was left out; raw text
// stays in memory, or goes to the sample folder, which must lie outside every repository.
// Usage, once reviewed: node reviews/whole-2026-12-17/scripts/topup-claude.mjs [--claude <dir>]
//   [--house <dir>] [--projects <dir>] [--device <name>] [--samples <folder>] [--out <file> | --stdout]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HOUSE_PROJECTS, isSystemNoise, readDeviceName, unwrapOwnerText } from './owner-kinds.mjs';
import { assertClean, bump, CONTRACT, drawSamples, isGuardText, OPENING_PARTS, WINDOW_B, writeSamples } from './topup-ab.mjs';
import { buildReport, LEAD } from './topup-git.mjs';
import { classifySlug } from './transcripts-claude.mjs';

const SINCE = WINDOW_B - LEAD; // as far back as the git index reads
// Most of a file is the requests' own copies: only these lines are parsed.
const WANTED_RE = /"type":"(?:user|assistant|attachment|system|api-request-shape)"/;
const PAST_RE = /Context \d+k \(opened at \d+k\): past \d+k/; // context.mjs; its line below 150k says no "past"
const COMMAND_RE = /<command-name>\/?([\w:-]+)<\/command-name>/;
const SHELL_ECHO_RE = /^<(?:bash-(?:input|stdout|stderr)|command-(?:message|args))\b/; // the owner's own `!` commands

const TOOL_KINDS = {
  Read: 'read', Grep: 'search', Glob: 'search', Edit: 'edit', MultiEdit: 'edit', NotebookEdit: 'edit', Write: 'write',
  Bash: 'shell', PowerShell: 'shell', Monitor: 'shell', Agent: 'agent', Task: 'agent',
};

const isText = (v) => typeof v === 'string';
const list = (v) => (Array.isArray(v) ? v : []);
const lengthOf = (texts) => list(texts).reduce((n, x) => n + (isText(x) ? x : JSON.stringify(x) ?? '').length, 0);

/** The words in a message's or a result's content; a picture has none. */
function textOf(content) {
  if (isText(content)) return content;
  return list(content).map((x) => (isText(x) ? x : x?.text)).filter(isText).join('\n');
}

/** The owner's words without the harness's wrappers; what was pasted stays, as agy marks no paste. */
const ownerWords = (text) => unwrapOwnerText(text).replace(/<\/?pasted_content\b[^>]*>/g, '').trim();

/** A tool use's kind, path and command. */
function toolOf({ name, input = {} }) {
  const kind = Object.hasOwn(TOOL_KINDS, name) ? TOOL_KINDS[name] : 'other';
  if (kind === 'shell') return isText(input.command) ? { tool: kind, command: input.command } : { tool: 'other' };
  const path = input.file_path ?? input.notebook_path ?? input.path;
  return kind !== 'other' && kind !== 'agent' && isText(path) ? { tool: kind, path } : { tool: kind };
}

const HOOK_RE = /^PreToolUse:\S+ hook error:\s*/;

/** Who kept a tool from running, or null. Only an error's first words tell: a file read may quote them. */
function refusalOf(text, tool) {
  if (HOOK_RE.test(text)) return isGuardText(text) ? 'guard' : 'otherHook';
  if (/^The user doesn't want to (?:proceed|take this action)/.test(text)) return 'declined';
  if (/^Permission (?:for this action was|to use \S+[\s\S]* has been) denied|^[^\n]* on system path [^\n]* is blocked/.test(text)) return 'denied';
  // A command the CLI blocked; its other errors here are a wrong input or a sibling's failure.
  if (tool === 'shell' && text.startsWith('<tool_use_error>')) return text.startsWith('<tool_use_error>Blocked:') ? 'denied' : 'invalid';
  return null;
}

/** The opening's parts in characters, from the records before the first call; null where none is there. */
function openingOf(records) {
  const opening = Object.fromEntries(OPENING_PARTS.map((p) => [p, null]));
  const add = (part, n) => { opening[part] = (opening[part] ?? 0) + n; };
  let prompt = null;
  let shape = null;
  for (const o of records) {
    if (o.isSidechain || o.message?.model === '<synthetic>') continue; // not this session's, or no call
    if (o.type === 'assistant') break;
    if (o.type === 'api-request-shape') shape ??= o.shape;
    const a = o.type === 'attachment' ? o.attachment : null;
    if (a?.type === 'instructions') add('instructions', lengthOf(list(a.files).map((f) => f.content ?? '')));
    if (a?.type === 'skill_listing') add('skills', lengthOf([a.content ?? '']));
    if (a?.type === 'mcp_instructions_delta') add('mcp', lengthOf(a.addedBlocks));
    if (a?.type === 'agent_listing_delta') add('agents', lengthOf(a.addedLines));
    if (a?.type === 'prompt_snapshot') prompt ??= a.systemPrompt;
    if (a?.type === 'deferred_tools_delta') {
      add('toolNames', lengthOf(a.addedLines));
      // Tools given whole at the start, beside those of the request.
      if (list(a.surfacedDefinitions).length) add('toolSchemas', lengthOf(a.surfacedDefinitions.map((d) => d.definition ?? '')));
    }
  }
  if (shape?.tools) add('toolSchemas', lengthOf([shape.tools.filter((t) => !t.defer_loading)]));
  else opening.toolSchemas = null; // the surfaced ones alone are not the whole
  const system = shape?.system ? list(shape.system).map((x) => x.text ?? '') : isText(prompt) ? [prompt] : prompt;
  if (system) add('system', lengthOf(system));
  return opening;
}

/** One file's records to events in time order; `dropped` counts the results whose tool use is not there. */
function eventsOf(records, dropped) {
  const events = [];
  const calls = new Map();
  const tools = new Map();
  const ownerSays = (t, text, via) => {
    const words = ownerWords(text);
    if (words) events.push({ t, kind: 'owner', text: words, via });
  };

  const readAssistant = (t, { id, model, usage: u, content }) => {
    if (model === '<synthetic>') return; // the CLI's own words, such as an API error
    if (id && u) {
      const size = { context: (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0), output: u.output_tokens || 0 };
      // A streamed call is written once for each block: it is one call, its last usage holds.
      if (calls.has(id)) Object.assign(calls.get(id), size);
      else {
        calls.set(id, { t, kind: 'call', id, model: String(model ?? 'unknown'), ...size });
        events.push(calls.get(id));
      }
    }
    for (const x of list(content)) {
      if (x.type === 'text' && x.text?.trim()) events.push({ t, kind: 'say', text: x.text });
      if (x.type !== 'tool_use' || tools.has(x.id)) continue;
      tools.set(x.id, x.name);
      events.push({ t, kind: 'tool', id: x.id, ...toolOf(x) });
    }
  };

  const readResult = (t, x, more) => {
    if (!tools.has(x.tool_use_id)) return bump(dropped, 'resultsWithoutUse');
    const name = tools.get(x.tool_use_id);
    const text = textOf(x.content);
    const ok = !x.is_error;
    const refusal = ok ? null : refusalOf(text, TOOL_KINDS[name]);
    // Sent to the background, by its call or by the CLI, or watched: the answer is only that it started.
    const pending = ok && TOOL_KINDS[name] === 'shell' && (name === 'Monitor' || isText(more?.backgroundTaskId));
    events.push({ t, kind: 'result', id: x.tool_use_id, ok, text: refusal ? text.replace(HOOK_RE, '') : text, refusal, ...(pending ? { pending } : {}) });
    if (name !== 'AskUserQuestion' || !ok) return;
    const words = [...Object.values(more?.answers ?? {}).flat(), ...Object.values(more?.annotations ?? {}).map((n) => n?.notes)];
    ownerSays(t, words.filter(isText).join('\n'), 'question');
  };

  for (const o of records) {
    const t = Date.parse(o.timestamp);
    if (!Number.isFinite(t) || o.isSidechain) continue;
    if (o.type === 'assistant') readAssistant(t, o.message ?? {});
    else if (o.type === 'system' && o.subtype === 'local_command') {
      // The same command's outcome is a second record (commandRun), so only the tag counts.
      const slash = COMMAND_RE.exec(textOf(o.content));
      if (slash) events.push({ t, kind: 'slash', name: slash[1] });
    } else if (o.type === 'attachment') {
      const a = o.attachment ?? {};
      // An agent's words handed back have the same mode, so the origin decides.
      if (a.type === 'queued_command' && a.origin?.kind === 'human' && !a.isMeta) ownerSays(t, textOf(a.prompt), 'queued');
      const hook = (a.type === 'hook_success' && a.hookEvent === 'UserPromptSubmit') || (a.type === 'hook_additional_context' && a.hookEvent === 'PostToolUse');
      if (hook && PAST_RE.test(textOf(a.content))) events.push({ t, kind: 'warning' });
    } else if (o.type === 'user' && !o.isMeta && !o.isCompactSummary) {
      const content = o.message?.content;
      const results = list(content).filter((x) => x?.type === 'tool_result');
      if (results.length) {
        for (const x of results) readResult(t, x, o.toolUseResult);
        continue;
      }
      const text = textOf(content);
      const slash = o.origin ? null : COMMAND_RE.exec(text);
      if (slash) events.push({ t, kind: 'slash', name: slash[1] });
      else if (o.origin ? o.origin.kind === 'human' : !isSystemNoise(text) && !SHELL_ECHO_RE.test(text.trim())) ownerSays(t, text, 'typed');
    }
  }
  // Words typed while the model worked are written when it takes them, under the time they were typed.
  return events.sort((a, b) => a.t - b.t);
}

/** The records of one file that matter here; `seen` drops those another file already held (a copied session). */
function recordsOf(path, seen, dropped) {
  const records = [];
  const own = new Set();
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!WANTED_RE.test(line)) continue;
    let o;
    try { o = JSON.parse(line); } catch { bump(dropped, 'unreadableLines'); continue; }
    if (o.uuid && seen.has(o.uuid)) bump(dropped, 'copiedRecords');
    else records.push(o);
    if (o.uuid) own.add(o.uuid);
  }
  for (const id of own) seen.add(id);
  return records;
}

/** Every house session of this device the windows need, normalized, and what was left out, in numbers. */
export function readClaude(claudeDir = join(homedir(), '.claude')) {
  const root = join(claudeDir, 'projects');
  const sessions = [];
  const leftOut = { noCalls: 0, scripted: 0, beforeWindow: 0 };
  const dropped = { copiedRecords: 0, resultsWithoutUse: 0, unreadableLines: 0 };
  const seen = new Set();
  for (const slug of readdirSync(root).sort()) {
    const { project, group } = classifySlug(slug);
    if (group !== 'house' || !statSync(join(root, slug)).isDirectory()) continue;
    for (const file of readdirSync(join(root, slug)).filter((n) => n.endsWith('.jsonl')).sort()) {
      const path = join(root, slug, file);
      if (statSync(path).mtimeMs < SINCE) {
        leftOut.beforeWindow++;
        continue;
      }
      const records = recordsOf(path, seen, dropped);
      const events = eventsOf(records, dropped);
      const entries = new Set(records.map((o) => o.entrypoint).filter(Boolean));
      if (!events.some((e) => e.kind === 'call')) leftOut.noCalls++;
      // `claude -p` and the SDK: a script's words, not the owner's.
      else if (entries.size && [...entries].every((e) => e.startsWith('sdk'))) leftOut.scripted++;
      else if (events.at(-1).t < SINCE) leftOut.beforeWindow++;
      else sessions.push({ contract: CONTRACT, cli: 'claude', project, key: file.replace(/\.jsonl$/, ''), opening: openingOf(records), events });
    }
  }
  return { sessions, reader: { sessions: sessions.length, leftOut, dropped } };
}

/** The repositories the report joins to: house-style and the projects that are there. */
export function findRepos(house, projects) {
  const dirs = HOUSE_PROJECTS.map((p) => [p, p === 'house-style' ? house : join(projects, p)]);
  return Object.fromEntries(dirs.filter(([, dir]) => existsSync(join(dir, '.git'))));
}

/** The whole output for this device; the samples are drawn only where a folder for them is named. */
export function reportClaude({ claudeDir, device, repos, samples }) {
  const { sessions, reader } = readClaude(claudeDir);
  const report = { ...buildReport({ cli: 'claude', device, sessions, repos }), reader };
  if (samples) {
    const drawn = drawSamples(sessions);
    writeSamples(samples, drawn);
    report.sampledFrom = drawn.drawnFrom;
  }
  return assertClean(report, sessions);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const names = ['--claude', '--house', '--projects', '--device', '--samples', '--out'];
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
  const report = reportClaude({
    claudeDir: opts.claude && resolve(opts.claude),
    device,
    repos: findRepos(house, resolve(opts.projects ?? join(house, '../Projects'))),
    samples: opts.samples && resolve(opts.samples),
  });
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (opts.stdout) process.stdout.write(json);
  else {
    const out = resolve(opts.out ?? join(review, 'data', `topup-ab-claude-${device}.json`));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, json);
    console.log(`written for ${device}: ${report.reader.sessions} sessions`);
  }
}
