import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ab from './topup-ab.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(readFileSync(join(here, 'fixtures', 'topup-sessions.json'), 'utf8'));
const [one, two, three] = fixture.sessions;
const copy = (x) => structuredClone(x);
const shell = (command) => ({ kind: 'tool', tool: 'shell', id: 'x', command });
const after = (say, text) => {
  const s = copy(one);
  s.events = [
    { t: 1, kind: 'owner', via: 'typed', text: 'go' },
    { t: 2, kind: 'say', text: say },
    { t: 3, kind: 'owner', via: 'typed', text },
  ];
  return s;
};

test('the fixture gives its aggregate, and the figures worked out by hand', () => {
  const got = ab.aggregate(fixture.sessions);
  assert.deepEqual(got, fixture.aggregate);
  const { strata, b } = got;
  assert.deepEqual(Object.keys(strata).sort(), ['Agora|2026-12-H1|coding', 'Agora|2026-12-H2|checks_and_tests']);
  const first = strata['Agora|2026-12-H1|coding'];
  assert.deepEqual(first.approvals, { resume: 1, signoff: 1 });
  assert.deepEqual(first.showingNext, { defectWideOnly: 1, approval: 1 });
  assert.equal(first.defectStrict, 0);
  assert.equal(first.defectWide, 1);
  const second = strata['Agora|2026-12-H2|checks_and_tests'];
  assert.deepEqual([second.ownerMessages, second.queuedMessages, second.questionAnswers], [3, 1, 1]);
  assert.deepEqual([second.defectStrict, second.defectWide], [1, 1]);
  assert.deepEqual(second.approvals, { continue: 1 });
  assert.deepEqual(b.guard.byRule, { sedInPlace: 1, inlineNodeWrite: 1 });
  assert.deepEqual(b.guard.next, { editor: 1, scriptFile: 1 });
  assert.deepEqual(b.guard.target, { repo: 2 });
  // The piped commit was refused with no error flag, and mended in its message alone.
  assert.deepEqual([b.git.total, b.git.notFlaggedAsError], [1, 1]);
  assert.deepEqual([b.git.byReason, b.git.mend], [{ noBody: 1 }, { messageOnly: 1 }]);
  // The 12-17 session wrote only to scratch: its refused write to ui/a.js is no work and no edit.
  assert.equal(b.firstReads.reachedWork, 2);
  assert.equal(b.firstReads.contextAtWork.recorded, 2);
  assert.equal(b.firstReads.truncated, 1);
  assert.deepEqual([b.rule7.opportunities, b.rule7.withAgent], [2, 1]);
  assert.deepEqual(
    [b.rule9.opportunities, b.rule9.numberedSteps, b.rule9.testsPassed, b.rule9.pushed, b.rule9.statusRewritten, b.rule9.all],
    [2, 1, 1, 1, 1, 0],
  );
  assert.deepEqual([b.rule11.past150k, b.rule11.statusAfter, b.rule11.callsAfter.median, b.rule11.grownReturns], [1, 1, 2, 3]);
  // Not recorded is told apart from recorded as nothing.
  assert.deepEqual(b.opening.mcp, { recorded: 1, median: 0, p90: 0 });
  assert.deepEqual(b.opening.system, { recorded: 0 });
});

test('a session breaking the contract is named and never counted', () => {
  for (const s of fixture.sessions) assert.deepEqual(ab.checkSession(s), []);
  const broken = [
    (s) => { s.contract = 'topup-ab/0'; },
    (s) => { s.project = 'SomewhereElse'; },
    (s) => { delete s.opening.system; },
    (s) => { s.events[0].t = s.events.at(-1).t + 1; },
    (s) => { s.events.find((e) => e.kind === 'owner').via = 'guessed'; },
    (s) => { s.events.find((e) => e.kind === 'result').id = 'nobody'; },
    (s) => { s.events.find((e) => e.kind === 'result').refusal = undefined; },
    (s) => { s.events.find((e) => e.kind === 'result').pending = 'yes'; },
    (s) => { Object.assign(s.events.find((e) => e.refusal === 'guard'), { pending: true }); },
    (s) => { const c = s.events.filter((e) => e.kind === 'call'); c[1].id = c[0].id; },
  ];
  for (const [i, change] of broken.entries()) {
    const s = copy(one);
    change(s);
    assert.ok(ab.checkSession(s).length > 0, `case ${i}`);
    assert.throws(() => ab.aggregate([s]), /breaks the contract/, `case ${i}`);
  }
});

