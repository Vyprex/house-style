// The closing-layout check (tools/closing-layout.mjs) on stylesheets whose answer is known: the kit's
// own CSS, Manhwara's bell panel as it stood (12-02), and each kind of rule it reads or leaves.
// Usage: node kit/web/test/closing-layout.test.mjs. Exit status 1 when any check fails.

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closingFaults } from '../tools/closing-layout.mjs';

const here = dirname(fileURLToPath(import.meta.url));
let failures = 0;
const check = (ok, what) => { if (!ok) { failures++; console.log('FAIL  ' + what); } };
const said = r => JSON.stringify(r.map(f => `${f.line} ${f.selector}: ${f.properties.join(' ')}${f.ancestor ? ' (ancestor)' : ''}`));
const none = (css, what) => { const r = closingFaults(css); check(r.length === 0, `${what}: nothing found, found ${said(r)}`); };
const one = (css, selector, properties, what) => {
    const r = closingFaults(css);
    check(r.length === 1 && r[0].selector === selector && r[0].properties.join(' ') === properties,
        `${what}: ${selector} setting ${properties}, found ${said(r)}`);
};

// The kit's own CSS, its layers' rules among them, ties nothing but display to being open.
none(readFileSync(join(here, '..', 'kit.css'), 'utf8'), "the kit's own CSS");

// Manhwara's bell panel (web/src/kit/kit.css, 12-02): its column tied to :popover-open, the list in
// it squeezed to 0 wide as it closed. Only the selector with the open state is said, on its line.
const bell = '/* The bell\'s list. */\n.hk-popover.hk-bell-list[popover] { width: 414px; }\n'
    + '.hk-bell-list:popover-open, .hk-bell-list > .hk-in-layer { display: flex; flex-direction: column; min-height: 0; }\n';
one(bell, '.hk-bell-list:popover-open', 'flex-direction min-height', "Manhwara's bell: its column tied to open");
check(closingFaults(bell)[0]?.line === 3, `Manhwara's bell: said on line 3, said on ${closingFaults(bell)[0]?.line}`);
// Its fix: the layout on the part, display alone on being open.
none('.hk-bell-list { flex-direction: column; min-height: 0; }\n.hk-bell-list:popover-open { display: flex; }', "Manhwara's bell fixed");

none('.m:popover-open { display: flex; }\n.d.hk-dialog[open] { display: grid }', 'display alone while open');

// A dialog: the element, or a class or id naming one, open by [open] or :open; :modal is one's alone.
one('.confirm-dialog[open] { flex-direction: column; }', '.confirm-dialog[open]', 'flex-direction', "a dialog's [open]: a class");
one('dialog[open] { gap: 4px; display: flex; }', 'dialog[open]', 'gap', "a dialog's [open]: the element");
one('#keys-dialog:open { padding: 0; }', '#keys-dialog:open', 'padding', "a dialog's [open]: :open on an id");
one('.sheet:modal { inset: 0; }', '.sheet:modal', 'inset', ':modal');
none('details[open] > summary { color: red; }\nhk-more[cut][open] > p { height: auto; }\n.opened[open] { gap: 0 }', "[open] not a dialog's");

// The closed state is where the close is set; an open one elsewhere (:has) is not this layer's.
none('.m:not(:popover-open) { opacity: 0; transition: opacity 120ms, display 120ms allow-discrete; }\n.d.hk-dialog:not([open]) { opacity: 0 }', 'the closed state: :not()');
none('.app:has(.m:popover-open) .b { color: red; }', 'elsewhere: :has()');
// How it opens.
none('@starting-style {\n  .m:popover-open { opacity: 0; transform: translateY(-4px); }\n  .hk-dialog[open]::backdrop { opacity: 0; }\n}\n'
    + '.n:popover-open {\n  display: flex;\n  @starting-style { opacity: 0; }\n}', '@starting-style');
none('@keyframes rise { from { opacity: 0 } }\n@font-face { font-family: x; }', 'other at-rules');

// Under a layer while it is open: its display is not held either.
const under = closingFaults('.m:popover-open > .hk-in-layer { display: flex; }');
check(under.length === 1 && under[0].ancestor && under[0].properties.join(' ') === 'display', `an ancestor open: display said too, found ${said(under)}`);

// Nested rules, written out under their parents, and grouping at-rules read through.
one('.m {\n  flex-direction: column;\n  &:popover-open { display: flex; min-height: 0; }\n}', '.m:popover-open', 'min-height', 'nested rules: &');
one('.m {\n  .list { gap: 2px; }\n}\n.n:popover-open { display: flex; }\n.layer:popover-open {\n  .list { gap: 2px; }\n}', '.layer:popover-open .list', 'gap', 'nested rules: no &');
one('.m:popover-open {\n  display: flex;\n  @media (width > 600px) { gap: 8px; }\n}', '.m:popover-open', 'gap', 'nested rules: @media in a rule');
one('@media (min-width: 1px) {\n  @layer x { .m:popover-open { gap: 2px; } }\n}', '.m:popover-open', 'gap', 'in @media');

// The line, past comments and strings holding braces; a rule in a comment not read.
const lines = '/* { a brace } */\n.a::before { content: "}"; }\n/* .old:popover-open { gap: 1px; } */ .b { color: red; }\n\n.m:popover-open {\n  gap: 2px; }';
check(closingFaults(lines).length === 1 && closingFaults(lines)[0].line === 5, `the line: 5, past comments and strings, the one in a comment not read, said ${said(closingFaults(lines))}`);

// The command: a folder read for *.css, node_modules, dist and house-kit left; exit 1 and the rule said.
const tool = join(here, '..', 'tools', 'closing-layout.mjs');
const folder = mkdtempSync(join(tmpdir(), 'house-closing-'));
try {
    for (const sub of ['src', 'node_modules', 'dist', 'house-kit']) mkdirSync(join(folder, sub));
    for (const sub of ['node_modules', 'dist', 'house-kit']) writeFileSync(join(folder, sub, 'x.css'), '.m:popover-open { gap: 1px; }');
    writeFileSync(join(folder, 'src', 'app.css'), '.m { gap: 1px; }\n.m:popover-open { display: flex; }');
    writeFileSync(join(folder, 'src', 'app.ts'), '.m:popover-open { gap: 1px; }');
    const clean = spawnSync(process.execPath, [tool, folder], { encoding: 'utf8' });
    check(clean.status === 0 && /1 file\(s\)/.test(clean.stdout), `the command: a folder, node_modules, dist and house-kit left: exit 0 over 1 file, gave ${clean.status}: ${clean.stdout.trim()}`);
    writeFileSync(join(folder, 'src', 'bell.css'), '\n.bell:popover-open { flex-direction: column; }');
    const wrong = spawnSync(process.execPath, [tool, join(folder, 'src')], { encoding: 'utf8' });
    check(wrong.status === 1 && /bell\.css:2 {2}\.bell:popover-open {2}sets flex-direction/.test(wrong.stdout) && /INTERFACE\.md/.test(wrong.stdout),
        `the command: exit 1, the rule said where and why, gave ${wrong.status}: ${wrong.stdout.trim()}`);
    const nothing = spawnSync(process.execPath, [tool], { encoding: 'utf8' });
    check(nothing.status === 1, `the command: nothing given, exit 1, gave ${nothing.status}`);
} finally { rmSync(folder, { recursive: true, force: true }); }

console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
