// Which of a suite's checks a change to its harness bears on, read from the sources and nothing run:
// the harness's named functions (units) a changed line is in, every unit that names one of them in
// turn, and the checks whose statements name any of those. faults.mjs's harnessIn asks it.
//
// A unit: a function, a method, a const holding a function, or a const at a file's top. A check is
// found where its words are written (checkAt) and reaches back from its statement to the last
// statement that loads a page (sinceLoad): what was done to the page since then can make it pass or
// fail. A changed line in no unit, and not blank once its comments are taken out, traces to none.

/** The text with comments blanked (`text`) and with its strings, template text and regular expressions blanked too (`code`); lengths and line ends kept. */
export function mask(text) {
    const code = text.split(''), text_ = text.split(''), n = text.length;
    const blank = (arr, a, b) => { for (let k = a; k < b; k++) if (arr[k] !== '\n' && arr[k] !== '\r') arr[k] = ' '; };
    const opens = [];
    let depth = 0, i = 0;
    const before = () => {
        let j = i - 1;
        while (j >= 0 && /\s/.test(code[j])) j--;
        if (j < 0) return '';
        if (!/[\w$]/.test(code[j])) return code[j];
        let k = j;
        while (k >= 0 && /[\w$]/.test(code[k])) k--;
        return code.slice(k + 1, j + 1).join('');
    };
    // Template text from j to its end or its next ${, blanked; returns where code goes on.
    const template = j => {
        const from = j;
        while (j < n && text[j] !== '`') {
            if (text[j] === '\\') { j += 2; continue; }
            // A ${…} stays code, its braces as parentheses: an expression, never a block's end.
            if (text[j] === '$' && text[j + 1] === '{') { blank(code, from, j); code[j + 1] = '('; opens.push(depth); return j + 2; }
            j++;
        }
        blank(code, from, j);
        return j + 1;
    };
    while (i < n) {
        const ch = text[i];
        if (ch === '/' && text[i + 1] === '/') { let e = text.indexOf('\n', i); if (e < 0) e = n; blank(code, i, e); blank(text_, i, e); i = e; continue; }
        if (ch === '/' && text[i + 1] === '*') { let e = text.indexOf('*/', i + 2); e = e < 0 ? n : e + 2; blank(code, i, e); blank(text_, i, e); i = e; continue; }
        if (ch === '"' || ch === "'") {
            let j = i + 1;
            while (j < n && text[j] !== ch && text[j] !== '\n') j += text[j] === '\\' ? 2 : 1;
            blank(code, i + 1, j); i = j + 1; continue;
        }
        if (ch === '`') { i = template(i + 1); continue; }
        if (ch === '}' && opens.length && opens.at(-1) === depth) { opens.pop(); code[i] = ')'; i = template(i + 1); continue; }
        if (ch === '/') {
            const b = before();
            if (b === '' || /^[(,=:[!&|?{};+\-*%<>~^]$/.test(b) || /^(return|typeof|case|do|else|in|of|await|yield|void)$/.test(b)) {
                let j = i + 1, cls = false;
                while (j < n && text[j] !== '\n' && (cls || text[j] !== '/')) { if (text[j] === '\\') j++; else if (text[j] === '[') cls = true; else if (text[j] === ']') cls = false; j++; }
                blank(code, i + 1, j); i = j + 1; continue;
            }
        }
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        i++;
    }
    return { code: code.join(''), text: text_.join('') };
}

// Where a statement may end at a } that closes its last block: nothing after it on the line, and the next line not going on with it.
const endsAt = (code, i) => {
    const eol = code.indexOf('\n', i + 1), rest = code.slice(i + 1, eol < 0 ? code.length : eol);
    if (rest.trim()) return false;
    const next = /^\s*(\S+)/.exec(code.slice(i + 1))?.[1] ?? '';
    return !/^(\)|\]|\.|,|\?|:|&&|\|\||\+|else\b|catch\b|finally\b|while\b)/.test(next);
};

