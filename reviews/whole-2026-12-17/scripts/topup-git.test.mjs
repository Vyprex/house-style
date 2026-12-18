import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as tg from './topup-git.mjs';
import { OPENING_PARTS } from './topup-ab.mjs';

// Two small repositories, every commit, word and time invented.
const root = mkdtempSync(join(tmpdir(), 'topup-git-'));
after(() => rmSync(root, { recursive: true, force: true }));
const at = (day, time) => Date.parse(`${day}T${time}:00Z`);

/** Makes a repository of [{ t, subject, body, files, merge }] in one git process. */
function makeRepo(name, commits) {
  const dir = join(root, name);
  mkdirSync(dir);
  execFileSync('git', ['init', '-q', '-b', 'main', dir]);
  const data = (text) => `data ${Buffer.byteLength(text)}\n${text}\n`;
  const stream = commits.map((c, i) => [
    `commit refs/heads/${c.branch ?? 'main'}\nmark :${i + 1}\n`,
    `author A <a> ${c.t / 1000} +0000\ncommitter A <a> ${c.t / 1000} +0000\n`,
    data(`${c.subject}\n\n${c.body ?? ''}`),
    c.from ? `from :${c.from}\n` : '',
    c.merge ? `merge :${c.merge}\n` : '',
    ...Object.entries(c.files ?? {}).map(([path, text]) => `M 100644 inline ${path}\n${data(text)}`),
  ].join('')).join('');
  execFileSync('git', ['-C', dir, 'fast-import', '--quiet'], { input: stream });
  return dir;
}

const status = ({ round = 'none in flight', session = 'nothing', unconfirmed = 'none', waiting = '', done = '' }) =>
  `# P — Status\n\n## Now\n\n**Round:** ${round}\n**Done this session:** ${session}\n**Not yet confirmed by the owner:** ${unconfirmed}\n`
  + `\n## Next\n\n### Waiting checks\n\n${waiting}\n\n## Done\n\n${done}\n`;

