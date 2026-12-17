import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { analyzeDocsAndDrift } from './docs-and-drift.mjs';

function put(root, rel, text) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

test('analyzeDocsAndDrift measures documents, a start\'s reading, the three drifts and rules held by tools', () => {
  const root = mkdtempSync(join(tmpdir(), 'drift-fixture-'));
  try {
    const house = join(root, 'house-style');
    const projects = join(root, 'Projects');
    put(house, 'AGENTS.md', '# house\n\nabcd\n'); // 14 bytes
    put(house, 'STATUS.md', '# Status\n\n## Now\n\nnow text\n\n## Next\n\nlater\n');
    put(house, 'templates/AGENTS.md', [
      '# <Project> — working instructions', '', '## Start of session', '', 'read', '', '## Standing rules', '',
      '1. **One rule.** Words one two three.', '   more words here.', '2. **Two', '   rule.** Four five.', '',
      '### Project constraints', '', '## Commits', '', 'text', '',
    ].join('\n'));
    put(house, 'templates/STATUS.md', '# <Project> — status\n\n## Now\n\n## Next\n\n## Done\n');
    put(house, 'templates/githooks/pre-commit', '#!/bin/sh\n# holds rule 2 and rule 12\n');
    put(house, '.claude/hooks/shell-guard.mjs', '// rule 2 again\n');
    put(house, 'check-shared.sh', [
      '#!/usr/bin/env bash',
      'echo "Agora: DIFFERS (house interface: H8 of H9, behind)"',
      'echo "    1,2c1"',
      'echo "    < old line"',
      'echo "    .githooks/pre-commit differs from the template"',
      'echo "    .claude/hooks/session-start.sh differs from the template"',
      'echo "    no .agents/hooks.json"',
      'echo "Novara: in sync"',
      'echo "justmymodig: DIFFERS"',
      'echo "    .claude/hooks/session-start.sh differs from the template"',
      'exit 1',
    ].join('\n') + '\n');

    put(projects, 'Agora/AGENTS.md', '# Agora — working instructions\n\n## Standing rules\n\n## Commits\n\n## Our own\n');
    put(projects, 'Agora/STATUS.md', '# Agora — status\n\n## Now\n\nAB\n\n## Done\n\nold\n');
    put(projects, 'Agora/PROJECT_MANIFEST.md', '# M\n\n## Layout\n\n`src/a.js` and `tools/gone.mjs`, not `a b`, `https://x.y/z`, `<dir>/x`, `*.css`, `/index.html`, `../up/y.md`, `core/.../a.kt`, `api.host.com/v1/`, `cache.db`, `CARRY.md`.\n\n## Other\n');
    put(house, 'CARRY.md', 'carry\n');
    put(projects, 'Agora/DEVELOPMENT.md', 'Run `npm test`, then `npm run build`.\n');
    put(projects, 'Agora/package.json', JSON.stringify({ scripts: { test: 'node t' } }));
    put(projects, 'Agora/src/a.js', '');
    put(projects, 'Novara/AGENTS.md', '# Novara — working instructions\n\n## Start of session\n\n## Standing rules\n\n### Project constraints\n\n## Commits\n');
    put(projects, 'Novara/STATUS.md', '# Novara — status\n\n## Now\n\n## Next\n\n## Done\n');
    put(projects, 'justmymodig/AGENTS.md', '# j\n');

    const r = analyzeDocsAndDrift({ houseDir: house, projectsDir: projects });

    assert.equal(r.houseDocs.root.files['AGENTS.md'].bytes, 14);
    assert.equal(r.houseDocs.root.files['AGENTS.md'].lines, 3);
    assert.ok(r.houseDocs.templates.bytes > 0);

    // A start in house-style reads AGENTS.md whole and STATUS.md § Now alone.
    assert.equal(r.startReads['house-style'].bytes, 14 + '## Now\n\nnow text\n\n'.length);
    // In a project, also the manifest's headings.
    assert.equal(r.startReads.Agora.parts.manifestHeadings, '# M\n## Layout\n## Other\n'.length);

    // Drift a: check-shared.sh's words, house projects only.
    assert.deepEqual(r.driftShared.Agora, {
      differs: true, behind: 'H8 of H9',
      files: ['.githooks/pre-commit', '.claude/hooks/session-start.sh'], textDiffLines: 2,
      other: ['no .agents/hooks.json'],
    });
    assert.equal(r.driftShared.Novara.differs, false);
    assert.equal(r.driftShared.justmymodig, undefined);
    assert.deepEqual(r.driftSharedSummary, { projects: 2, differing: 1, byFile: { '.githooks/pre-commit': 1, '.claude/hooks/session-start.sh': 1 } });

    // Drift b: headings off the templates.
    assert.deepEqual(r.driftStructure.Agora['AGENTS.md'], { missing: ['Start of session', 'Project constraints'], extra: 1 });
    assert.deepEqual(r.driftStructure.Agora['STATUS.md'], { missing: ['Next'], extra: 0 });
    assert.deepEqual(r.driftStructure.Novara['AGENTS.md'], { missing: [], extra: 0 });

    // Drift c: what the manifest and DEVELOPMENT.md name that is not there.
    assert.deepEqual(r.driftManifest.Agora, { pathsNamed: 3, pathsMissing: ['tools/gone.mjs'], pathsMissingCount: 1, pathsInHouseStyle: 1, npmScriptsNamed: 2, npmScriptsMissing: ['build'] });

    // Rules in words against tools: rule 2 is named by two tool files, rule 1 by none.
    assert.equal(r.rules.standing.length, 2);
    assert.deepEqual(r.rules.standing[0], { n: 1, title: 'One rule.', words: 9, toolFiles: [] });
    assert.equal(r.rules.standing[1].title, 'Two rule.'); // a bold title over two lines
    assert.deepEqual(r.rules.standing[1].toolFiles, ['.claude/hooks/shell-guard.mjs', 'templates/githooks/pre-commit']);
    assert.deepEqual(r.rules.summary, { rules: 2, namedByATool: 1, words: 13 });

    assert.ok(!JSON.stringify(r).includes(root.slice(3)), 'output holds a device path');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