/** Where the statement going on at `i` ends: past its `;` or `,`, past a closing } that ends it, or at what closes around it. */
export function statementEnd(code, i) {
    let depth = 0;
    for (; i < code.length; i++) {
        const ch = code[i];
        if (ch === '(' || ch === '[' || ch === '{') depth++;
        else if (ch === ')' || ch === ']' || ch === '}') {
            if (--depth < 0) return i;
            if (depth === 0 && ch === '}' && endsAt(code, i)) return i + 1;
        } else if (depth === 0 && (ch === ';' || ch === ',')) return i + 1;
    }
    return code.length;
}

/** The top-level statements of masked code, as [start, end]. */
export function statements(code) {
    const out = [];
    for (let i = 0; i < code.length;) {
        if (/\s/.test(code[i])) { i++; continue; }
        let end = statementEnd(code, i);
        while (end < code.length && code[end - 1] === ',') end = statementEnd(code, end);
        if (end <= i) end = i + 1;
        out.push([i, end]);
        i = end;
    }
    return out;
}

const matchingParen = (code, i) => {
    for (let depth = 0; i < code.length; i++) {
        if (code[i] === '(') depth++;
        else if (code[i] === ')' && --depth === 0) return i;
    }
    return -1;
};
const closingBrace = (code, i) => {
    for (let depth = 0; i < code.length; i++) {
        if (code[i] === '{') depth++;
        else if (code[i] === '}' && --depth === 0) return i + 1;
    }
    return code.length;
};
const keywords = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'await', 'typeof', 'new', 'else', 'do', 'try', 'with']);
const wordsIn = s => s.match(/[A-Za-z_$][\w$]*/g) ?? [];
/** Where `name` stands as a whole word in `s`, not after a dot. */
const wordsAt = (s, name) => [...s.matchAll(/[A-Za-z_$][\w$]*/g)].filter(m => m[0] === name && s[m.index - 1] !== '.').map(m => m.index);

/**
 * The units of a file's masked code: { name, start, end, from } (`from` where what it is made of
 * begins: past its = for a const), each a function, a method, a const holding a function or a const
 * at the top. Its own words (`words`): those it names, past the units within it and their names.
 */
