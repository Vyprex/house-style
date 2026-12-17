// Extracts rule-4-clean aggregate metrics from the 8 house git histories:
//   - carry commits, carry fixes, and timestamp-clustered carry sessions/hours
//   - STATUS.md churn (touched vs STATUS-only commits)
//   - health, audit/trim, and fix cadence
//   - fixes shortly after delivery/round/carry commits
//   - fault-run numbers parsed from commit messages (including line-wrapped counts)
//   - house-style document and kit sizes across every H<n> tag and HEAD
// Usage: node reviews/whole-2026-12-17/scripts/git-histories.mjs [--house <dir>] [--projects <dir>] [--out <file> | --stdout]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HOUSE_PROJECTS } from './owner-kinds.mjs';

const FAULT_RUN_RE = /\b(\d+)\s+ran\b[^.;\n]{0,80}?\b(\d+)\s+caught\b(?:[^.;\n]{0,60}?\b(\d+)\s+missed\b)?(?:[^.;\n]{0,60}?\b(\d+)\s+(?:did\s+not\s+run|not\s+run|not\s+planted)\b)?/gi;
export const LOW_MEM_RE = /\b(?:low\s+memory|out\s+of\s+time|timed?\s+out|killed\s+by\b|gb\s+free)\b/i;
export const NOT_RUN_RE = /\b(?:did\s+not\s+run|not\s+run)\b/i;

