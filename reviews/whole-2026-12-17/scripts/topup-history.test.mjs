import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ledger, opportunities, sample, history, reconcile } from './topup-history.mjs';
import { readCommits } from './topup-git.mjs';

const c = (hash,body,...paths) => ({hash,subject:'Change',body,parents:[],files:paths.map(path => ({status:'M',path}))});
const one = '3 ran, 2 caught, 1 missed';
const ok = '1 ran, 1 caught, 0 missed';

test('baseline cross-check rejects drift in either direction before writing', () => {
  const gates = ledger([c('aaaaaaa123',one)]);
  const old = {runsCounted:1,totalRan:3,totalCaught:2,totalMissed:1,totalNotRun:0,
    missCommitPointers:[{commit:'house-style@aaaaaaa',missed:1}]};
  reconcile(gates,old);
  assert.throws(() => reconcile(gates,{...old,totalCaught:1}),/mismatch/);
  assert.throws(() => reconcile(gates,{...old,missCommitPointers:[]}),/count/);
  assert.throws(() => reconcile(gates,{...old,missCommitPointers:[{commit:'house-style@bbbbbbb',missed:1}]}),/pointer/);
});

test('named restatements are removed once, equal outcomes alone remain candidates', () => {
  const x = ledger([
    c('abc1234',one + ' (30 s); ' + ok + ' (5 s).'),
    c('deffeed',ok + ' (6 s).'),
    c('a09f0eb','estimate 15 h. ' + one + '; ' + ok),
    c('da1072e','380 hours. 7075 ran, 7019 caught, 33 missed.'),
    c('ddddddd','0 ran, 0 caught, 0 missed.'),
  ]);
  assert.equal(x.baseline.reports,7);
  assert.equal(x.zero,1);
  assert.equal(x.excluded.ran,7079);
  assert.equal(x.upper.ran,5);
  assert.equal(x.upper.missed,1);
  assert.equal(x.rows[2].possiblePrior,'abc1234.2');
  assert.equal(x.rows[2].exclude,null);
  assert.deepEqual(x.rows.slice(0,3).map(r=>r.seconds),[30,5,6]);
  assert.equal(x.time.timedReportSeconds,41);
  assert.equal(x.time.upperSeconds,null);
  assert.equal(x.misses.length,3);
  assert.equal(x.misses[0].cause,'unclear');
});

test('same-day clock, explicit seconds, and suite time stay apart from estimates and repeats', () => {
  const x = ledger([
    c('5581276','The gate, 08:32 to 13:06, one at once: 297\nran, 293 caught, 2 missed, 2 did not run. No check read it. ' + ok + ' (25 s, layers’ clean pass 68 s).'),
    c('b39da9a','297 ran, 293 caught, 2 missed, 2 did not run; ' + ok),
    c('00a5fb7','263 ran, 263 caught, 0 missed (9638 s, 1 at once). Earlier gates: 12 ran, 12 caught, 0 missed.'),
    c('abc1234','An estimate of 2 h. ' + one + '.'),
  ]);
  assert.equal(x.rows[0].seconds,16440);
  assert.equal(x.rows[0].notRun,2);
  assert.equal(x.rows.at(-1).seconds,null);
  assert.equal(x.rows[4].exclude,null);
  assert.equal(x.rows[5].exclude,null);
  assert.equal(x.time.anchorSeconds,26078);
  assert.equal(x.time.untimed,2);
  assert.deepEqual(x.suiteTimes,[{hash:'5581276',suite:'layers',seconds:68}]);
  assert.equal(x.misses[0].cause,'weakCheck');
  assert.equal(x.misses[1].cause,'restatement');
});

test('count variants stay visible beside the frozen parser and miss candidates are conservative', () => {
  const x = ledger([
    c('86ee80d','38 ran, 37 caught, 1 missed.'),
    c('c89cf68','40 faults ran, 40 caught, 0 missed; 38 ran, 37 caught, 1 missed.'),
    c('abc1234',one + '. Wrong fault name.'),
    c('efefefe',one + '. A real regression in the kit.', 'kit/web/a.js'),
    c('0011223',one + '. The check passed.', 'kit/web/test/controls.test.mjs'),
    c('e85318f','33 ran, 31 caught, 2 missed.'),
  ]);
  assert.equal(x.baseline.ran,118);
  assert.equal(x.extra.ran,40);
  assert.equal(x.rows[1].exclude,null);
  assert.equal(x.rows[2].exclude,'earlier');
  assert.deepEqual(x.misses.map(r=>r.cause),['weakCheck','restatement','faultSpec','productCandidate','weakCheck','mixed']);
  assert.equal(x.upper.ran,120);
});

test('a split account and a tag referring to it describe one timed run', () => {
  const x = ledger([
    c('2ab5e3e','1156 ran, its one issue fixed. The whole run (28366 s, ended 08:38): 1155 caught, 0 missed, 1 did not run.'),
    c('f7910e8','1156 ran, 1155 caught, 0 missed, 1 did not run.'),
  ]);
  assert.equal(x.rows[1].source,'2ab5e3e');
  assert.equal(x.upper.ran,1156);
  assert.equal(x.time.anchorSeconds,28366);
});

test('opportunities start after adoption, skipping pure syncs and merges, with gaps explicit', () => {
  const f='ui/view.css';
  const commits=[
    c('aaa0001','',f), c('aaa0002','',f), {...c('aaa0003','',f),subject:'Sync shared templates'},
    {...c('aaa0004','',f),parents:['a','b']}, c('aaa0005','',f), c('aaa0006','',f),
    c('aaa0007','',f), c('aaa0008','',f),
  ];
  const hits = opportunities(commits,'aaa0002',/\.css$/);
  assert.deepEqual(hits.next,['aaa0005','aaa0006','aaa0007']);
  assert.equal(hits.touches,4);
  assert.equal(hits.state,'exposed');
  assert.equal(opportunities(commits,'aaa0008',/\.css$/).state,'unexposed');
  assert.equal(opportunities(commits,null,/\.css$/).state,'notAdopted');
  assert.equal(sample('house-style',[c('04bbeac',''),c('aaaaaaa','','kit/web/test/faults.mjs')]).dropped.next[0],'aaaaaaa');
});

test('read revision and adoption marker from actual synthetic blobs without checking anything out', () => {
  const dir=mkdtempSync(join(tmpdir(),'gate-log-'));
  try {
    execFileSync('git',['init','-q','-b','main',dir]);
    const data = s => 'data ' + Buffer.byteLength(s) + '\n' + s + '\n';
    const change = (i,path,text) => 'commit refs/heads/main\nmark :' + i + '\ncommitter A <a> 179642880' + i +
      ' +0000\n' + data(i===1 ? one : ok) + (i===1 ? '' : 'from :' + (i-1) + '\n') +
      'M 100644 inline ' + path + '\n' + data(text);
    execFileSync('git',['-C',dir,'fast-import','--quiet'],{input:
      change(1,'DEVELOPMENT.md','old') + change(2,'DEVELOPMENT.md','A new diff-only check runs once over existing tracked files') +
      change(3,'tools/checks/a.mjs','hidden-data')});
    const commits=readCommits(dir,0);
    const x=history({'house-style':dir,Agora:dir},commits[1].hash);
    assert.equal(x.gates.baseline.reports,2);
    assert.equal(x.samples.Agora.lifted.adopted,commits[1].hash.slice(0,10));
    assert.deepEqual(x.samples.Agora.lifted.next,[commits[2].hash.slice(0,10)]);
    assert.doesNotMatch(JSON.stringify(x),/hidden-data|DEVELOPMENT|diff-only/);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