const LOOK = '\n1. The cards keep one width in the drawer, dark and light.';
const WRAPPED = '\n1. The cards keep one width\n   in the drawer, dark and light.';
const S3 = 'Part 1 — The concept (**Screen 3** in work)';
const agora = makeRepo('Agora', [
  { t: at('2026-11-20', '09:00'), subject: 'Start', files: { 'AGENTS.md': 'rules\n', 'STATUS.md': status({}), 'PROJECT_MANIFEST.md': '### Own parts\n\n- none\n' } },
  { t: at('2026-12-02', '08:00'), subject: 'A part before the rule', files: { 'ui/old.js': 'a\n' } },
  { t: at('2026-12-02', '09:00'), subject: 'Take the rule on own parts', files: { 'AGENTS.md': 'run tools/own-parts.mjs\n' } },
  // 3: a screen's new file, its part listed, motion added.
  { t: at('2026-12-05', '10:00'), subject: 'Cards for the third screen', files: {
    'STATUS.md': status({ round: S3 }), 'ui/cards.js': 'a\n', 'ui/cards.css': '.card { transition: width .2s; }\n',
    'PROJECT_MANIFEST.md': '### Own parts\n\n- The card with three lines, its own\n' } },
  // 4: shown.
  { t: at('2026-12-05', '10:10'), subject: 'Screen 3 is drawn whole', files: { 'STATUS.md': status({ round: S3, unconfirmed: LOOK }) } },
  // 5: the same item wrapped anew.
  { t: at('2026-12-05', '10:20'), subject: 'Tidy the handover', files: { 'STATUS.md': status({ round: S3, unconfirmed: WRAPPED }) } },
  // 6: the owner's feedback.
  { t: at('2026-12-05', '10:30'), subject: 'Record Screen 3 browser review feedback', files: { 'STATUS.md': status({ round: S3, session: 'Wrote down three points.', unconfirmed: WRAPPED }) } },
  // 7: rework that never says fix; the message says who found it, and so does the session.
  { t: at('2026-12-05', '10:40'), subject: 'Cards keep one width', body: 'The owner saw them jump.', files: { 'ui/cards.js': 'b\n', 'ui/cards.css': '.card { transition: width .2s; color: red; }\n' } },
  // 8: a fix stated by a check, in no session's window but near one.
  { t: at('2026-12-05', '10:52'), subject: 'Fix the cut label', body: 'The layout test failed on it.', files: { 'ui/cards.js': 'c\n' } },
  // 9: the owner's word.
  { t: at('2026-12-05', '11:30'), subject: 'Close the third screen', files: { 'STATUS.md': status({ round: S3, done: '- **Screen 3 — the drawer (2026-12-05):** agreed, cards of one width.' }) } },
  // 10: after the word, no rework.
  { t: at('2026-12-05', '15:00'), subject: 'Screen 3 gains an icon', files: { 'ui/icon.js': 'a\n', 'ui/off.css': '.x { transition: none; }\n' } },
]);
const manhwara = makeRepo('Manhwara', [
  { t: at('2026-11-20', '09:00'), subject: 'Start', files: { 'STATUS.md': status({}) } },
  { t: at('2026-12-06', '09:00'), subject: "STATUS records Round 5 installed for the owner's check", files: { 'STATUS.md': status({ round: '5, the two words' }) } },
  { t: at('2026-12-06', '10:00'), subject: 'STATUS closes Round 5', files: { 'STATUS.md': status({ done: '- **Round 5 — two words:** read on the page, on the owner\'s go, no look asked.' }) } },
  { t: at('2026-12-07', '09:00'), subject: 'Side work', branch: 'side', from: 3, files: { 'web/src/a.ts': 'a\n' } },
  { t: at('2026-12-07', '10:00'), subject: "STATUS closes Round 6 on the owner's word", from: 3, files: { 'STATUS.md': status({ round: 'Covers, drawn again (a trial)' }) } },
  { t: at('2026-12-07', '11:00'), subject: "Merge the fix for the owner's check", from: 5, merge: 4, files: { 'web/src/a.ts': 'a\n' } },
  { t: at('2026-12-07', '12:00'), subject: 'Covers drawn again', files: { 'web/src/b.ts': 'b\n' } },
  { t: at('2026-12-07', '13:00'), subject: 'Covers hold', files: { 'STATUS.md': status({ round: 'Covers, drawn again (second trial)' }) } },
  { t: at('2026-12-07', '14:00'), subject: 'Tray icon', files: { 'STATUS.md': status({ round: 'The tray menu' }) } },
]);
// Closing commits that name no unit, apart from the report's repositories.
const DRAWER = 'The drawer, drawn anew (a trial)';
const DRAWER_LOOK = '\n1. The drawer keeps one width.';
const novara = makeRepo('Novara', [
  { t: at('2026-12-08', '08:00'), subject: 'Start', files: { 'STATUS.md': status({}) } },
  { t: at('2026-12-08', '09:00'), subject: 'The drawer is up', files: { 'STATUS.md': status({ round: DRAWER, unconfirmed: DRAWER_LOOK }) } },
  // Its § Done item's title has no number and § Now names the next round: the round before it is the one closed.
  { t: at('2026-12-08', '10:00'), subject: 'Record the closed drawer Round', files: { 'STATUS.md': status({ round: 'Projects, one folder each', done: '- **The drawer (2026-12-08):** agreed, before Round 7.' }) } },
  // The § Done item names its unit, whatever § Now held.
  { t: at('2026-12-08', '11:00'), subject: 'Record the closed list', files: { 'STATUS.md': status({ round: '9, the tray', done: '- **The drawer (2026-12-08):** agreed, before Round 7.\n- **Round 8 — the list (2026-12-08):** confirmed, before Round 9.' }) } },
  // Shown, then closed with no look: what is built after is no rework, till it is shown anew.
  { t: at('2026-12-08', '12:00'), subject: "Round 9 for the owner's check", files: { 'STATUS.md': status({ round: '9, the tray' }) } },
  { t: at('2026-12-08', '12:10'), subject: 'Tray drawn', files: { 'ui/tray.js': 'a\n' } },
  { t: at('2026-12-08', '12:20'), subject: 'Round 9 closed, no look asked', files: { 'STATUS.md': status({ round: '9, the tray', session: 'closed it' }) } },
  { t: at('2026-12-08', '12:30'), subject: 'Tray wider', files: { 'ui/tray.js': 'b\n' } },
  { t: at('2026-12-08', '12:40'), subject: "Round 9 again for the owner's check", files: { 'STATUS.md': status({ round: '9, the tray', session: 'shown again' }) } },
  { t: at('2026-12-08', '12:50'), subject: 'Tray narrower', files: { 'ui/tray.js': 'c\n' } },
]);

