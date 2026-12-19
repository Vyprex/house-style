// Runs the review's turns one after another, so the owner need not type `go` between two that ask
// nothing (the owner, 12-19). Started by the owner, in a terminal of its own; Ctrl+C ends it.
// Checked by relay.test.mjs. For this review only: it goes when the review closes.
//   node reviews/whole-2026-12-17/scripts/relay.mjs [--max <turns>] [--dry]
//   --max  how many turns at most (4 if not given)   --dry  says what would start, starts nothing
//
// STATE.md's one `**Relay:**` line says what is next, and every turn rewrites it:
//   **Relay:** turn 3, codex            `claude`, `agy` or `codex` gets `go`
//   **Relay:** stop, <why>              the owner is needed
// It stops on anything else too: no such line or two, a line the turn left as it was, work not
// committed or not pushed, a CLI that ended in an error. Each CLI runs in the mode
// that reviews risky actions, never the one that skips the asking; what is refused there stays
// undone, and the turn says so in its stop.
//
// The terminal shows each turn's start, how long it has run and its last message. All a CLI prints is
// kept in the device's temporary folder, house-relay/, never in the repository (rule 4).
import { execFileSync, spawn } from 'node:child_process';
import { closeSync, mkdirSync, openSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const STATE = 'reviews/whole-2026-12-17/STATE.md';

// Said to every session, not left for it to find: a turn that forgets the line ends the relay.
export const GO = `go (house-style's review, ${STATE}. The relay started this turn, so the owner cannot `
  + 'answer until it ends. Questions are welcome: never guess at what is the owner\'s to decide. Finish what '
  + 'does not rest on the answer, or stop at once if the whole turn does, and write the question in full '
  + 'under **Next**. Before your last commit rewrite the **Relay:** line of STATE.md as *Every turn, last* '
  + 'there says: the next turn, or stop and the question in short. If in doubt whether to stop, stop. Then '
  + 'commit and push, and leave nothing uncommitted. End with a short message: what was done, and what you '
  + 'decided without the owner, even if nothing.)';

export const CLIS = {
  claude: ['-p', GO, '--model', 'claude-opus-5-5', '--effort', 'high', '--permission-mode', 'auto'],
  agy: ['-p', GO, '--effort', 'high', '--mode', 'auto'],
  codex: ['exec', '--approve-for-me', GO],
};

/** What the state file says is next: { line, cli } or { stop }. */
export function next(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.startsWith('**Relay:**'));
  if (lines.length !== 1) return { stop: `STATE.md has ${lines.length} Relay lines, not one` };
  const line = lines[0].slice('**Relay:**'.length).trim();
  const turn = /^turn \d+(?: part \d+)?, (claude|agy|codex)$/.exec(line);
  if (turn) return { line, cli: turn[1] };
  return { stop: /^stop\b/.test(line) ? line : `the Relay line is not understood: ${line}` };
}

/** Why no turn may start from this clone, or null. */
export function notReady(root) {
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim();
  if (git('branch', '--show-current') !== 'main') return 'the clone is not on main';
  if (git('status', '--porcelain')) return 'work is left uncommitted';
  git('fetch', '-q', 'origin');
  if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main')) return 'main and origin/main differ';
  return null;
}

/** Runs turns until something says stop; gives back how many ran and why it stopped. */
export async function relay({ root, max, launch, say = console.log }) {
  for (let ran = 0, last = null; ; ran++) {
    const why = notReady(root);
    if (why) return { ran, why };
    const now = next(readFileSync(join(root, STATE), 'utf8'));
    if (now.stop) return { ran, why: now.stop };
    if (last === now.line) return { ran, why: `the turn left the Relay line as it was: ${now.line}` };
    if (ran === max) return { ran, why: `${max} turns ran, the most asked for; next is ${now.line}` };
    last = now.line;
    say(`\n[relay] ${new Date().toTimeString().slice(0, 5)} ${now.line}`);
    const code = await launch(now.cli);
    if (code !== 0) return { ran: ran + 1, why: `${now.cli} ended with ${code}` };
  }
}

const lastLines = (file, n) => readFileSync(file, 'utf8').trimEnd().split(/\r?\n/).slice(-n).join('\n');

/** Runs a command in the clone, wherever the relay was started, and gives back how it ended. */
export function start(root, command, args, { logs = join(tmpdir(), 'house-relay'), say = console.log } = {}) {
  mkdirSync(logs, { recursive: true });
  const log = join(logs, `${new Date().toISOString().replace(/\D/g, '').slice(0, 17)}-${command.replace(/\W+/g, '_').slice(-20)}`);
  // Files, not pipes: a server the CLI leaves running would hold a pipe open after it has ended.
  const out = openSync(`${log}.out`, 'w');
  const err = openSync(`${log}.log`, 'w');
  const began = Date.now();
  say(`[relay] everything it prints: ${log}.log`);
  const clock = process.stdout.isTTY && setInterval(() => {
    process.stdout.write(`\r[relay] working, ${Math.floor((Date.now() - began) / 60e3)} min `);
  }, 20e3);
  return new Promise((done) => {
    let over = false;
    const end = (how) => {
      if (over) return;
      over = true;
      clearInterval(clock);
      closeSync(out);
      closeSync(err);
      const message = lastLines(`${log}.out`, 60);
      if (message) say(`\n${message}`);
      if (how !== 0) say(`\n[relay] its last lines:\n${lastLines(`${log}.log`, 15)}`);
      done(how);
    };
    const child = spawn(command, args, { cwd: root, stdio: ['ignore', out, err] });
    child.on('error', (e) => end(e.code ?? 'an error'));
    child.on('exit', (code, signal) => end(code ?? signal));
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), '../../../..');
  const args = process.argv.slice(2);
  const dry = args.includes('--dry');
  const at = args.indexOf('--max');
  const max = at < 0 ? 4 : Number(args[at + 1]);
  const known = args.every((a, i) => a === '--dry' || a === '--max' || (at >= 0 && i === at + 1));
  if (!known || !Number.isInteger(max) || max < 1) {
    console.error('usage: relay.mjs [--max <turns, 1 or more>] [--dry]');
    process.exit(2);
  }
  if (dry) {
    const why = notReady(root);
    const now = next(readFileSync(join(root, STATE), 'utf8'));
    console.log(why || now.stop ? `[relay] would not start: ${why ?? now.stop}`
      : `[relay] would start ${now.line}, in ${root}: ${now.cli} ${CLIS[now.cli].join(' ')}`);
  } else {
    const { ran, why } = await relay({ root, max, launch: (cli) => start(root, cli, CLIS[cli]) });
    console.log(`\n\x07[relay] stopped after ${ran} turn(s): ${why}`);
  }
}
