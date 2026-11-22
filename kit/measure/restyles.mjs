// The patterns' step 3 (reviews/h5-2026-11-18/restyles.md): a restyle made a smaller part's option
// moves where a figure is held and changes none. This keeps the computed look of every element on
// kit.html, the fixture and every stage the suites open, keyed by its place in the page (tags and
// positions, no classes, so a new option's class is no difference), transitions stopped; and
// compares two such files.
// Usage: node kit/measure/restyles.mjs <out.json>        the look now, into out.json
//        node kit/measure/restyles.mjs <a.json> <b.json>  the elements whose look differs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const props = ['display', 'visibility', 'opacity', 'width', 'height', 'min-height', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'margin-top', 'margin-left', 'gap', 'justify-content', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-transform', 'color',
    'background-color', 'background-image', 'border-top-color', 'border-top-width', 'border-top-style', 'border-top-left-radius', 'box-shadow', 'rotate',
    'translate', 'user-select', 'outline-style', 'pointer-events', 'cursor', 'text-overflow', 'white-space', 'stroke-width'];
const [out, other] = process.argv.slice(2);

if (other) {
    const [a, b] = [out, other].map(f => JSON.parse(readFileSync(f, 'utf8')));
    const lines = [];
    for (const page of new Set([...Object.keys(a.all), ...Object.keys(b.all)])) {
        const x = a.all[page] ?? {}, y = b.all[page] ?? {};
        for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
            if (x[k] === y[k]) continue;
            if (!x[k] || !y[k]) { lines.push(`${page} ${k}: ${x[k] ? 'gone' : 'new'}`); continue; }
            const xs = x[k].split('|'), ys = y[k].split('|');
            lines.push(`${page} ${k}: ` + a.props.map((p, i) => xs[i] !== ys[i] ? `${p} ${xs[i]} → ${ys[i]}` : '').filter(Boolean).join('; '));
        }
    }
    console.log(`${lines.length} elements differ`);
    if (lines.length) console.log(lines.slice(0, 60).join('\n'));
    process.exit(lines.length ? 1 : 0);
}

const test = join(dirname(fileURLToPath(import.meta.url)), '..', 'web', 'test');
const { p, base, onStage, opened, settled, finish } = await import(pathToFileURL(join(test, 'suite.mjs')));
const src = ['configurator', 'list-options', 'list'].map(f => readFileSync(join(test, `${f}.test.mjs`), 'utf8')).join('\n');
// A stage opened by its words, or by a constant holding them (the search page, the second pass:
// the tools' Clear filters shows on those alone).
const named = new Map([...src.matchAll(/^const (\w+) = '([^']*)';/gm)].map(m => [m[1], m[2]]));
const stages = [...new Set([...src.matchAll(/onStage\((?:'([^']*)'|(\w+))(?:, (\d+))?(?:, '([a-z-]+)')?\)/g)]
    .filter(m => m[1] !== undefined || named.has(m[2]))
    .map(m => JSON.stringify([m[1] ?? named.get(m[2]), +(m[3] ?? 1400), m[4] ?? 'list'])))].map(s => JSON.parse(s));
const read = `(() => {
    const still = document.createElement('style');
    still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
    document.head.append(still); document.body.offsetWidth;
    const props = ${JSON.stringify(props)}, out = {};
    const key = el => { const k = []; for (let e = el; e.parentElement; e = e.parentElement) k.unshift(e.tagName.toLowerCase() + ':' + [...e.parentElement.children].indexOf(e)); return k.join('/'); };
    for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); out[key(el)] = props.map(p => cs.getPropertyValue(p)).join('|'); }
    return out; })()`;
const all = {};
await opened(''); all['kit.html'] = await p.js(read);
await p.load(`${base}/web/test/fixture.html`); await p.drawn(); all.fixture = await p.js(read);
// Seen cleared: its group's empty line shows on no page as it opens.
await p.click('#up-clear'); await settled(); all['fixture, Seen cleared'] = await p.js(read);
for (const [query, width, part] of stages) { await onStage(query, width, part); all[`${part} ${width} ${query}`] = await p.js(read); }
writeFileSync(out, JSON.stringify({ props, all }));
console.log(`${Object.keys(all).length} pages, ${Object.values(all).reduce((n, o) => n + Object.keys(o).length, 0)} elements`);
await finish();
