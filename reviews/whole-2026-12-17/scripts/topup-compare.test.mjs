import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTRACT, NOTES, OPENING_PARTS } from './topup-ab.mjs';
import { buildReport } from './topup-git.mjs';
import * as tc from './topup-compare.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'topup-compare-'));
after(() => rmSync(root, { recursive: true, force: true }));

const at = (day, time) => Date.parse(`${day}T${time}:00Z`);

function makeRepo(name, commits) {
  const dir = join(root, name);
  mkdirSync(dir, { recursive: true });
  execFileSync('git', ['init', '-q', '-b', 'main', dir]);
  const data = (text) => `data ${Buffer.byteLength(text)}\n${text}\n`;
  const stream = commits.map((c, i) => [
    `commit refs/heads/main\nmark :${i + 1}\n`,
    `author A <a> ${c.t / 1000} +0000\ncommitter A <a> ${c.t / 1000} +0000\n`,
    data(`${c.subject}\n\n${c.body ?? ''}`),
    c.from ? `from :${c.from}\n` : '',
    ...Object.entries(c.files ?? {}).map(([path, text]) => `M 100644 inline ${path}\n${data(text)}`),
  ].join('')).join('');
  execFileSync('git', ['-C', dir, 'fast-import', '--quiet'], { input: stream });
  return dir;
}

const statusDoc = ({ round = 'none in flight', unconfirmed = 'none', done = '' }) =>
  `# P — Status\n\n## Now\n\n**Round:** ${round}\n**Not yet confirmed by the owner:** ${unconfirmed}\n\n## Done\n\n${done}\n`;

function baseReport(cli, overrides = {}) {
  return {
    contract: CONTRACT,
    cli,
    device: 'newer',
    windows: { a: '2026-12-01', b: '2026-11-28' },
    heads: { Agora: '1111111111', Manhwara: '2222222222' },
    guard: 'abcdef123456',
    notes: NOTES,
    reader: { sessions: 1, leftOut: {}, dropped: {} },
    a: { strata: {}, git: {}, commits: [], episodes: { startedBeforeWindow: 0, byProject: {}, list: [] }, rows: [] },
    b: {
      sessions: 0,
      guard: { total: 0, byRule: {}, target: {}, next: {}, todayRefuses: 0 },
      git: { total: 0, byReason: {}, mend: {}, notFlaggedAsError: 0 },
      otherHookRefusals: 0,
      declined: 0,
      denied: 0,
      invalid: 0,
      opening: Object.fromEntries(OPENING_PARTS.map((p) => [p, { recorded: 0 }])),
      firstReads: {
        reachedWork: 0, truncated: 0, byClass: {},
        openingContext: { recorded: 0 }, contextAtWork: { recorded: 0 }, characters: { recorded: 0 }, tokensEstimated: 0,
      },
      rule7: { opportunities: 0, withAgent: 0, files: { recorded: 0 } },
      rule9: { opportunities: 0, numberedSteps: 0, testsPassed: 0, pushed: 0, statusRewritten: 0, all: 0 },
      rule11: { sessions: 0, past150k: 0, statusAfter: 0, warned: 0, callsAfter: { recorded: 0 }, endContext: { recorded: 0 }, grownReturns: 0 },
      stillMessages: 0,
      byProject: {},
      rule14: { opportunities: 0, joined: 0, ownPartsRun: 0, ownPartsListed: 0, both: 0, neither: 0, byProject: {} },
      stillness: { opportunities: 0, motionAdded: 0, byProject: {} },
    },
    ...overrides,
  };
}

test('validateInputs: rejects bad contract, swapped/duplicate/codex CLI, and mismatched windows', () => {
  const c = baseReport('claude');
  const a = baseReport('agy');
  assert.throws(() => tc.compareReports(null, a), /object/);
  assert.throws(() => tc.compareReports(c, null), /object/);
  assert.throws(() => tc.compareReports({ ...c, contract: 'other/1' }, a), /contract/);
  assert.throws(() => tc.compareReports(c, { ...a, contract: 'other/1' }), /contract/);
  assert.throws(() => tc.compareReports(a, a), /expected claude/);
  assert.throws(() => tc.compareReports(c, c), /expected agy/);
  assert.throws(() => tc.compareReports(c, { ...a, cli: 'codex' }), /expected agy/);
  assert.throws(() => tc.compareReports(c, { ...a, windows: { a: '2026-12-02', b: '2026-11-28' } }), /windows/);
  assert.throws(() => tc.compareReports(c, { ...a, windows: { a: '2026-12-01', b: '2026-11-29' } }), /windows/);
});

