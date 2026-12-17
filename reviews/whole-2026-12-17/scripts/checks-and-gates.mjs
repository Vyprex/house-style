// Extracts rule-4-clean aggregate metrics on checks, fault suites, gates and low-memory reruns:
//   - kit/web/ code vs kit/web/test/, kit/measure/, and tests/ footprints
//   - planted fault inventory in kit/web/test/faults.mjs (by suite and target file) and tests/*-faults.sh
//   - faults-ran.json state (on disk and at HEAD)
//   - historical fault runs, misses, not-run counts, gate durations, and low-memory mentions in git history
//   - low-memory watched/flaky check counts in STATUS.md
// Usage: node reviews/whole-2026-12-17/scripts/checks-and-gates.mjs [--house <dir>] [--out <file> | --stdout]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LOW_MEM_RE, NOT_RUN_RE, parseFaultRunsInText } from './git-histories.mjs';

function walkStats(dir, { excludeSubdir } = {}) {
  const out = { files: 0, lines: 0, bytes: 0 };
  if (!existsSync(dir)) return out;
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    for (const ent of readdirSync(cur, { withFileTypes: true })) {
      const full = join(cur, ent.name);
      if (ent.isDirectory()) {
        if (excludeSubdir && full === excludeSubdir) continue;
        stack.push(full);
      } else if (ent.isFile()) {
        const st = statSync(full);
        out.files++;
        out.bytes += st.size;
        const txt = readFileSync(full, 'utf8');
        out.lines += txt ? txt.split(/\r?\n/).length : 0;
      }
    }
  }
  return out;
}

