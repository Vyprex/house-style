// The closing-layout check, static: a layer (a menu or panel, a popover; a dialog) keeps its layout
// as it closes. Closing, the kit holds only its display while it fades (kit.css, layers); the open
// state is gone as the close begins, so whatever a rule sets only while it is open is lost then and
// the layer fades out without it. Manhwara's bell panel tied its column to .hk-bell-list:popover-open
// and squeezed its list to 0 wide as it closed, the fault the kit fixed in itself at H7 (f663789).
//
// Fails, for each rule of the CSS given:
//   - its subject open (:popover-open, :modal, or [open] / :open on a dialog: the `dialog` element or
//     a class or id naming one) and setting anything but display;
//   - an ancestor open (`.x:popover-open > .y`) and setting anything: its display is not held.
// Not read: an open state under :not() (the closed state, which is where the close is set) or :has();
// @starting-style (how it opens), at the top or nested in a rule; @keyframes and the like. Not caught: a dialog under a class with no
// "dialog" in its name; CSS written in script.
//
// Usage: node house-kit/tools/closing-layout.mjs <file or folder> ...   (in a project's check step,
// on its own CSS; a folder is read for *.css, without node_modules, dist, build, house-kit)
// Prints each rule that fails, with why, and exits 1 when there is one. From a script: import
// { closingFaults } and give it a stylesheet's text: [{ line, selector, properties, ancestor }].

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The text with its comments blanked, its line ends kept, its strings left as they are. */
function blankComments(t) {
    let out = '', i = 0;
    while (i < t.length) {
        const c = t[i];
        if (c === '"' || c === "'") {
            let j = i + 1;
            while (j < t.length && t[j] !== c && t[j] !== '\n') j += t[j] === '\\' ? 2 : 1;
            out += t.slice(i, j + 1); i = j + 1;
        } else if (c === '/' && t[i + 1] === '*') {
            const end = t.indexOf('*/', i + 2), j = end < 0 ? t.length : end + 2;
            out += t.slice(i, j).replace(/[^\n]/g, ' '); i = j;
        } else { out += c; i++; }
    }
    return out;
}

/** Splits `s` at each top-level `sep` (a function of the character), past strings, brackets and parentheses. */
function splitTop(s, sep) {
    const parts = []; let depth = 0, from = 0, quote = null;
    for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (quote) { if (c === '\\') i++; else if (c === quote) quote = null; continue; }
        if (c === '"' || c === "'") quote = c;
        else if (c === '(' || c === '[') depth++;
        else if (c === ')' || c === ']') depth--;
        else if (depth === 0 && sep(c, i)) { parts.push(s.slice(from, i)); from = i + 1; }
    }
    parts.push(s.slice(from));
    return parts;
}

/** A complex selector's compounds, in order, its combinators dropped. */
const compoundsOf = sel => splitTop(sel.trim(), c => /[\s>+~]/.test(c)).map(x => x.trim()).filter(Boolean);

