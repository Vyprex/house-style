import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import * as ab from './topup-ab.mjs';
import { classifyAgyWorkspace, readAgy, reportAgy } from './topup-agy.mjs';

// Every record is invented, in the agy shapes observed on 12-18 (03-topup-contract.md).
const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(readFileSync(join(here, 'fixtures', 'topup-sessions.json'), 'utf8'));
const [fixOne, fixTwo, fixThree] = fixture.sessions;
const root = mkdtempSync(join(tmpdir(), 'topup-agy-'));
after(() => rmSync(root, { recursive: true, force: true }));

const T = Date.parse('2026-12-05T10:00:00Z');
const iso = (t) => new Date(t).toISOString();
const user = (t, content, source = 'USER_EXPLICIT') => ({ type: 'USER_INPUT', created_at: iso(t), ...(source ? { source } : {}), content });
const planner = (t, rest = {}) => ({
  type: 'PLANNER_RESPONSE',
  created_at: iso(t),
  model: 'model-x',
  input_tokens: 100,
  cache_read_tokens: 900,
  output_tokens: 7,
  ...rest,
});
const toolStep = (t, toolCalls, rest = {}) => ({ type: 'PLANNER_RESPONSE', created_at: iso(t), tool_calls: toolCalls, ...rest });
const generic = (t, rest = {}) => ({ type: 'GENERIC', created_at: iso(t), status: 'DONE', ...rest });
const sysMsg = (t, source, content) => ({ type: 'SYSTEM_MESSAGE', created_at: iso(t), source, content });

/** Builds a synthetic agy directory with brain/<id> transcripts, history.jsonl, and optional sqlite db. */
function makeAgy({ convs = {}, history = [], summaries = [] }) {
  const dir = mkdtempSync(join(root, 'agy-'));
  for (const [id, spec] of Object.entries(convs)) {
    const logDir = join(dir, 'brain', id, '.system_generated', 'logs');
    mkdirSync(logDir, { recursive: true });
    const writeLines = (file, list) =>
      writeFileSync(join(logDir, file), list.map((r) => (typeof r === 'string' ? r : JSON.stringify(r))).join('\n') + '\n');
    if (Array.isArray(spec)) writeLines('transcript.jsonl', spec);
    else {
      if (spec.compact) writeLines('transcript.jsonl', spec.compact);
      if (spec.full) writeLines('transcript_full.jsonl', spec.full);
    }
  }
  if (history.length) {
    writeFileSync(join(dir, 'history.jsonl'), history.map((h) => JSON.stringify(h)).join('\n') + '\n');
  }
  if (summaries.length) {
    const db = new DatabaseSync(join(dir, 'conversation_summaries.db'));
    db.exec(`CREATE TABLE conversation_summaries (
      conversation_id TEXT PRIMARY KEY,
      workspace_uris TEXT,
      parent_conversation_id TEXT,
      nesting_depth INTEGER
    )`);
    const ins = db.prepare('INSERT INTO conversation_summaries VALUES (?, ?, ?, ?)');
    for (const s of summaries) {
      ins.run(s.id, s.workspace ? JSON.stringify([s.workspace]) : '[]', s.parentId ?? '', s.nestingDepth ?? 0);
    }
    db.close();
  }
  return dir;
}

const AGORA_WS = 'file:///X:/Coding/Projects/Agora';
const MANHWARA_WS = 'file:///X:/Coding/Projects/Manhwara';
const firstCall = planner(T, { step_index: 1, content: 'Reading.' });

/** Reads one Agora conversation put behind a first call, asserting contract validity. */
function readOne(records, history = []) {
  const dir = makeAgy({
    convs: { one: [firstCall, ...records] },
    history: [{ conversationId: 'one', workspace: AGORA_WS, timestamp: T }, ...history],
  });
  const { sessions } = readAgy(dir);
  assert.equal(sessions.length, 1);
  assert.deepEqual(ab.checkSession(sessions[0]), []);
  return sessions[0].events.slice(2);
}

