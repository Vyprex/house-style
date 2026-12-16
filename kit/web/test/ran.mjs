// The run record: for each fault, the tree of kit/ and checks/ it was last caught on, kept in
// faults-ran.json at the repository's top, one fault a line, and committed with the work. faults.mjs
// writes it after a run, each fault caught under the tree the run's copies were made of; the gate
// (faults.mjs --changed <tag>) starts each fault from the commit holding its tree, when one since the
// tag does, and keeps it only where the change from there bears on it (the owner left it to Claude,
// 12-16). The record is exact by its tree: house-style's pre-commit (`node kit/web/test/ran.mjs
// --staged`) refuses an entry new in the commit whose tree is not the one the commit holds in kit/
// and checks/, so a fault caught on files edited since is never taken as caught on those committed.
//
// The tree is what git would make of kit/ and checks/ alone: their two trees in one, by `git mktree`,
// for the working files through a temporary index (tracked, new and deleted files, ignored ones not),
// for a commit from its own. It lives outside kit/ and checks/, which it names, so writing it changes
// no tree.
//
// Usage: node kit/web/test/ran.mjs --staged   whether the commit's new entries hold its tree (pre-commit)
//        node kit/web/test/ran.mjs --drop      the entries new since HEAD on another tree than the working
//                                              files' put back as HEAD has them, said

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const recordFile = 'faults-ran.json';

function git(top, args, { env, input } = {}) {
    const r = spawnSync('git', ['-C', top, ...args], { encoding: 'utf8', input, maxBuffer: 1 << 26, env: env ? { ...process.env, ...env } : process.env });
    if (r.status !== 0) throw new Error(`git ${args[0]} did not run: ${(r.stderr ?? '').trim() || r.error?.message}`);
    return r.stdout.trim();
}

/** kit/ and checks/ of a tree-ish, as one tree: '' where it holds neither. */
export function treeOf(top, treeish) {
    const entries = git(top, ['ls-tree', treeish, '--', 'kit', 'checks']);
    return entries ? git(top, ['mktree'], { input: entries + '\n' }) : '';
}

/** kit/ and checks/ as they are in the working files, as one tree: what a run's copies are made of. */
export function treeNow(top) {
    const dir = mkdtempSync(join(tmpdir(), 'house-ran-'));
    try {
        const env = { GIT_INDEX_FILE: join(dir, 'index') };
        if (spawnSync('git', ['-C', top, 'rev-parse', '--verify', '--quiet', 'HEAD']).status === 0) git(top, ['read-tree', 'HEAD'], { env });
        git(top, ['add', '-A', '--', 'kit', 'checks'], { env });
        return treeOf(top, git(top, ['write-tree'], { env }));
    } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** The record as text holds it: a fault's name to [tree, day]; {} for none. */
export function parse(text) {
    if (!text?.trim()) return {};
    const r = JSON.parse(text);
    for (const [name, v] of Object.entries(r)) {
        if (!Array.isArray(v) || !/^[0-9a-f]{40,64}$/.test(v[0] ?? '')) throw new Error(`${recordFile}: "${name}" holds no tree`);
    }
    return r;
}
const shown = (top, rev) => { const r = spawnSync('git', ['-C', top, 'show', `${rev}:${recordFile}`], { encoding: 'utf8', maxBuffer: 1 << 26 }); return r.status === 0 ? r.stdout : ''; };
export const recordAt = (top, rev) => parse(shown(top, rev));
export function recordNow(top) { try { return parse(readFileSync(join(top, recordFile), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return {}; throw e; } }
const text = r => '{\n' + Object.keys(r).sort().map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(r[k])}`).join(',\n') + '\n}\n';

/** Each fault of `endings` ([name, verdict]) that was caught written down under `tree`, today: how many. */
export function record(top, tree, endings, day = new Date().toLocaleString('sv-SE').slice(0, 10)) {
    const caught = endings.filter(([, v]) => v === 'caught').map(([n]) => n);
    if (!caught.length) return 0;
    const r = recordNow(top);
    for (const n of caught) r[n] = [tree, day];
    writeFileSync(join(top, recordFile), text(r));
    return caught.length;
}

/** The entries of `now` not as `was` has them. */
const fresh = (now, was) => Object.keys(now).filter(n => JSON.stringify(now[n]) !== JSON.stringify(was[n]));

/**
 * What refuses the record staged, or '': each entry new since HEAD on another tree than the one the
 * commit holds in kit/ and checks/ (the index's), named.
 */
export function stagedRefused(top) {
    let now;
    try { now = parse(shown(top, '')); } catch (e) { return e.message; }
    const tree = treeOf(top, git(top, ['write-tree']));
    const off = fresh(now, recordAt(top, 'HEAD')).filter(n => now[n][0] !== tree);
    return off.length ? `${off.length} entr${off.length === 1 ? 'y' : 'ies'} new in the commit caught on other files than it holds in kit/ and checks/: ${off.slice(0, 5).join(', ')}${off.length > 5 ? ', …' : ''}` : '';
}

/** The entries new since HEAD on another tree than the working files' put back as HEAD has them: their names. */
export function drop(top) {
    const now = recordNow(top), was = recordAt(top, 'HEAD'), tree = treeNow(top);
    const off = fresh(now, was).filter(n => now[n][0] !== tree);
    for (const n of off) { if (was[n]) now[n] = was[n]; else delete now[n]; }
    if (off.length) writeFileSync(join(top, recordFile), text(now));
    return off;
}

/**
 * Where each fault's change starts, for the gate from `base` (a commit, HEAD or before it): the latest
 * commit after `base` up to HEAD whose kit/ and checks/ are the tree the record holds for it, the record
 * as it is on disk; `base` for a fault it does not hold, or whose tree no such commit holds (caught on
 * files never committed, or only before `base`). A map of name to commit, the record's alone.
 */
export function startsSince(top, base) {
    const r = recordNow(top), at = new Map();
    const commits = git(top, ['rev-list', `${base}..HEAD`]).split('\n').filter(Boolean);
    const wanted = new Set(Object.values(r).map(v => v[0]));
    for (const c of commits) {   // newest first: the latest holding each tree
        if (!wanted.size) break;
        const t = treeOf(top, c);
        if (wanted.delete(t)) at.set(t, c);
    }
    return new Map(Object.entries(r).filter(([, v]) => at.has(v[0])).map(([n, v]) => [n, at.get(v[0])]));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const top = git(process.cwd(), ['rev-parse', '--show-toplevel']), [how] = process.argv.slice(2);
    if (how === '--staged') {
        const refused = stagedRefused(top);
        if (refused) { console.log(refused); process.exit(1); }
    } else if (how === '--drop') {
        const off = drop(top);
        console.log(off.length ? `put back as HEAD has them: ${off.join(', ')}` : 'every entry new since HEAD is on the working files\' tree');
    } else { console.log('ran.mjs takes --staged or --drop'); process.exit(1); }
}
