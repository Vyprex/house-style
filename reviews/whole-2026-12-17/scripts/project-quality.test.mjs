import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { analyzeProjectQuality } from './project-quality.mjs';

function put(root, rel, text) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

function repo(dir) {
  mkdirSync(dir, { recursive: true });
  execFileSync('git', ['-C', dir, 'init', '-q']);
  for (const [k, v] of [['user.email', 'fixture'], ['user.name', 'f'], ['core.autocrlf', 'false']]) execFileSync('git', ['-C', dir, 'config', k, v]);
}

function commit(dir, date, msg) {
  const env = { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date };
  execFileSync('git', ['-C', dir, 'add', '-A'], { env });
  execFileSync('git', ['-C', dir, '-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', msg], { env });
  return execFileSync('git', ['-C', dir, 'log', '-1', '--format=%h', '--abbrev=7'], { encoding: 'utf8' }).trim();
}

const lines = (t) => t.split('\n').length - 1;

test('analyzeProjectQuality reads health, owner-caught commits, kit use, checks and prototypes', () => {
  const root = mkdtempSync(join(tmpdir(), 'quality-fixture-'));
  try {
    const projects = join(root, 'Projects');
    // Agora: a house-kit app with a prototype run inside it, and its checks.
    const ag = join(projects, 'Agora');
    repo(ag);
    put(ag, 'ui/house-kit/kit.js', "customElements.define('hk-switch', A);\ncustomElements.define('hk-menu', B);\n");
    put(ag, 'ui/house-kit/kit.css', '/* .hk-commented { } */\n.hk-button { color: red }\n.hk-card, a .hk-row > .x { }\n');
    put(ag, 'ui/house-kit/tests/k.mjs', "import '../nowhere.js';\n");
    const appJs = [
      "import { bar } from './proto/bar.js';",
      'export const html = `<hk-switch></hk-switch><button class="hk-button">A</button><input>`;',
      "export const pick = () => document.createElement('select');",
      '// hk-card-x is not the card', '',
    ].join('\n');
    const appCss = [
      '/* #ffffff in a comment */',
      '.ag-x { color: #fff; background: rgb(0, 0, 0); border-color: var(--hk-line); transition: opacity 1s; }',
      '.hk-button.ag { color: var(--a) !important; }',
      'hk-switch { animation-name: none; }',
      '.ag-still { transition: none var(--motion) ease; animation: nonesuch 1s }',
      '@keyframes fade { from { opacity: 0 } }',
      '.ag-open { }', '',
    ].join('\n');
    put(ag, 'ui/app.js', appJs);
    put(ag, 'ui/app.css', appCss);
    put(ag, 'ui/data.json', '{}\n');
    put(ag, 'ui/proto/bar.js', 'export function bar(h, cls) {\n  h.innerHTML = `<div class="ag-proto ${ cls } hk-button">`;\n  h.classList.toggle(\'ag-open\', true);\n}\n');
    put(ag, 'ui/proto/Switch.tsx', "export const S = () => <div className=\"ag-switch\"><i class={'ag-tag'} class={on ? 'x' : 'y'} /></div>;\n");
    put(ag, 'ui/tests/run.mjs', "import '../app.js';\nimport { a } from '../../../house-style/checks/align.mjs';\n");
    put(ag, '.gitignore', 'ui/dist/\n');
    put(ag, 'package.json', '{ "scripts": { "test": "node ui/tests/run.mjs" } }\n');
    const c1 = commit(ag, '2026-11-01T10:00:00Z', 'Start the app');
    put(ag, 'checks/drift.sh', 'node "ui/missing/page.js" "ui/app.js" "ui/dist/index.html" "other/x.js" "node:fs/a.js"\n');
    put(ag, 'AGENTS.md', 'Run checks/drift.sh.\n');
    put(ag, 'STATUS.md', '# Agora\n\nA health pass ran 11-10, layout-check run.\nThe Health Pass of 11-20.\nhealthy\n');
    const c2 = commit(ag, '2026-11-10T10:00:00Z', 'Health pass: mend the checks\n\nThe owner saw the tray dot misplaced.');
    // Checks touched 11-01, 11-10, 11-20, 11-20: the lower median 11-10, the upper 11-20.
    put(ag, 'ui/tests/layout-check.mjs', "import '../app.js';\nimport { t } from '../../node_modules/pw/index.mjs';\n");
    put(ag, 'ui/tests/lonely.mjs', "import '../gone.js';\nimport '../app';\n");
    put(ag, 'ui/tests/fixture.json', '{}\n');
    const c3 = commit(ag, '2026-11-20T10:00:00Z', "Fix the menu the owner's report named");
    put(ag, 'notes.txt', 'n\n');
    const c4 = commit(ag, '2026-12-02T10:00:00Z', 'Keep the app healthy; owner-reported crash fixed');
    // The app's own Health tab is no health pass; a carry seeding one in § Next is counted apart.
    put(ag, 'notes.txt', 'n3\n');
    commit(ag, '2026-12-02T11:00:00Z', 'Add the Settings Health tab\n\nThe health dot shows each account healthy.');
    put(ag, 'notes.txt', 'n4\n');
    const c5 = commit(ag, '2026-12-02T12:00:00Z', 'AGENTS.md and hooks carry house rules\n\nSeeds a one-line *Health pass* entry in STATUS.md § Next.');
    put(ag, 'notes.txt', 'n5\n');
    const c6 = commit(ag, '2026-12-02T13:00:00Z', 'Record Round 9 audit\n\nAudited against the seven lenses in HEALTH.md.');
    put(ag, 'notes.txt', 'n2\n');
    // A house hook is not app code: its words are no prototype class in use.
    put(ag, '.claude/hooks/h.mjs', "const t = 'ag-tag';\n");
    commit(ag, '2026-12-03T10:00:00Z', 'The owner said go');
    put(ag, 'local/scratch.js', '<button>');

    // Vocara: an HTML concept beside an app, no kit, no checks.
    const vo = join(projects, 'Vocara');
    repo(vo);
    put(vo, 'concept/index.html', '<style>.c-card { color: red } .c-row { } :root { --c-ink: #000; --c-bg: #fff }</style>\n<div class="c-card c-extra"></div>\n');
    commit(vo, '2026-10-20T10:00:00Z', 'Concept');
    put(vo, 'web/page.js', "export const k = 'c-card'; export const v = 'var(--c-ink)';\n");
    const v2 = commit(vo, '2026-11-05T10:00:00Z', 'Page; the owner noticed the gap');
    // Prospera: a concept beside a Kotlin app; its only JS the house's hooks and checks.
    const pr = join(projects, 'Prospera');
    repo(pr);
    put(pr, 'concept/index.html', '<style>.on { } .line { } :root { --p-ink: #000 }</style>\n');
    put(pr, 'app/src/Main.kt', 'fun main() {}\n');
    put(pr, '.claude/hooks/context.mjs', "if (on) line = '--p-ink';\n");
    put(pr, '.agents/hooks/agy.mjs', 'const on = 1;\n');
    put(pr, '.githooks/check.mjs', 'const line = 1;\n');
    put(pr, 'tests/a.mjs', 'const on = 2;\n');
    commit(pr, '2026-11-02T10:00:00Z', 'Concept and app');
    // Neither a house project nor a repo: left out.
    put(projects, 'Elsewhere/STATUS.md', 'health pass\n');
    mkdirSync(join(projects, 'Novara'));

    const r = analyzeProjectQuality({ projectsDir: projects });

    assert.deepEqual(Object.keys(r.health), ['Agora', 'Prospera', 'Vocara']);
    assert.deepEqual(r.health.Agora, {
      count: 2, commits: [{ hash: c6, date: '2026-12-02' }, { hash: c2, date: '2026-11-10' }],
      seeded: [{ hash: c5, date: '2026-12-02' }], statusLines: 2,
    });
    assert.deepEqual(r.health.Vocara, { count: 0, commits: [], seeded: [], statusLines: 0 });
    assert.deepEqual(r.ownerCaught.Agora, {
      count: 3, byMonth: { '2026-12': 1, '2026-11': 2 },
      commits: [{ hash: c4, date: '2026-12-02' }, { hash: c3, date: '2026-11-20' }, { hash: c2, date: '2026-11-10' }],
    });
    assert.deepEqual(r.ownerCaught.Vocara, { count: 1, byMonth: { '2026-11': 1 }, commits: [{ hash: v2, date: '2026-11-05' }] });

    assert.deepEqual(Object.keys(r.kitUse), ['Agora']);
    assert.deepEqual(r.kitUse.Agora, {
      ui: {
        files: 2, lines: lines(appJs) + lines(appCss),
        css: { files: 1, colourLiterals: 2, tokenUses: 3, important: 1, motion: 3, motionNone: 2, kitOverrides: 2 },
        nativeControls: 3, nativeWithKitClass: 2,
        kitElementsDefined: 2, kitElementsUsed: 1,
        kitClassesDefined: 3, kitClassesUsed: 1,
      },
    });

    assert.deepEqual(r.checks.Agora, {
      count: 4, wired: 3, unwired: 1, withMissingRefs: 2, withOutsideRefs: 1, lastTouchedMedian: '2026-11-10',
      stale: [
        { file: 'checks/drift.sh', missingRefs: 1, wired: true },
        { file: 'ui/tests/lonely.mjs', missingRefs: 1, wired: false },
      ],
    });
    assert.deepEqual(r.checks.Vocara, { count: 0, wired: 0, unwired: 0, withMissingRefs: 0, withOutsideRefs: 0, lastTouchedMedian: null, stale: [] });

    const bytes = (rel) => statSync(join(ag, rel)).size;
    assert.deepEqual(r.prototypes.Agora, {
      'ui/proto': {
        files: 2, bytes: bytes('ui/proto/bar.js') + bytes('ui/proto/Switch.tsx'), importedBy: 1,
        lastCommit: '2026-11-01', appLastCommit: '2026-12-03', appCodeFiles: 2,
        classes: 5, classesInApp: 2, properties: 0, propertiesInApp: 0,
      },
    });
    assert.deepEqual(r.prototypes.Vocara, {
      concept: {
        files: 1, bytes: statSync(join(vo, 'concept/index.html')).size, importedBy: 0,
        lastCommit: '2026-10-20', appLastCommit: '2026-11-05', appCodeFiles: 1,
        classes: 3, classesInApp: 1, properties: 2, propertiesInApp: 1,
      },
    });
    assert.deepEqual(r.prototypes.Prospera, {
      concept: {
        files: 1, bytes: statSync(join(pr, 'concept/index.html')).size, importedBy: null,
        lastCommit: '2026-11-02', appLastCommit: '2026-11-02', appCodeFiles: 0,
        classes: 2, classesInApp: null, properties: 1, propertiesInApp: null,
      },
    });
    assert.equal(c1.length, 7);
    assert.ok(!JSON.stringify(r).includes(root.split('\\').join('/').slice(3)));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
