// Every kit suite in one command. Each run is from a scratch copy of kit/ and checks/ as they
// stand (runs.mjs), so the working files stay usable meanwhile, a suite that never ends is ended
// after ten minutes, and whatever a run left running is ended after it.
//
// Usage, from anywhere:
//   node kit/web/test/all.mjs                 every suite once
//   node kit/web/test/all.mjs <suite> ...     those suites
//   ... --times <n>                           each n times (1), round after round: whether a suite passes every time
//   ... --at-once <n>                         n runs at once (default half the logical cores; 1 for one after another)
// A line a run, as it ends; under one that did not pass, its failed checks, or its last lines when
// it gave no closing line. With --times, then a line a suite: how many of its runs passed, and the
// seconds of its shortest, middle and longest. A run that passed is kept as its suite's clean pass
// for faults.mjs, which does not run it again over the same files.
// Exit status 1 unless every run passed.

import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { atOnceOf, cleanPass, discard, keptPasses, makeCopy, repo, seconds, share } from './runs.mjs';

const args = process.argv.slice(2);
const atOnce = atOnceOf(args);
const timesAt = args.indexOf('--times');
const times = timesAt < 0 ? 1 : Number(args[timesAt + 1]);
if (!Number.isInteger(times) || times < 1) { console.log('--times takes a whole number, 1 or more'); process.exit(1); }
if (timesAt >= 0) args.splice(timesAt, 2);

const ending = '.test.mjs';
const there = readdirSync(join(repo, 'kit', 'web', 'test')).filter(f => f.endsWith(ending)).map(f => f.slice(0, -ending.length)).sort();
for (const a of args) if (!there.includes(a)) { console.log(`no suite called "${a}"; there are: ${there.join(', ')}`); process.exit(1); }
const suites = args.length ? there.filter(s => args.includes(s)) : there;
const jobs = [];
for (let t = 1; t <= times; t++) for (const suite of suites) jobs.push({ suite, t });

let bad = 0;
const copies = [];
const began = Date.now();
const took = new Map(suites.map(s => [s, []])), good = new Map(suites.map(s => [s, 0]));
const wide = Math.max(...suites.map(s => s.length));
try {
    for (let i = 0; i < Math.min(atOnce, jobs.length); i++) copies.push(makeCopy());
    await share(copies, jobs, async (copy, { suite, t }) => {
        const r = await cleanPass(copy, suite, keptPasses(), true);
        const passed = r.finished && !r.failed.length;
        took.get(suite).push(r.took);
        if (passed) good.set(suite, good.get(suite) + 1); else bad++;
        const said = [seconds(r.took).padStart(5), times > 1 ? `run ${t} of ${times}` : '', passed && r.passed.length ? `${r.passed.length} checks` : '',
            r.stuck ? 'still there 10 s after it was ended' : '', r.ending ? `${r.ending} left still ending past its kill, set aside` : ''].filter(Boolean).join(', ');
        const under = passed ? [] : r.finished ? r.failed.map(l => 'FAIL  ' + l.slice(0, 300))
            : [`it gave no closing line${r.timedOut ? ', out of time' : ''}; its last lines:`, ...r.lines.slice(-6).map(l => l.slice(0, 300))];
        console.log([`${passed ? 'ok     ' : 'FAILED '} ${suite.padEnd(wide)} ${said}`, ...under.map(l => '        ' + l)].join('\n'));
    });
    if (times > 1) {
        console.log('');
        for (const s of suites) {
            const ms = took.get(s).sort((a, b) => a - b);
            console.log(`${s.padEnd(wide)}  ${good.get(s)} of ${ms.length} passed, ${seconds(ms[0])} to ${seconds(ms.at(-1))}, the middle one ${seconds(ms[Math.floor(ms.length / 2)])}`);
        }
    }
    console.log(`\n${jobs.length} run${jobs.length === 1 ? '' : 's'}, ${bad ? `${bad} did not pass` : 'all passed'} (${seconds(Date.now() - began)}, ${copies.length} at once)`);
} catch (e) {
    console.log(String(e.stack ?? e));
    bad++;
} finally {
    await discard(copies);
}
process.exit(bad ? 1 : 0);
