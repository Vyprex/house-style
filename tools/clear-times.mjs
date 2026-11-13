// How long what a kit suite's run left takes to go once clearUp (kit/web/test/runs.mjs) ends it,
// with runs at once: the reading clearUp's limit is set from. Every suite, n times, each run given
// five minutes to clear; a line a run, then the times of those that left something, sorted.
//   node tools/clear-times.mjs [--times <n> (5)] [--at-once <n>]
// Exit status 1 when a run did not pass: its clearing is still counted.

import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { atOnceOf, discard, makeCopy, repo, run, seconds, share } from '../kit/web/test/runs.mjs';

const args = process.argv.slice(2);
const atOnce = atOnceOf(args);
const at = args.indexOf('--times');
const times = at < 0 ? 5 : Number(args[at + 1]);
const suites = readdirSync(join(repo, 'kit', 'web', 'test')).filter(f => f.endsWith('.test.mjs')).map(f => f.slice(0, -'.test.mjs'.length)).sort();
const jobs = [];
for (let t = 1; t <= times; t++) for (const s of suites) jobs.push(s);

const copies = [], cleared = [];
let bad = 0;
const began = Date.now();
try {
    for (let i = 0; i < Math.min(atOnce, jobs.length); i++) copies.push(makeCopy());
    await share(copies, jobs, async (copy, suite) => {
        const r = await run(copy, suite, 600000, undefined, 300000);
        if (!r.finished || r.failed.length) bad++;
        if (r.left) cleared.push(r.cleared);
        // The time is until only those still ending, past their kill, were left (runs.mjs, clearUp).
        console.log(`${suite.padEnd(14)} ${r.finished && !r.failed.length ? 'passed' : 'FAILED'}  left ${String(r.left).padStart(2)}, gone in ${r.cleared} ms${r.ending ? `, ${r.ending} still ending` : ''}`);
    });
    cleared.sort((a, b) => a - b);
    const at = q => cleared[Math.min(cleared.length - 1, Math.floor(q * cleared.length))];
    console.log(`\n${jobs.length} runs at ${copies.length} at once (${seconds(Date.now() - began)}); ${cleared.length} left something, gone in`
        + (cleared.length ? ` ${cleared[0]} ms to ${cleared.at(-1)} ms, the middle ${at(0.5)} ms, nine in ten within ${at(0.9)} ms` : ' no time'));
    console.log(`the longest: ${cleared.slice(-5).join(' ')} ms`);
} catch (e) {
    console.log(String(e.stack ?? e));
    bad++;
} finally {
    await discard(copies);
}
process.exit(bad ? 1 : 0);