const session = (project, events, cli = 'claude') => ({
  contract: 'topup-ab/1', cli, project, key: `${project}-${events[0].t}`, opening: Object.fromEntries(OPENING_PARTS.map((p) => [p, null])), events,
});
let id = 0;
const run = (t, command, text = '', last = 1_000) => {
  const use = `u${++id}`;
  return [{ t, kind: 'tool', id: use, tool: 'shell', command }, { t: t + last, kind: 'result', id: use, ok: true, text, refusal: null }];
};
const d = '2026-12-05';
const sessions = [
  session('Agora', [
    { t: at(d, '09:50'), kind: 'owner', via: 'typed', text: 'go' },
    ...run(at(d, '09:55'), 'node ../../house-style/tools/own-parts.mjs'),
    ...run(at(d, '10:00'), 'git commit -q -F m.txt'),
    ...run(at(d, '10:10'), 'git commit -q -F m.txt | tail -3'),
    { t: at(d, '10:35'), kind: 'owner', via: 'typed', text: 'the cards jump when I hover them' },
    ...run(at(d, '10:38'), 'node --test tests/a.test.mjs', '# fail 1'),
    ...run(at(d, '10:40'), 'git commit -q -F m.txt'),
    { t: at(d, '10:50'), kind: 'say', text: 'Next the label.' },
    { t: at(d, '10:55'), kind: 'say', text: 'Done.' },
  ]),
  // Open at the same time: its call names Manhwara, so Agora's commit of 10:40 is not its own.
  session('house-style', [
    { t: at(d, '10:39'), kind: 'owner', via: 'typed', text: 'go' },
    ...run(at(d, '10:40'), 'cd /c/Coding/Projects/Manhwara && git commit -q -F m.txt'),
  ]),
];
const index = () => tg.joinCommits([...tg.indexRepo('Agora', agora), ...tg.indexRepo('Manhwara', manhwara)], sessions);
const bySubject = (list, start) => list.find((c) => c.subject.startsWith(start));

test('items: wrapping undone, labels within a line, sections and fields', () => {
  const items = tg.itemsOf('## Now\n**Round:** 5, words. **Build:** green\n**Not yet confirmed by the owner:**\n1. One\n   two\n2. Three\n\n## Done\n\n### Part\n\n- a\n  b\n\nc\n');
  assert.deepEqual(items.map((i) => [i.section, i.sub, i.text]), [
    ['Now', 'round', '5, words.'], ['Now', 'build', 'green'],
    ['Now', 'not yet confirmed', 'One two'], ['Now', 'not yet confirmed', 'Three'],
    ['Done', 'Part', 'a b'], ['Done', 'Part', 'c'],
  ]);
  // § Done's items open on the same words as § Now's fields: each stays its own item.
  assert.deepEqual(tg.itemsOf('## Done\n\n- **Round 4 — a:** agreed.\n- **Round 5 — b:** agreed.\n').map((i) => i.text), ['**Round 4 — a:** agreed.', '**Round 5 — b:** agreed.']);
});

test('new items: a rewording is none, one old item answers for one new', () => {
  const i = (text) => ({ text });
  assert.deepEqual(tg.newItems([i('the cards keep one width')], [i('the cards now keep one width')]), []);
  assert.equal(tg.newItems([i('the cards keep one width')], [i('the cards keep one width'), i('the cards keep one width too')]).length, 1);
  assert.equal(tg.newItems([i('the cards keep one width')], [i('the cards now keep one width'), i('the cards keep one width too')]).length, 1);
  assert.equal(tg.newItems([i('the cards keep one width')], [i('a menu closes on Esc')]).length, 1);
});

