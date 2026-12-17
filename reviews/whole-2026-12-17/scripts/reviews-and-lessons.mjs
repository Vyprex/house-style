// Script 5 of 02-inventory.md § 6: reviews, lessons and the owner's dated words, for S4, S11, S12
// and the lesson-loop baseline. Read-only; rule-4-clean output (counts, dates, repo-relative
// pointers file:line, no quoted text).
//   openLessons   LESSONS.md § Open through its git history: an entry is a top-level "- **" bullet
//                 under "## Open" (to a "---" rule or the next "## "), keyed by its bold title (which
//                 may run on over its indented lines; lower case, letters and digits only);
//                 added = the first commit holding it, removed = the first later commit without it.
//                 A reworded title counts as one removed and one added. Per entry {added,
//                 removed|null, commit, days, outcome}; outcome from the removal commit: 'batch'
//                 (it removes more than BATCH entries: a pruning, sorted in its review, see
//                 prunings), else by its files 'lasting' (it also touches a template, hook, check,
//                 tool, the kit, the interface or a prompt), 'archived' (LESSONS_ARCHIVE.md only),
//                 'dropped' (neither). A proxy: a lesson lifted in an earlier commit and taken out
//                 later reads 'archived'. summary {commits, entries, open, removed, byOutcome,
//                 daysMedian, daysMax, openAgeMedian, batches [{commit, date, removed}]}
//   prunings      per PRUNINGS review file: its outcome table's rows {label: entries}, the bold
//                 Total row left out
//   archive       LESSONS_ARCHIVE.md "- **YYYY-MM-DD — Title.**" entries: {entries, byOutcome
//                 (lifted, rejected, built, notBuilt, kept, unmarked — the first marker in the entry),
//                 byMonth, recurProxy (entries naming a fault seen again: again, recur, a second time,
//                 repeated, once more, slipped), collections ("The <n>th collection" paragraphs)}
//   reviews       per reviews/ folder {date (its name's), kind (its name before the date), files,
//                 bytes, lines, firstCommit}; summary {folders, files, bytes, byKind}
//   ownerWords    lines attributing a call to the owner in house-style's documents and the projects'
//                 root records: per file {count}, items [{file, line, date|null, kind}] (kind:
//                 leftToClaude, go, pick, word); a date is the line's YYYY-MM-DD, else its MM-DD
//                 read as 2026 for months 10-12 (the projects' whole span); summary {lines, dated,
//                 byKind, byMonth, byRepo}
//   pendingEntries per house project's STATUS.md: "**For the house rules:**" and "**For the house
//                 interface:**" lines by the ## section they stand under {rules: {Next, Done, ...},
//                 interface: {...}}; a batch named before the colon ("**For the house interface
//                 (for H9):**") is an entry too
// Usage: node reviews/whole-2026-12-17/scripts/reviews-and-lessons.mjs [--house <dir>] [--projects <dir>]
//        [--out <file> | --stdout]   (default: this clone, the Projects folder beside it,
//        data/reviews-and-lessons.json)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HOUSE_PROJECTS } from './owner-kinds.mjs';

