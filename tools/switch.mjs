// Moves the data the projects keep outside git between devices (README.md, "Moving between
// devices"): each project's committed `.device-data` says what moves, and a snapshot of it goes
// as a release file of one private repository, one release per project.
//   node tools/switch.mjs leave [--quiet]   names every clone with work not committed or not
//        pushed (never commits), then uploads each project whose data changed here since its
//        last upload; --quiet writes to the log alone (the scheduled task)
//   node tools/switch.mjs arrive [<project>] [--theirs | --mine]   puts in place each newer
//        snapshot, the copy it replaces kept aside; a project changed on both sides is
//        downloaded beside it, both kept, and waits for --theirs or --mine
//   node tools/switch.mjs waiting           one line when newer data waits or the last leave
//        left something undone, nothing otherwise (the start-of-session check)
//   node tools/switch.mjs schedule | unschedule   the Windows task that leaves on lock, on
//        sleep and every three hours
// A `.device-data` line is a file or folder from the project's folder or from %APPDATA% /
// %LOCALAPPDATA%; `!<pattern>` leaves out what matches inside them (`*` within a name, `**/`
// any folders, a pattern with no `/` any file of that name); `lock <file>`: nothing is put in
// place while a program holds that file locked. A SQLite file is copied by SQLite's backup, so
// a program may have it open.
// HOUSE_SWITCH_ROOT (the folders' layout), HOUSE_SWITCH_STATE (this device's state) and
// HOUSE_SWITCH_REMOTE (a folder in place of the repository) are for the tests.
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import {
  closeSync, copyFileSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, readSync,
  readdirSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync, backup } from 'node:sqlite';

const REPO = 'Vyprex/device-data';
const KEEP = 3;   // snapshots kept per project
const LIMIT = 2 * 1024 ** 3 - 1;   // a release file's limit
const house = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = process.env.HOUSE_SWITCH_ROOT || dirname(house);
const localData = process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local');
const stateDir = process.env.HOUSE_SWITCH_STATE || join(localData, 'house-switch');
const tar = join(process.env.SystemRoot ?? '', 'System32', 'tar.exe');   // Windows' own, which writes zips
const [command = '', ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((a) => a.startsWith('--')));
const named = rest.filter((a) => !a.startsWith('--'));

const lines = [];
const say = (line) => lines.push(line);

// --- This device's state: { device, projects: { <name>: { snapshot, print } }, problems }.
const stateFile = join(stateDir, 'state.json');
const readState = () => {
  try { return JSON.parse(readFileSync(stateFile, 'utf8')); } catch { return {}; }
};
const writeState = (s) => {
  mkdirSync(stateDir, { recursive: true });
  writeFileSync(`${stateFile}.new`, `${JSON.stringify(s, null, 2)}\n`);
  renameSync(`${stateFile}.new`, stateFile);
};

// --- The remote: one release per project, one file per snapshot, named so the newest sorts last.
const run = (file, args, opts = {}) => spawnSync(file, args, { encoding: 'utf8', windowsHide: true, ...opts });
const gh = (...args) => {
  const r = run('gh', args, { shell: false });
  if (r.status !== 0) throw new Error(`gh ${args[0]} ${args[1] ?? ''}: ${(r.stderr || r.stdout || r.error?.message || '').trim()}`);
  return r.stdout;
};
const remote = process.env.HOUSE_SWITCH_REMOTE ? {
  list() {
    const dir = process.env.HOUSE_SWITCH_REMOTE;
    if (!existsSync(dir)) throw new Error(`the remote ${dir} cannot be reached`);
    return new Map(readdirSync(dir).map((p) => [p, readdirSync(join(dir, p)).filter((f) => f.endsWith('.zip')).sort()]));
  },
  put(project, file) {
    mkdirSync(join(process.env.HOUSE_SWITCH_REMOTE, project), { recursive: true });
    copyFileSync(file, join(process.env.HOUSE_SWITCH_REMOTE, project, basename(file)));
  },
  get(project, name, file) { copyFileSync(join(process.env.HOUSE_SWITCH_REMOTE, project, name), file); },
  drop(project, name) { unlinkSync(join(process.env.HOUSE_SWITCH_REMOTE, project, name)); },
} : {
  list() {
    const releases = JSON.parse(gh('api', `repos/${REPO}/releases?per_page=100`));
    return new Map(releases.map((r) => [r.tag_name, r.assets.map((a) => a.name).filter((n) => n.endsWith('.zip')).sort()]));
  },
  put(project, file, known) {
    if (!known) gh('release', 'create', project, '-R', REPO, '--title', project, '--notes', `${project}'s data outside git`);
    gh('release', 'upload', project, file, '-R', REPO);
  },
  get(project, name, file) {
    gh('release', 'download', project, '-R', REPO, '-p', name, '-D', dirname(file), '--clobber');
    if (join(dirname(file), name) !== file) renameSync(join(dirname(file), name), file);
  },
  drop(project, name) { gh('release', 'delete-asset', project, name, '-R', REPO, '-y'); },
};
const newest = (names) => names?.at(-1) ?? null;

