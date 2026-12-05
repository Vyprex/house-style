// Checks for tools/switch.mjs on two scratch devices: each a layout of README *The folders*
// (house-style, Projects/A, Projects/B as clones of scratch remotes), its own %APPDATA%,
// %LOCALAPPDATA% and state, both sharing a folder in place of the device-data repository. What
// moves and what does not, a SQLite file with a writer open, a newer snapshot put in place with
// this device's copy aside, both sides changed kept both, a program's lock, unpushed work named,
// the snapshots kept, the remote out of reach, one switch at a time, a list's paths refused.
// SWITCH points at another copy of the tool, to see these checks fail on a planted fault
// (tests/switch-faults.mjs). Usage: node tests/switch.test.mjs. Exit status 1 when any fails.
import { spawn, spawnSync } from 'node:child_process';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, utimesSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const house = join(dirname(fileURLToPath(import.meta.url)), '..');
const tool = process.env.SWITCH || join(house, 'tools', 'switch.mjs');
const tmp = mkdtempSync(join(tmpdir(), 'house-switch-'));
let failures = 0;
const pass = (what) => console.log(`ok    ${what}`);
const fail = (what, detail = '') => { failures++; console.log(`FAIL  switch: ${what}${detail ? `\n      ${detail.replace(/\n/g, '\n      ')}` : ''}`); };
const check = (good, what, detail = '') => (good ? pass(`switch: ${what}`) : fail(what, detail));

const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
};
const config = (c) => {
  git(c, 'config', 'user.name', 'test'); git(c, 'config', 'user.email', 'test@example.invalid');
  git(c, 'config', 'core.autocrlf', 'false');
};
const write = (file, text) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); };
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : null);
const remoteDir = join(tmp, 'device-data');
mkdirSync(remoteDir);