const LASTING_RE = /^(templates\/|\.claude\/hooks\/|\.githooks\/|\.agents\/|tools\/|checks\/|tests\/|kit\/|interface\/|check-shared\.sh$|(BOOTSTRAP|MIGRATE|CARRY|HEALTH|KIT|WRITE_SPEC|COLLECT|README|AGENTS|DEVELOPMENT)\.md$)/;
const RECUR_RE = /\bagain\b|\brecurr|\ba second time\b|\brepeated\b|\bonce more\b|\bslipped\b/i;
const OWNER_RE = /\bthe owner(?:'s|’s)? (?:word|call|go|pick|choice|answer|decision|wish|rule|yes|no)\b|\(the owner\b|\bthe owner (?:said|asked|chose|decided|agreed|wants|prefers|approved|picked)\b|\bleft to Claude by the owner\b|\(owner,/i;
const OWNER_DOC_DIRS = ['', 'templates', 'interface'];
const PROJECT_DOCS = ['AGENTS.md', 'STATUS.md', 'PROJECT_MANIFEST.md', 'DEVELOPMENT.md'];
const DAY_MS = 86_400_000;
const BATCH = 10;
// The reviews that sorted a batch of Open lessons, with a table "| Outcome | Entries | ..." each.
const PRUNINGS = ['reviews/whole-2026-11-28/step2.md'];

const read = (p) => readFileSync(p, 'utf8');
const countLines = (t) => (t.match(/\n/g) || []).length + (t.length && !t.endsWith('\n') ? 1 : 0);
const git = (dir, args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const round1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
const bump = (obj, key, by = 1) => { obj[key] = (obj[key] || 0) + by; };

/** The keys of LESSONS.md § Open's entries, in order. */
export function openKeys(text) {
  const lines = text.split(/\r?\n/);
  const keys = [];
  let inOpen = false;
  let inComment = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^## /.test(line)) { inOpen = /^## Open\b/.test(line); continue; }
    if (!inOpen) continue;
    if (/^---\s*$/.test(line)) { inOpen = false; continue; }
    if (line.includes('<!--')) inComment = true;
    if (inComment) { if (line.includes('-->')) inComment = false; continue; }
    if (!line.startsWith('- **')) continue;
    // A bold title may run on over the entry's indented lines.
    let head = line;
    for (let j = i + 1; j < lines.length && j <= i + 4 && !/^- \*\*.+?\*\*/.test(head) && /^\s+\S/.test(lines[j]); j++) head += ' ' + lines[j].trim();
    const m = /^- \*\*(.+?)\*\*/.exec(head);
    if (!m) continue;
    const key = m[1].toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (key && !keys.includes(key)) keys.push(key);
  }
  return keys;
}

function openLessons(house, now) {
  if (!existsSync(join(house, 'LESSONS.md'))) return { entries: [], summary: { entries: 0 } };
  const log = git(house, ['log', '--reverse', '--format=%H%x09%aI', '--', 'LESSONS.md']).trim();
  const commits = log ? log.split('\n').map((l) => { const [hash, date] = l.split('\t'); return { hash, date }; }) : [];
  const live = new Map(); // key -> {added}
  const batches = [];
  const done = [];
  for (const c of commits) {
    let text = '';
    try { text = git(house, ['show', `${c.hash}:LESSONS.md`]); } catch { text = ''; }
    const keys = new Set(openKeys(text));
    const gone = [...live.keys()].filter((key) => !keys.has(key));
    let files = [];
    if (gone.length) files = git(house, ['show', '--name-only', '--format=', c.hash]).split('\n').filter(Boolean);
    if (gone.length > BATCH) batches.push({ commit: c.hash.slice(0, 7), date: c.date.slice(0, 10), removed: gone.length });
    for (const key of gone) {
      const e = live.get(key);
      const outcome = gone.length > BATCH ? 'batch'
        : files.some((f) => LASTING_RE.test(f)) ? 'lasting'
        : files.includes('LESSONS_ARCHIVE.md') ? 'archived' : 'dropped';
      done.push({ added: e.added, removed: c.date.slice(0, 10), commit: c.hash.slice(0, 7), days: round1((Date.parse(c.date) - Date.parse(e.addedAt)) / DAY_MS), outcome });
      live.delete(key);
    }
    for (const key of keys) if (!live.has(key)) live.set(key, { added: c.date.slice(0, 10), addedAt: c.date });
  }
  const stillOpen = [...live.values()].map((e) => ({ added: e.added, removed: null, days: round1((now - Date.parse(e.addedAt)) / DAY_MS), outcome: 'open' }));
  const entries = [...done, ...stillOpen].sort((a, b) => a.added.localeCompare(b.added));
  const byOutcome = {};
  for (const e of entries) bump(byOutcome, e.outcome);
  return {
    entries,
    summary: {
      commits: commits.length,
      entries: entries.length,
      open: stillOpen.length,
      removed: done.length,
      byOutcome,
      daysMedian: round1(median(done.map((e) => e.days))),
      daysMax: done.length ? Math.max(...done.map((e) => e.days)) : null,
      openAgeMedian: round1(median(stillOpen.map((e) => e.days))),
      batches,
    },
  };
}

/** A pruning review's outcome table: the first table headed "| Outcome | Entries |", Total left out. */
export function pruneTable(text) {
  const out = {};
  let inTable = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\|\s*Outcome\s*\|\s*Entries\s*\|/i.test(line)) { inTable = true; continue; }
    if (!inTable) continue;
    if (!line.startsWith('|')) break;
    const cells = line.split('|').map((c) => c.trim());
    if (/^:?-+:?$/.test(cells[1]) || /^\*\*Total\*\*$/i.test(cells[1])) continue;
    const n = Number(cells[2].replace(/\*/g, ''));
    if (Number.isFinite(n)) out[cells[1]] = n;
  }
  return out;
}

