import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { CLIS, GO, next, relay, start } from './relay.mjs';

// Each test has its own clone and origin, and turns that are functions: no CLI is ever started.
const top = mkdtempSync(join(tmpdir(), 'relay-'));
after(() => rmSync(top, { recursive: true, force: true }));
let made = 0;

function clone(line) {
  const root = join(top, `c${++made}`);
  const origin = `${root}.git`;
  const git = (...args) => execFileSync('git', ['-C', root, '-c', 'user.name=A', '-c', 'user.email=a',
    '-c', 'core.hooksPath=none', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  mkdirSync(join(root, 'reviews/whole-2026-12-17'), { recursive: true });
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', origin]);
  execFileSync('git', ['init', '-q', '-b', 'main', root]);
  const write = (l) => writeFileSync(join(root, 'reviews/whole-2026-12-17/STATE.md'), `# S\r\n\r\n${l}\r\n`);
  const commit = () => { git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', 'turn'); };
  const push = () => git('push', '-q', 'origin', 'main');
  git('remote', 'add', 'origin', origin);
  write(line); commit(); push();
  return { root, write, commit, push, git };
}

/** Runs the relay with one function for each turn; started lists the CLIs it asked for. */
async function run(c, turns, max = 9) {
  const started = [];
  const end = await relay({
    root: c.root, max, say: () => {},
    launch: async (cli) => {
      started.push(cli);
      assert.ok(turns.length, `a turn too many was started: ${cli}`);
      return (await turns.shift()()) ?? 0;
    },
  });
  return { ...end, started };
}
const turn = (c, line) => () => { c.write(line); c.commit(); c.push(); };

test('turns follow each other until one says stop, with its reason told', async () => {
  const c = clone('**Relay:** turn 3, codex');
  const r = await run(c, [turn(c, '**Relay:** turn 4, claude'), turn(c, '**Relay:** turn 4 part 2, claude'),
    turn(c, '**Relay:** stop, a question for the owner')]);
  assert.deepEqual(r.started, ['codex', 'claude', 'claude']);
  assert.equal(r.ran, 3);
  assert.match(r.why, /a question for the owner/);
});

test('a line that is missing, doubled or unclear stops it', () => {
  assert.match(next('# S\n').stop, /0 Relay lines/);
  assert.match(next('**Relay:** turn 3, codex\n**Relay:** turn 4, claude\n').stop, /2 Relay lines/);
  for (const l of ['turn 3, neon', 'turn 3, codex?', 'codex', '', 'turn 3, codex, ask the owner first']) {
    assert.match(next(`**Relay:** ${l}\n`).stop, /not understood/, l);
  }
  assert.equal(next('**Relay:** turn 3, codex\r\n').cli, 'codex');
});

test('nothing starts on uncommitted work, unpushed work or another branch', async () => {
  const dirty = clone('**Relay:** turn 3, codex');
  writeFileSync(join(dirty.root, 'left.md'), 'x');
  assert.match((await run(dirty, [])).why, /uncommitted/);
  const ahead = clone('**Relay:** turn 3, codex');
  ahead.commit();
  assert.match((await run(ahead, [])).why, /differ/);
  const branch = clone('**Relay:** turn 3, codex');
  branch.git('switch', '-q', '-c', 'other');
  assert.match((await run(branch, [])).why, /not on main/);
});

test('work pushed from the other device stops it', async () => {
  const c = clone('**Relay:** turn 3, codex');
  c.commit(); c.push(); c.git('reset', '-q', '--hard', 'HEAD~1'); c.git('update-ref', '-d', 'refs/remotes/origin/main');
  assert.match((await run(c, [])).why, /differ/);
});

test('a turn that leaves its work uncommitted or unpushed is the last', async () => {
  const c = clone('**Relay:** turn 3, codex');
  assert.match((await run(c, [() => c.write('**Relay:** turn 4, claude')])).why, /uncommitted/);
  const d = clone('**Relay:** turn 3, codex');
  assert.match((await run(d, [() => { d.write('**Relay:** turn 4, claude'); d.commit(); }])).why, /differ/);
});

test('a turn that leaves the line as it was is never started again', async () => {
  const c = clone('**Relay:** turn 3, codex');
  const r = await run(c, [() => { c.commit(); c.push(); }]);
  assert.deepEqual(r.started, ['codex']);
  assert.match(r.why, /as it was/);
});

test('a CLI that ends in an error is the last, whatever it wrote', async () => {
  const c = clone('**Relay:** turn 3, codex');
  const r = await run(c, [() => { turn(c, '**Relay:** turn 4, claude')(); return 1; }]);
  assert.deepEqual(r.started, ['codex']);
  assert.match(r.why, /codex ended with 1/);
});

test('it stops at the most turns asked for, and names the next', async () => {
  const c = clone('**Relay:** turn 3, codex');
  const r = await run(c, [turn(c, '**Relay:** turn 4, claude')], 1);
  assert.equal(r.ran, 1);
  assert.match(r.why, /next is turn 4, claude/);
});

test('a command runs in the clone, not where the relay was started, and its ending is told', async () => {
  const c = clone('**Relay:** turn 3, codex');
  assert.notEqual(process.cwd(), c.root);
  const inClone = "process.exit(require('fs').existsSync('reviews/whole-2026-12-17/STATE.md') "
    + `&& require('path').basename(process.cwd()) === '${basename(c.root)}' ? 0 : 9)`;
  const quiet = { logs: join(top, 'logs-a'), say: () => {} };
  assert.equal(await start(c.root, process.execPath, ['-e', inClone], quiet), 0);
  assert.equal(await start(c.root, process.execPath, ['-e', 'process.exit(7)'], quiet), 7);
  assert.equal(await start(c.root, 'no-such-cli', [], quiet), 'ENOENT');
});

test('the terminal gets the last message, the log the steps, and a failure its last lines', async () => {
  const c = clone('**Relay:** turn 3, codex');
  const shown = async (logs, code) => {
    const said = [];
    await start(c.root, process.execPath, ['-e', code], { logs: join(top, logs), say: (s) => said.push(s) });
    return said.join('\n');
  };
  const steps = "for (let i = 1; i < 41; i++) console.error('step ' + i + '.'); console.log('the last message');";
  const good = await shown('logs-b', steps);
  assert.match(good, /the last message/);
  assert.doesNotMatch(good, /step/);
  const log = readdirSync(join(top, 'logs-b')).find((f) => f.endsWith('.log'));
  assert.match(readFileSync(join(top, 'logs-b', log), 'utf8'), /step 1\.[\s\S]*step 40\./);
  const bad = await shown('logs-c', `${steps} process.exitCode = 1;`);
  assert.match(bad, /step 40\./);
  assert.doesNotMatch(bad, /step 25\./);
});

test('every CLI is told of the Relay line, in one argument', () => {
  assert.match(GO, /^go /);
  assert.match(GO, /\*\*Relay:\*\* line/);
  assert.match(GO, /Questions are welcome/);
  for (const [cli, args] of Object.entries(CLIS)) assert.equal(args.filter((a) => a === GO).length, 1, cli);
});

test('no CLI is started in a mode that skips the asking', () => {
  for (const [cli, args] of Object.entries(CLIS)) {
    assert.doesNotMatch(args.join(' '), /dangerous|bypass|skip|full-access|yolo/i, cli);
  }
  assert.ok(CLIS.claude.includes('auto') && CLIS.agy.includes('auto') && CLIS.codex.includes('--approve-for-me'));
});
