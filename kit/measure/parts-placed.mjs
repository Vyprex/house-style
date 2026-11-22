// The patterns' step 4 (reviews/h5-2026-11-18/parts-lists.md): which kit part stands inside which,
// read in Chrome on kit.html, the fixture and every recipe part's stage (its defaults, then each
// option value alone, 1400 wide). Two readings: `inside`, each part under the nearest larger
// part's element (its root in parts-css.mjs); `stage`, every part on a part's stage, the stage's
// scenery with it. Each pair with the smaller part's tag, classes and marking attributes, and the
// first pages it was seen on.
// Usage: node kit/measure/parts-placed.mjs inside|stage <out.json>
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [how, outFile] = process.argv.slice(2);
if (!['inside', 'stage'].includes(how) || !outFile) { console.error('Usage: node kit/measure/parts-placed.mjs inside|stage <out.json>'); process.exit(2); }
const kit = join(dirname(fileURLToPath(import.meta.url)), '..');
const { p, base, onStage, opened, finish } = await import(pathToFileURL(join(kit, 'web', 'test', 'suite.mjs')));
const { parts, valuesOf } = await import(pathToFileURL(join(kit, 'web', 'options.js')));
const { roots } = await import(pathToFileURL(join(kit, 'web', 'test', 'parts-css.mjs')));
const recipes = readdirSync(join(kit, 'configurator', 'recipes')).map(f => f.replace(/\.js$/, ''));

const read = `(() => {
    const roots = ${JSON.stringify(Object.fromEntries(Object.entries(roots).map(([id, ns]) => [id, ns.join(', ')])))};
    const partsOf = el => Object.entries(roots).filter(([, r]) => el.matches(r)).map(([id]) => id);
    const marks = el => el.tagName.toLowerCase() + [...el.classList].map(c => '.' + c).join('')
        + ['bare', 'small', 'large', 'page'].filter(a => el.hasAttribute(a)).map(a => '[' + a + ']').join('');
    const out = [];
    for (const el of document.querySelectorAll('*')) {
        const mine = partsOf(el); if (!mine.length) continue;
        if (${how === 'stage'}) { for (const m of mine) out.push([null, m, marks(el)]); continue; }
        for (let up = el.parentElement; up; up = up.parentElement) {
            const big = partsOf(up).filter(id => !mine.includes(id));
            if (!big.length) continue;
            for (const b of big) for (const m of mine) out.push([b, m, marks(el)]);
            break;
        }
    }
    return JSON.stringify(out); })()`;

const seen = {};   // "larger > smaller" → { marks: Set of pages }
const take = async (page, stagePart) => {
    for (const [b, s, m] of JSON.parse(await p.js(read))) {
        const big = b ?? stagePart; if (!big || big === s) continue;
        ((seen[`${big} > ${s}`] ??= {})[m] ??= new Set()).add(page);
    }
};
if (how === 'inside') {
    await opened(''); await take('kit.html');
    await p.load(`${base}/web/test/fixture.html`); await p.drawn(); await take('fixture');
}
for (const id of recipes) {
    const part = parts.find(x => x.id === id);
    await onStage('', 1400, id); await take(`${id}:`, id);
    for (const o of part.options ?? []) for (const v of valuesOf(o)) {
        if (v.id === o.default || o.order) continue;
        await onStage(`${o.id}=${v.id}`, 1400, id); await take(`${id}:${o.id}=${v.id}`, id);
    }
}
const json = Object.fromEntries(Object.entries(seen).sort().map(([k, ms]) => [k,
    Object.fromEntries(Object.entries(ms).map(([m, pages]) => [m, [...pages].slice(0, 4).concat(pages.size > 4 ? [`+${pages.size - 4}`] : [])]))]));
writeFileSync(outFile, JSON.stringify(json, null, 1));
console.log(`${Object.keys(json).length} pairs`);
await finish();
