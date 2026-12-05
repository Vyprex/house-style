// Plants each fault in a copy of tools/switch.mjs and runs its checks, tests/switch.test.mjs, on
// it (SWITCH), to see that they catch every one: a fault no check fails on is printed as MISSED.
// Every plant is tried before any runs, and one that does not apply stops the run, so a fault is
// never counted caught on an unchanged copy. Four at once, each run about 10 seconds.
// Not planted: the real remote (gh) and schedule / unschedule, which the checks never reach.
// Usage: node tests/switch-faults.mjs [fault name...] (all of them without one). Exit status 1
// when any fault is missed.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const house = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(house, 'tools', 'switch.mjs'), was = readFileSync(source, 'utf8');
const AT_ONCE = 4;

const faults = [
  // The list
  ['what it leaves out never left out', 'list.leave.push(pattern(', 'void (pattern('],
  ['a folder left out not whole', ".replace(/\\/$/, '/**')", ''],
  ['a lock never read', "list.locks.push(where(dir, line.slice(5).trim())?.abs);", ''],
  ['a path out of the project taken', 'if (/(^|\\/)\\.\\.(\\/|$)|^[A-Za-z]:|^\\//.test(written)) return null;', ''],
  ['a drive path taken', '|^[A-Za-z]:|', '|'],
  ['an unknown %VAR% taken', "return written.startsWith('%') ? null :", 'return false ? null :'],
  ['%APPDATA% not where it is', "name === 'APPDATA' ? process.env.APPDATA : localData", 'localData'],
  ['* crosses folders', ".replace(/\\*/g, '[^/]*')", ".replace(/\\*/g, '.*')"],
  ['a name pattern only at the top', 'new RegExp(`(?:^|/)${re}$`', 'new RegExp(`^${re}$`'],
  // What moves
  ['what git carries moved', ' && !tracked.has(written)', ''],
  ['a journal moved beside its file', 'if (journals.has(f.zip)) continue;\n        staged++;', 'staged++;'],
  ['a journal in the fingerprint', 'if (journals.has(f.zip)) continue;\n    if (isSqlite(f.abs)) {', 'if (isSqlite(f.abs)) {'],
  ['a SQLite file fingerprinted by its bytes', 'if (isSqlite(f.abs)) {\n      rmSync(probe', 'if (false) {\n      rmSync(probe'],
  ['a SQLite file copied as bytes', 'if (isSqlite(f.abs)) await copyDb(f.abs, to);', 'if (false) await copyDb(f.abs, to);'],
  ['no file seen as SQLite', "=== 'SQLite format 3\\u0000'", "=== 'none'"],
  ['a SQLite file opened to read only', 'const db = new DatabaseSync(abs);', 'const db = new DatabaseSync(abs, { readOnly: true });'],
  ['a lock held never seen', "return r.stdout.trim() !== 'free';", 'return false;'],
  ['a missing lock file read as held', 'if (!file || !existsSync(file)) return false;', 'if (!file) return false;'],
  // leave
  ['untracked files not named', "git('status', '--porcelain')", "git('status', '--porcelain', '--untracked-files=no')"],
  ['commits not pushed not named', "'--branches', '--not', '--remotes'", "'--branches', '--not', '--branches'"],
  ['a stash not named', 'stashes && `${stashes} stash(es)`', 'false'],
  ['newer data not said with nothing here', 'if (!list.length) { if (theirs && theirs !== mine.snapshot) say(', 'if (!list.length) { if (false) say('],
  ['an unchanged project uploaded again', 'if (now === mine.print) {', 'if (false) {'],
  ['newer data not said when unchanged here', 'if (theirs && theirs !== mine.snapshot) say(`${p.name}: unchanged here;', 'if (false) say(`${p.name}: unchanged here;'],
  ['uploaded over newer data', 'if (theirs && theirs !== mine.snapshot) {\n      problems.push', 'if (false) {\n      problems.push'],
  ["the upload's state not kept", 'state.projects[p.name] = { snapshot: name, print: now };', ''],
  ['old snapshots never dropped', 'try { remote.drop(p.name, old); }', 'try { void old; }'],
  ['one snapshot too many kept', '+ 1 - KEEP', '- KEEP'],
  ['the remote out of reach not said', 'problems.push(`the remote could not be read, nothing uploaded: ${e.message}`);', 'void e;'],
  ["the leave's problems not kept", 'state.problems = problems.map(', 'state.problems = [].map('],
  ['a leave with problems exits 0', 'return problems.length ? 1 : 0;', 'return 0;'],
  ['the work folder left after leave', '    } finally {\n      rmSync(work, { recursive: true, force: true });\n    }', '    } finally {\n    }'],
  // arrive
  ['a project not named arrives', 'if (named.length && !named.includes(p.name)) continue;', ''],
  ['nothing newer not said', "if (named.length) say(`${p.name}: nothing newer.`)", "if (false) say('')"],
  ['a change here not seen', 'changedHere = list.length > 0 && await print(list) !== mine.print', 'changedHere = false'],
  ['--mine ignored', "if (changedHere && flags.has('--mine')) {", 'if (false) {'],
  ['a program running not waited for', 'if (p.locks.some(held)) {', 'if (false) {'],
  ['both changed replaced silently', "if (changedHere && !flags.has('--theirs')) {", 'if (false) {'],
  ['--theirs ignored', "if (changedHere && !flags.has('--theirs')) {", 'if (changedHere) {'],
  ["this device's copy not kept aside", 'move(f.abs, join(aside, f.zip));', 'rmSync(f.abs, { force: true });'],
  ['a journal gone stops arrive', 'if (!existsSync(f.abs)) continue;', ''],
  ['a file in use: what moved not put back', 'for (const f of moved.reverse()) move(join(aside, f.zip), f.abs);', ''],
  ['one copy aside kept, not two', 'kept.slice(0, -2)', 'kept.slice(0, -1)'],
  ['what the list leaves out put in place', 'if (p.leave.some((re) => re.test(rel ? `${item_.written}/${rel}` : item_.written))) return;', ''],
  ["the other device's copy never cleared", "rmSync(join(stateDir, 'theirs', p.name), { recursive: true, force: true });\n    state.projects", 'state.projects'],
  ["the arrival's state not kept", 'state.projects[p.name] = { snapshot: theirs, print: await print(files(p)) };', ''],
  ['arrive left undone exits 0', 'return undone ? 1 : 0;', 'return 0;'],
  // waiting
  ['newer data never said', 'return theirs && theirs !== state.projects?.[p.name]?.snapshot;', 'return false;'],
  ["the last leave's problems never said", 'for (const pr of state.problems ?? []) say(pr);', ''],
  ['waiting offline fails', 'try { found = remote.list(); } catch { found = null; }', 'found = remote.list();'],
  // One switch at a time, the log
  ['two switches at once', "closeSync(openSync(lock, 'wx'));", "writeFileSync(lock, '');"],
  ['a stale lock never taken', '< 2 * 3600_000', '< Infinity'],
  ['the lock left behind', 'finally { rmSync(lock, { force: true }); }', 'finally { }'],
  ['--quiet not quiet', "if (!(command === 'leave' && flags.has('--quiet')))", 'if (true)'],
  ['no leave log', 'writeFileSync(log, `${was}--- ${new Date().toISOString()}\\n${text}`);', ''],
];

