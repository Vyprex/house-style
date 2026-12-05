// A fault run of minutes or more (the gate, a suite's faults, a whole run the owner asked for):
// started so that it goes on once the session that started it has ended, with all it prints in faults-run.txt at the repository's top. No session
// waits for it; the next one reads the file, whose last lines are the run's count ("… all as they
// should be" or how many were not) and then the house's closing sentinel, `run ended: exit <code>`
// (DEVELOPMENT.windows.md), which a watch polls for: without it the run is still going or was cut
// short; with it and no count, faults.mjs ended early. It writes what it found where it belongs
// and deletes the file. The sentinel is written by the shell that ran faults.mjs, once it exits
// (12-05: the file once ended at the count, and a watch for the sentinel never ended).
//   node tools/faults-detached.mjs [what faults.mjs takes: names, --changed <rev>, --whole <why>, --fresh, --at-once <n>]
// It will not start over a faults-run.txt that is still there, nor a run faults.mjs refuses (asked with --list
// first, which says the count).
//
// On Windows the run is given a hidden console of its own (Start-Process -WindowStyle Hidden, through
// cmd for the one file), which everything it starts shares. Started detached by Node instead, it had
// no console at all, and every node, git, taskkill and powershell it started opened a window of its
// own (2026-11-12), any of which, closed, would have ended a run.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, openSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(repo, 'faults-run.txt');
const faults = join(repo, 'kit', 'web', 'test', 'faults.mjs');
const args = process.argv.slice(2);
if (existsSync(out)) { console.log('faults-run.txt is there: read it and delete it, or a run is still writing it'); process.exit(1); }
// What faults.mjs would refuse (a whole run not due, a name it has no fault for) is refused here, not
// minutes later in the file; its count is said, for the session to say before it waits.
const listed = spawnSync(process.execPath, [faults, ...args, '--list'], { cwd: repo, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
const said = `${listed.stdout ?? ''}${listed.stderr ?? ''}`.trim().split('\n');
if (listed.status !== 0) { console.log(`not started: ${said.at(-1) ?? String(listed.error)}`); process.exit(1); }
console.log(said.filter(l => /^(--changed: |a whole run |\d+ faults$)/.test(l)).join('\n'));

if (process.platform === 'win32') {
    if (args.some(a => /["%^&|<>!]/.test(a))) { console.log('an argument holds a character cmd would read: " % ^ & | < > !'); process.exit(1); }
    // The exit code read late (/v:on, !ERRORLEVEL!): %ERRORLEVEL% is read as the line is, before the run.
    const line = `/d /v:on /s /c ""${process.execPath}" "${faults}" ${args.map(a => `"${a}"`).join(' ')} > "${out}" 2>&1 & >> "${out}" echo run ended: exit !ERRORLEVEL!"`;
    const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command',
        'Start-Process -FilePath $env:ComSpec -ArgumentList $env:HK_LINE -WorkingDirectory $env:HK_REPO -WindowStyle Hidden -PassThru | ForEach-Object Id'],
        { env: { ...process.env, HK_LINE: line, HK_REPO: repo }, encoding: 'utf8', windowsHide: true });
    const pid = r.stdout.trim();
    if (r.status !== 0 || !/^\d+$/.test(pid)) { console.log(`not started: ${(r.stderr || r.stdout || String(r.error)).trim()}`); process.exit(1); }
    console.log(`started as process ${pid} (cmd, the run under it); its lines go to faults-run.txt`);
} else {
    const to = openSync(out, 'w');
    const run = spawn('sh', ['-c', '"$0" "$@"; echo "run ended: exit $?"', process.execPath, faults, ...args], { cwd: repo, detached: true, stdio: ['ignore', to, to] });
    run.unref();
    console.log(`started as process ${run.pid}; its lines go to faults-run.txt`);
}
