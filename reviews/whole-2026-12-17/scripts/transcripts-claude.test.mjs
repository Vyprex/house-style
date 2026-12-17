import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { analyzeClaude } from './transcripts-claude.mjs';

const T = (m, s = 0) => new Date(Date.UTC(2026, 11, 10, 10, m, s)).toISOString();

function write(path, records) {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, records.map((r) => (typeof r === 'string' ? r : JSON.stringify(r))).join('\n') + '\n');
}

const human = (ts, text) => ({ type: 'user', timestamp: ts, message: { role: 'user', content: text } });
const call = (ts, id, model, { input = 0, cw = 0, cr = 0, out = 0 } = {}, tools = []) => ({
  type: 'assistant',
  timestamp: ts,
  message: {
    id,
    model,
    role: 'assistant',
    content: tools.map(([name, input], i) => ({ type: 'tool_use', id: `${id}-t${i}`, name, input })),
    usage: { input_tokens: input, cache_creation_input_tokens: cw, cache_read_input_tokens: cr, output_tokens: out },
  },
});
const result = (ts, toolUseId, text, isError = false) => ({
  type: 'user',
  timestamp: ts,
  message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: toolUseId, content: text, is_error: isError }] },
});

test('analyzeClaude aggregates house sessions, context, refusals, friction, subagents and owner kinds; nothing raw leaves', () => {
  const root = mkdtempSync(join(tmpdir(), 'claude-fixture-'));
  try {
    const projects = join(root, 'projects');
    // A house session in Agora: 3 owner messages (approval, correction, /clear), one noise message,
    // 3 calls (one streamed twice under one id), context 20k -> 160k, a hook refusal, a PowerShell
    // && failure, an edit miss, an owner decline, one Agent call, one context warning.
    write(join(projects, 'C--Coding-Projects-Agora', 'sess-a.jsonl'), [
      human(T(0), 'go'),
      call(T(0, 20), 'm1', 'claude-opus-5-5', { input: 5000, cw: 15000, cr: 0, out: 100 }, [['Bash', { command: "sed -i 's/a/b/' x.js" }]]),
      result(T(0, 21), 'm1-t0', 'PreToolUse:Bash hook error: Do not edit files in place with sed -i', true),
      call(T(1), 'm2', 'claude-opus-5-5', { input: 1000, cw: 4000, cr: 60000, out: 200 }, [['PowerShell', { command: 'a && b' }], ['Edit', { file_path: 'ui/app.js' }]]),
      call(T(1), 'm2', 'claude-opus-5-5', { input: 1000, cw: 4000, cr: 60000, out: 300 }),
      result(T(1, 30), 'm2-t0', "The token '&&' is not a valid statement separator in this version.", true),
      result(T(1, 31), 'm2-t1', '<tool_use_error>String to replace not found in file.</tool_use_error>', true),
      { type: 'attachment', timestamp: T(1, 40), attachment: { type: 'hook_additional_context', content: ['Context 160k (opened at 20k): past 150k, so hand over'] } },
      human(T(5), "that's wrong, the button is still broken"),
      call(T(5, 30), 'm3', 'claude-opus-5-5', { input: 2000, cw: 8000, cr: 150000, out: 400 }, [['Agent', { description: 'search', prompt: 'p' }], ['Write', { file_path: 'ui/app.js' }]]),
      result(T(5, 40), 'm3-t1', 'The user doesn\'t want to proceed with this tool use. The tool use was rejected', true),
      human(T(6), '<task-notification>background run finished</task-notification>'),
      human(T(7), '<command-name>/clear</command-name>\n<command-message>clear</command-message>'),
      'not json at all',
    ]);
    // Its subagent: one call on another model, counted apart.
    write(join(projects, 'C--Coding-Projects-Agora', 'sess-a', 'subagents', 'agent-1.jsonl'), [
      { ...call(T(5, 35), 's1', 'claude-haiku-5-5', { input: 3000, out: 50 }), isSidechain: true },
    ]);
    // A Specs session: house work in its own bucket.
    write(join(projects, 'C--Coding-Specs', 'sess-s.jsonl'), [
      human(T(10), 'I prefer the second option'),
      call(T(10, 10), 's2', 'claude-opus-5-5', { input: 30000, out: 10 }),
    ]);
    // Non-house work: counted only in total, never by name.
    write(join(projects, 'C--Users-someone-Documents-School', 'sess-x.jsonl'), [
      human(T(20), 'secret school text'),
      call(T(20, 5), 'x1', 'claude-opus-5-5', { input: 7000, out: 70 }),
    ]);
    writeFileSync(join(root, 'stats-cache.json'), JSON.stringify({
      totalSessions: 4,
      modelUsage: { 'claude-opus-5-5': { inputTokens: 1, outputTokens: 2, cacheReadInputTokens: 3, cacheCreationInputTokens: 4 } },
      dailyModelTokens: [
        { date: '2026-11-30', tokensByModel: { 'claude-opus-5-5': 10 } },
        { date: '2026-12-01', tokensByModel: { 'claude-opus-5-5': 5, 'claude-fable-5-2': 7 } },
      ],
    }));

    const r = analyzeClaude({ claudeDir: root, device: 'fixture' });
    assert.equal(r.device, 'fixture');
    assert.deepEqual(r.totals.byGroup, { house: 2, excluded_project: 0, non_house: 1, unknown: 0 });

    const a = r.house.byProject.Agora;
    assert.equal(a.sessions, 1);
    assert.equal(a.subagentFiles, 1);
    assert.equal(a.calls, 3);
    assert.deepEqual(a.tokens, { input: 8000, cacheWrite: 27000, cacheRead: 210000, output: 800 });
    assert.equal(a.context.openingMedian, 20000);
    assert.equal(a.context.peakMax, 160000);
    assert.equal(a.context.sessionsPast150k, 1);
    assert.equal(a.context.contextWarnings, 1);
    assert.deepEqual(a.hookRefusals, { total: 1, byRule: { sedInPlace: 1 } });
    assert.equal(a.ownerDeclines, 1);
    assert.equal(a.shellFriction.shellCalls, 2);
    assert.equal(a.shellFriction.errors, 1);
    assert.deepEqual(a.shellFriction.byKind, { psChain: 1 });
    assert.equal(a.editNotFound, 1);
    assert.equal(a.agentCalls, 1);
    assert.equal(a.clearCommands, 1);
    assert.deepEqual(a.byModel, { 'claude-opus-5-5': 3 });
    assert.equal(r.house.subagents.byModel['claude-haiku-5-5'].calls, 1);
    assert.equal(r.house.workKinds.coding.sessions, 1);

    // Owner messages: Agora approval + correction (the /clear and the notification are not the owner's
    // words); Specs a decision.
    assert.equal(r.house.ownerMessages.total, 3);
    assert.equal(r.house.ownerMessages.byKind.approvals, 1);
    assert.equal(r.house.ownerMessages.byKind.corrections, 1);
    assert.equal(r.house.ownerMessages.byKind.decisions, 1);
    assert.equal(r.house.byProject.Specs.sessions, 1);

    // Time in Agora, between user and assistant records only: owner 01:31 -> 05:00 and the /clear's
    // 06:00 -> 07:00, 4.5 min; the notification's 05:40 -> 06:00 is background, 0.3.
    assert.equal(r.house.timeMinutes.owner, 4.5);
    assert.equal(r.house.timeMinutes.background, 0.3);
    assert.ok(r.house.timeMinutes.model > 0);

    assert.equal(r.nonHouse.sessions, 1);
    assert.equal(r.nonHouse.calls, 1);
    assert.deepEqual(r.statsCache.byMonth, { '2026-11': { 'claude-opus-5-5': 10 }, '2026-12': { 'claude-opus-5-5': 5, 'claude-fable-5-2': 7 } });

    const json = JSON.stringify(r);
    for (const leak of ['secret school', 'someone', 'sess-a', 'button is still broken', root.slice(3, 20), 'ui/app.js']) {
      assert.ok(!json.includes(leak), `output holds ${leak}`);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
