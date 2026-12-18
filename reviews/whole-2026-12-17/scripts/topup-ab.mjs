// The A/B definitions of the Stage 3a top-up (03-topup-contract.md, `topup-ab/1`), in one place:
// both readers (topup-claude.mjs, topup-agy.mjs) turn their records into the same normalized
// sessions, and everything counted from a session is counted here, so a difference between the two
// CLIs is never a difference between two definitions. What needs the git index is in topup-git.mjs,
// whose buildReport both readers call.
// Word lists and thresholds are declared here, upper-case, for the reviewer to challenge.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCommand } from '../../../.claude/hooks/shell-guard.mjs';
import { parseFaultRunsInText } from './git-histories.mjs';
import { classifyOwnerMessage, HOUSE_PROJECTS, unwrapOwnerText } from './owner-kinds.mjs';

export const CONTRACT = 'topup-ab/1';
export const WINDOW_A = Date.parse('2026-12-01T00:00:00Z');
export const WINDOW_B = Date.parse('2026-11-28T00:00:00Z');
export const PAST_LIMIT = 150_000;
export const GROWN = 50_000;
export const WIDE_READ_FILES = 5;
const NEXT_STEPS_READ = 5; // how many tool uses after a refusal are looked at for what came next
const AGENT_WITHIN = 3; // a subagent this many tool uses after a wide read still answers it

const VIA = ['typed', 'queued', 'question'];
const TOOLS = ['read', 'search', 'edit', 'write', 'shell', 'agent', 'other'];
// The owner declines, the CLI itself denies; `invalid` never ran because its input or a sibling failed.
const REFUSALS = [null, 'guard', 'otherHook', 'declined', 'denied', 'invalid'];
export const OPENING_PARTS = ['instructions', 'skills', 'mcp', 'toolNames', 'agents', 'system', 'toolSchemas'];

// ---------------------------------------------------------------------------------------------
// The contract's check

const isText = (v) => typeof v === 'string';
const isCount = (v) => Number.isFinite(v) && v >= 0;
const EVENT_CHECKS = {
  owner: (e) => isText(e.text) && VIA.includes(e.via),
  slash: (e) => isText(e.name) && e.name.length > 0,
  call: (e) => isText(e.id) && isText(e.model) && isCount(e.context) && isCount(e.output),
  say: (e) => isText(e.text),
  tool: (e) =>
    isText(e.id) && TOOLS.includes(e.tool) &&
    (e.path === undefined || isText(e.path)) && (e.command === undefined || isText(e.command)) &&
    (e.tool !== 'shell' || isText(e.command)),
  result: (e) =>
    isText(e.id) && typeof e.ok === 'boolean' && isText(e.text) && REFUSALS.includes(e.refusal) &&
    (e.pending === undefined || (e.pending === true && e.refusal === null)),
  warning: () => true,
};

/** The faults of one normalized session against the contract; an empty list is a good session. */
export function checkSession(s) {
  const faults = [];
  if (s?.contract !== CONTRACT) faults.push(`contract is not ${CONTRACT}`);
  if (!['claude', 'agy'].includes(s?.cli)) faults.push('cli is neither claude nor agy');
  if (!HOUSE_PROJECTS.includes(s?.project) && s?.project !== 'Specs') faults.push('project is not a house project');
  if (!isText(s?.key) || !s.key) faults.push('no key');
  for (const part of OPENING_PARTS) {
    const v = s?.opening?.[part];
    if (v !== null && !isCount(v)) faults.push(`opening.${part} is neither null nor a count`);
  }
  if (!Array.isArray(s?.events)) return [...faults, 'no events'];
  const uses = new Set();
  const calls = new Set();
  let prev = -Infinity;
  s.events.forEach((e, i) => {
    if (!Number.isFinite(e.t)) faults.push(`event ${i}: no time`);
    else if (e.t < prev) faults.push(`event ${i}: out of time order`);
    else prev = e.t;
    if (!Object.hasOwn(EVENT_CHECKS, e.kind)) faults.push(`event ${i}: unknown kind`);
    else if (!EVENT_CHECKS[e.kind](e)) faults.push(`event ${i}: a ${e.kind} with a field missing or wrong`);
    if (e.kind === 'tool') {
      if (uses.has(e.id)) faults.push(`event ${i}: a tool use twice`);
      uses.add(e.id);
    }
    if (e.kind === 'call') {
      if (calls.has(e.id)) faults.push(`event ${i}: a call twice`);
      calls.add(e.id);
    }
    if (e.kind === 'result' && !uses.has(e.id)) faults.push(`event ${i}: a result with no tool use before it`);
  });
  return faults;
}

// ---------------------------------------------------------------------------------------------
// Reading a command