test('mergeRows: merges by hash, preserves chronological order, resolves all join pairs', () => {
  const mk = (hash, join, kind, roles, finder = null, unit = 'round-1') =>
    ({ project: 'Manhwara', hash, unit, roles, join, when: '2026-12-H1', kind, finder });

  // Chronological order intentionally puts 'ffff000001' before 'aaaa000002'.
  const claudeRows = [
    mk('ffff000001', 'window', 'ui', ['shown']),
    mk('aaaa000002', 'unmatched', 'unjoined', ['fix'], { result: 'stated', stated: 'owner', observed: null }),
    mk('bbbb000003', 'window', 'ui', ['rework'], { result: 'both', stated: 'owner', observed: 'owner' }),
    mk('cccc000004', 'interval', 'ui', ['fix'], { result: 'observed', stated: null, observed: 'check' }),
    mk('dddd000005', 'window', 'ui', ['fix'], { result: 'both', stated: 'check', observed: 'check' }),
    mk('eeee000006', 'interval', 'ui', ['fix'], { result: 'observed', stated: null, observed: 'owner' }),
    mk('gggg000007', 'ambiguous', 'unjoined', ['confirmed']),
    mk('hhhh000008', 'unmatched', 'unjoined', ['deferred']),
  ];
  const agyRows = [
    mk('ffff000001', 'unmatched', 'unjoined', ['shown']),
    mk('aaaa000002', 'interval', 'code', ['fix'], { result: 'both', stated: 'owner', observed: 'owner' }),
    mk('bbbb000003', 'interval', 'code', ['rework'], { result: 'stated', stated: 'owner', observed: null }),
    mk('cccc000004', 'window', 'code', ['fix'], { result: 'observed', stated: null, observed: 'owner' }),
    mk('dddd000005', 'window', 'code', ['fix'], { result: 'stated', stated: 'check', observed: null }),
    mk('eeee000006', 'interval', 'code', ['fix'], { result: 'observed', stated: null, observed: 'check' }),
    mk('gggg000007', 'unmatched', 'unjoined', ['confirmed']),
    mk('hhhh000008', 'unmatched', 'unjoined', ['deferred']),
    // Only in agy (e.g. slight head drift)
    mk('iiii000009', 'window', 'ui', ['shown']),
  ];

  const { rows, summary } = tc.mergeRows(claudeRows, agyRows);
  assert.equal(rows.length, 9);
  assert.equal(summary.total, 9);
  // Chronological order preserved (ffff before aaaa, not alphabetical!)
  assert.equal(rows[0].hash, 'ffff000001');
  assert.equal(rows[1].hash, 'aaaa000002');
  assert.equal(rows[8].hash, 'iiii000009');

  const byHash = new Map(rows.map((r) => [r.hash, r]));
  assert.deepEqual([byHash.get('ffff000001').cli, byHash.get('ffff000001').join, byHash.get('ffff000001').kind], ['claude', 'window', 'ui']);
  assert.deepEqual([byHash.get('aaaa000002').cli, byHash.get('aaaa000002').join, byHash.get('aaaa000002').kind], ['agy', 'interval', 'code']);
  assert.equal(byHash.get('aaaa000002').finder.result, 'both');
  // window beats interval in both directions
  assert.deepEqual([byHash.get('bbbb000003').cli, byHash.get('bbbb000003').join, byHash.get('bbbb000003').kind], ['claude', 'window', 'ui']);
  assert.deepEqual([byHash.get('cccc000004').cli, byHash.get('cccc000004').join, byHash.get('cccc000004').kind], ['agy', 'window', 'code']);
  assert.equal(byHash.get('cccc000004').finder.observed, 'owner');
  assert.equal(summary.windowOverInterval, 2);
  // window+window and interval+interval -> both / ambiguous, unjoined, observed dropped
  assert.deepEqual([byHash.get('dddd000005').cli, byHash.get('dddd000005').join, byHash.get('dddd000005').kind], ['both', 'ambiguous', 'unjoined']);
  assert.deepEqual(byHash.get('dddd000005').finder, { result: 'stated', stated: 'check', observed: null });
  assert.deepEqual([byHash.get('eeee000006').cli, byHash.get('eeee000006').join, byHash.get('eeee000006').kind], ['both', 'ambiguous', 'unjoined']);
  assert.deepEqual(byHash.get('eeee000006').finder, { result: 'unclear', stated: null, observed: null });
  // ambiguous beats unmatched when neither CLI matched
  assert.deepEqual([byHash.get('gggg000007').cli, byHash.get('gggg000007').join], ['none', 'ambiguous']);
  assert.deepEqual([byHash.get('hhhh000008').cli, byHash.get('hhhh000008').join], ['none', 'unmatched']);

  assert.deepEqual(summary.byCli, { claude: 2, agy: 3, both: 2, none: 2 });
  assert.deepEqual(summary.byJoin, { window: 4, interval: 1, ambiguous: 3, unmatched: 1 });
  assert.equal(summary.byRole.fix, 4);
  assert.equal(summary.byRole.rework, 1);
  assert.equal(summary.byRole.shown, 2);
  assert.equal(summary.byFinder['both|owner|owner'], 2);
});