// --- The layout's clones (README.md, "The folders") and the projects with a list.
const clones = () => [join(root, 'house-style'), join(root, 'Specs'),
  ...(existsSync(join(root, 'Projects')) ? readdirSync(join(root, 'Projects')).map((p) => join(root, 'Projects', p)) : [])]
  .filter((d) => existsSync(join(d, '.git')));
const projects = () => clones().filter((d) => existsSync(join(d, '.device-data')))
  .map((dir) => ({ name: basename(dir), dir, ...readList(dir) }));

function readList(dir) {
  const list = { items: [], leave: [], locks: [] };
  for (const raw of readFileSync(join(dir, '.device-data'), 'utf8').split(/\r?\n/)) {
    const line = raw.trim().replace(/\\/g, '/');
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('!')) list.leave.push(pattern(line.slice(1).replace(/\/$/, '/**')));
    else if (line.startsWith('lock ')) list.locks.push(where(dir, line.slice(5).trim())?.abs);
    else if (where(dir, line)) list.items.push(where(dir, line.replace(/\/$/, '')));
    else throw new Error(`${basename(dir)}/.device-data: "${line}" is not a path in the project or under %APPDATA% / %LOCALAPPDATA%`);
  }
  return list;
}
// A written path: where it is on this device, and its name in a snapshot.
function where(dir, written) {
  if (/(^|\/)\.\.(\/|$)|^[A-Za-z]:|^\//.test(written)) return null;
  const env = written.match(/^%(APPDATA|LOCALAPPDATA)%(?:\/(.*))?$/i);
  if (env) {
    const name = env[1].toUpperCase(), base = name === 'APPDATA' ? process.env.APPDATA : localData;
    return base ? { written, abs: join(base, env[2] ?? ''), zip: `env/${name}/${env[2] ?? ''}`.replace(/\/$/, '') } : null;
  }
  return written.startsWith('%') ? null : { written, abs: join(dir, written), zip: `project/${written}` };
}
function pattern(glob) {
  const re = glob.replace(/[.+^${}()|[\]]/g, '\\$&').replace(/\*\*\//g, '\u0000').replace(/\*\*/g, '.*')
    .replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0000/g, '(?:.*/)?');
  return glob.includes('/') ? new RegExp(`^${re}$`, 'i') : new RegExp(`(?:^|/)${re}$`, 'i');
}

// --- What moves of a project: every file under its items but what it leaves out and what git
// carries already.
function files(p) {
  const out = [], tracked = new Set(run('git', ['-C', p.dir, 'ls-files', '-z']).stdout.split('\0').filter(Boolean));
  const walk = (abs, written, zip) => {
    let st;
    try { st = lstatSync(abs); } catch { return; }
    if (st.isSymbolicLink()) return;
    if (st.isDirectory()) {
      for (const e of readdirSync(abs).sort()) walk(join(abs, e), `${written}/${e}`, `${zip}/${e}`);
    } else if (st.isFile() && !p.leave.some((re) => re.test(written)) && !tracked.has(written)) {
      out.push({ abs, written, zip, size: st.size, mtime: st.mtimeMs });
    }
  };
  for (const item of p.items) walk(item.abs, item.written, item.zip);
  return out;
}
// A SQLite file's journals, which its backup holds.
const JOURNALS = ['-wal', '-shm', '-journal'];
const isSqlite = (abs) => {
  const fd = openSync(abs, 'r'), head = Buffer.alloc(16);
  try { return readSync(fd, head, 0, 16, 0) === 16 && head.toString('latin1') === 'SQLite format 3\u0000'; } finally { closeSync(fd); }
};
// A SQLite file as it stands, its journals in it, by SQLite's backup: a program may have it open.
// Opened to write, as a reader would leave journals behind it: the last to close it reads a
// journal a crash left into the file, as SQLite would at its next open.
async function copyDb(abs, to) {
  const db = new DatabaseSync(abs);
  try { await backup(db, to); } finally { db.close(); }
}
// A SQLite file's journals, which its backup holds, among the files of a folder.
const journalsOf = (list) => new Set(list.filter((f) => isSqlite(f.abs)).flatMap((f) => JOURNALS.map((j) => f.zip + j)));
// A fingerprint of the files as they stand: a file's size and time, a SQLite file's backup's
// content, which a checkpoint as its program closes leaves the same.
async function print(list) {
  const h = createHash('sha256'), journals = journalsOf(list), probe = join(stateDir, 'work', `print-${process.pid}.db`);
  mkdirSync(dirname(probe), { recursive: true });
  for (const f of list) {
    if (journals.has(f.zip)) continue;
    if (isSqlite(f.abs)) {
      rmSync(probe, { force: true });
      await copyDb(f.abs, probe);
      h.update(`${f.zip}\t${createHash('sha256').update(readFileSync(probe)).digest('hex')}\n`);
      rmSync(probe, { force: true });
    } else h.update(`${f.zip}\t${f.size}\t${f.mtime}\n`);
  }
  return h.digest('hex');
}
// A lock a program holds, as Manhwara's app holds its instance.lock while it runs.
function held(file) {
  if (!file || !existsSync(file)) return false;
  const q = file.replace(/'/g, "''");
  const r = run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
    `$f=[IO.File]::Open('${q}','Open','ReadWrite','ReadWrite'); try { $f.Lock(0,[long]::MaxValue); $f.Unlock(0,[long]::MaxValue); 'free' } catch { 'held' } finally { $f.Close() }`]);
  return r.stdout.trim() !== 'free';
}
const stamp = (device) => `${new Date().toISOString().replace(/[-:.]/g, '')}-${device}.zip`;
const size = (n) => (n >= 1024 ** 2 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);
const move = (from, to) => {
  mkdirSync(dirname(to), { recursive: true });
  try { renameSync(from, to); } catch { copyFileSync(from, to); unlinkSync(from); }
};

