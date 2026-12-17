import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { analyzeGitHistories, parseFaultRunsInText } from './git-histories.mjs';

function git(cwd, args, dateIso) {
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test-author',
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: 'test-author',
  };
  if (dateIso) {
    env.GIT_AUTHOR_DATE = dateIso;
    env.GIT_COMMITTER_DATE = dateIso;
  }
  return execFileSync('git', ['-C', cwd, '-c', 'core.autocrlf=false', ...args], { encoding: 'utf8', env });
}

test('parseFaultRunsInText handles wrapped lines, misses, and not-run counts', () => {
  const text = 'Gate ran:\n297\nran, 293 caught, 2 missed, 2 did not run. Follow-up: 24 ran, 23 caught, 0 missed, 1 not planted.';
  const runs = parseFaultRunsInText(text);
  assert.equal(runs.length, 2);
  assert.deepEqual(runs[0], { ran: 297, caught: 293, missed: 2, notRun: 2 });
  assert.deepEqual(runs[1], { ran: 24, caught: 23, missed: 0, notRun: 1 });
});

test('analyzeGitHistories measures carry, STATUS churn, fixes after delivery, fault runs, and tag doc sizes', () => {
  const root = mkdtempSync(join(tmpdir(), 'git-hist-fixture-'));
  try {
    const house = join(root, 'house-style');
    const agora = join(root, 'Agora');
    mkdirSync(join(house, 'templates'), { recursive: true });
    mkdirSync(join(house, 'interface'), { recursive: true });
    mkdirSync(join(house, 'kit', 'web', 'test'), { recursive: true });
    mkdirSync(agora, { recursive: true });

    // Initialize house-style fixture repo
    git(house, ['init', '-b', 'main']);
    writeFileSync(join(house, 'STATUS.md'), 'Status v1\n'); // 10 bytes
    writeFileSync(join(house, 'templates', 'CLAUDE.md'), 'A'.repeat(100));
    writeFileSync(join(house, 'interface', 'INTERFACE.md'), 'I'.repeat(50));
    writeFileSync(join(house, 'kit', 'web', 'kit.css'), 'body{}');
    writeFileSync(join(house, 'kit', 'web', 'test', 'faults.mjs'), 'export const f = 1;');
    git(house, ['add', '.']);
    git(house, ['commit', '-m', 'Initial kit setup\n\nSeeded files.'], '2026-11-10T10:00:00Z');
    git(house, ['tag', 'H2']);

    // STATUS-only commit
    writeFileSync(join(house, 'STATUS.md'), 'Status v2 handover\n');
    git(house, ['add', 'STATUS.md']);
    git(house, ['commit', '-m', 'Handover checkpoint\n\nUpdated status.'], '2026-11-10T11:00:00Z');

    // Ordinary non-delivery commit touching STATUS.md followed by a fix (>72h after H2): must NOT count as fix after delivery (B1)
    writeFileSync(join(house, 'STATUS.md'), 'Status v2.1 note\n');
    writeFileSync(join(house, 'kit', 'web', 'kit.css'), 'body{margin:0}');
    git(house, ['add', '.']);
    git(house, ['commit', '-m', 'Add small helper in kit\n\nWork in progress.'], '2026-11-18T10:00:00Z');

    writeFileSync(join(house, 'kit', 'web', 'kit.css'), 'body{margin:1px}');
    git(house, ['add', '.']);
    git(house, ['commit', '-m', 'Fix typo in helper\n\nFixed mid-work typo.'], '2026-11-18T11:00:00Z');

    // Commit with "did not run" but NO low-memory/timeout mention: must NOT count as low-memory (B2)
    writeFileSync(join(house, 'kit', 'web', 'kit.css'), 'body{margin:2px}');
    git(house, ['add', '.']);
    git(house, ['commit', '-m', 'Adjust spacing\n\nBy name: 4 ran, 4 caught, 0 missed, 2 did not run (untouched suite).'], '2026-11-19T10:00:00Z');

    // Rename CLAUDE.md -> AGENTS.md and run gate with wrapped fault-run numbers and low memory mention
    git(house, ['rm', '-q', 'templates/CLAUDE.md']);
    mkdirSync(join(house, 'templates'), { recursive: true });
    writeFileSync(join(house, 'templates', 'AGENTS.md'), 'A'.repeat(200));
    git(house, ['add', 'templates/AGENTS.md']);
    git(house, ['commit', '-m', 'Run H3 gate\n\nGate finished: 20\nran, 19 caught, 1 missed, 1 did not run at low memory.'], '2026-12-01T10:00:00Z');
    git(house, ['tag', 'H3']);

    // Initialize Agora fixture repo
    git(agora, ['init', '-b', 'main']);
    mkdirSync(join(agora, 'docs'), { recursive: true });
    writeFileSync(join(agora, 'STATUS.md'), 'Round 1\n');
    writeFileSync(join(agora, 'docs', 'carry-H3.md'), 'Carry log\n');
    git(agora, ['add', '.']);
    git(agora, ['commit', '-m', 'The interface is carried to house interface H3\n\nClosed Round 1 carry.'], '2026-12-02T10:00:00Z');

    writeFileSync(join(agora, 'app.js'), 'export const x = 1;\n');
    git(agora, ['add', 'app.js']);
    git(agora, ['commit', '-m', 'Fix broken layout after H3 carry\n\nFixed regression seen on target.'], '2026-12-02T12:00:00Z');

    // Ordinary mid-round commit + fix in Agora: must NOT count as fix after delivery (B1)
    writeFileSync(join(agora, 'STATUS.md'), 'Round 2 WIP\n');
    writeFileSync(join(agora, 'app.js'), 'export const x = 2;\n');
    git(agora, ['add', '.']);
    git(agora, ['commit', '-m', 'Add toolbar draft\n\nMid-round progress.'], '2026-12-08T10:00:00Z');

    writeFileSync(join(agora, 'app.js'), 'export const x = 3;\n');
    git(agora, ['add', 'app.js']);
    git(agora, ['commit', '-m', 'Fix draft button alignment\n\nMid-round fix.'], '2026-12-08T11:00:00Z');

    writeFileSync(join(agora, 'STATUS.md'), 'Round 1 closed\n');
    git(agora, ['add', 'STATUS.md']);
    git(agora, ['commit', '-m', 'Health pass on Agora\n\nRecorded findings.'], '2026-12-09T10:00:00Z');

    const res = analyzeGitHistories({
      repos: [
        { name: 'house-style', dir: house, isHouseStyle: true },
        { name: 'Agora', dir: agora, isHouseStyle: false },
      ],
    });

    assert.equal(res.totals.commits, 11);
    assert.equal(res.byRepo['house-style'].totalCommits, 6);
    assert.equal(res.byRepo['house-style'].statusChurn.statusOnlyCommits, 1);
    assert.equal(res.byRepo['house-style'].fixesAfterDelivery.count, 0);
    assert.equal(res.byRepo['house-style'].faultRuns.runsCounted, 2);
    assert.equal(res.byRepo['house-style'].faultRuns.runsNonZero, 2);
    assert.equal(res.byRepo['house-style'].faultRuns.totalRan, 24);
    assert.equal(res.byRepo['house-style'].faultRuns.totalCaught, 23);
    assert.equal(res.byRepo['house-style'].faultRuns.totalMissed, 1);
    assert.equal(res.byRepo['house-style'].faultRuns.totalNotRun, 3);
    assert.equal(res.byRepo['house-style'].faultRuns.commitsWithLowMemoryOrTimeout, 1);
    assert.equal(res.byRepo['house-style'].faultRuns.commitsWithNotRun, 2);

    assert.equal(res.byRepo.Agora.carry.interfaceCarryCommits, 2);
    assert.equal(res.byRepo.Agora.carry.carryFixCommits, 1);
    assert.equal(res.byRepo.Agora.fixesAfterDelivery.count, 1);
    assert.equal(res.byRepo.Agora.healthAndFix.healthCommits, 1);

    // Check house-style doc sizes at tags H2 and H3
    const h2 = res.houseStyleAtTags.find((t) => t.ref === 'H2');
    const h3 = res.houseStyleAtTags.find((t) => t.ref === 'H3');
    assert.ok(h2 && h3);
    assert.equal(h2.templatesAgentsBytes, 100);
    assert.equal(h3.templatesAgentsBytes, 200);
    assert.equal(h2.interfaceMdBytes, 50);

    // Rule 4: no fixture temp path or test email leaks into output
    const serialized = JSON.stringify(res);
    assert.equal(serialized.includes('test-author'), false);
    assert.equal(serialized.includes('git-hist-fixture'), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
