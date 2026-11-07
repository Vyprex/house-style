// A check is seen to fail before it is trusted: this plants each fault below and runs the suite that
// should find it. It works in a scratch copy of kit/ and checks/, so the working files are never
// changed and stay usable meanwhile; the suites run from the copy unchanged.
//
// A clean pass of each suite comes first, and must find nothing. Then, one at a time (suites run at
// once time out, and a false failure must not read as caught), each fault ends as one of:
//   caught       the check it names failed; another check failing as well is said beside it
//   not caught   other checks failed, not the one it names
//   missed       every check passed
//   did not run  the suite gave no closing summary line: it threw, or ran out of time
//   not planted  its text is not in its file exactly once; nothing was run
// On Windows a suite thrown or killed takes its server and Chrome with it (measured 2026-11-07);
// what was started detached, or on another system anything, would stay and take a port or a file of
// the next run. So each suite's temporary folder is inside the scratch folder, and whatever names
// that folder on its command line is ended after every run.
//
// Usage, from anywhere:
//   node kit/web/test/faults.mjs                every fault
//   node kit/web/test/faults.mjs <what> ...     the faults with that name, or whose check starts so
//   node kit/web/test/faults.mjs --list         what there is, nothing run
//   node kit/web/test/faults.mjs --proof        proves this tool on faults whose ending is known
// Exit status 1 unless every fault ended as it should.

import { spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const inTests = name => `kit/web/test/${name}.test.mjs`;

/**
 * Each fault: a `name`; the `file` to plant in, from the repository's top; a one-line `text` found
 * there exactly once (never across lines: files here may have CRLF ends) and what goes `with` it;
 * the `suite` to run; the `check` that must fail, as the start of its line.
 */
const faults = [];

/** The tool's own proof: each ends as `expect` says; `left` means the run must leave processes to end. */
const proof = [
    { name: 'a fault its check finds', file: inTests('catalogue'), text: 'styled.size > 90', with: 'styled.size > 99999', suite: 'catalogue', check: 'kit.css read', expect: 'caught' },
    { name: 'a fault tripping only another check', file: inTests('catalogue'), text: 'styled.size > 90', with: 'styled.size > 99999', suite: 'catalogue', check: 'every class in kit.css', expect: 'not caught' },
    { name: 'a fault that breaks nothing', file: inTests('catalogue'), text: "// 4. A part's classes once each.", with: '// 4. Planted, and it breaks nothing.', suite: 'catalogue', check: 'every class in kit.css', expect: 'missed' },
    { name: 'a text found twice', file: inTests('catalogue'), text: 'join(web,', with: 'join(web ,', suite: 'catalogue', check: 'every class in kit.css', expect: 'not planted' },
    { name: 'a text found nowhere', file: inTests('catalogue'), text: 'no such words in this file', with: '', suite: 'catalogue', check: 'every class in kit.css', expect: 'not planted' },
    { name: 'a check no suite has', file: inTests('catalogue'), text: 'styled.size > 90', with: 'styled.size > 99999', suite: 'catalogue', check: 'no such check', expect: 'not planted' },
    { name: 'a suite that throws, its browser open', file: inTests('configurator'), text: 'const base =', with: "throw new Error('planted'); const base =", suite: 'configurator', check: 'no page errors', expect: 'did not run' },
    { name: 'a suite that never ends', file: inTests('configurator'), text: 'const base =', with: 'await new Promise(() => {}); const base =', suite: 'configurator', check: 'no page errors', expect: 'did not run', timeout: 15000 },
    { name: 'a suite that throws, something left running', file: inTests('configurator'), text: 'const base =', with: "spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)', process.argv[1]], { detached: true, stdio: 'ignore' }).unref(); throw new Error('planted'); const base =", suite: 'configurator', check: 'no page errors', expect: 'did not run', left: true },
];

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const closing = /^(all (checks )?passed|\d+ (check\(s\) )?failed)$/;
const seconds = ms => `${Math.round(ms / 1000)} s`;

const args = process.argv.slice(2);
const proving = args[0] === '--proof';
const every = proving ? proof : faults;
if (args[0] === '--list') {
    for (const f of faults) console.log(`${f.name}  [${f.suite}]  ${f.check}`);
    console.log(`${faults.length} faults`);
    process.exit(0);
}
const wanted = proving ? [] : args;
for (const a of wanted) {
    if (!every.some(f => f.name === a || f.check.startsWith(a))) { console.log(`no fault and no check called "${a}"; --list says what there is`); process.exit(1); }
}
const chosen = wanted.length ? every.filter(f => wanted.some(a => f.name === a || f.check.startsWith(a))) : every;
if (!chosen.length) { console.log('no faults to plant'); process.exit(0); }

const scratch = mkdtempSync(join(tmpdir(), 'house-faults-'));
const mark = basename(scratch);
const temp = join(scratch, 'tmp');
mkdirSync(temp);
cpSync(join(repo, 'kit'), join(scratch, 'kit'), { recursive: true });
cpSync(join(repo, 'checks'), join(scratch, 'checks'), { recursive: true });

/** The processes naming the scratch folder on their command line. */
function running() {
    if (process.platform === 'win32') {
        const found = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command',
            `Get-CimInstance Win32_Process -Filter "CommandLine LIKE '%${mark}%'" | Where-Object { $_.ProcessId -ne $PID } | ForEach-Object { $_.ProcessId }`], { encoding: 'utf8' });
        if (found.status !== 0) throw new Error('could not list the processes: ' + found.stderr);
        return found.stdout.split(/\s+/).filter(Boolean);
    }
    return spawnSync('pgrep', ['-f', mark], { encoding: 'utf8' }).stdout.split(/\s+/).filter(Boolean);
}