/** A command without the bodies of its heredocs and PowerShell here-strings. */
export function withoutHeredocs(command) {
  const out = [];
  let end = null;
  for (const line of command.split(/\r?\n/)) {
    if (end !== null) {
      if (end === '@' ? /^['"]@/.test(line) : line.trim() === end) {
        if (end === '@') out.push(line.slice(2));
        end = null;
      }
      continue;
    }
    const here = line.match(/<<-?\s*['"]?([A-Za-z_]\w*)['"]?/);
    const psHere = /@['"]\s*$/.test(line);
    out.push(psHere ? line.replace(/@['"]\s*$/, "''") : here ? line.replace(here[0], ' ') : line);
    if (here) end = here[1];
    else if (psHere) end = '@';
  }
  return out.join('\n');
}

/** A command as its simple commands, each a list of words; '>' and '>>' are words of their own. */
export function segmentsOf(command) {
  const s = withoutHeredocs(command);
  const segments = [];
  let words = [];
  let word = '';
  let started = false;
  let quote = '';
  let inner = 0; // a '(' within a word, as $( has, whose ')' stays with it
  const endWord = () => {
    if (started) words.push(word);
    word = '';
    started = false;
  };
  const endSegment = () => {
    endWord();
    if (words.length) segments.push(words);
    words = [];
  };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      if (ch === quote) quote = '';
      else if (quote === '"' && ch === '\\' && /["\\$`]/.test(s[i + 1] || '')) word += s[++i];
      else word += ch;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
      started = true;
    } else if (ch === '\\' && s[i + 1] === '\n') {
      i++;
    } else if (ch === '>') {
      if (/^[0-9*&]$/.test(word)) {
        word = '';
        started = false;
      }
      endWord();
      const twice = s[i + 1] === '>';
      if (twice) i++;
      words.push(twice ? '>>' : '>');
      if (s[i + 1] === '&') {
        word = '&';
        started = true;
        i++;
      }
    } else if (ch === '#' && !started) {
      while (i + 1 < s.length && s[i + 1] !== '\n') i++;
    } else if (/[;|&\n]/.test(ch)) {
      endSegment();
    } else if (/\s/.test(ch)) {
      endWord();
    } else if (ch === '(' ? !started : ch === ')' && !inner) {
      endSegment();
    } else if (!started && (ch === '}' || (ch === '{' && /\s/.test(s[i + 1] || '')))) {
      endSegment(); // a block's own brace; {}, {a,b} and ${x} stay words
    } else {
      if (ch === '(') inner++;
      if (ch === ')') inner--;
      word += ch;
      started = true;
    }
  }
  endSegment();
  return expandVariables(segments);
}

/** Puts in the values the command itself assigned (S=<scratch folder>; … "$S/x"). */
function expandVariables(segments) {
  const values = new Map();
  return segments.map((words) => {
    const full = words.map((w) =>
      w.replace(/\$(?:\{(\w+)\}|(\w+))/g, (all, a, b) => (values.has(a || b) ? values.get(a || b) : all)));
    for (const w of full) {
      const m = w.match(/^([A-Za-z_]\w*)=(.*)$/);
      if (!m) break;
      values.set(m[1], m[2]);
    }
    if (/^\$\w+$/.test(full[0] || '') && full[1] === '=' && full[2]) values.set(full[0].slice(1), full[2]);
    return full;
  });
}

const baseOf = (path) => normPath(path).split('/').pop();

/** One spelling for a path: forward slashes, no file:// and no ./ at its head, lower case. */
export function normPath(path) {
  return String(path)
    .replace(/^file:\/\/\/?/i, '')
    .replace(/\\+/g, '/')
    .replace(/^(?:\.\/)+/, '')
    .toLowerCase();
}

/** The same file, one of them perhaps named from a folder further in. */
export function samePath(a, b) {
  const x = normPath(a);
  const y = normPath(b);
  return x === y || x.endsWith(`/${y}`) || y.endsWith(`/${x}`);
}

const SCRATCH_RE = /(?:^|\/)(?:te?mp|scratchpad|scratch)(?:\/|$)|appdata\/local\/temp|^\$\{?(?:env:)?(?:tmpdir|tmp|temp|scratch|scratchpad)\b/i;

/** Where a path lies: 'scratch', 'repo', or 'unclear' when a variable or home path hides it. */
export function placeOf(path) {
  const p = normPath(path);
  if (SCRATCH_RE.test(p)) return 'scratch';
  if (/^[~$]/.test(p) || /[$`]/.test(p)) return 'unclear';
  return 'repo';
}

const FILE_LIKE = /^(?:[^\s'"<>|]*\/)?[\w.*@-]*\.[A-Za-z]\w{0,9}$/;
const READERS = new Set(['cat', 'head', 'tail', 'less', 'more', 'type', 'gc', 'get-content', 'wc', 'nl']);
const PATTERN_READERS = new Set(['grep', 'egrep', 'rg', 'sed', 'awk', 'jq', 'select-string', 'sls', 'findstr']);
const PS_WRITERS = new Set(['set-content', 'add-content', 'out-file', 'tee', 'tee-object']);

/** A segment's command word and the words after it, `VAR=value` and wrappers before it left out. */
function commandOf(words) {
  let i = 0;
  while (i < words.length && (/^[A-Za-z_]\w*=/.test(words[i]) || ['time', 'command', 'env', 'exec', '&'].includes(words[i]))) i++;
  if (words[i] === 'timeout') i += 2;
  const name = baseOf(words[i] || '').replace(/\.exe$/, '');
  return { name, args: words.slice(i + 1) };
}

/** Words that are arguments: no redirection and nothing it points at. */
function plainArgs(args) {
  return args.filter((w, i) => w !== '>' && w !== '>>' && args[i - 1] !== '>' && args[i - 1] !== '>>');
}

/** The files a tool use reads; for a command, those its reading programs name. */
export function readTargets(e) {
  if (e.kind !== 'tool') return [];
  if (e.tool === 'read') return e.path ? [e.path] : [];
  if (e.tool === 'search') return e.path && FILE_LIKE.test(normPath(e.path)) ? [e.path] : [];
  if (e.tool !== 'shell') return [];
  const out = [];
  for (const words of segmentsOf(e.command)) {
    const { name, args } = commandOf(words);
    const plain = plainArgs(args);
    if (READERS.has(name)) out.push(...plain.filter((w) => !w.startsWith('-') && FILE_LIKE.test(normPath(w))));
    else if (PATTERN_READERS.has(name)) {
      if (name === 'sed' && plain.some((w) => /^-[Enrsu]*i|^--in-place/.test(w))) continue;
      // With -e or -f the word after it is the pattern; else the first word is. jq's -e takes none,
      // and PowerShell's own command names it -Pattern.
      const option = ['select-string', 'sls'].includes(name) ? /^-pattern$/i : /^-[A-Za-z]*[ef]$|^--(?:regexp|expression|file)$/;
      const takes = (w) => name !== 'jq' && option.test(w ?? '');
      const given = plain.some(takes);
      const files = plain.filter((w, i) => !w.startsWith('-') && !takes(plain[i - 1]));
      out.push(...(given ? files : files.slice(1)).filter((w) => FILE_LIKE.test(normPath(w))));
    }
  }
  return out;
}

const LOOKERS = new Set([...READERS, ...PATTERN_READERS, 'ls', 'dir', 'find', 'echo', 'printf', 'cd', 'pwd', 'sort', 'uniq',
  'cut', 'tr', 'xargs', 'test', '[', 'get-childitem', 'gci', 'set-location', 'select-object', 'foreach-object', 'where-object',
  'measure-object', 'write-output', 'for', 'do', 'done', 'in', 'if', 'then', 'fi', 'else', 'true', 'basename', 'dirname', 'column']);
/** True for a command that only looks: every program in it reads, lists or shows. */
function onlyLooks(command) {
  const segments = segmentsOf(command);
  return segments.length > 0 && segments.every((words) => {
    const { name, args } = commandOf(words.filter((w) => !['do', 'then', 'else'].includes(w)));
    if (!name || name.startsWith('$_')) return true; // $_ is a filter's own item, no program
    if (name === 'git') return /^(?:log|show|diff|status|grep|ls-files|blame|branch|rev-parse)$/.test(gitVerb(args).verb);
    if (name === 'sed' && args.some((w) => /^-[Enrsu]*i|^--in-place/.test(w))) return false;
    return LOOKERS.has(name) || /^[a-z_]\w*=/.test(words[0] || '');
  });
}

/** The files a command writes: redirections, writing cmdlets, sed -i, copies, inline scripts. */
export function writeTargets(command) {
  const out = [];
  for (const words of segmentsOf(command)) {
    words.forEach((w, i) => {
      if ((w === '>' || w === '>>') && words[i + 1] && !/^&|^\/dev\/null$|^\$null$|^nul$/i.test(words[i + 1])) out.push(words[i + 1]);
    });
    const { name, args } = commandOf(words);
    const plain = plainArgs(args).filter((w) => !w.startsWith('-'));
    if (PS_WRITERS.has(name) && plain.length) out.push(plain[0]);
    else if (name === 'sed' && args.some((w) => /^-[Enrsu]*i|^--in-place/.test(w))) out.push(...plain.slice(1));
    else if (['cp', 'mv', 'copy-item', 'move-item'].includes(name) && plain.length > 1) out.push(plain[plain.length - 1]);
  }
  for (const m of command.matchAll(/\bwriteFile(?:Sync)?\s*\(\s*(?:(['"`])([^'"`]+)\1|(\w+))/g)) out.push(m[2] || `$${m[3]}`);
  for (const m of command.matchAll(/\bopen\s*\(\s*(?:(['"])([^'"]+)\1|(\w+))\s*,\s*(?:mode\s*=\s*)?['"][wa]/g)) out.push(m[2] || `$${m[3]}`);
  for (const m of command.matchAll(/(?:Path\(\s*(['"])([^'"]+)\1\s*\)|\b(\w+))\.write_(?:text|bytes)\s*\(/g)) out.push(m[2] || `$${m[3]}`);
  return out;
}

/** Git's own words in a segment: the folder of -C and the verb. */
function gitVerb(args) {
  let dir = null;
  let i = 0;
  for (; i < args.length; i++) {
    if (args[i] === '-C') dir = args[++i] || null;
    else if (args[i] === '-c') i++;
    else if (!args[i].startsWith('-')) break;
  }
  return { dir, verb: args[i] || '', rest: args.slice(i + 1) };
}

/** Every `git commit` and `git push` in a command, with the folder it names (-C, or a cd before). */
export function gitCalls(command) {
  const out = [];
  let cwd = null;
  for (const words of segmentsOf(command)) {
    const { name, args } = commandOf(words);
    if (['cd', 'set-location', 'pushd'].includes(name)) cwd = args.find((w) => !w.startsWith('-')) ?? null;
    if (name !== 'git') continue;
    const { dir, verb, rest } = gitVerb(args);
    if (verb === 'commit' || verb === 'push') {
      out.push({ verb, dir: dir ?? cwd, bypass: rest.includes('--no-verify') || (verb === 'commit' && rest.includes('-n')) });
    }
  }
  return out;
}

/** The house project a folder or command path names, or null. */
export function projectNamed(path) {
  if (!path) return null;
  const parts = normPath(path).split('/');
  return HOUSE_PROJECTS.find((p) => parts.includes(p.toLowerCase())) ?? null;
}

// ---------------------------------------------------------------------------------------------
// Documents

const PROMPTS = new Set(['collect.md', 'kit.md', 'write_spec.md', 'bootstrap.md', 'migrate.md', 'carry.md']);
// What a session is told to read first, so a wide read of it is not a search (rule 7).
const isStartFile = (path) => /^(?:agents|claude|status|project_manifest|development(?:\.\w+)?)\.md$/.test(baseOf(path));

/** The class of a document read. */
export function docClass(path) {
  const p = normPath(path);
  const base = baseOf(p);
  if (base === 'agents.md' || base === 'claude.md') return 'agents';
  if (base === 'status.md') return 'status';
  if (base === 'project_manifest.md') return 'manifest';
  if (/^(?:lessons|health)\w*\.md$/.test(base)) return 'lessons';
  if (/^development/.test(base)) return 'development';
  if (PROMPTS.has(base) || /^carry-h\d+\.md$/.test(base)) return 'prompt';
  if (/(?:^|\/)reviews\//.test(p)) return 'review';
  if (/(?:^|\/)interface\//.test(p) || base === 'interface.md') return 'interface';
  if (/\.(?:md|txt)$/.test(base)) return 'otherDoc';
  if (/\.(?:json|jsonl|csv|log|lock)$/.test(base)) return 'data';
  return 'code';
}

// ---------------------------------------------------------------------------------------------
// The owner's words

// Words for a visible fault, beside the Stage 2 rubric's corrections: an upper bound until sampled.
// A negation counts with what a screen does or is, never alone, and "no problem" is none.
export const VISIBLE_FAULT_RE = /\b(?:gaps?|jump(?:s|ed|ing|y)?|shift(?:s|ed|ing)|flicker(?:s|ed|ing)?|overlap(?:s|ped|ping)?|cut\s?off|clipped|mis-?align(?:ed|ment)|off[- ]?cent(?:er|re)(?:ed)?|not\s+(?:aligned|cent(?:er|re)ed|working|showing|visible|consistent)|inconsisten(?:t|cy)|too\s+(?:big|small|wide|narrow|close|far|long|short|much|many|tall|cluttered|packed|slow|fast|dark|bright)|weird|strange|odd(?:ly)?|ugly|blurry|cluttered|unclustered|missing|(?:do(?:es)?n'?t|didn'?t|do(?:es)?\s+not|did\s+not)\s+(?:\w+ly\s+)?(?:work|show|appear|open|close|load|fit|align|line\s+up|match|respond|update|move|scroll|stay|look)|(?:isn'?t|aren'?t)\s+(?:\w+ly\s+)?(?:aligned|cent(?:er|re)ed|working|showing|visible|consistent|right)|can'?t\s+(?:see|click|read|find|scroll)|stuck|lag(?:s|gy|ging)?|bugs?|bugg(?:y|ed)|(?<!\b(?:no|not\s+an?|without(?:\s+any)?)\s+(?:(?:more|other|further|big|real)\s+)?)(?:issues?|problems?)|wrong|broken|redundant|unnecessary)\b/i;
// Words about holding still (the Stillness rule), counted apart from faults.
export const STILL_RE = /\b(?:jump(?:s|ed|ing|y)?|shift(?:s|ed|ing)|flicker(?:s|ed|ing)?|hold(?:s|ing)?\s+still|stay(?:s)?\s+(?:still|put|in\s+place)|mov(?:es|ing)\s+(?:around|when|while|on\s+hover)|steady|bounc(?:e|es|ing)|jitter(?:s|y|ing)?)\b/i;

/** Asks the owner to look, try or check. */
export const SHOWING_RE = /\b(?:have|take|give\s+(?:it|this|them))\s+a\s+look\b|\byour\s+(?:look|check|review|eyes|word\s+on)\b|\b(?:ready|waiting)\s+for\s+(?:you\s+to\s+(?:look|check|try|test|see|review)|your)\b|\bplease\s+(?:check|try|look|open|test|verify|refresh|reload|confirm)\b|\b(?:test\s+steps|what\s+to\s+(?:check|try|look\s+at)|how\s+to\s+(?:check|test|try)\s+it|try\s+it\s+(?:out|yourself|on))\b|^\s*\d+[.)]\s+(?:\*\*)?(?:open|refresh|reload|click|press|type|hover|drag|start|run|switch|go\s+to|try|check|look|scroll|resize)\b/im;
const ASKING_RE = /\?["')*_\s]*$|\b(?:want\s+me\s+to|shall\s+i|should\s+i|say\s+["'*`“]*(?:go|yes)|your\s+(?:call|pick|choice|go|decision)|which\s+(?:one|do\s+you|would\s+you)|let\s+me\s+know\s+(?:if|which|whether))\b/i;
const NUMBERED_RE = /^\s*1[.)]\s+\S[\s\S]*^\s*2[.)]\s+\S/m;

export const isShowing = (text) => SHOWING_RE.test(text);
export const isAsking = (text) => ASKING_RE.test(text.trim().slice(-400));

/** One owner message: the rubric's kind, and whether it reports a fault strictly and widely. */
export function readOwnerText(text) {
  const clean = unwrapOwnerText(text);
  const { kind, rule } = classifyOwnerMessage(clean);
  const strict = kind === 'corrections' || kind === 'asking_again';
  const pasted = clean.length > 600 && /^(?:#\s|Carry the house|Paste |Read |\*\*|```)/i.test(clean);
  const head = clean.slice(0, 500);
  return {
    kind,
    rule,
    strict,
    wide: strict || (!pasted && kind !== 'approvals' && VISIBLE_FAULT_RE.test(head)),
    still: !pasted && STILL_RE.test(head),
  };
}

/**
 * The owner's messages of a session in order, each with what stood before it: an approval is a
 * `resume` (the first words typed), a `signoff` (something was shown), an `answer` (something was
 * asked) or a `continue`. Answers to a question tool are counted apart and not classified.
 */
export function ownerMessages(session) {
  const out = [];
  let lastSay = null;
  let first = true;
  session.events.forEach((e, index) => {
    if (e.kind === 'say' && e.text.trim()) lastSay = e.text;
    if (e.kind !== 'owner') return;
    if (e.via === 'question') {
      out.push({ t: e.t, index, via: e.via, question: true });
      lastSay = null;
      return;
    }
    const read = readOwnerText(e.text);
    let approval = null;
    if (read.rule === 'short_approval') {
      approval = first ? 'resume' : lastSay && isShowing(lastSay) ? 'signoff' : lastSay && isAsking(lastSay) ? 'answer' : 'continue';
    }
    out.push({ t: e.t, index, via: e.via, question: false, ...read, approval });
    first = false;
    lastSay = null;
  });
  return out;
}

/** What the owner said next to a showing, in one word. */
function nextWords(m) {
  if (!m) return 'none';
  if (m.question) return 'decision';
  if (m.strict) return 'defectStrict';
  if (m.wide) return 'defectWideOnly';
  if (m.kind === 'approvals') return 'approval';
  if (m.kind === 'decisions') return 'decision';
  return 'other';
}

// ---------------------------------------------------------------------------------------------
// Checks, gates and commits in a session

const TEST_RE = /\bfaults?(?:-\w+)*\.(?:mjs|sh)\b|\.test\.mjs\b|\bnode\s+--test\b|\bnpm\s+(?:run\s+)?(?:test|check|build)\b|\bgradlew\b|\bplaywright\b|\btests[\\/]\S+\.(?:mjs|sh)\b|\bcargo\s+test\b|(?<!\binstall\b[^\n;|&]*)\bpytest\b(?!\.)|\bcheck-shared\b|\b(?:align|tokens|kit-parts|closing-layout)\.mjs\b/i;
const GATE_RE = /\bfaults?(?:-\w+)*\.(?:mjs|sh)\b|\S\.log\b/i;
const FAIL_WORD_RE = /\b(?:FAIL(?:ED|URE|URES)?)\b(?!\s*[:=]?\s*0\b)|\bAssertionError\b|^not ok \d/m;
const FAIL_COUNT_RE = /\b[1-9]\d*\s+(?:failed|failing|failures?|off)\b|^# fail [1-9]/im;

/** Each tool use with its result and its place among the events. */
function toolUses(session) {
  const byId = new Map();
  const out = [];
  session.events.forEach((e, index) => {
    if (e.kind === 'tool') {
      const use = { ...e, index, result: null };
      byId.set(e.id, use);
      out.push(use);
    } else if (e.kind === 'result') {
      const use = byId.get(e.id);
      if (use && !use.result) use.result = e;
    }
  });
  return out;
}

/** The files a tool use wrote; a refused one and a failed edit wrote nothing. */
function written(use) {
  if (use.result?.refusal) return [];
  if (use.tool === 'edit' || use.tool === 'write') return use.path && use.result?.ok !== false ? [use.path] : [];
  return use.tool === 'shell' ? writeTargets(use.command) : [];
}
const writesRepo = (use) => written(use).some((p) => placeOf(p) === 'repo');
const hasRun = (use) => use.result !== null && use.result.refusal === null;
/** It ran to its end: a command still running has neither passed nor failed. */
const hasEnded = (use) => hasRun(use) && !use.result.pending;
const failed = (use) => hasEnded(use) && (!use.result.ok || FAIL_WORD_RE.test(use.result.text) || FAIL_COUNT_RE.test(use.result.text));
const isCheck = (use) => use.tool === 'shell' && TEST_RE.test(withoutHeredocs(use.command)) && !onlyLooks(use.command);
const HOOK_LINE_RE = /^\s*(?:pre-commit|commit-msg): /m;
// Git's own failures, which a pipe hides from the exit code.
const GIT_FAILED_RE = /^\s*! \[|^(?:fatal|error): /m;
const gitWentThrough = (use) =>
  hasEnded(use) && use.result.ok && !HOOK_LINE_RE.test(use.result.text) && !GIT_FAILED_RE.test(use.result.text);

/** The commits a session called for, each with the span the commit must lie in (topup-git.mjs). */
export function commitCalls(session) {
  return toolUses(session)
    .filter((u) => u.tool === 'shell' && hasRun(u))
    .flatMap((u) => {
      const calls = gitCalls(u.command).filter((c) => c.verb === 'commit');
      if (!calls.length) return [];
      return [{
        start: u.t,
        end: u.result.t,
        index: u.index,
        repos: [...new Set(calls.map((c) => projectNamed(c.dir)).filter(Boolean))],
        refused: HOOK_LINE_RE.test(u.result.text),
      }];
    });
}

/**
 * What could have found a fault, in time order: the owner's report (`ownerWide` where only the wide
 * words tell it), a failed check, a gate's miss, a review read. A check made to fail on purpose counts as a failed check: the records cannot tell.
 */
export function findSignals(session) {
  const out = [];
  for (const m of ownerMessages(session)) {
    if (!m.question && m.wide) out.push({ t: m.t, who: m.strict ? 'owner' : 'ownerWide' });
  }
  for (const u of toolUses(session)) {
    if (u.tool === 'shell' && hasEnded(u)) {
      const missed = GATE_RE.test(u.command) && parseFaultRunsInText(u.result.text).some((r) => r.missed > 0);
      if (missed) out.push({ t: u.result.t, who: 'gate' });
      else if (isCheck(u) && failed(u)) out.push({ t: u.result.t, who: 'check' });
    }
    if (readTargets(u).some((p) => /(?:^|\/)reviews?\//.test(normPath(p)) || /review/.test(baseOf(p)))) {
      out.push({ t: u.t, who: 'review' });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/**
 * Who found it, by the record: the earliest signal after `from` and before `to`, or null. The wide
 * words are an upper bound, so a report by them alone stands only where nothing else does.
 */
export function observedFinder(signals, from, to) {
  const open = signals.filter((s) => s.t > from && s.t < to);
  return (open.find((s) => s.who !== 'ownerWide') ?? open[0])?.who ?? null;
}

/** True when the session opens on a resume and gives no signal before `to`. */
export function isCarriedOver(session, signals, to) {
  const first = ownerMessages(session).find((m) => !m.question);
  return first?.approval === 'resume' && !signals.some((s) => s.t < to);
}

// ---------------------------------------------------------------------------------------------
// Work kind, one rule for both CLIs (the order is Stage 2's)

export function workKind(session) {
  let carry = 0;
  let tests = 0;
  let code = 0;
  let docs = 0;
  let reads = 0;
  for (const u of toolUses(session)) {
    if (/CARRY\.md|carry-H\d/i.test(`${u.path ?? ''} ${u.command ?? ''}`)) carry++;
    if (isCheck(u)) tests++;
    for (const p of written(u)) {
      if (placeOf(p) !== 'repo') continue;
      if (/\.md$/i.test(p)) docs++;
      else code++;
    }
    if (u.tool === 'search' || readTargets(u).length) reads++;
  }
  if (carry) return 'carry';
  if (tests && !code && !docs) return 'checks_and_tests';
  if (code) return 'coding';
  if (docs) return 'docs_and_review';
  if (reads) return 'exploration_read_only';
  return 'other';
}

// ---------------------------------------------------------------------------------------------
// B. Refusals

const GUARD_RULES = [
  ['sedInPlace', /Do not edit files in place with sed -i|sed-in-place/i],
  ['inlineNodeWrite', /Do not write files from an inline node|inline-node-write/i],
  ['inlinePythonWrite', /Do not write files from an inline python|inline-python-write/i],
  ['commitEditmsg', /Do not pass -F \.git\/COMMIT_EDITMSG|commit-editmsg/i],
  ['tailFollow', /Do not watch logs with tail|tail-follow/i],
];
/** True when a hook's refusal is the shell guard's, not another hook's. */
export const isGuardText = (text) => GUARD_RULES.some(([, re]) => re.test(text));
const named = (table, text) => table.find(([, re]) => re.test(text))?.[0] ?? 'other';

/** What a refused command would have written to. */
function refusalTarget(command, rule) {
  if (rule === 'commitEditmsg' || rule === 'tailFollow') return 'none';
  const places = new Set(writeTargets(command).map(placeOf));
  if (!places.size || places.has('unclear')) return 'unclear';
  return places.size > 1 ? 'mixed' : [...places][0];
}

/** What the model did after a refusal, before the owner's next words. */
function afterRefusal(uses, i, session) {
  const owner = session.events.findIndex((e, n) => n > uses[i].index && e.kind === 'owner');
  for (const u of uses.slice(i + 1, i + 1 + NEXT_STEPS_READ)) {
    if (owner !== -1 && u.index > owner) break;
    if (u.tool === 'edit' || u.tool === 'write') {
      return u.tool === 'write' && /\.(?:mjs|cjs|js|py|sh|ps1)$/i.test(u.path ?? '') && placeOf(u.path) === 'scratch' ? 'scriptFile' : 'editor';
    }
    if (u.tool !== 'shell') continue;
    if (u.result?.refusal === 'guard') return 'refusedAgain';
    const files = written(u);
    if (files.some((p) => /\.(?:mjs|cjs|js|py|sh|ps1)$/i.test(p) && placeOf(p) === 'scratch')) return 'scriptFile';
    if (files.length) return 'shellWrite';
  }
  return 'other';
}

export function guardRefusals(session) {
  const uses = toolUses(session);
  return uses.flatMap((u, i) => {
    if (u.result?.refusal !== 'guard') return [];
    const rule = named(GUARD_RULES, u.result.text);
    return [{
      t: u.t,
      rule,
      target: refusalTarget(u.command ?? '', rule),
      todayRefuses: checkCommand(u.command ?? '') !== null,
      next: afterRefusal(uses, i, session),
      text: `${u.command ?? ''}\n--- refused:\n${u.result.text}`,
    }];
  });
}

const GIT_REASONS = [
  ['trailers', /commit-msg: no trailers/],
  ['subjectLength', /commit-msg: the subject is \d+ characters/],
  ['noBody', /commit-msg: the message has no body/],
  ['secondLine', /commit-msg: the second line must be blank/],
  ['faultNumbers', /commit-msg: the message tells a fault run/],
  ['statusBudget', /pre-commit: STATUS\.md is over its budget/],
  ['rule4Text', /pre-commit: an added line holds what is bound/],
  ['largeFile', /pre-commit: over 1 MB/],
  ['agentsSize', /pre-commit: AGENTS\.md is over/],
  ['carryRecord', /pre-commit: a carry of the house interface closes/],
  ['planted', /pre-commit: the commit touches kit\//],
  ['runRecord', /pre-commit: faults-ran\.json holds/],
  ['toolProof', /a tool proof fails/],
];

/** Refused commits and pushes, read from the hooks' words, as a piped one reports no error. */
export function gitRefusals(session) {
  const uses = toolUses(session);
  const isGit = (u) => u.tool === 'shell' && hasRun(u) && gitCalls(u.command).length > 0;
  return uses.flatMap((u, i) => {
    if (!isGit(u) || !HOOK_LINE_RE.test(u.result.text)) return [];
    const reasons = GIT_REASONS.filter(([, re]) => re.test(u.result.text)).map(([name]) => name);
    let mend = 'noneSeen';
    let content = false;
    for (const next of uses.slice(i + 1)) {
      if (isGit(next) && gitCalls(next.command).some((c) => c.verb === 'commit')) {
        if (gitCalls(next.command).some((c) => c.bypass)) {
          mend = 'bypassed';
          break;
        }
        content ||= writesRepo(next);
        if (gitWentThrough(next)) {
          mend = content ? 'content' : 'messageOnly';
          break;
        }
      } else content ||= writesRepo(next);
    }
    return [{
      t: u.t,
      reasons: reasons.length ? reasons : ['other'],
      flaggedError: !u.result.ok,
      mend,
      text: `${u.command}\n--- refused:\n${u.result.text}`,
    }];
  });
}

// ---------------------------------------------------------------------------------------------
// B. First reads, wide reads, showings, the handover

/** Everything read before the first edit, write or commit in a repository. */
export function firstReads(session) {
  const uses = toolUses(session);
  const isWork = (u) =>
    writesRepo(u) || (u.tool === 'shell' && !u.result?.refusal && gitCalls(u.command).some((c) => c.verb === 'commit'));
  const at = uses.find(isWork);
  const end = at ? at.index : session.events.length;
  const byClass = {};
  let truncated = 0;
  for (const u of uses) {
    if (u.index >= end) break;
    if (!u.result || u.result.refusal) continue;
    const targets = readTargets(u);
    const looked = u.tool === 'search' || (u.tool === 'shell' && onlyLooks(u.command));
    if (!targets.length && !looked) continue;
    const classes = new Set(targets.map(docClass));
    const name = !classes.size ? 'listing' : classes.size > 1 ? 'mixed' : [...classes][0];
    const c = (byClass[name] ||= { reads: 0, characters: 0 });
    c.reads++;
    c.characters += u.result.text.length;
    if (u.result.truncated) truncated++;
  }
  const calls = session.events.filter((e) => e.kind === 'call' && e.context > 0);
  const before = session.events.filter((e, i) => e.kind === 'call' && e.context > 0 && i < end);
  return {
    reachedWork: Boolean(at),
    byClass,
    truncated,
    openingContext: calls[0]?.context ?? null,
    contextAtWork: at ? before.at(-1)?.context ?? null : null,
  };
}

/** Runs of reading over more than five files the session does not edit later (rule 7). */
export function wideReads(session) {
  const uses = toolUses(session);
  const edited = uses.flatMap((u) => written(u).map((path) => ({ path, index: u.index })));
  const ownerAt = session.events.flatMap((e, i) => (e.kind === 'owner' ? [i] : []));
  const out = [];
  let run = null;
  const close = (next) => {
    if (!run) return;
    const files = run.files.filter((p) => !isStartFile(p) && !edited.some((x) => x.index > run.last && samePath(x.path, p)));
    const distinct = files.filter((p, i) => files.findIndex((q) => samePath(p, q)) === i);
    if (distinct.length > WIDE_READ_FILES) {
      const after = uses.slice(next, next + AGENT_WITHIN).some((u) => u.tool === 'agent');
      out.push({ t: run.t, files: distinct.length, agent: run.agent || after });
    }
    run = null;
  };
  uses.forEach((u, i) => {
    if (run && ownerAt.some((o) => o > run.last && o < u.index)) close(i);
    const targets = readTargets(u);
    const reading = targets.length > 0 || u.tool === 'search' || (u.tool === 'shell' && onlyLooks(u.command));
    if (u.tool === 'agent' && run) {
      run.agent = true;
      run.last = u.index;
    } else if (reading) {
      run ||= { t: u.t, files: [], agent: false, last: u.index };
      run.files.push(...targets);
      run.last = u.index;
    } else close(i);
  });
  close(uses.length);
  return out;
}

/** Every turn's last words that ask for a look, with what the owner said next (A; rule 9). */
export function showings(session) {
  const uses = toolUses(session);
  const messages = ownerMessages(session);
  const commits = commitCalls(session).filter((c) => !c.refused);
  const bounds = [...messages.map((m) => m.index), session.events.length];
  const out = [];
  let from = -1;
  bounds.forEach((to, n) => {
    const said = session.events.slice(from + 1, to).filter((e) => e.kind === 'say' && e.text.trim());
    const last = said.at(-1);
    if (last && isShowing(last.text)) {
      const turn = uses.filter((u) => u.index > from && u.index < to);
      out.push({
        t: last.t,
        next: nextWords(messages[n]),
        afterCommit: commits.some((c) => c.index > from && c.index < to),
        numberedSteps: NUMBERED_RE.test(last.text),
        testsPassed: turn.some((u) => isCheck(u) && hasEnded(u) && !failed(u)),
        pushed: turn.some((u) => u.tool === 'shell' && gitWentThrough(u) && gitCalls(u.command).some((c) => c.verb === 'push')),
        statusRewritten: turn.some((u) => writesStatus(u)),
      });
    }
    from = to;
  });
  return out;
}

const writesStatus = (u) => u.result?.ok !== false && written(u).some((p) => baseOf(p) === 'status.md');

/** Rule 11: the calls after 150k and what the session did there; returns grown past the opening. */
export function handover(session) {
  const calls = session.events.flatMap((e, index) => (e.kind === 'call' && e.context > 0 ? [{ ...e, index }] : []));
  if (!calls.length) return { calls: 0, past: false, grownReturns: 0 };
  const opening = calls[0].context;
  const over = calls.findIndex((c) => c.context >= PAST_LIMIT);
  let grownReturns = 0;
  for (const m of ownerMessages(session).slice(1)) {
    const before = calls.filter((c) => c.index < m.index).at(-1);
    if (before && before.context >= opening + GROWN) grownReturns++;
  }
  return {
    calls: calls.length,
    opening,
    end: calls.at(-1).context,
    peak: Math.max(...calls.map((c) => c.context)),
    grownReturns,
    past: over !== -1,
    t: over === -1 ? null : calls[over].t,
    callsAfter: over === -1 ? 0 : calls.length - over - 1,
    statusAfter: over !== -1 && toolUses(session).some((u) => u.index > calls[over].index && writesStatus(u)),
    warned: session.events.some((e) => e.kind === 'warning'),
  };
}

// ---------------------------------------------------------------------------------------------
// Counting

/** '2026-12-H1': the half-month of a time, UTC. */
export function halfMonth(t) {
  const d = new Date(t).toISOString();
  return `${d.slice(0, 7)}-H${Number(d.slice(8, 10)) <= 15 ? 1 : 2}`;
}

export const bump = (obj, key, n = 1) => { obj[key] = (obj[key] || 0) + n; };

export function spread(values) {
  const v = values.filter((n) => n !== null && n !== undefined).sort((a, b) => a - b);
  const at = (p) => Math.round(v[Math.floor((v.length - 1) * p)]);
  return v.length ? { recorded: v.length, median: at(0.5), p90: at(0.9) } : { recorded: 0 };
}

/** A share with its 95% Wilson interval, in percent. */
export function wilson(hits, n) {
  if (!n) return { hits, n, share: null, low: null, high: null };
  const z = 1.959964;
  const p = hits / n;
  const mid = (p + (z * z) / (2 * n)) / (1 + (z * z) / n);
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
  const pct = (x) => Math.round(Math.min(1, Math.max(0, x)) * 1000) / 10;
  return { hits, n, share: pct(p), low: pct(mid - half), high: pct(mid + half) };
}

function newStratum() {
  return {
    sessions: 0,
    ownerMessages: 0,
    queuedMessages: 0,
    questionAnswers: 0,
    byKind: {},
    defectStrict: 0,
    defectWide: 0,
    approvals: {},
    showings: 0,
    showingNext: {},
  };
}

/** The session-only half of the output: everything counted without the git index. */
export function aggregate(sessions) {
  for (const s of sessions) {
    const faults = checkSession(s);
    if (faults.length) throw new Error(`a session breaks the contract: ${faults.slice(0, 5).join('; ')}`);
  }
  const strata = {};
  const b = {
    sessions: 0,
    guard: { total: 0, byRule: {}, target: {}, next: {}, todayRefuses: 0 },
    git: { total: 0, byReason: {}, mend: {}, notFlaggedAsError: 0 },
    otherHookRefusals: 0,
    declined: 0,
    denied: 0,
    invalid: 0,
    opening: Object.fromEntries(OPENING_PARTS.map((p) => [p, []])),
    firstReads: { reachedWork: 0, truncated: 0, byClass: {}, openingContext: [], contextAtWork: [], characters: [] },
    rule7: { opportunities: 0, withAgent: 0, files: [] },
    rule9: { opportunities: 0, numberedSteps: 0, testsPassed: 0, pushed: 0, statusRewritten: 0, all: 0 },
    rule11: { sessions: 0, past150k: 0, statusAfter: 0, warned: 0, callsAfter: [], endContext: [], grownReturns: 0 },
    stillMessages: 0,
  };
  const byProjectB = {};

  for (const s of sessions) {
    const kind = workKind(s);
    const cell = (t) => (strata[[s.project, halfMonth(t), kind].join('|')] ||= newStratum());
    const seen = new Set();
    for (const e of s.events) {
      if (e.t < WINDOW_A || seen.has(halfMonth(e.t))) continue;
      seen.add(halfMonth(e.t));
      cell(e.t).sessions++;
    }
    for (const m of ownerMessages(s)) {
      if (m.t >= WINDOW_B && m.still) b.stillMessages++;
      if (m.t < WINDOW_A) continue;
      const c = cell(m.t);
      if (m.question) {
        c.questionAnswers++;
        continue;
      }
      c.ownerMessages++;
      if (m.via === 'queued') c.queuedMessages++;
      bump(c.byKind, m.kind);
      if (m.strict) c.defectStrict++;
      if (m.wide) c.defectWide++;
      if (m.approval) bump(c.approvals, m.approval);
    }
    const shown = showings(s);
    for (const x of shown) {
      if (x.t < WINDOW_A) continue;
      cell(x.t).showings++;
      bump(cell(x.t).showingNext, x.next);
    }

    // B: from 11-28, a session counted where it has events, its opening where it began.
    if (!s.events.some((e) => e.t >= WINDOW_B)) continue;
    b.sessions++;
    const pb = (byProjectB[s.project] ||= { sessions: 0, guard: 0, git: 0, rule7: 0, rule7WithAgent: 0, rule9: 0, rule11Past: 0 });
    pb.sessions++;
    for (const g of guardRefusals(s).filter((x) => x.t >= WINDOW_B)) {
      b.guard.total++;
      pb.guard++;
      bump(b.guard.byRule, g.rule);
      bump(b.guard.target, g.target);
      bump(b.guard.next, g.next);
      if (g.todayRefuses) b.guard.todayRefuses++;
    }
    for (const g of gitRefusals(s).filter((x) => x.t >= WINDOW_B)) {
      b.git.total++;
      pb.git++;
      for (const r of g.reasons) bump(b.git.byReason, r);
      bump(b.git.mend, g.mend);
      if (!g.flaggedError) b.git.notFlaggedAsError++;
    }
    for (const e of s.events) {
      if (e.kind !== 'result' || e.t < WINDOW_B) continue;
      if (e.refusal === 'otherHook') b.otherHookRefusals++;
      if (e.refusal === 'declined') b.declined++;
      if (e.refusal === 'denied') b.denied++;
      if (e.refusal === 'invalid') b.invalid++;
    }
    for (const w of wideReads(s).filter((x) => x.t >= WINDOW_B)) {
      b.rule7.opportunities++;
      pb.rule7++;
      b.rule7.files.push(w.files);
      if (w.agent) {
        b.rule7.withAgent++;
        pb.rule7WithAgent++;
      }
    }
    for (const x of shown.filter((y) => y.t >= WINDOW_B && y.afterCommit)) {
      b.rule9.opportunities++;
      pb.rule9++;
      for (const k of ['numberedSteps', 'testsPassed', 'pushed', 'statusRewritten']) if (x[k]) b.rule9[k]++;
      if (x.numberedSteps && x.testsPassed && x.pushed && x.statusRewritten) b.rule9.all++;
    }
    if (s.events[0].t < WINDOW_B) continue;
    for (const p of OPENING_PARTS) b.opening[p].push(s.opening[p]);
    const f = firstReads(s);
    if (f.reachedWork) b.firstReads.reachedWork++;
    b.firstReads.truncated += f.truncated;
    b.firstReads.openingContext.push(f.openingContext);
    b.firstReads.contextAtWork.push(f.contextAtWork);
    b.firstReads.characters.push(Object.values(f.byClass).reduce((n, c) => n + c.characters, 0));
    for (const [name, c] of Object.entries(f.byClass)) {
      const to = (b.firstReads.byClass[name] ||= { reads: 0, characters: 0, sessions: 0 });
      to.reads += c.reads;
      to.characters += c.characters;
      to.sessions++;
    }
    const h = handover(s);
    if (!h.calls) continue;
    b.rule11.sessions++;
    b.rule11.grownReturns += h.grownReturns;
    b.rule11.endContext.push(h.end);
    if (h.warned) b.rule11.warned++;
    if (h.past) {
      b.rule11.past150k++;
      pb.rule11Past++;
      b.rule11.callsAfter.push(h.callsAfter);
      if (h.statusAfter) b.rule11.statusAfter++;
    }
  }

  for (const p of OPENING_PARTS) b.opening[p] = spread(b.opening[p]);
  for (const k of ['openingContext', 'contextAtWork', 'characters']) b.firstReads[k] = spread(b.firstReads[k]);
  b.firstReads.tokensEstimated = Math.round((b.firstReads.characters.median ?? 0) / 4);
  b.rule7.files = spread(b.rule7.files);
  b.rule11.callsAfter = spread(b.rule11.callsAfter);
  b.rule11.endContext = spread(b.rule11.endContext);
  b.byProject = byProjectB;
  return { strata, b };
}

// ---------------------------------------------------------------------------------------------
// Samples and labels

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

/** The git blob of the guard `todayRefuses` was read from, its line ends as git keeps them. */
export function guardBlob(path = join(ROOT, '.claude', 'hooks', 'shell-guard.mjs')) {
  const body = Buffer.from(readFileSync(path, 'utf8').replace(/\r\n/g, '\n'), 'utf8');
  return createHash('sha1').update(`blob ${body.length}\0`).update(body).digest('hex').slice(0, 12);
}

/** Picks n items by a fixed seed, so a rerun over the same items picks the same ones. */
export function pick(items, n, seed) {
  const rank = (x) => createHash('sha256').update(`${seed}\0${x.id}`).digest('hex');
  return items.map((x) => [rank(x), x]).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).slice(0, n).map(([, x]) => x);
}

export const MESSAGE_LABELS = ['corrections', 'asking_again', 're_explaining', 'decisions', 'approvals', 'waiting', 'resume', 'other'];
export const REFUSAL_LABELS = ['justified', 'false', 'unclear'];

/** The two samples of one CLI: messages (60 `other`, 20 short approvals) and 40 refusals. */
export function drawSamples(sessions, seed = CONTRACT) {
  const other = [];
  const approvals = [];
  const refusals = [];
  for (const s of sessions) {
    for (const m of ownerMessages(s)) {
      if (m.question || m.t < WINDOW_A) continue;
      const item = { id: `${s.key}:${m.index}`, text: unwrapOwnerText(s.events[m.index].text) };
      if (m.rule === 'short_approval') approvals.push({ ...item, auto: m.approval });
      else if (m.kind === 'other') other.push({ ...item, auto: m.wide ? 'other_wide' : 'other' });
    }
    for (const [auto, list] of [['guard', guardRefusals(s)], ['git', gitRefusals(s)]]) {
      list.forEach((r, i) => {
        if (r.t >= WINDOW_B) refusals.push({ id: `${s.key}:${auto}:${i}`, auto, text: r.text });
      });
    }
  }
  const messages = [...pick(other, 60, seed), ...pick(approvals, 20, seed)];
  return {
    messages: pick(messages, messages.length, `${seed}:mixed`),
    refusals: pick(refusals, 40, seed),
    drawnFrom: { other: other.length, shortApprovals: approvals.length, refusals: refusals.length },
  };
}

/** True when a folder, or any folder above it, is a git repository. */
export function insideRepository(folder) {
  for (let d = resolve(folder); ; d = dirname(d)) {
    if (existsSync(join(d, '.git'))) return true;
    if (dirname(d) === d) return false;
  }
}

/** Writes the samples to label, the automatic label apart from the text, outside every repository. */
export function writeSamples(folder, samples) {
  if (insideRepository(folder)) throw new Error('the sample folder is inside a git repository: name one outside');
  mkdirSync(folder, { recursive: true });
  for (const name of ['messages', 'refusals']) {
    const list = samples[name];
    writeFileSync(join(folder, `${name}.json`), JSON.stringify(list.map((x, i) => ({ n: i + 1, text: x.text, label: '' })), null, 2) + '\n');
    writeFileSync(join(folder, `${name}-key.json`), JSON.stringify(list.map((x, i) => ({ n: i + 1, auto: x.auto })), null, 2) + '\n');
  }
}

/** The tally of a labelled sample: for each automatic label, each given label with its interval. */
export function tallyLabels(labelled, key, allowed) {
  const auto = new Map(key.map((k) => [k.n, k.auto]));
  const missing = labelled.filter((x) => !x.label).length;
  if (missing) throw new Error(`${missing} of ${labelled.length} not labelled yet`);
  if (labelled.length !== key.length) throw new Error('the labels and their key are not of one sample');
  const counts = {};
  for (const { n, label } of labelled) {
    if (!allowed.includes(label)) throw new Error(`item ${n}: not a label of this sample`);
    if (!auto.has(n)) throw new Error(`item ${n}: not in the key`);
    bump((counts[auto.get(n)] ||= {}), label);
  }
  return Object.fromEntries(Object.entries(counts).map(([name, c]) => {
    const total = Object.values(c).reduce((a, x) => a + x, 0);
    return [name, Object.fromEntries(Object.entries(c).map(([label, hits]) => [label, wilson(hits, total)]))];
  }));
}

// ---------------------------------------------------------------------------------------------
// The output's guard (rule 4)

/** Sentences the output may hold word for word. Everything else in it is one word. */
export const NOTES = {
  wide: 'An upper bound until sampled; it holds the strict reports, so the two are never added.',
  tokens: 'Characters divided by 4: an estimate.',
  candidates: 'Opportunities and evidence only: neither figure alone is a breach.',
};
const WORD_RE = /^[\w.|@:+-]{1,80}$/;

/** Throws, without printing what it found, if the output could hold anything of the input's text. */
export function assertClean(output, sessions = []) {
  const notes = new Set(Object.values(NOTES));
  const keys = new Set(sessions.map((s) => s.key));
  const refuse = (what, where) => { throw new Error(`not written: ${what} at ${where}`); };
  const check = (text, where) => {
    if (notes.has(text) || text === CONTRACT) return;
    if (/(?:^|[^A-Za-z])[A-Za-z]:[\\/]|[\\/](?:Users|home)[\\/]|^~[\\/]/.test(text)) refuse('a device path', where);
    if (/[\w.+-]+@[\w-]+\.[A-Za-z]{2,}/.test(text)) refuse('a mail address', where);
    if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(text)) refuse('a session id', where);
    for (const k of keys) if (text.includes(k)) refuse('a session key', where);
    if (!WORD_RE.test(text)) refuse('free text', where);
  };
  const walk = (v, where) => {
    if (typeof v === 'string') check(v, where);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
    else if (v && typeof v === 'object') {
      Object.entries(v).forEach(([k, x], i) => {
        check(k, `${where}, key ${i + 1}`);
        walk(x, `${where}.${k}`);
      });
    }
  };
  walk(output, 'output');
  return output;
}
