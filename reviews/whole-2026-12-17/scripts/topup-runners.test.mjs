import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inventory, observed, snapshot } from './topup-runners.mjs';
import { buildReport } from './topup-git.mjs';
import { CONTRACT, OPENING_PARTS, WINDOW_B } from './topup-ab.mjs';

const pkg = (scripts) => JSON.stringify({ scripts });
const web = {
  'web/package.json': pkg({ test: 'node scripts/build.mjs && playwright test',
    build: 'npm run check && node scripts/build.mjs', check: 'tsc --noEmit && node ../tools/checks/a.mjs' }),
  'web/scripts/build.mjs': 'import "./helper.mjs"',
  'web/scripts/helper.mjs': 'import "./build.mjs"',
  'web/tsconfig.json': '{"compilerOptions":{"strict":true,"noUnusedLocals":false}}',
  'web/playwright.config.ts': "export default { testDir: './specs' }",
  'web/specs/restore.spec.ts': "import '../../../house-style/checks/align.mjs';",
  'web/tests/outside.spec.js': '',
  'tools/checks/a.mjs': 'import("./missing.mjs"); import(name); // import "./unused.mjs"',
  'tools/checks/unused.mjs': '',
  'tools/checks/solo.mjs': '',
  'tools/checks/b.mjs': '',
  'DEVELOPMENT.md': 'node tools/checks/solo.mjs\nSee tools/checks/b.mjs.',
};
test('npm roots have distinct graphs, cycles terminate, prose and manual checks stay separate', () => {
  const x = inventory(web);
  assert.deepEqual(x.roots['npm.test'].files, ['web/scripts/build.mjs','web/scripts/helper.mjs','web/specs/restore.spec.ts']);
  assert.deepEqual(x.roots['npm.build'].files, ['tools/checks/a.mjs','web/scripts/build.mjs','web/scripts/helper.mjs']);
  assert.equal(x.roots['npm.check'].unresolved.length, 2);
  assert.equal(x.files['tools/checks/solo.mjs'], 'manual');
  assert.equal(x.files['tools/checks/b.mjs'], 'prose');
  assert.equal(x.files['tools/checks/unused.mjs'], 'unlinked');
  assert.equal(x.files['web/tests/outside.spec.js'], 'unlinked');
  assert.deepEqual(x.flags.map(f => f.name).sort(), ['noEmit','strict']);
  assert.ok(x.recovery.some(r => r.file === 'web/specs/restore.spec.ts'));
  assert.ok(x.roots['npm.test'].inputs.some(r => r.type === 'live' && r.path === 'checks/align.mjs'));
});

test('runner calls follow resolved variables, copied kit and live siblings, ignoring unused constants', () => {
  const x = inventory({
    'package.json': pkg({test:'node tests/run.mjs'}),
    'DEVELOPMENT.md': 'node tests/run.mjs',
    'tests/run.mjs': [
      "const house = resolve(repoRoot, '..', '..', 'house-style', 'checks');",
      "const align = resolve(house, 'align.mjs');",
      "const pinned = resolve(repoRoot, 'ui', 'house-kit', 'tools', 'lint.mjs');",
      "const unused = resolve(repoRoot, 'tests', 'unused.mjs');",
      "const pw = resolve(repoRoot, 'node_modules', 'playwright', 'cli.js');",
      "await runStep('align', [align, url]);",
      "spawn(process.execPath, [pinned]);",
      "await runStep('pw', [pw, 'test']);",
    ].join('\n'),
    'tests/unused.mjs': '', 'ui/house-kit/tools/lint.mjs': '',
    'playwright.config.mjs': "testDir: './tests', testMatch: /.*\\.spec\\.js/",
    'tests/a.spec.js': '', 'tests/b.test.js': '',
  });
  const root = x.roots['npm.test'];
  assert.deepEqual(x.roots['node.run'].files,root.files);
  assert.deepEqual(root.files, ['tests/a.spec.js','tests/run.mjs','ui/house-kit/tools/lint.mjs']);
  assert.deepEqual(root.inputs.map(i => i.type).sort(), ['live','pinned']);
  assert.equal(root.inputs.find(i => i.type === 'live').path, 'checks/align.mjs');
});

