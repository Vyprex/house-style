// Unit, CLI, and planted-fault checks for tools/own-parts.mjs.
//
// Usage:
//   node tests/own-parts.test.mjs            run all checks
//   node tests/own-parts.test.mjs --faults   plant each fault in a temp copy and verify caught

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaultModule = resolve(here, 'tools', 'own-parts.mjs');
const targetModule = process.env.OWN_PARTS_MODULE ? resolve(process.env.OWN_PARTS_MODULE) : defaultModule;

const FAULTS = [
    ['CRLF normalization dropped', ".replace(/\\r\\n?/g, '\\n')", ''],
    ['HTML comment stripping dropped', ".replace(/<!--[\\s\\S]*?-->/g, '')", ''],
    ['heading level stop dropped', 'if (nextHeading && nextHeading[1].length <= level) break;', 'if (false) break;'],
    ['horizontal rule stop dropped', 'if (/^---+\\s*$/.test(line)) break;', 'if (false) break;'],
    ['wrapped continuation collapse dropped', "else if (current && /^\\s+\\S/.test(line)) {", 'else if (false) {'],
    ['None placeholder filter dropped', '&& !PLACEHOLDER_ITEM.test(item)', ''],
    ['missing projects folder check dropped', 'if (!existsSync(projectsDir) || !statSync(projectsDir).isDirectory()) {', 'if (false) {'],
    ['Declined extraction dropped', 'declined = extractSectionItems(readFileSync(interfaceFile, \'utf8\'), DECLINED_HEADING);', 'declined = [];'],
    ['level-2 Own heading match dropped', '/^(#{2,3})\\s+Own parts & reusable code\\s*$/i', '/^(###)\\s+Own parts & reusable code\\s*$/i'],
];

if (process.argv.includes('--faults')) {
    const tmp = mkdtempSync(join(tmpdir(), 'house-own-parts-faults-'));
    let ran = 0;
    let missed = 0;
    try {
        const src = readFileSync(defaultModule, 'utf8');
        for (const [name, find, put] of FAULTS) {
            const count = src.split(find).length - 1;
            if (count !== 1) {
                console.error(`plant did not apply (${count} hits): ${name}`);
                process.exit(2);
            }
            const copy = join(tmp, `fault-${ran + 1}.mjs`);
            writeFileSync(copy, src.replace(find, () => put));
            const res = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], {
                env: { ...process.env, OWN_PARTS_MODULE: copy },
                encoding: 'utf8',
            });
            ran++;
            if (res.status !== 0 && /^FAIL\s+/m.test(res.stdout + res.stderr)) {
                console.log(`caught  ${name}`);
            } else {
                console.log(`MISSED  ${name}`);
                missed++;
            }
        }
    } finally {
        rmSync(tmp, { recursive: true, force: true });
    }
    console.log(`${ran} ran, ${ran - missed} caught, ${missed} missed`);
    process.exit(missed === 0 ? 0 : 1);
}

const { extractSectionItems, scanOwnParts, formatOwnParts } = await import(pathToFileURL(targetModule).href);

let failures = 0;
const pass = (what) => console.log(`ok    ${what}`);
const fail = (what, detail = '') => { failures++; console.log(`FAIL  ${what}${detail ? `: ${detail}` : ''}`); };
const check = (cond, what, detail = '') => (cond ? pass(what) : fail(what, detail));