function prunings(house) {
  const out = {};
  for (const rel of PRUNINGS) {
    const full = join(house, rel);
    if (existsSync(full)) out[rel] = pruneTable(read(full));
  }
  return out;
}

function archive(house) {
  const p = join(house, 'LESSONS_ARCHIVE.md');
  if (!existsSync(p)) return { entries: 0 };
  const lines = read(p).split(/\r?\n/);
  const entries = [];
  let cur = null;
  let collections = 0;
  for (const line of lines) {
    const m = /^- \*\*(\d{4}-\d{2}-\d{2}) — (.*)$/.exec(line);
    if (m) { cur = { date: m[1], text: m[2] }; entries.push(cur); continue; }
    if (/^The \w+ collection\b/.test(line)) collections++;
    if (cur && /^\s+\S/.test(line)) cur.text += ' ' + line.trim();
    else cur = null; // a blank or unindented line ends the entry
  }
  const byOutcome = {};
  const byMonth = {};
  let recurProxy = 0;
  for (const e of entries) {
    const titleRejected = /^Rejected\.\*\*/.test(e.text);
    const markers = [
      ['rejected', /\*\*Rejected\b/],
      ['notBuilt', /\*\*Not built\b/],
      ['lifted', /\*\*Lifted\b/],
      ['built', /\*\*Built\b/],
      ['kept', /\*\*Kept\b/],
    ].map(([k, re]) => [k, e.text.search(re)]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]);
    bump(byOutcome, titleRejected ? 'rejected' : markers.length ? markers[0][0] : 'unmarked');
    bump(byMonth, e.date.slice(0, 7));
    if (RECUR_RE.test(e.text)) recurProxy++;
  }
  return { entries: entries.length, byOutcome, byMonth, recurProxy, collections };
}

function walkFiles(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walkFiles(full, out);
    else if (e.isFile()) out.push(full);
  }
  return out;
}

