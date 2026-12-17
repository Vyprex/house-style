import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { analyzeReviewsAndLessons, lineDate, openKeys } from './reviews-and-lessons.mjs';

function put(root, rel, text) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

const lessons = (...entries) => [
  '# Lessons', '', '## The check', '', '- **Not a lesson** (a bullet outside Open)', '', '## Open', '',
  '<!-- A comment', '- **A commented example**', '-->', '', ...entries, '', '---', '', '- **After the rule** x', '',
].join('\n');

function commit(dir, date, msg) {
  const env = { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date };
  execFileSync('git', ['-C', dir, 'add', '-A'], { env });
  execFileSync('git', ['-C', dir, '-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', msg], { env });
}

test('openKeys reads only § Open, skipping comments and what follows its rule', () => {
  assert.deepEqual(openKeys(lessons('- **One: a lesson** (2026-12-01): x', '  more', '- **Two** y', '- **Three runs',
    '  on.** z', '- **Four never closes', '**Five, unindented,** bold.')), ['onealesson', 'two', 'threerunson']);
});

test('lineDate takes a full date, else a month 10-12 as 2026', () => {
  assert.equal(lineDate('(the owner, 12-10)'), '2026-12-10');
  assert.equal(lineDate('word, 2026-11-20, and 12-01'), '2026-11-20');
  assert.equal(lineDate('H7-retro 3-12 and 109-123'), null);
});

