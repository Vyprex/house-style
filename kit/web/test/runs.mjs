// How a kit suite is run by a tool, faults.mjs with a fault planted or all.mjs as it stands: from a
// scratch copy of kit/ and checks/, so the working files are never changed and stay usable
// meanwhile; ended with its server and Chrome when it must be; and whatever it left running ended
// after it, or said when its kill can no longer end it (clearUp). Runs at once each have a copy of
// their own, so what one leaves is ended by it alone.
//
// After a change here: `node kit/web/test/faults.mjs --proof`, then `bash tests/faults-tool-faults.sh`
// and `bash tests/all-suites-faults.sh`, which plant faults in these tools for their proofs to find.

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism, freemem, tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromePath } from '../../../checks/browser.mjs';

export const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const inTests = name => `kit/web/test/${name}.test.mjs`;
const closing = /^(all (checks )?passed|\d+ (check\(s\) )?failed)$/;
export const seconds = ms => `${Math.round(ms / 1000)} s`;
/** Where the clean passes that passed are kept (cleanPass): outside the repository, on this device alone. */
export const keptPasses = () => join(tmpdir(), 'house-clean-passes');

/**
 * `--at-once <n>` taken out of `args`: how many runs go at once. Without it half the logical cores:
 * 4 on a device of 4 cores and 8 threads, where the 29 faults of 2026-11-07 ended as they did one
 * at a time, in 288 s for about 14 minutes. Beyond it, slower and less sure: 6 at once 323 s and 8
 * at once 348 s, each with one suite thrown under the load.
 *
 * Under `lowMemory` free (`free`, the memory available now) one at a time, said on the tool's first
 * line: 4 at once with 1.2 GB free, the gate of 2026-11-21 ended well by luck, and controls' clean
 * pass failed 4 at once under low memory. A number given is kept, said as under it.
 */
export const lowMemory = 2.5 * 1024 ** 3;
export function atOnceOf(args, free = freemem(), say = console.log) {
    const at = args.indexOf('--at-once'), low = free < lowMemory;
    const n = at >= 0 ? Number(args[at + 1]) : low ? 1 : Math.max(1, Math.floor(availableParallelism() / 2));
    if (!Number.isInteger(n) || n < 1) { console.log('--at-once takes a whole number, 1 or more'); process.exit(1); }
    if (at >= 0) args.splice(at, 2);
    const gb = `${(free / 1024 ** 3).toFixed(1)} GB free, under ${lowMemory / 1024 ** 3} GB`;
    if (low) say(at < 0 ? `1 at once: ${gb}` : `${n} at once, as given: ${gb}`);
    return n;
}

/**
 * How long what a run left took to go, at the slowest, as clearUp ends it, with every suite run 8
 * times at 4 at once (`node tools/clear-times.mjs --times 8 --at-once 4`): 43 of 72 runs left
 * something, gone in 1.1 to 25.7 s, the middle 5.4 s, nine in ten within 15 s. The time includes
 * the taskkills, one a process. 3 s, the limit before, stopped a whole run after nine runs.
 */
export const slowestGone = 25700;
/** How long clearUp waits for what a run left to go before it stops the whole run: past twice the slowest measured. */
export const clearLimit = 60000;

/** A scratch copy for one run at a time: its folder, the mark its processes carry, its own temp. */
export function makeCopy() {
    const scratch = mkdtempSync(join(tmpdir(), 'house-faults-'));
    const temp = join(scratch, 'tmp');
    mkdirSync(temp);
    cpSync(join(repo, 'kit'), join(scratch, 'kit'), { recursive: true });
    cpSync(join(repo, 'checks'), join(scratch, 'checks'), { recursive: true });
    return { scratch, mark: basename(scratch), temp };
}

/**
 * On Windows, one PowerShell kept open for the whole run, saying which processes name a mark on
 * their command line: a new one for every run took 0.7 s, this one answers in 45 ms. It reads a
 * mark a line and answers its processes' ids on one line, in the order asked, and ends with its
 * input. Its own command line names no mark.
 */
