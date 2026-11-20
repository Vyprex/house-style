// Which faults each way of choosing them would have rerun before each commit that touched kit/ or
// checks/, and for how long: each fault timed by a whole run's log (fault-run-h2.txt beside this),
// only the faults that existed at each commit counted. Ways: now, every fault planted in a changed
// file and of a suite one is part of (the selection before touchedBy's lines); w15, block and none,
// new or edited faults, a changed test file's checks from its first changed line on and a changed
// harness's suites, with a kit fault rerun when a changed line is within 15 lines, in its rule or
// function, or never; simple and simpleBlock, a changed test file's suite whole (touchedBy before the
// gate); gate, new or edited faults, a kit fault in a changed rule or function and those planted in a
// changed test file (touchedBy as built); gateHarness, gate and every fault when a harness changed
// (harnessIn), as the whole run that starts, detached.
// Approximate: today's madeOf and check names stand for the old ones; a check not found, the whole suite.
// Usage: node kit/measure/fault-selection.mjs [<a whole run's log>]   (about 3 minutes)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const top = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

// Today's faults and madeOf, from faults.mjs cut before its main code.
const src = readFileSync(join(top, 'kit/web/test/faults.mjs'), 'utf8');
const cut = src.slice(0, src.indexOf('\nconst args = process.argv'))
    .replace(/from '\.\/([\w.-]+)'/g, (_, f) => `from '${pathToFileURL(join(top, 'kit/web/test', f)).href}'`);
const scratch = mkdtempSync(join(tmpdir(), 'house-fault-selection-'));
const defs = join(scratch, 'faults-defs.mjs');
writeFileSync(defs, cut + '\nexport { faults, madeOf, harnessIn };\n');
const { faults, madeOf, harnessIn } = await import(pathToFileURL(defs).href);
rmSync(scratch, { recursive: true, force: true });
const inTests = s => `kit/web/test/${s}.test.mjs`;
const shared = 'kit/web/test/suite.mjs';

// Seconds per fault and per clean pass, from the H2 run.
const log = readFileSync(process.argv[2] ?? join(top, 'kit/measure/fault-run-h2.txt'), 'utf8').split(/\r?\n/);
const took = new Map(), clean = new Map();
for (const l of log) {
    let m = l.match(/^(?:as it should|WRONG)\s+(?:caught|not caught|missed|did not run|not planted)\s+(.+?) \((\d+) s\)/);
    if (m) { took.set(m[1], +m[2]); continue; }
    m = l.match(/^clean\s+(\S+) \((?:kept from [^,]+, )?(\d+) s/);
    if (m) clean.set(m[1], +m[2]);
}
const wall = +log.findLast(l => /caught.*\(\d+ s, \d+ at once\)/.test(l)).match(/\((\d+) s,/)[1];
const missing = faults.filter(f => !took.has(f.name)).map(f => f.name);
const median = (a => a[a.length >> 1])([...took.values()].sort((x, y) => x - y));
const secs = f => took.get(f.name) ?? median;

const git = (...a) => {
    const r = spawnSync('git', ['-C', top, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
    return r.stdout;
};
const show = (c, p) => { const r = spawnSync('git', ['-C', top, 'show', `${c}:${p}`], { encoding: 'utf8', maxBuffer: 1 << 28 }); return r.status === 0 ? r.stdout : null; };
/** Changed lines in the new version of `file` (a pure deletion marks the lines either side). */
const linesCache = new Map();
const changedLines = (p, c, file) => {
    const key = `${c} ${file}`;
    if (!linesCache.has(key)) linesCache.set(key, changedLinesUncached(p, c, file));
    return linesCache.get(key);
};
const changedLinesUncached = (p, c, file) => {
    const out = new Set();
    for (const m of git('diff', '-U0', '--no-renames', p, c, '--', file).matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
        const start = +m[1], n = m[2] === undefined ? 1 : +m[2];
        if (n === 0) { out.add(start); out.add(start + 1); } else for (let i = start; i < start + n; i++) out.add(i);
    }
    return out;
};
const starts = new Map();
const lineAt = (text, i) => {
    let s = starts.get(text);
    if (!s) { s = [0]; for (let k = text.indexOf('\n'); k >= 0; k = text.indexOf('\n', k + 1)) s.push(k + 1); starts.set(text, s); }
    let lo = 0, hi = s.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (s[mid] <= i) lo = mid; else hi = mid - 1; }
    return lo + 1;
};
const braceCache = new Map();
const jsBracesCached = t => { let b = braceCache.get(t); if (!b) braceCache.set(t, b = jsBraces(t)); return b; };

/** Brace pairs in JS, skipping strings, template text and comments: [open, close] char indices. */
function jsBraces(t) {
    const pairs = [], stack = [];
    for (let i = 0; i < t.length; i++) {
        const ch = t[i];
        if (ch === '/' && t[i + 1] === '/') { i = t.indexOf('\n', i); if (i < 0) break; continue; }
        if (ch === '/' && t[i + 1] === '*') { i = t.indexOf('*/', i + 2) + 1; if (i <= 0) break; continue; }
        if (ch === "'" || ch === '"') { for (i++; i < t.length && t[i] !== ch && t[i] !== '\n'; i++) if (t[i] === '\\') i++; continue; }
        if (ch === '`') { for (i++; i < t.length && t[i] !== '`'; i++) if (t[i] === '\\') i++; continue; }
        if (ch === '{') stack.push(i);
        else if (ch === '}' && stack.length) pairs.push([stack.pop(), i]);
    }
    return pairs;
}
/** The line span of the block a fault is planted in: a CSS rule, or the innermost JS function (else top-level statement). */
function blockOf(text, file, at, len) {
    if (file.endsWith('.css')) {
        const start = Math.max(text.lastIndexOf('}', at - 1), 0);
        let end = text.indexOf('}', at + len - 1); if (end < 0) end = text.length;
        return [lineAt(text, start), lineAt(text, end)];
    }
    const enclosing = jsBracesCached(text).filter(([o, c]) => o < at && c >= at + len).sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]));
    const fnHead = /function\b|=>\s*$|^\s*(async\s+)?[\w$]+\s*\([^)]*\)\s*$/;
    for (const [o, c] of enclosing) {
        const head = text.slice(text.lastIndexOf('\n', o) + 1, o);
        if (fnHead.test(head)) return [lineAt(text, o), lineAt(text, c)];
    }
    const outer = enclosing.at(-1);
    return outer ? [lineAt(text, outer[0]), lineAt(text, outer[1])] : [lineAt(text, at), lineAt(text, at + len)];
}

