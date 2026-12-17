// Script 7 of 02-inventory.md § 6: the seven house projects' code, checks and records, for S3, S4,
// S5 and S7. Read-only; only git-tracked files are read (scratch such as local/ never is).
// Rule-4-clean output: counts, dates, short hashes, repo-relative names; no quoted text.
//   health        per project: commits whose message names a health pass or HEALTH.md (HEALTH_RE;
//                 an app's own "Health" screen is none), {count, commits [{hash, date}]}; seeded
//                 [{hash, date}], those that only seed one as a backlog entry (a carry, SEEDED_RE),
//                 counted apart; and STATUS.md lines naming one (/health pass/i)
//   ownerCaught   per project: commits whose message says the owner found, saw, caught, noticed,
//                 reported, spotted, pointed out or flagged something (OWNER_CAUGHT_RE): {count,
//                 byMonth, commits [{hash, date}]}. Only what a commit records; the owner's own
//                 messages are scripts 3 and 4's.
//   kitUse        per project with a tracked house-kit/ folder, over the app's own files beside it
//                 (the house-kit's parent folder; house-kit/, proto/, concept/, tests and checks left
//                 out): {files, lines, css: {files, colourLiterals (#hex, rgb(), hsl() in CSS),
//                 tokenUses (var(--)), important, motion (transition, animation, @keyframes
//                 declarations; those set to none counted apart, motionNone: stillness, not
//                 motion), kitOverrides (selectors naming .hk- or an hk- element)},
//                 nativeControls (<button|<input|<select|<textarea and createElement of them in
//                 code), nativeWithKitClass (those on a line naming hk-), kitElementsDefined
//                 (define('hk-…') in the kit), kitElementsUsed, kitClassesDefined (.hk-… at a
//                 kit.css rule's start), kitClassesUsed (each named anywhere in the app's files)}.
//                 Proxies for Agora's kit use and Stillness; Stage 3 reads what they point at.
//   checks        per project: tracked .mjs/.js/.cjs/.sh/.ps1 files with a checks/, tests/ or test/
//                 folder in their path (node_modules, house-kit, a kit's own tests left out):
//                 {count, wired (named by basename in another tracked text file), withMissingRefs
//                 (a relative import, or a quoted repo path from the root with an extension, that
//                 no tracked file answers, node_modules and git-ignored paths such as build output
//                 left out), withOutsideRefs (a relative import reaching above the repo's root,
//                 such as a sibling house-style clone), lastTouchedMedian, stale (<= 40 names: missing refs, or
//                 unwired)}; the counts of each, and names, are proxies: a check run by hand from
//                 a document is wired, one whose page moved is caught only if it names the path.
//   prototypes    per tracked proto/ or concept/ folder: {files, bytes, importedBy (the app's code
//                 files importing from it: a prototype run inside the app, its screens the app's
//                 own, as Agora's and Manhwara's), lastCommit, appLastCommit (the rest of the
//                 repo), appCodeFiles (the app's own code files: JS, TS, CSS, HTML outside the
//                 prototypes, the kit, the house's hooks and the checks; with none, as in a
//                 Kotlin or Rust app, importedBy, classesInApp and propertiesInApp are null), classes (distinct class names in its CSS and <style>, and in its markup:
//                 literal class/className attributes and classList calls, in HTML, JS and TSX),
//                 classesInApp (of those, named in the app's tracked code), properties (--custom
//                 properties it defines), propertiesInApp}
// Usage: node reviews/whole-2026-12-17/scripts/project-quality.mjs [--projects <dir>]
//        [--out <file> | --stdout]   (default: the Projects folder beside this clone,
//        data/project-quality.json)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HOUSE_PROJECTS } from './owner-kinds.mjs';