test('files read and written are found in both shells\' commands', () => {
  const reads = (c) => ab.readTargets(shell(c));
  assert.deepEqual(reads("cat STATUS.md | head -50; sed -n '1,9p' docs/a.md"), ['STATUS.md', 'docs/a.md']);
  assert.deepEqual(reads('grep -n "x.y" src/a.ts src/b.ts'), ['src/a.ts', 'src/b.ts']);
  assert.deepEqual(reads('grep -e "x.y" src/a.ts'), ['src/a.ts']);
  assert.deepEqual(reads('Get-Content "docs\\a.md" -TotalCount 20'), ['docs\\a.md']);
  // PowerShell names its pattern, before or after the file.
  assert.deepEqual(reads('Select-String -Path a.js -Pattern x'), ['a.js']);
  assert.deepEqual(reads('Select-String -Pattern x.y -Path a.js -CaseSensitive b.js'), ['a.js', 'b.js']);
  assert.deepEqual(reads('Select-String x.y a.js'), ['a.js']);
  assert.deepEqual(reads('(cat a.md)'), ['a.md']);
  assert.deepEqual(ab.segmentsOf('(npm test); cp $(ls x) out'), [['npm', 'test'], ['cp', '$(ls', 'x)', 'out']]);
  assert.deepEqual(reads("sed -i 's/a/b/' ui/app.js"), []);
  assert.deepEqual(reads("cat > notes.md <<'EOF'\ncat STATUS.md\nEOF"), []);
  const writes = (c) => ab.writeTargets(c).map((p) => [p, ab.placeOf(p)]);
  assert.deepEqual(writes('npm test > /dev/null 2>&1'), []);
  assert.deepEqual(writes('S=/tmp/work; echo a > "$S/a.txt"'), [['/tmp/work/a.txt', 'scratch']]);
  assert.deepEqual(writes('echo a >> "$OUT/a.txt"'), [['$OUT/a.txt', 'unclear']]);
  assert.deepEqual(writes("sed -i 's/a/b/' ui/app.js"), [['ui/app.js', 'repo']]);
  assert.deepEqual(writes('"x" | Set-Content ui/a.css -Encoding utf8'), [['ui/a.css', 'repo']]);
  assert.ok(ab.samePath('..\\Projects\\Agora\\ui\\app.js', 'ui/app.js'));
  assert.ok(!ab.samePath('ui/app.js', 'ui/myapp.js'));
});

test('a commit is found behind options, chains and folders, and not in words', () => {
  const of = (c) => ab.gitCalls(c).map((x) => [x.verb, ab.projectNamed(x.dir), x.bypass]);
  assert.deepEqual(of('git -C ../Projects/Agora commit -qm "x" && git push -q'), [['commit', 'Agora', false], ['push', null, false]]);
  assert.deepEqual(of('cd ../Projects/Manhwara && git -c core.x=1 commit --no-verify -m y'), [['commit', 'Manhwara', true]]);
  assert.deepEqual(of('echo "git commit" ; git log --grep commit'), []);
  assert.deepEqual(of("cat > m.txt <<'EOF'\ngit commit -m x\nEOF"), []);
  // PowerShell's blocks, as agy writes nearly every push.
  assert.deepEqual(of('git add a; if ($LASTEXITCODE -eq 0) { git commit -m "x" }; if ($?) { git push }; git status -sb'), [['commit', null, false], ['push', null, false]]);
  assert.deepEqual(of("git commit -m @'\nthe owner's word\n'@; if ($LASTEXITCODE -eq 0) { git push }"), [['commit', null, false], ['push', null, false]]);
  assert.deepEqual(of('{ git push; }'), [['push', null, false]]);
  assert.deepEqual(ab.segmentsOf('find . -exec cat {} + ; git show HEAD@{1} ; cp {a,b}.js ${OUT}'), [['find', '.', '-exec', 'cat', '{}', '+'], ['git', 'show', 'HEAD@{1}'], ['cp', '{a,b}.js', '${OUT}']]);
  const calls = ab.commitCalls(one);
  assert.deepEqual(calls.map((c) => [c.refused, c.repos]), [[true, []], [false, []], [false, ['Agora']]]);
  assert.ok(calls.every((c) => c.end > c.start));
});