/** Where a check is written in a suite's source: its line, 'shared', or null when not found. */
function checkLine(text, check) {
    const plain = text.replace(/\\(['"`])/g, '$1');
    for (let k = check.length; k >= Math.min(12, check.length); k--) {
        const i = plain.indexOf(check.slice(0, k));
        if (i >= 0 && (k === check.length || /[\s:,]/.test(check[k]))) return lineAt(plain, i);
    }
    return null;
}
/** Whether a line of a test file lies in a function defined at its top level (a shared function). */
function inSharedFunction(text, line) {
    for (const [o, c] of jsBracesCached(text)) {
        const head = text.slice(text.lastIndexOf('\n', o) + 1, o);
        if (/^(export\s+)?(async\s+)?function\b|^(export\s+)?const\s+[\w$]+\s*=\s*(async\s+)?(\([^)]*\)|[\w$]+)\s*=>\s*$/.test(head)
            && lineAt(text, o) <= line && line <= lineAt(text, c)) return true;
    }
    return false;
}

const suites = [...new Set(faults.map(f => f.suite))];
const made = new Map(suites.map(s => [s, madeOf(s, top)]));
const commits = git('log', '--first-parent', '--format=%H %P', '--', 'kit/', 'checks/').trim().split('\n').map(l => l.split(' ')).filter(x => x[1]).reverse();

const rows = [];
let unfoundChecks = 0;
const allFaults = faults;
for (const [c, p] of commits) {
    const files = git('diff', '--name-only', '--no-renames', p, c).trim().split('\n').filter(Boolean);
    const changed = new Set(files);
    // Only the faults that existed at this commit (their name written in its faults.mjs).
    const defsAt = show(c, 'kit/web/test/faults.mjs') ?? '';
    const faults = allFaults.filter(f => defsAt.includes(`name: '${f.name.replace(/'/g, "\\'")}'`) || defsAt.includes(`name: "${f.name}"`));
    // Today's --changed.
    const touchedSuites = new Set(suites.filter(s => [...made.get(s)].some(f => changed.has(f))));
    const now = faults.filter(f => changed.has(f.file) || touchedSuites.has(f.suite));

    // (2a) new or edited faults: their names on added lines of faults.mjs.
    const added = new Set();
    if (changed.has('kit/web/test/faults.mjs'))
        for (const m of git('diff', '-U0', p, c, '--', 'kit/web/test/faults.mjs').matchAll(/^\+.*?\{ name: '((?:[^'\\]|\\.)*)'/gm)) added.add(m[1].replace(/\\'/g, "'"));
    const a = faults.filter(f => added.has(f.name));
    const unknownNew = [...added].filter(n => !allFaults.some(f => f.name === n)).length;

    // (2d) a suite's harness changed (a file it is made of, other than its own test file).
    const harness = new Set(suites.filter(s => [...made.get(s)].some(f => f !== inTests(s) && changed.has(f))));
    const d = faults.filter(f => harness.has(f.suite));

    // (2c) a suite's own test file changed: checks from the first changed line on; a shared function, the whole suite.
    const c2 = [];
    for (const s of suites) {
        if (!changed.has(inTests(s))) continue;
        const text = show(c, inTests(s)); if (text === null) continue;
        const lines = [...changedLines(p, c, inTests(s))].sort((x, y) => x - y);
        if (!lines.length) continue;
        const whole = lines.some(l => inSharedFunction(text, l));
        for (const f of faults.filter(f => f.suite === s)) {
            if (whole) { c2.push(f); continue; }
            const at = checkLine(text, f.check);
            if (at === null) { if (checkLine(show(c, shared) ?? '', f.check) !== null) c2.push(f); else { unfoundChecks++; c2.push(f); } continue; }
            if (at >= lines[0]) c2.push(f);
        }
    }

    // (2b) a kit file a fault is planted in changed near it: three ways.
    const b15 = [], bBlock = [];
    for (const f of faults) {
        if (!changed.has(f.file) || f.file.startsWith('kit/web/test/') || f.file.startsWith('checks/')) continue;
        const text = show(c, f.file); if (text === null) continue;
        const at = text.indexOf(f.text); if (at < 0) continue; // not in the file yet: no fault to rerun
        const lines = changedLines(p, c, f.file);
        const fl = lineAt(text, at);
        if ([...lines].some(l => Math.abs(l - fl) <= 15)) b15.push(f);
        const [lo, hi] = blockOf(text, f.file, at, f.text.length);
        if ([...lines].some(l => l >= lo && l <= hi)) bBlock.push(f);
    }

    const set = (...parts) => [...new Set(parts.flat())];
    const sum = list => list.reduce((t, f) => t + secs(f), 0) + [...new Set(list.map(f => f.suite))].reduce((t, s) => t + (clean.get(s) ?? 0), 0);
    const pick = { now, w15: set(a, b15, c2, d), block: set(a, bBlock, c2, d), none: set(a, c2, d), simple: set(a, faults.filter(f => changed.has(inTests(f.suite))), d), simpleBlock: set(a, bBlock, faults.filter(f => changed.has(inTests(f.suite))), d) };
    pick.gate = set(a, bBlock, faults.filter(f => changed.has(f.file) && /^(kit\/web\/test|checks)\//.test(f.file)));
    pick.gateHarness = harnessIn(files, faults, top).files.length ? faults : pick.gate;
    rows.push({ c: c.slice(0, 7), files: files.length, existed: faults.length, unknownNew, parts: { a: a.length, b15: b15.length, block: bBlock.length, c: c2.length, d: d.length, dFiles: files.filter(f => [...made.values()].some(m => m.has(f)) && !f.endsWith('.test.mjs')) }, ...Object.fromEntries(Object.entries(pick).map(([k, v]) => [k, { n: v.length, s: sum(v) }])) });
}

const factor = wall / ([...took.values()].reduce((x, y) => x + y, 0) + [...clean.values()].reduce((x, y) => x + y, 0));
const had = rows.filter(r => r.existed);
const q = (k, field) => { const v = had.map(r => r[k][field]).sort((x, y) => x - y); return { med: v[v.length >> 1], p75: v[Math.floor(v.length * 0.75)], p90: v[Math.floor(v.length * 0.9)], max: v.at(-1), total: v.reduce((x, y) => x + y, 0), zero: v.filter(x => x === 0).length }; };
console.log(`${had.length} of ${rows.length} commits touching kit/ or checks/ had faults; ${faults.length} faults, ${missing.length} without a time (median ${median} s used)`);
console.log(`wall/serial factor of the run: ${factor.toFixed(3)}; checks not found in an old test file (counted whole): ${unfoundChecks}`);
console.log('way          faults: median p75 p90 max | minutes, as the run went: median p75 p90 max total | commits with none');
for (const k of ['now', 'w15', 'block', 'none', 'simple', 'simpleBlock', 'gate', 'gateHarness']) {
    const n = q(k, 'n'), s = q(k, 's'), m = x => (x * factor / 60).toFixed(1);
    console.log(`${k.padEnd(11)}  ${[n.med, n.p75, n.p90, n.max].map(x => String(x).padStart(4)).join(' ')}  |  ${[s.med, s.p75, s.p90, s.max, s.total].map(m).map(x => x.padStart(6)).join(' ')}  |  ${n.zero}`);
}