test('units: the narrowest kind, and the words of § Now', () => {
  assert.deepEqual(tg.unitsIn('Part 1 — The concept (Screen 4)'), ['screen-4']);
  assert.deepEqual(tg.unitsIn('Rounds 44 and Round 45, the round I saw'), ['round-44', 'round-45']);
  assert.deepEqual(tg.unitOfNow('67, a picture'), { name: 'round-67' });
  assert.deepEqual(tg.unitOfNow('none in flight (Round 73 closed)'), null);
  assert.deepEqual(tg.unitOfNow('Prototype polish — rework (pass two)'), { free: 'Prototype polish — rework' });
});

test('units of commits: subject, else the one the body names, else § Now', () => {
  const list = index();
  assert.equal(bySubject(list, 'Cards for').unit, 'screen-3');
  assert.equal(bySubject(list, 'STATUS closes Round 5').unit, 'round-5');
  // Words alone: one unit while the words hold, another when they change.
  assert.equal(bySubject(list, 'Covers drawn').unit, 'unit-1');
  assert.equal(bySubject(list, 'Covers hold').unit, 'unit-1');
  assert.equal(bySubject(list, 'Tray icon').unit, 'unit-2');
});

test('a closing commit that names no unit closes the one before it', () => {
  const list = tg.indexRepo('Novara', novara);
  const shown = bySubject(list, 'The drawer is up');
  const closed = bySubject(list, 'Record the closed drawer');
  assert.deepEqual([shown.unit, shown.roles], ['unit-1', ['shown']]);
  assert.deepEqual([closed.unit, closed.roles], ['unit-1', ['confirmed']]);
  assert.deepEqual([bySubject(list, 'Record the closed list').unit, bySubject(list, 'Record the closed list').roles], ['round-8', ['confirmed']]);
  assert.equal(tg.episodesOf(list).find((e) => e.unit === 'unit-1').outcome, 'clean');
});

test('no rework after a deferral, till the unit is shown again', () => {
  const list = tg.indexRepo('Novara', novara);
  assert.deepEqual(bySubject(list, 'Tray drawn').roles, ['rework']);
  assert.deepEqual(bySubject(list, 'Round 9 closed').roles, ['deferred']);
  assert.deepEqual(bySubject(list, 'Tray wider').roles, []);
  assert.deepEqual(bySubject(list, 'Tray narrower').roles, ['rework']);
});

test('feedback received, not feedback still to come', () => {
  const now = (sub, text) => tg.rolesOf({ subject: 'STATUS handed over', body: '', parents: ['p'], files: [{ status: 'M', path: 'STATUS.md' }] }, [], [{ section: 'Now', sub, text }]);
  assert.deepEqual(now('exact next step', 'Mend what the owner found, from the review feedback.'), []);
  assert.deepEqual(now('waiting on the owner', 'a yes, and the review feedback'), []);
  assert.deepEqual(now('in flight', 'Ready for browser review and sign-off.'), []);
  assert.deepEqual(now('round', "5 — wait for the owner's browser review."), []);
  assert.deepEqual(now('round', '5 (updated for owner browser review)'), []);
  assert.deepEqual(now('in flight', 'The plan, and any further feedback'), []);
  assert.deepEqual(now('done this session', "Took down the owner's feedback"), ['corrected']);
  assert.deepEqual(now('in flight', 'mending the browser review: three points'), ['corrected']);
  assert.deepEqual(now('round', "5, work for the owner's review findings"), ['corrected']);
});

