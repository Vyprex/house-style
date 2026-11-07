// Tells the session, with each message of the owner's, how large its context has grown, once
// that matters for a handover (rule 11 of CLAUDE.md): a session cannot see its own size, and
// sessions told only "hand over past 200k" ran on far past it. Its output is added to the
// session's context (.claude/settings.json runs it on UserPromptSubmit).
//   - Silent until the context has grown HOUSE_CONTEXT_GROWN (50,000) past what the session
//     opened with: below that a handover sheds too little to pay for itself.
//   - Then one line: the size, and to hand over at this stopping point if the next step is a new
//     subject; past HOUSE_CONTEXT_MAX (150,000), to hand over at this stopping point whatever it is.
//   - The sizes come from the transcript Claude Code names in the hook's input: the first and the
//     last call's input, cache written and cache read, as the status line counts them.
//   - Anything wrong (no input, no transcript, nothing parsable): silent, and exit 0 always, as
//     a hook that fails on UserPromptSubmit would stop the owner's message.
// Shared, word for word, by every project: a copy lives at .claude/hooks/context.mjs.
import { closeSync, openSync, readSync, fstatSync } from 'node:fs';

const GROWN = Number(process.env.HOUSE_CONTEXT_GROWN) || 50000;
const MAX = Number(process.env.HOUSE_CONTEXT_MAX) || 150000;

// The call sizes in a piece of the transcript, in order; a line cut at the piece's edge is skipped.
function sizes(text) {
  const out = [];
  for (const line of text.split('\n')) {
    if (!line.includes('"usage"')) continue;
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    const u = o.message?.usage;
    if (o.type !== 'assistant' || o.isSidechain || !u) continue;
    const n = (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
    if (n > 0) out.push(n);
  }
  return out;
}

function read(fd, from, length) {
  const buf = Buffer.alloc(length);
  const n = readSync(fd, buf, 0, length, from);
  return buf.toString('utf8', 0, n);
}

let input = '';
process.stdin.on('data', (d) => (input += d));
process.stdin.on('end', () => {
  try {
    const path = JSON.parse(input).transcript_path;
    if (!path) return;
    const fd = openSync(path, 'r');
    try {
      const size = fstatSync(fd).size;
      const piece = 1 << 20;
      // The opening is near the start and the size now near the end; a transcript of more than
      // two pieces is read at both ends, and whole when an end holds no call.
      let first = sizes(read(fd, 0, Math.min(size, piece)))[0];
      let last = size > piece ? sizes(read(fd, size - piece, piece)).at(-1) : sizes(read(fd, 0, size)).at(-1);
      if (first === undefined || last === undefined) {
        const all = sizes(read(fd, 0, size));
        first = all[0];
        last = all.at(-1);
      }
      if (first === undefined || last === undefined || last - first < GROWN) return;
      const k = (n) => `${Math.round(n / 1000)}k`;
      const what = last >= MAX
        ? `past ${k(MAX)}, so hand over at this stopping point, whatever the next step is (rule 11)`
        : `hand over at this stopping point if the next step is a new subject (rule 11)`;
      process.stdout.write(`Context ${k(last)} (opened at ${k(first)}): ${what}.\n`);
    } finally {
      closeSync(fd);
    }
  } catch {
    // silent: see the header
  }
});