test('native suites require a declaration, source set or configured test path and test evidence', () => {
  const x = inventory({
    'DEVELOPMENT.md': 'gradlew.bat build --warning-mode all\ntest-results/jvmTest/ testAndroidHostTest/\n' +
      'gradlew.bat assembleDebug\ngradlew.bat testDebugUnitTest\ngradlew.bat lintDebug\n' +
      'gradlew.bat :core:jvmTest :core:testAndroidHostTest\npython -m pytest\ncargo test --workspace\ncargo clippy -- -D warnings',
    'app/build.gradle.kts': 'warningsAsErrors = true\n// abortOnError = true',
    'core/build.gradle.kts': 'allWarningsAsErrors.set(true)\njvmTest.get().dependsOn(jvmSharedTest)\ngetByName("androidHostTest").dependsOn(jvmSharedTest)',
    'app/src/test/java/DbTest.kt': '@Test fun backup() {}',
    'app/src/test/java/Helper.kt': '',
    'app/src/androidTest/java/Phone.kt': '@Test fun check() {}',
    'core/src/jvmSharedTest/kotlin/S.kt': '@Test fun load() {}',
    'pyproject.toml': '[tool.pytest.ini_options]\ntestpaths = ["checks"]',
    'checks/test_one.py': 'async def test_migration(): pass', 'else/test_two.py': 'def test_two(): pass',
    'Cargo.toml': '[workspace]\nmembers = ["crates/one"]',
    'crates/one/src/lib.rs': '#[test]\nfn it_works() {}', 'crates/other/src/main.rs': '#[test] fn other() {}',
  });
  assert.deepEqual(x.roots['gradle.testDebugUnitTest'].files, ['app/src/test/java/DbTest.kt']);
  assert.deepEqual(x.roots['gradle.assembleDebug'].files, []);
  assert.ok(x.roots['gradle.lintDebug']);
  for (const task of ['jvmTest','testAndroidHostTest']) assert.deepEqual(x.roots['gradle.' + task].files, ['core/src/jvmSharedTest/kotlin/S.kt']);
  assert.deepEqual(x.roots.pytest.files, ['checks/test_one.py']);
  assert.deepEqual(x.roots['cargo.test'].files, ['crates/one/src/lib.rs']);
  assert.deepEqual(x.roots['gradle.build'].files, ['core/src/jvmSharedTest/kotlin/S.kt']);
  assert.deepEqual(x.flags.map(f => f.name).sort(), ['allWarningsAsErrors','denyWarnings','warningModeAll','warningsAsErrors']);
  assert.equal(x.recovery.length, 2);
  assert.equal(inventory({'tests/test_a.py':'def test_a(): pass'}).files['tests/test_a.py'], 'unlinked');
});

const jvm = {
  'settings.gradle.kts': 'include(":core", ":desktop")\ninclude(\n  ":other",\n  ":app"\n)\n// include(":unused")',
  'desktop/build.gradle.kts': 'plugins { alias(libs.plugins.kotlin.jvm) }',
  'other/build.gradle.kts': 'plugins { kotlin("jvm") }',
  'unused/build.gradle.kts': 'plugins { id("org.jetbrains.kotlin.jvm") }',
  'app/build.gradle.kts': 'plugins { id("com.android.application") }',
  'desktop/src/test/kotlin/Desk.kt': '@Test fun open() {}',
  'desktop/src/androidTest/kotlin/Phone.kt': '@Test fun open() {}',
  'other/src/test/kotlin/Other.kt': '@Test fun open() {}',
  'unused/src/test/kotlin/Unused.kt': '@Test fun open() {}',
  'app/src/test/kotlin/App.kt': '@Test fun open() {}',
};

