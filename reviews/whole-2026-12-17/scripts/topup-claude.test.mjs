import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ab from './topup-ab.mjs';
import { findRepos, readClaude, reportClaude } from './topup-claude.mjs';

// Every record is invented, in the shapes seen on 12-18 (03-topup-contract.md).
const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(readFileSync(join(here, 'fixtures', 'topup-sessions.json'), 'utf8'));
const claudeOnes = fixture.sessions.filter((s) => s.cli === 'claude');
const root = mkdtempSync(join(tmpdir(), 'topup-claude-'));
after(() => rmSync(root, { recursive: true, force: true }));

const T = Date.parse('2026-12-05T10:00:00Z');
let count = 0;
const rec = (t, type, rest) => ({ type, uuid: `u${++count}`, timestamp: new Date(t).toISOString(), entrypoint: 'cli', isSidechain: false, ...rest });
const human = (t, content, rest = {}) => rec(t, 'user', { origin: { kind: 'human' }, message: { role: 'user', content }, ...rest });
const plain = (t, content, rest = {}) => rec(t, 'user', { message: { role: 'user', content }, ...rest });
const att = (t, attachment) => rec(t, 'attachment', { attachment });
const reply = (t, id, content, rest = {}) =>
  rec(t, 'assistant', { message: { id, model: 'model-x', usage: { input_tokens: 5, cache_read_input_tokens: 900, cache_creation_input_tokens: 95, output_tokens: 7 }, content, ...rest } });
const use = (id, name, input) => ({ type: 'tool_use', id, name, input });
const result = (t, id, content, isError, rest = {}) =>
  plain(t, [{ type: 'tool_result', tool_use_id: id, content, ...(isError === undefined ? {} : { is_error: isError }) }], rest);

/** A records folder of { slug: { file: records } }. */
function makeClaude(slugs) {
  const dir = mkdtempSync(join(root, 'claude-'));
  for (const [slug, files] of Object.entries(slugs)) {
    mkdirSync(join(dir, 'projects', slug), { recursive: true });
    for (const [name, records] of Object.entries(files)) {
      writeFileSync(join(dir, 'projects', slug, `${name}.jsonl`), records.map((r) => (typeof r === 'string' ? r : JSON.stringify(r))).join('\n') + '\n');
    }
  }
  return dir;
}
const AGORA = 'X--Coding-Projects-Agora';
const first = reply(T, 'm0', [{ type: 'text', text: 'Reading.' }]);
/** The one session read from these records, put behind a first call. */
function readOne(records) {
  const { sessions } = readClaude(makeClaude({ [AGORA]: { one: [first, ...records] } }));
  assert.deepEqual(ab.checkSession(sessions[0]), []);
  return sessions[0].events.slice(2);
}

/** A normalized session written back as Claude Code would have recorded it. */
function recordsFor(s) {
  const t0 = s.events[0].t;
  const out = [];
  if (s.opening.instructions !== null) out.push(att(t0, { type: 'instructions', files: [{ path: 'a', content: 'i'.repeat(s.opening.instructions - 10) }, { path: 'b', content: 'j'.repeat(10) }] }));
  if (s.opening.skills !== null) out.push(att(t0, { type: 'skill_listing', content: 's'.repeat(s.opening.skills) }));
  if (s.opening.toolSchemas !== null) {
    const tools = [{ name: 'Read', description: '' }, { name: 'Later', defer_loading: true }];
    tools[0].description = 'd'.repeat(s.opening.toolSchemas - JSON.stringify(tools.slice(0, 1)).length);
    out.push(rec(t0, 'api-request-shape', { uuid: undefined, shape: { tools } }));
  }
  const names = { read: 'Read', edit: 'Edit', write: 'Write', shell: 'Bash' };
  let call = null;
  for (const e of s.events) {
    const usage = call && { input_tokens: 10, cache_read_input_tokens: call.context - 30, cache_creation_input_tokens: 20, output_tokens: call.output };
    if (e.kind === 'owner') out.push(human(e.t, e.text));
    if (e.kind === 'slash') out.push(plain(e.t, `<command-name>/${e.name}</command-name>\n<command-message>${e.name}</command-message>`), rec(e.t, 'system', { subtype: 'local_command', content: '<local-command-stdout></local-command-stdout>', commandRun: { command: e.name, args: '' } }));
    if (e.kind === 'warning') out.push(att(e.t, { type: 'hook_additional_context', hookEvent: 'PostToolUse', content: ['Context 155k (opened at 30k): past 150k, so hand over'] }));
    if (e.kind === 'call') {
      call = e;
      // The first block's usage is not the last word.
      out.push(reply(e.t, e.id, [{ type: 'thinking', thinking: 'hm' }], { usage: { input_tokens: 1, output_tokens: 1 } }));
      out.push(reply(e.t, e.id, [], { usage: { input_tokens: 10, cache_read_input_tokens: e.context - 30, cache_creation_input_tokens: 20, output_tokens: e.output } }));
    }
    if (e.kind === 'say') out.push(reply(e.t, call.id, [{ type: 'text', text: e.text }], { usage }));
    if (e.kind === 'tool') out.push(reply(e.t, call.id, [use(e.id, names[e.tool], e.tool === 'shell' ? { command: e.command } : { file_path: e.path })], { usage }));
    if (e.kind === 'result') out.push(result(e.t, e.id, e.refusal === 'guard' ? `PreToolUse:Bash hook error: ${e.text}` : e.text, e.ok ? undefined : true));
  }
  return out;
}