/** Converts a normalized session from the shared fixture into agy-shaped records + history entries. */
function recordsFor(s) {
  const records = [];
  const history = [{ conversationId: s.key, workspace: `file:///X:/Coding/Projects/${s.project}`, timestamp: s.events[0].t }];
  const names = { read: 'read_file', search: 'grep_search', edit: 'edit_file', write: 'write_file', shell: 'run_command', agent: 'invoke_subagent' };
  const byId = new Map();
  let step = 0;

  for (const e of s.events) {
    if (e.kind === 'owner') {
      if (e.via === 'question') {
        // In agy, ask_question's answer arrives inside the tool's GENERIC result.
        records.push(toolStep(e.t - 1000, [{ name: 'ask_question', args: { questions: [] } }]));
        records.push(generic(e.t, { content: `Created At: ${iso(e.t - 1000)}\nCompleted At: ${iso(e.t)}\nDuration: 1s\nA1: ${e.text}` }));
      } else {
        records.push(user(e.t, `<USER_REQUEST>\n${e.text}\n</USER_REQUEST>`, e.via === 'queued' ? 'USER_QUEUED' : 'USER_EXPLICIT'));
      }
    } else if (e.kind === 'slash') {
      history.push({ type: 'slash_command', display: `/${e.name}`, timestamp: e.t, conversationId: s.key, workspace: `file:///X:/Coding/Projects/${s.project}` });
    } else if (e.kind === 'warning') {
      records.push(sysMsg(e.t, 'SYSTEM_SDK', 'Context 155k (opened at 30k): past 150k, so hand over'));
    } else if (e.kind === 'call') {
      records.push({
        type: 'PLANNER_RESPONSE',
        step_index: ++step,
        created_at: iso(e.t),
        model: e.model,
        input_tokens: 100,
        cache_read_tokens: e.context - 100,
        output_tokens: e.output,
      });
    } else if (e.kind === 'say') {
      records.push({ type: 'PLANNER_RESPONSE', created_at: iso(e.t), content: e.text });
    } else if (e.kind === 'tool') {
      const name = names[e.tool] ?? 'other_tool';
      const args = e.tool === 'shell' ? { CommandLine: e.command } : e.path ? { Path: e.path } : {};
      byId.set(e.id, e.tool);
      records.push(toolStep(e.t, [{ name, args }]));
    } else if (e.kind === 'result') {
      const tool = byId.get(e.id);
      const rec = generic(e.t, {
        ...(e.truncated ? { truncated_fields: ['content'] } : {}),
      });
      if (e.refusal === 'guard') {
        rec.status = 'ERROR';
        rec.error = `tool call denied by pre-tool hook: ${e.text}`;
      } else if (!e.ok && tool === 'shell') {
        rec.exit_code = 1;
        rec.content = e.text;
      } else if (!e.ok) {
        rec.status = 'ERROR';
        rec.error = e.text;
      } else {
        rec.content = e.text;
      }
      records.push(rec);
    }
  }
  return { records, history };
}

const stripOpening = (agg) => ({ ...agg, b: { ...agg.b, opening: null } });

test('fixture-three and the Claude fixture sessions come back with matching aggregates', () => {
  const f1 = recordsFor(fixOne);
  const f2 = recordsFor(fixTwo);
  const f3 = recordsFor(fixThree);
  const dir = makeAgy({
    convs: {
      'fixture-one': f1.records,
      'fixture-two': f2.records,
      'fixture-three': f3.records,
    },
    history: [...f1.history, ...f2.history, ...f3.history],
  });
  const { sessions, reader } = readAgy(dir);
  assert.equal(sessions.length, 3);
  for (const s of sessions) assert.deepEqual(ab.checkSession(s), []);
  // agy does not record opening parts: all seven stay null, never 0.
  for (const s of sessions) {
    assert.deepEqual(Object.values(s.opening), new Array(ab.OPENING_PARTS.length).fill(null));
  }
  const byKey = Object.fromEntries(sessions.map((s) => [s.key, s]));
  assert.deepEqual(stripOpening(ab.aggregate([byKey['fixture-three']])), stripOpening(ab.aggregate([fixThree])));
  assert.deepEqual(stripOpening(ab.aggregate([byKey['fixture-one'], byKey['fixture-two']])), stripOpening(ab.aggregate([fixOne, fixTwo])));
  assert.deepEqual(stripOpening(ab.aggregate(sessions)), stripOpening(fixture.aggregate));
  assert.deepEqual(reader, { sessions: 3, leftOut: { subagents: 0, noCalls: 0, beforeWindow: 0 }, dropped: { resultsWithoutUse: 0, unreadableLines: 0 } });
});

