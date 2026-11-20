// Holds the owner's rule for a fault run (CLAUDE.md, "A fault run is told by its numbers") at the
// end of each turn, as a rule held only in words slipped (LESSONS.md, 2026-11-20). House-style's
// own: .claude/settings.json runs it on Stop. In the turn just ended (from the owner's or a
// notification's message on):
//   - a fault run started (a command running faults.mjs or faults-detached.mjs, with node or
//     Start-Process, or a *-faults.sh with bash; not --list, --planted or --proof, which plant
//     nothing or prove the tool; and not refused): the session's words say how many faults and
//     about how long ("19 faults", "about 20 minutes");
//   - a fault run's closing line read (faults.mjs's "…; all as they should be" or "…; n not as they
//     should be", a script's "n ran, n caught, n missed"): the words after it say how many ran,
//     how many were caught and how many missed, never "all caught" alone.
// What is missing stops the turn's end once, with what to say (decision "block"); a turn already
// sent back by it (stop_hook_active) ends. Anything wrong (no input, no transcript): silent, exit 0.
import { readFileSync } from 'node:fs';

const START = /\bnode\s+["']?(?:[^\s"']*[/\\])?faults(?:-detached)?\.mjs|\bbash\s+["']?(?:[^\s"']*[/\\])?[\w-]+-faults\.sh|Start-Process\b[^\n]*faults(?:-detached)?\.mjs/;
const ONLY_ASKED = /--(?:list|planted|proof)\b/;
const REFUSED = /^(?:not run|not started): /m;
const CLOSING = /\b\d+ (?:caught|missed|not caught|did not run|not planted)\b[^\n]*; (?:all as they should be|\d+ not as they should be)|^\d+ ran, \d+ caught, \d+ missed\b/m;
const COUNT = /\b\d+ (?:\w+ ){0,2}faults?\b/i;
const TIME = /(?:\babout|\baround|\broughly|~)\s*\d+(?:[.,]\d+)?\s*(?:s|secs?|seconds?|mins?|minutes?|h|hrs?|hours?)\b/i;
const RAN = /\b\d+ (?:\w+ ){0,3}ran\b|\bran \d+\b|\b\d+ (?:\w+ ){0,2}run\b/i;
const CAUGHT = /\b\d+ caught\b/i;
const MISSED = /\b\d+ missed\b/i;

const textOf = c => typeof c === 'string' ? c : Array.isArray(c) ? c.map(b => b?.type === 'text' ? b.text : '').join('\n') : '';

/** What the turn that ends at the transcript's last line leaves unsaid, as one line each. */
function unsaid(entries) {
    // The turn opens at the last message of the owner's or a notification's: a user line holding no tool result.
    let from = 0;
    entries.forEach((o, i) => {
        const c = o.message?.content;
        if (o.type === 'user' && !o.isMeta && !o.isSidechain && (typeof c === 'string' || (Array.isArray(c) && !c.some(b => b?.type === 'tool_result')))) from = i;
    });
    const said = [], calls = new Map(), results = [];
    let opening = '';
    entries.slice(from).forEach((o, k) => {
        if (o.isSidechain) return;
        const c = o.message?.content;
        if (k === 0) { opening = textOf(c); return; }
        if (o.type === 'assistant' && Array.isArray(c)) {
            for (const b of c) {
                if (b?.type === 'text') said.push({ at: k, text: b.text });
                if (b?.type === 'tool_use' && typeof b.input?.command === 'string') calls.set(b.id, b.input.command);
            }
        }
        if (o.type === 'user' && Array.isArray(c)) {
            for (const b of c) if (b?.type === 'tool_result') results.push({ at: k, id: b.tool_use_id, text: textOf(b.content) });
        }
    });
    const out = [];
    const started = [...calls].some(([id, command]) => START.test(command) && !ONLY_ASKED.test(command)
        && !results.some(r => r.id === id && REFUSED.test(r.text)));
    const words = said.map(s => s.text).join('\n');
    if (started && !(COUNT.test(words) && TIME.test(words))) {
        out.push('a fault run was started: say how many faults it runs and about how long that takes ("19 faults, about 20 minutes"), from the rule of thumb in CLAUDE.md');
    }
    const closed = results.filter(r => CLOSING.test(r.text)).map(r => r.at).concat(CLOSING.test(opening) ? [0] : []);
    if (closed.length) {
        const after = said.filter(s => s.at > Math.max(...closed)).map(s => s.text).join('\n');
        if (!(RAN.test(after) && CAUGHT.test(after) && MISSED.test(after))) {
            out.push('a fault run ended: say how many faults ran, how many were caught and how many missed ("19 ran, 19 caught, 0 missed"), never "all caught" alone');
        }
    }
    return out;
}

let input = '';
process.stdin.on('data', d => (input += d));
process.stdin.on('end', () => {
    try {
        const hook = JSON.parse(input);
        if (hook.stop_hook_active || !hook.transcript_path) return;
        const entries = [];
        for (const line of readFileSync(hook.transcript_path, 'utf8').split('\n')) {
            try { if (line.trim()) entries.push(JSON.parse(line)); } catch { /* a line cut mid-write */ }
        }
        const missing = unsaid(entries);
        if (missing.length) process.stdout.write(JSON.stringify({ decision: 'block', reason: `The owner's rule for a fault run (CLAUDE.md): ${missing.join('; and ')}.` }) + '\n');
    } catch {
        // silent: see the header
    }
});