function reviews(house) {
  const root = join(house, 'reviews');
  const folders = {};
  const summary = { folders: 0, files: 0, bytes: 0, byKind: {} };
  if (!existsSync(root)) return { folders, summary };
  for (const e of readdirSync(root, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const m = /^(.*?)-(\d{4}-\d{2}-\d{2})$/.exec(e.name);
    const kind = m ? m[1].replace(/-?\d+$/, '').replace(/^h$/, 'h') : e.name;
    const files = walkFiles(join(root, e.name));
    let bytes = 0;
    let lines = 0;
    for (const f of files) {
      bytes += statSync(f).size;
      if (/\.(md|txt|json|mjs|js|sh)$/i.test(f)) lines += countLines(read(f));
    }
    let firstCommit = null;
    try {
      const out = git(house, ['log', '--diff-filter=A', '--format=%aI', '--', `reviews/${e.name}`]).trim().split('\n').filter(Boolean);
      firstCommit = out.length ? out[out.length - 1].slice(0, 10) : null;
    } catch { firstCommit = null; }
    folders[e.name] = { date: m ? m[2] : null, kind, files: files.length, bytes, lines, firstCommit };
    summary.folders++;
    summary.files += files.length;
    summary.bytes += bytes;
    bump(summary.byKind, kind);
  }
  return { folders, summary };
}

/** The date a line holding an owner's call names, as YYYY-MM-DD, or null. */
export function lineDate(line) {
  const full = /\b(20\d\d-[01]\d-[0-3]\d)\b/.exec(line);
  if (full) return full[1];
  const short = /(?<![\d-])(1[0-2])-([0-3]\d)(?![\d-])/.exec(line);
  return short ? `2026-${short[1]}-${short[2]}` : null;
}

function ownerKind(line) {
  if (/left to Claude by the owner/i.test(line)) return 'leftToClaude';
  if (/owner(?:'s|’s)? go\b/i.test(line)) return 'go';
  if (/owner(?:'s|’s)? (?:pick|choice)\b|the owner (?:chose|picked)\b/i.test(line)) return 'pick';
  return 'word';
}

function ownerWords(house, projectsRoot, projects) {
  const files = [];
  for (const d of OWNER_DOC_DIRS) {
    const dir = join(house, d);
    if (!existsSync(dir)) continue;
    for (const n of readdirSync(dir).sort()) if (n.endsWith('.md')) files.push({ repo: 'house-style', rel: d ? `${d}/${n}` : n, full: join(dir, n) });
  }
  for (const p of projects) for (const n of PROJECT_DOCS) {
    const full = join(projectsRoot, p, n);
    if (existsSync(full)) files.push({ repo: p, rel: n, full });
  }
  const perFile = {};
  const items = [];
  const summary = { lines: 0, dated: 0, byKind: {}, byMonth: {}, byRepo: {} };
  for (const f of files) {
    const lines = read(f.full).split(/\r?\n/);
    const name = f.repo === 'house-style' ? f.rel : `${f.repo}/${f.rel}`;
    lines.forEach((line, i) => {
      if (!OWNER_RE.test(line)) return;
      const date = lineDate(line);
      const kind = ownerKind(line);
      items.push({ file: name, line: i + 1, date, kind });
      bump(perFile, name);
      summary.lines++;
      if (date) { summary.dated++; bump(summary.byMonth, date.slice(0, 7)); }
      bump(summary.byKind, kind);
      bump(summary.byRepo, f.repo);
    });
  }
  return { perFile, items, summary };
}

function pendingEntries(projectsRoot, projects) {
  const out = {};
  for (const p of projects) {
    const full = join(projectsRoot, p, 'STATUS.md');
    if (!existsSync(full)) continue;
    const res = { rules: {}, interface: {} };
    let section = 'top';
    for (const line of read(full).split(/\r?\n/)) {
      const h = /^## (\S+)/.exec(line);
      if (h) { section = h[1]; continue; }
      if (/\*\*For the house rules(?: \([^)]*\))?:\*\*/.test(line)) bump(res.rules, section);
      if (/\*\*For the house interface(?: \([^)]*\))?:\*\*/.test(line)) bump(res.interface, section);
    }
    out[p] = res;
  }
  return out;
}

export function analyzeReviewsAndLessons({ houseDir, projectsDir, now = Date.now() }) {
  const house = resolve(houseDir);
  const projectsRoot = resolve(projectsDir);
  const projects = HOUSE_PROJECTS.filter((p) => p !== 'house-style' && existsSync(join(projectsRoot, p)));
  const lessons = openLessons(house, now);
  const result = {
    openLessons: lessons,
    prunings: prunings(house),
    archive: archive(house),
    reviews: reviews(house),
    ownerWords: ownerWords(house, projectsRoot, projects),
    pendingEntries: pendingEntries(projectsRoot, projects),
  };
  const json = JSON.stringify(result);
  for (const p of [house, projectsRoot]) {
    const posix = p.split('\\').join('/');
    if (json.includes(posix.slice(3)) || json.includes(p.slice(3).split('\\').join('\\\\'))) throw new Error('output would hold a device path');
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
  const result = analyzeReviewsAndLessons({ houseDir: house, projectsDir: projects });
  const json = JSON.stringify(result, null, 2) + '\n';
  if (opts.stdout) process.stdout.write(json);
  else {
    const outPath = opts.out || join(reviewDir, 'data', 'reviews-and-lessons.json');
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, json);
    const l = result.openLessons.summary;
    console.log(`wrote ${relative(house, outPath).split('\\').join('/')} (${l.entries} open lessons over ${l.commits} commits, ${result.archive.entries} archived, ${result.reviews.summary.folders} review folders, ${result.ownerWords.summary.lines} owner lines, ${((Date.now() - started) / 1000).toFixed(1)} s)`);
  }
}