// The scratch remotes: Projects/A moves a file, a folder with what it leaves out, a SQLite file
// and an %APPDATA% folder, under a lock; Projects/B a single file; house-style has no list.
const remotes = join(tmp, 'remotes');
for (const r of ['house-style', 'A', 'B']) {
  git(tmp, 'init', '-q', '--bare', '-b', 'main', join(remotes, `${r}.git`));
  const seed = join(tmp, 'seed', r);
  git(tmp, 'clone', '-q', '-c', 'core.autocrlf=false', join(remotes, `${r}.git`), seed); config(seed);
  write(join(seed, '.gitignore'), 'data/\nlocal/*\nconfig.json\nrun.lock\n!local/kept.txt\n');
  if (r === 'A') {
    write(join(seed, '.device-data'), [
      '# what moves', 'config.json', 'local/', '!*.cbz', '!local/har/', '!local/*.tmp', 'data/core.db',
      '%APPDATA%/Aapp/sites', 'lock run.lock', '',
    ].join('\n'));
    write(join(seed, 'local', 'kept.txt'), 'committed\n');
  }
  if (r === 'B') write(join(seed, '.device-data'), 'config.json\n');
  write(join(seed, 'README'), r);
  git(seed, 'add', '-A'); git(seed, 'commit', '-q', '-m', 'Seed', '-m', 'Body.'); git(seed, 'push', '-q', 'origin', 'main');
  if (r === 'A' && !git(seed, 'ls-files').includes('local/kept.txt')) throw new Error('local/kept.txt not committed: the check on what git carries would check nothing');
}
const device = (name) => {
  const d = { root: join(tmp, name), state: join(tmp, `${name}-state`), appdata: join(tmp, `${name}-appdata`), local: join(tmp, `${name}-local`) };
  for (const r of ['house-style', 'A', 'B']) {
    const at = r === 'house-style' ? join(d.root, r) : join(d.root, 'Projects', r);
    git(tmp, 'clone', '-q', '-c', 'core.autocrlf=false', join(remotes, `${r}.git`), at); config(at);
  }
  d.A = join(d.root, 'Projects', 'A'); d.B = join(d.root, 'Projects', 'B');
  return d;
};
const one = device('one'), two = device('two');
const sw = (d, ...args) => {
  const r = spawnSync(process.execPath, [tool, ...args], {
    encoding: 'utf8',
    env: { ...process.env, HOUSE_SWITCH_ROOT: d.root, HOUSE_SWITCH_STATE: d.state, HOUSE_SWITCH_REMOTE: d.remote ?? remoteDir, APPDATA: d.appdata, LOCALAPPDATA: d.local },
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const snapshots = (p) => (existsSync(join(remoteDir, p)) ? readdirSync(join(remoteDir, p)).sort() : []);
const zipList = (p, name) => spawnSync(join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-tf', join(remoteDir, p, name)], { encoding: 'utf8' }).stdout
  .split(/\r?\n/).map((l) => l.replace(/^\.\//, '')).filter((l) => l && !l.endsWith('/')).sort();
const rows = (file) => { const db = new DatabaseSync(file); try { return db.prepare('select count(*) as n from t').get().n; } finally { db.close(); } };

const open = [];
try {
  // --- Device one leaves first; nothing on the remote yet.
  write(join(one.A, 'config.json'), 'one-1');
  write(join(one.A, 'local', 'notes', 'a.txt'), 'notes-1');
  write(join(one.A, 'local', 'chapters', 'c1.cbz'), 'a chapter');
  write(join(one.A, 'local', 'har', 'raw.har'), 'a token');
  write(join(one.A, 'local', 'top.tmp'), 'left out');
  write(join(one.A, 'local', 'notes', 'deep.tmp'), 'moves: * stays within a name');
  write(join(one.appdata, 'Aapp', 'sites', 's.json'), 'sites-1');
  write(join(one.B, 'config.json'), 'b-1');
  mkdirSync(join(one.A, 'data'));
  const db = new DatabaseSync(join(one.A, 'data', 'core.db'));
  open.push(db);
  db.exec('pragma journal_mode=wal; pragma wal_autocheckpoint=0; create table t(x); insert into t values (1),(2),(3);');
  const idx = new DatabaseSync(join(one.A, 'local', 'notes', 'idx.db'));
  open.push(idx);
  idx.exec('pragma journal_mode=wal; pragma wal_autocheckpoint=0; create table t(x); insert into t values (1),(2);');
  let r = sw(one, 'leave');
  check(r.code === 0 && /^A: uploaded, 6 file\(s\)/m.test(r.out) && /^B: uploaded, 1 file\(s\)/m.test(r.out),
    'leave uploads each project with a list, and says so', r.out);
  check(!/house-style:/.test(r.out) && !existsSync(join(remoteDir, 'house-style')), '... a clone without a list moves nothing', r.out);
  const [first] = snapshots('A');
  check(snapshots('A').length === 1 && JSON.stringify(zipList('A', first)) === JSON.stringify([
    'env/APPDATA/Aapp/sites/s.json', 'project/config.json', 'project/data/core.db', 'project/local/notes/a.txt',
    'project/local/notes/deep.tmp', 'project/local/notes/idx.db',
  ]), "... the list's files, from %APPDATA% too; not what it leaves out, a journal or what git carries", zipList('A', first ?? '').join(', '));
  r = sw(one, 'leave');
  check(r.code === 0 && /^A: unchanged since its last upload\.$/m.test(r.out) && snapshots('A').length === 1,
    'an unchanged project is not uploaded again', r.out);

  // --- Device two: told, then arrives into a project with nothing of its own.
  write(join(two.A, 'local', 'chapters', 'c9.cbz'), "two's chapter");
  r = sw(two, 'waiting');
  check(r.code === 0 && /^newer data from another device waits for A, B: run `node .*switch\.mjs arrive` now\.$/m.test(r.out),
    'waiting names the projects with newer data', r.out);
  r = sw(two, 'leave');
  check(r.code === 0 && /^A: newer data waits from another device: run arrive\.$/m.test(r.out)
    && /^B: newer data waits from another device: run arrive\.$/m.test(r.out) && snapshots('A').length === 1,
  '... and so does leave, with nothing here of its own to upload', r.out);
  r = sw(two, 'arrive');
  check(r.code === 0 && read(join(two.A, 'config.json')) === 'one-1' && read(join(two.A, 'local', 'notes', 'a.txt')) === 'notes-1'
    && read(join(two.appdata, 'Aapp', 'sites', 's.json')) === 'sites-1' && read(join(two.B, 'config.json')) === 'b-1',
  'arrive puts a newer snapshot in place, into %APPDATA% too', r.out);
  check(rows(join(two.A, 'data', 'core.db')) === 3 && rows(join(two.A, 'local', 'notes', 'idx.db')) === 2,
    '... a SQLite file whole, its writer open on the other device');
  check(read(join(two.A, 'local', 'chapters', 'c9.cbz')) === "two's chapter" && !existsSync(join(two.A, 'local', 'har')),
    '... what the list leaves out neither brought nor touched');
  r = sw(two, 'waiting');
  check(r.code === 0 && r.out === '', 'waiting then says nothing', r.out);
  r = sw(two, 'leave');
  check(r.code === 0 && /^A: unchanged since its last upload\.$/m.test(r.out) && snapshots('A').length === 1,
    "... nor leave uploads what arrive put in place", r.out);

  // --- Two changes and leaves; one arrives, its own copy kept aside.
  write(join(two.A, 'config.json'), 'two-1');
  r = sw(two, 'leave');
  check(r.code === 0 && /^A: uploaded/m.test(r.out) && /^B: unchanged/m.test(r.out) && snapshots('A').length === 2,
    'a change on the other device is uploaded', r.out);
  r = sw(one, 'waiting');
  check(/waits for A:/.test(r.out), '... and waits on the first', r.out);
  db.close(); idx.close();   // the last connection's checkpoint: the file changes, its data not
  r = sw(one, 'leave');
  check(r.code === 0 && /^A: unchanged here; newer data waits from another device: run arrive\.$/m.test(r.out),
    'leave, unchanged here with newer data waiting, says to arrive; a SQLite file checkpointed as its program closes unchanged', r.out);
  r = sw(one, 'arrive');
  const asideA = join(one.state, 'aside', 'A');
  const aside = existsSync(asideA) ? readdirSync(asideA) : [];
  check(r.code === 0 && read(join(one.A, 'config.json')) === 'two-1' && aside.length === 1
    && read(join(asideA, aside[0], 'project', 'config.json')) === 'one-1',
  "arrive keeps this device's copy aside", r.out);
  check(read(join(one.A, 'local', 'chapters', 'c1.cbz')) === 'a chapter' && read(join(one.A, 'local', 'har', 'raw.har')) === 'a token',
    '... and leaves in place what the list leaves out');

  // --- Both change: leave uploads neither over the other; arrive keeps both and asks.
  write(join(one.A, 'config.json'), 'one-2');
  r = sw(one, 'leave');
  check(r.code === 0 && /^A: uploaded/m.test(r.out), 'one changes and leaves', r.out);
  write(join(two.A, 'config.json'), 'two-2');
  const before = snapshots('A').join();
  r = sw(two, 'leave');
  check(r.code === 1 && /^A: changed here and on another device since the last switch, not uploaded: run arrive, which keeps both\.$/m.test(r.out)
    && snapshots('A').join() === before, 'both changed: leave uploads nothing, and says why', r.out);
  r = sw(two, 'waiting');
  check(/^the leave of .*: A: changed here and on another device/m.test(r.out), "... and waiting tells the last leave's problem", r.out);
  r = sw(two, 'arrive');
  const beside = join(two.state, 'theirs', 'A');
  const theirs = existsSync(beside) ? readdirSync(beside) : [];
  check(r.code === 1 && read(join(two.A, 'config.json')) === 'two-2' && theirs.length === 1
    && read(join(beside, theirs[0], 'project', 'config.json')) === 'one-2' && /--theirs/.test(r.out) && /--mine/.test(r.out),
  'both changed: arrive replaces nothing, the other copy beside it, and asks', r.out);
  r = sw(two, 'arrive', 'A', '--mine');
  check(r.code === 0 && read(join(two.A, 'config.json')) === 'two-2', "arrive --mine keeps this device's", r.out);
  r = sw(two, 'leave');
  check(r.code === 0 && /^A: uploaded/m.test(r.out) && !/the leave of/.test(sw(two, 'waiting').out), '... the next leave uploads it, the problem gone', r.out);
  write(join(one.A, 'config.json'), 'one-3');
  r = sw(one, 'arrive');
  check(r.code === 1 && read(join(one.A, 'config.json')) === 'one-3', 'both changed again: nothing replaced', r.out);
  write(join(two.B, 'config.json'), 'b-2');
  sw(two, 'leave');
  // A journal a program left as it crashed, rows 4 to 6 in it: valid, so it would be read into
  // whatever file it finds beside it. The same in a folder the list names, where the journals are
  // among the files to move aside, and gone once the fingerprint has read them in.
  const core = join(one.A, 'data', 'core.db'), notesDb = join(one.A, 'local', 'notes', 'idx.db');
  for (const file of [core, notesDb]) {
    const crashed = new DatabaseSync(file);
    crashed.exec('pragma wal_autocheckpoint=0; insert into t values (4),(5),(6);');
    copyFileSync(`${file}-wal`, `${file}-wal.left`); copyFileSync(`${file}-shm`, `${file}-shm.left`);
    crashed.close();
    renameSync(`${file}-wal.left`, `${file}-wal`); renameSync(`${file}-shm.left`, `${file}-shm`);
  }
  r = sw(one, 'arrive', 'A', '--theirs');
  const asides = existsSync(asideA) ? readdirSync(asideA).sort() : [];
  check(r.code === 0 && read(join(one.A, 'config.json')) === 'two-2' && asides.length === 2
    && read(join(asideA, asides.at(-1), 'project', 'config.json')) === 'one-3',
  "arrive --theirs puts the other in place, this device's aside", r.out);
  check(!existsSync(beside.replace(two.state, one.state)), "... the other device's copy no longer kept beside it");
  check(read(join(one.B, 'config.json')) === 'b-1' && !/^B:/m.test(r.out), '... a project not named left as it is', r.out);
  const asideCore = join(asideA, asides.at(-1) ?? '', 'project', 'data', 'core.db');
  check(!existsSync(`${core}-wal`) && rows(core) === 3 && existsSync(asideCore) && rows(asideCore) === 6,
    "... a journal a crash left read into this device's copy aside, never into the new file",
    `journal in place: ${existsSync(`${core}-wal`)}, rows: ${rows(core)}, aside: ${existsSync(asideCore) && rows(asideCore)}`);
  const asideIdx = join(asideA, asides.at(-1) ?? '', 'project', 'local', 'notes', 'idx.db');
  check(!existsSync(`${notesDb}-wal`) && rows(notesDb) === 2 && existsSync(asideIdx) && rows(asideIdx) === 5,
    '... in a folder the list names too, its journals gone before they could be moved',
    `journal in place: ${existsSync(`${notesDb}-wal`)}, rows: ${rows(notesDb)}, aside: ${existsSync(asideIdx) && rows(asideIdx)}`);
  check(snapshots('A').length === 3, 'three snapshots of a project kept, the oldest dropped', snapshots('A').join(', '));

  // --- A program holding its lock: nothing put in place while it runs.
  write(join(two.A, 'config.json'), 'two-3');
  sw(two, 'leave');
  write(join(one.A, 'run.lock'), '');
  const holder = spawn('powershell.exe', ['-NoProfile', '-Command',
    `$f=[IO.File]::Open('${join(one.A, 'run.lock')}','Open','ReadWrite','ReadWrite'); $f.Lock(0,[long]::MaxValue); 'locked'; Start-Sleep 60`]);
  await new Promise((done) => holder.stdout.on('data', (d) => /locked/.test(d) && done()));
  r = sw(one, 'arrive');
  check(r.code === 1 && read(join(one.A, 'config.json')) === 'two-2' && /^A: newer data waits, not put in place while its program runs/m.test(r.out),
    "a project's program running: arrive waits", r.out);
  holder.kill();
  await new Promise((done) => holder.on('exit', done));
  // A file a program holds open, as SQLite holds its file: arrive moves every file or none.
  const holding = new DatabaseSync(core);
  holding.prepare('select count(*) from t').get();
  r = sw(one, 'arrive');
  holding.close();
  check(r.code === 1 && /^A: newer data waits, nothing replaced: a file is in use/m.test(r.out) && read(join(one.A, 'config.json')) === 'two-2'
    && read(join(one.A, 'local', 'notes', 'a.txt')) === 'notes-1' && rows(core) === 3,
  'a file in use: arrive puts back what it moved and replaces nothing', r.out);
  r = sw(one, 'arrive');
  check(r.code === 0 && read(join(one.A, 'config.json')) === 'two-3', '... and puts it in place once nothing holds it', r.out);
  r = sw(one, 'arrive', 'B');
  check(r.code === 0 && /^B: nothing newer\.$/m.test(r.out), 'arrive of a project named, with nothing newer, says so', r.out);

  // --- A snapshot carrying what this device's list leaves out (made under another list):
  // what the list leaves out is never replaced.
  const crafted = join(tmp, 'crafted');
  write(join(crafted, 'project', 'config.json'), 'crafted');
  write(join(crafted, 'project', 'local', 'chapters', 'c1.cbz'), 'crafted');
  spawnSync(join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-a', '-cf', join(remoteDir, 'A', '99991231T000000000Z-test.zip'), '-C', crafted, '.']);
  r = sw(one, 'arrive', 'A');
  check(r.code === 0 && read(join(one.A, 'config.json')) === 'crafted' && read(join(one.A, 'local', 'chapters', 'c1.cbz')) === 'a chapter',
    "arrive never puts in place what this device's list leaves out", r.out);

  // --- Work not committed or not pushed: named, never committed.
  write(join(one.root, 'house-style', 'loose.txt'), 'x');
  write(join(one.root, 'house-style', 'README'), 'stashed');
  git(join(one.root, 'house-style'), 'stash', '-q');
  write(join(one.B, 'README'), 'B changed');
  git(one.B, 'commit', '-q', '-am', 'Own', '-m', 'Body.');
  r = sw(one, 'leave');
  check(/^house-style: 1 file\(s\) not committed, 1 stash\(es\); not moved by leave/m.test(r.out) && /^B: 1 commit\(s\) not pushed; not moved by leave/m.test(r.out)
    && git(one.root + '/house-style', 'status', '--porcelain').includes('loose.txt'), 'leave names work not committed or not pushed, and commits nothing', r.out);
  r = sw(one, 'leave', '--quiet');
  const log = read(join(one.state, 'leave.log')) ?? '';
  check(r.out === '' && /^house-style: 1 file\(s\) not committed/m.test(log.slice(log.lastIndexOf('\n--- '))),
    'leave --quiet writes to its log alone', `out: ${r.out}\nlog: ${log.slice(-300)}`);

  // --- The remote out of reach; another switch running.
  r = sw({ ...one, remote: join(tmp, 'nowhere') }, 'leave');
  check(r.code === 1 && /^the remote could not be read, nothing uploaded/m.test(r.out), 'leave with the remote out of reach says so', r.out);
  r = sw({ ...one, remote: join(tmp, 'nowhere') }, 'waiting');
  check(r.code === 0 && r.out.split('\n').filter(Boolean).every((l) => /^the leave of /.test(l)),
    "... and waiting tells no newer data and no error, the last leave's problem alone", r.out);
  const lock = join(one.state, 'switch.lock');
  write(lock, '');
  r = sw(one, 'arrive');
  check(r.code === 1 && /another switch runs on this device/.test(r.out), 'one switch at a time on a device', r.out);
  const hoursAgo = new Date(Date.now() - 3 * 3600_000);
  utimesSync(lock, hoursAgo, hoursAgo);
  r = sw(one, 'arrive');
  check(r.code === 0 && !/another switch/.test(r.out) && !existsSync(lock), '... a lock left hours ago by a switch that died taken over', r.out);
  for (const bad of ['../elsewhere', 'C:/elsewhere', '/elsewhere', '%TEMP%/elsewhere']) {
    write(join(one.B, '.device-data'), `${bad}\n`);
    r = sw(one, 'leave');
    check(r.code === 1 && /is not a path in the project/.test(r.out), `a list naming ${bad} refused`, r.out);
  }
  for (const d of [one, two]) {
    const work = join(d.state, 'work');
    check(!existsSync(work) || readdirSync(work).length === 0, `nothing left in ${d === one ? 'one' : 'two'}'s work folder`,
      existsSync(work) ? readdirSync(work).join(', ') : '');
  }
} catch (e) {
  fail('the checks stopped', e.stack);
} finally {
  for (const d of open) try { d.close(); } catch { /* closed already */ }
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
}
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks pass');
process.exit(failures ? 1 : 0);