const tmp = mkdtempSync(join(tmpdir(), 'house-own-parts-test-'));
try {
    const projects = join(tmp, 'Projects');
    mkdirSync(projects);
    writeFileSync(join(projects, 'not-a-dir.txt'), 'ignore me');

    // Alpha: ### heading, CRLF, wrapped bullet, HTML comment, followed by another ### section
    mkdirSync(join(projects, 'Alpha'));
    writeFileSync(
        join(projects, 'Alpha', 'PROJECT_MANIFEST.md'),
        [
            '# Alpha',
            '**House interface:** up to H5',
            '### Own parts & reusable code',
            '<!-- - **Commented out** (`x`): must not appear -->',
            '- **Cover queue strip** (`web/src/QueueStrip.tsx`): horizontal strip',
            '  of covers with active highlight.',
            '- **Movement helpers** (`web/src/movement/`): scroll helpers.',
            '### Other section',
            '- Must not leak from next heading.',
        ].join('\r\n') + '\r\n',
    );

    // Beta: ## heading, stopped by horizontal rule ---
    mkdirSync(join(projects, 'Beta'));
    writeFileSync(
        join(projects, 'Beta', 'PROJECT_MANIFEST.md'),
        [
            '# Beta',
            '## Own parts & reusable code',
            '- **Chart palette** (`ui/ChartColors.kt`): four hues held to 4.5:1.',
            '---',
            '- Must not leak after horizontal rule.',
        ].join('\n') + '\n',
    );

    // Gamma: placeholder "None." only
    mkdirSync(join(projects, 'Gamma'));
    writeFileSync(
        join(projects, 'Gamma', 'PROJECT_MANIFEST.md'),
        '# Gamma\n### Own parts & reusable code\n- None.\n',
    );

    // Delta: no manifest at all
    mkdirSync(join(projects, 'Delta'));

    // Fake INTERFACE.md with Declined and Changes
    const iface = join(tmp, 'INTERFACE.md');
    writeFileSync(
        iface,
        [
            '# Interface',
            '## Declined',
            '- **Ranked cover number** (Manhwara): declined, unnecessary',
            '  and no other project numbers covers.',
            '## Changes',
            '- **H1** — must not leak into Declined.',
        ].join('\r\n') + '\r\n',
    );

    const res = scanOwnParts({ projectsDir: projects, interfaceFile: iface });
    check(res.scanned === 4, 'counts all project folders (ignoring files)', String(res.scanned));
    check(res.withManifest === 3, 'counts folders with PROJECT_MANIFEST.md', String(res.withManifest));
    check(res.projects.length === 2, 'omits projects with only None. or no manifest', JSON.stringify(res.projects.map(p => p.name)));
    check(
        res.projects[0]?.name === 'Alpha' && res.projects[1]?.name === 'Beta',
        'sorts projects alphabetically',
        JSON.stringify(res.projects.map(p => p.name)),
    );
    check(
        res.projects[0]?.items.length === 2,
        'Alpha has exactly 2 items (no comment or next-heading leak)',
        JSON.stringify(res.projects[0]?.items),
    );
    check(
        res.projects[0]?.items[0] === '**Cover queue strip** (`web/src/QueueStrip.tsx`): horizontal strip of covers with active highlight.',
        'collapses wrapped bullet lines over CRLF',
        res.projects[0]?.items[0],
    );
    check(
        res.projects[1]?.items.length === 1 && res.projects[1].items[0].includes('Chart palette'),
        'reads ## heading and stops at --- rule',
        JSON.stringify(res.projects[1]?.items),
    );
    check(
        res.declined.length === 1 && res.declined[0].includes('Ranked cover number') && res.declined[0].includes('numbers covers.'),
        'extracts wrapped Declined entry and stops before Changes',
        JSON.stringify(res.declined),
    );

    const formatted = formatOwnParts(res);
    check(formatted.includes('Scanned 4 projects (2 with own parts)'), 'formats summary line', formatted.split('\n')[0]);
    check(formatted.includes('### Alpha') && formatted.includes('### Beta') && !formatted.includes('### Gamma'), 'formats only projects with entries');
    check(formatted.includes('## Declined in INTERFACE.md') && !formatted.includes('must not leak'), 'formats Declined without leaks');

    // Missing projects dir throws
    let threw = false;
    try {
        scanOwnParts({ projectsDir: join(tmp, 'does-not-exist'), interfaceFile: iface });
    } catch {
        threw = true;
    }
    check(threw, 'throws when projects directory does not exist');

    // CLI check on temp fixture
    const cli = spawnSync(process.execPath, [targetModule, projects, iface], { encoding: 'utf8' });
    check(cli.status === 0 && cli.stdout.includes('Cover queue strip') && cli.stdout.includes('Chart palette'), 'CLI exits 0 and prints scanned items', cli.stderr);

    // CLI check on missing folder
    const badCli = spawnSync(process.execPath, [targetModule, join(tmp, 'nope'), iface], { encoding: 'utf8' });
    check(badCli.status !== 0 && badCli.stderr.includes('not found'), 'CLI exits non-zero on missing projects folder', `status=${badCli.status}`);

    // Smoke check on real workspace
    const realCli = spawnSync(process.execPath, [targetModule], { encoding: 'utf8' });
    check(
        realCli.status === 0 && realCli.stdout.includes('## Project-owned parts & reusable code') && realCli.stdout.includes("A cover's place as a figure on it"),
        'real workspace CLI exits 0 and includes real INTERFACE.md Declined entry',
        realCli.stderr || realCli.stdout.slice(0, 200),
    );

    // Sub-heading inside a ## section does not stop before the next ## heading
    const nested = extractSectionItems(
        '## Own parts & reusable code\n- **First**: a.\n#### Note\n- **Second**: b.\n## Next\n- Leak.\n',
        /^(#{2,3})\s+Own parts & reusable code\s*$/i,
    );
    check(nested.length === 2 && !nested.some(x => x.includes('Leak')), 'stops at same/higher heading level while keeping deeper headings', JSON.stringify(nested));
} finally {
    rmSync(tmp, { recursive: true, force: true });
}

if (failures > 0) {
    console.error(`\n${failures} check(s) failed.`);
    process.exit(1);
}
console.log('\nAll own-parts.mjs checks passed.');