test('what the CLI denied or an edit that failed wrote nothing, and is no failed check', () => {
  const ran = (tool, more, ok, refusal) => {
    const s = copy(one);
    s.events = [{ t: one.events[0].t, kind: 'tool', id: 'a', tool, ...more }, { t: one.events[1].t, kind: 'result', id: 'a', ok, text: 'x', refusal }];
    return s;
  };
  const edited = (ok) => ab.workKind(ran('edit', { path: 'ui/app.js' }, ok, null));
  assert.deepEqual([edited(true), edited(false)], ['coding', 'other']);
  const denied = ran('shell', { command: 'node --test a.test.mjs' }, false, 'denied');
  assert.deepEqual(ab.findSignals(denied), []);
  const { b } = ab.aggregate([denied]);
  assert.deepEqual([b.denied, b.invalid, b.declined, b.otherHookRefusals, b.guard.total], [1, 0, 0, 0, 0]);
  // A call that never ran because its input was wrong is neither a denial nor a failed check.
  const invalid = ran('shell', { command: 'node --test a.test.mjs' }, false, 'invalid');
  assert.deepEqual(ab.findSignals(invalid), []);
  const counted = ab.aggregate([invalid]).b;
  assert.deepEqual([counted.denied, counted.invalid], [0, 1]);
});

test('a command still running has neither passed nor failed; a push counts where it went through', () => {
  const shown = (command, result) => {
    const s = copy(one);
    s.events = [
      { t: 1, kind: 'tool', id: 'a', tool: 'shell', command },
      { t: 2, kind: 'result', id: 'a', ok: true, text: '', refusal: null, ...result },
      { t: 3, kind: 'say', text: 'Please have a look.' },
    ];
    assert.deepEqual(ab.checkSession(s), []);
    const [x] = ab.showings(s);
    return { tests: x.testsPassed, pushed: x.pushed, who: ab.findSignals(s).map((f) => f.who), kind: ab.workKind(s) };
  };
  assert.deepEqual(shown('npm test', {}), { tests: true, pushed: false, who: [], kind: 'checks_and_tests' });
  assert.deepEqual(shown('npm test', { pending: true }), { tests: false, pushed: false, who: [], kind: 'checks_and_tests' });
  assert.deepEqual(shown('npm test', { pending: true, text: '1 failed' }).who, []);
  assert.deepEqual(shown('node faults.mjs', { pending: true, text: '20 ran, 18 caught, 2 missed' }).who, []);
  assert.equal(shown("Get-ChildItem tests/a.test.mjs | Where-Object { $_.Name -match 'a' }", {}).tests, false);
  assert.equal(shown('if ($LASTEXITCODE -eq 0) { npm test }', {}).tests, true);
  const pushed = (result) => shown('git push -q 2>&1 | tail -3', result).pushed;
  assert.equal(pushed({}), true);
  assert.equal(pushed({ ok: false }), false);
  assert.equal(pushed({ pending: true }), false);
  assert.equal(pushed({ text: ' ! [rejected]        main -> main (fetch first)\nerror: failed to push some refs' }), false);
  assert.equal(pushed({ text: 'pre-commit: STATUS.md is over its budget' }), false);
});

test('a visible fault is said of something, not any negation', () => {
  const wide = (text) => ab.readOwnerText(text).wide;
  for (const text of ['no problem, take the next part', 'there are no other issues', "I didn't try that yet", "it doesn't need to be in this part", "that isn't for now"]) assert.equal(wide(text), false, text);
  for (const text of ['the issue is in the header', "the menu doesn't open", 'the two rows do not line up', "the label isn't visible", 'there is a gap']) assert.equal(wide(text), true, text);
});

test('a short approval is sorted by what stood before it', () => {
  const approval = (say, text) => ab.ownerMessages(after(say, text))[1].approval;
  assert.equal(approval('Please try it:\n1. Open the page', 'ok'), 'signoff');
  assert.equal(approval('Shall I change both?', 'yes'), 'answer');
  // Shown and asked at once is a sign-off: the order is the contract's.
  assert.equal(approval('Please have a look. Shall I close the Round?', 'yes'), 'signoff');
  assert.equal(approval('The tests pass.', 'continue'), 'continue');
  assert.equal(ab.ownerMessages(after('x', 'y'))[0].approval, 'resume');
  assert.equal(approval('Please have a look.', 'the header is too small'), null);
});