test('the fixture\'s sessions come back from records as they were', () => {
  const dir = makeClaude({
    [AGORA]: { 'fixture-one': recordsFor(claudeOnes[0]) },
    'X--Coding-Projects-Manhwara': { 'fixture-two': recordsFor(claudeOnes[1]) },
  });
  const { sessions, reader } = readClaude(dir);
  assert.deepEqual(sessions, claudeOnes);
  assert.deepEqual(ab.aggregate(sessions), ab.aggregate(claudeOnes));
  assert.deepEqual(reader, { sessions: 2, leftOut: { noCalls: 0, scripted: 0, beforeWindow: 0 }, dropped: { copiedRecords: 0, resultsWithoutUse: 0, unreadableLines: 0 } });
});

test('only the owner\'s own words are the owner\'s', () => {
  const origin = (kind) => ({ origin: { kind } });
  const queued = (t, prompt, kind, rest = {}) => att(t, { type: 'queued_command', commandMode: 'prompt', prompt, origin: { kind }, ...rest });
  const events = readOne([
    human(T + 1, [{ type: 'text', text: 'the row jumps' }, { type: 'image', source: {} }]),
    human(T + 2, '<system-reminder>\nnot mine\n</system-reminder>\nand the header'),
    human(T + 3, 'Read this:\n<pasted_content id="1">\n# A plan\n</pasted_content>'),
    plain(T + 4, 'an older message'),
    queued(T + 5, 'also this', 'human'),
    plain(T + 6, '<task-notification>done</task-notification>', origin('task-notification')),
    plain(T + 7, 'handed back', { ...origin('peer'), isMeta: true }),
    plain(T + 8, 'handed back too', origin('peer')),
    queued(T + 9, 'queued by an agent', 'peer', { isMeta: true }),
    queued(T + 9, 'queued by another', 'peer'),
    plain(T + 10, 'go on', { ...origin('human'), isMeta: true }),
    plain(T + 11, '[Request interrupted by user]'),
    plain(T + 12, '<bash-input>git status</bash-input>'),
    plain(T + 13, '<bash-stdout>clean</bash-stdout>'),
    plain(T + 14, 'The session so far', { isCompactSummary: true }),
    human(T + 15, 'a side chain', { isSidechain: true }),
    plain(T + 16, '<local-command-stdout>ok</local-command-stdout>'),
    human(T + 17, '<system-reminder>nothing else</system-reminder>'),
  ]);
  assert.deepEqual(events.map((e) => [e.kind, e.text, e.via]), [
    ['owner', 'the row jumps', 'typed'],
    ['owner', 'and the header', 'typed'],
    ['owner', 'Read this:\n\n# A plan', 'typed'],
    ['owner', 'an older message', 'typed'],
    ['owner', 'also this', 'queued'],
  ]);
});

test('words typed while the model worked stand where they were typed', () => {
  const events = readOne([
    reply(T + 10, 'm1', [{ type: 'text', text: 'Later words.' }]),
    att(T + 5, { type: 'queued_command', commandMode: 'prompt', prompt: 'wait', origin: { kind: 'human' } }),
  ]);
  assert.deepEqual(events.map((e) => e.kind), ['owner', 'call', 'say']);
});

test('a slash command is one event, whichever record names it', () => {
  const ran = (t, command) => rec(t, 'system', { subtype: 'local_command', content: '<local-command-stdout></local-command-stdout>', commandRun: { command, args: '' } });
  const events = readOne([
    plain(T + 1, '<command-name>/clear</command-name>'), ran(T + 1, 'clear'),
    rec(T + 2, 'system', { subtype: 'local_command', content: '<command-name>/resume</command-name>' }), ran(T + 2, 'resume'),
    human(T + 3, 'what does <command-name>/clear</command-name> do?'),
  ]);
  assert.deepEqual(events.map((e) => e.name ?? e.kind), ['clear', 'resume', 'owner']);
});