/** Ends what a run left; returns how many it found. A process that outlives this stops the whole run. */
async function clearUp() {
    const left = running();
    for (let tries = 0, now = left; now.length; tries++, now = running()) {
        if (tries === 10) throw new Error(`still running after a run: ${now.join(', ')}`);
        for (const pid of now) {
            if (process.platform === 'win32') spawnSync('taskkill', ['/T', '/F', '/PID', pid], { stdio: 'ignore' });
            else spawnSync('kill', ['-9', pid], { stdio: 'ignore' });
        }
        await new Promise(r => setTimeout(r, 300));
    }
    return left.length;
}

/** Runs a suite from the copy, as far as `limit` lets it; what it printed, how long it took, and what it left. */
async function run(suite, limit) {
    const started = Date.now();
    const child = spawn(process.execPath, [join(scratch, inTests(suite))], { cwd: scratch, stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, TEMP: temp, TMP: temp, TMPDIR: temp } });
    let out = '', timedOut = false;
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { out += d; });
    const ended = new Promise(r => child.on('close', r));
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, limit);
    await ended;
    clearTimeout(timer);
    const lines = out.split(/\r?\n/).filter(l => l.trim());
    const finished = !timedOut && closing.test(lines.at(-1) ?? '');
    const failed = lines.filter(l => l.startsWith('FAIL  ')).map(l => l.slice(6));
    const passed = lines.filter(l => l.startsWith('ok    ')).map(l => l.slice(6));
    return { finished, failed, passed, lines, timedOut, took: Date.now() - started, left: await clearUp() };
}

/** Plants the fault, runs its suite, puts the file back. */
async function plant(f, limit) {
    const path = join(scratch, f.file);
    const was = readFileSync(path, 'utf8');
    const times = was.split(f.text).length - 1;
    if (/[\r\n]/.test(f.text) || times !== 1) return { verdict: 'not planted', said: `its text is in ${f.file} ${times} times` };
    writeFileSync(path, was.replace(f.text, () => f.with));
    try {
        const r = await run(f.suite, f.timeout ?? limit);
        const verdict = !r.finished ? 'did not run' : !r.failed.length ? 'missed' : r.failed.some(l => l.startsWith(f.check)) ? 'caught' : 'not caught';
        const others = r.failed.filter(l => !l.startsWith(f.check)).map(l => l.slice(0, 70));
        const said = verdict === 'did not run' ? (r.timedOut ? 'out of time' : r.lines.find(l => /Error/.test(l)) ?? r.lines.at(-1) ?? 'nothing printed')
            : others.length ? `also failed: ${others.join(' · ')}` : '';
        return { verdict, said, took: r.took, left: r.left };
    } finally {
        writeFileSync(path, was);
    }
}

let bad = 0;
try {
    // The clean passes. Anything found here is no fault's doing, and every ending after it would mean nothing.
    const clean = new Map();
    for (const suite of new Set(chosen.map(f => f.suite))) {
        const r = await run(suite, 600000);
        if (!r.finished || r.failed.length) {
            console.log(`the clean pass of ${suite} did not pass, so no fault was planted:\n` + (r.failed.length ? r.failed.join('\n') : r.lines.slice(-8).join('\n')));
            bad++;
            throw new Error('not clean');
        }
        clean.set(suite, r);
        console.log(`clean     ${suite} (${seconds(r.took)})`);
    }

    const counts = {};
    for (const f of chosen) {
        const c = clean.get(f.suite);
        // A suite that prints what passed can say at once that a named check is not among them.
        const named = !c.passed.length || c.passed.some(l => l.startsWith(f.check));
        const r = named ? await plant(f, Math.max(60000, 3 * c.took)) : { verdict: 'not planted', said: `${f.suite} has no check starting "${f.check}"` };
        counts[r.verdict] = (counts[r.verdict] ?? 0) + 1;
        const right = proving ? r.verdict === f.expect && (r.verdict === 'not planted' || Boolean(f.left) === r.left > 0) : r.verdict === 'caught';
        if (!right) bad++;
        const left = r.left ? `, ended ${r.left} left running` : '';
        console.log(`${right ? 'as it should ' : 'WRONG        '}${r.verdict.padEnd(12)} ${f.name}${r.took === undefined ? '' : ` (${seconds(r.took)}${left})`}${r.said ? ': ' + r.said : ''}`);
    }
    console.log(`\n${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(', ')}; ${bad ? `${bad} not as they should be` : 'all as they should be'}`);
} catch (e) {
    if (e.message !== 'not clean') { console.log(String(e.stack ?? e)); bad++; }
} finally {
    await clearUp().catch(e => console.log(e.message));
    try { rmSync(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
    catch { console.log(`could not delete ${scratch}; delete it by hand`); }
}
process.exit(bad ? 1 : 0);
