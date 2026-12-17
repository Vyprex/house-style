// Shared owner-message rubric, workspace grouping and device-tag helper for transcript scripts.
// Produces rule-4-clean aggregate counters and category labels only; raw text is never stored.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const HOUSE_PROJECTS = [
  'house-style',
  'Agora',
  'Manhwara',
  'Novara',
  'Prospera',
  'Sonora',
  'Ventura',
  'Vocara',
];

export const EXCLUDED_PROJECTS = [
  'justmymodig',
  'skyblocktorei',
  'MacroManager',
];

export const OWNER_KINDS = [
  'corrections',
  'asking_again',
  're_explaining',
  'decisions',
  'approvals',
  'waiting',
  'other',
];

const HOUSE_BY_LOWER = new Map(HOUSE_PROJECTS.map((p) => [p.toLowerCase(), p]));
const EXCLUDED_BY_LOWER = new Map(EXCLUDED_PROJECTS.map((p) => [p.toLowerCase(), p]));

/**
 * Maps a workspace path, URI, or CLI project folder slug to a safe project name and group.
 * Never returns drive letters, home paths, or raw paths outside the known project names.
 */
export function classifyWorkspace(raw) {
  if (!raw || typeof raw !== 'string') return { project: 'unknown', group: 'unknown' };
  let s = raw.trim();
  if (!s) return { project: 'unknown', group: 'unknown' };
  try { s = decodeURIComponent(s); } catch { /* keep as-is */ }
  s = s.replace(/^file:\/\/\/?/i, '').replace(/[\\/]+$/, '');

  // Handle Claude project directory slugs like "...--Coding-house-style" or "...--Coding-Projects-Agora".
  const slugMatch = s.match(/(?:^|--)Coding-(?:Projects-)?([^\\/]+)$/i);
  let tail = slugMatch ? slugMatch[1] : s.split(/[\\/]/).filter(Boolean).pop() || '';
  tail = tail.trim();
  if (!tail) return { project: 'unknown', group: 'unknown' };

  const low = tail.toLowerCase();
  if (HOUSE_BY_LOWER.has(low)) return { project: HOUSE_BY_LOWER.get(low), group: 'house' };
  if (EXCLUDED_BY_LOWER.has(low)) return { project: EXCLUDED_BY_LOWER.get(low), group: 'excluded_project' };

  // Also check if a house project name appears as a trailing segment in a compound slug.
  for (const [k, name] of HOUSE_BY_LOWER) {
    if (low === k || low.endsWith(`-${k}`)) return { project: name, group: 'house' };
  }
  for (const [k, name] of EXCLUDED_BY_LOWER) {
    if (low === k || low.endsWith(`-${k}`)) return { project: name, group: 'excluded_project' };
  }
  return { project: 'other', group: 'non_house' };
}

/** Extracts the owner's own text from harness wrappers such as <USER_REQUEST>...</USER_REQUEST>. */
export function unwrapOwnerText(text) {
  if (typeof text !== 'string') return '';
  const m = text.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i);
  const inner = m ? m[1] : text;
  return inner
    .replace(/<(?:ADDITIONAL_METADATA|USER_SETTINGS_CHANGE|system-reminder)\b[^>]*>[\s\S]*?<\/(?:ADDITIONAL_METADATA|USER_SETTINGS_CHANGE|system-reminder)>/gi, '')
    .trim();
}