test('who refused a tool, told by the error\'s first words', () => {
  const guard = 'PreToolUse:Bash hook error: Do not edit files in place with sed -i (x).';
  const cases = [
    ['Bash', guard, true, 'guard'],
    ['Monitor', 'PreToolUse:Monitor hook error: Do not watch logs with tail -f', true, 'guard'],
    ['Bash', 'PreToolUse:Bash hook error: A whole run is the owner\'s to start', true, 'otherHook'],
    ['Edit', 'The user doesn\'t want to proceed with this tool use. The tool use was rejected', true, 'declined'],
    ['Bash', 'Permission for this action was denied by the Claude Code auto mode classifier. Reason: x', true, 'denied'],
    ['PowerShell', 'Permission to use PowerShell with command x has been denied.', true, 'denied'],
    ['PowerShell', 'Remove-Item on system path \'x\' is blocked. This path is protected.', true, 'denied'],
    ['Bash', '<tool_use_error>Blocked: sleep 60 followed by: node --test</tool_use_error>', true, 'denied'],
    ['Bash', '<tool_use_error>InputValidationError: Bash failed</tool_use_error>', true, 'invalid'],
    ['Bash', '<tool_use_error>Sibling tool call errored</tool_use_error>', true, 'invalid'],
    ['Edit', '<tool_use_error>String to replace not found in file.</tool_use_error>', true, null],
    ['Bash', `Exit code 1\n${guard}`, true, null],
    ['Read', guard, undefined, null],
  ];
  const input = (name) => (['Read', 'Edit'].includes(name) ? { file_path: 'ui/a.js' } : { command: 'node --test a.test.mjs' });
  const events = readOne(cases.flatMap(([name, text, err], i) => [reply(T + i, `m${i + 1}`, [use(`t${i}`, name, input(name))]), result(T + i, `t${i}`, text, err)]));
  const results = events.filter((e) => e.kind === 'result');
  assert.deepEqual(results.map((e) => e.refusal), cases.map((c) => c[3]));
  assert.deepEqual(results.map((e) => e.ok), cases.map((c) => !c[2]));
  assert.equal(results[0].text, 'Do not edit files in place with sed -i (x).');
  assert.equal(results[11].text, cases[11][1]);
});

test('a command sent to the background, or watched, is pending', () => {
  const started = (name, text, toolUseResult, err) => readOne([
    reply(T + 1, 'm1', [use('t1', name, { command: 'npm test' })]),
    result(T + 2, 't1', text, err, { toolUseResult }),
  ]).at(-1).pending;
  assert.equal(started('Bash', 'Command running in background with ID: b1.', { stdout: '', backgroundTaskId: 'b1' }), true);
  assert.equal(started('Monitor', 'Monitor started (task m1)', { taskId: 'm1' }), true);
  assert.equal(started('Bash', '94 passed', { stdout: '94 passed' }), undefined);
  assert.equal(started('Monitor', 'PreToolUse:Monitor hook error: Do not watch logs with tail -f', 'Error: x', true), undefined);
});

test('each tool has its kind, its path and its command', () => {
  const uses = [
    ['Read', { file_path: 'a.md' }, { tool: 'read', path: 'a.md' }],
    ['Grep', { pattern: 'x', path: 'ui' }, { tool: 'search', path: 'ui' }],
    ['Glob', { pattern: '*.js' }, { tool: 'search' }],
    ['NotebookEdit', { notebook_path: 'n.ipynb' }, { tool: 'edit', path: 'n.ipynb' }],
    ['Monitor', { command: 'tail x.log' }, { tool: 'shell', command: 'tail x.log' }],
    ['Monitor', { description: 'x' }, { tool: 'other' }],
    ['Agent', { prompt: 'x' }, { tool: 'agent' }],
    ['mcp__x__y', { path: 'z' }, { tool: 'other' }],
  ];
  const events = readOne([reply(T + 1, 'm1', uses.map(([name, input], i) => use(`t${i}`, name, input)))]).slice(1);
  assert.deepEqual(events, uses.map(([, , want], i) => ({ t: T + 1, kind: 'tool', id: `t${i}`, ...want })));
});