// --- leave
async function leave() {
  for (const d of clones()) {
    const git = (...a) => run('git', ['-C', d, ...a]).stdout ?? '';
    const changed = git('status', '--porcelain').split('\n').filter(Boolean).length;
    const unpushed = Number(git('rev-list', '--count', '--branches', '--not', '--remotes').trim() || 0);
    const stashes = git('stash', 'list').split('\n').filter(Boolean).length;
    const what = [changed && `${changed} file(s) not committed`, unpushed && `${unpushed} commit(s) not pushed`,
      stashes && `${stashes} stash(es)`].filter(Boolean);
    if (what.length) say(`${basename(d)}: ${what.join(', ')}; not moved by leave (commit and push it).`);
  }
  const state = readState();
  state.device ??= randomBytes(3).toString('hex');
  state.projects ??= {};
  const problems = [];
  let found;
  try { found = remote.list(); } catch (e) {
    problems.push(`the remote could not be read, nothing uploaded: ${e.message}`);
  }
  for (const p of found ? projects() : []) {
    const mine = state.projects[p.name] ?? {}, theirs = newest(found.get(p.name));
    const list = files(p), now = await print(list);
    if (!list.length) { if (theirs && theirs !== mine.snapshot) say(`${p.name}: newer data waits from another device: run arrive.`); continue; }
    if (now === mine.print) {
      if (theirs && theirs !== mine.snapshot) say(`${p.name}: unchanged here; newer data waits from another device: run arrive.`);
      else say(`${p.name}: unchanged since its last upload.`);
      continue;
    }
    if (theirs && theirs !== mine.snapshot) {
      problems.push(`${p.name}: changed here and on another device since the last switch, not uploaded: run arrive, which keeps both.`);
      continue;
    }
    const work = join(stateDir, 'work', p.name);
    rmSync(work, { recursive: true, force: true });
    try {
      const stage = join(work, 'stage'), journals = journalsOf(list);
      let staged = 0;
      for (const f of list) {
        if (journals.has(f.zip)) continue;
        staged++;
        const to = join(stage, f.zip);
        mkdirSync(dirname(to), { recursive: true });
        if (isSqlite(f.abs)) await copyDb(f.abs, to);
        else copyFileSync(f.abs, to);
      }
      const name = stamp(state.device), zip = join(work, name);
      const r = run(tar, ['-a', '-cf', zip, '-C', stage, '.']);
      if (r.status !== 0) throw new Error(`tar: ${(r.stderr || r.error?.message || '').trim()}`);
      const bytes = statSync(zip).size;
      if (bytes > LIMIT) throw new Error(`its snapshot is ${size(bytes)}, over a release file's 2 GB`);
      remote.put(p.name, zip, found.has(p.name));
      state.projects[p.name] = { snapshot: name, print: now };
      writeState(state);
      for (const old of (found.get(p.name) ?? []).slice(0, Math.max(0, (found.get(p.name) ?? []).length + 1 - KEEP))) {
        try { remote.drop(p.name, old); } catch { /* left for the next leave */ }
      }
      say(`${p.name}: uploaded, ${staged} file(s), ${size(bytes)}.`);
    } catch (e) {
      problems.push(`${p.name}: not uploaded: ${e.message}`);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
  for (const pr of problems) say(pr);
  state.problems = problems.map((pr) => `the leave of ${new Date().toISOString().slice(0, 16).replace('T', ' ')}: ${pr}`);
  writeState(state);
  return problems.length ? 1 : 0;
}

// --- arrive
async function arrive() {
  const state = readState();
  state.device ??= randomBytes(3).toString('hex');
  state.projects ??= {};
  const found = remote.list();
  let undone = 0;
  for (const p of projects()) {
    if (named.length && !named.includes(p.name)) continue;
    const mine = state.projects[p.name] ?? {}, theirs = newest(found.get(p.name));
    if (!theirs || theirs === mine.snapshot) { if (named.length) say(`${p.name}: nothing newer.`); continue; }
    const list = files(p), changedHere = list.length > 0 && await print(list) !== mine.print;
    if (changedHere && flags.has('--mine')) {
      state.projects[p.name] = { snapshot: theirs, print: mine.print };
      writeState(state);
      say(`${p.name}: this device's data kept; the next leave uploads it over ${theirs}.`);
      continue;
    }
    if (p.locks.some(held)) {
      undone++;
      say(`${p.name}: newer data waits, not put in place while its program runs: close it and run arrive again.`);
      continue;
    }
    const work = join(stateDir, 'work', p.name), zip = join(work, theirs), into = join(work, 'in');
    rmSync(work, { recursive: true, force: true });
    mkdirSync(into, { recursive: true });
    remote.get(p.name, theirs, zip);
    const r = run(tar, ['-xf', zip, '-C', into]);
    if (r.status !== 0) throw new Error(`${p.name}: tar: ${(r.stderr || '').trim()}`);
    if (changedHere && !flags.has('--theirs')) {
      const beside = join(stateDir, 'theirs', p.name, theirs.replace(/\.zip$/, ''));
      rmSync(join(stateDir, 'theirs', p.name), { recursive: true, force: true });
      move(into, beside);
      rmSync(work, { recursive: true, force: true });
      undone++;
      say(`${p.name}: changed here and on another device since the last switch; both kept, nothing replaced: `
        + `the other device's is in ${beside}. arrive ${p.name} --theirs puts it in place (this device's kept aside), `
        + `arrive ${p.name} --mine keeps this device's.`);
      continue;
    }
    // This device's copy aside, every file or none: one a program holds open cannot move, and
    // then those moved go back.
    const aside = join(stateDir, 'aside', p.name, new Date().toISOString().replace(/[-:.]/g, ''));
    const moved = [];
    try {
      for (const f of list) {
        if (!existsSync(f.abs)) continue;   // a journal its file's last connection removed
        move(f.abs, join(aside, f.zip));
        moved.push(f);
      }
    } catch (e) {
      for (const f of moved.reverse()) move(join(aside, f.zip), f.abs);
      rmSync(aside, { recursive: true, force: true });
      rmSync(work, { recursive: true, force: true });
      undone++;
      say(`${p.name}: newer data waits, nothing replaced: a file is in use (${e.message.split(',')[0]}); close what holds it and run arrive again.`);
      continue;
    }
    const kept = existsSync(join(stateDir, 'aside', p.name)) ? readdirSync(join(stateDir, 'aside', p.name)).sort() : [];
    for (const old of kept.slice(0, -2)) rmSync(join(stateDir, 'aside', p.name, old), { recursive: true, force: true });
    let placed = 0;
    for (const item of p.items) {
      const walk = (from, item_, rel) => {
        if (!existsSync(from)) return;
        if (statSync(from).isDirectory()) { for (const e of readdirSync(from)) walk(join(from, e), item_, rel ? `${rel}/${e}` : e); return; }
        if (p.leave.some((re) => re.test(rel ? `${item_.written}/${rel}` : item_.written))) return;
        move(from, rel ? join(item_.abs, rel) : item_.abs);
        placed++;
      };
      walk(join(into, item.zip), item, '');
    }
    rmSync(work, { recursive: true, force: true });
    rmSync(join(stateDir, 'theirs', p.name), { recursive: true, force: true });
    state.projects[p.name] = { snapshot: theirs, print: await print(files(p)) };
    writeState(state);
    say(`${p.name}: ${theirs} put in place, ${placed} file(s)${list.length ? `; this device's copy aside in ${aside}` : ''}.`);
  }
  return undone ? 1 : 0;
}

// --- waiting: what the start-of-session check says; nothing when nothing waits or offline.
function waiting() {
  const state = readState();
  let found;
  try { found = remote.list(); } catch { found = null; }
  const newer = found ? projects().filter((p) => {
    const theirs = newest(found.get(p.name));
    return theirs && theirs !== state.projects?.[p.name]?.snapshot;
  }).map((p) => p.name) : [];
  if (newer.length) say(`newer data from another device waits for ${newer.join(', ')}: run \`node ${join(house, 'tools', 'switch.mjs').replace(/\\/g, '/')} arrive\` now.`);
  for (const pr of state.problems ?? []) say(pr);
  return 0;
}

// --- schedule: the task that leaves on lock, on sleep and every three hours, hidden.
const TASK = '\\house-style\\leave';
function schedule() {
  const xmlText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const start = new Date(Date.now() + 60_000).toISOString().slice(0, 19);
  const xml = `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.4" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>Uploads the projects' data outside git (house-style, tools/switch.mjs leave).</Description></RegistrationInfo>
  <Triggers>
    <SessionStateChangeTrigger><StateChange>SessionLock</StateChange></SessionStateChangeTrigger>
    <EventTrigger><Subscription>&lt;QueryList&gt;&lt;Query Id="0" Path="System"&gt;&lt;Select Path="System"&gt;*[System[Provider[@Name='Microsoft-Windows-Kernel-Power'] and EventID=42]]&lt;/Select&gt;&lt;/Query&gt;&lt;/QueryList&gt;</Subscription></EventTrigger>
    <TimeTrigger><StartBoundary>${start}</StartBoundary><Repetition><Interval>PT3H</Interval></Repetition></TimeTrigger>
  </Triggers>
  <Principals><Principal id="Author"><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <StartWhenAvailable>true</StartWhenAvailable>
    <RunOnlyIfNetworkAvailable>true</RunOnlyIfNetworkAvailable>
    <ExecutionTimeLimit>PT1H</ExecutionTimeLimit>
  </Settings>
  <Actions Context="Author"><Exec><Command>conhost.exe</Command><Arguments>${xmlText(`--headless "${process.execPath}" "${fileURLToPath(import.meta.url)}" leave --quiet`)}</Arguments></Exec></Actions>
</Task>
`;
  mkdirSync(stateDir, { recursive: true });
  const file = join(stateDir, 'task.xml');
  writeFileSync(file, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, 'utf16le')]));
  const r = run('schtasks.exe', ['/Create', '/TN', TASK, '/XML', file, '/F']);
  rmSync(file, { force: true });
  say((r.stdout || r.stderr).trim());
  return r.status === 0 ? 0 : 1;
}
function unschedule() {
  const r = run('schtasks.exe', ['/Delete', '/TN', TASK, '/F']);
  say((r.stdout || r.stderr).trim());
  return r.status === 0 ? 0 : 1;
}