test('the finder is the earliest signal, a failed check and a gate\'s miss told apart', () => {
  const signals = ab.findSignals(three);
  assert.deepEqual(signals.map((s) => s.who), ['owner', 'check']);
  assert.equal(ab.observedFinder(signals, -Infinity, Infinity), 'owner');
  assert.equal(ab.observedFinder(signals, signals[0].t, Infinity), 'check');
  assert.equal(ab.observedFinder(signals, signals[1].t, Infinity), null);
  // A report by the wide words alone gives way to any other signal, whichever came first.
  assert.deepEqual(ab.findSignals(one).map((s) => s.who), ['ownerWide']);
  const at = (t, who) => ({ t, who });
  assert.equal(ab.observedFinder([at(1, 'ownerWide'), at(2, 'check'), at(3, 'owner')], 0, 9), 'check');
  assert.equal(ab.observedFinder([at(1, 'ownerWide'), at(2, 'check')], 0, 2), 'ownerWide');
  const run = (command, text, ok = true) => {
    const s = copy(two);
    s.events = [{ t: 1, ...shell(command) }, { t: 2, kind: 'result', id: 'x', ok, text, refusal: null }];
    return ab.findSignals(s).map((x) => x.who);
  };
  assert.deepEqual(run('node kit/web/test/faults.mjs --changed H8', '20 ran, 18 caught, 2 missed'), ['gate']);
  assert.deepEqual(run('node kit/web/test/faults.mjs --changed H8', '20 ran, 20 caught, 0 missed'), []);
  assert.deepEqual(run('npm test', '94 passed, 0 failed'), []);
  assert.deepEqual(run('npm test', '93 passed, 1 failed'), ['check']);
  assert.deepEqual(run('cat tests/a.test.mjs', 'throw new AssertionError'), []);
  for (const command of ['node tests\\run.mjs', 'cargo test', 'python -m pytest -q', '(npm test)']) assert.deepEqual(run(command, '1 failed'), ['check'], command);
  assert.deepEqual(run('pip install -q pytest', '1 failed'), []);
  assert.deepEqual(run('cat reviews/x/part.md', 'text'), ['review']);
  assert.ok(ab.isCarriedOver(one, [], Infinity));
  assert.ok(!ab.isCarriedOver(three, [], Infinity));
});

test('a refused commit is mended in its content, its message, past the hook, or not', () => {
  const refusal = 'pre-commit: STATUS.md is over its budget. Git is the archive';
  const mend = (...steps) => {
    const s = copy(one);
    let t = 0;
    s.events = [['git commit -qm a', refusal], ...steps].flatMap(([c, text = '', more = {}], i) => [
      { t: ++t, kind: 'tool', id: `u${i}`, ...(c.startsWith('edit ') ? { tool: 'edit', path: c.slice(5) } : { tool: 'shell', command: c }) },
      { t: ++t, kind: 'result', id: `u${i}`, ok: true, text, refusal: null, ...more },
    ]);
    return ab.gitRefusals(s)[0];
  };
  assert.deepEqual(mend().reasons, ['statusBudget']);
  assert.equal(mend().mend, 'noneSeen');
  assert.equal(mend(['edit STATUS.md'], ['git commit -qm a']).mend, 'content');
  assert.equal(mend(['edit STATUS.md'], ['git commit -qm a', refusal], ['git commit -qm a']).mend, 'content');
  assert.equal(mend(['git commit -qm b', refusal], ['edit STATUS.md'], ['git commit -qm b']).mend, 'content');
  assert.equal(mend(['edit /tmp/m.txt'], ['git commit -qF /tmp/m.txt']).mend, 'messageOnly');
  assert.equal(mend(['git commit --no-verify -qm a']).mend, 'bypassed');
  // A commit that failed on something else, or is not known to have been made, mends nothing.
  assert.equal(mend(['git commit -qm b', 'nothing to commit', { ok: false }]).mend, 'noneSeen');
  assert.equal(mend(['git commit -qm b | tail -3', 'fatal: unable to write']).mend, 'noneSeen');
  assert.equal(mend(['git commit -qm b', '', { pending: true }]).mend, 'noneSeen');
  assert.equal(mend(['git commit -qm b', '', { ok: false }], ['edit STATUS.md'], ['git commit -qm b']).mend, 'content');
});

