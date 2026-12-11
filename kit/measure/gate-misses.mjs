// The faults past gates (and suites' own fault runs) missed, put through today's gate as the change they
// were missed on stood: which of its ways picks each. A missed fault is a check that could not fail, the
// gate's finding; a way of choosing that would have left one out loses what the gate is for.
// The ways (faults.mjs --changed): new or edited in faults.mjs; planted in a changed test file, or in the
// rule or function of a changed kit line (touchedBy); through a changed harness function (harnessIn); by
// a check its test file changed (checksIn), as it is, the check reaching back to its page's load, and
// narrow, the check's own statement alone (with the values it reads and where its function is called).
// The question (12-11): does any miss need the reach back to the page's load, or does narrow pick each?
// Each change is checked out as it stood (a worktree at its last commit, given as `end`), and its own
// faults.mjs gives the faults; today's faults.mjs and trace.mjs choose among them. Where the commit
// carrying the gate's numbers also mended the check, its test file's change is in the diff, and a pick
// by the check alone is marked as resting on the mend.
// Approximate: today's choosing, not the one that ran then; misses never named in a commit (kit.html's
// rework, 11-27, five; 5b1b289, two) and faults dropped before their commit are left out.
// Usage: node kit/measure/gate-misses.mjs   (a minute or two)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const top = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

// Each miss: the fault's name at `end`, the commit the gated change started from, the last commit of the
// change, and whether `end` also holds the check's mend.
const misses = [
    { name: 'themes drawn again for the same', base: 'e85318f', end: 'd50a805~1', gate: 'd50a805' },
    { name: "state line's gap by a sibling :has", base: 'dcf189d', end: 'e85318f', gate: 'e85318f', mended: true },
    { name: 'lifted name grows', base: 'dcf189d', end: 'e85318f', gate: 'e85318f', mended: true },
    { name: 'a part found leaves the popup open', base: '838cb16~1', end: '040fb47', gate: '543680d' },
    { name: 'handle column kept with no handle', base: 'e9df70c', end: '793b235~1', gate: '793b235' },
    { name: 'state line by the heading on one line', base: 'bedf434~1', end: 'bedf434', gate: 'bedf434', mended: true },
    { name: 'a place never reached held for ever', base: '9a62503~1', end: '9a62503', gate: '9a62503 (places\' faults)', mended: true },
    { name: 'a parts group off its time', base: 'e9ba049~1', end: 'e9ba049', gate: 'e9ba049', mended: true },
    { name: 'control moves under the pointer', base: '90e8778~1', end: '90e8778', gate: '49bc8ef', mended: true },
    { name: 'layer count at the end', base: '2fb8f8e~1', end: '2fb8f8e', gate: 'fafafc4', mended: true },
    { name: 'marker chosen clears slowly', base: 'c89cf68~1', end: 'c89cf68', gate: '86ee80d', mended: true },
    { name: 'found down past the last out of sight', base: '62c9200~1', end: '62c9200', gate: '62c9200', mended: true },
    { name: 'found typing keeps the choice', base: '6e27e54~1', end: '6e27e54', gate: '6e27e54', mended: true },
    { name: 'shell every way at once', base: '59e5270~1', end: '59e5270', gate: 'de0e7de (59e5270)' },
    { name: 'own answer name never shrinks', base: 'dd84d36~1', end: 'dd84d36', gate: 'dd84d36', mended: true },
];