const lister = (() => {
    const loop = `$ErrorActionPreference = 'Stop'; while ($null -ne ($m = [Console]::In.ReadLine())) { [Console]::Out.WriteLine('ids ' + (@(Get-CimInstance Win32_Process -Filter "CommandLine LIKE '%$m%'" | ForEach-Object { $_.ProcessId }) -join ' ')) }`;
    const asked = [];
    let ps, gone;
    const start = () => {
        ps = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', loop], { stdio: ['pipe', 'pipe', 'pipe'] });
        let heard = '', errors = '';
        ps.stderr.on('data', d => { errors += d; });
        ps.stdout.on('data', d => {
            heard += d;
            for (let at; (at = heard.indexOf('\n')) >= 0; heard = heard.slice(at + 1)) {
                const line = heard.slice(0, at).trim();
                if (line.startsWith('ids')) asked.shift()?.good(line.split(/\s+/).slice(1));
            }
        });
        ps.on('error', e => { errors += e.message; });
        ps.on('close', () => {
            gone = new Error('could not list the processes: ' + (errors.trim() || 'PowerShell ended'));
            for (const a of asked.splice(0)) a.bad(gone);
        });
    };
    return {
        ask(mark) {
            if (!ps) start();
            return gone ? Promise.reject(gone) : new Promise((good, bad) => { asked.push({ good, bad }); ps.stdin.write(mark + '\n'); });
        },
        close() { ps?.stdin.end(); },
    };
})();

/** The processes naming the copy's folder on their command line. */
async function running({ mark }) {
    if (process.platform === 'win32') return lister.ask(mark);
    return spawnSync('pgrep', ['-f', mark], { encoding: 'utf8' }).stdout.split(/\s+/).filter(Boolean);
}

/** Ends one process, and on Windows what it started: whether the kill failed, and what it answered. */
function kill(pid) {
    const r = process.platform === 'win32' ? spawnSync('taskkill', ['/T', '/F', '/PID', pid], { encoding: 'utf8' }) : spawnSync('kill', ['-9', pid], { encoding: 'utf8' });
    return { failed: r.status !== 0, said: `${r.stdout ?? ''}${r.stderr ?? ''}`.replace(/\s+/g, ' ').trim() || `exit ${r.status}` };
}

/**
 * What each process still there is, for the throw that stops a run: its name and parent, its threads
 * (none: the process has ended and is only waited on), its age, its command line's start, and what
 * the last kill answered.
 */
function describe(pids, answered) {
    const said = pid => `    killed: ${answered.get(pid)?.said ?? 'not tried'}`;
    if (process.platform !== 'win32') {
        return pids.map(pid => `  ${pid}: ${spawnSync('ps', ['-o', 'pid=,ppid=,stat=,etime=,args=', '-p', pid], { encoding: 'utf8' }).stdout.trim() || 'gone'}\n${said(pid)}`).join('\n');
    }
    const ask = `Get-CimInstance Win32_Process -Filter "ProcessId=${pids.join(' OR ProcessId=')}" | ForEach-Object { $p = Get-CimInstance Win32_Process -Filter "ProcessId=$($_.ParentProcessId)";
        '{0}|{1}|{2} {3}|{4}|{5}|{6}' -f $_.ProcessId, $_.Name, $_.ParentProcessId, ($(if ($p) { $p.Name } else { '(gone)' })), $_.ThreadCount, ([int]((Get-Date) - $_.CreationDate).TotalSeconds), $_.CommandLine }`;
    const lines = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', ask], { encoding: 'utf8' }).stdout.split(/\r?\n/).filter(Boolean);
    return pids.map(pid => {
        const [, name, parent, threads, age, cmd = ''] = lines.find(l => l.startsWith(pid + '|'))?.split('|') ?? [];
        const what = name ? `${name}, parent ${parent}, ${threads} threads, ${age} s old: ${cmd.length > 160 ? cmd.slice(0, 160) + '…' : cmd}` : 'gone by now';
        return `  ${pid}: ${what}\n${said(pid)}`;
    }).join('\n');
}

