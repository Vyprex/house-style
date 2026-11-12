// A whole fault run as a session's last act: started so that it goes on once the session that
// started it has ended, with all it prints in faults-run.txt at the repository's top. No session
// waits for it; the next one reads the file, whose last line is the run's count ("… all as they
// should be" or how many were not; without that line the run was cut short), writes what it found
// where it belongs and deletes the file.
//   node tools/faults-detached.mjs [what faults.mjs takes: names, --changed, --fresh, --at-once <n>]
// It will not start over a faults-run.txt that is still there.

import { spawn } from 'node:child_process';
import { existsSync, openSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(repo, 'faults-run.txt');
if (existsSync(out)) { console.log('faults-run.txt is there: read it and delete it, or a run is still writing it'); process.exit(1); }
const to = openSync(out, 'w');
const run = spawn(process.execPath, [join(repo, 'kit', 'web', 'test', 'faults.mjs'), ...process.argv.slice(2)], { cwd: repo, detached: true, windowsHide: true, stdio: ['ignore', to, to] });
run.unref();
console.log(`started as process ${run.pid}; its lines go to faults-run.txt`);