test('a question\'s answer is the owner\'s, a declined one is none', () => {
  const ask = (t, id) => reply(t, `m-${id}`, [use(id, 'AskUserQuestion', { questions: [] })]);
  const events = readOne([
    ask(T + 1, 'q1'),
    result(T + 2, 'q1', 'The user answered: x', undefined, { toolUseResult: { questions: [], answers: { 'Which one?': 'The first', 'And where?': ['Here', 'There'] }, annotations: { 'Which one?': { notes: 'but smaller' } } } }),
    ask(T + 3, 'q2'),
    result(T + 4, 'q2', 'The user doesn\'t want to proceed with this tool use.', true, { toolUseResult: 'rejected' }),
  ]);
  assert.deepEqual(events.filter((e) => e.kind === 'owner'), [{ t: T + 2, kind: 'owner', text: 'The first\nHere\nThere\nbut smaller', via: 'question' }]);
  // The result stands before the words, so both belong to the tool use.
  assert.deepEqual(events.map((e) => e.kind), ['call', 'tool', 'result', 'owner', 'call', 'tool', 'result']);
});

test('a call is counted once; the CLI\'s own message is none', () => {
  const events = readOne([
    reply(T + 1, 'm1', [{ type: 'text', text: 'One.' }]),
    reply(T + 2, 'm1', [use('t1', 'Read', { file_path: 'a.md' })]),
    reply(T + 2, 'm1', [use('t1', 'Read', { file_path: 'a.md' })]),
    reply(T + 3, 'm2', [{ type: 'text', text: 'API Error' }], { model: '<synthetic>' }),
    reply(T + 4, 'm3', [{ type: 'text', text: '  ' }]),
  ]);
  assert.deepEqual(events.map((e) => e.kind), ['call', 'say', 'tool', 'call']);
  assert.deepEqual(events[0], { t: T + 1, kind: 'call', id: 'm1', model: 'model-x', context: 1000, output: 7 });
});

test('the warning is the hook\'s line past the limit, not a quote of it or the line below it', () => {
  const past = 'Context 155k (opened at 30k): past 150k, so hand over';
  const hook = (type, hookEvent, content) => att(T + 1, { type, hookEvent, content });
  const warned = (r) => readOne([r]).length;
  assert.equal(warned(hook('hook_success', 'UserPromptSubmit', past)), 1);
  assert.equal(warned(hook('hook_additional_context', 'PostToolUse', [past])), 1);
  assert.equal(warned(hook('hook_success', 'UserPromptSubmit', 'Context 90k (opened at 30k): on a new subject, hand over')), 0);
  // PostToolUse writes the same line twice; the added context is the one the model saw.
  assert.equal(warned(hook('hook_success', 'PostToolUse', past)), 0);
  assert.deepEqual(readOne([human(T + 1, past)]).map((e) => e.kind), ['owner']);
});

test('the opening: what stands before the first call, null where nothing was recorded', () => {
  const start = [
    att(T - 9, { type: 'mcp_instructions_delta', addedBlocks: [] }),
    att(T - 9, { type: 'agent_listing_delta', addedLines: ['abc', 'de'] }),
    att(T - 9, { type: 'deferred_tools_delta', addedLines: ['Tool'], surfacedDefinitions: [{ name: 'n', definition: 'x'.repeat(50) }] }),
    att(T - 9, { type: 'prompt_snapshot', systemPrompt: ['1234', '56'] }),
  ];
  const later = att(T + 5, { type: 'skill_listing', content: 'a late skill' });
  const shape = (t, system, tools) => rec(t, 'api-request-shape', { shape: { system, tools } });
  const openingOf = (records) => readClaude(makeClaude({ [AGORA]: { one: records } })).sessions[0].opening;
  const none = { instructions: null, skills: null, toolSchemas: null };
  assert.deepEqual(openingOf([...start, first, later]), { ...none, mcp: 0, toolNames: 4, agents: 5, system: 6 });
  const tools = [{ name: 'A' }];
  const whole = openingOf([...start, shape(T - 1, [{ text: '123' }], tools), shape(T - 1, [{ text: '12345' }], []), first]);
  assert.deepEqual([whole.system, whole.toolSchemas], [3, 50 + JSON.stringify(tools).length]);
  // Neither the CLI's own message nor a side chain's is the first call, and a prompt may be one string.
  const own = reply(T - 12, 'm9', [{ type: 'text', text: 'API Error' }], { model: '<synthetic>' });
  const side = { ...reply(T - 11, 'm8', []), isSidechain: true };
  assert.deepEqual(openingOf([own, side, ...start, first]), { ...none, mcp: 0, toolNames: 4, agents: 5, system: 6 });
  const aside = { ...att(T - 9, { type: 'skill_listing', content: 'not its own' }), isSidechain: true };
  assert.equal(openingOf([aside, first]).skills, null);
  assert.equal(openingOf([att(T - 9, { type: 'prompt_snapshot', systemPrompt: '1234' }), first]).system, 4);
});