test('roles: new items and subjects, not a reflow, a merge or a plan', () => {
  const list = index();
  const roles = (start) => bySubject(list, start).roles;
  assert.deepEqual(roles('Cards for'), []);
  assert.deepEqual(roles('Screen 3 is drawn'), ['shown']);
  assert.deepEqual(roles('Tidy'), []);
  assert.deepEqual(roles('Record Screen 3'), ['corrected']);
  assert.deepEqual(roles('Cards keep'), ['rework']);
  assert.deepEqual(roles('Fix the cut'), ['fix', 'rework']);
  assert.deepEqual(roles('Close the third'), ['confirmed']);
  assert.deepEqual(roles('Screen 3 gains'), []);
  assert.deepEqual(roles('STATUS records Round 5'), ['shown']);
  assert.deepEqual(roles('STATUS closes Round 5'), ['deferred']);
  assert.deepEqual(roles('STATUS closes Round 6'), ['confirmed']);
  assert.deepEqual(roles('Merge'), []);
  const said = (subject, files = ['STATUS.md']) =>
    tg.rolesOf({ subject, body: '', parents: ['p'], files: files.map((path) => ({ status: 'M', path })) }, [], []);
  assert.deepEqual(said('STATUS: the plan for Home agreed'), []);
  assert.deepEqual(said('STATUS: the plan of Round 5 confirmed'), []);
  assert.deepEqual(said('Record agreed Screen 5 Settings plan in STATUS.md'), []);
  assert.deepEqual(said('Record Screen 1 sign-off'), ['confirmed']);
  assert.deepEqual(said("STATUS: the owner finds the panel's sliders small"), ['corrected']);
  assert.deepEqual(said('Record approved fixes in STATUS'), []);
  // Feedback counts where the status is written down, not in a code subject.
  assert.deepEqual(said('A feedback form', ['ui/form.js']), []);
});

test('the join: window by repository, interval, ambiguous, unmatched', () => {
  const list = index();
  const joined = (start) => [bySubject(list, start).join, bySubject(list, start).session];
  assert.deepEqual(joined('Cards for'), ['window', 0]);
  assert.deepEqual(joined('Cards keep'), ['window', 0]);
  assert.deepEqual(joined('Fix the cut'), ['interval', 0]);
  assert.deepEqual(joined('Close the third'), ['unmatched', null]);
  const twice = tg.joinCommits(tg.indexRepo('Agora', agora), [sessions[0], { ...sessions[0], key: 'again' }]);
  assert.deepEqual([bySubject(twice, 'Cards keep').join, bySubject(twice, 'Cards keep').session], ['ambiguous', null]);
  assert.equal(bySubject(twice, 'Fix the cut').join, 'ambiguous');
  // A call that names another repository is not this one's, though nothing else made the commit.
  const [other] = tg.joinCommits([{ project: 'Agora', at: at(d, '10:40'), ct: at(d, '10:40') }], [sessions[1]]);
  assert.equal(other.join, 'unmatched');
  // An author time inside the window holds for a commit made again later.
  const t = at(d, '10:00');
  const [amended] = tg.joinCommits([{ project: 'Agora', at: t, ct: t + 3_600_000 }], sessions);
  assert.equal(amended.join, 'window');
  // Two repositories in one call that names neither: the session's own.
  const two = tg.joinCommits([{ project: 'Agora', at: t, ct: t }, { project: 'Manhwara', at: t, ct: t }], sessions);
  assert.deepEqual(two.map((c) => c.join), ['window', 'unmatched']);
});