test('a wide read leaves out the start files and what the session edits later', () => {
  const wide = (files, ...more) => {
    const s = copy(two);
    s.events = [...files.map((path) => ({ tool: 'read', path })), ...more].flatMap((e, i) => [
      { t: i * 2, kind: 'tool', id: `u${i}`, ...e },
      { t: i * 2 + 1, kind: 'result', id: `u${i}`, ok: true, text: '', refusal: null },
    ]);
    return ab.wideReads(s).map((w) => [w.files, w.agent]);
  };
  const six = ['a.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts', 'f.ts'];
  assert.deepEqual(wide(six), [[6, false]]);
  assert.deepEqual(wide([...six.slice(1), 'src/b.ts', 'b.ts']), []);
  assert.deepEqual(wide([...six.slice(1), 'STATUS.md', 'AGENTS.md']), []);
  assert.deepEqual(wide(six, { tool: 'edit', path: 'src/a.ts' }), []);
  assert.deepEqual(wide(six, { tool: 'edit', path: 'z.ts' }, { tool: 'agent' }), [[6, true]]);
});

test('a sample is the same on a rerun, stays outside every repository and hides its label', () => {
  const items = Array.from({ length: 50 }, (_, i) => ({ id: `i${i}` }));
  const ids = (list) => list.map((x) => x.id);
  assert.deepEqual(ids(ab.pick(items, 9, 'a')), ids(ab.pick([...items].reverse(), 9, 'a')));
  assert.notDeepEqual(ids(ab.pick(items, 9, 'a')), ids(ab.pick(items, 9, 'b')));
  const samples = ab.drawSamples(fixture.sessions);
  // Two owner messages are `other`, three short approvals; two guard refusals and one of git.
  assert.deepEqual(samples.drawnFrom, { other: 2, shortApprovals: 3, refusals: 3 });
  assert.throws(() => ab.writeSamples(join(here, 'samples'), samples), /inside a git repository/);
  const root = mkdtempSync(join(tmpdir(), 'topup-samples-'));
  try {
    ab.writeSamples(root, samples);
    assert.deepEqual(readdirSync(root).sort(), ['messages-key.json', 'messages.json', 'refusals-key.json', 'refusals.json']);
    const shown = JSON.parse(readFileSync(join(root, 'messages.json'), 'utf8'));
    assert.deepEqual(Object.keys(shown[0]), ['n', 'text', 'label']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the tally needs every label and gives each share with its interval', () => {
  const key = [1, 2, 3, 4].map((n) => ({ n, auto: 'guard' }));
  const label = (...l) => l.map((x, i) => ({ n: i + 1, label: x }));
  const got = ab.tallyLabels(label('justified', 'justified', 'justified', 'false'), key, ab.REFUSAL_LABELS);
  // Wilson's 95% interval for 3 of 4, worked out apart: 30.1 to 95.4.
  assert.deepEqual(got.guard.justified, { hits: 3, n: 4, share: 75, low: 30.1, high: 95.4 });
  assert.throws(() => ab.tallyLabels(label('justified', '', 'false', 'false'), key, ab.REFUSAL_LABELS), /not labelled yet/);
  assert.throws(() => ab.tallyLabels(label('justified', 'maybe', 'false', 'false'), key, ab.REFUSAL_LABELS), /not a label/);
});

test('the output\'s guard lets the aggregate through and stops anything of the input', () => {
  const good = { contract: ab.CONTRACT.replace('/', '-'), note: ab.NOTES.wide, ...ab.aggregate(fixture.sessions), rows: [{ hash: '5b085d9', unit: 'round-73' }] };
  assert.equal(ab.assertClean(good, fixture.sessions), good);
  const bad = {
    'a device path': ['C:', 'Coding', 'x.md'].join('\\'),
    'a mail address': 'test@example.invalid',
    'a session id': '01234567-89ab-cdef-0123-456789abcdef',
    'a session key': 'fixture-one',
    'free text': 'there is a gap on the left',
  };
  for (const [what, text] of Object.entries(bad)) {
    assert.throws(() => ab.assertClean({ a: [text] }, fixture.sessions), new RegExp(`not written: ${what}`), what);
    assert.throws(() => ab.assertClean({ a: { [text]: 1 } }, fixture.sessions), /not written/, `${what} as a key`);
  }
});
