// The token check: an app beside the house kit never defines one of the kit's tokens again. Every
// custom property kit.css declares on :root (--motion, --accent, --space-4 …) must compute on the
// app's page to what kit.css alone gives it, the root's attributes and inline style (the theme
// theme.js writes) the same on both sides. A token the app's stylesheet declares anew differs and is
// reported: Manhwara's --motion, a duration and an easing where the kit's is a duration alone,
// silently dropped every kit transition written var(--motion) var(--ease).
// Not caught: a value written inline on the root by the app's own code (only theme.js should).
//
// Usage: node checks/tokens.mjs <url> [<kit.css>]   kit.css defaults to this repository's
// kit/web/kit.css; for a project, give its own copy (web/house-kit/kit.css), the one its page
// loads. Prints each token that differs and exits 1 when there is one. From a script: import
// { tokenAudit } and run tokenAudit(<kit.css text>) in the page.

import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';

/** The audit for kit.css's text, as an expression evaluated in the page: { compared, off: [{ token, page, kit }] }. */
export const tokenAudit = kitCss => `(() => {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position: fixed; inset: 0; width: 100vw; height: 100vh; border: 0; visibility: hidden; pointer-events: none';
    document.body.append(frame);
    const d = frame.contentDocument;
    d.open(); d.write('<!doctype html><html><head><style></style></head><body></body></html>'); d.close();
    const sheet = d.querySelector('style');
    sheet.textContent = ${JSON.stringify(kitCss)};
    for (const a of document.documentElement.attributes) d.documentElement.setAttribute(a.name, a.value);
    const tokens = new Set();
    const walk = rules => { for (const r of rules) {
        if (r.selectorText && /(^|,)\\s*(:root|html)\\b/.test(r.selectorText)) for (const p of r.style) if (p.startsWith('--')) tokens.add(p);
        if (r.cssRules) walk(r.cssRules);
    } };
    walk(sheet.sheet.cssRules);
    const page = getComputedStyle(document.documentElement), kit = frame.contentWindow.getComputedStyle(d.documentElement);
    // Two values the same as the browser reads them, not as written (a bundler rewrites quotes,
    // spaces and colours): both taken by one property, each computes the same there.
    const probe = document.createElement('i');
    document.body.append(probe);
    const as = (prop, v) => { probe.style.cssText = ''; probe.style.setProperty(prop, v); return probe.style.getPropertyValue(prop) ? getComputedStyle(probe).getPropertyValue(prop) : null; };
    const same = (a, b) => {
        if (a.replace(/\\s+/g, ' ') === b.replace(/\\s+/g, ' ')) return true;
        for (const prop of ['color', 'box-shadow', 'font-family', 'transition-duration', 'transition-timing-function', 'width', 'font-weight', 'line-height', 'opacity']) {
            const x = as(prop, a), y = as(prop, b);
            if (x !== null && y !== null) return x === y;
        }
        return false;
    };
    const off = [...tokens].sort().map(t => ({ token: t, page: page.getPropertyValue(t).trim(), kit: kit.getPropertyValue(t).trim() })).filter(x => !same(x.page, x.kit));
    probe.remove();
    frame.remove();
    return { compared: tokens.size, off };
})()`;

// Run as a command whether started by its real path or through a link (a junction), argv[1] then
// the link's path; imported by a suite, it is not.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const [url, css = join(dirname(fileURLToPath(import.meta.url)), '..', 'kit', 'web', 'kit.css')] = process.argv.slice(2);
    if (!url) { console.error('usage: node checks/tokens.mjs <url> [<kit.css>]'); process.exit(2); }
    const page = await launch();
    await page.open(url, 1500);
    const r = await page.js(tokenAudit(readFileSync(css, 'utf8')));
    console.log(`${url}: ${r.compared} tokens compared, ${r.off.length} defined again`);
    for (const x of r.off) console.log(`  ${x.token}: ${x.page}  (the kit's: ${x.kit})`);
    if (page.errors.length) console.log('page errors:', page.errors);
    await page.close();
    process.exit(r.off.length || page.errors.length || !r.compared ? 1 : 0);
}