export function units(code) {
    const found = [];
    const add = (name, start, end, from, fn, method = false) => found.push({ name, start, end, from, fn, method });
    const isFn = rhs => {
        const m = /^\s*(async\s+)?/.exec(rhs), r = rhs.slice(m[0].length);
        if (/^function\b/.test(r) || /^[A-Za-z_$][\w$]*\s*=>/.test(r)) return true;
        if (r[0] !== '(') return false;
        const close = matchingParen(r, 0);
        return close > 0 && /^\s*=>/.test(r.slice(close + 1));
    };
    for (const m of code.matchAll(/\b(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/g)) {
        const close = matchingParen(code, m.index + m[0].length - 1), open = code.indexOf('{', close);
        if (close > 0 && open > 0) add(m[1], m.index, closingBrace(code, open), m.index + m[0].length, true);
    }
    for (const m of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=(?![=>])/g)) {
        const from = m.index + m[0].length;
        add(m[1], m.index, statementEnd(code, from), from, isFn(code.slice(from, from + 400)));
    }
    for (const m of code.matchAll(/\b(?:const|let|var)\s*\{([^{}]*)\}\s*=(?![=>])/g)) {
        const from = m.index + m[0].length, end = statementEnd(code, from);
        for (const part of m[1].split(',')) {
            const name = /([A-Za-z_$][\w$]*)\s*(?:=.*)?$/.exec(part.trim())?.[1];
            if (name) add(name, m.index, end, from, false);
        }
    }
    // A method: at a line's start, its name, its parameters, then its body.
    for (const m of code.matchAll(/^[ \t]*(?:async\s+)?(?:static\s+)?#?([A-Za-z_$][\w$]*)\s*\(/gm)) {
        if (keywords.has(m[1])) continue;
        const close = matchingParen(code, m.index + m[0].length - 1);
        if (close < 0 || !/^\s*\{/.test(code.slice(close + 1))) continue;
        const open = code.indexOf('{', close);
        add(m[1], m.index, closingBrace(code, open), m.index + m[0].length, true, true);
    }
    // Depth by the braces around a start; kept: a function, or at the top.
    const braces = [];
    for (let i = 0, open = []; i < code.length; i++) {
        if (code[i] === '{') open.push(i);
        else if (code[i] === '}' && open.length) braces.push([open.pop(), i]);
    }
    const kept = found.filter(u => u.fn || !braces.some(([o, c]) => o < u.start && c > u.start));
    for (const u of kept) {
        const inner = kept.filter(v => v !== u && v.fn && v.start >= u.from && v.end <= u.end && !(v.start === u.start && v.end === u.end));
        let own = '';
        let at = u.from;
        for (const v of inner.sort((a, b) => a.start - b.start)) { if (v.start >= at) { own += code.slice(at, v.start) + ' '; at = v.end; } }
        own += code.slice(at, u.end);
        const innerNames = new Set(inner.map(v => v.name));
        u.words = new Set(wordsIn(own).filter(w => w !== u.name && !innerNames.has(w)));
    }
    // A unit within a function is known outside it by its own name only when it leaves it: a method,
    // or named there other than to be called (returned, handed on). Otherwise a change to it is a
    // change to the function it is in, as `as` says.
    for (const u of kept) {
        u.parent = kept.filter(v => v !== u && v.fn && v.start <= u.start && v.end >= u.end && !(v.start === u.start && v.end === u.end))
            .sort((a, b) => (a.end - a.start) - (b.end - b.start))[0];
        if (!u.parent || u.method) { u.leaves = true; continue; }
        const around = code.slice(u.parent.from, u.start) + ' ' + code.slice(u.end, u.parent.end);
        u.leaves = wordsAt(around, u.name).some(i => !/^\s*\(/.test(around.slice(i + u.name.length)));
    }
    // Where a name is known (`scope`, [open, close] of the braces it is written in, or null for the
    // whole file): a unit in a block of no function's own is known in that block alone, so another
    // block's unit of the same name is another. A method, or one a function hands on, is known by its
    // name everywhere.
    for (const u of kept) u.scope = u.parent || u.method ? null : braces.filter(([o, c]) => o < u.start && c > u.start).sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]))[0] ?? null;
    for (const u of kept) { let v = u; while (!v.leaves) v = v.parent; u.as = v.name; u.asScope = v.scope; }
    return kept;
}

/** Line numbers (from 1) of positions in a text. */
export const lineFinder = text => {
    const ends = [];
    for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) ends.push(i);
    return pos => { let lo = 0, hi = ends.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (ends[mid] < pos) lo = mid + 1; else hi = mid; } return lo + 1; };
};

/**
 * Where a source writes a string that begins with `check`, each `${…}` in it standing for any words
 * (as faults.mjs's --planted reads it): the positions just past the quote, in comment-free text.
 * A string that begins with a `${…}` names a check only by a word written after it: punctuation
 * alone (`${id}: …`'s colon) or a `${…}` taking the whole check (`${failures} failed`) would let a
 * renamed check pass as written (LESSONS_ARCHIVE, 2026-11-21, twice in a day).
 */
export function checkAt(text, check) {
    const end = i => { for (let j = i + 2, depth = 0; j < text.length; j++) { if (text[j] === '{') depth++; else if (text[j] === '}' && depth-- === 0) return j + 1; } return text.length; };
    // word: whether a letter of the check has been read as written; a string that begins as words has one already.
    const from = (i, k, word) => {
        for (; k < check.length; i++, k++) {
            if (text[i] === '\\' && `'"\``.includes(text[i + 1])) i++;
            if (text.startsWith('${', i)) {
                // A ${…} stands for whole words: one written before a letter ends where a word of the check does.
                const after = end(i), letter = c => /\p{L}/u.test(c ?? '');
                for (let m = k; m <= check.length; m++) {
                    if (m === check.length ? word : !(letter(text[after]) && letter(check[m - 1])) && from(after, m, word)) return true;
                }
                return false;
            }
            if (text[i] !== check[k]) return false;
            word ||= /\p{L}/u.test(check[k]);
        }
        return word;
    };
    // Where the check's first words are written as they are; only when nowhere, where a string beginning with a ${…} could make it.
    const quoted = i => `'"\``.includes(text[i - 1]) && text[i - 2] !== '\\';
    const at = [], built = [];
    for (let i = 1; i < text.length; i++) {
        const begun = text.startsWith('${', i);
        if (quoted(i) && from(i, 0, !begun)) (begun ? built : at).push(i);
    }
    return at.length ? at : built;
}

