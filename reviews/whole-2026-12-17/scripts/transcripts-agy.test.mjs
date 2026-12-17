import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { analyzeAgy } from './transcripts-agy.mjs';

function writeTranscript(root, id, records) {
  const dir = join(root, 'brain', id, '.system_generated', 'logs');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'transcript.jsonl'), records.map((r) => JSON.stringify(r)).join('\n') + '\n');
}

test('analyzeAgy aggregates house vs non-house sessions, tokens, context, hooks, shell friction, quota and owner kinds', () => {
  const root = mkdtempSync(join(tmpdir(), 'agy-fixture-'));
  try {
    // History links conversations to workspaces and records slash commands.
    const history = [
      { conversationId: 'conv-house-1', workspace: '/projects/Agora', timestamp: Date.parse('2026-12-10T10:00:00Z'), display: 'go' },
      { conversationId: 'conv-house-1', workspace: '/projects/Agora', timestamp: Date.parse('2026-12-10T10:05:00Z'), display: '/usage', type: 'slash_command' },
      { conversationId: 'conv-house-1', workspace: '/projects/Agora', timestamp: Date.parse('2026-12-10T10:06:00Z'), display: '/clear', type: 'slash_command' },
      { conversationId: 'conv-other-1', workspace: '/other/Research', timestamp: Date.parse('2026-12-10T11:00:00Z'), display: 'hello' },
      { conversationId: 'conv-other-1', workspace: '/other/Research', timestamp: Date.parse('2026-12-10T11:02:00Z'), display: '/usage', type: 'slash_command' },
    ];
    writeFileSync(join(root, 'history.jsonl'), history.map((h) => JSON.stringify(h)).join('\n') + '\n');
    writeFileSync(join(root, 'cli.log'), [
      'I1210 10:00:00 server started',
      'W1210 10:04:00 429 RESOURCE_EXHAUSTED quota exceeded',
    ].join('\n') + '\n');

    // House session in Agora with 2 owner turns, 2 model calls (growing from 40k to 160k),
    // 1 context warning, 1 shell-guard refusal, 1 PowerShell && failure, 1 edit_file error, 1 subagent call.
    writeTranscript(root, 'conv-house-1', [
      { type: 'USER_INPUT', source: 'USER_EXPLICIT', created_at: '2026-12-10T10:00:00Z', content: 'go' },
      {
        type: 'PLANNER_RESPONSE',
        created_at: '2026-12-10T10:00:30Z',
        model: 'gemini-4-neon-high',
        input_tokens: 10000,
        cache_read_tokens: 30000,
        output_tokens: 500,
        tool_calls: [
          { name: 'run_command', args: { CommandLine: 'npm test && echo ok' } },
          { name: 'edit_file', args: { Path: 'ui/app.js' } },
          { name: 'invoke_subagent', args: { TypeName: 'research' } },
        ],
      },
      {
        type: 'GENERIC',
        created_at: '2026-12-10T10:00:40Z',
        status: 'ERROR',
        exit_code: 1,
        content: "The token '&&' is not a valid statement separator in this version.",
      },
      {
        type: 'GENERIC',
        created_at: '2026-12-10T10:00:42Z',
        status: 'DONE',
        content: 'Reading shell-guard.mjs: Do not edit files in place with sed -i',
      },
      {
        type: 'GENERIC',
        created_at: '2026-12-10T10:00:45Z',
        status: 'ERROR',
        error: 'Do not edit files in place with sed -i (DEVELOPMENT.windows.md).',
      },
      {
        type: 'GENERIC',
        created_at: '2026-12-10T10:00:50Z',
        status: 'ERROR',
        error: 'target content not found in the file',
      },
      {
        type: 'SYSTEM_MESSAGE',
        source: 'SYSTEM_SDK',
        created_at: '2026-12-10T10:02:00Z',
        content: 'Context 160k (opened at 40k): past 150k, so hand over at this stopping point, whatever the next step is (rule 11).',
      },
      {
        type: 'USER_INPUT',
        source: 'USER_EXPLICIT',
        created_at: '2026-12-10T10:02:05Z',
        content: 'That button is still broken, fix it',
      },
      {
        type: 'PLANNER_RESPONSE',
        created_at: '2026-12-10T10:02:35Z',
        model: 'gemini-4-neon-high',
        input_tokens: 20000,
        cache_read_tokens: 140000,
        output_tokens: 800,
        tool_calls: [],
      },
    ]);

    // Non-house session (must stay out of house totals).
    writeTranscript(root, 'conv-other-1', [
      { type: 'USER_INPUT', source: 'USER_EXPLICIT', created_at: '2026-12-10T11:00:00Z', content: 'That is broken' },
      {
        type: 'PLANNER_RESPONSE',
        created_at: '2026-12-10T11:00:20Z',
        model: 'gemini-4-neon-high',
        input_tokens: 5000,
        cache_read_tokens: 15000,
        output_tokens: 200,
        tool_calls: [],
      },
    ]);

    const res = analyzeAgy({ agyDir: root, device: 'test-box' });

    assert.equal(res.device, 'test-box');
    assert.equal(res.totals.conversations, 2);
    assert.equal(res.totals.byGroup.house, 1);
    assert.equal(res.totals.byGroup.non_house, 1);

    assert.equal(res.house.sessions, 1);
    assert.equal(res.house.calls, 2);
    assert.equal(res.house.tokens.input, 30000);
    assert.equal(res.house.tokens.cacheRead, 170000);
    assert.equal(res.house.tokens.output, 1300);

    assert.equal(res.house.byProject.Agora.sessions, 1);
    assert.equal(res.house.byProject.Agora.context.openingMedian, 40000);
    assert.equal(res.house.byProject.Agora.context.peakMax, 160000);
    assert.equal(res.house.contextAndHandovers.sessionsPast150k, 1);
    assert.equal(res.house.contextAndHandovers.contextWarnings, 1);
    assert.equal(res.house.contextAndHandovers.clearCommands, 1);

    assert.equal(res.house.hookRefusals.total, 1);
    assert.equal(res.house.hookRefusals.byRule.sedInPlace, 1);
    assert.equal(res.house.shellFriction.runCommandCalls, 1);
    assert.equal(res.house.shellFriction.nonZeroExits, 1);
    assert.equal(res.house.shellFriction.byKind.psChain, 1);
    assert.equal(res.house.shellFriction.editNotFoundErrors, 1);
    assert.equal(res.house.subagents.invokeSubagentCalls, 1);

    assert.equal(res.house.ownerMessages.total, 2);
    assert.equal(res.house.ownerMessages.byKind.approvals, 1);
    assert.equal(res.house.ownerMessages.byKind.corrections, 1);

    assert.equal(res.house.quotaEvents.usageSlashCommands, 1);
    assert.equal(res.house.quotaEvents.cliLogQuotaLines, 1);
    assert.equal(res.nonHouseSummary.sessions, 1);
    assert.equal(res.nonHouseSummary.usageSlashCommands, 1);

    // Rule 4: raw owner text must never appear in serialized output.
    const serialized = JSON.stringify(res);
    assert.equal(serialized.includes('That button is still broken'), false);
    assert.equal(serialized.includes('/projects/Agora'), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