/**
 * Ends what a run left: how many it found, how long they took to go, and the ids of those set aside
 * as ending. One still listed `limit` ms after the first was found stops the whole run, saying what
 * each one still there is.
 *
 * One still listed at the limit after its kill failed is ending: killed, its last thread not yet
 * gone, and nothing ends it sooner. It is set aside instead of stopping the run, and the copy
 * remembers it while it is listed, so the next clearing does not wait on it again. It can take
 * nothing a next run needs: every port is one the system picks and every Chrome has a profile of
 * its own; only that profile stays held. Found 2026-11-13, a whole run stopped by Chrome's browser
 * process: 1 thread, 102 s old, the kill answering *no running instance*, gone later. Set aside at
 * once instead, the Chromes ending as they usually do were too, in 42 of 80 faults: the next run
 * started before their memory was given back, and the device ran short. `killer` is for the proof.
 */
export async function clearUp(copy, limit = clearLimit, killer = kill) {
    // Chrome may still be closing after its suite ended, by itself or here: it is ended too, at once.
    const began = Date.now(), answered = new Map(), ending = copy.ending ??= new Map(), aside = [];
    const listed = await running(copy);
    for (const pid of ending.keys()) if (!listed.includes(pid)) ending.delete(pid);
    const waited = async () => (await running(copy)).filter(pid => !ending.has(pid));
    const left = listed.filter(pid => !ending.has(pid));
    for (let now = left; now.length; now = await waited()) {
        if (Date.now() - began > limit) {
            const live = now.filter(pid => !answered.get(pid)?.failed);
            if (live.length) throw new Error(`still running ${seconds(Date.now() - began)} after a run:\n${describe(now, answered)}`);
            for (const pid of now) { ending.set(pid, answered.get(pid).said); aside.push(pid); }
            continue;
        }
        for (const pid of now) answered.set(pid, killer(pid));
        await new Promise(r => setTimeout(r, 300));
    }
    return { found: left.length, took: left.length ? Date.now() - began : 0, ending: aside };
}

/**
 * Ends a suite with what it started, its server and its Chrome with theirs, in one act; done once
 * taskkill is. Alone nothing is left then (10 runs of 10); with 4 runs at once 6 to 26 of
 * Chrome's processes still were, in each of 6 runs, asked 45 ms after: clearUp ends those.
 * Elsewhere than Windows only the suite itself, the rest left to clearUp.
 */
function endTree(child) {
    if (process.platform !== 'win32') { child.kill('SIGKILL'); return Promise.resolve(); }
    return new Promise(done => spawn('taskkill', ['/T', '/F', '/PID', String(child.pid)], { stdio: 'ignore' }).on('close', done).on('error', done));
}

/**
 * A copy's temp emptied after each of its runs, once clearUp has ended what used it. A suite ended at
 * its check never deletes its Chrome's profile (about 30 MB): a whole run kept 678 of them, and on
 * 2026-11-24 the disk was full and the run cut short. What a Chrome still ending holds stays, tried
 * again after the next run; discard deletes the rest.
 */
export function emptyTemp(temp) {
    for (const e of readdirSync(temp)) { try { rmSync(join(temp, e), { recursive: true, force: true }); } catch { /* held: tried again after the next run */ } }
}

/**
 * Runs a suite from the copy, as far as `limit` lets it and, given a `check`, only until that check
 * has failed: what it printed, how long it took, and what it left.
 */
