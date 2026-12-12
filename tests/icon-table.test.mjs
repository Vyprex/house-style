// Every icon INTERFACE.md's table names (*Icons and signs*, a cell holding one Lucide name) is one
// the kit draws (kit/web/icons.js's lucideNames). The table gave `chevron-up` to *move to the front,
// do next* while no icons.js had it, and an app asking for it found none (Manhwara, 12-12). Read as
// text, no browser; outside the kit's suites, whose fault runs copy kit/ and checks/ alone.
//
// Usage:
//   node tests/icon-table.test.mjs            the check
//   node tests/icon-table.test.mjs --faults   each fault planted in a temporary copy, each to be caught

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docPath = process.env.ICON_TABLE_DOC ?? join(here, 'interface', 'INTERFACE.md');
const iconsPath = process.env.ICON_TABLE_ICONS ?? join(here, 'kit', 'web', 'icons.js');

// [name, file ('doc' or 'icons'), text, with]
const FAULTS = [
    ['the do-next icon not drawn', 'icons', ',"do-next":"chevron-up"', ''],
    ['the table not found', 'doc', '### Icons and signs\n', '### Icons\n'],
    ['an icon named that no kit draws', 'doc', '| `chevron-up` |', '| `chevrons-up` |'],
];

if (process.argv.includes('--faults')) {
    const tmp = mkdtempSync(join(tmpdir(), 'house-icon-table-faults-'));
    let missed = 0;
    try {
        for (const [name, which, text, withText] of FAULTS) {
            const from = which === 'doc' ? docPath : iconsPath;
            const was = readFileSync(from, 'utf8').replace(/\r\n/g, '\n');
            const count = was.split(text).length - 1;
            if (count !== 1) { console.log(`not planted (${count} hits)  ${name}`); missed++; continue; }
            const planted = join(tmp, which === 'doc' ? 'INTERFACE.md' : 'icons.js');
            writeFileSync(planted, was.replace(text, withText));
            const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], {
                env: { ...process.env, [which === 'doc' ? 'ICON_TABLE_DOC' : 'ICON_TABLE_ICONS']: planted }, encoding: 'utf8',
            });
            const caught = r.status === 1 && /FAIL/.test(r.stdout);
            console.log(`${caught ? 'caught    ' : 'MISSED    '}${name}`);
            if (!caught) missed++;
        }
    } finally {
        rmSync(tmp, { recursive: true, force: true });
    }
    console.log(`\n${FAULTS.length} ran, ${FAULTS.length - missed} caught, ${missed} missed`);
    process.exit(missed ? 1 : 0);
}

const doc = readFileSync(docPath, 'utf8').replace(/\r\n/g, '\n');
const section = doc.split(/^### Icons and signs$/m)[1]?.split(/^#{1,3} /m)[0] ?? '';
const named = [...section.matchAll(/^\s*\|(.*)\|\s*$/gm)].flatMap(m => m[1].split('|'))
    .map(c => c.trim().match(/^`([a-z0-9-]+)`$/)?.[1]).filter(Boolean);
const drawn = new Set(Object.values(JSON.parse(readFileSync(iconsPath, 'utf8').match(/^export const lucideNames = (\{.*\});$/m)[1])));
const undrawn = named.filter(n => !drawn.has(n));
const good = named.length > 40 && undrawn.length === 0;
console.log(`${good ? 'ok    ' : 'FAIL  '}every icon INTERFACE.md's table names is drawn by icons.js (${named.length} named)${undrawn.length ? ' — not: ' + undrawn.join(', ') : ''}`);
process.exit(good ? 0 : 1);
