// Unit, CLI, and planted-fault checks for tools/own-parts.mjs.
//
// Usage:
//   node tests/own-parts.test.mjs            run all checks
//   node tests/own-parts.test.mjs --faults   plant each fault in a temp copy and verify caught

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaultModule = resolve(here, 'tools', 'own-parts.mjs');
const targetModule = process.env.OWN_PARTS_MODULE ? resolve(process.env.OWN_PARTS_MODULE) : defaultModule;

const FAULTS = [
    ['CRLF normalization dropped', "const clean = markdown.replace(/\\r\\n?/g, '\\n').replace(/<!--[\\s\\S]*?-->/g, '');\n    const lines", "const clean = markdown.replace(/<!--[\\s\\S]*?-->/g, '');\n    const lines"],
    ['HTML comment stripping dropped', "const clean = markdown.replace(/\\r\\n?/g, '\\n').replace(/<!--[\\s\\S]*?-->/g, '');\n    const lines", "const clean = markdown.replace(/\\r\\n?/g, '\\n');\n    const lines"],
    ['heading level stop dropped', 'if (nextHeading && nextHeading[1].length <= level) break;', 'if (false) break;'],
    ['horizontal rule stop dropped', 'if (/^---+\\s*$/.test(line)) break;', 'if (false) break;'],
    ['wrapped continuation collapse dropped', "else if (current && /^\\s+\\S/.test(line)) {", 'else if (false) {'],
    ['None placeholder filter dropped', '&& !PLACEHOLDER_ITEM.test(item)', ''],
    ['missing projects folder check dropped', 'if (!existsSync(projectsDir) || !statSync(projectsDir).isDirectory()) {', 'if (false) {'],
    ['Declined extraction dropped', 'declined = extractSectionItems(readFileSync(interfaceFile, \'utf8\'), DECLINED_HEADING);', 'declined = [];'],
    ['level-2 Own heading match dropped', '/^(#{2,3})\\s+Own parts & reusable code\\s*$/i', '/^(###)\\s+Own parts & reusable code\\s*$/i'],
    ['house-interface filter dropped', 'if (!houseInterface) continue;', ''],
    ['House interface header output dropped', 'out.push(`**House interface:** up to ${p.houseInterface}`);', ''],
    ['missing path check dropped', 'const missingPaths = paths.filter(p => !existsSync(join(projectDir, p)));', 'const missingPaths = [];'],
    ['line-number suffix stripping dropped', "const cleaned = raw.replace(/(?::\\d+(?:-\\d+)?|#L\\d+(?:-L?\\d+)?)$/, '');", 'const cleaned = raw;'],
    ['non-path bare token filter dropped', "if (!token.includes('/')) return false;", ''],
    ['MISSING PATH tag output dropped', ": ' [MISSING PATH]'", ": ''"],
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

const {
    extractHouseInterface,
    extractItemPaths,
    extractSectionItems,
    scanOwnParts,
    formatOwnParts,
} = await import(pathToFileURL(targetModule).href);

let failures = 0;
const pass = (what) => console.log(`ok    ${what}`);
const fail = (what, detail = '') => { failures++; console.log(`FAIL  ${what}${detail ? `: ${detail}` : ''}`); };
const check = (cond, what, detail = '') => (cond ? pass(what) : fail(what, detail));

const tmp = mkdtempSync(join(tmpdir(), 'house-own-parts-test-'));
try {
    const projects = join(tmp, 'Projects');
    mkdirSync(projects);
    writeFileSync(join(projects, 'not-a-dir.txt'), 'ignore me');

    // Alpha: ### heading, CRLF, wrapped bullet, HTML comment, followed by another ### section,
    // real files on disk (including a directory and a :line suffix) plus a bare token in prose
    mkdirSync(join(projects, 'Alpha', 'web', 'src', 'movement'), { recursive: true });
    writeFileSync(join(projects, 'Alpha', 'web', 'src', 'QueueStrip.tsx'), 'export {};\n');
    writeFileSync(
        join(projects, 'Alpha', 'PROJECT_MANIFEST.md'),
        [
            '# Alpha',
            '**House interface:** up to H5',
            '### Own parts & reusable code',
            '<!-- - **Commented out** (`x`): must not appear -->',
            '- **Cover queue strip** (`web/src/QueueStrip.tsx:12`): horizontal strip',
            '  of covers with active highlight; stays outside `AppTheme.kt`.',
            '- **Movement helpers** (`web/src/movement/`): scroll helpers.',
            '### Other section',
            '- Must not leak from next heading.',
        ].join('\r\n') + '\r\n',
    );

    // Beta: ## heading, stopped by horizontal rule ---, one existing path and one missing path
    mkdirSync(join(projects, 'Beta', 'ui'), { recursive: true });
    writeFileSync(join(projects, 'Beta', 'ui', 'ChartColors.kt'), 'object ChartColors\n');
    writeFileSync(
        join(projects, 'Beta', 'PROJECT_MANIFEST.md'),
        [
            '# Beta',
            '**House interface:** up to H0 — not yet brought in',
            '## Own parts & reusable code',
            '- **Chart palette** (`ui/ChartColors.kt`): four hues held to 4.5:1.',
            '- **Ghost widget** (`ui/GoneWidget.kt`): removed file should flag missing.',
            '- **Split panel** (`ui/ChartColors.kt`, `ui/MissingPart.kt`): one exists, one missing.',
            '---',
            '- Must not leak after horizontal rule.',
        ].join('\n') + '\n',
    );

    // Gamma: house-interface project with placeholder "None." only
    mkdirSync(join(projects, 'Gamma'));
    writeFileSync(
        join(projects, 'Gamma', 'PROJECT_MANIFEST.md'),
        '# Gamma\n**House interface:** up to H0\n### Own parts & reusable code\n- None.\n',
    );

    // Delta: no manifest at all
    mkdirSync(join(projects, 'Delta'));

    // Epsilon: non-house-interface project (no **House interface:** line) — must be ignored
    mkdirSync(join(projects, 'Epsilon', 'src'), { recursive: true });
    writeFileSync(join(projects, 'Epsilon', 'src', 'Helper.java'), 'class Helper {}\n');
    writeFileSync(
        join(projects, 'Epsilon', 'PROJECT_MANIFEST.md'),
        '# Epsilon\n### Own parts & reusable code\n- **Backend helper** (`src/Helper.java`): must be skipped.\n',
    );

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

    check(extractHouseInterface('**House interface:** up to H5') === 'H5', 'extracts H5 from House interface line');
    check(extractHouseInterface('no interface line here') === null, 'returns null when House interface line is absent');
    check(
        JSON.stringify(extractItemPaths('**Foo** (`web/src/Foo.tsx:42`): uses `AppTheme.kt` and `16/9` and `web/src/dir/`.')) ===
            JSON.stringify(['web/src/Foo.tsx', 'web/src/dir/']),
        'extracts repo-relative paths, strips line suffixes, ignores bare tokens and ratios',
    );

    const res = scanOwnParts({ projectsDir: projects, interfaceFile: iface });
    check(res.scanned === 5, 'counts all project folders (ignoring files)', String(res.scanned));
    check(res.withManifest === 4, 'counts folders with PROJECT_MANIFEST.md', String(res.withManifest));
    check(res.houseInterfaceCount === 3, 'counts only house-interface projects', String(res.houseInterfaceCount));
    check(res.missingPathCount === 2, 'counts missing paths across projects', String(res.missingPathCount));
    check(
        res.projects.length === 2,
        'omits projects with only None., no manifest, or no House interface line',
        JSON.stringify(res.projects.map(p => p.name)),
    );
    check(
        res.projects[0]?.name === 'Alpha' && res.projects[1]?.name === 'Beta',
        'sorts projects alphabetically',
        JSON.stringify(res.projects.map(p => p.name)),
    );
    check(
        res.projects[0]?.houseInterface === 'H5' && res.projects[1]?.houseInterface === 'H0',
        'records each project house interface level',
        JSON.stringify(res.projects.map(p => p.houseInterface)),
    );
    check(
        res.projects[0]?.items.length === 2,
        'Alpha has exactly 2 items (no comment or next-heading leak)',
        JSON.stringify(res.projects[0]?.items),
    );
    check(
        res.projects[0]?.items[0].text === '**Cover queue strip** (`web/src/QueueStrip.tsx:12`): horizontal strip of covers with active highlight; stays outside `AppTheme.kt`.',
        'collapses wrapped bullet lines over CRLF',
        res.projects[0]?.items[0].text,
    );
    check(
        res.projects[0]?.items.every(i => i.missingPaths.length === 0),
        'existing file (with :line), directory, and bare prose token report zero missing paths',
        JSON.stringify(res.projects[0]?.items),
    );
    check(
        res.projects[1]?.items.length === 3 && res.projects[1].items[0].text.includes('Chart palette'),
        'reads ## heading and stops at --- rule',
        JSON.stringify(res.projects[1]?.items),
    );
    check(
        res.projects[1]?.items[0].missingPaths.length === 0 &&
            res.projects[1]?.items[1].missingPaths[0] === 'ui/GoneWidget.kt' &&
            res.projects[1]?.items[2].missingPaths[0] === 'ui/MissingPart.kt',
        'detects missing paths while keeping existing ones clean',
        JSON.stringify(res.projects[1]?.items),
    );
    check(
        res.declined.length === 1 && res.declined[0].includes('Ranked cover number') && res.declined[0].includes('numbers covers.'),
        'extracts wrapped Declined entry and stops before Changes',
        JSON.stringify(res.declined),
    );

    const formatted = formatOwnParts(res);
    check(
        formatted.includes('Scanned 3 house-interface projects of 5 (2 with own parts; 2 missing paths)'),
        'formats summary line with house-interface count and missing-path count',
        formatted.split('\n')[0],
    );
    check(
        formatted.includes('### Alpha\n**House interface:** up to H5') &&
            formatted.includes('### Beta\n**House interface:** up to H0') &&
            !formatted.includes('### Gamma') &&
            !formatted.includes('### Epsilon'),
        'formats project headers with House interface line and skips non-UI projects',
    );
    check(
        formatted.includes('removed file should flag missing. [MISSING PATH]') &&
            formatted.includes('one exists, one missing. [MISSING PATH] (ui/MissingPart.kt)') &&
            !formatted.includes('four hues held to 4.5:1. [MISSING PATH]'),
        'marks only bullets with missing paths with [MISSING PATH]',
    );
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
    check(
        cli.status === 0 &&
            cli.stdout.includes('Cover queue strip') &&
            cli.stdout.includes('**House interface:** up to H5') &&
            cli.stdout.includes('[MISSING PATH]') &&
            !cli.stdout.includes('Backend helper'),
        'CLI exits 0, prints house-interface headers and [MISSING PATH], skips non-UI projects',
        cli.stderr,
    );

    // CLI check on missing folder
    const badCli = spawnSync(process.execPath, [targetModule, join(tmp, 'nope'), iface], { encoding: 'utf8' });
    check(badCli.status !== 0 && badCli.stderr.includes('not found'), 'CLI exits non-zero on missing projects folder', `status=${badCli.status}`);

    // Smoke check on real workspace
    const realProjectsDir = resolve(here, '..', 'Projects');
    const realProjectDirs = readdirSync(realProjectsDir, { withFileTypes: true }).filter(d => d.isDirectory()).length;
    const realCli = spawnSync(process.execPath, [targetModule], { encoding: 'utf8' });
    const summaryMatch = /^Scanned (\d+) house-interface projects of (\d+)/m.exec(realCli.stdout);
    const realUiCount = summaryMatch ? Number(summaryMatch[1]) : -1;
    const realTotalCount = summaryMatch ? Number(summaryMatch[2]) : -1;
    check(
        realCli.status === 0 &&
            realTotalCount === realProjectDirs &&
            realUiCount > 0 &&
            realUiCount < realTotalCount &&
            realCli.stdout.includes('## Project-owned parts & reusable code') &&
            realCli.stdout.includes("A cover's place as a figure on it"),
        'real workspace CLI exits 0, scans sibling Projects folders, filters non-UI projects, and includes real INTERFACE.md Declined entry',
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