/**
 * A source read for tracing: masked, its units, its top-level statements and their words, its lines.
 * In a suite's test file (`test`), a const at the top that holds no function is a value read once:
 * it is followed only from the checks that name it (reach), not by its name everywhere, where a
 * short one (`a`) is as often another's parameter.
 */
export function read(text, test = false) {
    const { code, text: plain } = mask(text);
    const list = units(code);
    if (test) for (const u of list) u.value = !u.fn;
    const stmts = statements(code).map(([start, end]) => ({ start, end, words: new Set(wordsIn(code.slice(start, end))) }));
    return { text, code, plain, units: list, statements: stmts, line: lineFinder(text) };
}

/**
 * The unit names a change makes changed in a harness file: for each changed line (`lines`, null for
 * every line), the innermost unit it is in; and `none`, the changed lines in no unit that hold more
 * than comments. An import or export line's names count as changed: they are what it binds; given
 * `bound`, the names whose binding the change moved (rebound), those alone, and the names themselves.
 * `seeds`, the units changed and the names an import line rebinds, for scopedClosure.
 */
export function changedUnits(file, lines, bound) {
    const all = lines ?? new Set(file.text.split('\n').map((_, i) => i + 1));
    const names = new Set(), none = [], seeds = [];
    const codeLines = file.code.split('\n'), plainLines = file.plain.split('\n');
    // What runs only when the file is run itself, never when a suite imports it.
    // Started through a link too (92902b3): the path given made real before it is compared.
    const own = file.statements.filter(s => /^if\s*\(\s*process\.argv\[1\]\s*(&&\s*realpathSync\(\s*process\.argv\[1\]\s*\)\s*)?===\s*fileURLToPath\(\s*import\.meta\.url\s*\)\s*\)/.test(file.code.slice(s.start, s.end)))
        .map(s => [file.line(s.start), file.line(s.end - 1)]);
    for (const l of all) {
        const c = codeLines[l - 1];
        // Blank once its comments are out; a line of a string or a template is still read.
        if (c === undefined || !plainLines[l - 1].trim() || own.some(([a, b]) => l >= a && l <= b)) continue;
        const inside = file.units.filter(u => file.line(u.start) <= l && file.line(Math.max(u.start, u.end - 1)) >= l)
            .sort((a, b) => (a.end - a.start) - (b.end - b.start));
        if (inside.length) { names.add(inside[0].as); seeds.push({ name: inside[0].as, scope: inside[0].asScope, value: !!inside[0].value }); continue; }
        // An import or export line: the units of this file naming what it binds.
        if (/^\s*(import|export)\b/.test(c) || /^\s*[\w$,\s{}]*\}?\s*(from\b.*)?;?\s*$/.test(c)) {
            for (const w of wordsIn(c)) {
                if (bound && !bound.has(w)) continue;
                if (bound) { names.add(w); seeds.push({ name: w, scope: null, value: false }); }
                for (const u of file.units) if (u.name === w || u.words.has(w)) { names.add(u.as); seeds.push({ name: u.as, scope: u.asScope, value: !!u.value }); }
            }
            continue;
        }
        none.push(l);
    }
    return { names, none, seeds };
}

/**
 * What each name an import binds stands for, `module:name` (`default`, `*`), read from a source's
 * comment-free text; and of two texts of one file, the names whose binding moved: added, taken out,
 * or from another module or name (rebound).
 */