test('finders: both sources kept apart, the signal since the commit before', () => {
  const list = tg.findFinders(index(), sessions);
  // The owner's words there are a report by the wide lexicon alone, so the failed check stands.
  assert.deepEqual(bySubject(list, 'Cards keep').finder, { result: 'conflict', stated: 'owner', observed: 'check' });
  // The owner's report and the failed check came before the last commit, so nothing is observed.
  assert.deepEqual(bySubject(list, 'Fix the cut').finder, { result: 'stated', stated: 'check', observed: null });
  assert.equal(bySubject(list, 'Cards for').finder, undefined);
  assert.deepEqual(tg.statedFinders('Two planted faults, each caught by the new checks'), []);
  assert.deepEqual(tg.statedFinders('The gate missed one; 19 ran, 18 caught, 1 missed'), ['gate']);
  assert.deepEqual(tg.statedFinders('19 ran, 19 caught, 0 missed'), []);
  assert.deepEqual(tg.statedFinders('The gate ran: 19 ran, 19 caught, 0 missed'), []);
  // A count of none is no finding, and a review still to come found nothing.
  for (const none of ['npm test: 104 passed, 0 failed', 'The suite ran with no failures', 'tests: 12 passed, failed: 0', 'The test no longer fails']) assert.deepEqual(tg.statedFinders(none), [], none);
  for (const some of ['npm test: 94 passed, 10 failed', 'The suite failed on the label', '0 failed before; the layout test failed after']) assert.deepEqual(tg.statedFinders(some), ['check'], some);
  for (const ahead of ["Ready for the owner's browser review", "Waiting on the owner's review", 'STATUS.md is updated for owner review', 'Updates § Now for browser review.', 'Browser review steps in STATUS']) assert.deepEqual(tg.statedFinders(ahead), [], ahead);
  for (const had of ["From the owner's browser review", 'Browser review of Screen 1 surfaced seven rough edges', 'Following browser review of commit 1234567, the rows align', 'The owner found it, ready for review now', "Work for the owner's review findings"]) assert.deepEqual(tg.statedFinders(had), ['owner'], had);
  assert.deepEqual(tg.finderOf(['check'], 'owner', false).result, 'conflict');
  assert.deepEqual(tg.finderOf(['check', 'owner'], 'owner', false), { result: 'both', stated: 'several', observed: 'owner' });
  assert.deepEqual(tg.finderOf(['owner'], 'owner', false).result, 'both');
  // Wide words agree with a message naming the owner, and contradict none.
  assert.deepEqual(tg.finderOf(['owner'], 'ownerWide', false), { result: 'both', stated: 'owner', observed: 'ownerWide' });
  assert.deepEqual(tg.finderOf(['check'], 'ownerWide', false).result, 'stated');
  assert.deepEqual(tg.finderOf([], 'ownerWide', false).result, 'observed');
  assert.deepEqual(tg.finderOf([], null, true).result, 'carriedOver');
  assert.deepEqual(tg.finderOf([], null, false).result, 'unclear');
});

test('episodes: the first outcome after the first showing', () => {
  const all = index();
  const list = tg.episodesOf(all);
  const of = (unit) => list.find((e) => e.unit === unit);
  const hashes = (...starts) => starts.map((s) => bySubject(all, s).hash.slice(0, 10));
  // From the showing to its outcome: neither the commit before nor the rework after.
  assert.deepEqual({ ...of('screen-3'), t: 0 }, { project: 'Agora', unit: 'screen-3', t: 0, outcome: 'corrected', corrections: 1, rework: 2, partlyDeferred: false, hashes: hashes('Screen 3 is drawn', 'Record Screen 3') });
  assert.deepEqual(of('round-6').hashes, hashes('STATUS closes Round 6'));
  assert.equal(of('round-5').outcome, 'deferred');
  assert.equal(of('round-6').outcome, 'unmatched');
  const c = (...roles) => ({ project: 'Agora', unit: 'round-1', ct: 1, hash: roles.join(''), roles });
  const outcome = (...commits) => tg.episodesOf(commits)[0];
  assert.equal(outcome(c('shown')).outcome, 'open');
  // Still open: all of it so far.
  assert.deepEqual(outcome(c('fix'), c('shown'), c('rework')).hashes, ['shown', 'rework']);
  // Confirmed before it was ever shown: that commit alone, not the showing after.
  assert.deepEqual(outcome(c('confirmed'), c('shown')), { project: 'Agora', unit: 'round-1', t: 1, outcome: 'unmatched', corrections: 0, rework: 0, partlyDeferred: false, hashes: ['confirmed'] });
  assert.equal(outcome(c('shown'), c('corrected', 'confirmed')).outcome, 'ambiguous');
  // Feedback written in the commit that shows anew is of an earlier showing.
  assert.equal(outcome(c('shown', 'corrected'), c('confirmed')).outcome, 'clean');
  assert.equal(outcome(c('shown'), c('confirmed', 'deferred')).partlyDeferred, true);
});

test('UI files and added motion', () => {
  for (const p of ['ui/cards.js', 'web/src/home/Home.tsx', 'concept/kit.css', 'app/src/main/java/x/ui/Home.kt']) assert.ok(tg.isUiFile(p), p);
  for (const p of ['ui/house-kit/lists.js', 'kit/web/lists.js', 'tests/a.js', 'tools/page.html', 'core/src/Db.kt', 'ui/x.test.js', 'web/src/notes.md']) assert.ok(!tg.isUiFile(p), p);
  assert.ok(tg.addsMotion('+++ b/a.css\n+  transition: width .2s;'));
  assert.ok(tg.addsMotion("+  style={{ animation: 'spin 1s' }}"));
  assert.ok(tg.addsMotion('+@keyframes spin {'));
  assert.ok(!tg.addsMotion('+  transition: none;\n+  animation: none;'));
  assert.ok(!tg.addsMotion('-  transition: width .2s;\n+    transition: width .2s;'));
  assert.ok(!tg.addsMotion('+  transitionCount: 3;'));
});