test('sessions left out are counted, copied records taken once', () => {
  const old = Date.parse('2026-10-01T10:00:00Z');
  const shared = [human(T + 1, 'go'), reply(T + 2, 'm1', [use('t1', 'Read', { file_path: 'a.md' })])];
  const dir = makeClaude({
    [AGORA]: {
      a: shared,
      b: [...shared, result(T + 3, 't1', 'text'), human(T + 4, 'and then'), reply(T + 5, 'm2', [])],
      c: [human(T, 'go')],
      d: [plain(T, 'a script\'s prompt', { entrypoint: 'sdk-cli' }), reply(T + 1, 'm3', [], {})].map((r) => ({ ...r, entrypoint: 'sdk-cli' })),
      e: [human(old, 'go'), reply(old + 1, 'm4', [])],
      f: ['{"type":"user", broken', first],
    },
    'X--Coding-Projects-MacroManager': { g: [human(T, 'go'), reply(T + 1, 'm5', [])] },
    'X--Coding-Specs': { h: [human(T, 'go'), reply(T + 1, 'm6', [])] },
  });
  mkdirSync(join(dir, 'projects', AGORA, 'a', 'subagents'), { recursive: true });
  writeFileSync(join(dir, 'projects', AGORA, 'a', 'subagents', 'x.jsonl'), JSON.stringify(first));
  const { sessions, reader } = readClaude(dir);
  assert.deepEqual(sessions.map((s) => [s.project, s.key]), [['Agora', 'a'], ['Agora', 'b'], ['Agora', 'f'], ['Specs', 'h']]);
  assert.deepEqual(sessions[1].events.map((e) => e.kind), ['owner', 'call']);
  assert.deepEqual(reader, {
    sessions: 4,
    leftOut: { noCalls: 1, scripted: 1, beforeWindow: 1 },
    dropped: { copiedRecords: 2, resultsWithoutUse: 1, unreadableLines: 1 },
  });
});

test('the report and the command: joined, sampled outside, nothing of the input in it', () => {
  const projects = mkdtempSync(join(root, 'projects-'));
  const agora = join(projects, 'Agora');
  mkdirSync(agora);
  execFileSync('git', ['init', '-q', '-b', 'main', agora]);
  const commit = claudeOnes[0].events.find((e) => e.id === 't13').t / 1000 + 2;
  execFileSync('git', ['-C', agora, 'fast-import', '--quiet'], {
    input: `commit refs/heads/main\nauthor A <a> ${commit} +0000\ncommitter A <a> ${commit} +0000\ndata 23\nThe row keeps its place\n`,
  });
  const claude = makeClaude({ [AGORA]: { 'fixture-one': recordsFor(claudeOnes[0]) } });
  const house = join(root, 'no-house');
  assert.deepEqual(findRepos(house, projects), { Agora: agora });

  const samples = join(root, 'samples');
  const out = join(root, 'out', 'report.json');
  const run = (...more) => execFileSync(process.execPath, [join(here, 'topup-claude.mjs'), '--claude', claude, '--house', house, '--projects', projects, '--device', 'newer', ...more], { encoding: 'utf8', stdio: 'pipe' });
  const said = run('--samples', samples, '--out', out);
  assert.equal(said.trim(), 'written for newer: 1 sessions');
  const report = JSON.parse(readFileSync(out, 'utf8'));
  assert.deepEqual([report.cli, report.device, report.reader.sessions], ['claude', 'newer', 1]);
  assert.deepEqual(report.a.git['Agora|2026-12-H1|coding'].byJoin, { window: 1 });
  assert.deepEqual(report.sampledFrom, { other: 1, shortApprovals: 2, refusals: 2 });
  assert.equal(JSON.parse(readFileSync(join(samples, 'refusals.json'), 'utf8')).length, 2);
  const text = readFileSync(out, 'utf8');
  for (const words of ['fixture-one', 'gap on the left', 'ui/app.js', 'topup-claude-']) assert.ok(!text.includes(words), words);

  const plainRun = reportClaude({ claudeDir: claude, device: 'newer', repos: {} });
  assert.equal(plainRun.sampledFrom, undefined);
  assert.throws(() => run('--sample', samples), /not an option/);
  const inside = join(agora, 'samples');
  assert.throws(() => reportClaude({ claudeDir: claude, device: 'newer', repos: {}, samples: inside }), /inside a git repository/);
  assert.ok(!existsSync(inside));
});