export function imports(plain) {
    const out = new Map();
    for (const m of plain.matchAll(/^\s*import\s+([^'";]*?)\s*from\s*(['"])([^'"]+)\2/gm)) {
        const [, what, , from] = m;
        const braces = /\{([^}]*)\}/.exec(what), rest = what.replace(/\{[^}]*\}/, '').split(',').map(s => s.trim()).filter(Boolean);
        for (const r of rest) { const star = /^\*\s*as\s+([\w$]+)$/.exec(r); if (star) out.set(star[1], `${from}:*`); else if (/^[\w$]+$/.test(r)) out.set(r, `${from}:default`); }
        for (const part of braces ? braces[1].split(',') : []) {
            const [name, as = name] = part.trim().split(/\s+as\s+/).map(s => s.trim());
            if (name) out.set(as, `${from}:${name}`);
        }
    }
    return out;
}
export function rebound(was, now) {
    const a = imports(mask(was).text), b = imports(mask(now).text);
    return new Set([...a.keys(), ...b.keys()].filter(k => a.get(k) !== b.get(k)));
}

/**
 * The names a test file's change makes changed (closure's, by where each is known): from `seeds`
 * (changedUnits'), each unit of the test file naming one of them where it is known (unit's scope, null
 * for everywhere) in turn. No other source is followed: a suite's helpers never import its test file,
 * so a name of theirs that a test file's matches is another (checks/browser.mjs's own wait, where the
 * test file binds wait anew, would reach every check through ok). A value changed (a const at the test file's
 * top holding no function) carries on to the functions naming it, but is not itself named as changed:
 * a check reads it as it was made (reach takes the lines that make it), not wherever its name is
 * written. Returns a Map of name to the scopes it is changed in, null among them for everywhere.
 */
export function scopedClosure(test, seeds) {
    const all = new Map(), byName = new Map(), add = (name, scope, value) => {
        const key = `${name}@${scope ? scope[0] : '*'}`;
        if (all.has(key)) { if (!value) all.get(key).value = false; return false; }
        const c = { name, scope, value };
        all.set(key, c);
        byName.set(name, [...(byName.get(name) ?? []), c]);
        return true;
    };
    for (const s of seeds) add(s.name, s.scope, s.value);
    const within = (scope, at) => !scope || (scope[0] < at && scope[1] > at);
    const units = test.units.filter(u => !u.value);
    for (let grew = true; grew;) {
        grew = false;
        for (const u of units) {
            const known = [...u.words].some(w => byName.get(w)?.some(c => within(c.scope, u.start)));
            if (known && add(u.as, u.asScope, false)) grew = true;
        }
    }
    const out = new Map();
    for (const c of all.values()) if (!c.value) out.set(c.name, [...(out.get(c.name) ?? []), c.scope]);
    return out;
}

/** Whether a reach (reach's words and spans) names a changed name (scopedClosure's) where it is known: a word at its place in the test file's code. */
export function namesChanged(test, words, changed) {
    for (const [s, e] of words.spans) {
        for (const m of test.code.slice(s, e).matchAll(/[A-Za-z_$][\w$]*/g)) {
            const scopes = changed.get(m[0]), at = s + m.index;
            if (scopes?.some(sc => !sc || (sc[0] < at && sc[1] > at))) return true;
        }
    }
    return false;
}

/** Every unit name in `sources` that names, in turn, one of `names`: the names themselves and all that rest on them. */
export function closure(sources, names) {
    const out = new Set(names);
    const all = sources.flatMap(s => s.units).filter(u => !u.value);
    for (let grew = true; grew;) {
        grew = false;
        for (const u of all) if (!out.has(u.as) && [...u.words].some(w => out.has(w))) { out.add(u.as); grew = true; }
    }
    return out;
}

/**
 * The top-level statements of a suite's test file a check rests on, by how far back it reaches:
 * 'statement' its own; 'sinceLoad' back to the last that loads a page (one naming a unit that rests
 * on a load, or loading itself); 'prefix' every one before it. A check written in a function of the
 * test file reaches, besides, from each statement that names that function. `loaders` is the
 * closure of the browser's loads over the suite's sources. Returns the words of what it reaches,
 * with `spans`, where in the test file each part reached stands, as [start, end]; or null when the
 * check is not found.
 */