// --- One switch at a time on a device: the scheduled leave and a session's arrive never meet.
async function main() {
  const commands = { leave, arrive, waiting, schedule, unschedule };
  if (!commands[command]) {
    console.error('usage: node tools/switch.mjs leave [--quiet] | arrive [<project>] [--theirs | --mine] | waiting | schedule | unschedule');
    return 2;
  }
  if (command === 'waiting' || command.endsWith('schedule')) return commands[command]();
  mkdirSync(stateDir, { recursive: true });
  const lock = join(stateDir, 'switch.lock');
  try {
    closeSync(openSync(lock, 'wx'));
  } catch {
    if (Date.now() - statSync(lock).mtimeMs < 2 * 3600_000) { say('another switch runs on this device: try again once it ends.'); return 1; }
    writeFileSync(lock, '');
  }
  try { return await commands[command](); } finally { rmSync(lock, { force: true }); }
}

let code;
try { code = await main(); } catch (e) { say(`${command}: ${e.message}`); code = 1; }
const text = lines.length ? `${lines.join('\n')}\n` : '';
if (command === 'leave') {
  mkdirSync(stateDir, { recursive: true });
  const log = join(stateDir, 'leave.log');
  const was = existsSync(log) ? readFileSync(log, 'utf8').split('\n').slice(-400).join('\n') : '';
  writeFileSync(log, `${was}--- ${new Date().toISOString()}\n${text}`);
}
if (!(command === 'leave' && flags.has('--quiet'))) process.stdout.write(text);
process.exitCode = code;
