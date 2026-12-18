// Matched cross-CLI comparison for the Stage 3a top-up (03-topup-contract.md, `topup-ab/1`).
// Reads one Claude output and one agy output from buildReport(), compares ONLY strata held by
// both CLIs, keeps every unmatched stratum visible (Agora's agy-only strata first), merges
// repository-wide records (a.rows, a.episodes, b.rule14, b.stillness) by commit hash without
// double-counting, carries counts alongside every rate, names no cause, and ranks no Codex.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assertClean, bump, CONTRACT, NOTES, OPENING_PARTS, wilson } from './topup-ab.mjs';
import { readDeviceName } from './owner-kinds.mjs';

const MATCHED_JOINS = new Set(['window', 'interval']);
const isMatchedJoin = (join) => MATCHED_JOINS.has(join);
const round1 = (x) => Math.round(x * 10) / 10;
const pctDiff = (a, b) => (a?.share === null || a?.share === undefined || b?.share === null || b?.share === undefined
  ? null : round1(a.share - b.share));

const sortText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function validateInputs(claude, agy) {
  if (!claude || typeof claude !== 'object') throw new Error('claude report must be an object');
  if (!agy || typeof agy !== 'object') throw new Error('agy report must be an object');
  if (claude.contract !== CONTRACT) throw new Error(`claude contract is not ${CONTRACT}`);
  if (agy.contract !== CONTRACT) throw new Error(`agy contract is not ${CONTRACT}`);
  if (claude.cli !== 'claude') throw new Error(`expected claude report, got ${claude.cli}`);
  if (agy.cli !== 'agy') throw new Error(`expected agy report, got ${agy.cli}`);
  if (claude.windows?.a !== agy.windows?.a || claude.windows?.b !== agy.windows?.b) {
    throw new Error('cannot compare reports with different windows');
  }
}

function compareHeads(cHeads = {}, aHeads = {}) {
  const projects = [...new Set([...Object.keys(cHeads), ...Object.keys(aHeads)])].sort(sortText);
  const mismatches = [];
  const heads = {};
  for (const project of projects) {
    const c = cHeads[project] ?? null;
    const a = aHeads[project] ?? null;
    if (c === a) heads[project] = c;
    else {
      heads[project] = c ?? a;
      mismatches.push({ project, claude: c, agy: a });
    }
  }
  return { heads, headsMatch: mismatches.length === 0, headMismatches: mismatches };
}

/** Resolves which CLI owns one commit from its two per-CLI join states. */
function resolveCliJoin(cJoin, aJoin) {
  const cHit = isMatchedJoin(cJoin);
  const aHit = isMatchedJoin(aJoin);
  if (cHit && !aHit) return { cli: 'claude', join: cJoin, windowOverInterval: false };
  if (!cHit && aHit) return { cli: 'agy', join: aJoin, windowOverInterval: false };
  if (cHit && aHit) {
    if (cJoin === 'window' && aJoin === 'interval') return { cli: 'claude', join: 'window', windowOverInterval: true };
    if (aJoin === 'window' && cJoin === 'interval') return { cli: 'agy', join: 'window', windowOverInterval: true };
    return { cli: 'both', join: 'ambiguous', windowOverInterval: false };
  }
  const join = (cJoin === 'ambiguous' || aJoin === 'ambiguous') ? 'ambiguous' : 'unmatched';
  return { cli: 'none', join, windowOverInterval: false };
}

/**
 * Merges `a.rows` from Claude and agy by `(project, hash)` so repository commits are never
 * double-counted and a commit unmatched in one CLI takes the other CLI's match.
 */