/** True for harness/system notifications that arrive in user-typed slots rather than owner input. */
export function isSystemNoise(text) {
  if (typeof text !== 'string') return true;
  const t = unwrapOwnerText(text);
  if (!t) return true;
  if (/^<(?:task-notification|system-reminder|local-command|command-name|SYSTEM_MESSAGE|bash-notification)\b/i.test(t)) {
    return true;
  }
  if (/^\[(?:Request interrupted|System|Hook)\b/i.test(t)) return true;
  return false;
}

const QUOTA_RE = /\b(?:quota|rate[\s-]?limit|usage\s+limit|hit\s+(?:the\s+|my\s+)?limit|5[\s-]?h(?:our)?\s+limit|weekly\s+limit|out\s+of\s+(?:usage|credits|quota)|switch(?:ing)?\s+(?:account|plan)|plan\s+limit|429|resource[\s_]?exhausted)\b/i;

export function isQuotaMention(text) {
  if (typeof text !== 'string') return false;
  return QUOTA_RE.test(unwrapOwnerText(text));
}

const SHORT_APPROVAL_RE = /^(?:go|yes|yep|yeah|yup|ok|okay|k|sure|done|proceed|continue|approved|approve|lgtm|ship\s+it|do\s+it|go\s+ahead|sounds\s+good|looks\s+good|all\s+good|fine|great|nice|perfect|thanks|thank\s+you|confirmed|works|passed|wind\s+down|yes\s+please|go\s+for\s+it|keep\s+going|carry\s+on|next)[\s.!?,]*$/i;

const ASKING_AGAIN_RE = /\b(?:already\s+(?:asked|said|told|mentioned)|i\s+(?:already\s+)?said\b|as\s+i\s+said|asked\s+(?:this\s+|you\s+)?before|once\s+more|try\s+again|do\s+it\s+again|still\s+waiting|still\s+haven'?t|you\s+didn'?t\b|you\s+forgot|did\s+you\s+forget|forgot\s+to\b|remember\s+to\b|please\s+actually\b|not\s+again)\b/i;

const CORRECTION_RE = /\b(?:that'?s\s+(?:wrong|broken|not\s+right|still\s+broken|incorrect|off)|still\s+(?:broken|failing|fails|doesn'?t\s+work|wrong|missing|off|showing|there|happening)|doesn'?t\s+work|didn'?t\s+work|not\s+working|broke\s+|broken\b|regression\b|you\s+missed\b|missed\s+(?:a|the|one|that)|why\s+did\s+you\b|don'?t\s+do\s+that|stop\s+doing|wrong\s+(?:file|place|color|colour|icon|order|path|branch|commit|line|value)|looks\s+(?:wrong|off|broken|bad|weird)|is\s+(?:wrong|broken|missing|off|cut\s+off|clipped|overlapping)|revert\s+that|undo\s+that|fix\s+(?:that|this|the\s+bug|it)|there'?s\s+a\s+bug|bug\s+in\b)/i;

const RE_EXPLAINING_RE = /\b(?:i\s+meant\b|what\s+i\s+mean\b|to\s+clarify\b|let\s+me\s+(?:explain|clarify|rephrase)|not\s+what\s+i\s+(?:meant|asked|wanted)|that'?s\s+not\s+what\s+i|actually,\s+|rather,\s+|instead\s+of\b|i'?m\s+trying\s+to\b|specifically,\s+|in\s+other\s+words|what\s+i\s+(?:want|need)\s+is\b|no\s+i\s+mean\b)\b/i;

const LEADING_NO_RE = /^no,\s+\S/i;

const WAITING_RE = /\b(?:still\s+running|how\s+long|any\s+update|update\?|status\??|progress\??|are\s+you\s+(?:still\s+)?(?:there|stuck|running)|stuck\?|eta\??|is\s+it\s+done|done\s+yet|finished\s+yet|wait\s+a\s+(?:sec|second|min|minute|moment)|hold\s+on|pause\b|waiting\s+(?:for|on))\b/i;

