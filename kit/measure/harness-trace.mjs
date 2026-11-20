// Whether a harness change can be traced to the faults it bears on (kit/web/test/trace.mjs), measured
// before harnessIn trusts it: where each fault's check is found; for each unit of each harness file,
// how many faults a change to it would rerun, by how far back a check reaches (its statement alone,
// since the page was last loaded, or everything before it); and, replayed over every commit that
// changed a harness file, what each way would have rerun against the whole run that each started.
// Approximate as fault-selection.mjs is: today's faults and test files stand for the old ones; only
// the harness file is read as it was at each commit, to name the units a change was in.
// Usage: node kit/measure/harness-trace.mjs [<a whole run's log>]   (seconds)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { changedUnits, checkAt, closure, loadersOf, reach, read } from '../web/test/trace.mjs';

const top = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = readFileSync(join(top, 'kit/web/test/faults.mjs'), 'utf8');
const cut = src.slice(0, src.indexOf('\nconst args = process.argv')).replace(/from '\.\/([\w.-]+)'/g, (_, f) => `from '${pathToFileURL(join(top, 'kit/web/test', f)).href}'`);
const scratch = mkdtempSync(join(tmpdir(), 'house-harness-trace-'));
writeFileSync(join(scratch, 'defs.mjs'), cut + '\nexport { faults, madeOf };\n');
const { faults, madeOf } = await import(pathToFileURL(join(scratch, 'defs.mjs')).href);
rmSync(scratch, { recursive: true, force: true });
const inTests = s => `kit/web/test/${s}.test.mjs`, shared = 'kit/web/test/suite.mjs';

const log = readFileSync(process.argv[2] ?? join(top, 'kit/measure/fault-run-h2.txt'), 'utf8').split(/\r?\n/);
const took = new Map();
for (const l of log) { const m = l.match(/^(?:as it should|WRONG)\s+(?:caught|not caught|missed|did not run|not planted)\s+(.+?) \((\d+) s\)/); if (m) took.set(m[1], +m[2]); }
const median = (a => a[a.length >> 1])([...took.values()].sort((x, y) => x - y));
const secs = list => list.reduce((t, f) => t + (took.get(f.name) ?? median), 0);
const wholeSecs = secs(faults);

