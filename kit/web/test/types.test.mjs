// The kit's elements and their types (elements.d.ts) agree: every attribute an element observes is
// written in its HkAttributes entry, so an app in TypeScript may set it (hk-number's icon was missing,
// Manhwara adding it at H7's carry, H8), and so is every one its class reads without observing it
// (hk-scrollbar's for, page and no-arrows, H9), but not one it writes itself as well, a mark of its own.
// No attribute has a method's name: a framework writing a name it finds on the element as a property
// (Preact) overwrites the method and never sets the attribute (hk-scrollbar's page, a dead track, H9).
// Attributes every element takes (disabled, data-*) need no entry. Static: reads the sources, no browser.
// Usage: node kit/web/test/types.test.mjs. Exit status 1 when any check fails.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
const ok = (good, what) => { console.log((good ? 'ok    ' : 'FAIL  ') + what); if (!good) failures++; };
const everyElements = a => a === 'disabled' || a.startsWith('data-') || a.startsWith('aria-');

/**
 * Each defined element's tag and the attributes its class observes, from the kit's modules; and the
 * tags whose class answers the reset arrow (resettable in controls.js), which read `default` on
 * demand and so observe it seldom (hk-color's was untyped, Manhwara setting it by hand, H8).
 */
const observed = new Map(), resettables = [], reads = new Map(), methods = new Map();
for (const file of readdirSync(web).filter(f => f.endsWith('.js'))) {
    const text = readFileSync(join(web, file), 'utf8');
    const lists = new Map(), bodies = new Map(), parts = text.split(/^(?:export )?class (\w+)/m);   // [before, name, body, name, body…]
    for (let i = 1; i < parts.length; i += 2) {
        const list = parts[i + 1].match(/static observedAttributes = \[([^\]]*)\]/);
        if (list) lists.set(parts[i], [...list[1].matchAll(/'([^']+)'/g)].map(a => a[1]));
        bodies.set(parts[i], parts[i + 1].split(/^\}/m)[0]);
    }
    for (const m of text.matchAll(/define\('(hk-[\w-]+)', (\w+)\)/g)) {
        if (lists.has(m[2])) observed.set(m[1], lists.get(m[2]));
        const body = bodies.get(m[2]) ?? '', named = re => [...new Set([...body.matchAll(re)].map(a => a[1]))];
        const writes = named(/\bthis\.(?:toggle|set)Attribute\('([\w-]+)'/g);
        reads.set(m[1], named(/\bthis\.(?:get|has)Attribute\('([\w-]+)'/g).filter(a => !everyElements(a) && !writes.includes(a)));
        methods.set(m[1], named(/^    (?:async )?(\w+)\([^\n]*\{/gm).filter(a => a !== 'constructor'));
        if (new RegExp(`^resettable\\(${m[2]},`, 'm').test(text)) resettables.push(m[1]);
    }
}

/** Each tag's entry in HkAttributes, the names it writes. */
const types = readFileSync(join(web, 'elements.d.ts'), 'utf8');
const body = types.match(/export interface HkAttributes \{([\s\S]*?)\n\}/)?.[1] ?? '';
const typed = new Map([...body.matchAll(/'(hk-[\w-]+)': \{([^}]*)\}/g)].map(m => [m[1], [...m[2].matchAll(/([\w-]+|'[^']+')\??:/g)].map(a => a[1].replaceAll("'", ''))]));

ok(observed.size >= 15 && typed.size >= 15, `read: ${observed.size} elements observing attributes, ${typed.size} typed`);
for (const [tag, attrs] of [...observed].sort()) {
    const own = attrs.filter(a => !everyElements(a)), missing = own.filter(a => !(typed.get(tag) ?? []).includes(a));
    ok(missing.length === 0, `${tag}: every attribute it observes is typed (${own.join(', ') || 'none of its own'}${missing.length ? `; missing ${missing.join(', ')}` : ''})`);
}
const read = [...reads].filter(([, attrs]) => attrs.length).sort();
ok(read.length >= 15 && methods.get('hk-scrollbar')?.includes('draw'), `read: ${read.length} elements reading attributes, their methods with them`);
for (const [tag, attrs] of read) {
    const missing = attrs.filter(a => !(typed.get(tag) ?? []).includes(a));
    ok(missing.length === 0, `${tag}: every attribute it reads is typed (${attrs.join(', ')}${missing.length ? `; missing ${missing.join(', ')}` : ''})`);
}
for (const [tag, attrs] of [...typed].sort()) {
    const taken = attrs.filter(a => methods.get(tag)?.includes(a));
    ok(taken.length === 0, `${tag}: no attribute has a method's name${taken.length ? ` (${taken.join(', ')})` : ''}`);
}
// Every element the kit defines is in HTMLElementTagNameMap and has an HkAttributes entry, one with no
// attribute of its own too (hk-order-arrows had none, so JSX gave it no attributes type: Manhwara, H9).
const mapped = [...(types.match(/interface HTMLElementTagNameMap \{([\s\S]*?)\n    \}/)?.[1] ?? '').matchAll(/'(hk-[\w-]+)':/g)].map(m => m[1]);
ok(mapped.length >= 25 && reads.size >= 25, `read: ${reads.size} elements defined, ${mapped.length} in HTMLElementTagNameMap`);
for (const tag of [...new Set([...reads.keys(), ...mapped])].sort())
    ok(mapped.includes(tag) && typed.has(tag), `${tag}: in HTMLElementTagNameMap and HkAttributes${!mapped.includes(tag) ? '; not in the map' : ''}${!typed.has(tag) ? '; no attributes entry' : ''}`);
ok(resettables.length >= 9, `read: ${resettables.length} elements answering the reset arrow`);
for (const tag of resettables.sort()) ok((typed.get(tag) ?? []).includes('default'), `${tag}: answers the reset arrow, its default typed`);

console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