export async function run(copy, suite, limit, check, clearing = clearLimit) {
    const { scratch, temp } = copy;
    const started = Date.now();
    const child = spawn(process.execPath, [join(scratch, inTests(suite))], { cwd: scratch, stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, TEMP: temp, TMP: temp, TMPDIR: temp } });
    let out = '', timedOut = false, ending, closed = false, stuck = false, giveUp;
    const ended = new Promise(r => { giveUp = r; child.on('close', () => { closed = true; r(); }); });
    // A suite still there 10 s after it was ended is waited for no longer: clearUp ends it, as all that names the copy.
    const end = () => endTree(child).then(() => setTimeout(() => { if (!closed) { stuck = true; giveUp(); } }, 10000));
    const hear = d => {
        out += d;
        if (check !== undefined && !ending && out.split(/\r?\n/).some(l => l.startsWith('FAIL  ' + check))) { clearTimeout(timer); ending = end(); }
    };
    child.stdout.on('data', hear);
    child.stderr.on('data', hear);
    const timer = setTimeout(() => { timedOut = true; ending ??= end(); }, limit);
    await ended;
    clearTimeout(timer);
    await ending;
    const lines = out.split(/\r?\n/).filter(l => l.trim());
    const finished = !timedOut && closing.test(lines.at(-1) ?? '');
    const failed = lines.filter(l => l.startsWith('FAIL  ')).map(l => l.slice(6));
    const passed = lines.filter(l => l.startsWith('ok    ')).map(l => l.slice(6));
    const took = Date.now() - started, cleared = await clearUp(copy, clearing);
    emptyTemp(temp);
    return { finished, failed, passed, lines, timedOut, stuck, took, left: cleared.found, cleared: cleared.took, ending: cleared.ending.length };
}

/** The Chrome the suites drive: the newest version folder beside its chrome.exe, '' when there is none. */
export function chromeVersion() {
    try {
        return readdirSync(dirname(chromePath)).filter(n => /^\d+(\.\d+){3}$/.test(n)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).at(-1) ?? '';
    } catch { return ''; }
}

/**
 * What names the files a pass ran over: every file of the copy's kit/ and checks/, by its path and
 * content, and this Node and Chrome: a pass under another Chrome is not the same pass.
 */
export function contentKey(scratch, chrome = chromeVersion()) {
    const hash = createHash('sha256').update(process.version).update(`\0${chrome}`);
    for (const top of ['kit', 'checks']) {
        for (const e of readdirSync(join(scratch, top), { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => join(e.parentPath, e.name)).sort()) {
            hash.update(`\0${relative(scratch, e)}\0`).update(readFileSync(e));
        }
    }
    return hash.digest('hex').slice(0, 32);
}

/**
 * A suite's clean pass in this copy. One that passed is kept in `store` under the content of kit/
 * and checks/, and over the same files it is not run again (`again` runs it): what passed and how
 * long it took are read from there. A pass that failed is never kept. The store is outside the
 * repository, on this device alone, and a pass kept over a month is dropped.
 */
export async function cleanPass(copy, suite, store, again = false) {
    const file = join(store, contentKey(copy.scratch) + '.json');
    const read = () => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return {}; } };
    const kept = again ? undefined : read()[suite];
    if (kept) return { ...kept, finished: true, failed: [], kept: true };
    const r = await run(copy, suite, 600000);
    if (r.finished && !r.failed.length) {
        mkdirSync(store, { recursive: true });
        for (const old of readdirSync(store)) if (Date.now() - statSync(join(store, old)).mtimeMs > 30 * 24 * 3600 * 1000) rmSync(join(store, old), { force: true });
        writeFileSync(file, JSON.stringify({ ...read(), [suite]: { took: r.took, passed: r.passed, on: new Date().toLocaleString('sv-SE').slice(0, 16) } }));
    }
    return r;
}

/**
 * Gives each copy the next of `jobs` until none are left; `job(copy, item)` runs alone in its copy.
 * Once a job has thrown no other is given out, and the jobs still going are waited for before the
 * first throw is passed on: the tool's way out (discard) never clears up under a run in flight.
 */
export async function share(copies, jobs, job) {
    let next = 0, threw;
    await Promise.all(copies.map(async copy => {
        try { while (!threw && next < jobs.length) await job(copy, jobs[next++]); } catch (e) { threw ??= { e }; }
    }));
    if (threw) throw threw.e;
}

/** A tool's last act, whatever went before: what the copies left is ended, and they are deleted. */
export async function discard(copies) {
    for (const copy of copies) {
        await clearUp(copy).catch(e => console.log(e.message));
        try { rmSync(copy.scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
        catch { console.log(`could not delete ${copy.scratch}${copy.ending?.size ? `, held by ${copy.ending.size} still ending` : ''}; delete it by hand`); }
    }
    lister.close();
}
