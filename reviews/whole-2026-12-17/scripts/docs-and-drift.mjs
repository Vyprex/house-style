// Script 1 of 02-inventory.md § 6: house-style's documents and the projects' root files as they
// stand today, for S1, S3, S6 and S8's baselines. Read-only; rule-4-clean output (sizes, counts,
// repo-relative names).
//   houseDocs   {root, templates, interface, hooks, checks}: each {files: {name: {bytes, lines}},
//               bytes, lines}; root is house-style's *.md, hooks its own .claude/.githooks/.agents
//               hooks, checks checks/, tests/ and check-shared.sh (templates' hooks under templates)
//   startReads  per repo {bytes, parts, whole}: AGENTS.md whole + STATUS.md § Now (its heading to the
//               next "## "); a project also PROJECT_MANIFEST.md's heading lines (templates/AGENTS.md
//               *Start of session*); whole = {bytes, files} of its root *.md, what reading all costs
//   driftShared per house project from `bash check-shared.sh <projectsDir>` (exit 1 ignored):
//               {differs, behind ('H8 of H9' or null), files (".. differs from the template"),
//               textDiffLines (AGENTS.md's shared text: diff lines), other (every other problem
//               line)}; driftSharedSummary {projects, differing, byFile}; excluded projects left out
//   driftStructure per project per template file it has at its root: {missing: template ##/###
//               headings absent, extra: count of its own}; a template's <Placeholder> matches
//               anything, leading numbers ("1. ", "<N>. ") and case are ignored, fenced code skipped;
//               a file the project lacks is {absent: true}
//   driftManifest per project: backticked tokens in PROJECT_MANIFEST.md with a known extension (not
//               .db) or a trailing / (no space, <, *, :, http; not a route /x or ../x, nor elided
//               a/.../b, nor a host a.b/x), found if any file path equals or ends with it
//               (node_modules, .git, build, dist, .gradle, test-results skipped), else counted in
//               house-style when found there; npm scripts named (`npm run x`, `npm test`,
//               `npm start`) in the manifest, DEVELOPMENT.md and AGENTS.md against every
//               package.json's scripts in the tree -> {pathsNamed, pathsMissing (<= 20, sorted),
//               pathsMissingCount, pathsInHouseStyle, npmScriptsNamed, npmScriptsMissing}. A missing
//               path may be data made at run time (a .json the app writes): Stage 3 reads the list.
//   rules       standing rules of templates/AGENTS.md (§ Standing rules to the next heading,
//               "N. **title**"): {n, title, words, toolFiles: hook, check and tool files naming
//               /\brule N\b/i, sorted}; summary {rules, namedByATool, words}. Naming a rule is a
//               proxy for holding it: a comment counts as much as a refusal.
// Usage: node reviews/whole-2026-12-17/scripts/docs-and-drift.mjs [--house <dir>] [--projects <dir>]
//        [--out <file> | --stdout]   (default: this clone, the Projects folder beside it,
//        data/docs-and-drift.json)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HOUSE_PROJECTS } from './owner-kinds.mjs';

const TEMPLATE_DOCS = ['AGENTS.md', 'STATUS.md', 'PROJECT_MANIFEST.md', 'DEVELOPMENT.md', 'README.md', 'SPEC.md'];
const SKIP_DIRS = new Set(['node_modules', '.git', 'build', 'dist', '.gradle', 'test-results']);
const PATH_EXT = /\.(m?js|cjs|ts|tsx|jsx|json|md|css|html?|kts?|gradle|xml|sh|ps1|py|rs|toml|ya?ml|txt|sql|svg|png|java|bat|cmd)$/i; // no .db: a database is never committed
const RULE_FILE_DIRS = ['.claude/hooks', '.githooks', '.agents/hooks', 'templates/githooks', 'templates/claude',
  'templates/agents', 'checks', 'tools'];

const read = (p) => readFileSync(p, 'utf8');
const toPosix = (p) => p.split('\\').join('/');
const countLines = (t) => (t.match(/\n/g) || []).length + (t.length && !t.endsWith('\n') ? 1 : 0);

// Every file under dir (recursively, SKIP_DIRS left out), as paths relative to base with '/'.
function walk(dir, base = dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) walk(join(dir, e.name), base, out);
    } else if (e.isFile()) out.push(toPosix(relative(base, join(dir, e.name))));
  }
  return out;
}

function sizeGroup(root, rels) {
  const files = {};
  let bytes = 0;
  let lines = 0;
  for (const rel of [...rels].sort()) {
    const buf = readFileSync(join(root, rel));
    const f = { bytes: buf.length, lines: countLines(buf.toString('utf8')) };
    files[rel] = f;
    bytes += f.bytes;
    lines += f.lines;
  }
  return { files, bytes, lines };
}