const INTERFACE_CARRY_MSG_RE = /\b(?:carry(?:\s+the)?\s+house\s+interface|carry[- ]?H\d+|H\d+\s+carry|copy-kit|house\s+kit\s+to\s+H\d+|up\s+to\s+H\d+)\b/i;
const SHARED_SYNC_MSG_RE = /\b(?:check-shared|shared\s+(?:hooks?|templates?|files?|text)|sync\s+(?:shared|hooks|templates)|carry\s+(?:shared|hooks|templates))\b/i;
const HEALTH_MSG_RE = /\b(?:health\s+(?:pass|audit|check|review)|HEALTH\.md)\b/i;
const AUDIT_TRIM_MSG_RE = /\b(?:audit|re-?audit|trim|review|prune|clean\s*up)\b/i;
const FIX_MSG_RE = /\b(?:fix(?:es|ed|ing)?|mend(?:s|ed|ing)?|bug|broken|regression|revert(?:s|ed)?|undo|repair(?:s|ed)?|hotfix|patch(?:ed)?)\b/i;
const REVERT_SUBJECT_RE = /^(?:Revert\s+"|revert\b)/i;
const DELIVERY_CLOSE_RE = /\b(?:close[ds]?\s+(?:the\s+|a\s+)?(?:round|screen|part|stage|carry|H\d+)\b|round\s+[A-Z0-9]+\b[^.\n]{0,30}\b(?:closed|done|complete[d]?|confirmed|merged)|record\s+closed\b[^.\n]{0,60}\bround\b|(?:with|for)\s+round\s+[A-Z0-9]+\s+closed\b|carried\s+to\s+house\s+interface\s+H\d+\b|carry\s+closed\b|H\d+\s+carry\b[^.\n]{0,30}\b(?:closed|done|complete[d]?)|H\d+:\s*tagged\b|tag(?:ged)?\s+H\d+\b|installed\s+for\s+the\s+owner'?s?\s+check\b|merged\s+and\s+installed\b|build\s+is\s+finished\b|confirmed\s+on\s+(?:the\s+)?(?:phone|desktop|target)\b|completion\s+in\s+STATUS\b)/i;

const CLUSTER_GAP_MS = 2 * 60 * 60_000;
const MAX_STEP_CREDIT_MS = 45 * 60_000;
const SINGLE_COMMIT_CREDIT_MS = 15 * 60_000;
const POST_DELIVERY_WINDOW_MS = 72 * 60 * 60_000;

export function parseFaultRunsInText(text) {
  if (!text || typeof text !== 'string') return [];
  const flat = text.replace(/\s+/g, ' ');
  const runs = [];
  FAULT_RUN_RE.lastIndex = 0;
  let m;
  while ((m = FAULT_RUN_RE.exec(flat)) !== null) {
    runs.push({
      ran: Number(m[1]),
      caught: Number(m[2]),
      missed: m[3] !== undefined ? Number(m[3]) : 0,
      notRun: m[4] !== undefined ? Number(m[4]) : 0,
    });
  }
  return runs;
}

function runGit(dir, args) {
  return execFileSync('git', ['-C', dir, ...args], {
    encoding: 'utf8',
    maxBuffer: 1 << 28,
    windowsHide: true,
  });
}

function readCommits(dir) {
  const sep = '\x1e';
  const fld = '\x1f';
  const raw = runGit(dir, [
    'log',
    '--reverse',
    `--format=${sep}%h${fld}%at${fld}%D${fld}%s${fld}%b${fld}`,
    '--name-only',
  ]);
  const commits = [];
  for (const chunk of raw.split(sep)) {
    if (!chunk.trim()) continue;
    const parts = chunk.split(fld);
    if (parts.length < 6) continue;
    const hash = parts[0].trim();
    const tsSec = Number(parts[1].trim());
    const refs = parts[2].trim();
    const subject = parts[3].trim();
    const body = parts[4].trim();
    const files = parts[5]
      .split(/\r?\n/)
      .map((f) => f.trim())
      .filter(Boolean);
    const tsMs = tsSec * 1000;
    const iso = Number.isFinite(tsMs) ? new Date(tsMs).toISOString() : '';
    commits.push({
      hash,
      tsMs,
      refs,
      date: iso.slice(0, 10),
      month: iso.slice(0, 7) || 'unknown',
      subject,
      body,
      files,
    });
  }
  return commits;
}

function estimateClusterTime(timestampsMs) {
  if (!timestampsMs.length) return { clusters: 0, hours: 0 };
  const sorted = [...timestampsMs].sort((a, b) => a - b);
  let clusters = 1;
  let totalMs = SINGLE_COMMIT_CREDIT_MS;
  for (let i = 1; i < sorted.length; i++) {
    const gap = sorted[i] - sorted[i - 1];
    if (gap > CLUSTER_GAP_MS) {
      clusters++;
      totalMs += SINGLE_COMMIT_CREDIT_MS;
    } else {
      totalMs += Math.min(gap, MAX_STEP_CREDIT_MS);
    }
  }
  return {
    clusters,
    hours: Math.round((totalMs / 3_600_000) * 10) / 10,
  };
}

function analyzeRepo(name, dir) {
  if (!existsSync(join(dir, '.git'))) {
    return { missing: true, totalCommits: 0 };
  }
  const commits = readCommits(dir);
  const byMonth = {};
  const carryTimestamps = [];
  const interfaceCarryTimestamps = [];
  const sharedSyncTimestamps = [];

  let statusTouched = 0;
  let statusOnly = 0;
  let interfaceCarryCommits = 0;
  let sharedSyncCommits = 0;
  let carryFixCommits = 0;
  let healthCommits = 0;
  let auditOrTrimCommits = 0;
  let fixCommits = 0;
  let revertCommits = 0;
  let fixAfterDeliveryCount = 0;
  const fixAfterDeliveryByMonth = {};
  const fixAfterDeliveryPointers = [];

  const faultRuns = {
    commitsWithFaultNumbers: 0,
    runsCounted: 0,
    runsNonZero: 0,
    totalRan: 0,
    totalCaught: 0,
    totalMissed: 0,
    totalNotRun: 0,
    commitsWithMisses: 0,
    commitsWithLowMemoryOrTimeout: 0,
    commitsWithNotRun: 0,
    byMonth: {},
  };

  let lastDeliveryIdx = -1;
  let deliveryCommits = 0;

  for (let i = 0; i < commits.length; i++) {
    const c = commits[i];
    const fullMsg = `${c.subject}\n${c.body}`;
    byMonth[c.month] = (byMonth[c.month] || 0) + 1;

    const touchesStatus = c.files.includes('STATUS.md');
    if (touchesStatus) statusTouched++;
    if (c.files.length === 1 && touchesStatus) statusOnly++;

    const touchesCarryDoc = c.files.some((f) => /^docs\/carry-H\d+\.md$/i.test(f) || /\.from$/i.test(f));
    const touchesShared = c.files.some((f) => /^(\.githooks\/|\.claude\/|\.agents\/)/.test(f));
    const isInterfaceCarry = touchesCarryDoc || INTERFACE_CARRY_MSG_RE.test(fullMsg);
    const isSharedSync = !isInterfaceCarry && (touchesShared || SHARED_SYNC_MSG_RE.test(fullMsg));
    const isCarryAny = isInterfaceCarry || isSharedSync;

    if (isInterfaceCarry) {
      interfaceCarryCommits++;
      interfaceCarryTimestamps.push(c.tsMs);
    }
    if (isSharedSync) {
      sharedSyncCommits++;
      sharedSyncTimestamps.push(c.tsMs);
    }
    if (isCarryAny) carryTimestamps.push(c.tsMs);

    const isHealth = HEALTH_MSG_RE.test(fullMsg) || c.files.some((f) => /health/i.test(f));
    const isAuditOrTrim = AUDIT_TRIM_MSG_RE.test(fullMsg);
    const isFix = FIX_MSG_RE.test(c.subject) || (isCarryAny && FIX_MSG_RE.test(fullMsg));
    const isRevert = REVERT_SUBJECT_RE.test(c.subject);

    if (isHealth) healthCommits++;
    if (isAuditOrTrim) auditOrTrimCommits++;
    if (isFix) fixCommits++;
    if (isRevert) revertCommits++;
    if (isCarryAny && isFix) carryFixCommits++;

    // Detect fix commits arriving shortly (1..3 commits, <= 72h) after a closed milestone/tag/carry/delivery commit.
    const hasTag = /\btag:\s*\S+/.test(c.refs);
    const isDeliveryLike = !isFix && (hasTag || DELIVERY_CLOSE_RE.test(c.subject));
    if (isFix && lastDeliveryIdx >= 0) {
      const prevDel = commits[lastDeliveryIdx];
      if (i - lastDeliveryIdx <= 3 && c.tsMs - prevDel.tsMs <= POST_DELIVERY_WINDOW_MS) {
        fixAfterDeliveryCount++;
        fixAfterDeliveryByMonth[c.month] = (fixAfterDeliveryByMonth[c.month] || 0) + 1;
        if (fixAfterDeliveryPointers.length < 15) {
          fixAfterDeliveryPointers.push(`${name}@${c.hash}`);
        }
      }
    }
    if (isDeliveryLike) {
      lastDeliveryIdx = i;
      deliveryCommits++;
    }

    const runs = parseFaultRunsInText(fullMsg);
    if (runs.length) {
      faultRuns.commitsWithFaultNumbers++;
      let hasMiss = false;
      let hasNotRun = false;
      for (const r of runs) {
        faultRuns.runsCounted++;
        if (r.ran > 0) faultRuns.runsNonZero++;
        faultRuns.totalRan += r.ran;
        faultRuns.totalCaught += r.caught;
        faultRuns.totalMissed += r.missed;
        faultRuns.totalNotRun += r.notRun;
        if (r.missed > 0) hasMiss = true;
        if (r.notRun > 0) hasNotRun = true;
        if (!faultRuns.byMonth[c.month]) {
          faultRuns.byMonth[c.month] = { runs: 0, ran: 0, caught: 0, missed: 0, notRun: 0 };
        }
        faultRuns.byMonth[c.month].runs++;
        faultRuns.byMonth[c.month].ran += r.ran;
        faultRuns.byMonth[c.month].caught += r.caught;
        faultRuns.byMonth[c.month].missed += r.missed;
        faultRuns.byMonth[c.month].notRun += r.notRun;
      }
      if (hasMiss) faultRuns.commitsWithMisses++;
      if (LOW_MEM_RE.test(fullMsg)) faultRuns.commitsWithLowMemoryOrTimeout++;
      if (hasNotRun || NOT_RUN_RE.test(fullMsg)) faultRuns.commitsWithNotRun++;
    }
  }

  const total = commits.length;
  const carryAll = estimateClusterTime(carryTimestamps);
  const carryInterfaceEst = estimateClusterTime(interfaceCarryTimestamps);
  const carrySharedEst = estimateClusterTime(sharedSyncTimestamps);

  return {
    totalCommits: total,
    firstDate: commits[0]?.date || null,
    lastDate: commits[total - 1]?.date || null,
    byMonth,
    carry: {
      totalCarryCommits: interfaceCarryCommits + sharedSyncCommits,
      interfaceCarryCommits,
      sharedSyncCommits,
      carryFixCommits,
      estimatedSessions: carryAll.clusters,
      estimatedActiveHours: carryAll.hours,
      interfaceCarryEstimatedHours: carryInterfaceEst.hours,
      sharedSyncEstimatedHours: carrySharedEst.hours,
    },
    statusChurn: {
      statusTouchedCommits: statusTouched,
      statusOnlyCommits: statusOnly,
      statusTouchedPct: total ? Math.round((statusTouched / total) * 1000) / 10 : 0,
      statusOnlyPct: total ? Math.round((statusOnly / total) * 1000) / 10 : 0,
    },
    healthAndFix: {
      healthCommits,
      auditOrTrimCommits,
      fixCommits,
      fixSharePct: total ? Math.round((fixCommits / total) * 1000) / 10 : 0,
      revertCommits,
    },
    fixesAfterDelivery: {
      deliveryCommits,
      count: fixAfterDeliveryCount,
      byMonth: fixAfterDeliveryByMonth,
      samplePointers: fixAfterDeliveryPointers,
    },
    faultRuns,
  };
}

function measureHouseStyleAtTags(dir) {
  if (!existsSync(join(dir, '.git'))) return [];
  const tagsRaw = runGit(dir, ['tag', '-l', 'H*']).trim();
  const hTags = tagsRaw
    ? tagsRaw
      .split(/\r?\n/)
      .filter((t) => /^H\d+$/.test(t))
      .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    : [];
  const refs = [...hTags, 'HEAD'];

  const snapshots = [];
  for (const ref of refs) {
    let date = '';
    try {
      date = runGit(dir, ['log', '-1', '--format=%cs', ref]).trim();
    } catch {
      continue;
    }
    const tree = runGit(dir, ['ls-tree', '-r', '-l', ref]);
    const stats = {
      ref,
      date,
      rootDocsBytes: 0,
      rootDocsFiles: 0,
      templatesBytes: 0,
      templatesFiles: 0,
      interfaceDocsBytes: 0,
      interfaceDocsFiles: 0,
      totalHouseDocsBytes: 0,
      templatesAgentsBytes: 0,
      interfaceMdBytes: 0,
      statusMdBytes: 0,
      kitWebBytes: 0,
      kitWebFiles: 0,
      kitWebTestBytes: 0,
      kitWebTestFiles: 0,
      testsBytes: 0,
      toolsBytes: 0,
      reviewsBytes: 0,
    };

    for (const line of tree.split(/\r?\n/)) {
      if (!line.trim()) continue;
      // Format: <mode> <type> <hash> <size>\t<path>
      const tab = line.indexOf('\t');
      if (tab < 0) continue;
      const meta = line.slice(0, tab).trim().split(/\s+/);
      const size = Number(meta[3]);
      if (!Number.isFinite(size)) continue;
      const filePath = line.slice(tab + 1);

      if (!filePath.includes('/') && filePath.endsWith('.md')) {
        stats.rootDocsBytes += size;
        stats.rootDocsFiles++;
        if (filePath === 'STATUS.md') stats.statusMdBytes = size;
      } else if (filePath.startsWith('templates/')) {
        stats.templatesBytes += size;
        stats.templatesFiles++;
        if (filePath === 'templates/AGENTS.md' || filePath === 'templates/CLAUDE.md') {
          stats.templatesAgentsBytes = size;
        }
      } else if (filePath.startsWith('interface/')) {
        stats.interfaceDocsBytes += size;
        stats.interfaceDocsFiles++;
        if (filePath === 'interface/INTERFACE.md') stats.interfaceMdBytes = size;
      } else if (filePath.startsWith('kit/web/test/')) {
        stats.kitWebTestBytes += size;
        stats.kitWebTestFiles++;
      } else if (filePath.startsWith('kit/web/')) {
        stats.kitWebBytes += size;
        stats.kitWebFiles++;
      } else if (filePath.startsWith('tests/')) {
        stats.testsBytes += size;
      } else if (filePath.startsWith('tools/')) {
        stats.toolsBytes += size;
      } else if (filePath.startsWith('reviews/')) {
        stats.reviewsBytes += size;
      }
    }
    stats.totalHouseDocsBytes = stats.rootDocsBytes + stats.templatesBytes + stats.interfaceDocsBytes;
    snapshots.push(stats);
  }
  return snapshots;
}

export function defaultRepoList(houseDir, projectsDir) {
  return HOUSE_PROJECTS.map((name) => ({
    name,
    dir: name === 'house-style' ? houseDir : join(projectsDir, name),
    isHouseStyle: name === 'house-style',
  }));
}

export function analyzeGitHistories({ houseDir, projectsDir, repos } = {}) {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const defaultHouse = resolve(scriptDir, '..', '..', '..');
  const hDir = houseDir || defaultHouse;
  const pDir = projectsDir || join(dirname(hDir), 'Projects');
  const repoList = repos || defaultRepoList(hDir, pDir);

  const byRepo = {};
  const totals = {
    reposAnalyzed: 0,
    commits: 0,
    carryCommits: 0,
    carryEstimatedActiveHours: 0,
    statusOnlyCommits: 0,
    healthCommits: 0,
    fixCommits: 0,
    fixesAfterDelivery: 0,
    faultRunsCounted: 0,
    faultRunsNonZero: 0,
    faultsTotalRan: 0,
    faultsTotalCaught: 0,
    faultsTotalMissed: 0,
    faultsTotalNotRun: 0,
  };

  let houseStyleAtTags = [];

  for (const r of repoList) {
    const info = analyzeRepo(r.name, r.dir);
    byRepo[r.name] = info;
    if (!info.missing) {
      totals.reposAnalyzed++;
      totals.commits += info.totalCommits;
      totals.carryCommits += info.carry.totalCarryCommits;
      totals.carryEstimatedActiveHours = Math.round((totals.carryEstimatedActiveHours + info.carry.estimatedActiveHours) * 10) / 10;
      totals.statusOnlyCommits += info.statusChurn.statusOnlyCommits;
      totals.healthCommits += info.healthAndFix.healthCommits;
      totals.fixCommits += info.healthAndFix.fixCommits;
      totals.fixesAfterDelivery += info.fixesAfterDelivery.count;
      // Count fault totals from house-style alone so echoed hook-run lines in project carry commits are not double-counted.
      if (r.isHouseStyle) {
        totals.faultRunsCounted += info.faultRuns.runsCounted;
        totals.faultRunsNonZero += info.faultRuns.runsNonZero;
        totals.faultsTotalRan += info.faultRuns.totalRan;
        totals.faultsTotalCaught += info.faultRuns.totalCaught;
        totals.faultsTotalMissed += info.faultRuns.totalMissed;
        totals.faultsTotalNotRun += info.faultRuns.totalNotRun;
      }
    }
    if (r.isHouseStyle) {
      houseStyleAtTags = measureHouseStyleAtTags(r.dir);
    }
  }

  return {
    source: 'git-histories',
    generatedAt: new Date().toISOString().slice(0, 10),
    totals,
    byRepo,
    houseStyleAtTags,
  };
}

function parseArgs(argv) {
  const opts = { stdout: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--house' && argv[i + 1]) opts.houseDir = resolve(argv[++i]);
    else if (argv[i] === '--projects' && argv[i + 1]) opts.projectsDir = resolve(argv[++i]);
    else if (argv[i] === '--out' && argv[i + 1]) opts.out = resolve(argv[++i]);
    else if (argv[i] === '--stdout') opts.stdout = true;
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opts = parseArgs(process.argv.slice(2));
  const result = analyzeGitHistories({ houseDir: opts.houseDir, projectsDir: opts.projectsDir });
  const json = JSON.stringify(result, null, 2) + '\n';
  if (opts.stdout) {
    process.stdout.write(json);
  } else {
    const reviewDir = dirname(dirname(fileURLToPath(import.meta.url)));
    const outPath = opts.out || join(reviewDir, 'data', 'git-histories.json');
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, json);
    console.log(`wrote ${outPath} (${result.totals.commits} commits across ${result.totals.reposAnalyzed} repos)`);
  }
}
