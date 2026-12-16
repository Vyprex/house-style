// Which of the gate's faults (--changed H8) were already run by name after the last change bearing on
// them. For each kit commit C since H8: G_C, what C's change alone bears on (g-<C>.txt, the gate's
// own --list at C); E_C, the faults new or edited in faults.mjs at C (run by name at C, as each
// commit's message says). A fault is needed unless it was in some E_C at or after the last C whose
// G_C holds it. Usage: node history.mjs <repo> <scratch> [<names to take out of a commit's G>...]
//   each extra argument: <commit>=<file of names>, those names not borne on by that commit after all;
//   or names=<file>: the needed faults' names written there, one a line, for faults.mjs to run by name.
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const [repo, scratch, ...rest] = process.argv.slice(2);
const namesTo = rest.find(o => o.startsWith('names='))?.slice('names='.length);
const outs = rest.filter(o => !o.startsWith('names='));
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const commits = git('log', '--reverse', '--format=%h', 'H8..HEAD', '--', 'kit', 'checks', 'tests').trim().split('\n');

function runSet(file) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    const end = lines.findIndex(l => / faults$/.test(l));
    if (end < 0) throw new Error(`${file}: no count line`);
    return new Set(lines.slice(0, end).map(l => l.match(/^(.*?)  \[[\w-]+\]  /)).filter(m => m && !m[1].startsWith('not run')).map(m => m[1]));
}
function entries(rev) {
    let text;
    try { text = git('show', `${rev}:kit/web/test/faults.mjs`); } catch { return new Map(); }
    const out = new Map();
    for (const line of text.split(/\r?\n/)) {
        const m = line.match(/\{ name: (['"`])((?:\\.|(?!\1).)*)\1/);
        if (m) out.set(m[2].replace(/\\(.)/g, '$1'), line.trim());
    }
    return out;
}

const gate = runSet(join(scratch, 'gate-list.txt'));
const takenOut = new Map(outs.map(o => { const [c, f] = o.split('='); return [c, new Set(readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean))]; }));
const G = new Map(), E = new Map();
for (const c of commits) {
    const f = join(scratch, `g-${c}.txt`);
    if (!existsSync(f)) throw new Error(`no list for ${c}`);
    const g = runSet(f), out = takenOut.get(c);
    const before = entries(`${c}^`), after = entries(c);
    E.set(c, new Set([...after].filter(([n, l]) => before.get(n) !== l).map(([n]) => n)));
    // A fault new or edited at C stays in its list: C's own change bears on it.
    if (out) for (const n of out) if (!E.get(c).has(n)) g.delete(n);
    G.set(c, g);
}

const needed = [], covered = [], nowhere = [];
const byLast = new Map();
for (const name of gate) {
    const at = commits.map((c, i) => [c, i]).filter(([c]) => G.get(c).has(name));
    if (!at.length) { nowhere.push(name); continue; }
    const [last, li] = at[at.length - 1];
    const ran = commits.findIndex((c, i) => i >= li && E.get(c).has(name));
    (ran >= 0 ? covered : needed).push(name);
    if (ran < 0) byLast.set(last, (byLast.get(last) ?? 0) + 1);
}
console.log(`gate ${gate.size}: run by name since the last change bearing on them ${covered.length}; needed ${needed.length}; in no commit's own list ${nowhere.length}`);
console.log('needed, by the commit that last bears on them:');
for (const c of commits) if (byLast.has(c)) console.log(`  ${c} ${byLast.get(c)}  (G ${G.get(c).size}, E ${E.get(c).size})  ${git('log', '-1', '--format=%s', c).trim()}`);
console.log('commits, G and E:');
for (const c of commits) console.log(`  ${c}  G ${G.get(c).size}  E ${E.get(c).size}`);
if (process.env.SHOW) for (const n of process.env.SHOW === 'nowhere' ? nowhere : needed) console.log(`- ${n}`);
if (namesTo) { writeFileSync(namesTo, needed.join('\n') + '\n'); console.log(`${needed.length} names written to ${namesTo}`); }