test('prefers transcript_full.jsonl over transcript.jsonl and marks truncated content only when set', () => {
  const makeCall = (text, truncated) => [
    firstCall,
    toolStep(T + 1000, [{ name: 'read_file', args: { Path: 'ui/a.js' } }]),
    generic(T + 2000, { content: text, ...(truncated ? { truncated_fields: ['content'] } : {}) }),
  ];
  const dir = makeAgy({
    convs: {
      both: { compact: makeCall('short...', true), full: makeCall('full untruncated content', false) },
      compactOnly: { compact: makeCall('cut...', true) },
    },
    history: [
      { conversationId: 'both', workspace: AGORA_WS, timestamp: T },
      { conversationId: 'compactOnly', workspace: AGORA_WS, timestamp: T },
    ],
  });
  const { sessions } = readAgy(dir);
  const byKey = Object.fromEntries(sessions.map((s) => [s.key, s]));
  const resBoth = byKey.both.events.find((e) => e.kind === 'result');
  const resCompact = byKey.compactOnly.events.find((e) => e.kind === 'result');
  assert.equal(resBoth.text, 'full untruncated content');
  assert.equal(resBoth.truncated, undefined);
  assert.equal(resCompact.text, 'cut...');
  assert.equal(resCompact.truncated, true);
});

test('only the owner\'s words are owner events, unwrapped and ordered by time', () => {
  const events = readOne([
    user(T + 5000, '<USER_REQUEST>\nfix the gap\n</USER_REQUEST>\n<ADDITIONAL_METADATA>\ntime\n</ADDITIONAL_METADATA>\n<USER_SETTINGS_CHANGE>\nmodel\n</USER_SETTINGS_CHANGE>'),
    user(T + 2000, '<USER_REQUEST>\nqueued earlier\n</USER_REQUEST>', 'USER_QUEUED'),
    user(T + 6000, 'older unlabelled prompt', null),
    user(T + 7000, '<task-notification>done</task-notification>', null),
    user(T + 8000, 'system injected', 'SYSTEM'),
    sysMsg(T + 9000, 'SYSTEM', '[Message] timestamp=2026-12-05T10:00:09Z sender=system content=subagent done'),
    sysMsg(T + 9500, 'SYSTEM_SDK', 'The following system message was injected by a SessionStart hook:\nAll clean.'),
    user(T + 10000, '<USER_REQUEST>\n<system-reminder>only noise</system-reminder>\n</USER_REQUEST>'),
  ]);
  assert.deepEqual(events.map((e) => [e.kind, e.text, e.via]), [
    ['owner', 'queued earlier', 'queued'],
    ['owner', 'fix the gap', 'typed'],
    ['owner', 'older unlabelled prompt', 'typed'],
  ]);
});

test('slash commands from history.jsonl join by conversationId in time order', () => {
  const events = readOne(
    [user(T + 1000, '<USER_REQUEST>\ngo\n</USER_REQUEST>')],
    [
      { type: 'slash_command', display: '/clear', timestamp: T + 3000, conversationId: 'one', workspace: AGORA_WS },
      { type: 'slash_command', display: '/usage extra', timestamp: T + 500, conversationId: 'one', workspace: AGORA_WS },
      { type: 'slash_command', display: '/clear', timestamp: T + 2000, conversationId: 'other', workspace: AGORA_WS },
    ],
  );
  assert.deepEqual(events.map((e) => [e.kind, e.name ?? e.text]), [
    ['slash', 'usage'],
    ['owner', 'go'],
    ['slash', 'clear'],
  ]);
});