const DECISION_RE = /(?:^\s*(?:q?\d+[.):]|option\s+[a-z0-9]|[a-d][.):])\s+\S|\b(?:let'?s\s+go\s+with|go\s+with\s+(?:option|#|1|2|3|a|b|the\s+first|the\s+second|your\s+recommendation|recommended)|as\s+recommended|i\s+(?:prefer|choose|pick|trust\s+you)|keep\s+(?:it|that|both)|drop\s+(?:it|that)|skip\s+(?:it|that)|leave\s+it\s+(?:out|to\s+you)|yes\s+to\s+(?:\d|all|both)|no\s+to\s+\d|agreed\s+on\b|use\s+(?:option|approach|plan)\b)\b)/im;

const APPROVAL_PHRASE_RE = /\b(?:looks\s+good|sounds\s+good|all\s+good|works\s+(?:well|great|now|fine)|looks\s+great|looks\s+right|that\s+works|approved|ship\s+it|go\s+ahead|yes,?\s+go\b|lgtm)\b/i;

/**
 * Classifies one owner message into one of the six baseline kinds or 'other'.
 * Long pasted prompts/specs (> 600 chars) only inspect their opening lines for conversational intent
 * so incidental words inside pasted templates do not cause false hits.
 */
export function classifyOwnerMessage(text) {
  if (typeof text !== 'string') return { kind: 'other', rule: 'empty' };
  const trimmed = unwrapOwnerText(text);
  if (!trimmed) return { kind: 'other', rule: 'empty' };

  if (trimmed.length <= 120 && SHORT_APPROVAL_RE.test(trimmed)) {
    return { kind: 'approvals', rule: 'short_approval' };
  }

  // Pasted prompts/specs starting with markdown headings or prompt instructions default to 'other'
  // unless an explicit conversational signal opens the message.
  const isLongPaste = trimmed.length > 600 && /^(?:#\s|Carry the house|Paste |Read |\*\*|```)/i.test(trimmed);
  const head = trimmed.length > 500 ? trimmed.slice(0, 500) : trimmed;

  if (!isLongPaste && ASKING_AGAIN_RE.test(head)) {
    return { kind: 'asking_again', rule: 'asking_again' };
  }
  if (!isLongPaste && CORRECTION_RE.test(head)) {
    return { kind: 'corrections', rule: 'correction' };
  }
  if (!isLongPaste && RE_EXPLAINING_RE.test(head)) {
    return { kind: 're_explaining', rule: 're_explaining' };
  }
  if (!isLongPaste && LEADING_NO_RE.test(head)) {
    return { kind: 'corrections', rule: 'leading_no' };
  }
  if (trimmed.length <= 240 && (WAITING_RE.test(trimmed) || isQuotaMention(trimmed))) {
    return { kind: 'waiting', rule: isQuotaMention(trimmed) ? 'waiting_quota' : 'waiting_status' };
  }
  if (!isLongPaste && DECISION_RE.test(head)) {
    return { kind: 'decisions', rule: 'decision' };
  }
  if (trimmed.length <= 200 && APPROVAL_PHRASE_RE.test(trimmed) && !/\?/.test(trimmed)) {
    return { kind: 'approvals', rule: 'approval_phrase' };
  }
  return { kind: 'other', rule: 'unmatched' };
}

function emptyKindMap() {
  return Object.fromEntries(OWNER_KINDS.map((k) => [k, 0]));
}

export function createOwnerCounters() {
  return {
    total: 0,
    quotaMentions: 0,
    byKind: emptyKindMap(),
    byProject: {},
    byMonth: {},
    byRule: {},
  };
}

export function recordOwnerMessage(counters, text, { project = 'unknown', month = 'unknown' } = {}) {
  if (isSystemNoise(text)) return { counted: false };
  const { kind, rule } = classifyOwnerMessage(text);
  const quota = isQuotaMention(text);
  counters.total++;
  counters.byKind[kind] = (counters.byKind[kind] || 0) + 1;
  counters.byRule[rule] = (counters.byRule[rule] || 0) + 1;
  if (quota) counters.quotaMentions++;

  if (!counters.byProject[project]) counters.byProject[project] = { total: 0, ...emptyKindMap() };
  counters.byProject[project].total++;
  counters.byProject[project][kind]++;

  if (!counters.byMonth[month]) counters.byMonth[month] = { total: 0, ...emptyKindMap() };
  counters.byMonth[month].total++;
  counters.byMonth[month][kind]++;

  return { counted: true, kind, rule, quota };
}

export function readDeviceName(override, home = homedir()) {
  if (override && typeof override === 'string') return override.trim().replace(/[^a-z0-9_-]/gi, '') || 'unknown';
  try {
    const raw = readFileSync(join(home, '.claude', 'house-device'), 'utf8').trim();
    return raw.replace(/[^a-z0-9_-]/gi, '') || 'unknown';
  } catch {
    return 'unknown';
  }
}