test('analyzeReviewsAndLessons follows lessons, the archive, reviews, owner words and pending entries', () => {
  const root = mkdtempSync(join(tmpdir(), 'lessons-fixture-'));
  try {
    const house = join(root, 'house-style');
    const projects = join(root, 'Projects');
    mkdirSync(house, { recursive: true });
    execFileSync('git', ['-C', house, 'init', '-q']);
    execFileSync('git', ['-C', house, 'config', 'user.email', 'fixture']);
    execFileSync('git', ['-C', house, 'config', 'user.name', 'f']);
    execFileSync('git', ['-C', house, 'config', 'core.autocrlf', 'false']);

    // Day 1: A and B open. Day 3: A lifted with a template change. Day 6: B archived alone, C added.
    // Day 8: C dropped with nothing else. Day 9: D added, still open.
    put(house, 'LESSONS.md', lessons('- **A**', '- **B**'));
    commit(house, '2026-11-01T10:00:00Z', 'one');
    put(house, 'LESSONS.md', lessons('- **B**'));
    put(house, 'templates/AGENTS.md', 'rule\n');
    put(house, 'LESSONS_ARCHIVE.md', 'x\n');
    commit(house, '2026-11-03T10:00:00Z', 'two');
    put(house, 'LESSONS.md', lessons('- **C**'));
    put(house, 'LESSONS_ARCHIVE.md', 'x\ny\n');
    commit(house, '2026-11-06T10:00:00Z', 'three');
    put(house, 'LESSONS.md', lessons());
    put(house, 'notes.txt', 'n\n');
    commit(house, '2026-11-08T10:00:00Z', 'four');
    put(house, 'LESSONS.md', lessons('- **D**'));
    commit(house, '2026-11-09T10:00:00Z', 'five');
    // Day 9 later: eleven more; day 10: all eleven pruned at once, with a template change.
    const eleven = Array.from({ length: 11 }, (_, i) => `- **E${i}**`);
    put(house, 'LESSONS.md', lessons('- **D**', ...eleven));
    commit(house, '2026-11-09T12:00:00Z', 'seven');
    put(house, 'LESSONS.md', lessons('- **D**'));
    put(house, 'templates/AGENTS.md', 'rule two\n');
    commit(house, '2026-11-10T07:00:00Z', 'eight');
    put(house, 'reviews/whole-2026-11-28/step2.md', [
      '# Pruned', '', '| Outcome | Entries | KB | Entry numbers |', '|---|---:|---:|---|',
      '| Held by a tool | 3 | 1.0 | #1 |', '| Dropped | **8** | 2.0 | #2 |', '| **Total** | **11** | 3.0 | all |', '',
      '| Outcome | Entries |', '| Later table | 99 |',
    ].join('\n'));

    put(house, 'LESSONS_ARCHIVE.md', [
      '# Archive', '', '## Decided', '',
      '- **2026-10-25 — A rule.** From X: it failed again. **Lifted** into the template, **Kept** as a note.',
      '- **2026-10-28 — Rejected.** A thing **Lifted** nowhere.',
      '- **2026-11-02 — Kept as is.** Words', '  continue here. **Kept**.',
      '', 'The second collection read the commits.', '',
      '- **2026-11-05 — No marker.** Plain.',
      '  **Built** later, in its continuation line.',
      '', '**Lifted** outside any entry.', '',
      '- **2026-11-06 — Plain.** Nothing.', '', 'A paragraph.', '  **Lifted** indented under the paragraph.',
    ].join('\n'));
    put(house, 'reviews/h3-2026-11-13/a.md', 'one\ntwo\n');
    put(house, 'reviews/h3-2026-11-13/b.md', 'x\n');
    put(house, 'reviews/whole-2026-11-28/a.md', 'z\n');
    commit(house, '2026-11-10T10:00:00Z', 'six');
    put(house, 'STATUS.md', '# S\n\nKept (the owner, 12-10).\nLeft to Claude by the owner (2026-11-20).\nThe owner is a person.\n');
    put(house, 'templates/STATUS.md', 'the owner\'s go, 11-24\n');
    put(projects, 'Agora/STATUS.md', [
      '# Agora', '', '## Now', '', '**For the house rules:** a', '', '## Next', '',
      '**For the house rules:** b', '- **For the house interface:** c', '**For the house interface:** d',
      'The owner\'s pick here.', '**For the house interface (for H9):** f',
      '**For the house interface (H8, after the carry and its re-audit):** g',
      '**For the house interface (an aside) with more:** not an entry', '', '## Done', '', '**For the house rules:** e',
    ].join('\n'));
    put(projects, 'justmymodig/STATUS.md', '**For the house rules:** never counted (the owner, 12-01)\n');

    const r = analyzeReviewsAndLessons({ houseDir: house, projectsDir: projects, now: Date.parse('2026-11-11T10:00:00Z') });

    const ol = r.openLessons;
    assert.equal(ol.summary.commits, 7);
    const [hashTwo, hashThree, hashFour, hashEight] = ['two', 'three', 'four', 'eight']
      .map((s) => execFileSync('git', ['-C', house, 'log', '--format=%h', '--abbrev=7', `--grep=^${s}$`], { encoding: 'utf8' }).trim());
    assert.deepEqual(ol.entries.filter((e) => e.outcome !== 'batch'), [
      { added: '2026-11-01', removed: '2026-11-03', commit: hashTwo, days: 2, outcome: 'lasting' },
      { added: '2026-11-01', removed: '2026-11-06', commit: hashThree, days: 5, outcome: 'archived' },
      { added: '2026-11-06', removed: '2026-11-08', commit: hashFour, days: 2, outcome: 'dropped' },
      { added: '2026-11-09', removed: null, days: 2, outcome: 'open' },
    ]);
    assert.equal(ol.entries.filter((e) => e.outcome === 'batch' && e.commit === hashEight && e.days === 0.8).length, 11);
    assert.deepEqual(ol.summary.batches, [{ commit: hashEight, date: '2026-11-10', removed: 11 }]);
    assert.deepEqual(ol.summary.byOutcome, { lasting: 1, archived: 1, dropped: 1, open: 1, batch: 11 });
    assert.equal(ol.summary.daysMedian, 0.8);
    assert.equal(ol.summary.daysMax, 5);
    assert.equal(ol.summary.open, 1);
    assert.deepEqual(r.prunings, { 'reviews/whole-2026-11-28/step2.md': { 'Held by a tool': 3, Dropped: 8 } });

    assert.equal(ol.summary.openAgeMedian, 2);

    assert.equal(r.archive.entries, 5);
    assert.deepEqual(r.archive.byOutcome, { lifted: 1, rejected: 1, kept: 1, built: 1, unmarked: 1 });
    assert.deepEqual(r.archive.byMonth, { '2026-10': 2, '2026-11': 3 });
    assert.equal(r.archive.recurProxy, 1);
    assert.equal(r.archive.collections, 1);

    assert.deepEqual(r.reviews.folders['h3-2026-11-13'], { date: '2026-11-13', kind: 'h', files: 2, bytes: 10, lines: 3, firstCommit: '2026-11-10' });
    assert.equal(r.reviews.summary.folders, 2);
    assert.deepEqual(r.reviews.summary.byKind, { h: 1, whole: 1 });

    const w = r.ownerWords;
    assert.deepEqual(w.items.filter((i) => i.file === 'STATUS.md'), [
      { file: 'STATUS.md', line: 3, date: '2026-12-10', kind: 'word' },
      { file: 'STATUS.md', line: 4, date: '2026-11-20', kind: 'leftToClaude' },
    ]);
    assert.deepEqual(w.items.find((i) => i.file === 'templates/STATUS.md'), { file: 'templates/STATUS.md', line: 1, date: '2026-11-24', kind: 'go' });
    assert.deepEqual(w.items.find((i) => i.file === 'Agora/STATUS.md'), { file: 'Agora/STATUS.md', line: 12, date: null, kind: 'pick' });
    assert.equal(w.summary.lines, 4);
    assert.equal(w.summary.dated, 3);
    assert.deepEqual(w.summary.byRepo, { 'house-style': 3, Agora: 1 });

    assert.deepEqual(r.pendingEntries, { Agora: { rules: { Now: 1, Next: 1, Done: 1 }, interface: { Next: 4 } } });
    assert.ok(!JSON.stringify(r).includes(root.split('\\').join('/').slice(3)));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
