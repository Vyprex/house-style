// The git half of the Stage 3a top-up (03-topup-contract.md, *The git index*): the commits of the
// house repositories with their units and roles, the join of each to the session that made it, the
// review episodes and finders, rules 14 and Stillness, and buildReport, which both readers call for
// the whole output. Every count made from a session alone is in topup-ab.mjs.
// It only reads the repositories. Word lists are declared here, upper-case, for the reviewer.
import { execFileSync } from 'node:child_process';
import { observed } from './topup-runners.mjs';
import {
  aggregate, assertClean, bump, commitCalls, CONTRACT, findSignals, guardBlob, halfMonth, isCarriedOver, NOTES, normPath,
  observedFinder, segmentsOf, WINDOW_A, WINDOW_B, workKind,
} from './topup-ab.mjs';

const DAY = 86_400_000;
/** Commits are read from this long before window B, so a unit shown before a window is known as such. */
export const LEAD = 14 * DAY;
const SLACK = 2_000; // git keeps whole seconds
const NEAR = 5 * 60_000; // the interval join: a session with events on both sides this near

// ---------------------------------------------------------------------------------------------
// Reading git

function git(dir, args, input) {
  return execFileSync('git', ['-c', 'core.quotepath=false', '--literal-pathspecs', '-C', dir, ...args], {
    encoding: 'utf8',
    input,
    maxBuffer: 1 << 30,
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

/** The commits reachable from HEAD since a time, parents before children, with the files each touches. */
export function readCommits(dir, since = WINDOW_B - LEAD, revision = 'HEAD') {
  const raw = git(dir, [
    'log', '--reverse', '--date-order', '--no-renames', '--name-status', `--since=${new Date(since).toISOString()}`,
    '--format=%x1e%H%x1f%at%x1f%ct%x1f%P%x1f%s%x1f%b%x1f', revision,
  ]);
  return raw.split('\x1e').slice(1).map((chunk) => {
    const [hash, at, ct, parents, subject, body, names] = chunk.split('\x1f');
    const files = names.split(/\r?\n/).filter(Boolean).map((line) => {
      const [status, path] = line.split('\t');
      return { status: status[0], path };
    });
    return { hash, at: at * 1000, ct: ct * 1000, parents: parents.split(' ').filter(Boolean), subject, body, files };
  });
}

/** One file at many commits, in one git process: a Map of hash to text, null where it is not there. */
export function fileAt(dir, hashes, path) {
  const out = new Map();
  if (!hashes.length) return out;
  const raw = execFileSync('git', ['-C', dir, 'cat-file', '--batch'], {
    input: hashes.map((h) => `${h}:${path}\n`).join(''),
    maxBuffer: 1 << 30,
    windowsHide: true,
  });
  let at = 0;
  for (const hash of hashes) {
    const end = raw.indexOf(10, at);
    const head = raw.toString('utf8', at, end);
    at = end + 1;
    const size = head.match(/^[0-9a-f]+ blob (\d+)$/);
    if (!size) {
      out.set(hash, null);
      continue;
    }
    out.set(hash, raw.toString('utf8', at, at + Number(size[1])).replace(/\r\n/g, '\n'));
    at += Number(size[1]) + 1;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// A document by section and by item

const NOW_LABELS = 'Round|Build|Done this session|In flight|Left on disk|Exact next step|Not yet confirmed|Waiting on the owner|Open questions?';
const LABEL_RE = new RegExp(`^\\*\\*(${NOW_LABELS})\\b[^*\\n]*:\\*\\*`, 'i');
const INLINE_LABEL_RE = new RegExp(`[ \\t]+(?=\\*\\*(?:${NOW_LABELS})\\b[^*\\n]*:\\*\\*)`, 'gi');

/**
 * A document as [{ section, sub, text }]: a list item or a paragraph each, its wrapping undone.
 * `sub` is the ### heading, or in § Now the field (*Round*, *Not yet confirmed …*) it stands under.
 */
export function itemsOf(text) {
  const items = [];
  let section = '';
  let sub = '';
  let open = null;
  const end = () => {
    if (open?.text.trim()) items.push({ ...open, text: open.text.trim() });
    open = null;
  };
  const begin = (words) => {
    end();
    open = { section, sub, text: words };
  };
  let inNow = false;
  // Only § Now has fields within a line; elsewhere `- **Round 5 — …:**` opens an item.
  const lines = (text ?? '').replace(/<!--[\s\S]*?-->/g, '').split('\n').flatMap((line) => {
    if (/^#{1,2}\s/.test(line)) inNow = /^#{1,2}\s+Now\b/i.test(line);
    return inNow ? line.replace(INLINE_LABEL_RE, '\n').split('\n') : [line];
  });
  for (const line of lines) {
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      end();
      if (heading[1].length <= 2) {
        section = heading[2].trim();
        sub = '';
      } else sub = heading[2].trim();
      continue;
    }
    const label = /^Now\b/i.test(section) && line.match(LABEL_RE);
    if (label) {
      sub = label[1].toLowerCase();
      begin(line.slice(label[0].length).trim());
    } else if (!line.trim() || /^\s*-{3,}\s*$/.test(line)) end();
    else if (/^\s*(?:[-*+]|\d+[.)])\s+/.test(line)) begin(line.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, ''));
    else if (open) open.text += ` ${line.trim()}`;
    else begin(line.trim());
  }
  end();
  return items;
}

const wordsOf = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);

/** True when two items share at least half their words: the same item, reworded or wrapped anew. */
export function sameItem(a, b) {
  const x = wordsOf(a);
  const y = wordsOf(b);
  if (!x.size || !y.size) return x.size === y.size;
  let shared = 0;
  for (const w of x) if (y.has(w)) shared++;
  return shared / Math.max(x.size, y.size) >= 0.5;
}

/** The items of `after` that `before` does not hold, each old item answering for one new one. */
export function newItems(before, after) {
  const left = before.map((i) => i.text);
  const unmatched = after.filter((i) => {
    const at = left.indexOf(i.text);
    if (at !== -1) left.splice(at, 1);
    return at === -1;
  });
  return unmatched.filter((i) => {
    const at = left.findIndex((old) => sameItem(old, i.text));
    if (at !== -1) left.splice(at, 1);
    return at === -1;
  });
}

// ---------------------------------------------------------------------------------------------
// Units

const UNIT_RE = /\b([Rr]ound|[Ss]creen|[Ss]tage|[Pp]art)s?\s+(\d+[a-z]?|[A-HJ-Z])\b/g;
const NARROWEST = ['screen', 'round', 'stage', 'part'];

/** The numbered units a text names, of its narrowest kind alone (Part 1 — Screen 4 is screen-4). */
export function unitsIn(text) {
  const found = [...(text ?? '').matchAll(UNIT_RE)].map((m) => ({ kind: m[1].toLowerCase(), name: `${m[1]}-${m[2]}`.toLowerCase() }));
  const kind = NARROWEST.find((k) => found.some((f) => f.kind === k));
  return [...new Set(found.filter((f) => f.kind === kind).map((f) => f.name))];
}

/** The unit of § Now's *Round*: numbered, `{ free }` for words alone, or null for none in flight. */
export function unitOfNow(round) {
  const text = (round ?? '').replace(/\*/g, '').trim();
  if (!text || /^(?:none|nothing|no\b|<)/i.test(text)) return null;
  const led = text.match(/^(\d+[a-z]?)\b/);
  if (led) return { name: `round-${led[1]}` };
  const [first] = unitsIn(text);
  return first ? { name: first } : { free: text.split(/[(.;:]/)[0].trim() };
}

// ---------------------------------------------------------------------------------------------
// Roles

// Ready for the owner, said in a subject.
export const READY_RE = /\b(?:for|await\w*|wait\w*\s+(?:on|for))\s+(?:the\s+)?owner'?s?\s+(?:\w+\s+)?(?:check|look|try|trial|review|sign-?off|confirmation)\b|\bready\s+for\s+(?:the\s+)?(?:owner|review|sign-?off)\b|\bwith\s+the\s+owner\b/i;
// The owner's feedback, rejection, rework or report, in a subject or a new § Now item.
export const FEEDBACK_RE = /\bowner'?s?\b[^.;]{0,60}\b(?:feedback|reject\w*|reported|reports?|finds?|found|flag(?:s|ged)|verdict|noticed|saw)\b|\b(?:browser\s+)?review\s+(?:feedback|findings|items)\b|\bbrowser\s+review\b(?!\s+(?:at|on|of|steps|url)\b)|\bfeedback\b|\brejection\b/i;
// A review still to come, as a handover asks for it: it is no feedback and found nothing.
const AHEAD_RE = new RegExp([
  /\b(?:ready|pending|wait\w*|await\w*)\s+(?:(?:on|for)\s+)?(?:the\s+)?(?:owner|(?:browser\s+)?review|feedback|sign-?off)\b[^.;,()]*/,
  /\bfor\s+(?:the\s+)?(?:owner(?:'?s)?\s+(?:browser\s+)?|browser\s+)(?:review|feedback|check|look)\b(?!\s+(?:feedback|findings|items|points|notes)\b)/,
  /\bany\s+(?:\w+\s+)?feedback\b/,
].map((re) => re.source).join('|'), 'gi');
/** A text without the reviews it only waits for. */
const withoutAhead = (text) => text.replace(AHEAD_RE, ' ');
/** True when a text records feedback received. */
export const tellsFeedback = (text) => FEEDBACK_RE.test(withoutAhead(text));
// The owner's word that a thing is right.
export const WORD_RE = /\bconfirm(?:s|ed|ation)\b|\bsigned?[- ]off\b|\bagreed\b|\bagreement\b|\bapproved\b|\bowner'?s\s+(?:word|look|go|yes)\b|["“](?:[^"”]{0,30}\b)?(?:works|worked|fine|good|great|perfect)\b/i;
// A subject that closes a unit on that word; a plan agreed is no confirmation of what was built.
const CLOSING_RE = /\bconfirm(?:s|ed|ation)\b|\bsign(?:ed)?[- ]off\b|\bclos(?:es|ed|e)\b[^.]*\bowner'?s\s+(?:word|look|go)\b|\bagreement\b|\b(?:screen|round|part|stage)\s+\w+\s+agreed\b/i;
const PLAN_RE = /\b(?:plans?|planned|proposals?|spec|design|scope\s+agreed|pre-review|waiting|awaiting|not\s+(?:yet\s+)?confirmed|unconfirmed)\b/i;
const NO_LOOK_RE = /\bno\s+look\s+asked\b|\bwithout\s+(?:trying|a\s+look|a\s+try)\b|\buntried\b/i;
const FIX_RE = /\b(?:fix(?:es|ed|ing)?|mend(?:s|ed|ing)?|bug|broken|regression|revert(?:s|ed)?|undo|repair(?:s|ed)?|hotfix|patch(?:ed)?)\b/i;
const NOTHING_RE = /^\W*(?:none|nothing|no\b|§\s*Next|see\b|<)/i;

const isDoc = (path) => /\.(?:md|txt)$/i.test(path);
const ASIDE_RE = /(?:^|\/)(?:tests?|checks?|reviews|docs|measure|fixtures|\.githooks|\.claude|\.agents)\/|\.(?:test|spec)\.\w+$|Test\//;
/** A file of what is delivered: no document, test, check or hook. */
export const isProduct = (path) => !isDoc(path) && !ASIDE_RE.test(path);

const changesStatus = (commit) => commit.files.some((f) => f.path === 'STATUS.md');
/** The items a commit adds to a section of STATUS.md, or to the fields of it that `sub` takes. */
function addedItems(commit, before, after, section, sub) {
  const part = (items) => items.filter((i) => section.test(i.section) && (!sub || sub.test(i.sub)));
  return changesStatus(commit) ? newItems(part(before), part(after)) : [];
}

/** A commit's roles by its words and its documents' new items; `rework` needs the others (indexRepo). */
export function rolesOf(commit, before, after) {
  if (commit.parents.length > 1) return [];
  const roles = [];
  const touchesStatus = changesStatus(commit);
  const added = (section, sub) => addedItems(commit, before, after, section, sub);
  const unconfirmed = added(/^Now\b/i, /^not yet confirmed/).filter((i) => !NOTHING_RE.test(i.text));
  // Not the next step, nor what waits on the owner: those ask for feedback.
  const told = added(/^Now\b/i, /^(?:round|done this session|in flight)/);
  const done = added(/^Done\b/i);
  const waiting = added(/^Next\b/i, /^waiting checks/i);
  const { subject } = commit;

  if (unconfirmed.length || READY_RE.test(subject)) roles.push('shown');
  if (touchesStatus && (tellsFeedback(subject) || told.some((i) => tellsFeedback(i.text)))) roles.push('corrected');
  const noLook = done.some((i) => NO_LOOK_RE.test(i.text)) || NO_LOOK_RE.test(subject);
  if (done.some((i) => WORD_RE.test(i.text) && !NO_LOOK_RE.test(i.text)) || (touchesStatus && CLOSING_RE.test(subject) && !PLAN_RE.test(subject))) {
    roles.push('confirmed');
  }
  if (noLook || waiting.length) roles.push('deferred');
  if (FIX_RE.test(subject) && commit.files.some((f) => !isDoc(f.path))) roles.push('fix');
  return roles;
}

/** The numbered unit a closing commit's new § Done item is of: its title's, or with no title the one it names alone. */
function unitClosed(commit, before, after) {
  for (const { text } of addedItems(commit, before, after, /^Done\b/i)) {
    if (!WORD_RE.test(text) && !NO_LOOK_RE.test(text)) continue;
    const title = text.match(/^\*\*(.+?)\*\*/)?.[1];
    const units = unitsIn(title ?? text);
    if (title ? units.length : units.length === 1) return units[0];
  }
  return null;
}

/** The commits of one repository with their units and roles, in order. */
export function indexRepo(project, dir, since = WINDOW_B - LEAD) {
  const commits = readCommits(dir, since).map((c) => ({ ...c, project }));
  const status = fileAt(dir, [...new Set(commits.flatMap((c) => [c.hash, ...c.parents.slice(0, 1)]))], 'STATUS.md');
  const parsed = new Map();
  const items = (hash) => {
    const text = status.get(hash) ?? '';
    if (!parsed.has(text)) parsed.set(text, itemsOf(text));
    return parsed.get(text);
  };
  const free = [];
  const nameOf = (now) => {
    if (!now) return null;
    if (now.name) return now.name;
    let n = free.findIndex((known) => sameItem(known, now.free));
    if (n === -1) n = free.push(now.free) - 1;
    return `unit-${n + 1}`;
  };
  const roundOf = (list) => unitOfNow(list.find((i) => /^Now\b/i.test(i.section) && i.sub === 'round')?.text);
  const phase = new Map(); // a unit's `shown`, until its `confirmed` or `deferred`
  for (const c of commits) {
    const after = items(c.hash);
    const before = c.parents.length ? items(c.parents[0]) : [];
    c.roles = rolesOf(c, before, after);
    // A closing commit already writes the next round into § Now, so it is of the one before.
    const closes = c.roles.includes('confirmed') || c.roles.includes('deferred');
    const closed = closes ? unitClosed(c, before, after) ?? nameOf(roundOf(before)) : null;
    const now = closed ?? nameOf(roundOf(after));
    const inBody = unitsIn(c.body);
    // A body may name other units in passing: it decides only when it names one.
    c.unit = unitsIn(c.subject)[0] ?? (inBody.length === 1 ? inBody[0] : null) ?? now;
    if (c.unit === null || c.parents.length > 1) continue;
    if (phase.get(c.unit) === 'shown' && c.files.some((f) => isProduct(f.path))) c.roles.push('rework');
    if (c.roles.includes('confirmed')) phase.set(c.unit, 'confirmed');
    else if (c.roles.includes('shown') && phase.get(c.unit) !== 'confirmed') phase.set(c.unit, 'shown');
    else if (c.roles.includes('deferred') && phase.get(c.unit) === 'shown') phase.set(c.unit, 'deferred');
  }
  return commits;
}

// ---------------------------------------------------------------------------------------------
// The join

/** Gives every commit `join` and, where one session made it, `session` (its place in the list). */
export function joinCommits(commits, sessions) {
  const calls = sessions.flatMap((s, session) => commitCalls(s).map((call) => ({ ...call, session, own: s.project })));
  const within = (c, start, end) => [c.at, c.ct].some((t) => t >= start - SLACK && t <= end + SLACK);
  // What each call's span holds: more than one repository there asks for the one it means.
  const held = calls.map((call) => new Set(commits.filter((c) => within(c, call.start, call.end)).map((c) => c.project)));
  const means = (call, i, project) =>
    call.repos.length ? call.repos.includes(project) : held[i].size === 1 || call.own === project;
  for (const c of commits) {
    const hits = calls.filter((call, i) => within(c, call.start, call.end) && means(call, i, c.project));
    // A call naming or living in the repository is taken before one that only overlaps in time.
    const sure = hits.filter((h) => h.repos.includes(c.project) || h.own === c.project);
    let found = [...new Set((sure.length ? sure : hits).map((h) => h.session))];
    c.join = 'window';
    if (!found.length) {
      c.join = 'interval';
      found = sessions.flatMap((s, i) => {
        if (s.project !== c.project) return [];
        const near = (from, to) => s.events.some((e) => e.t >= from && e.t <= to);
        return near(c.ct - NEAR, c.ct) && near(c.ct, c.ct + NEAR) ? [i] : [];
      });
    }
    if (found.length !== 1) c.join = found.length ? 'ambiguous' : 'unmatched';
    c.session = found.length === 1 ? found[0] : null;
  }
  return commits;
}

// ---------------------------------------------------------------------------------------------
// Finders

// None failed, none missed, nothing found: a count of none is no finding.
const NONE_RE = /\b(?:(?:found|finds|showed|shows|with)\s+)?(?:0|no|none|zero)\s+(?:\w+\s+)?(?:fail(?:s|ed|ures?|ing)?|miss(?:ed|es))\b|\b(?:fail(?:ed|ures?)?|missed)[:=]?\s+(?:0|none)\b|\b(?:found|finds|showed|shows)\s+(?:nothing|none)\b/gi;
const STATED = [
  ['owner', /\bowner'?s?\b[^.;]{0,60}\b(?:saw|sees|found|finds|reported|reports?|noticed|flagged|feedback|review|rejected|pointed|asked\s+why)\b|\bbrowser\s+review\b(?!\s+(?:at|steps|url)\b)|\breported\s+by\s+the\s+owner\b/i],
  ['gate', /\b(?:the|its|a)\s+gate\b[^.;]{0,40}\b(?:found|missed|showed)\b|\b(?:found|missed)\s+(?:by|at|in)\s+(?:the|its)\s+gate\b|\b[1-9]\d*\s+missed\b/i],
  // "Caught by" tells of planted faults here, so it is no finding.
  ['check', /\b(?:tests?|checks?|suites?|builds?|lint|probes?|typecheck)\b[^.;]{0,40}\b(?:found|finds|showed|shows|fails?|failed)\b|\b(?:found|shown)\s+by\s+(?:the|a|an|its)\s+(?:\w+\s+)?(?:tests?|checks?|suites?|build|lint|probe)\b/i],
  ['review', /\b(?:code\s+review|re-?audit|audit|reviewer|Neon|Codex|Opus[\w. ]{0,6}?)\b[^.;]{0,40}\b(?:found|finds|finding|showed|flagged)\b|\bfound\s+(?:by|in)\s+(?:the|an?)\s+(?:\w+\s+)?(?:re-?audit|audit|review)\b/i],
];

/** Who the message says found it. */
export function statedFinders(message) {
  const flat = withoutAhead(message.replace(/\s+/g, ' ')).replace(NONE_RE, ' ');
  return STATED.filter(([, re]) => re.test(flat)).map(([who]) => who);
}

/** The two sources kept apart, and what they come to together; wide words contradict no message. */
export function finderOf(stated, observed, carriedOver) {
  const said = stated.length > 1 ? 'several' : stated[0] ?? null;
  const agrees = stated.includes(observed === 'ownerWide' ? 'owner' : observed);
  const result = said && observed ? (agrees ? 'both' : observed === 'ownerWide' ? 'stated' : 'conflict')
    : said ? 'stated' : observed ? 'observed' : carriedOver ? 'carriedOver' : 'unclear';
  return { result, stated: said, observed };
}

/** Gives every `fix` and `rework` commit its finder. */
export function findFinders(commits, sessions) {
  const signals = sessions.map(findSignals);
  const last = new Map();
  for (const c of [...commits].sort((a, b) => a.ct - b.ct)) {
    if (c.roles.includes('fix') || c.roles.includes('rework')) {
      const s = c.session;
      const observed = s === null ? null : observedFinder(signals[s], last.get(s) ?? -Infinity, c.ct);
      c.finder = finderOf(statedFinders(`${c.subject}\n${c.body}`), observed, s !== null && isCarriedOver(sessions[s], signals[s], c.ct));
    }
    if (c.session !== null) last.set(c.session, c.ct);
  }
  return commits;
}

// ---------------------------------------------------------------------------------------------
// Episodes

const shortHash = (c) => c.hash.slice(0, 10);

/**
 * Each unit's first showing to its first outcome after it, and the confirmations with no showing
 * before them. `hashes` are its commits with a role in that span: those of an episode, not of its unit.
 */
export function episodesOf(commits) {
  const units = Map.groupBy(commits.filter((c) => c.unit !== null && c.roles.length), (c) => `${c.project}|${c.unit}`);
  return [...units.values()].flatMap((list) => {
    const { project, unit } = list[0];
    const first = list.findIndex((c) => c.roles.includes('shown'));
    const confirmedAt = list.findIndex((c) => c.roles.includes('confirmed'));
    if (first === -1 || (confirmedAt !== -1 && confirmedAt < first)) {
      if (confirmedAt === -1) return [];
      return [{ project, unit, t: list[confirmedAt].ct, outcome: 'unmatched', corrections: 0, rework: 0, partlyDeferred: false, hashes: [shortHash(list[confirmedAt])] }];
    }
    const later = list.slice(first + 1);
    const ended = later.find((c) => ['corrected', 'confirmed', 'deferred'].some((r) => c.roles.includes(r)));
    const has = (role) => Boolean(ended?.roles.includes(role));
    const outcome = !ended ? 'open'
      : has('corrected') && has('confirmed') ? 'ambiguous'
        : has('corrected') ? 'corrected' : has('confirmed') ? 'clean' : 'deferred';
    const untilConfirmed = confirmedAt === -1 ? later : list.slice(first + 1, confirmedAt + 1);
    return [{
      project,
      unit,
      t: list[first].ct,
      outcome,
      corrections: untilConfirmed.filter((c) => c.roles.includes('corrected')).length,
      rework: untilConfirmed.filter((c) => c.roles.includes('rework')).length,
      partlyDeferred: outcome === 'clean' && has('deferred'),
      hashes: [list[first], ...later.slice(0, ended ? later.indexOf(ended) + 1 : undefined)].map(shortHash),
    }];
  });
}

// ---------------------------------------------------------------------------------------------
// Rule 14 and Stillness

const KIT_RE = /(?:^|\/)house-kit\/|^kit\//;
const UI_ALWAYS_RE = /\.(?:css|scss|html|tsx|jsx|svelte|vue)$/i;
const UI_PLACED_RE = /(?:^|\/)(?:ui|web\/src|concept|prototype)\/.*\.(?:js|mjs|ts|kt)$/i;
/** A file of a screen, its style or its script, outside the kit and its copy. */
export const isUiFile = (path) =>
  !KIT_RE.test(path) && isProduct(path) && !/(?:^|\/)(?:tools|scripts|local)\//.test(path) && (UI_ALWAYS_RE.test(path) || UI_PLACED_RE.test(path));

const MOTION_RE = /(?:^|[\s;{"'`(,-])(?:transition|animation)(?:-?(?:property|name|duration))?["']?\s*:\s*(?!\s*["'`]?(?:none|inherit|initial|unset|0m?s)\b)\S|@keyframes\b/i;
/** True when a commit's diff adds motion that it did not only move from another line. */
export function addsMotion(diff) {
  const lines = diff.split(/\r?\n/);
  const bare = (sign) => lines.filter((l) => l.startsWith(sign) && !l.startsWith(sign.repeat(3))).map((l) => l.slice(1).trim());
  const gone = new Set(bare('-'));
  return bare('+').some((l) => MOTION_RE.test(l) && !gone.has(l));
}

/** When the rule to run own-parts.mjs reached a repository, read from the file that holds it. */
export function ruleDate(dir) {
  for (const path of ['AGENTS.md', 'templates/AGENTS.md']) {
    const first = git(dir, ['log', '--reverse', '-S', 'tools/own-parts.mjs', '--format=%ct', '--', path]).split('\n')[0];
    if (first) return Number(first) * 1000;
  }
  return null;
}

function uiRules(commits, sessions, repos) {
  const rule14 = { opportunities: 0, joined: 0, ownPartsRun: 0, ownPartsListed: 0, both: 0, neither: 0, byProject: {}, rows: [] };
  const stillness = { opportunities: 0, motionAdded: 0, byProject: {} };
  for (const [project, dir] of Object.entries(repos)) {
    const reached = ruleDate(dir);
    const mine = commits.filter((c) => c.project === project && c.parents.length < 2 && c.ct >= WINDOW_B);
    const adding = reached === null ? [] : mine.filter((c) => c.ct > reached && c.files.some((f) => f.status === 'A' && isUiFile(f.path)));
    const manifests = fileAt(dir, [...new Set(adding.flatMap((c) => [c.hash, ...c.parents]))], 'PROJECT_MANIFEST.md');
    const own = (hash) => itemsOf(manifests.get(hash) ?? '').filter((i) => /^own parts/i.test(i.sub) || /^own parts/i.test(i.section)).map((i) => i.text).join('\n');
    for (const c of adding) {
      rule14.opportunities++;
      const p = (rule14.byProject[project] ||= { opportunities: 0, evidence: 0 });
      p.opportunities++;
      const listed = own(c.hash) !== (c.parents.length ? own(c.parents[0]) : '');
      const run = c.session !== null && sessions[c.session].events.some((e) => e.kind === 'tool' && e.t <= c.ct + SLACK && runsOwnParts(e));
      // One by one, so the two CLIs' outputs can be merged by hash.
      rule14.rows.push({ project, hash: shortHash(c), join: c.join, run, listed });
      if (c.session !== null) rule14.joined++;
      if (run) rule14.ownPartsRun++;
      if (listed) rule14.ownPartsListed++;
      if (run && listed) rule14.both++;
      if (run || listed) p.evidence++;
      else rule14.neither++;
    }
    for (const c of mine) {
      const files = c.files.filter((f) => f.status !== 'D' && isUiFile(f.path)).map((f) => f.path);
      if (!files.length) continue;
      stillness.opportunities++;
      const p = (stillness.byProject[project] ||= { opportunities: 0, motionAdded: 0 });
      p.opportunities++;
      if (addsMotion(git(dir, ['show', '--format=', '-U0', '--no-renames', '--no-ext-diff', '--no-color', c.hash, '--', ...files]))) {
        stillness.motionAdded++;
        p.motionAdded++;
      }
    }
  }
  return { rule14, stillness };
}

/** A command that runs own-parts.mjs, not one that reads or looks for it. */
export const runsOwnParts = (e) =>
  e.tool === 'shell' && segmentsOf(e.command).some((words) => {
    const at = words.findIndex((w) => /^(?:.*\/)?node(?:\.exe)?$/.test(normPath(w)));
    return at !== -1 && /(?:^|\/)own-parts\.mjs$/.test(normPath(words.slice(at + 1).find((w) => !w.startsWith('-')) ?? ''));
  });

// ---------------------------------------------------------------------------------------------
// The whole output

const ROW_ROLES = ['shown', 'corrected', 'confirmed', 'deferred', 'fix', 'rework'];

/**
 * The output of one CLI on one device: `repos` is { project: folder }, `sessions` the reader's
 * normalized sessions. It has passed the output guard when it is returned.
 */
export function buildReport({ cli, device, sessions, repos }) {
  if (sessions.some((s) => s.cli !== cli)) throw new Error('a session of the other CLI');
  const { strata, b } = aggregate(sessions);
  const commits = Object.entries(repos).flatMap(([project, dir]) => indexRepo(project, dir));
  // Joined and given finders with the lead, so what came before a window is known; counted from it.
  findFinders(joinCommits(commits, sessions), sessions);

  const gitStrata = {};
  const rows = [];
  const counted = []; // every commit of `gitStrata`, as it was counted there
  for (const c of commits) {
    if (c.ct < WINDOW_A || c.parents.length > 1) continue;
    const when = halfMonth(c.ct);
    const kind = c.session === null ? 'unjoined' : workKind(sessions[c.session]);
    const cell = (gitStrata[[c.project, when, kind].join('|')] ||= { commits: 0, byJoin: {}, roles: {}, finders: {} });
    cell.commits++;
    counted.push({ project: c.project, hash: shortHash(c), join: c.join, when, kind });
    bump(cell.byJoin, c.join);
    for (const r of c.roles) bump(cell.roles, r);
    if (c.finder) bump(cell.finders, [c.finder.result, c.finder.stated ?? '-', c.finder.observed ?? '-'].join('|'));
    if (c.roles.some((r) => ROW_ROLES.includes(r))) {
      rows.push({ project: c.project, hash: shortHash(c), unit: c.unit, roles: c.roles, join: c.join, when, kind, finder: c.finder ?? null });
    }
  }

  const episodes = { startedBeforeWindow: 0, byProject: {}, list: [] };
  for (const { t, ...e } of episodesOf(commits)) {
    if (t < WINDOW_A) {
      episodes.startedBeforeWindow++;
      continue;
    }
    bump((episodes.byProject[e.project] ||= {}), e.outcome);
    episodes.list.push({ ...e, when: halfMonth(t) });
  }

  return assertClean({
    contract: CONTRACT,
    cli,
    device,
    windows: { a: new Date(WINDOW_A).toISOString().slice(0, 10), b: new Date(WINDOW_B).toISOString().slice(0, 10) },
    heads: Object.fromEntries(Object.entries(repos).map(([p, dir]) => [p, git(dir, ['rev-parse', 'HEAD']).trim().slice(0, 10)])),
    guard: guardBlob(),
    runners: observed(sessions),
    notes: NOTES,
    a: { strata, git: gitStrata, commits: counted, episodes, rows },
    b: { ...b, ...uiRules(commits, sessions, repos) },
  }, sessions);
}