const only = process.argv.slice(2);
const chosen = only.length ? faults.filter(([name]) => only.includes(name)) : faults;
for (const o of only) if (!faults.some(([name]) => name === o)) { console.error(`no fault named: ${o}`); process.exit(2); }
const tmp = mkdtempSync(join(tmpdir(), 'house-switch-faults-'));
const copies = chosen.map(([name, text, put], i) => {
  const times = was.split(text).length - 1;
  if (times !== 1) { rmSync(tmp, { recursive: true, force: true }); console.error(`plant did not apply: ${name}: its text is in tools/switch.mjs ${times} times`); process.exit(2); }
  const copy = join(tmp, String(i), 'tools', 'switch.mjs');
  mkdirSync(dirname(copy), { recursive: true });
  writeFileSync(copy, was.replace(text, () => put));
  return copy;
});

const runOne = (copy) => new Promise((done) => {
  const child = spawn(process.execPath, [join(house, 'tests', 'switch.test.mjs')], { env: { ...process.env, SWITCH: copy }, windowsHide: true });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stderr.on('data', (d) => { out += d; });
  child.on('close', () => done(/^FAIL {2}switch:/m.test(out)));
});
const caught = new Array(chosen.length);
let next = 0;
await Promise.all(Array.from({ length: Math.min(AT_ONCE, chosen.length) }, async () => {
  while (next < chosen.length) { const i = next++; caught[i] = await runOne(copies[i]); }
}));
rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });

chosen.forEach(([name], i) => console.log(`${caught[i] ? 'caught' : 'MISSED'}  ${name}`));
const missed = caught.filter((c) => !c).length;
console.log(`${chosen.length} ran, ${chosen.length - missed} caught, ${missed} missed`);
process.exit(missed ? 1 : 0);
