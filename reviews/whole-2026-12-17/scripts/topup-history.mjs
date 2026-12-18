// Stage 3a D. Read history alone. Never load kit scripts, run a gate or change a checkout.
// node reviews/whole-2026-12-17/scripts/topup-history.mjs [--stdout]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HOUSE_PROJECTS } from './owner-kinds.mjs';
import { LOW_MEM_RE, parseFaultRunsInText } from './git-histories.mjs';
import { fileAt, readCommits } from './topup-git.mjs';
import { assertClean } from './topup-ab.mjs';

const review = dirname(dirname(fileURLToPath(import.meta.url)));
const baselineHead = '835cacc'; // parent of 87be06f, which recorded checks-and-gates.json
const short = hash => hash.slice(0,10);
const totals = () => ({ reports:0, ran:0, caught:0, missed:0, notRun:0 });
function add(to, run) {
  to.reports++;
  for (const k of ['ran','caught','missed','notRun']) to[k] += run[k];
}

// Same counts can describe many different runs. Only these read-back references
// identify a repeat. See 03-topup-contract.md for the individual pointers.
const repeats = {
  c89cf68: {34:'a21986c',38:'86ee80d',40:'30433d3'},
  d021a2e: {40:'30433d3'},
  b2cae95: {45:'8ec3609'},
  b39da9a: {297:'5581276',24:'5581276',1:'5581276'},
  f7910e8: {1156:'2ab5e3e'},
};
const first = new Set(['2ab5e3e.1156','00a5fb7.263','5581276.297','d50a805.84','8ec3609.45']);

function cause(id, message, files) {
  // Read alongside the checks and fixes. A product change in the same commit
  // is never enough to say a planted fault revealed a real defect.
  if (id === 'e85318f') return 'mixed';
  if (id === 'd39e72d') return 'faultSpec';
  if (['5581276','86ee80d','d50a805'].includes(id)) return 'weakCheck';
  const hints = new Set();
  if (/\b(?:wrong fault|fault (?:itself|taken out|removed|dropped|misnamed)|bad plant|miswritten)\b/i.test(message)) hints.add('faultSpec');
  if (/\b(?:no check read|check (?:could not fail|passed|missed|read no change)|checks? (?:mended|strengthened))\b/i.test(message)) hints.add('weakCheck');
  if (/\b(?:real (?:bug|regression)|regression in the kit|product defect)\b/i.test(message) &&
      files.some(f => /^kit\/(web|configurator)\/(?!test\/)/.test(f.path))) hints.add('productCandidate');
  return hints.size > 1 ? 'mixed' : [...hints][0] ?? 'unclear';
}

