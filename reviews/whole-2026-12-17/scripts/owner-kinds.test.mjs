import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyOwnerMessage,
  classifyWorkspace,
  createOwnerCounters,
  isQuotaMention,
  isSystemNoise,
  recordOwnerMessage,
} from './owner-kinds.mjs';

test('classifyWorkspace maps house projects, excluded projects, and non-house folders safely', () => {
  assert.deepEqual(classifyWorkspace('house-style'), { project: 'house-style', group: 'house' });
  assert.deepEqual(classifyWorkspace('file:///workspace/Projects/Agora'), { project: 'Agora', group: 'house' });
  assert.deepEqual(classifyWorkspace('X--Coding-Projects-Manhwara'), { project: 'Manhwara', group: 'house' });
  assert.deepEqual(classifyWorkspace('X--Coding-house-style'), { project: 'house-style', group: 'house' });
  assert.deepEqual(classifyWorkspace('MacroManager'), { project: 'MacroManager', group: 'excluded_project' });
  assert.deepEqual(classifyWorkspace('Monitor Research'), { project: 'other', group: 'non_house' });
  assert.deepEqual(classifyWorkspace(''), { project: 'unknown', group: 'unknown' });
});

test('isSystemNoise filters harness notifications and keeps real owner messages', () => {
  assert.equal(isSystemNoise('<task-notification>done</task-notification>'), true);
  assert.equal(isSystemNoise('<system-reminder>note</system-reminder>'), true);
  assert.equal(isSystemNoise('   '), true);
  assert.equal(isSystemNoise('go'), false);
});

test('classifyOwnerMessage sorts all six baseline kinds plus other', () => {
  assert.equal(classifyOwnerMessage('go').kind, 'approvals');
  assert.equal(classifyOwnerMessage('Looks good, ship it!').kind, 'approvals');
  assert.equal(classifyOwnerMessage('That button is still broken and looks off').kind, 'corrections');
  assert.equal(classifyOwnerMessage('I already asked you to remove that border').kind, 'asking_again');
  assert.equal(classifyOwnerMessage('No, what I mean is keep the sidebar collapsed').kind, 're_explaining');
  assert.equal(classifyOwnerMessage('1. Keep the hook\n2. Drop the script').kind, 'decisions');
  assert.equal(classifyOwnerMessage('Go with option A').kind, 'decisions');
  assert.equal(classifyOwnerMessage('Still running? How long left?').kind, 'waiting');
  assert.equal(classifyOwnerMessage('Hit the 5-hour limit, switching account').kind, 'waiting');
  assert.equal(isQuotaMention('Hit the 5-hour limit, switching account'), true);

  const pastedPrompt = '# Prompt\n' + 'Background text mentioning status and wait and no. '.repeat(20);
  assert.equal(classifyOwnerMessage(pastedPrompt).kind, 'other');

  const wrappedGo = '<USER_REQUEST>\ngo\n</USER_REQUEST>\n<USER_SETTINGS_CHANGE>Use name instead of exact string.</USER_SETTINGS_CHANGE>';
  assert.equal(classifyOwnerMessage(wrappedGo).kind, 'approvals');
});

test('recordOwnerMessage aggregates counts without storing raw text', () => {
  const c = createOwnerCounters();
  assert.equal(recordOwnerMessage(c, '<task-notification>x</task-notification>', { project: 'Agora', month: '2026-12' }).counted, false);
  recordOwnerMessage(c, 'go', { project: 'Agora', month: '2026-12' });
  recordOwnerMessage(c, 'This is broken again', { project: 'Agora', month: '2026-12' });
  recordOwnerMessage(c, 'Hit quota limit', { project: 'Manhwara', month: '2026-11' });

  assert.equal(c.total, 3);
  assert.equal(c.quotaMentions, 1);
  assert.equal(c.byKind.approvals, 1);
  assert.equal(c.byKind.corrections, 1);
  assert.equal(c.byKind.waiting, 1);
  assert.equal(c.byProject.Agora.total, 2);
  assert.equal(c.byMonth['2026-11'].waiting, 1);
  assert.equal(JSON.stringify(c).includes('This is broken again'), false);
});