test('compareStrata: matches only shared strata, orders Agora agy-only first, keeps counts on all rates', () => {
  const s = (sessions, msgs, strict, wide, showings, showingNext = {}, extra = {}) => ({
    sessions,
    ownerMessages: msgs,
    queuedMessages: extra.queued ?? 0,
    questionAnswers: extra.questions ?? 0,
    byKind: { corrections: strict, asking_again: 0, re_explaining: 0, approvals: extra.approvals ?? 0 },
    defectStrict: strict,
    defectWide: wide,
    approvals: { resume: extra.resume ?? 0, signoff: extra.signoff ?? 0, answer: 0, continue: 0 },
    showings,
    showingNext,
  });

  const claude = baseReport('claude');
  const agy = baseReport('agy');

  // Matched stratum 1: Manhwara|2026-12-H1|ui
  claude.a.strata['Manhwara|2026-12-H1|ui'] = s(2, 10, 1, 2, 4, { defectStrict: 1, defectWideOnly: 1, approval: 2 }, { approvals: 3, resume: 2, signoff: 1 });
  agy.a.strata['Manhwara|2026-12-H1|ui'] = s(3, 20, 4, 6, 5, { defectStrict: 2, defectWideOnly: 1, approval: 2 }, { approvals: 4, resume: 3, signoff: 1 });
  claude.a.git['Manhwara|2026-12-H1|ui'] = { commits: 4, byJoin: { window: 4 }, roles: { fix: 1 }, finders: {} };
  agy.a.git['Manhwara|2026-12-H1|ui'] = { commits: 5, byJoin: { window: 5 }, roles: { rework: 2 }, finders: {} };
  claude.a.commits = [
    { project: 'Manhwara', hash: 'a1', join: 'window', when: '2026-12-H1', kind: 'ui' },
    { project: 'Manhwara', hash: 'c2', join: 'window', when: '2026-12-H1', kind: 'ui' },
    { project: 'Manhwara', hash: 'c3', join: 'window', when: '2026-12-H1', kind: 'ui' },
    { project: 'Manhwara', hash: 'c4', join: 'window', when: '2026-12-H1', kind: 'ui' },
    { project: 'Manhwara', hash: 'a2', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
    { project: 'Manhwara', hash: 'a3', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
    { project: 'Manhwara', hash: 'a4', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
    { project: 'Manhwara', hash: 'a5', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
    { project: 'Manhwara', hash: 'a6', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
  ];
  agy.a.commits = [
    { project: 'Manhwara', hash: 'a1', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
    { project: 'Manhwara', hash: 'c2', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
    { project: 'Manhwara', hash: 'c3', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
    { project: 'Manhwara', hash: 'c4', join: 'unmatched', when: '2026-12-H1', kind: 'unjoined' },
    { project: 'Manhwara', hash: 'a2', join: 'window', when: '2026-12-H1', kind: 'ui' },
    { project: 'Manhwara', hash: 'a3', join: 'window', when: '2026-12-H1', kind: 'ui' },
    { project: 'Manhwara', hash: 'a4', join: 'window', when: '2026-12-H1', kind: 'ui' },
    { project: 'Manhwara', hash: 'a5', join: 'window', when: '2026-12-H1', kind: 'ui' },
    { project: 'Manhwara', hash: 'a6', join: 'window', when: '2026-12-H1', kind: 'ui' },
  ];

  // Zero-session stratum should be ignored
  claude.a.strata['Manhwara|2026-12-H2|docs'] = s(0, 0, 0, 0, 0);

  // Unmatched strata: Agora claude-only (sorts earlier alphabetically by kind!), Agora agy-only (two), Vocara agy-only, Manhwara claude-only
  claude.a.strata['Agora|2026-12-H1|docs'] = s(1, 5, 0, 0, 0);
  agy.a.strata['Agora|2026-12-H2|ui'] = s(4, 30, 6, 9, 8, { defectStrict: 3, approval: 4 });
  agy.a.strata['Agora|2026-12-H1|ui'] = s(5, 40, 8, 10, 10, { defectStrict: 4, approval: 5 });
  agy.a.strata['Vocara|2026-12-H1|code'] = s(1, 8, 0, 1, 0);
  claude.a.strata['Manhwara|2026-12-H2|kit'] = s(6, 50, 2, 3, 2, { approval: 2 });

  const mergedRows = [
    { project: 'Manhwara', hash: 'a1', unit: 'round-1', roles: ['fix'], when: '2026-12-H1', cli: 'claude', join: 'window', kind: 'ui', finder: { result: 'both', stated: 'check', observed: 'check' } },
    { project: 'Manhwara', hash: 'a2', unit: 'round-1', roles: ['rework'], when: '2026-12-H1', cli: 'agy', join: 'window', kind: 'ui', finder: { result: 'both', stated: 'owner', observed: 'owner' } },
    { project: 'Manhwara', hash: 'a3', unit: 'round-1', roles: ['rework'], when: '2026-12-H1', cli: 'agy', join: 'window', kind: 'ui', finder: { result: 'stated', stated: 'owner', observed: null } },
  ];

  const res = tc.compareStrata(claude, agy, mergedRows);
  assert.equal(res.matched.length, 1);
  assert.equal(res.matched[0].stratum, 'Manhwara|2026-12-H1|ui');

  const m = res.matched[0];
  assert.equal(m.claude.defectStrictRate.hits, 1);
  assert.equal(m.claude.defectStrictRate.n, 10);
  assert.equal(m.claude.defectStrictRate.share, 10);
  assert.equal(m.agy.defectStrictRate.hits, 4);
  assert.equal(m.agy.defectStrictRate.n, 20);
  assert.equal(m.agy.defectStrictRate.share, 20);
  assert.equal(m.claudeMinusAgy.defectStrictPctPts, -10);
  // showingDefectWideRate combines defectStrict + defectWideOnly
  assert.equal(m.claude.showingDefectWideRate.hits, 2);
  assert.equal(m.claude.showingDefectWideRate.n, 4);
  assert.equal(m.claude.showingDefectWideRate.share, 50);
  assert.equal(m.agy.showingDefectWideRate.hits, 3);
  assert.equal(m.agy.showingDefectWideRate.n, 5);
  assert.equal(m.agy.showingDefectWideRate.share, 60);
  // fix/rework & ownerFound rates from merged rows
  assert.equal(m.claude.fixOrReworkRate.hits, 1);
  assert.equal(m.claude.fixOrReworkRate.n, 4);
  assert.equal(m.agy.fixOrReworkRate.hits, 2);
  assert.equal(m.agy.fixOrReworkRate.n, 5);
  assert.equal(m.claude.ownerFoundAnyRate.hits, 0);
  assert.equal(m.claude.ownerFoundAnyRate.n, 1);
  assert.equal(m.agy.ownerFoundAnyRate.hits, 2);
  assert.equal(m.agy.ownerFoundAnyRate.n, 2);
  assert.equal(m.agy.ownerFoundObservedRate.hits, 1);

  // matchedTotals must pool ONLY matched strata (never Agora or house-style!)
  assert.equal(res.matchedTotals.strata, 1);
  assert.equal(res.matchedTotals.claude.sessions, 2);
  assert.equal(res.matchedTotals.agy.sessions, 3);
  assert.equal(res.matchedTotals.claude.ownerMessages, 10);
  assert.equal(res.matchedTotals.agy.ownerMessages, 20);
  assert.deepEqual(Object.keys(res.matchedTotals.byProject), ['Manhwara']);
  assert.deepEqual(Object.keys(res.matchedTotals.byKind), ['ui']);

  // unmatched order: Agora agy-only first (sorted by when), then other agy-only, then claude-only
  assert.deepEqual(res.unmatched.map((u) => `${u.cli}:${u.stratum}`), [
    'agy:Agora|2026-12-H1|ui',
    'agy:Agora|2026-12-H2|ui',
    'agy:Vocara|2026-12-H1|code',
    'claude:Agora|2026-12-H1|docs',
    'claude:Manhwara|2026-12-H2|kit',
  ]);
  assert.equal(res.unmatched[0].sessions, 5);
  assert.equal(res.unmatched[0].ownerMessages, 40);
  assert.equal(res.unmatched[2].showingApprovalRate.share, null);
  assert.deepEqual(res.unmatchedSummary, {
    totalStrata: 5,
    agoraAgyStrata: 2,
    agyOnlyStrata: 3,
    claudeOnlyStrata: 2,
    agyOnlySessions: 10,
    claudeOnlySessions: 7,
    agyOnlyMessages: 78,
    claudeOnlyMessages: 55,
  });
});

test('B1 & ownerWide: merged commit denominators follow the same ownership decision; ownerWide stays apart from strict owner', () => {
  const st = {
    sessions: 1, ownerMessages: 4, queuedMessages: 0, questionAnswers: 0,
    byKind: { corrections: 0, asking_again: 0, re_explaining: 0, approvals: 1 },
    defectStrict: 0, defectWide: 1, approvals: { resume: 1, signoff: 0, answer: 0, continue: 0 },
    showings: 0, showingNext: {},
  };
  const key = 'Manhwara|2026-12-H1|ui';

  // Case 1: sole fix joined by Claude window and agy interval -> Claude 1/1, agy 0/0 (not 0/1)
  const c1 = baseReport('claude');
  const a1 = baseReport('agy');
  c1.a.strata[key] = st;
  a1.a.strata[key] = st;
  c1.a.git[key] = { commits: 1, byJoin: { window: 1 }, roles: { fix: 1 }, finders: {} };
  a1.a.git[key] = { commits: 1, byJoin: { interval: 1 }, roles: { fix: 1 }, finders: {} };
  c1.a.commits = [{ project: 'Manhwara', hash: 'fix0000001', join: 'window', when: '2026-12-H1', kind: 'ui' }];
  a1.a.commits = [{ project: 'Manhwara', hash: 'fix0000001', join: 'interval', when: '2026-12-H1', kind: 'ui' }];
  c1.a.rows = [{ project: 'Manhwara', hash: 'fix0000001', unit: 'round-1', roles: ['fix'], join: 'window', when: '2026-12-H1', kind: 'ui', finder: { result: 'observed', stated: null, observed: 'ownerWide' } }];
  a1.a.rows = [{ project: 'Manhwara', hash: 'fix0000001', unit: 'round-1', roles: ['fix'], join: 'interval', when: '2026-12-H1', kind: 'ui', finder: { result: 'observed', stated: null, observed: 'owner' } }];
  c1.b.invalid = 2;
  a1.b.invalid = 1;

  const rep1 = tc.compareReports(c1, a1);
  assert.equal(rep1.a.matched[0].claude.joinedCommits, 1);
  assert.equal(rep1.a.matched[0].agy.joinedCommits, 0);
  assert.deepEqual([rep1.a.matched[0].claude.fixOrReworkRate.hits, rep1.a.matched[0].claude.fixOrReworkRate.n], [1, 1]);
  assert.deepEqual([rep1.a.matched[0].agy.fixOrReworkRate.hits, rep1.a.matched[0].agy.fixOrReworkRate.n, rep1.a.matched[0].agy.fixOrReworkRate.share], [0, 0, null]);
  assert.deepEqual([rep1.a.matchedTotals.claude.fixOrReworkRate.hits, rep1.a.matchedTotals.claude.fixOrReworkRate.n], [1, 1]);
  assert.deepEqual([rep1.a.matchedTotals.agy.fixOrReworkRate.hits, rep1.a.matchedTotals.agy.fixOrReworkRate.n], [0, 0]);
  // ownerWide stays separate from strict ownerFoundObservedRate / ownerFoundAnyRate, counted in *WideRate
  assert.equal(rep1.a.matched[0].claude.ownerFoundObservedRate.hits, 0);
  assert.equal(rep1.a.matched[0].claude.ownerFoundAnyRate.hits, 0);
  assert.equal(rep1.a.matched[0].claude.ownerFoundObservedWideRate.hits, 1);
  assert.equal(rep1.a.matched[0].claude.ownerFoundAnyWideRate.hits, 1);
  assert.equal(rep1.b.claude.invalid, 2);
  assert.equal(rep1.b.agy.invalid, 1);

  // Case 2: two interval joins -> neither side keeps numerator OR denominator; overlap recorded in commitsSummary
  const c2 = baseReport('claude');
  const a2 = baseReport('agy');
  c2.a.strata[key] = st;
  a2.a.strata[key] = st;
  c2.a.git[key] = { commits: 1, byJoin: { interval: 1 }, roles: { fix: 1 }, finders: {} };
  a2.a.git[key] = { commits: 1, byJoin: { interval: 1 }, roles: { fix: 1 }, finders: {} };
  c2.a.commits = [{ project: 'Manhwara', hash: 'fix0000002', join: 'interval', when: '2026-12-H1', kind: 'ui' }];
  a2.a.commits = [{ project: 'Manhwara', hash: 'fix0000002', join: 'interval', when: '2026-12-H1', kind: 'ui' }];
  c2.a.rows = [{ project: 'Manhwara', hash: 'fix0000002', unit: 'round-1', roles: ['fix'], join: 'interval', when: '2026-12-H1', kind: 'ui', finder: { result: 'observed', stated: null, observed: 'owner' } }];
  a2.a.rows = [{ project: 'Manhwara', hash: 'fix0000002', unit: 'round-1', roles: ['fix'], join: 'interval', when: '2026-12-H1', kind: 'ui', finder: { result: 'observed', stated: null, observed: 'owner' } }];

  const rep2 = tc.compareReports(c2, a2);
  assert.equal(rep2.a.matched[0].claude.joinedCommits, 0);
  assert.equal(rep2.a.matched[0].agy.joinedCommits, 0);
  assert.deepEqual([rep2.a.matched[0].claude.fixOrReworkRate.hits, rep2.a.matched[0].claude.fixOrReworkRate.n], [0, 0]);
  assert.deepEqual([rep2.a.matched[0].agy.fixOrReworkRate.hits, rep2.a.matched[0].agy.fixOrReworkRate.n], [0, 0]);
  assert.equal(rep2.a.commitsSummary.byCli.both, 1);
});

test('mergeEpisodes: deduplicates repository episodes and attributes CLI + first chronological shownBy', () => {
  const list = [
    { project: 'Manhwara', unit: 'round-1', outcome: 'corrected', corrections: 1, rework: 1, partlyDeferred: false, when: '2026-12-H1', hashes: ['zzzz000001', 'aaaa000002'] },
    { project: 'Agora', unit: 'screen-3', outcome: 'clean', corrections: 0, rework: 0, partlyDeferred: false, when: '2026-12-H1', hashes: ['bbbb000003'] },
    { project: 'Manhwara', unit: 'round-2', outcome: 'open', corrections: 0, rework: 0, partlyDeferred: false, when: '2026-12-H2', hashes: ['cccc000004'] },
    { project: 'Vocara', unit: 'round-9', outcome: 'deferred', corrections: 0, rework: 0, partlyDeferred: false, when: '2026-12-H2', hashes: [] },
  ];
  const ep = { startedBeforeWindow: 2, byProject: { Manhwara: { corrected: 1, open: 1 }, Agora: { clean: 1 }, Vocara: { deferred: 1 } }, list };
  // For round-1, first shown is by claude (hash zzz), second shown is by agy (hash aaa) -> mixed, shownBy: claude.
  const rows = [
    { project: 'Manhwara', hash: 'zzzz000001', unit: 'round-1', roles: ['shown'], cli: 'claude' },
    { project: 'Manhwara', hash: 'aaaa000002', unit: 'round-1', roles: ['shown', 'rework'], cli: 'agy' },
    { project: 'Agora', hash: 'bbbb000003', unit: 'screen-3', roles: ['shown'], cli: 'agy' },
    { project: 'Manhwara', hash: 'cccc000004', unit: 'round-2', roles: ['shown'], cli: 'claude' },
  ];

  const merged = tc.mergeEpisodes(ep, ep, rows);
  assert.equal(merged.matches, true);
  assert.equal(merged.total, 4); // never 8
  assert.equal(merged.startedBeforeWindow, 2);
  assert.deepEqual(merged.byProject, { Manhwara: { corrected: 1, open: 1 }, Agora: { clean: 1 }, Vocara: { deferred: 1 } });
  assert.deepEqual(merged.byCli, { mixed: { corrected: 1 }, agy: { clean: 1 }, claude: { open: 1 }, none: { deferred: 1 } });
  const r1 = merged.list.find((e) => e.unit === 'round-1');
  assert.equal(r1.cli, 'mixed');
  assert.equal(r1.shownBy, 'claude');

  // Detects mismatch when an episode outcome differs between reports
  const modified = { ...ep, list: [{ ...list[0], outcome: 'clean' }, ...list.slice(1)] };
  assert.equal(tc.mergeEpisodes(ep, modified, rows).matches, false);
});

test('B2 episodes: lone ambiguous showing is ambiguous (not mixed), pre-showing fix excluded by span, unmatched confirmation kept without showing', () => {
  const ep = {
    startedBeforeWindow: 0,
    byProject: {},
    list: [
      // 1. Lone ambiguous showing -> ambiguous, NOT mixed
      { project: 'Manhwara', unit: 'round-1', outcome: 'open', corrections: 0, rework: 0, partlyDeferred: false, when: '2026-12-H1', hashes: ['amb0000001'] },
      // 2. Fix by agy before Claude showing + Claude confirmation -> claude (span excludes pre0000002)
      { project: 'Manhwara', unit: 'round-2', outcome: 'clean', corrections: 0, rework: 0, partlyDeferred: false, when: '2026-12-H1', hashes: ['shw0000003', 'cnf0000004'] },
      // 3. Unmatched confirmation by agy, even with a later showing on the same unit -> agy, shownBy none
      { project: 'Agora', unit: 'screen-9', outcome: 'unmatched', corrections: 0, rework: 0, partlyDeferred: false, when: '2026-12-H1', hashes: ['unm0000005'] },
    ],
  };
  const rows = [
    { project: 'Manhwara', hash: 'amb0000001', unit: 'round-1', roles: ['shown'], cli: 'both' },
    { project: 'Manhwara', hash: 'pre0000002', unit: 'round-2', roles: ['fix'], cli: 'agy' },
    { project: 'Manhwara', hash: 'shw0000003', unit: 'round-2', roles: ['shown'], cli: 'claude' },
    { project: 'Manhwara', hash: 'cnf0000004', unit: 'round-2', roles: ['confirmed'], cli: 'claude' },
    { project: 'Agora', hash: 'unm0000005', unit: 'screen-9', roles: ['confirmed'], cli: 'agy' },
    { project: 'Agora', hash: 'lat0000006', unit: 'screen-9', roles: ['shown'], cli: 'claude' },
  ];
  const merged = tc.mergeEpisodes(ep, ep, rows);
  const byUnit = Object.fromEntries(merged.list.map((e) => [e.unit, e]));
  assert.equal(byUnit['round-1'].cli, 'ambiguous');
  assert.equal(byUnit['round-1'].shownBy, 'ambiguous');
  assert.equal(byUnit['round-2'].cli, 'claude');
  assert.equal(byUnit['round-2'].shownBy, 'claude');
  assert.equal(byUnit['screen-9'].cli, 'agy');
  assert.equal(byUnit['screen-9'].shownBy, 'none');
  assert.deepEqual(merged.byCli, { ambiguous: { open: 1 }, claude: { clean: 1 }, agy: { unmatched: 1 } });
});

test('mergeRule14: supports exact byHash merge (B4) and non-adding perCliOnly fallback', () => {
  // Mode 1: byHash (both carry per-commit rows)
  const cR14 = {
    opportunities: 3, joined: 1, ownPartsRun: 1, ownPartsListed: 2, both: 1, neither: 1,
    rows: [
      { project: 'Agora', hash: 'h1', join: 'unmatched', run: false, listed: true },
      { project: 'Manhwara', hash: 'h2', join: 'window', run: true, listed: true },
      { project: 'Manhwara', hash: 'h3', join: 'interval', run: false, listed: false },
    ],
  };
  const aR14 = {
    opportunities: 3, joined: 2, ownPartsRun: 1, ownPartsListed: 2, both: 1, neither: 1,
    rows: [
      { project: 'Agora', hash: 'h1', join: 'window', run: true, listed: true },
      { project: 'Manhwara', hash: 'h2', join: 'unmatched', run: false, listed: true },
      { project: 'Manhwara', hash: 'h3', join: 'window', run: false, listed: false },
    ],
  };
  const hashed = tc.mergeRule14(cR14, aR14);
  assert.equal(hashed.mergeMode, 'byHash');
  assert.equal(hashed.opportunities, 3); // never 6
  assert.equal(hashed.joined, 3);
  assert.equal(hashed.ownPartsRun, 2);
  assert.equal(hashed.ownPartsListed, 2);
  assert.equal(hashed.both, 2);
  assert.equal(hashed.neither, 1);
  assert.deepEqual(hashed.byCli, { claude: 1, agy: 2, both: 0, none: 0 });
  assert.deepEqual(hashed.byProject, { Agora: { opportunities: 1, evidence: 1, unknown: 0 }, Manhwara: { opportunities: 2, evidence: 1, unknown: 0 } });
  assert.equal(hashed.anyEvidenceRate.hits, 2);
  assert.equal(hashed.anyEvidenceRate.n, 3);

  // B2: ambiguous interval+interval overlap with conflicting runs stays unknown (not positive evidence)
  const amb = tc.mergeRule14(
    {
      opportunities: 2,
      rows: [
        { project: 'Manhwara', hash: 'h_amb1', join: 'interval', run: true, listed: false },
        { project: 'Manhwara', hash: 'h_amb2', join: 'interval', run: true, listed: true },
      ],
    },
    {
      opportunities: 2,
      rows: [
        { project: 'Manhwara', hash: 'h_amb1', join: 'interval', run: false, listed: false },
        { project: 'Manhwara', hash: 'h_amb2', join: 'interval', run: false, listed: true },
      ],
    },
  );
  assert.equal(amb.opportunities, 2);
  assert.equal(amb.joined, 0);
  assert.equal(amb.ambiguousOverlap, 2);
  assert.equal(amb.ownPartsRun, 0);
  assert.equal(amb.ownPartsListed, 1);
  assert.equal(amb.unknownRun, 2);
  assert.equal(amb.unknownEvidence, 1);
  assert.equal(amb.neither, 0);
  assert.deepEqual(amb.byProject, { Manhwara: { opportunities: 2, evidence: 1, unknown: 1 } });
  assert.equal(amb.anyEvidenceRate.hits, 1);
  assert.equal(amb.anyEvidenceRate.n, 2);

  // Mode 2: perCliOnly fallback (no rows)
  const fallback = tc.mergeRule14(
    { opportunities: 3, joined: 1, ownPartsRun: 1, ownPartsListed: 2, both: 1, neither: 1, byProject: { Agora: { opportunities: 1, evidence: 1 }, Manhwara: { opportunities: 2, evidence: 1 } } },
    { opportunities: 3, joined: 2, ownPartsRun: 1, ownPartsListed: 2, both: 1, neither: 1, byProject: { Agora: { opportunities: 1, evidence: 1 }, Manhwara: { opportunities: 2, evidence: 1 } } },
  );
  assert.equal(fallback.mergeMode, 'perCliOnly');
  assert.equal(fallback.matchesRepoCounts, true);
  assert.equal(fallback.opportunities, 3); // never 6
  assert.equal(fallback.ownPartsListed, 2);
  assert.equal(fallback.claude.ownPartsRun, 1);
  assert.equal(fallback.agy.ownPartsRun, 1);
  assert.equal(fallback.byProject.Agora.opportunities, 1);

  const driftFallback = tc.mergeRule14({ opportunities: 3, ownPartsListed: 2 }, { opportunities: 4, ownPartsListed: 2 });
  assert.equal(driftFallback.matchesRepoCounts, false);
});

test('mergeStillness: deduplicates pure-git counts and flags head drift', () => {
  const s1 = { opportunities: 5, motionAdded: 2, byProject: { Agora: { opportunities: 3, motionAdded: 2 }, Manhwara: { opportunities: 2, motionAdded: 0 } } };
  const same = tc.mergeStillness(s1, s1);
  assert.equal(same.matches, true);
  assert.equal(same.opportunities, 5); // never 10
  assert.equal(same.motionAdded, 2);
  assert.equal(same.motionAddedRate.share, 40);
  assert.equal(same.byProject.Agora.motionAddedRate.hits, 2);
  assert.equal(same.byProject.Agora.motionAddedRate.n, 3);
  assert.equal(same.byCli, undefined);

  const s2 = { opportunities: 6, motionAdded: 3, byProject: { Agora: { opportunities: 4, motionAdded: 3 }, Manhwara: { opportunities: 2, motionAdded: 0 } } };
  const diff = tc.mergeStillness(s1, s2);
  assert.equal(diff.matches, false);
  assert.deepEqual(diff.byCli, { claude: { opportunities: 5, motionAdded: 2 }, agy: { opportunities: 6, motionAdded: 3 } });

  // Top-level motionAdded mismatch alone (opportunities and byProject equal) must still flag false
  assert.equal(tc.mergeStillness({ opportunities: 5, motionAdded: 2, byProject: {} }, { opportunities: 5, motionAdded: 3, byProject: {} }).matches, false);
});

test('compareReports end-to-end over two buildReport outputs: rule 4 clean, warnedRate safe, head mismatch detected', () => {
  const agoraDir = makeRepo('Agora', [
    { t: at('2026-11-25', '09:00'), subject: 'Start', files: { 'AGENTS.md': 'run tools/own-parts.mjs\n', 'STATUS.md': statusDoc({}), 'PROJECT_MANIFEST.md': '### Own parts\n' } },
    { t: at('2026-12-04', '10:00'), subject: 'Screen 1 drawn', files: { 'STATUS.md': statusDoc({ round: 'Screen 1', unconfirmed: '\n1. Check screen 1.' }), 'ui/screen.css': '.s { transition: opacity .2s; }\n' } },
  ]);
  const manhwaraDir = makeRepo('Manhwara', [
    { t: at('2026-11-25', '09:00'), subject: 'Start', files: { 'STATUS.md': statusDoc({}) } },
    { t: at('2026-12-05', '10:00'), subject: 'Round 1 ready for owner check', files: { 'STATUS.md': statusDoc({ round: '1', unconfirmed: '\n1. Check cards.' }), 'web/src/a.tsx': 'export const A = 1;\n' } },
    { t: at('2026-12-05', '11:00'), subject: 'Fix card width', body: 'The owner saw it jump.', files: { 'web/src/a.tsx': 'export const A = 2;\n' } },
  ]);

  const emptyOpening = () => Object.fromEntries(OPENING_PARTS.map((p) => [p, null]));
  const claudeSessions = [{
    contract: CONTRACT,
    cli: 'claude',
    project: 'Manhwara',
    key: 'c-1',
    opening: { ...emptyOpening(), instructions: 2000 },
    events: [
      { t: at('2026-12-05', '09:50'), kind: 'owner', via: 'typed', text: 'go' },
      { t: at('2026-12-05', '09:51'), kind: 'call', id: 'c1', model: 'claude-opus', context: 40000, output: 200 },
      { t: at('2026-12-05', '09:52'), kind: 'warning' }, // warned without hitting 150k -> warned > past150k
      { t: at('2026-12-05', '09:55'), kind: 'tool', id: 'u1', tool: 'edit', path: 'web/src/a.tsx' },
      { t: at('2026-12-05', '09:56'), kind: 'result', id: 'u1', ok: true, text: 'ok', refusal: null },
      { t: at('2026-12-05', '10:00'), kind: 'tool', id: 'u2', tool: 'shell', command: 'git commit -q -F m.txt' },
      { t: at('2026-12-05', '10:00') + 1000, kind: 'result', id: 'u2', ok: true, text: '', refusal: null },
      { t: at('2026-12-05', '10:01'), kind: 'say', text: 'Ready for your look:\n1. Open the page.' },
      { t: at('2026-12-05', '10:05'), kind: 'owner', via: 'typed', text: 'looks good' },
    ],
  }];
  const agySessions = [
    {
      contract: CONTRACT,
      cli: 'agy',
      project: 'Manhwara',
      key: 'a-1',
      opening: emptyOpening(),
      events: [
        { t: at('2026-12-05', '10:50'), kind: 'owner', via: 'typed', text: 'the card jumps' },
        { t: at('2026-12-05', '10:51'), kind: 'call', id: 'a1', model: 'gemini-neon', context: 160000, output: 300 },
        { t: at('2026-12-05', '10:55'), kind: 'tool', id: 'u1', tool: 'edit', path: 'web/src/a.tsx' },
        { t: at('2026-12-05', '10:56'), kind: 'result', id: 'u1', ok: true, text: 'ok', refusal: null },
        { t: at('2026-12-05', '11:00'), kind: 'tool', id: 'u2', tool: 'shell', command: 'git commit -q -F m.txt' },
        { t: at('2026-12-05', '11:00') + 1000, kind: 'result', id: 'u2', ok: true, text: '', refusal: null },
      ],
    },
    {
      contract: CONTRACT,
      cli: 'agy',
      project: 'Agora',
      key: 'a-2',
      opening: emptyOpening(),
      events: [
        { t: at('2026-12-04', '09:50'), kind: 'owner', via: 'typed', text: 'go' },
        { t: at('2026-12-04', '09:51'), kind: 'call', id: 'a2', model: 'gemini-neon', context: 30000, output: 100 },
        { t: at('2026-12-04', '09:55'), kind: 'tool', id: 'u3', tool: 'edit', path: 'ui/screen.css' },
        { t: at('2026-12-04', '09:56'), kind: 'result', id: 'u3', ok: true, text: 'ok', refusal: null },
        { t: at('2026-12-04', '10:00'), kind: 'tool', id: 'u4', tool: 'shell', command: 'git commit -q -F m.txt' },
        { t: at('2026-12-04', '10:00') + 1000, kind: 'result', id: 'u4', ok: true, text: '', refusal: null },
      ],
    },
  ];

  const repos = { Agora: agoraDir, Manhwara: manhwaraDir };
  const cRep = buildReport({ cli: 'claude', device: 'newer', sessions: claudeSessions, repos });
  const aRep = buildReport({ cli: 'agy', device: 'newer', sessions: agySessions, repos });

  const out = tc.compareReports(cRep, aRep);
  assert.equal(out.contract, CONTRACT);
  assert.equal(out.sameDevice, true);
  assert.equal(out.headsMatch, true);
  assert.deepEqual(out.headMismatches, []);
  assert.equal(out.guard.matches, true);

  // Manhwara|2026-12-H1|ui is matched; Agora|2026-12-H1|ui is unmatched (Agora agy-only first)
  assert.equal(out.a.matched.length, 1);
  assert.equal(out.a.matched[0].project, 'Manhwara');
  assert.equal(out.a.unmatched.length, 1);
  assert.equal(out.a.unmatched[0].project, 'Agora');
  assert.equal(out.a.unmatched[0].cli, 'agy');

  // Merged rows: 3 unique commits (never 6), 1 claude + 2 agy
  assert.equal(out.a.rowsSummary.total, 3);
  assert.deepEqual(out.a.rowsSummary.byCli, { claude: 1, agy: 2, both: 0, none: 0 });
  // Manhwara round-1 touched by claude (shown) and agy (fix/rework) -> mixed, shownBy claude
  const mEp = out.a.episodes.list.find((e) => e.project === 'Manhwara');
  assert.equal(mEp.cli, 'mixed');
  assert.equal(mEp.shownBy, 'claude');

  // Opening: claude recorded instructions (1), agy stays recorded: 0
  assert.equal(out.b.claude.opening.instructions.recorded, 1);
  assert.equal(out.b.agy.opening.instructions.recorded, 0);
  // warnedRate uses sessions as denominator (1/1 = 100%), not past150k (0) -> no NaN!
  assert.equal(out.b.claude.rule11.past150k, 0);
  assert.equal(out.b.claude.rule11.warned, 1);
  assert.equal(out.b.claude.rule11.warnedRate.hits, 1);
  assert.equal(out.b.claude.rule11.warnedRate.n, 1);
  assert.equal(out.b.claude.rule11.warnedRate.share, 100);
  // Stillness deduplicated (1 motionAdded in Agora, never 2)
  assert.equal(out.b.stillness.matches, true);
  assert.equal(out.b.stillness.motionAdded, 1);
  assert.equal(out.b.byProject.Agora.claude, null);
  assert.equal(out.b.byProject.Agora.agy.sessions, 1);

  // Head mismatch is recorded cleanly
  const drifted = tc.compareReports(cRep, { ...aRep, heads: { ...aRep.heads, Agora: 'deadbeef00' } });
  assert.equal(drifted.headsMatch, false);
  assert.deepEqual(drifted.headMismatches, [{ project: 'Agora', claude: cRep.heads.Agora, agy: 'deadbeef00' }]);
});

test('assertClean enforcement: refuses free text or device path leaking into output', () => {
  const c = baseReport('claude', { device: ['C:', 'Coding', 'x.md'].join('\\') });
  const a = baseReport('agy');
  assert.throws(() => tc.compareReports(c, a), /not written:/);
  const badKey = baseReport('claude', { heads: { 'free text with spaces': '1111111111' } });
  assert.throws(() => tc.compareReports(badKey, a), /not written:/);
});

test('CLI: writes comparison JSON, supports --stdout, and rejects unknown options', () => {
  const cPath = join(root, 'claude.json');
  const aPath = join(root, 'agy.json');
  const outPath = join(root, 'compare.json');
  writeFileSync(cPath, JSON.stringify(baseReport('claude')));
  writeFileSync(aPath, JSON.stringify(baseReport('agy')));

  const cli = join(here, 'topup-compare.mjs');
  execFileSync(process.execPath, [cli, '--claude', cPath, '--agy', aPath, '--out', outPath]);
  const written = JSON.parse(readFileSync(outPath, 'utf8'));
  assert.equal(written.contract, CONTRACT);
  assert.equal(written.headsMatch, true);

  const printed = JSON.parse(execFileSync(process.execPath, [cli, '--claude', cPath, '--agy', aPath, '--stdout'], { encoding: 'utf8' }));
  assert.equal(printed.contract, CONTRACT);

  assert.throws(
    () => execFileSync(process.execPath, [cli, '--bogus', '1'], { stdio: 'pipe' }),
    /not an option/,
  );
});