export function reach(test, at, how, loaders) {
    const { code } = test;
    const words = new Set(), spans = [];
    const take = (a, b) => { spans.push([a, b]); for (const w of wordsIn(code.slice(a, b))) words.add(w); };
    const loads = (a, b) => wordsIn(code.slice(a, b)).some(w => loaders.has(w));
    const seen = new Set();
    // From a position, within the blocks around it, innermost first: its statement, then back through
    // the statements before it in each block (to a load, for sinceLoad), then the block's own head.
    const from = pos => {
        if (seen.has(pos)) return;
        seen.add(pos);
        let inner = null;
        for (const [open, close] of [...blocksAround(code, pos), [-1, code.length]]) {
            const list = statementsIn(code, open + 1, close);
            const i = list.findIndex(([a, b]) => a <= pos && b > pos);
            if (i < 0) continue;
            // Its own statement whole; of a statement around its block, the head before the block.
            take(list[i][0], inner === null ? list[i][1] : inner);
            if (how === 'statement') { takeCalls(open); return; }
            for (let k = i; k > 0; k--) {
                take(...list[k - 1]);
                if (how === 'sinceLoad' && loads(...list[k - 1])) { takeCalls(open); return; }
            }
            // No load before it in this block: the block's head, and on outward; a function's body, from where it is called.
            if (open < 0 || isBody(open)) { takeCalls(open); return; }
            inner = open;
            pos = open;
        }
    };
    const isBody = open => test.units.some(u => u.fn && u.start < open && closingAt(code, open) === u.end - 1);
    // A block that is a function's body: reached, besides, from each statement that names the function.
    const takeCalls = open => {
        if (open < 0) return;
        const fn = test.units.find(u => u.fn && u.start < open && u.end > open && closingAt(code, open) === u.end - 1);
        if (!fn) return;
        for (const s of test.statements) if (s.words.has(fn.name) && !(s.start <= fn.start && s.end >= fn.end)) {
            for (const m of code.slice(s.start, s.end).matchAll(/[A-Za-z_$][\w$]*/g)) if (m[0] === fn.name) from(s.start + m.index);
        }
    };
    if (!test.statements.some(s => s.start <= at && s.end > at)) return null;
    from(at);
    // The values it reads, as they were made: each named, written before the check.
    const values = test.units.filter(u => u.value && u.start < at);
    for (let grew = true; grew;) {
        grew = false;
        for (const u of values) if (words.has(u.name) && !seen.has(u)) { seen.add(u); take(u.from, u.end); grew = true; }
    }
    return Object.assign(words, { spans });
}

/** Where the } of the { at `open` is. */
const closingAt = (code, open) => closingBrace(code, open) - 1;

/** The blocks of statements around a position, innermost first, as [open, close]: a function's body, a loop's, an if's; not an object or a ${…}. */
function blocksAround(code, pos) {
    const out = [];
    for (let depth = 0, i = pos - 1; i >= 0; i--) {
        const ch = code[i];
        if (ch === '}' || ch === ')' || ch === ']') depth++;
        else if (ch === '(' || ch === '[') { if (depth) depth--; }
        else if (ch === '{') {
            if (depth) { depth--; continue; }
            let j = i - 1;
            while (j >= 0 && /\s/.test(code[j])) j--;
            const before = code.slice(Math.max(0, j - 7), j + 1);
            const block = j < 0 || /[)};]$/.test(before) || /=>$/.test(before) || /(^|[^\w$])(else|try|finally|do)$/.test(before) || (code[j] === '{' );
            if (block && code[j] !== '$') out.push([i, closingAt(code, i)]);
        }
    }
    return out;
}

/** The statements between two positions of masked code, as [start, end]. */
function statementsIn(code, a, b) {
    const out = [];
    for (let i = a; i < b;) {
        if (/\s/.test(code[i])) { i++; continue; }
        let end = Math.min(statementEnd(code, i), b);
        while (end < b && code[end - 1] === ',') end = Math.min(statementEnd(code, end), b);
        if (end <= i) end = i + 1;
        out.push([i, end]);
        i = end;
    }
    return out;
}

/** The names a page load goes through: the browser page's own load, open and reload, and every unit resting on them. */
export const loadersOf = sources => closure(sources, ['load', 'open', 'reload']);