const rootMd = (dir) => (existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.md') && statSync(join(dir, n)).isFile()) : []);

function houseDocs(house) {
  const under = (...dirs) => dirs.flatMap((d) => walk(join(house, d)).map((r) => `${d}/${r}`));
  return {
    root: sizeGroup(house, rootMd(house)),
    templates: sizeGroup(house, under('templates')),
    interface: sizeGroup(house, under('interface')),
    hooks: sizeGroup(house, under('.claude/hooks', '.githooks', '.agents/hooks')),
    checks: sizeGroup(house, [...under('checks', 'tests'), ...(existsSync(join(house, 'check-shared.sh')) ? ['check-shared.sh'] : [])]),
  };
}

// The lines of text (endings kept) with a flag for those inside fenced code.
function linesOf(text) {
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) || [];
  let fenced = false;
  return lines.map((raw) => {
    const isFence = /^\s*(```|~~~)/.test(raw);
    const inCode = fenced || isFence;
    if (isFence) fenced = !fenced;
    return { raw, line: raw.replace(/\r?\n$/, ''), inCode };
  });
}

// STATUS.md § Now: its heading line up to (not including) the next "## " heading.
function statusNow(text) {
  let on = false;
  let out = '';
  for (const { raw, line, inCode } of linesOf(text)) {
    if (!inCode && /^## /.test(line)) {
      if (on) break;
      on = /^## Now\b/.test(line);
    }
    if (on) out += raw;
  }
  return Buffer.byteLength(out);
}

function manifestHeadings(text) {
  return linesOf(text)
    .filter(({ line, inCode }) => !inCode && /^#{1,6} /.test(line))
    .reduce((n, { line }) => n + Buffer.byteLength(line) + 1, 0);
}

function startRead(dir, isProject) {
  const size = (n) => (existsSync(join(dir, n)) ? statSync(join(dir, n)).size : 0);
  const parts = {
    agents: size('AGENTS.md'),
    statusNow: existsSync(join(dir, 'STATUS.md')) ? statusNow(read(join(dir, 'STATUS.md'))) : 0,
  };
  if (isProject) parts.manifestHeadings = existsSync(join(dir, 'PROJECT_MANIFEST.md')) ? manifestHeadings(read(join(dir, 'PROJECT_MANIFEST.md'))) : 0;
  const files = Object.fromEntries(rootMd(dir).sort().map((n) => [n, size(n)]));
  return {
    bytes: Object.values(parts).reduce((a, b) => a + b, 0),
    parts,
    whole: { bytes: Object.values(files).reduce((a, b) => a + b, 0), files },
  };
}

// Git's own bash on Windows (as templates/agents/hooks/agy.mjs finds it), so WSL's is never taken.
function findBash() {
  if (process.platform !== 'win32') return 'bash';
  try {
    let dir = execFileSync('git', ['--exec-path'], { encoding: 'utf8', windowsHide: true }).trim();
    for (let i = 0; i < 4; i++) {
      for (const rel of ['bin/bash.exe', 'usr/bin/bash.exe']) if (existsSync(join(dir, rel))) return join(dir, rel);
      dir = dirname(dir);
    }
  } catch {
    // fall back to PATH
  }
  return 'bash';
}

const DIFF_LINE = /^([<>]( |$)|---$|\d+(,\d+)?[acd]\d+(,\d+)?$)/;

export function parseCheckShared(output, projects) {
  const wanted = new Set(projects);
  const byProject = {};
  let cur = null;
  for (const line of output.replace(/\r/g, '').split('\n')) {
    const head = /^(\S[^:]*): (in sync|DIFFERS)(.*)$/.exec(line);
    if (head) {
      cur = null;
      if (!wanted.has(head[1])) continue;
      const behind = /house interface: (H\d+ of H\d+), behind/.exec(head[3]);
      cur = byProject[head[1]] = { differs: head[2] === 'DIFFERS', behind: behind ? behind[1] : null, files: [], textDiffLines: 0, other: [] };
    } else if (cur && line.startsWith('    ')) {
      const p = line.slice(4);
      const file = /^(\S+) differs from the template$/.exec(p);
      if (file) cur.files.push(file[1]);
      else if (DIFF_LINE.test(p)) cur.textDiffLines++;
      else cur.other.push(p);
    }
  }
  const byFile = {};
  for (const r of Object.values(byProject)) for (const f of r.files) byFile[f] = (byFile[f] || 0) + 1;
  const summary = {
    projects: Object.keys(byProject).length,
    differing: Object.values(byProject).filter((r) => r.differs).length,
    byFile,
  };
  return { byProject, summary };
}

function driftShared(house, projectsDir, projects) {
  const r = spawnSync(findBash(), ['check-shared.sh', projectsDir], { cwd: house, encoding: 'utf8', windowsHide: true, maxBuffer: 64 << 20 });
  if (r.error || (r.status !== 0 && r.status !== 1)) throw new Error(`check-shared.sh failed: ${r.error ? r.error.message : `exit ${r.status}`}`);
  return parseCheckShared(r.stdout, projects);
}

const normHeading = (h) => h.trim().replace(/^(\d+|<N>)\.\s+/i, '').replace(/\s+/g, ' ').toLowerCase();

function headingsOf(text) {
  return linesOf(text)
    .filter(({ line, inCode }) => !inCode && /^#{2,3} /.test(line))
    .map(({ line }) => line.replace(/^#{2,3} /, '').trim());
}

function templateMatcher(heading) {
  const parts = normHeading(heading).split(/<[^>]+>/).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${parts.join('.*')}$`, 'i');
}

export function structureDrift(templateText, projectText) {
  const tpl = headingsOf(templateText).map((h) => ({ shown: h.replace(/\s*<[^>]+>\s*/g, ' ').trim(), re: templateMatcher(h) }));
  const own = headingsOf(projectText).map(normHeading);
  const missing = tpl.filter((t) => !own.some((h) => t.re.test(h))).map((t) => t.shown);
  const extra = own.filter((h) => !tpl.some((t) => t.re.test(h))).length;
  return { missing, extra };
}

function driftStructure(house, dir) {
  const out = {};
  for (const name of TEMPLATE_DOCS) {
    const tplPath = join(house, 'templates', name);
    if (!existsSync(tplPath)) continue;
    const own = join(dir, name);
    out[name] = existsSync(own) ? structureDrift(read(tplPath), read(own)) : { absent: true };
  }
  return out;
}

function manifestTokens(text) {
  const tokens = new Set();
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    const t = m[1].trim();
    // Not a path in the tree: a URL or route, one outside the repo, one elided, a host name.
    if (/[\s<*:]/.test(t) || /^https?/i.test(t) || /^(\/|\.\.\/)/.test(t) || /\.\.\.|…/.test(t) || /^[^/.]+\.[^/]+\//.test(t)) continue;
    if (t.endsWith('/') || PATH_EXT.test(t)) tokens.add(t.replace(/^\.\//, ''));
  }
  return [...tokens];
}

const NPM_RE = /\bnpm (?:run(?:-script)? ([\w:.-]+)|(test|start)\b)/g;

// A tree's files and folders, to look a named path up in.
function treeOf(dir) {
  const files = walk(dir);
  const dirs = new Set();
  for (const f of files) {
    const parts = f.split('/');
    for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/'));
  }
  return { files, dirs: [...dirs] };
}

const endsAt = (p, t) => p === t || p.endsWith(`/${t}`);
const inTree = (tree, t) => (t.endsWith('/') ? tree.dirs.some((p) => endsAt(p, t.replace(/\/+$/, ''))) : tree.files.some((p) => endsAt(p, t)));

function driftManifest(dir, houseTree) {
  const tree = treeOf(dir);
  const files = tree.files;
  const manifest = existsSync(join(dir, 'PROJECT_MANIFEST.md')) ? read(join(dir, 'PROJECT_MANIFEST.md')) : '';
  const tokens = manifestTokens(manifest);
  const notHere = tokens.filter((t) => !inTree(tree, t));
  // A house-style file a manifest names (CARRY.md, the kit's tools) is not the project's to hold.
  const inHouse = notHere.filter((t) => inTree(houseTree, t));
  const missing = notHere.filter((t) => !inHouse.includes(t)).sort();

  const named = new Set();
  for (const n of ['PROJECT_MANIFEST.md', 'DEVELOPMENT.md', 'AGENTS.md']) {
    if (!existsSync(join(dir, n))) continue;
    for (const m of read(join(dir, n)).matchAll(NPM_RE)) named.add(m[1] || m[2]);
  }
  const scripts = new Set();
  for (const f of files.filter((p) => p === 'package.json' || p.endsWith('/package.json'))) {
    try {
      Object.keys(JSON.parse(read(join(dir, f))).scripts || {}).forEach((s) => scripts.add(s));
    } catch {
      // an unreadable package.json names no scripts
    }
  }
  return {
    pathsNamed: tokens.length,
    pathsMissing: missing.slice(0, 20),
    pathsMissingCount: missing.length,
    pathsInHouseStyle: inHouse.length,
    npmScriptsNamed: named.size,
    npmScriptsMissing: [...named].filter((s) => !scripts.has(s)).sort(),
  };
}

export function standingRules(agentsTemplate) {
  const rules = [];
  let on = false;
  let cur = null;
  for (const { line, inCode } of linesOf(agentsTemplate)) {
    if (!inCode && /^#{1,6} /.test(line)) {
      if (on) break;
      on = /^## Standing rules\b/.test(line);
      continue;
    }
    if (!on) continue;
    // The bold title may run over more than one line.
    const m = /^(\d+)\. (\*\*.*)$/.exec(line);
    if (m) {
      cur = { n: Number(m[1]), text: m[2] };
      rules.push(cur);
    } else if (cur) cur.text += ` ${line}`;
  }
  return rules.map(({ n, text }) => ({
    n,
    title: (/^\*\*(.+?)\*\*/.exec(text)?.[1] ?? '').replace(/`/g, '').replace(/\s+/g, ' ').trim(),
    words: text.replace(/[*`]/g, '').split(/\s+/).filter(Boolean).length,
  }));
}

function rulesHeld(house) {
  const tplPath = join(house, 'templates', 'AGENTS.md');
  const rules = existsSync(tplPath) ? standingRules(read(tplPath)) : [];
  const toolFiles = [
    ...RULE_FILE_DIRS.flatMap((d) => walk(join(house, d)).map((r) => `${d}/${r}`)),
    ...(existsSync(join(house, 'check-shared.sh')) ? ['check-shared.sh'] : []),
  ].filter((f) => !f.endsWith('.json') || f.includes('hooks'));
  const texts = toolFiles.map((f) => [f, read(join(house, f))]);
  const standing = rules.map((r) => {
    const re = new RegExp(`\\brule ${r.n}\\b`, 'i');
    return { ...r, toolFiles: texts.filter(([, t]) => re.test(t)).map(([f]) => f).sort() };
  });
  return {
    standing,
    summary: {
      rules: standing.length,
      namedByATool: standing.filter((r) => r.toolFiles.length).length,
      words: standing.reduce((a, r) => a + r.words, 0),
    },
  };
}

export function analyzeDocsAndDrift({ houseDir, projectsDir }) {
  const house = resolve(houseDir);
  const projectsRoot = resolve(projectsDir);
  const projects = HOUSE_PROJECTS.filter((p) => p !== 'house-style' && existsSync(join(projectsRoot, p)));

  const startReads = { 'house-style': startRead(house, false) };
  const driftStructureOut = {};
  const driftManifestOut = {};
  const houseTree = treeOf(house);
  for (const p of projects) {
    const dir = join(projectsRoot, p);
    startReads[p] = startRead(dir, true);
    driftStructureOut[p] = driftStructure(house, dir);
    driftManifestOut[p] = driftManifest(dir, houseTree);
  }
  const shared = driftShared(house, projectsRoot, projects);

  const result = {
    houseDocs: houseDocs(house),
    startReads,
    driftShared: shared.byProject,
    driftSharedSummary: shared.summary,
    driftStructure: driftStructureOut,
    driftManifest: driftManifestOut,
    rules: rulesHeld(house),
  };
  const json = JSON.stringify(result);
  for (const p of [house, projectsRoot]) {
    if (json.includes(toPosix(p).slice(3)) || json.includes(p.slice(3).split('\\').join('\\\\'))) throw new Error('output would hold a device path');
  }
  return result;
}

function parseArgs(argv) {
  const opts = { stdout: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--house' && argv[i + 1]) opts.house = resolve(argv[++i]);
    else if (argv[i] === '--projects' && argv[i + 1]) opts.projects = resolve(argv[++i]);
    else if (argv[i] === '--out' && argv[i + 1]) opts.out = resolve(argv[++i]);
    else if (argv[i] === '--stdout') opts.stdout = true;
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opts = parseArgs(process.argv.slice(2));
  const reviewDir = dirname(dirname(fileURLToPath(import.meta.url)));
  const house = opts.house || resolve(reviewDir, '..', '..');
  const projects = opts.projects || resolve(house, '..', 'Projects');
  const started = Date.now();
  const result = analyzeDocsAndDrift({ houseDir: house, projectsDir: projects });
  const json = JSON.stringify(result, null, 2) + '\n';
  if (opts.stdout) process.stdout.write(json);
  else {
    const outPath = opts.out || join(reviewDir, 'data', 'docs-and-drift.json');
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, json);
    const s = result.driftSharedSummary;
    console.log(`wrote ${toPosix(relative(house, outPath))} (${Object.keys(result.startReads).length} repos, ${s.differing} of ${s.projects} differing, ${result.rules.summary.namedByATool} of ${result.rules.summary.rules} rules named by a tool, ${((Date.now() - started) / 1000).toFixed(1)} s)`);
  }
}