export function countShellFaults(text) {
  if (!text || typeof text !== 'string') return 0;
  // 1. Direct `plant ...` calls (skipping function definitions like `plant() {`).
  const plantCalls = (text.match(/^\s*plant\s+(?!\(\))/gm) || []).length;
  if (plantCalls > 0) return plantCalls;

  // 2. Direct `fault ...` calls (used by tests/faults-tool-faults.sh).
  const faultCalls = (text.match(/^\s*fault\s+(?!\(\))/gm) || []).length;
  if (faultCalls > 0) return faultCalls;

  // 3. `faults=( ... )` array blocks with one fault entry per quoted line until a closing `)` line.
  let arrayCount = 0;
  let inArray = false;
  for (const line of text.split(/\r?\n/)) {
    if (!inArray) {
      if (/\bfaults=\(/.test(line)) inArray = true;
      continue;
    }
    if (/^\s*\)/.test(line)) {
      inArray = false;
      continue;
    }
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (/^['"]/.test(trimmed)) arrayCount++;
  }
  return arrayCount;
}

function parseKitFaultsFile(filePath) {
  const out = { present: false, total: 0, bySuite: {}, byFile: {} };
  if (!existsSync(filePath)) return out;
  out.present = true;
  const text = readFileSync(filePath, 'utf8');

  // Collect single-line string constants (aliases for file paths and suite names).
  const consts = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!/^\s*const\s+/.test(line)) continue;
    for (const m of line.matchAll(/\b([A-Za-z_]\w*)\s*=\s*(['"])((?:\\.|(?!\2).)*)\2/g)) {
      consts.set(m[1], m[3]);
    }
  }

  const resolveToken = (tok) => {
    if (!tok) return 'unknown';
    const t = tok.trim();
    const q = t.match(/^(['"`])((?:\\.|(?!\1).)*)\1$/);
    if (q) return q[2];
    return consts.get(t) || t;
  };

  for (const line of text.split(/\r?\n/)) {
    if (!/\{\s*name\s*:/.test(line)) continue;
    const fileMatch = line.match(/\bfile\s*:\s*(['"`](?:\\.|[^'"`])*['"`]|[A-Za-z_]\w*)/);
    const suiteMatch = line.match(/\bsuite\s*:\s*(['"`](?:\\.|[^'"`])*['"`]|[A-Za-z_]\w*)/);
    if (!fileMatch || !suiteMatch) continue;
    out.total++;
    const suite = resolveToken(suiteMatch[1]);
    const file = resolveToken(fileMatch[1]);
    out.bySuite[suite] = (out.bySuite[suite] || 0) + 1;
    out.byFile[file] = (out.byFile[file] || 0) + 1;
  }
  return out;
}

function inspectShellFaults(houseDir) {
  const testsDir = join(houseDir, 'tests');
  const out = { files: 0, total: 0, totalLines: 0, byFile: {} };
  if (!existsSync(testsDir)) return out;
  for (const name of readdirSync(testsDir).filter((f) => f.endsWith('-faults.sh')).sort()) {
    const full = join(testsDir, name);
    const text = readFileSync(full, 'utf8');
    const lines = text.split(/\r?\n/).length;
    const faults = countShellFaults(text);
    out.files++;
    out.total += faults;
    out.totalLines += lines;
    out.byFile[`tests/${name}`] = { lines, bytes: statSync(full).size, faults };
  }
  return out;
}

function inspectMeasureScripts(houseDir) {
  const measureDir = join(houseDir, 'kit', 'measure');
  const stats = walkStats(measureDir);
  let historicalGateMissesListed = 0;
  const missesPath = join(measureDir, 'gate-misses.mjs');
  if (existsSync(missesPath)) {
    const txt = readFileSync(missesPath, 'utf8');
    const block = txt.match(/const\s+misses\s*=\s*\[([\s\S]*?)\];/);
    if (block) {
      historicalGateMissesListed = (block[1].match(/\{\s*name\s*:/g) || []).length;
    }
  }
  return {
    count: stats.files,
    lines: stats.lines,
    bytes: stats.bytes,
    historicalGateMissesListed,
  };
}

function inspectFaultsRanRecord(houseDir) {
  const diskPath = join(houseDir, 'faults-ran.json');
  const out = {
    presentOnDisk: existsSync(diskPath),
    presentAtHead: false,
    entries: 0,
    distinctTrees: 0,
    oldestDate: null,
    newestDate: null,
  };

  if (existsSync(join(houseDir, '.git'))) {
    try {
      execFileSync('git', ['-C', houseDir, 'cat-file', '-e', 'HEAD:faults-ran.json'], {
        stdio: 'ignore',
        windowsHide: true,
      });
      out.presentAtHead = true;
    } catch {
      out.presentAtHead = false;
    }
  }

  if (out.presentOnDisk) {
    try {
      const parsed = JSON.parse(readFileSync(diskPath, 'utf8'));
      const vals = Object.values(parsed).filter((v) => Array.isArray(v));
      out.entries = vals.length;
      const trees = new Set(vals.map((v) => String(v[0] || '')).filter(Boolean));
      out.distinctTrees = trees.size;
      const dates = vals.map((v) => String(v[1] || '')).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
      out.oldestDate = dates[0] || null;
      out.newestDate = dates[dates.length - 1] || null;
    } catch {
      out.parseError = true;
    }
  }
  return out;
}

function parseDurationMinutes(text) {
  const flat = text.replace(/\s+/g, ' ');
  // Explicit clock range, e.g. "08:32 to 13:06"
  const range = flat.match(/\b(\d{1,2}):(\d{2})\s*(?:to|-|–|—)\s*(\d{1,2}):(\d{2})\b/);
  if (range) {
    const start = Number(range[1]) * 60 + Number(range[2]);
    let end = Number(range[3]) * 60 + Number(range[4]);
    if (end < start) end += 24 * 60;
    return end - start;
  }
  // Explicit hours + minutes, e.g. "2 h 20 min" or "4.5 h"
  const hm = flat.match(/\b(\d+(?:\.\d+)?)\s*h(?:ours?)?(?:\s+(\d+)\s*min(?:utes?)?)?\b/i);
  if (hm) {
    return Math.round(Number(hm[1]) * 60 + Number(hm[2] || 0));
  }
  const mins = flat.match(/\b(\d+)\s*min(?:utes?)?\b/i);
  if (mins) return Number(mins[1]);
  return null;
}

function inspectGitFaultHistory(houseDir) {
  const out = {
    commitsWithFaultNumbers: 0,
    runsCounted: 0,
    runsNonZero: 0,
    totalRan: 0,
    totalCaught: 0,
    totalMissed: 0,
    totalNotRun: 0,
    missRatePct: 0,
    notRunRatePct: 0,
    runsByScale: {
      zero_ran: 0,
      small_1_to_10: 0,
      medium_11_to_50: 0,
      large_51_to_200: 0,
      gate_over_200: 0,
    },
    commitsWithMisses: 0,
    commitsWithLowMemoryOrTimeout: 0,
    commitsWithNotRun: 0,
    gateRuns: [],
    missCommitPointers: [],
    lowMemoryCommitPointers: [],
    byMonth: {},
  };
  if (!existsSync(join(houseDir, '.git'))) return out;

  const sep = '\x1e';
  const fld = '\x1f';
  const raw = execFileSync(
    'git',
    ['-C', houseDir, 'log', '--reverse', `--format=${sep}%h${fld}%cs${fld}%s${fld}%b`],
    { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true },
  );

  for (const chunk of raw.split(sep)) {
    if (!chunk.trim()) continue;
    const parts = chunk.split(fld);
    if (parts.length < 4) continue;
    const hash = parts[0].trim();
    const date = parts[1].trim();
    const month = date.slice(0, 7) || 'unknown';
    const msg = `${parts[2]}\n${parts[3]}`;
    const runs = parseFaultRunsInText(msg);
    const hasLowMem = LOW_MEM_RE.test(msg);

    if (!runs.length) continue;
    out.commitsWithFaultNumbers++;
    if (!out.byMonth[month]) {
      out.byMonth[month] = { runs: 0, ran: 0, caught: 0, missed: 0, notRun: 0, lowMemCommits: 0 };
    }

    let commitMissed = 0;
    let commitNotRun = 0;
    const durationMin = parseDurationMinutes(msg);

    for (const r of runs) {
      out.runsCounted++;
      if (r.ran > 0) out.runsNonZero++;
      out.totalRan += r.ran;
      out.totalCaught += r.caught;
      out.totalMissed += r.missed;
      out.totalNotRun += r.notRun;
      commitMissed += r.missed;
      commitNotRun += r.notRun;

      if (r.ran === 0) out.runsByScale.zero_ran++;
      else if (r.ran <= 10) out.runsByScale.small_1_to_10++;
      else if (r.ran <= 50) out.runsByScale.medium_11_to_50++;
      else if (r.ran <= 200) out.runsByScale.large_51_to_200++;
      else out.runsByScale.gate_over_200++;

      out.byMonth[month].runs++;
      out.byMonth[month].ran += r.ran;
      out.byMonth[month].caught += r.caught;
      out.byMonth[month].missed += r.missed;
      out.byMonth[month].notRun += r.notRun;

      if (r.ran >= 50) {
        out.gateRuns.push({
          commit: `house-style@${hash}`,
          date,
          ran: r.ran,
          caught: r.caught,
          missed: r.missed,
          notRun: r.notRun,
          durationMinutes: durationMin,
        });
      }
    }

    if (commitMissed > 0) {
      out.commitsWithMisses++;
      out.missCommitPointers.push({ commit: `house-style@${hash}`, date, missed: commitMissed });
    }
    if (hasLowMem) {
      out.commitsWithLowMemoryOrTimeout++;
      out.byMonth[month].lowMemCommits++;
      out.lowMemoryCommitPointers.push({ commit: `house-style@${hash}`, date });
    }
    if (commitNotRun > 0 || NOT_RUN_RE.test(msg)) {
      out.commitsWithNotRun++;
    }
  }

  out.missRatePct = out.totalRan ? Math.round((out.totalMissed / out.totalRan) * 10000) / 100 : 0;
  out.notRunRatePct = out.totalRan ? Math.round((out.totalNotRun / out.totalRan) * 10000) / 100 : 0;
  return out;
}

function inspectStatusLowMemory(houseDir) {
  const statusPath = join(houseDir, 'STATUS.md');
  const out = { present: false, watchedCount: 0, flakyLowMemoryCount: 0 };
  if (!existsSync(statusPath)) return out;
  out.present = true;
  const text = readFileSync(statusPath, 'utf8');
  const nowSec = text.split(/^## Next\b/m)[0] || text;

  const watchedMatch = nowSec.match(/\*\*Watched at low memory:\*\*\s*([\s\S]*?)(?:\.\s*(?=\*\*|\r?\n|$)|\*\*|\r?\n\r?\n|$)/);
  if (watchedMatch) {
    const body = watchedMatch[1].replace(/\s+/g, ' ').replace(/\.\s*$/, '');
    const masked = body.replace(/\*[^*]+\*/g, 'ITEM');
    const items = masked.split(/;\s*|\band\s+(?=ITEM)/).map((s) => s.trim()).filter(Boolean);
    out.watchedCount = items.length;
  }

  const flakyMatch = nowSec.match(/\*\*Low memory fails now and then, passing rerun:\*\*\s*([\s\S]*?)(?:\.\s*(?=\*\*|\r?\n|$)|\*\*|\r?\n\r?\n|$)/);
  if (flakyMatch) {
    const body = flakyMatch[1].replace(/\s+/g, ' ').replace(/\.\s*$/, '');
    // Mask italicized check names and parenthetical notes so commas inside them do not split items.
    const masked = body.replace(/\([^)]*\)/g, '').replace(/\*[^*]+\*/g, 'ITEM');
    const items = masked.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
    out.flakyLowMemoryCount = items.length;
  }
  return out;
}

export function analyzeChecksAndGates({ houseDir } = {}) {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const hDir = houseDir || resolve(scriptDir, '..', '..', '..');

  const kitWebDir = join(hDir, 'kit', 'web');
  const kitWebTestDir = join(hDir, 'kit', 'web', 'test');
  const kitWebCode = walkStats(kitWebDir, { excludeSubdir: kitWebTestDir });
  const kitWebTest = walkStats(kitWebTestDir);
  const repoTests = walkStats(join(hDir, 'tests'));

  const kitFaults = parseKitFaultsFile(join(kitWebTestDir, 'faults.mjs'));
  const shellFaults = inspectShellFaults(hDir);
  const measureScripts = inspectMeasureScripts(hDir);
  const faultsRanRecord = inspectFaultsRanRecord(hDir);
  const gitFaultHistory = inspectGitFaultHistory(hDir);
  const statusLowMemory = inspectStatusLowMemory(hDir);

  return {
    source: 'checks-and-gates',
    generatedAt: new Date().toISOString().slice(0, 10),
    footprint: {
      kitWebCode,
      kitWebTest,
      repoTests,
      testToKitByteRatio: kitWebCode.bytes ? Math.round((kitWebTest.bytes / kitWebCode.bytes) * 100) / 100 : 0,
      testToKitLineRatio: kitWebCode.lines ? Math.round((kitWebTest.lines / kitWebCode.lines) * 100) / 100 : 0,
    },
    kitFaults,
    shellFaults,
    totalPlantedFaultsDefined: kitFaults.total + shellFaults.total,
    measureScripts,
    faultsRanRecord,
    gitFaultHistory,
    statusLowMemory,
  };
}

function parseArgs(argv) {
  const opts = { stdout: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--house' && argv[i + 1]) opts.houseDir = resolve(argv[++i]);
    else if (argv[i] === '--out' && argv[i + 1]) opts.out = resolve(argv[++i]);
    else if (argv[i] === '--stdout') opts.stdout = true;
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opts = parseArgs(process.argv.slice(2));
  const result = analyzeChecksAndGates({ houseDir: opts.houseDir });
  const json = JSON.stringify(result, null, 2) + '\n';
  if (opts.stdout) {
    process.stdout.write(json);
  } else {
    const reviewDir = dirname(dirname(fileURLToPath(import.meta.url)));
    const outPath = opts.out || join(reviewDir, 'data', 'checks-and-gates.json');
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, json);
    console.log(`wrote ${outPath} (${result.totalPlantedFaultsDefined} faults defined, ${result.gitFaultHistory.runsCounted} runs in git)`);
  }
}