export function mergeRows(claudeRows = [], agyRows = []) {
  const byKey = new Map();
  for (const r of claudeRows) byKey.set(`${r.project}|${r.hash}`, { claude: r, agy: null });
  for (const r of agyRows) {
    const k = `${r.project}|${r.hash}`;
    if (byKey.has(k)) byKey.get(k).agy = r;
    else byKey.set(k, { claude: null, agy: r });
  }

  const rows = [];
  const summary = {
    total: 0,
    byCli: { claude: 0, agy: 0, both: 0, none: 0 },
    byJoin: { window: 0, interval: 0, ambiguous: 0, unmatched: 0 },
    windowOverInterval: 0,
    byRole: {},
    byFinder: {},
  };

  for (const { claude: c, agy: a } of byKey.values()) {
    const base = c ?? a;
    const resolved = resolveCliJoin(c?.join ?? 'unmatched', a?.join ?? 'unmatched');
    let kind = 'unjoined';
    let finder = null;
    if (resolved.cli === 'claude') {
      kind = c.kind;
      finder = c.finder ?? null;
    } else if (resolved.cli === 'agy') {
      kind = a.kind;
      finder = a.finder ?? null;
    } else {
      const f = base.finder;
      if (f) {
        const stated = f.stated ?? null;
        finder = { result: stated ? 'stated' : 'unclear', stated, observed: null };
      }
    }
    const row = {
      project: base.project,
      hash: base.hash,
      unit: base.unit ?? null,
      roles: [...(base.roles ?? [])],
      when: base.when,
      cli: resolved.cli,
      join: resolved.join,
      kind,
      finder,
    };
    rows.push(row);

    summary.total++;
    summary.byCli[row.cli]++;
    summary.byJoin[row.join]++;
    if (resolved.windowOverInterval) summary.windowOverInterval++;
    for (const role of row.roles) bump(summary.byRole, role);
    if (row.finder) {
      bump(summary.byFinder, [row.finder.result, row.finder.stated ?? '-', row.finder.observed ?? '-'].join('|'));
    }
  }

  return { rows, summary };
}

/**
 * Merges `a.commits` from Claude and agy by `(project, hash)` using the exact same join-ownership
 * resolution as `mergeRows`, so commit-rate denominators and numerators share one population.
 */
export function mergeCommits(claudeCommits = [], agyCommits = []) {
  const byKey = new Map();
  for (const c of claudeCommits) byKey.set(`${c.project}|${c.hash}`, { claude: c, agy: null });
  for (const c of agyCommits) {
    const k = `${c.project}|${c.hash}`;
    if (byKey.has(k)) byKey.get(k).agy = c;
    else byKey.set(k, { claude: null, agy: c });
  }

  const commits = [];
  const summary = {
    total: 0,
    byCli: { claude: 0, agy: 0, both: 0, none: 0 },
    byJoin: { window: 0, interval: 0, ambiguous: 0, unmatched: 0 },
    windowOverInterval: 0,
  };

  for (const { claude: c, agy: a } of byKey.values()) {
    const base = c ?? a;
    const resolved = resolveCliJoin(c?.join ?? 'unmatched', a?.join ?? 'unmatched');
    const kind = resolved.cli === 'claude' ? c.kind : resolved.cli === 'agy' ? a.kind : 'unjoined';
    const row = {
      project: base.project,
      hash: base.hash,
      when: base.when,
      cli: resolved.cli,
      join: resolved.join,
      kind,
    };
    commits.push(row);
    summary.total++;
    summary.byCli[row.cli]++;
    summary.byJoin[row.join]++;
    if (resolved.windowOverInterval) summary.windowOverInterval++;
  }

  return { commits, summary };
}