test('tool kinds, parallel FIFO pairing, exit codes and refusals', () => {
  const guardText = 'Do not edit files in place with sed -i (DEVELOPMENT.windows.md).';
  const events = readOne([
    toolStep(T + 1000, [
      { name: 'read_file', args: { Path: 'a.md' } },
      { name: 'grep_search', args: { SearchPath: 'ui' } },
      { name: 'edit_file', args: { Path: 'ui/a.js' } },
      { name: 'write_file', args: { Path: 'ui/b.js' } },
      { name: 'run_command', args: { CommandLine: 'sed -i s/a/b/ ui/a.js' } },
      { name: 'run_command', args: { CommandLine: 'node -e "fs.writeFileSync(\'x\', 1)"' } },
      { name: 'run_command', args: { CommandLine: 'node --test a.test.mjs' } },
      { name: 'run_command', args: { CommandLine: 'node --test b.test.mjs' } },
      { name: 'run_command', args: { CommandLine: 'node --test c.test.mjs' } },
      { name: 'run_command', args: { CommandLine: 'node tools/long.mjs' } },
      { name: 'run_command', args: {} },
      { name: 'invoke_subagent', args: { Prompt: 'check' } },
      { name: 'update_steps', args: { steps: [] } },
    ]),
    // 1. read_file quoting a hook line -> ok: true, refusal: null
    generic(T + 2000, { content: `tool call denied by pre-tool hook: ${guardText}` }),
    // 2. grep_search denied by CLI permission check -> refusal: 'denied'
    generic(T + 2100, { status: 'ERROR', error: 'permission check failed for grep_search "ui": Permission denied' }),
    // 3. edit_file declined by user -> refusal: 'declined'
    generic(T + 2200, { status: 'ERROR', error: 'The user declined this tool call.' }),
    // 4. write_file normal error -> refusal: null
    generic(T + 2300, { status: 'ERROR', error: 'target content not found in the file' }),
    // 5. run_command guard refusal -> refusal: 'guard', heading stripped
    generic(T + 2400, { status: 'ERROR', error: `tool call denied by pre-tool hook: ${guardText}` }),
    // 6. run_command guard refusal where error ends after colon and text is in content
    generic(T + 2500, { status: 'ERROR', error: 'tool call denied by pre-tool hook: ', content: 'Do not write files from an inline node command' }),
    // 7. run_command non-guard hook refusal -> refusal: 'otherHook'
    generic(T + 2600, { status: 'ERROR', error: 'tool call denied by pre-tool hook: A whole run is the owner\'s to start' }),
    // 8. run_command exit_code: 1 -> ok: false, refusal: null
    generic(T + 2700, { exit_code: 1, content: 'not ok 1' }),
    // 9. run_command exit code only in text (after metadata lines) -> ok: false, refusal: null
    generic(T + 2800, { content: 'Created At: x\n\nCommand exited with code 2\n\nCommand output:\nfail' }),
    // 10. run_command backgrounded (RUNNING) -> ok: true, refusal: null
    generic(T + 2900, { status: 'RUNNING', content: 'Command still running' }),
    // 11. run_command without CommandLine -> mapped to tool: 'other'
    generic(T + 3000, { content: 'ok' }),
    // 12. invoke_subagent -> tool: 'agent'
    generic(T + 3100, { content: 'subagent done' }),
    // 13. update_steps -> tool: 'other'
    generic(T + 3200, { content: 'updated' }),
  ]);

  const tools = events.filter((e) => e.kind === 'tool');
  const results = events.filter((e) => e.kind === 'result');
  assert.deepEqual(tools.map((t) => t.tool), ['read', 'search', 'edit', 'write', 'shell', 'shell', 'shell', 'shell', 'shell', 'shell', 'other', 'agent', 'other']);
  assert.deepEqual(results.map((r) => r.id), tools.map((t) => t.id));
  assert.deepEqual(results.map((r) => [r.ok, r.refusal]), [
    [true, null],
    [false, 'denied'],
    [false, 'declined'],
    [false, null],
    [false, 'guard'],
    [false, 'guard'],
    [false, 'otherHook'],
    [false, null],
    [false, null],
    [true, null],
    [true, null],
    [true, null],
    [true, null],
  ]);
  assert.equal(results[4].text, guardText);
  assert.equal(results[5].text, 'Do not write files from an inline node command');
  // B3: RUNNING command carries pending: true; completed commands do not.
  assert.equal(results[9].pending, true);
  assert.equal(results[7].pending, undefined);
});