const git = (...a) => { const r = spawnSync('git', ['-C', top, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`); return r.stdout; };
const show = (c, p) => { const r = spawnSync('git', ['-C', top, 'show', `${c}:${p}`], { encoding: 'utf8', maxBuffer: 1 << 28 }); return r.status === 0 ? r.stdout : null; };

const suites = [...new Set(faults.map(f => f.suite))];
const harnessOf = new Map(suites.map(s => [s, [...madeOf(s, top)].filter(f => !f.endsWith('.test.mjs') && f.endsWith('.mjs') && !f.endsWith('/order.mjs'))]));
const harnessFiles = [...new Set([...harnessOf.values()].flat())].sort();
const now = new Map([...harnessFiles, ...suites.map(inTests)].map(f => [f, read(readFileSync(join(top, f), 'utf8'), f.endsWith('.test.mjs'))]));
const sourcesOf = s => [now.get(inTests(s)), ...harnessOf.get(s).map(f => now.get(f))];
const loaders = new Map(suites.map(s => [s, loadersOf(sourcesOf(s))]));

// 1. Where each fault's check is found, and the statements it reaches by each way.
const ways = ['statement', 'sinceLoad', 'prefix'];
const found = { test: 0, shared: 0, none: [], several: 0 };
const reached = new Map(); // fault -> way -> Set of words
for (const f of faults) {
    const test = now.get(inTests(f.suite)), words = Object.fromEntries(ways.map(w => [w, new Set()]));
    const atTest = checkAt(test.plain, f.check);
    const atShared = atTest.length ? [] : checkAt(now.get(shared).plain, f.check);
    if (atTest.length) { found.test++; if (atTest.length > 1) found.several++; }
    else if (atShared.length) found.shared++;
    else found.none.push(`${f.name} [${f.suite}] "${f.check}"`);
    for (const way of ways) {
        // In the shared finish, or not found: the whole test file, and what finish names.
        if (atTest.length) { for (const at of atTest) for (const w of reach(test, at, way, loaders.get(f.suite)) ?? []) words[way].add(w); }
        else { for (const s of test.statements) for (const w of s.words) words[way].add(w); words[way].add('finish'); words[way].add('ok'); }
    }
    reached.set(f, words);
}
console.log(`${faults.length} faults over ${suites.length} suites; harness files: ${harnessFiles.join(', ')}`);
console.log(`checks found in their test file: ${found.test} (${found.several} at more than one place), in the shared finish: ${found.shared}, not found: ${found.none.length}${found.none.length ? '\n  ' + found.none.join('\n  ') : ''}`);

const rerun = (changedBySuite, way) => faults.filter(f => { const c = changedBySuite.get(f.suite); return c && [...reached.get(f)[way]].some(w => c.has(w)); });
const asNames = names => new Map(suites.map(s => [s, closure(sourcesOf(s), names)]));

// 2. Each unit of each harness file, changed alone.
console.log(`\nA unit changed alone: the faults rerun by each way (of ${faults.length}; the whole run ${Math.round(wholeSecs / 60)} min serial)`);
console.log('file                      unit                       statement  sinceLoad    prefix');
for (const file of harnessFiles) {
    const names = [...new Set(now.get(file).units.map(u => u.as))];
    for (const n of names) {
        const by = asNames([n]);
        const counts = ways.map(w => rerun(by, w).length);
        console.log(`${file.replace('kit/web/test/', '').padEnd(25)} ${n.slice(0, 26).padEnd(26)} ${counts.map(c => String(c).padStart(9)).join(' ')}`);
    }
}

// 3. Replayed: every commit that changed a harness file.
console.log('\nReplayed: each commit that changed a harness file; faults rerun and minutes serial, by each way, against the whole run');
console.log('commit   none  changed units                                     statement      sinceLoad       prefix');
const commits = git('log', '--first-parent', '--format=%H %P', '--', ...harnessFiles).trim().split('\n').map(l => l.split(' ')).filter(x => x[1]).reverse();
const totals = Object.fromEntries([...ways, 'whole'].map(w => [w, 0]));
for (const [c, p] of commits) {
    const files = git('diff', '--name-only', '--no-renames', p, c, '--', ...harnessFiles).trim().split('\n').filter(Boolean);
    const names = new Set(), none = [];
    for (const file of files) {
        const text = show(c, file);
        if (text === null) continue;
        const lines = new Set();
        for (const m of git('diff', '-U0', '--no-renames', p, c, '--', file).matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
            const start = +m[1], n = m[2] === undefined ? 1 : +m[2];
            if (n === 0) { lines.add(start); lines.add(start + 1); } else for (let i = start; i < start + n; i++) lines.add(i);
        }
        const isNew = show(p, file) === null;
        const r = changedUnits(read(text), isNew ? null : lines);
        for (const n of r.names) names.add(n);
        for (const l of r.none) none.push(`${file.split('/').pop()}:${l}`);
    }
    const by = asNames([...names]);
    const cells = ways.map(w => { if (none.length) { totals[w] += wholeSecs; return 'whole'.padStart(14); } const l = rerun(by, w); totals[w] += secs(l); return `${String(l.length).padStart(4)} ${(secs(l) / 60).toFixed(0).padStart(4)} min`.padStart(14); });
    totals.whole += wholeSecs;
    const what = [...names].join(',').slice(0, 48);
    console.log(`${c.slice(0, 7)}  ${String(none.length).padStart(4)}  ${what.padEnd(48)} ${cells.join(' ')}${none.length ? '   ' + none.slice(0, 4).join(' ') : ''}`);
}
console.log(`\n${commits.length} commits; minutes serial in all: ${Object.entries(totals).map(([k, v]) => `${k} ${Math.round(v / 60)}`).join(', ')}`);