function emptyStratum() {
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

function addCounts(to, from = {}) {
  for (const [k, v] of Object.entries(from)) bump(to, k, v);
}

function addStratum(to, from) {
  to.sessions += from.sessions || 0;
  to.ownerMessages += from.ownerMessages || 0;
  to.queuedMessages += from.queuedMessages || 0;
  to.questionAnswers += from.questionAnswers || 0;
  to.defectStrict += from.defectStrict || 0;
  to.defectWide += from.defectWide || 0;
  to.showings += from.showings || 0;
  addCounts(to.byKind, from.byKind);
  addCounts(to.approvals, from.approvals);
  addCounts(to.showingNext, from.showingNext);
}

function sideMetrics(stratum, joinedCommits, stratumRows) {
  const s = stratum ?? emptyStratum();
  const roles = {};
  const finders = {};
  let fixOrRework = 0;
  let ownerStated = 0;
  let ownerObserved = 0;
  let ownerObservedWide = 0;
  let ownerAny = 0;
  let ownerAnyWide = 0;
  for (const r of stratumRows) {
    for (const role of r.roles) bump(roles, role);
    const isFixOrRework = r.roles.includes('fix') || r.roles.includes('rework');
    if (isFixOrRework) {
      fixOrRework++;
      if (r.finder) {
        bump(finders, [r.finder.result, r.finder.stated ?? '-', r.finder.observed ?? '-'].join('|'));
        const st = r.finder.stated === 'owner';
        const ob = r.finder.observed === 'owner';
        const obWide = ob || r.finder.observed === 'ownerWide';
        if (st) ownerStated++;
        if (ob) ownerObserved++;
        if (obWide) ownerObservedWide++;
        if (st || ob) ownerAny++;
        if (st || obWide) ownerAnyWide++;
      }
    }
  }
  const showingStrict = s.showingNext?.defectStrict || 0;
  const showingWide = showingStrict + (s.showingNext?.defectWideOnly || 0);
  const showingApproval = s.showingNext?.approval || 0;
  return {
    sessions: s.sessions || 0,
    ownerMessages: s.ownerMessages || 0,
    queuedMessages: s.queuedMessages || 0,
    questionAnswers: s.questionAnswers || 0,
    showings: s.showings || 0,
    joinedCommits,
    mergedRoleRows: stratumRows.length,
    defectStrictRate: wilson(s.defectStrict || 0, s.ownerMessages || 0),
    defectWideRate: wilson(s.defectWide || 0, s.ownerMessages || 0),
    correctionsRate: wilson(s.byKind?.corrections || 0, s.ownerMessages || 0),
    askingAgainRate: wilson(s.byKind?.asking_again || 0, s.ownerMessages || 0),
    reExplainingRate: wilson(s.byKind?.re_explaining || 0, s.ownerMessages || 0),
    approvalsRate: wilson(s.byKind?.approvals || 0, s.ownerMessages || 0),
    shortApprovals: {
      resume: s.approvals?.resume || 0,
      signoff: s.approvals?.signoff || 0,
      answer: s.approvals?.answer || 0,
      continue: s.approvals?.continue || 0,
    },
    showingDefectStrictRate: wilson(showingStrict, s.showings || 0),
    showingDefectWideRate: wilson(showingWide, s.showings || 0),
    showingApprovalRate: wilson(showingApproval, s.showings || 0),
    showingNext: { ...(s.showingNext ?? {}) },
    fixOrReworkRate: wilson(fixOrRework, joinedCommits),
    ownerFoundStatedRate: wilson(ownerStated, fixOrRework),
    ownerFoundObservedRate: wilson(ownerObserved, fixOrRework),
    ownerFoundObservedWideRate: wilson(ownerObservedWide, fixOrRework),
    ownerFoundAnyRate: wilson(ownerAny, fixOrRework),
    ownerFoundAnyWideRate: wilson(ownerAnyWide, fixOrRework),
    roles,
    finders,
  };
}

function diffMetrics(c, a) {
  return {
    defectStrictPctPts: pctDiff(c.defectStrictRate, a.defectStrictRate),
    defectWidePctPts: pctDiff(c.defectWideRate, a.defectWideRate),
    correctionsPctPts: pctDiff(c.correctionsRate, a.correctionsRate),
    askingAgainPctPts: pctDiff(c.askingAgainRate, a.askingAgainRate),
    showingDefectStrictPctPts: pctDiff(c.showingDefectStrictRate, a.showingDefectStrictRate),
    showingDefectWidePctPts: pctDiff(c.showingDefectWideRate, a.showingDefectWideRate),
    showingApprovalPctPts: pctDiff(c.showingApprovalRate, a.showingApprovalRate),
    fixOrReworkPctPts: pctDiff(c.fixOrReworkRate, a.fixOrReworkRate),
    ownerFoundAnyPctPts: pctDiff(c.ownerFoundAnyRate, a.ownerFoundAnyRate),
    ownerFoundAnyWidePctPts: pctDiff(c.ownerFoundAnyWideRate, a.ownerFoundAnyWideRate),
  };
}

function parseStratumKey(key) {
  const [project, when, kind] = key.split('|');
  return { project, when, kind };
}

function unmatchedOrder(a, b) {
  const rank = (x) => (x.project === 'Agora' && x.cli === 'agy' ? 0 : x.cli === 'agy' ? 1 : 2);
  return (rank(a) - rank(b)) || sortText(a.project, b.project) || sortText(a.when, b.when) || sortText(a.kind, b.kind);
}

/**
 * Splits strata into matched (held by both CLIs) and unmatched (held by one CLI, Agora's agy-only
 * strata listed first). Computes pooled rollups over matched strata only so unmatched strata never
 * skew the cross-CLI comparison.
 */
export function compareStrata(claude, agy, mergedRows = [], mergedCommits = null) {
  const cStrata = claude.a?.strata ?? {};
  const aStrata = agy.a?.strata ?? {};
  const commits = mergedCommits ?? mergeCommits(claude.a?.commits, agy.a?.commits).commits;

  const commitsByCliStratum = { claude: new Map(), agy: new Map() };
  for (const c of commits) {
    if (c.cli !== 'claude' && c.cli !== 'agy') continue;
    const key = `${c.project}|${c.when}|${c.kind}`;
    const bucket = commitsByCliStratum[c.cli];
    bucket.set(key, (bucket.get(key) ?? 0) + 1);
  }

  const rowsByCliStratum = { claude: new Map(), agy: new Map() };
  for (const r of mergedRows) {
    if (r.cli !== 'claude' && r.cli !== 'agy') continue;
    const key = `${r.project}|${r.when}|${r.kind}`;
    const bucket = rowsByCliStratum[r.cli];
    if (!bucket.has(key)) bucket.set(key, []);
    bucket.get(key).push(r);
  }

  const allKeys = [...new Set([...Object.keys(cStrata), ...Object.keys(aStrata)])].sort(sortText);
  const matched = [];
  const unmatched = [];

  const pooled = { claude: emptyStratum(), agy: emptyStratum() };
  const pooledCommits = { claude: 0, agy: 0 };
  const pooledRows = { claude: [], agy: [] };
  const byProjectAcc = {};
  const byKindAcc = {};

  for (const key of allKeys) {
    const c = cStrata[key];
    const a = aStrata[key];
    const hasC = Boolean(c && c.sessions > 0);
    const hasA = Boolean(a && a.sessions > 0);
    if (!hasC && !hasA) continue;
    const { project, when, kind } = parseStratumKey(key);
    const cJoined = commitsByCliStratum.claude.get(key) ?? 0;
    const aJoined = commitsByCliStratum.agy.get(key) ?? 0;
    const cRows = rowsByCliStratum.claude.get(key) ?? [];
    const aRows = rowsByCliStratum.agy.get(key) ?? [];

    if (hasC && hasA) {
      const cMetrics = sideMetrics(c, cJoined, cRows);
      const aMetrics = sideMetrics(a, aJoined, aRows);
      matched.push({
        stratum: key,
        project,
        when,
        kind,
        claude: cMetrics,
        agy: aMetrics,
        claudeMinusAgy: diffMetrics(cMetrics, aMetrics),
      });

      addStratum(pooled.claude, c);
      addStratum(pooled.agy, a);
      pooledCommits.claude += cJoined;
      pooledCommits.agy += aJoined;
      pooledRows.claude.push(...cRows);
      pooledRows.agy.push(...aRows);

      for (const [accMap, groupKey] of [[byProjectAcc, project], [byKindAcc, kind]]) {
        const g = (accMap[groupKey] ||= {
          strata: 0,
          claude: emptyStratum(),
          agy: emptyStratum(),
          cCommits: 0,
          aCommits: 0,
          cRows: [],
          aRows: [],
        });
        g.strata++;
        addStratum(g.claude, c);
        addStratum(g.agy, a);
        g.cCommits += cJoined;
        g.aCommits += aJoined;
        g.cRows.push(...cRows);
        g.aRows.push(...aRows);
      }
    } else {
      const cli = hasA ? 'agy' : 'claude';
      const metrics = hasA ? sideMetrics(a, aJoined, aRows) : sideMetrics(c, cJoined, cRows);
      unmatched.push({ stratum: key, project, when, kind, cli, ...metrics });
    }
  }

  unmatched.sort(unmatchedOrder);

  const finalizeGroup = (accMap) => Object.fromEntries(
    Object.keys(accMap).sort(sortText).map((k) => {
      const g = accMap[k];
      const cm = sideMetrics(g.claude, g.cCommits, g.cRows);
      const am = sideMetrics(g.agy, g.aCommits, g.aRows);
      return [k, { strata: g.strata, claude: cm, agy: am, claudeMinusAgy: diffMetrics(cm, am) }];
    }),
  );

  const pooledClaude = sideMetrics(pooled.claude, pooledCommits.claude, pooledRows.claude);
  const pooledAgy = sideMetrics(pooled.agy, pooledCommits.agy, pooledRows.agy);
  const matchedTotals = {
    strata: matched.length,
    claude: pooledClaude,
    agy: pooledAgy,
    claudeMinusAgy: diffMetrics(pooledClaude, pooledAgy),
    byProject: finalizeGroup(byProjectAcc),
    byKind: finalizeGroup(byKindAcc),
  };

  const unmatchedSummary = {
    totalStrata: unmatched.length,
    agoraAgyStrata: unmatched.filter((u) => u.project === 'Agora' && u.cli === 'agy').length,
    agyOnlyStrata: unmatched.filter((u) => u.cli === 'agy').length,
    claudeOnlyStrata: unmatched.filter((u) => u.cli === 'claude').length,
    agyOnlySessions: unmatched.filter((u) => u.cli === 'agy').reduce((n, u) => n + u.sessions, 0),
    claudeOnlySessions: unmatched.filter((u) => u.cli === 'claude').reduce((n, u) => n + u.sessions, 0),
    agyOnlyMessages: unmatched.filter((u) => u.cli === 'agy').reduce((n, u) => n + u.ownerMessages, 0),
    claudeOnlyMessages: unmatched.filter((u) => u.cli === 'claude').reduce((n, u) => n + u.ownerMessages, 0),
  };

  return { matched, matchedTotals, unmatched, unmatchedSummary };
}

/**
 * Deduplicates repository-wide episodes across the two outputs (never added) and tags each
 * episode with the CLI(s) that owned commits within its own `hashes` span
 * (`claude`, `agy`, `mixed`, `ambiguous`, or `none`).
 */
export function mergeEpisodes(claudeEp = {}, agyEp = {}, mergedRows = []) {
  const cList = claudeEp.list ?? [];
  const aList = agyEp.list ?? [];
  const keyOf = (e) => `${e.project}|${e.unit}|${e.when}`;
  const cMap = new Map(cList.map((e) => [keyOf(e), e]));
  const aMap = new Map(aList.map((e) => [keyOf(e), e]));

  const episodesMatch = (claudeEp.startedBeforeWindow ?? 0) === (agyEp.startedBeforeWindow ?? 0)
    && cMap.size === aMap.size
    && [...cMap.entries()].every(([k, ce]) => {
      const ae = aMap.get(k);
      return ae && ae.outcome === ce.outcome && ae.corrections === ce.corrections
        && ae.rework === ce.rework && ae.partlyDeferred === ce.partlyDeferred
        && JSON.stringify(ae.hashes ?? []) === JSON.stringify(ce.hashes ?? []);
    });

  const rowByHash = new Map();
  for (const r of mergedRows) rowByHash.set(`${r.project}|${r.hash}`, r);

  const allKeys = [...new Set([...cMap.keys(), ...aMap.keys()])].sort(sortText);
  const byProject = {};
  const byCli = {};
  const list = [];

  for (const k of allKeys) {
    const e = cMap.get(k) ?? aMap.get(k);
    const spanRows = (e.hashes ?? []).map((h) => rowByHash.get(`${e.project}|${h}`)).filter(Boolean);
    const clis = new Set(spanRows.map((r) => r.cli).filter((c) => c === 'claude' || c === 'agy'));
    const hasBoth = spanRows.some((r) => r.cli === 'both');
    const cli = clis.size === 2 ? 'mixed'
      : hasBoth ? 'ambiguous'
        : clis.size === 1 ? [...clis][0] : 'none';
    const firstShown = spanRows.find((r) => r.roles.includes('shown'));
    const shownBy = firstShown ? (firstShown.cli === 'both' ? 'ambiguous' : firstShown.cli) : 'none';
    bump((byProject[e.project] ||= {}), e.outcome);
    bump((byCli[cli] ||= {}), e.outcome);
    list.push({ ...e, cli, shownBy });
  }

  return {
    matches: episodesMatch,
    startedBeforeWindow: Math.max(claudeEp.startedBeforeWindow ?? 0, agyEp.startedBeforeWindow ?? 0),
    total: list.length,
    byProject,
    byCli,
    list,
  };
}

/**
 * Merges `b.rule14` across CLIs without double-counting repository opportunities.
 * When both outputs include per-commit `rows` (B4), merges by `(project, hash)` and recomputes
 * exact combined counts. Without `rows`, keeps repository totals once and per-CLI counts apart.
 */
export function mergeRule14(cR14 = {}, aR14 = {}) {
  if (Array.isArray(cR14.rows) && Array.isArray(aR14.rows)) {
    const byKey = new Map();
    for (const r of cR14.rows) byKey.set(`${r.project}|${r.hash}`, { claude: r, agy: null });
    for (const r of aR14.rows) {
      const k = `${r.project}|${r.hash}`;
      if (byKey.has(k)) byKey.get(k).agy = r;
      else byKey.set(k, { claude: null, agy: r });
    }
    const out = {
      mergeMode: 'byHash',
      opportunities: 0,
      joined: 0,
      ambiguousOverlap: 0,
      ownPartsRun: 0,
      ownPartsListed: 0,
      both: 0,
      neither: 0,
      unknownRun: 0,
      unknownEvidence: 0,
      byCli: { claude: 0, agy: 0, both: 0, none: 0 },
      byProject: {},
    };
    for (const key of [...byKey.keys()].sort(sortText)) {
      const { claude: c, agy: a } = byKey.get(key);
      const base = c ?? a;
      const resolved = resolveCliJoin(c?.join ?? 'unmatched', a?.join ?? 'unmatched');
      const listed = Boolean(c?.listed || a?.listed);
      const run = resolved.cli === 'claude' ? Boolean(c?.run)
        : resolved.cli === 'agy' ? Boolean(a?.run) : false;
      const runUnknown = resolved.cli === 'both' && Boolean(c?.run || a?.run);
      const joined = resolved.cli === 'claude' || resolved.cli === 'agy';
      out.opportunities++;
      out.byCli[resolved.cli]++;
      if (joined) out.joined++;
      if (resolved.cli === 'both') out.ambiguousOverlap++;
      if (run) out.ownPartsRun++;
      if (runUnknown) out.unknownRun++;
      if (listed) out.ownPartsListed++;
      if (run && listed) out.both++;
      const p = (out.byProject[base.project] ||= { opportunities: 0, evidence: 0, unknown: 0 });
      p.opportunities++;
      if (run || listed) p.evidence++;
      else if (runUnknown) {
        out.unknownEvidence++;
        p.unknown++;
      } else out.neither++;
    }
    out.runRate = wilson(out.ownPartsRun, out.opportunities);
    out.listedRate = wilson(out.ownPartsListed, out.opportunities);
    out.anyEvidenceRate = wilson(out.opportunities - out.neither - out.unknownEvidence, out.opportunities);
    return out;
  }

  const cOpp = cR14.opportunities ?? 0;
  const aOpp = aR14.opportunities ?? 0;
  const cListed = cR14.ownPartsListed ?? 0;
  const aListed = aR14.ownPartsListed ?? 0;
  const projects = [...new Set([...Object.keys(cR14.byProject ?? {}), ...Object.keys(aR14.byProject ?? {})])].sort(sortText);
  const byProject = Object.fromEntries(projects.map((p) => {
    const cp = cR14.byProject?.[p];
    const ap = aR14.byProject?.[p];
    return [p, {
      opportunities: cp?.opportunities ?? ap?.opportunities ?? 0,
      claudeEvidence: cp?.evidence ?? 0,
      agyEvidence: ap?.evidence ?? 0,
    }];
  }));
  return {
    mergeMode: 'perCliOnly',
    matchesRepoCounts: cOpp === aOpp && cListed === aListed,
    opportunities: cOpp,
    ownPartsListed: cListed,
    listedRate: wilson(cListed, cOpp),
    claude: {
      joined: cR14.joined ?? 0,
      ownPartsRun: cR14.ownPartsRun ?? 0,
      both: cR14.both ?? 0,
      neither: cR14.neither ?? 0,
    },
    agy: {
      joined: aR14.joined ?? 0,
      ownPartsRun: aR14.ownPartsRun ?? 0,
      both: aR14.both ?? 0,
      neither: aR14.neither ?? 0,
    },
    byProject,
  };
}

/** Deduplicates pure-git `b.stillness` across the two outputs (never added). */
export function mergeStillness(cStill = {}, aStill = {}) {
  const projects = [...new Set([...Object.keys(cStill.byProject ?? {}), ...Object.keys(aStill.byProject ?? {})])].sort(sortText);
  const matches = (cStill.opportunities ?? 0) === (aStill.opportunities ?? 0)
    && (cStill.motionAdded ?? 0) === (aStill.motionAdded ?? 0)
    && projects.every((p) => (cStill.byProject?.[p]?.opportunities ?? 0) === (aStill.byProject?.[p]?.opportunities ?? 0)
      && (cStill.byProject?.[p]?.motionAdded ?? 0) === (aStill.byProject?.[p]?.motionAdded ?? 0));
  const opp = cStill.opportunities ?? 0;
  const added = cStill.motionAdded ?? 0;
  const byProject = Object.fromEntries(projects.map((p) => {
    const cp = cStill.byProject?.[p] ?? aStill.byProject?.[p] ?? { opportunities: 0, motionAdded: 0 };
    return [p, {
      opportunities: cp.opportunities,
      motionAdded: cp.motionAdded,
      motionAddedRate: wilson(cp.motionAdded, cp.opportunities),
    }];
  }));
  return {
    matches,
    opportunities: opp,
    motionAdded: added,
    motionAddedRate: wilson(added, opp),
    byProject,
    ...(!matches ? {
      byCli: {
        claude: { opportunities: cStill.opportunities ?? 0, motionAdded: cStill.motionAdded ?? 0 },
        agy: { opportunities: aStill.opportunities ?? 0, motionAdded: aStill.motionAdded ?? 0 },
      },
    } : {}),
  };
}

function summarizeCliB(b = {}) {
  const guard = b.guard ?? { total: 0, byRule: {}, target: {}, next: {}, todayRefuses: 0 };
  const git = b.git ?? { total: 0, byReason: {}, mend: {}, notFlaggedAsError: 0 };
  const fr = b.firstReads ?? { reachedWork: 0, truncated: 0, byClass: {}, openingContext: { recorded: 0 }, contextAtWork: { recorded: 0 }, characters: { recorded: 0 }, tokensEstimated: 0 };
  const r7 = b.rule7 ?? { opportunities: 0, withAgent: 0, files: { recorded: 0 } };
  const r9 = b.rule9 ?? { opportunities: 0, numberedSteps: 0, testsPassed: 0, pushed: 0, statusRewritten: 0, all: 0 };
  const r11 = b.rule11 ?? { sessions: 0, past150k: 0, statusAfter: 0, warned: 0, callsAfter: { recorded: 0 }, endContext: { recorded: 0 }, grownReturns: 0 };
  const opening = Object.fromEntries(OPENING_PARTS.map((p) => [p, b.opening?.[p] ?? { recorded: 0 }]));
  const frDenom = fr.characters?.recorded ?? 0;
  return {
    sessions: b.sessions ?? 0,
    guard: {
      ...guard,
      todayRefusesRate: wilson(guard.todayRefuses ?? 0, guard.total ?? 0),
    },
    git: {
      ...git,
      notFlaggedRate: wilson(git.notFlaggedAsError ?? 0, git.total ?? 0),
    },
    otherHookRefusals: b.otherHookRefusals ?? 0,
    declined: b.declined ?? 0,
    denied: b.denied ?? 0,
    invalid: b.invalid ?? 0,
    opening,
    firstReads: {
      ...fr,
      reachedWorkRate: wilson(fr.reachedWork ?? 0, frDenom),
    },
    rule7: {
      ...r7,
      withAgentRate: wilson(r7.withAgent ?? 0, r7.opportunities ?? 0),
    },
    rule9: {
      ...r9,
      numberedStepsRate: wilson(r9.numberedSteps ?? 0, r9.opportunities ?? 0),
      testsPassedRate: wilson(r9.testsPassed ?? 0, r9.opportunities ?? 0),
      pushedRate: wilson(r9.pushed ?? 0, r9.opportunities ?? 0),
      statusRewrittenRate: wilson(r9.statusRewritten ?? 0, r9.opportunities ?? 0),
      allRate: wilson(r9.all ?? 0, r9.opportunities ?? 0),
    },
    rule11: {
      ...r11,
      past150kRate: wilson(r11.past150k ?? 0, r11.sessions ?? 0),
      statusAfterRate: wilson(r11.statusAfter ?? 0, r11.past150k ?? 0),
      warnedRate: wilson(r11.warned ?? 0, r11.sessions ?? 0),
    },
    stillMessages: b.stillMessages ?? 0,
  };
}

function compareByProjectB(cProj = {}, aProj = {}) {
  const projects = [...new Set([...Object.keys(cProj), ...Object.keys(aProj)])].sort(sortText);
  return Object.fromEntries(projects.map((p) => [p, {
    claude: cProj[p] ?? null,
    agy: aProj[p] ?? null,
  }]));
}

/** Compares one Claude report and one agy report under `topup-ab/1`. Passes `assertClean`. */
export function compareReports(claude, agy) {
  validateInputs(claude, agy);
  const { heads, headsMatch, headMismatches } = compareHeads(claude.heads, agy.heads);
  const { commits, summary: commitsSummary } = mergeCommits(claude.a?.commits, agy.a?.commits);
  const { rows, summary: rowSummary } = mergeRows(claude.a?.rows, agy.a?.rows);
  const strata = compareStrata(claude, agy, rows, commits);
  const episodes = mergeEpisodes(claude.a?.episodes, agy.a?.episodes, rows);
  const cB = summarizeCliB(claude.b);
  const aB = summarizeCliB(agy.b);

  return assertClean({
    contract: CONTRACT,
    devices: { claude: claude.device ?? null, agy: agy.device ?? null },
    sameDevice: (claude.device ?? null) === (agy.device ?? null),
    windows: { ...claude.windows },
    heads,
    headsMatch,
    headMismatches,
    guard: { claude: claude.guard ?? null, agy: agy.guard ?? null, matches: (claude.guard ?? null) === (agy.guard ?? null) },
    notes: NOTES,
    readers: {
      claude: claude.reader ?? null,
      agy: agy.reader ?? null,
    },
    a: {
      matched: strata.matched,
      matchedTotals: strata.matchedTotals,
      unmatched: strata.unmatched,
      unmatchedSummary: strata.unmatchedSummary,
      episodes,
      commitsSummary,
      rowsSummary: rowSummary,
      rows,
    },
    b: {
      claude: cB,
      agy: aB,
      byProject: compareByProjectB(claude.b?.byProject, agy.b?.byProject),
      rule14: mergeRule14(claude.b?.rule14, agy.b?.rule14),
      stillness: mergeStillness(claude.b?.stillness, agy.b?.stillness),
    },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const names = ['--claude', '--agy', '--device', '--out'];
  const opts = {};
  const args = process.argv.slice(2);
  while (args.length) {
    const name = args.shift();
    if (name === '--stdout') opts.stdout = true;
    else if (names.includes(name) && args.length) opts[name.slice(2)] = args.shift();
    else throw new Error(`not an option, or without its value: ${name}`);
  }
  const review = dirname(dirname(fileURLToPath(import.meta.url)));
  const device = opts.claude && opts.agy ? (opts.device ?? 'custom') : readDeviceName(opts.device);
  const claudePath = resolve(opts.claude ?? join(review, 'data', `topup-ab-claude-${device}.json`));
  const agyPath = resolve(opts.agy ?? join(review, 'data', `topup-ab-agy-${device}.json`));
  const claude = JSON.parse(readFileSync(claudePath, 'utf8'));
  const agy = JSON.parse(readFileSync(agyPath, 'utf8'));
  const report = compareReports(claude, agy);
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (opts.stdout) process.stdout.write(json);
  else {
    const out = resolve(opts.out ?? join(review, 'data', `topup-ab-compare-${device}.json`));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, json);
    console.log(`written for ${device}: ${report.a.matched.length} matched strata, ${report.a.unmatched.length} unmatched`);
  }
}