function seconds(before,after) {
  // The number immediately after a count, never an arbitrary time in the commit.
  const sec = /^\s*[(,]\s*(\d+)\s+s\b/.exec(after);
  if (sec) return Number(sec[1]);
  const clock = /\b([01]\d|2[0-3]):([0-5]\d) to ([01]\d|2[0-3]):([0-5]\d)[^.;]{0,40}$/.exec(before);
  if (!clock || !/\bgate\b/i.test(before.slice(-160))) return null;
  const minutes = (clock[3]-clock[1])*60 + Number(clock[4])-Number(clock[2]);
  return minutes > 0 ? minutes*60 : null;
}

// Keep B8's unmodified totals. For the ledger, accept the variant "N faults ran"
// too. Split on the start of the next report so an optional field can't be
// borrowed from a neighbouring run. The H5 whole-run counts straddle the subject.
function reports(text,id) {
  const starts = [...text.matchAll(/\b(\d+)\s+(?:faults?\s+)?ran\b/gi)];
  return starts.flatMap((m,i) => {
    const chunk = text.slice(m.index,starts[i+1]?.index);
    if (id === '2ab5e3e' && m[1] === '1156' && /28366 s.*1155 caught, 0 missed, 1 did not run/.test(chunk))
      return [{run:{ran:1156,caught:1155,missed:0,notRun:1},seconds:28366,variant:'split'}];
    const normalized = chunk.replace(/^(\d+) faults? ran/i,'$1 ran');
    const [run] = parseFaultRunsInText(normalized);
    if (!run) return [];
    const tail = normalized.match(/^\d+ ran[^.;]{0,80}?\b\d+ caught(?:,\s*\d+ missed)?(?:,\s*\d+ (?:did not run|not run|not planted))?/i);
    const duration = tail ? seconds(text.slice(0,m.index),normalized.slice(tail[0].length)) : null;
    return [{run,seconds:duration,variant:normalized === chunk ? 'plain' : 'faults'}];
  });
}

export function ledger(commits) {
  const baseline = totals(), extra = totals(), excluded = totals(), upper = totals(), anchors = totals();
  const rows = [], misses = [], suiteTimes = [];
  const seen = new Map(), originals = new Set(), anchorKeys = new Set();
  const time = {anchorSeconds:0,timedReportSeconds:0,untimed:0,upperSeconds:null};
  let zero = 0;
  for (const c of commits) {
    const hash = short(c.hash), id = hash.slice(0,7);
    const text = (c.subject + '\n' + c.body).replace(/\s+/g,' ');
    const raw = parseFaultRunsInText(text);
    for (const run of raw) add(baseline,run);
    const records = reports(text,id);
    if (!records.length && !raw.length) continue;
    const here = [];
    for (const [i,{run,seconds,variant}] of records.entries()) {
      if (variant !== 'plain') add(extra,run);
      if (!run.ran) { zero++; continue; }
      const signature = [run.ran,run.caught,run.missed,run.notRun].join('.');
      const possiblePrior = seen.get(signature) ?? null;
      const expected = repeats[id]?.[run.ran];
      const source = originals.has(expected + '.' + signature) ? expected : null;
      const exclude = id === 'da1072e' ? 'summary' :
        source ? 'earlier' : ['a09f0eb','f7910e8'].includes(id) && possiblePrior ? 'tag' : null;
      const key = id + '.' + run.ran;
      const anchor = first.has(key) && !anchorKeys.has(key);
      const ref = hash + '.' + (i+1);
      const row = {ref,...run,variant,seconds,anchor,possiblePrior,exclude,source,
        residual:run.ran-run.caught-run.missed-run.notRun};
      rows.push(row);
      here.push(row);
      if (exclude) { add(excluded,run); continue; }
      seen.set(signature,ref);
      originals.add(id + '.' + signature);
      add(upper,run);
      if (seconds === null) time.untimed++;
      else time.timedReportSeconds += seconds;
      if (anchor) {
        anchorKeys.add(key);
        add(anchors,run);
        time.anchorSeconds += seconds ?? 0;
      }
    }
    const rawMissed = raw.reduce((n,r) => n+r.missed,0);
    const retained = here.filter(r => !r.exclude).reduce((n,r) => n+r.missed,0);
    if (rawMissed || here.some(r => r.missed)) {
      misses.push({hash,rawMissed,retained,lowMemoryOrTimeout:LOW_MEM_RE.test(text),
        cause:retained ? cause(id,text,c.files) : here.some(r => r.missed) ? 'restatement' : 'unclear',
        testChange:c.files.some(f => /\.test\.mjs$/.test(f.path)),
        faultChange:c.files.some(f => /faults\.(mjs|sh)$/.test(f.path))});
    }
    if (!here.some(r => !r.exclude)) continue;
    for (const m of text.matchAll(/\b(controls|layers|list-options|list|configurator|places|themes?|types|catalogue|restyles|reorder|time|pick-menu|closing-layout)['’]?s? clean pass[,: ]+(\d+) s\b/gi)) {
      suiteTimes.push({hash,suite:m[1].toLowerCase(),seconds:Number(m[2])});
    }
  }
  return {baseline,extra,zero,excluded,anchors,upper,time,rows,misses,suiteTimes};
}

// Order is git's parents-before-children order, not an estimate of working time.
export function opportunities(commits,adoption,affected) {
  const i = adoption ? commits.findIndex(c => c.hash === adoption) : -1;
  if (i < 0) return {state:'notAdopted',adopted:null,touches:0,next:[]};
  const next = commits.slice(i+1).filter(c => c.parents.length < 2 &&
    !/^(?:sync|copy|carry|update) (?:the )?shared (?:templates|hooks|files)/i.test(c.subject) &&
    c.files.some(f => affected.test(f.path)));
  return {state:next.length ? 'exposed' : 'unexposed',adopted:short(adoption),touches:next.length,
    next:next.slice(0,3).map(c => short(c.hash))};
}

export function sample(project,commits,dir) {
  const byId = id => commits.find(c => c.hash.startsWith(id))?.hash;
  const adoption = (path,marker) => {
    const hashes = commits.filter(c => c.files.some(f => f.path === path)).map(c => c.hash);
    const blobs = fileAt(dir,hashes,path);
    return hashes.find(h => blobs.get(h)?.includes(marker));
  };
  if (project === 'house-style') return {
    dropped:opportunities(commits,byId('04bbeac'),/^kit\/web\/test\/(?:faults|trace)\.mjs$/),
    gateTiming:opportunities(commits,byId('e85318f'),/^kit\/web\/(?:kit\.css|test\/(?:controls|restyles)\.test\.mjs)$/),
    gateMore:opportunities(commits,byId('5581276'),/^kit\/web\/test\/(?:configurator|layers)\.test\.mjs$/),
  };
  const out = {lifted:opportunities(commits,adoption('DEVELOPMENT.md','A new diff-only check runs once over existing tracked files'),
    /^(?:\.githooks\/|tools\/checks\/|(?:web\/)?scripts\/check|tests\/(?:kit-parts|run)\.)/)};
  const kit = {Agora:'ui',Manhwara:'web'}[project];
  if (kit) out.gateTiming = opportunities(commits,adoption(kit + '/house-kit/kit.css',':has(> .hk-state:last-child) > :nth-last-child(2)'),
    /^(?:ui|web\/src)\/(?!house-kit\/).*\.css$/);
  return out;
}

export function history(repos,revision = baselineHead) {
  const samples = {}, heads = {};
  let gates;
  for (const [project,dir] of Object.entries(repos)) {
    const commits = readCommits(dir,0,project === 'house-style' ? revision : 'HEAD');
    if (!commits.length) throw new Error('empty project history');
    heads[project] = short(commits.at(-1).hash);
    samples[project] = sample(project,commits,dir);
    if (project === 'house-style') gates = ledger(commits);
  }
  return assertClean({heads,gates,samples});
}

export function reconcile(gates,old) {
  const b = gates.baseline;
  for (const [key,expected] of Object.entries({reports:old.runsCounted,ran:old.totalRan,caught:old.totalCaught,missed:old.totalMissed,notRun:old.totalNotRun}))
    if (b[key] !== expected) throw new Error('baseline mismatch: ' + key);
  for (const p of old.missCommitPointers) {
    if (!gates.misses.some(m => m.hash.startsWith(p.commit.split('@')[1]) && m.rawMissed === p.missed))
      throw new Error('missing baseline miss pointer');
  }
  if (gates.misses.filter(m => m.rawMissed > 0).length !== old.missCommitPointers.length)
    throw new Error('baseline miss count mismatch');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv.slice(2).some(a => a !== '--stdout')) throw new Error('unknown option');
  const house = resolve(review,'../..');
  const repos = Object.fromEntries(HOUSE_PROJECTS.map(p => [p,p === 'house-style' ? house : join(house,'../Projects',p)]));
  const result = history(repos);
  const old = JSON.parse(readFileSync(join(review,'data/checks-and-gates.json'),'utf8')).gitFaultHistory;
  reconcile(result.gates,old);
  const json = JSON.stringify(result,null,2) + '\n';
  if (process.argv.includes('--stdout')) process.stdout.write(json);
  else writeFileSync(join(review,'data/topup-history.json'),json);
}