test('Gradle build and check reach the included JVM modules even without named test reports', () => {
  const x = inventory({ ...jvm, 'DEVELOPMENT.md': 'gradlew.bat build check assembleDebug' });
  const both = ['desktop/src/test/kotlin/Desk.kt','other/src/test/kotlin/Other.kt'];
  assert.deepEqual(x.roots['gradle.build'].files, both);
  assert.deepEqual(x.roots['gradle.check'].files, both);
  assert.deepEqual(x.roots['gradle.assembleDebug'].files, []);
  assert.equal(x.files[both[0]], 'reachable');
});

test('Gradle module tasks stay scoped and a direct JVM test request is recognized', () => {
  const x = inventory({
    ...jvm,
    'DEVELOPMENT.md': 'gradlew :desktop:test :other:check :desktop:build\n' +
      'gradlew :core:jvmTest\ntest-results/jvmTest/ testAndroidHostTest/',
    'core/build.gradle.kts': 'plugins { kotlin("multiplatform") }',
    'core/src/jvmTest/kotlin/Core.kt': '@Test fun open() {}',
  });
  assert.deepEqual(x.roots['gradle.build'].files, ['desktop/src/test/kotlin/Desk.kt']);
  assert.deepEqual(x.roots['gradle.test']?.files, ['desktop/src/test/kotlin/Desk.kt']);
  assert.deepEqual(x.roots['gradle.check'].files, ['other/src/test/kotlin/Other.kt']);
});

test('observations count shell invocations by session project without copying arguments or claiming success', () => {
  const session = {contract:CONTRACT,cli:'agy',key:'fake-session',project:'Agora',
    opening:Object.fromEntries(OPENING_PARTS.map(k => [k,null])),events:[]};
  const add = (command, refusal = null, t = WINDOW_B) => {
    const id = 'x' + session.events.length;
    session.events.push({kind:'tool',tool:'shell',id,command,t});
    if (refusal !== 'missing') session.events.push({kind:'result',id,refusal,text:'',ok:false,t});
  };
  add('npm test', null, WINDOW_B-1);
  add('npm.cmd test -- private-value');
  add('npm run check','guard');
  add('npm test','missing');
  add('echo "npm test"; git show note');
  add('cd web; .\\gradlew.bat :core:jvmTest; cargo test --workspace; .venv\\Scripts\\python -m pytest');
  add('node tests\\run.mjs');
  add('npm run secret-task');
  add('gradlew.bat :desktop:test');
  add('gradlew build -x test --exclude-task :other:test');
  const counts = { Agora:{'npm.test':1,'gradle.jvmTest':1,'gradle.test':1,'gradle.build':1,'cargo.test':1,pytest:1,'node.run':1} };
  assert.deepEqual(observed([session]),counts);
  assert.deepEqual(buildReport({cli:'agy',device:'newer',sessions:[session],repos:{}}).runners, counts);
});

test('read committed blobs only, fail closed on unsafe output paths and never emit source strings', () => {
  const dir = mkdtempSync(join(tmpdir(),'runner-'));
  try {
    execFileSync('git',['init','-q','-b','main',dir]);
    execFileSync('git',['-C',dir,'fast-import','--quiet'],{input:
      'commit refs/heads/main\ncommitter A <a> 1796428800 +0000\ndata 1\nX\nM 100644 inline tests/x.mjs\ndata 11\nhidden-data\n'});
    const result = snapshot(dir);
    assert.equal(result.files['tests/x.mjs'],'unlinked');
    assert.doesNotMatch(JSON.stringify(result),/hidden-data/);
    assert.match(result.head,/^[a-f0-9]{10}$/);
  } finally { rmSync(dir,{recursive:true,force:true}); }
  assert.throws(() => inventory({'tests/../unsafe.mjs':''}),/path/);
  assert.throws(() => inventory({'tests/test@example.invalid.mjs':''}),/path/);
});