const OWNER_CAUGHT_RE = /\bthe owner(?:'s|’s)? (?:found|saw|caught|noticed|reported|spotted|pointed out|flagged)\b|\bowner[- ]reported\b|\breported by the owner\b|\bthe owner(?:'s|’s)? (?:report|find|catch)\b/i;
const CODE_EXT = /\.(m?js|cjs|ts|tsx|jsx|css|html?)$/i;
const CHECK_EXT = /\.(m?js|cjs|sh|ps1)$/i;
const TEXT_EXT = /\.(m?js|cjs|ts|tsx|jsx|json|md|css|html?|sh|ps1|kts?|gradle|xml|ya?ml|toml|txt|py)$/i;
const MAX_TEXT = 1024 * 1024;
const MAX_LIST = 40;
const IMPORT_RE = /(?:\bfrom\s+|\bimport\s*\(?\s*|\brequire\(\s*)['"]([^'"]+)['"]/g;

const git = (dir, args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const bump = (obj, key, by = 1) => { obj[key] = (obj[key] || 0) + by; };
const countLines = (t) => (t.match(/\n/g) || []).length + (t.length && !t.endsWith('\n') ? 1 : 0);
const countRe = (t, re) => (t.match(re) || []).length;
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort();
  return s[Math.floor((s.length - 1) / 2)];
};

function trackedFiles(repo) {
  return git(repo, ['ls-files', '-z']).split('\0').filter(Boolean);
}

function readTracked(repo, rel) {
  const full = join(repo, rel);
  if (!existsSync(full)) return null;
  const st = statSync(full);
  if (!st.isFile() || st.size > MAX_TEXT) return null;
  return readFileSync(full, 'utf8');
}

/** Commits of a repo whose message matches re: [{hash, date}] newest first. */
function commitsMatching(repo, re) {
  const out = [];
  const log = git(repo, ['log', '--format=%h%x1f%as%x1f%B%x1e', '--abbrev=7']);
  for (const rec of log.split('\x1e')) {
    const [hash, date, body] = rec.replace(/^\s+/, '').split('\x1f');
    if (hash && body && re.test(body)) out.push({ hash, date });
  }
  return out;
}

const HEALTH_RE = /\bhealth[- ]pass\b|\bHEALTH\.md\b/i;
const SEEDED_RE = /\bseeds?\b[^.\n]*\bhealth[- ]pass\b|\bhealth[- ]pass\b[^.\n]*\bbacklog\b/i;

function health(repo, files) {
  const all = commitsMatching(repo, HEALTH_RE);
  const seededSet = new Set(commitsMatching(repo, SEEDED_RE).map((c) => c.hash));
  const commits = all.filter((c) => !seededSet.has(c.hash));
  const seeded = all.filter((c) => seededSet.has(c.hash));
  const status = files.includes('STATUS.md') ? readTracked(repo, 'STATUS.md') || '' : '';
  return { count: commits.length, commits, seeded, statusLines: countRe(status, /^.*health pass.*$/gim) };
}

function ownerCaught(repo) {
  const commits = commitsMatching(repo, OWNER_CAUGHT_RE);
  const byMonth = {};
  for (const c of commits) bump(byMonth, c.date.slice(0, 7));
  return { count: commits.length, byMonth, commits };
}

const isAside = (rel) => /(^|\/)(house-kit|proto|concept|node_modules|tests?|checks)(\/|$)/.test(rel);

/** Selectors of a stylesheet's rules (comments stripped), one string per rule. */
function selectors(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map((r) => r.split('{')[0].trim()).filter(Boolean);
}

function kitUse(repo, files) {
  const out = {};
  const kitDirs = [...new Set(files.map((f) => /^(.*?)house-kit\//.exec(f)).filter(Boolean).map((m) => m[1]))];
  for (const base of kitDirs) {
    const kitFiles = files.filter((f) => f.startsWith(`${base}house-kit/`));
    const appFiles = files.filter((f) => f.startsWith(base) && CODE_EXT.test(f) && !isAside(f.slice(base.length)));
    const elementsDefined = new Set();
    const classesDefined = new Set();
    for (const f of kitFiles) {
      const t = readTracked(repo, f);
      if (!t) continue;
      for (const m of t.matchAll(/define\(\s*['"](hk-[a-z0-9-]+)['"]/g)) elementsDefined.add(m[1]);
      if (f.endsWith('.css')) for (const sel of selectors(t)) for (const m of sel.matchAll(/(?:^|[\s,>+~(])\.(hk-[a-z0-9-]+)/g)) classesDefined.add(m[1]);
    }
    const r = {
      files: appFiles.length, lines: 0,
      css: { files: 0, colourLiterals: 0, tokenUses: 0, important: 0, motion: 0, motionNone: 0, kitOverrides: 0 },
      nativeControls: 0, nativeWithKitClass: 0,
      kitElementsDefined: elementsDefined.size, kitElementsUsed: 0,
      kitClassesDefined: classesDefined.size, kitClassesUsed: 0,
    };
    let all = '';
    for (const f of appFiles) {
      const t = readTracked(repo, f);
      if (t == null) continue;
      all += '\n' + t;
      r.lines += countLines(t);
      if (f.endsWith('.css')) {
        const css = t.replace(/\/\*[\s\S]*?\*\//g, '');
        r.css.files++;
        r.css.colourLiterals += countRe(css, /#[0-9a-f]{3,8}\b(?![-\w])|\b(?:rgba?|hsla?)\(/gi);
        r.css.tokenUses += countRe(css, /var\(--/g);
        r.css.important += countRe(css, /!important/g);
        const none = countRe(css, /(?:^|[;{\s])(?:transition|animation)(?:-[a-z-]+)?\s*:\s*none(?![\w-])/gim);
        r.css.motion += countRe(css, /(?:^|[;{\s])(?:transition|animation)(?:-[a-z-]+)?\s*:|@keyframes\b/gim) - none;
        r.css.motionNone += none;
        r.css.kitOverrides += selectors(css).filter((s) => !s.startsWith('@') && /\.hk-|(?:^|[\s,>+~(])hk-[a-z]/.test(s)).length;
      } else {
        for (const line of t.split(/\r?\n/)) {
          const n = countRe(line, /<(?:button|input|select|textarea)\b|createElement\(\s*['"](?:button|input|select|textarea)['"]/g);
          if (!n) continue;
          r.nativeControls += n;
          if (/hk-/.test(line)) r.nativeWithKitClass += n;
        }
      }
    }
    const named = (name) => new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(all);
    r.kitElementsUsed = [...elementsDefined].filter(named).length;
    r.kitClassesUsed = [...classesDefined].filter(named).length;
    out[base ? base.replace(/\/$/, '') : '.'] = r;
  }
  return out;
}

function lastTouched(repo, rel) {
  return git(repo, ['log', '-1', '--format=%as', '--', rel]).trim() || null;
}

function checks(repo, files, texts) {
  const fileSet = new Set(files);
  const list = files.filter((f) => CHECK_EXT.test(f) && /(^|\/)(checks|tests?)\//.test(f)
    && !/(^|\/)(node_modules|house-kit)\//.test(f) && !/(^|\/)kit\/[^/]+\/tests?\//.test(f));
  const resolves = (p) => fileSet.has(p) || ['.js', '.mjs', '.ts', '.tsx', '/index.js', '/index.ts'].some((x) => fileSet.has(p + x));
  let wired = 0;
  let withMissing = 0;
  let withOutside = 0;
  const ignoredCache = new Map();
  /** A path git ignores (build output such as web/dist/): made by a build, not missing. */
  const ignored = (p) => {
    if (!ignoredCache.has(p)) {
      let yes = true;
      try { git(repo, ['check-ignore', '-q', '--no-index', '--', p]); } catch { yes = false; }
      ignoredCache.set(p, yes);
    }
    return ignoredCache.get(p);
  };
  const stale = [];
  const dates = [];
  for (const f of list) {
    const t = texts.get(f) ?? readTracked(repo, f) ?? '';
    const name = basename(f);
    const stem = name.replace(/\.[^.]+$/, '');
    let isWired = false;
    for (const [g, other] of texts) {
      if (g === f) continue;
      if (other.includes(name) || (stem.length > 3 && new RegExp(`(?<![\\w-])${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`).test(other))) { isWired = true; break; }
    }
    let missing = 0;
    let outside = 0;
    const refTo = (p) => {
      if (p.includes('node_modules') || resolves(p)) return;
      if (p.startsWith('../')) outside++;
      else if (!ignored(p)) missing++;
    };
    for (const m of t.matchAll(IMPORT_RE)) {
      if (/^\.{1,2}\//.test(m[1])) refTo(posix.normalize(posix.join(posix.dirname(f), m[1])));
    }
    for (const m of t.matchAll(/['"`]([\w@-]+(?:\/[\w.@-]+)+\.[a-z]{1,5})['"`]/gi)) {
      if (/^(node:|https?)/.test(m[1])) continue;
      const top = m[1].split('/')[0];
      if (!files.some((x) => x.startsWith(top + '/'))) continue; // not a path from this repo's root
      refTo(m[1]);
    }
    if (isWired) wired++;
    if (missing) withMissing++;
    if (outside) withOutside++;
    if ((missing || !isWired) && stale.length < MAX_LIST) stale.push({ file: f, missingRefs: missing, wired: isWired });
    const d = lastTouched(repo, f);
    if (d) dates.push(d);
  }
  return { count: list.length, wired, unwired: list.length - wired, withMissingRefs: withMissing, withOutsideRefs: withOutside, lastTouchedMedian: median(dates), stale };
}

/** Class names a page or script writes in markup: class/className attributes holding a literal
 *  (interpolations dropped), and classList calls. */
function markupClasses(t) {
  const out = new Set();
  const take = (v) => { for (const c of v.replace(/\$\{[^}]*\}/g, ' ').split(/\s+/)) if (/^[a-z_][\w-]*$/i.test(c)) out.add(c); };
  for (const m of t.matchAll(/\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*(['"`])([^'"`]*)\3\s*\})/g)) take(m[1] ?? m[2] ?? m[4]);
  for (const m of t.matchAll(/\.classList\.(?:add|toggle|remove|contains)\(\s*['"]([\w-]+)['"]/g)) take(m[1]);
  return out;
}

function prototypes(repo, files) {
  const out = {};
  const dirs = [...new Set(files.map((f) => /^(.*?(?:^|\/)(?:proto|concept))\//.exec(f)).filter(Boolean).map((m) => m[1]))];
  // The app's own code: the house's hooks and the checks are not it (a Kotlin or Rust app's only
  // JS may be those). With none, what the app uses is unknown (null), not none.
  const appCode = files.filter((f) => CODE_EXT.test(f)
    && !/(^|\/)(proto|concept|house-kit|node_modules|\.claude|\.agents|\.githooks|checks|tests?)\//.test(f));
  const known = (n) => (appCode.length ? n : null);
  let app = '';
  for (const f of appCode) app += '\n' + (readTracked(repo, f) || '');
  for (const d of dirs) {
    const own = files.filter((f) => f.startsWith(d + '/'));
    let bytes = 0;
    const classes = new Set();
    const props = new Set();
    for (const f of own) {
      const full = join(repo, f);
      if (existsSync(full)) bytes += statSync(full).size;
      if (!CODE_EXT.test(f)) continue;
      const t = readTracked(repo, f) || '';
      if (/\.(css|html?)$/i.test(f)) {
        const css = f.endsWith('.css') ? t : [...t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
        for (const sel of selectors(css)) for (const m of sel.matchAll(/\.([a-z_][\w-]*)/gi)) classes.add(m[1]);
        for (const m of css.matchAll(/(--[\w-]+)\s*:/g)) props.add(m[1]);
      }
      if (!f.endsWith('.css')) for (const c of markupClasses(t)) classes.add(c);
    }
    const importedBy = appCode.filter((f) => [...(readTracked(repo, f) || '').matchAll(IMPORT_RE)]
      .some((m) => m[1].startsWith('.') && posix.normalize(posix.join(posix.dirname(f), m[1])).startsWith(d + '/'))).length;
    const inApp = (s) => new RegExp(`(?<![\\w-])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`).test(app);
    out[d] = {
      files: own.length,
      bytes,
      importedBy: known(importedBy),
      lastCommit: git(repo, ['log', '-1', '--format=%as', '--', d]).trim() || null,
      appLastCommit: git(repo, ['log', '-1', '--format=%as', '--', '.', `:(exclude)${d}`]).trim() || null,
      appCodeFiles: appCode.length,
      classes: classes.size,
      classesInApp: known([...classes].filter(inApp).length),
      properties: props.size,
      propertiesInApp: known([...props].filter(inApp).length),
    };
  }
  return out;
}

export function analyzeProjectQuality({ projectsDir }) {
  const root = resolve(projectsDir);
  const result = { health: {}, ownerCaught: {}, kitUse: {}, checks: {}, prototypes: {} };
  for (const p of HOUSE_PROJECTS) {
    const repo = join(root, p);
    if (p === 'house-style' || !existsSync(join(repo, '.git'))) continue;
    const files = trackedFiles(repo);
    const texts = new Map();
    for (const f of files) {
      if (!TEXT_EXT.test(f) || /(^|\/)node_modules\//.test(f)) continue;
      const t = readTracked(repo, f);
      if (t != null) texts.set(f, t);
    }
    result.health[p] = health(repo, files);
    result.ownerCaught[p] = ownerCaught(repo);
    const kit = kitUse(repo, files);
    if (Object.keys(kit).length) result.kitUse[p] = kit;
    result.checks[p] = checks(repo, files, texts);
    const proto = prototypes(repo, files);
    if (Object.keys(proto).length) result.prototypes[p] = proto;
  }
  const json = JSON.stringify(result);
  const posixRoot = root.split('\\').join('/');
  if (json.includes(posixRoot.slice(3)) || json.includes(root.slice(3).split('\\').join('\\\\'))) throw new Error('output would hold a device path');
  return result;
}

function parseArgs(argv) {
  const opts = { stdout: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--projects' && argv[i + 1]) opts.projects = resolve(argv[++i]);
    else if (argv[i] === '--out' && argv[i + 1]) opts.out = resolve(argv[++i]);
    else if (argv[i] === '--stdout') opts.stdout = true;
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opts = parseArgs(process.argv.slice(2));
  const reviewDir = dirname(dirname(fileURLToPath(import.meta.url)));
  const house = resolve(reviewDir, '..', '..');
  const projects = opts.projects || resolve(house, '..', 'Projects');
  const started = Date.now();
  const result = analyzeProjectQuality({ projectsDir: projects });
  const json = JSON.stringify(result, null, 2) + '\n';
  if (opts.stdout) process.stdout.write(json);
  else {
    const outPath = opts.out || join(reviewDir, 'data', 'project-quality.json');
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, json);
    console.log(`wrote ${relative(house, outPath).split('\\').join('/')} (${Object.keys(result.checks).length} projects, ${((Date.now() - started) / 1000).toFixed(1)} s)`);
  }
}
