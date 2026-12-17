import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { analyzeChecksAndGates, countShellFaults } from './checks-and-gates.mjs';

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

test('countShellFaults handles plant, fault, and faults-array triple idioms', () => {
  assert.equal(countShellFaults("plant 'a' f 'x' 'y'\nplant 'b' f 'p' 'q'\n"), 2);
  assert.equal(countShellFaults("fault 'a' p f 'x' 'y'\nfault 'b' p f 'm' 'n'\nfault 'c' p f 'u' 'v'\n"), 3);
  assert.equal(
    countShellFaults(`case "$hook" in
  pre-commit) faults=(
    'one' '!(f in listed)' '1'
    'two' 'c' 'd'
  ) ;;
  commit-msg) faults=(
    'three' 'e' 'f'
  ) ;;
esac
`),
    3,
  );
});

test('analyzeChecksAndGates measures kit/test ratio, fault counts, faults-ran.json, git fault history, and low-memory items', () => {
  const root = mkdtempSync(join(tmpdir(), 'checks-gates-fixture-'));
  try {
    mkdirSync(join(root, 'kit', 'web', 'test'), { recursive: true });
    mkdirSync(join(root, 'kit', 'measure'), { recursive: true });
    mkdirSync(join(root, 'tests'), { recursive: true });

    writeFileSync(join(root, 'kit', 'web', 'kit.css'), 'body { margin: 0; }\n');
    writeFileSync(
      join(root, 'kit', 'web', 'test', 'faults.mjs'),
      `const css = 'kit/web/kit.css', lay = 'kit/web/layers.js';
const faults = [
  { name: 'margin lost', file: css, text: 'a', with: 'b', suite: 'controls', check: 'c1' },
  { name: 'dialog stuck', file: lay, text: 'a', with: 'b', suite: 'layers', check: 'c2' },
  { name: 'menu stuck', file: 'kit/web/layers.js', text: 'a', with: 'b', suite: 'layers', check: 'c3' },
];
`,
    );
    writeFileSync(
      join(root, 'kit', 'measure', 'gate-misses.mjs'),
      `const misses = [
  { name: 'miss one', base: 'a', end: 'b', gate: 'c' },
  { name: 'miss two', base: 'd', end: 'e', gate: 'f' },
];
`,
    );
    writeFileSync(join(root, 'tests', 'demo-faults.sh'), "plant 'f1' a b c\nplant 'f2' d e f\n");
    writeFileSync(
      join(root, 'faults-ran.json'),
      JSON.stringify({
        'margin lost': ['a'.repeat(40), '2026-12-16'],
        'dialog stuck': ['a'.repeat(40), '2026-12-17'],
      }),
    );
    writeFileSync(
      join(root, 'STATUS.md'),
      `# Status
## Now
**Watched at low memory:** alpha; beta. **Low memory fails now and then, passing rerun:** check one, check two, check three.
The gate ran 08:32 to 13:06: 297 ran, 293 caught, 2 missed, 2 did not run.
`,
    );

    git(root, ['init', '-b', 'main']);
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'Seed kit and checks\n\nBy name: 5 ran, 5 caught, 0 missed, 2 did not run (untouched).'], '2026-12-10T10:00:00Z');

    writeFileSync(join(root, 'kit', 'web', 'kit.css'), 'body { margin: 0; padding: 0; }\n');
    git(root, ['add', '.']);
    git(
      root,
      ['commit', '-m', 'Run H9 gate\n\nGate 08:32 to 13:06: 297 ran, 293 caught, 2 missed, 2 did not run at low memory.'],
      '2026-12-16T14:00:00Z',
    );

    const res = analyzeChecksAndGates({ houseDir: root });

    assert.equal(res.kitFaults.total, 3);
    assert.equal(res.kitFaults.bySuite.controls, 1);
    assert.equal(res.kitFaults.bySuite.layers, 2);
    assert.equal(res.kitFaults.byFile['kit/web/layers.js'], 2);

    assert.equal(res.shellFaults.total, 2);
    assert.equal(res.shellFaults.byFile['tests/demo-faults.sh'].faults, 2);
    assert.equal(res.measureScripts.count, 1);
    assert.equal(res.measureScripts.historicalGateMissesListed, 2);

    assert.equal(res.faultsRanRecord.presentOnDisk, true);
    assert.equal(res.faultsRanRecord.entries, 2);
    assert.equal(res.faultsRanRecord.distinctTrees, 1);

    assert.equal(res.gitFaultHistory.runsCounted, 2);
    assert.equal(res.gitFaultHistory.runsNonZero, 2);
    assert.equal(res.gitFaultHistory.totalRan, 302);
    assert.equal(res.gitFaultHistory.totalCaught, 298);
    assert.equal(res.gitFaultHistory.totalMissed, 2);
    assert.equal(res.gitFaultHistory.totalNotRun, 4);
    assert.equal(res.gitFaultHistory.commitsWithLowMemoryOrTimeout, 1);
    assert.equal(res.gitFaultHistory.commitsWithNotRun, 2);
    assert.equal(res.gitFaultHistory.gateRuns.length, 1);
    assert.equal(res.gitFaultHistory.gateRuns[0].durationMinutes, 274);

    assert.equal(res.statusLowMemory.watchedCount, 2);
    assert.equal(res.statusLowMemory.flakyLowMemoryCount, 3);

    const serialized = JSON.stringify(res);
    assert.equal(serialized.includes('checks-gates-fixture'), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
