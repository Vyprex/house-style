// The kit's elements and their types (elements.d.ts) agree: every attribute an element observes is
// written in its HkAttributes entry, so an app in TypeScript may set it (hk-number's icon was missing,
// Manhwara adding it at H7's carry, H8). Attributes every element takes (disabled, data-*) need no
// entry. Static: reads the sources, no browser.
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
const observed = new Map(), resettables = [];
for (const file of readdirSync(web).filter(f => f.endsWith('.js'))) {
    const text = readFileSync(join(web, file), 'utf8');
    const lists = new Map(), parts = text.split(/^(?:export )?class (\w+)/m);   // [before, name, body, name, body…]
    for (let i = 1; i < parts.length; i += 2) {
        const list = parts[i + 1].match(/static observedAttributes = \[([^\]]*)\]/);
        if (list) lists.set(parts[i], [...list[1].matchAll(/'([^']+)'/g)].map(a => a[1]));
    }
    for (const m of text.matchAll(/define\('(hk-[\w-]+)', (\w+)\)/g)) {
        if (lists.has(m[2])) observed.set(m[1], lists.get(m[2]));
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
ok(resettables.length >= 9, `read: ${resettables.length} elements answering the reset arrow`);
for (const tag of resettables.sort()) ok((typed.get(tag) ?? []).includes('default'), `${tag}: answers the reset arrow, its default typed`);

console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
