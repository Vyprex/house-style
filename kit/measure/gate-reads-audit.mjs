// Of the faults in a --list output, which name a check whose statement reads an alignment audit's
// result (.off, or align's report). Usage: node reads-audit.mjs <repo> <list.txt>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [repo, listFile] = process.argv.slice(2);
const { read, checkAt } = await import(pathToFileURL(join(repo, 'kit/web/test/trace.mjs')).href);
const lines = readFileSync(listFile, 'utf8').split(/\r?\n/);
const start = lines.findIndex(l => /  \[[\w-]+\]  /.test(l) && !l.startsWith('not run'));
const end = lines.findIndex(l => / faults$/.test(l));
const listed = lines.slice(start, end).map(l => { const m = l.match(/^(.*?)  \[([\w-]+)\]  (.*)$/); return m && { name: m[1], suite: m[2], check: m[3] }; }).filter(Boolean);
const tests = new Map();
const testOf = s => { if (!tests.has(s)) tests.set(s, read(readFileSync(join(repo, `kit/web/test/${s}.test.mjs`), 'utf8'), true)); return tests.get(s); };
const reads = [], not = [], unfound = [];
for (const f of listed) {
    const t = testOf(f.suite), literal = [];
    // The check's words written as they are, where they are; a ${…} matching them only where they are not.
    for (let i = t.plain.indexOf(f.check); i >= 0; i = t.plain.indexOf(f.check, i + 1)) literal.push(i);
    const at = literal.length ? literal : checkAt(t.plain, f.check);
    f.how = literal.length ? 'literal' : 'template';
    if (!at.length) { unfound.push(f); continue; }
    // The ok(…) call holding the check's words (the tracer's statements are whole top-level blocks):
    // back from the words to the nearest `ok(` whose parenthesis is still open there, on to its close.
    const callAt = a => {
        const c = t.code;
        for (let i = c.lastIndexOf('ok(', a); i >= 0; i = c.lastIndexOf('ok(', i - 1)) {
            if (/[\w$.]/.test(c[i - 1] ?? '')) continue;
            let depth = 0, j = i + 2;
            for (; j < c.length; j++) { if (c[j] === '(') depth++; else if (c[j] === ')' && --depth === 0) break; }
            if (j > a) return c.slice(i, j + 1);
        }
        return null;
    };
    // What holds an audit's result in this file: `x = await p.js(alignAudit…)`.
    const held = [...t.text.matchAll(/(\w+)\s*=\s*await p\.js\(alignAudit/g)].map(m => m[1]);
    const reading = new RegExp(`\\breport\\(|\\b(${held.join('|') || '$^'})\\.off\\b`);
    const hit = at.some(a => { const s = callAt(a); return s && reading.test(s); });
    (hit ? reads : not).push(f);
}
console.log(`${listed.length} listed: ${reads.length} read an audit, ${not.length} do not, ${unfound.length} with a check not in their test file`);
for (const f of reads) console.log(`audit ${f.how.padEnd(8)} ${f.name}  [${f.suite}]  ${f.check}`);
for (const f of unfound) console.log(`outside ${f.name}  [${f.suite}]  ${f.check}`);
for (const f of not) console.log(`not     ${f.name}  [${f.suite}]  ${f.check}`);