test('B3 & INVALID: RUNNING test is pending (not passed, still attempted); INVALID maps to refusal invalid', () => {
  const events = readOne([
    toolStep(T + 1000, [
      { name: 'run_command', args: { CommandLine: 'npm test', WaitMsBeforeAsync: 500 } },
      { name: 'run_command', args: { CommandLine: 'git commit -qm "Ship"' } },
      { name: 'run_command', args: { CommandLine: 'node bad.mjs' } },
      { name: 'run_command', args: { CommandLine: 'sed -i s/a/b/ x.js' } },
    ]),
    generic(T + 2000, { status: 'RUNNING', content: 'Command still running' }),
    generic(T + 3000, { content: '' }),
    generic(T + 4000, { status: 'INVALID', error: 'Invalid arguments: missing WaitMsBeforeAsync' }),
    generic(T + 4500, { status: 'INVALID', error: 'tool call denied by pre-tool hook: Do not edit files in place with sed -i' }),
    planner(T + 5000, { step_index: 2, content: 'Ready for your look:\n1. Open the page.' }),
    user(T + 6000, '<USER_REQUEST>\nlooks good\n</USER_REQUEST>'),
  ]);
  const results = events.filter((e) => e.kind === 'result');
  assert.deepEqual(results.map((r) => [r.ok, r.refusal, r.pending ?? false]), [
    [true, null, true],
    [true, null, false],
    [false, 'invalid', false],
    [false, 'guard', false],
  ]);

  const dir = makeAgy({
    convs: {
      pending: [
        firstCall,
        toolStep(T + 1000, [{ name: 'run_command', args: { CommandLine: 'npm test', WaitMsBeforeAsync: 500 } }]),
        generic(T + 2000, { status: 'RUNNING', content: 'still running' }),
        toolStep(T + 2500, [{ name: 'run_command', args: { CommandLine: 'git commit -qm "Ship"' } }]),
        generic(T + 3000, { content: '' }),
        toolStep(T + 3500, [{ name: 'run_command', args: { CommandLine: 'node bad.mjs' } }]),
        generic(T + 4000, { status: 'INVALID', error: 'Invalid arguments' }),
        planner(T + 5000, { step_index: 2, content: 'Ready for your look:\n1. Open the page.' }),
        user(T + 6000, '<USER_REQUEST>\nlooks good\n</USER_REQUEST>'),
      ],
    },
    history: [{ conversationId: 'pending', workspace: AGORA_WS, timestamp: T }],
  });
  const { sessions } = readAgy(dir);
  const agg = ab.aggregate(sessions);
  assert.equal(agg.b.rule9.opportunities, 1);
  assert.equal(agg.b.rule9.testsPassed, 0);
  assert.equal(agg.b.invalid, 1);
  assert.equal(agg.b.denied, 0);
  assert.deepEqual(ab.findSignals(sessions[0]), []);
  // Attempted invocation is still visible to buildReport's observed runners.
  const rep = reportAgy({ agyDir: dir, device: 'newer', repos: {} });
  assert.equal(rep.runners.Agora['npm.test'], 1);
});

test('B4: GENERIC ERROR with both error and content preserves pre-commit refusal without duplicating text', () => {
  const dir = makeAgy({
    convs: {
      gitref: [
        firstCall,
        toolStep(T + 1000, [{ name: 'run_command', args: { CommandLine: 'git commit -qm "a very long subject"' } }]),
        generic(T + 2000, { status: 'ERROR', error: 'Command failed', content: 'Created At: x\npre-commit: STATUS.md is over its budget' }),
        toolStep(T + 3000, [{ name: 'run_command', args: { CommandLine: 'git commit -qm "short"' } }]),
        generic(T + 4000, { status: 'ERROR', error: 'exit status 1', content: 'exit status 1\ncommit-msg: the message has no body' }),
        toolStep(T + 5000, [{ name: 'run_command', args: { CommandLine: 'echo hi' } }]),
        generic(T + 6000, { status: 'ERROR', error: 'same error', content: 'same error' }),
      ],
    },
    history: [{ conversationId: 'gitref', workspace: AGORA_WS, timestamp: T }],
  });
  const { sessions } = readAgy(dir);
  const results = sessions[0].events.filter((e) => e.kind === 'result');
  assert.equal(results[0].text, 'Command failed\nCreated At: x\npre-commit: STATUS.md is over its budget');
  assert.equal(results[1].text, 'exit status 1\ncommit-msg: the message has no body');
  assert.equal(results[2].text, 'same error');
  const refs = ab.gitRefusals(sessions[0]);
  assert.equal(refs.length, 2);
  assert.deepEqual(refs[0].reasons, ['statusBudget']);
  assert.deepEqual(refs[1].reasons, ['noBody']);
});