test('own-parts.mjs run, not read', () => {
  const does = (command) => tg.runsOwnParts({ tool: 'shell', command });
  assert.ok(does('cd x && node ../../house-style/tools/own-parts.mjs | head'));
  assert.ok(!does('cat ../../house-style/tools/own-parts.mjs'));
  assert.ok(!does('node -e "1" && grep -n x tools/own-parts.mjs'));
});

test('the report: windows, rows, rules, and nothing of the input', () => {
  const out = tg.buildReport({ cli: 'claude', device: 'newer', sessions, repos: { Agora: agora, Manhwara: manhwara } });
  const { rows: adding, ...rule14 } = out.b.rule14;
  const short = (dir, start) => bySubject(tg.readCommits(dir), start).hash.slice(0, 10);
  assert.deepEqual(adding, [
    { project: 'Agora', hash: short(agora, 'Cards for'), join: 'window', run: true, listed: true },
    { project: 'Agora', hash: short(agora, 'Screen 3 gains'), join: 'unmatched', run: false, listed: false },
  ]);
  assert.deepEqual(rule14, {
    opportunities: 2, joined: 1, ownPartsRun: 1, ownPartsListed: 1, both: 1, neither: 1,
    byProject: { Agora: { opportunities: 2, evidence: 1 } },
  });
  // Cards for (added), Cards keep (its line changed, the motion in it new text), the fix, the icon; Manhwara's two.
  assert.deepEqual(out.b.stillness.byProject, { Agora: { opportunities: 5, motionAdded: 2 }, Manhwara: { opportunities: 2, motionAdded: 0 } });
  const total = (key) => Object.values(out.a.git).reduce((n, c) => n + c[key], 0);
  assert.equal(total('commits'), 10 + 7); // no Start, no merge
  assert.deepEqual(out.a.git['Agora|2026-12-H1|checks_and_tests'].byJoin, { window: 3, interval: 1 });
  // Every commit counted, one by one, so both halves of a rate follow one choice of its owner.
  assert.equal(out.a.commits.length, total('commits'));
  const strata = {};
  for (const c of out.a.commits) ((strata[[c.project, c.when, c.kind].join('|')] ||= {})[c.join] ||= []).push(c.hash);
  assert.deepEqual(
    Object.fromEntries(Object.entries(strata).map(([k, byJoin]) => [k, Object.fromEntries(Object.entries(byJoin).map(([j, h]) => [j, h.length]))])),
    Object.fromEntries(Object.entries(out.a.git).map(([k, cell]) => [k, cell.byJoin])),
  );
  assert.deepEqual(out.a.commits.find((c) => c.hash === short(agora, 'Tidy')), { project: 'Agora', hash: short(agora, 'Tidy'), join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' });
  for (const r of out.a.rows) assert.ok(out.a.commits.some((c) => c.hash === r.hash && c.join === r.join && c.kind === r.kind));
  const row = out.a.rows.find((r) => r.finder?.result === 'conflict');
  assert.deepEqual([row.project, row.unit, row.roles, row.join, row.when], ['Agora', 'screen-3', ['rework'], 'window', '2026-12-H1']);
  assert.equal(out.a.rows.length, 8);
  assert.deepEqual(out.a.episodes.byProject, { Agora: { corrected: 1 }, Manhwara: { deferred: 1, unmatched: 1 } });
  const text = JSON.stringify(out);
  for (const words of ['Cards', 'jump', 'ui/', 'topup-git-']) assert.ok(!text.includes(words), words);
  assert.throws(() => tg.buildReport({ cli: 'agy', device: 'newer', sessions, repos: {} }), /other CLI/);
  assert.throws(() => tg.buildReport({ cli: 'claude', device: ['C:', 'Users', 'x'].join('/'), sessions: [], repos: {} }), /not written/);
});