/** A compound with what :not() and :has() hold taken out: their open state is not the compound's. */
function positive(compound) {
    let out = '', i = 0;
    while (i < compound.length) {
        const m = /^:(not|has)\(/i.exec(compound.slice(i));
        if (!m) { out += compound[i++]; continue; }
        let depth = 0, j = i + m[0].length - 1;
        for (; j < compound.length; j++) { if (compound[j] === '(') depth++; else if (compound[j] === ')' && --depth === 0) break; }
        i = j + 1;
    }
    return out;
}

/** Whether a compound stands for a layer while it is open. */
function open(compound) {
    const c = positive(compound);
    if (/:popover-open(?![\w-])|:modal(?![\w-])/i.test(c)) return true;
    const dialog = /(^|[^\w.#-])dialog(?![\w-])|[.#][\w-]*dialog/i.test(c);
    return dialog && /\[\s*open\s*[\]=~|^$*]|:open(?![\w-])/i.test(c);
}

/** Each selector of a rule nested in `parents` (none at the top), written out whole. */
function resolve(prelude, parents) {
    const own = splitTop(prelude, c => c === ',').map(s => s.trim()).filter(Boolean);
    if (!parents.length) return own;
    return parents.flatMap(p => own.map(s => (s.includes('&') ? s.replaceAll('&', p) : `${p} ${s}`)));
}

/** At-rules whose blocks hold rules read as at the top; any other at-rule's block is not read:
 *  @starting-style (how a layer opens, at the top or in a rule), @keyframes, @font-face and the like. */
const grouping = /^@(media|supports|layer|container|scope|document)\b/i;

/** Every rule of a stylesheet that sets more than display on a layer while it is open. */
export function closingFaults(css) {
    const t = blankComments(css), found = [];
    const lineAt = i => t.slice(0, i).split('\n').length;
    // Reads the items from `from` to `to` under `parents`' selectors: rules, at-rules and, inside a
    // rule (`declared` given), its declarations, each property's name put in `declared`.
    const block = (from, to, parents, declared) => {
        let i = from;
        while (i < to) {
            let j = i, depth = 0, quote = null;
            for (; j < to; j++) {
                const c = t[j];
                if (quote) { if (c === '\\') j++; else if (c === quote) quote = null; continue; }
                if (c === '"' || c === "'") quote = c;
                else if (c === '(' || c === '[') depth++;
                else if (c === ')' || c === ']') depth--;
                else if (depth === 0 && (c === '{' || c === ';' || c === '}')) break;
            }
            const prelude = t.slice(i, j), head = prelude.trim(), start = i + prelude.length - prelude.trimStart().length;
            if (j >= to || t[j] !== '{') {
                const colon = head.indexOf(':');
                if (declared && colon > 0 && !head.startsWith('@')) declared.add(head.slice(0, colon).trim().toLowerCase());
                i = j + 1; continue;
            }
            let k = j + 1; depth = 1; quote = null;
            for (; k < to && depth; k++) {
                const c = t[k];
                if (quote) { if (c === '\\') k++; else if (c === quote) quote = null; continue; }
                if (c === '"' || c === "'") quote = c; else if (c === '{') depth++; else if (c === '}') depth--;
            }
            const inner = [j + 1, k - 1];
            if (!head.startsWith('@')) rule(resolve(head, parents), start, inner);
            else if (grouping.test(head)) { if (declared) rule(parents, start, inner); else block(...inner, parents); }
            i = k;
        }
    };
    const rule = (selectors, start, [from, to]) => {
        const declared = new Set();
        block(from, to, selectors, declared);
        const properties = [...declared];
        for (const selector of selectors) {
            const parts = compoundsOf(selector);
            const ancestor = parts.slice(0, -1).some(open), subject = parts.length > 0 && open(parts.at(-1));
            const wrong = ancestor ? properties : subject ? properties.filter(p => p !== 'display') : [];
            if (wrong.length) found.push({ line: lineAt(start), selector, properties: wrong, ancestor });
        }
    };
    block(0, t.length, [], null);
    return found;
}

const skipped = new Set(['node_modules', 'dist', 'build', 'house-kit', '.git', 'target']);
function cssIn(path) {
    if (!statSync(path).isDirectory()) return [path];
    return readdirSync(path, { withFileTypes: true }).flatMap(e =>
        e.isDirectory() ? (skipped.has(e.name) ? [] : cssIn(join(path, e.name))) : e.name.endsWith('.css') ? [join(path, e.name)] : []);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const given = process.argv.slice(2);
    if (!given.length) { console.log('closing-layout: give the CSS to read, files or folders'); process.exit(1); }
    let files;
    try { files = given.flatMap(cssIn); } catch (e) { console.log(`closing-layout: ${e.message}`); process.exit(1); }
    let wrong = 0;
    for (const f of files) for (const r of closingFaults(readFileSync(f, 'utf8'))) {
        wrong++;
        console.log(`${relative(process.cwd(), f)}:${r.line}  ${r.selector}  sets ${r.properties.join(', ')} ${r.ancestor
            ? 'under a layer while it is open: its display is not held as the layer closes'
            : 'only while the layer is open: closing, only its display is held as it fades'}, so it is lost as the close begins.`);
    }
    console.log(wrong
        ? `closing-layout: ${wrong} rule(s) in ${files.length} file(s) give a layer's layout to its open state. Set it on the part itself and tie only display to being open (INTERFACE.md, A menu or panel).`
        : `closing-layout: ${files.length} file(s), no layout tied to a layer's being open`);
    process.exit(wrong ? 1 : 0);
}