test('B5: mixed and duplicate step_index call numbering stays unique through checkSession and aggregate', () => {
  const dir = makeAgy({
    convs: {
      mixed: [
        planner(T, { step_index: 1, content: 'One.' }),
        planner(T + 1000, { content: 'Two without step_index.' }),
        planner(T + 2000, { step_index: 1, content: 'Three with duplicate step_index 1.' }),
      ],
    },
    history: [{ conversationId: 'mixed', workspace: AGORA_WS, timestamp: T }],
  });
  const { sessions } = readAgy(dir);
  assert.equal(sessions.length, 1);
  assert.deepEqual(ab.checkSession(sessions[0]), []);
  const calls = sessions[0].events.filter((e) => e.kind === 'call');
  assert.equal(calls.length, 3);
  assert.equal(new Set(calls.map((c) => c.id)).size, 3);
  assert.doesNotThrow(() => ab.aggregate(sessions));
});

test('ask_question extracts multiline owner answers on ok and emits nothing when declined', () => {
  const events = readOne([
    toolStep(T + 1000, [{ name: 'ask_question', args: { questions: [] } }]),
    generic(T + 2000, { content: 'Created At: x\nCompleted At: y\nDuration: 5s\nQ1: First?\nA1: Option A\nmore detail\nQ2: Second?\nignored question wrap\nA2: Option B' }),
    toolStep(T + 3000, [{ name: 'ask_question', args: { questions: [] } }]),
    generic(T + 4000, { status: 'ERROR', error: 'The user declined this tool call.', content: 'Created At: x\nThe user declined this tool call.' }),
  ]);
  assert.deepEqual(events.filter((e) => e.kind === 'owner'), [
    { t: T + 2000, kind: 'owner', text: 'Option A\nmore detail\nOption B', via: 'question' },
  ]);
  assert.deepEqual(events.map((e) => e.kind), ['tool', 'result', 'owner', 'tool', 'result']);
});

test('context warning only from SYSTEM_SDK past the limit', () => {
  const past = 'The following system message was injected by a PreInvocation hook:\nContext 153k (opened at 11k): past 150k, so hand over';
  const below = 'The following system message was injected by a PreInvocation hook:\nContext 70k (opened at 11k): on a new subject, hand over';
  assert.equal(readOne([sysMsg(T + 1000, 'SYSTEM_SDK', past)]).length, 1);
  assert.equal(readOne([sysMsg(T + 1000, 'SYSTEM_SDK', below)]).length, 0);
  assert.equal(readOne([sysMsg(T + 1000, 'SYSTEM', past)]).length, 0);
});

test('workspaces, Specs, subagents, left-out sessions and dropped records', () => {
  assert.deepEqual(classifyAgyWorkspace('file:///X:/Coding/Specs'), { project: 'Specs', group: 'house' });
  assert.deepEqual(classifyAgyWorkspace('workspace\\Coding\\Projects\\Agora'), { project: 'Agora', group: 'house' });
  assert.deepEqual(classifyAgyWorkspace('workspace\\Coding\\Projects\\MacroManager'), { project: 'MacroManager', group: 'excluded_project' });

  const old = Date.parse('2026-10-01T10:00:00Z');
  const dir = makeAgy({
    convs: {
      a: [firstCall, generic(T + 1000, { content: 'orphan result' }), '{broken json'],
      sub: [firstCall],
      nocall: [user(T, '<USER_REQUEST>\ngo\n</USER_REQUEST>')],
      oldone: [planner(old, { step_index: 1 })],
      excluded: [firstCall],
      specs: [firstCall],
    },
    summaries: [
      { id: 'a', workspace: AGORA_WS },
      { id: 'sub', workspace: AGORA_WS, parentId: 'a', nestingDepth: 1 },
      { id: 'nocall', workspace: MANHWARA_WS },
      { id: 'oldone', workspace: AGORA_WS },
      { id: 'excluded', workspace: 'file:///X:/Coding/Projects/MacroManager' },
      { id: 'specs', workspace: 'file:///X:/Coding/Specs' },
    ],
  });
  const { sessions, reader } = readAgy(dir);
  assert.deepEqual(sessions.map((s) => [s.project, s.key]), [['Agora', 'a'], ['Specs', 'specs']]);
  assert.deepEqual(reader, {
    sessions: 2,
    leftOut: { subagents: 1, noCalls: 1, beforeWindow: 1 },
    dropped: { resultsWithoutUse: 1, unreadableLines: 1 },
  });
});