const git = (...a) => {
    const r = spawnSync('git', ['-C', top, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
    return r.stdout;
};
const cutAt = text => {
    const end = text.indexOf('\nconst args = process.argv');
    if (end < 0) throw new Error('no main code to cut at');
    return text.slice(0, end);
};

// Today's choosing, cut before faults.mjs's main code; and the same with checksIn's reach narrowed.
const scratch = mkdtempSync(join(tmpdir(), 'house-gate-misses-'));
const today = cutAt(readFileSync(join(top, 'kit/web/test/faults.mjs'), 'utf8'))
    .replace(/^(import [^'\n]* from )'\.\/([\w.-]+)'/gm, (_, at, f) => `${at}'${pathToFileURL(join(top, 'kit/web/test', f)).href}'`);
const wide = /reach\(test, a, 'sinceLoad', loaders\);(?=\r?\n)/g;
if (today.match(wide)?.length !== 1) throw new Error("checksIn's reach is not where this looks for it");
const exported = '\nexport { touchedBy, harnessIn, checksIn, changedFiles, changedLines, textAt };\n';
writeFileSync(join(scratch, 'wide.mjs'), today + exported);
writeFileSync(join(scratch, 'narrow.mjs'), today.replace(wide, () => "reach(test, a, 'statement', loaders);") + exported);
const T = await import(pathToFileURL(join(scratch, 'wide.mjs')).href);
const narrowChecksIn = (await import(pathToFileURL(join(scratch, 'narrow.mjs')).href)).checksIn;

/** The faults a faults.mjs text makes, imported beside the tree's own runs.mjs and trace.mjs. */
let n = 0;
async function faultsOf(text, tree) {
    const file = join(tree, 'kit/web/test', `gate-misses-${n++}.mjs`);
    writeFileSync(file, cutAt(text) + '\nexport { faults };\n');
    try { return (await import(pathToFileURL(file).href)).faults; } finally { rmSync(file, { force: true }); }
}

const rows = [];
for (const m of misses) {
    const tree = join(scratch, `tree-${rows.length}`);
    git('worktree', 'add', '--detach', '--quiet', tree, m.end);
    try {
        const base = git('rev-parse', '--verify', `${m.base}^{commit}`).trim();
        const list = await faultsOf(readFileSync(join(tree, 'kit/web/test/faults.mjs'), 'utf8'), tree);
        const f = list.find(x => x.name === m.name);
        if (!f) { rows.push({ ...m, said: `no fault so named at ${m.end}` }); continue; }
        let was;
        try { was = new Map((await faultsOf(git('show', `${base}:kit/web/test/faults.mjs`), tree)).map(x => [x.name, JSON.stringify(x)])); } catch { was = null; }
        const files = T.changedFiles(tree, base), linesOf = x => T.changedLines(tree, x, base), wasOf = x => T.textAt(tree, base, x);
        const edited = !files.includes('kit/web/test/faults.mjs') ? [] : was ? list.filter(x => was.get(x.name) !== JSON.stringify(x)) : list;
        const ways = [];
        if (edited.includes(f)) ways.push(was ? (was.has(f.name) ? 'edited' : 'new') : 'edited (faults.mjs at the start unread)');
        else if (T.touchedBy(files, [f], tree, linesOf).length) ways.push(/^(kit\/web\/test|checks)\//.test(f.file) ? 'in a changed test file' : 'by a changed kit line');
        if (T.harnessIn(files, list, tree, linesOf).faults.includes(f)) ways.push('through the harness');
        const narrow = narrowChecksIn(files, [f], tree, linesOf, wasOf).length > 0;
        const sinceLoad = T.checksIn(files, [f], tree, linesOf, wasOf).length > 0;
        if (narrow) ways.push('by its check (narrow)');
        else if (sinceLoad) ways.push('by its check, only back to the load');
        const other = ways.some(w => !w.startsWith('by its check'));
        const needs = !other && !narrow && sinceLoad;
        rows.push({ ...m, suite: f.suite, ways, needs, onMend: !other && narrow && m.mended, said: ways.join(', ') || 'by no way' });
    } finally {
        git('worktree', 'remove', '--force', tree);
    }
}
rmSync(scratch, { recursive: true, force: true });

for (const r of rows) console.log(`${r.needs ? 'NEEDS THE LOAD' : r.onMend ? 'on the mend   ' : '              '}  ${r.name} [${r.suite ?? '?'}], gate ${r.gate}: ${r.said}`);
const named = rows.filter(r => r.ways);
console.log(`${rows.length} misses, ${named.length} found as named; picked by another way than a check: ${named.filter(r => r.ways.some(w => !w.startsWith('by its check'))).length}; by their check alone, narrow: ${named.filter(r => r.ways.length === 1 && r.ways[0] === 'by its check (narrow)').length} (${rows.filter(r => r.onMend).length} on the mend); only back to the load: ${rows.filter(r => r.needs).length}; by no way: ${named.filter(r => !r.ways.length).length}`);