test('reportAgy and CLI: window & interval joins, samples outside repo, rule-4 clean', () => {
  const projects = mkdtempSync(join(root, 'projects-'));
  const agora = join(projects, 'Agora');
  mkdirSync(agora);
  execFileSync('git', ['init', '-q', '-b', 'main', agora]);
  // Commit 1 inside run_command window (fixture-one t13); commit 2 after a RUNNING background command (interval join).
  const tCommit1 = fixOne.events.find((e) => e.id === 't13').t / 1000 + 2;
  const tBg = fixOne.events.at(-1).t + 20_000;
  const tCommit2 = Math.floor((tBg + 15_000) / 1000);
  execFileSync('git', ['-C', agora, 'fast-import', '--quiet'], {
    input: [
      `commit refs/heads/main\nmark :1\nauthor A <a> ${tCommit1} +0000\ncommitter A <a> ${tCommit1} +0000\ndata 23\nThe row keeps its place\n`,
      `commit refs/heads/main\nauthor A <a> ${tCommit2} +0000\ncommitter A <a> ${tCommit2} +0000\ndata 17\nBackground commit\nfrom :1\n`,
    ].join(''),
  });

  const f1 = recordsFor(fixOne);
  const bgRecords = [
    ...f1.records,
    toolStep(tBg, [{ name: 'run_command', args: { CommandLine: 'git commit -qm "Background commit"', WaitMsBeforeAsync: 500 } }]),
    generic(tBg + 1000, { status: 'RUNNING', content: 'still running' }),
    planner(tBg + 30_000, { step_index: 99, content: 'Done.' }),
  ];
  const agyDir = makeAgy({ convs: { 'fixture-one': bgRecords }, history: f1.history });
  const house = join(root, 'no-house');
  const samples = join(root, 'samples');
  const out = join(root, 'out', 'report.json');
  const run = (...more) =>
    execFileSync(process.execPath, [join(here, 'topup-agy.mjs'), '--agy', agyDir, '--house', house, '--projects', projects, '--device', 'newer', ...more], { encoding: 'utf8', stdio: 'pipe' });

  const said = run('--samples', samples, '--out', out);
  assert.equal(said.trim(), 'written for newer: 1 sessions');
  const report = JSON.parse(readFileSync(out, 'utf8'));
  assert.deepEqual([report.cli, report.device, report.reader.sessions], ['agy', 'newer', 1]);
  assert.deepEqual(report.a.git['Agora|2026-12-H1|coding'].byJoin, { window: 1, interval: 1 });
  assert.deepEqual(report.sampledFrom, { other: 1, shortApprovals: 2, refusals: 2 });
  assert.equal(JSON.parse(readFileSync(join(samples, 'refusals.json'), 'utf8')).length, 2);
  const text = readFileSync(out, 'utf8');
  for (const words of ['fixture-one', 'gap on the left', 'ui/app.js', 'topup-agy-']) assert.ok(!text.includes(words), words);

  const plainRun = reportAgy({ agyDir, device: 'newer', repos: {} });
  assert.equal(plainRun.sampledFrom, undefined);
  assert.throws(() => run('--sample', samples), /not an option/);
  const inside = join(agora, 'samples');
  assert.throws(() => reportAgy({ agyDir, device: 'newer', repos: {}, samples: inside }), /inside a git repository/);
  assert.ok(!existsSync(inside));
});
