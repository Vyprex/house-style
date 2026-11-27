// Holds the owner's rule for a fault run (CLAUDE.md, "A fault run is told by its numbers") at the
// end of each turn, as a rule held only in words slipped (LESSONS.md, 2026-11-20). House-style's
// own: .claude/settings.json runs it on Stop. In the turn just ended (from the owner's or a
// notification's message on):
//   - a fault run started (a command running faults.mjs or faults-detached.mjs, with node or
//     Start-Process, or a *-faults.sh with bash; not --list, --planted or --proof, which plant
//     nothing or prove the tool; and not refused, nor with no faults to plant): the session's
//     words say how many faults and about how long ("19 faults", "about 20 minutes", "about
//     20–25 minutes", "about a minute");
//   - a fault run's closing line read, a whole line as the tool prints it (faults.mjs's "…; all as
//     they should be (840 s, 1 at once)", a script's "n ran, n caught, n missed"), not its header
//     ("the last whole run: …") nor its record of one: the turn's words, before a second read of
//     the same log as well as after it, give that run's own figures for how many ran and how
//     many were caught, and how many missed; never "all caught" alone.
// The words are the transcript's and the last text Stop gives (last_assistant_message), which
// the transcript may not hold yet when Stop runs; read without emphasis, code marks and thousands
// commas. Why so: LESSONS.md, 2026-11-27 (104 of 129 send-backs were false).
// What is missing stops the turn's end once, with what to say (decision "block"); a turn already
// sent back by it (stop_hook_active) ends. Anything wrong (no input, no transcript): silent, exit 0.
import { readFileSync } from 'node:fs';

const START = /\bnode\s+["']?(?:[^\s"']*[/\\])?faults(?:-detached)?\.mjs|\bbash\s+["']?(?:[^\s"']*[/\\])?[\w-]+-faults\.sh|Start-Process\b[^\n]*faults(?:-detached)?\.mjs/;
const ONLY_ASKED = /--(?:list|planted|proof)\b/;
const REFUSED = /^(?:not run|not started): |^no faults to plant$/m;
// A closing line is a whole line, as the tool prints it: faults.mjs's ends on its time and how
// many at once, which its header ("the last whole run: …") and its record of one do not; a
// script's is the line alone, not prose wrapped to begin with its words. In a command's output
// it starts its line. Only in the turn's opening, a Monitor's event, does it start after
// "<event>" (after "</summary>", on its line or the next): an "<event>" in a command's output is
// a printout of old events, a transcript's or a log's (LESSONS.md, 2026-11-27).
const FAULTS_END = String.raw`\d+ (?:caught|missed|not caught|did not run|not planted)\b[^\n]*; (?:all as they should be|\d+ not as they should be) \(\d+ s, \d+ at once\)`;
const SCRIPT_END = String.raw`\d+ ran, \d+ caught, \d+ missed(?:\r?$|<\/event>)`;
const closing = at => new RegExp(`${at}(?:${FAULTS_END}|${SCRIPT_END})`, 'gm');
const IN_OUTPUT = closing('^'), IN_EVENT = closing('(?:^|<event>)');
const COUNT = /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (?:\w+ ){0,2}faults?\b/i;
const FIGURE = String.raw`(?:\d+(?:[.,]\d+)?½?|½|an?|half an?|a few|a couple of)`;
const TIME = new RegExp(String.raw`(?:\babout|\baround|\broughly|\bunder|\bover|\bnearly|\balmost|~)\s*${FIGURE}(?:\s*(?:–|-|to|or)\s*${FIGURE})?\s*(?:s|secs?|seconds?|mins?|minutes?|h|hrs?|hours?)\b`, 'i');
const MISSED = /\b\d+ (?:were |was )?missed\b/i;
// How many ran and how many were caught, as said: the figure is the closing line's own.
const ranSaid = n => new RegExp(String.raw`\b${n} (?:\w+ ){0,3}ran\b|\bran ${n}\b`, 'i');
const caughtSaid = n => new RegExp(String.raw`\b${n} (?:\w+ ){0,2}caught\b`, 'i');

const textOf = c => typeof c === 'string' ? c : Array.isArray(c) ? c.map(b => b?.type === 'text' ? b.text : '').join('\n') : '';
/** The turn's words as they are tested: no emphasis or code marks, no thousands commas. */
const plain = s => s.replace(/[*`]/g, '').replace(/(\d),(?=\d{3}\b)/g, '$1');

/** A closing line's figures: how many ran (every verdict together) and how many were caught. */
function figures(line) {
    const script = line.match(/(\d+) ran, (\d+) caught/);
    if (script) return { ran: +script[1], caught: +script[2] };
    const counts = [...line.split(';')[0].matchAll(/(\d+) (caught|missed|not caught|did not run|not planted)/g)];
    return { ran: counts.reduce((sum, m) => sum + +m[1], 0), caught: +(counts.find(m => m[2] === 'caught')?.[1] ?? 0) };
}

/** What the turn that ends at the transcript's last line leaves unsaid, as one line each; `last`
 *  is the turn's last text as Stop gives it, which the transcript may not hold yet. */
function unsaid(entries, last) {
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
                if (b?.type === 'text') said.push(b.text);
                if (b?.type === 'tool_use' && typeof b.input?.command === 'string') calls.set(b.id, b.input.command);
            }
        }
        if (o.type === 'user' && Array.isArray(c)) {
            for (const b of c) if (b?.type === 'tool_result') results.push({ id: b.tool_use_id, text: textOf(b.content) });
        }
    });
    if (typeof last === 'string' && last.trim() && !said.some(s => s.trim() === last.trim())) said.push(last);
    const out = [];
    const started = [...calls].some(([id, command]) => START.test(command) && !ONLY_ASKED.test(command)
        && !results.some(r => r.id === id && REFUSED.test(r.text)));
    const words = plain(said.join('\n'));
    if (started && !(COUNT.test(words) && TIME.test(words))) {
        out.push('a fault run was started: say how many faults it runs and about how long that takes ("19 faults, about 20 minutes"), from the rule of thumb in CLAUDE.md');
    }
    // Each run whose closing line the turn read has its own figures said somewhere in the turn.
    const closings = [[opening, IN_EVENT], ...results.map(r => [r.text, IN_OUTPUT])].flatMap(([t, read]) => [...t.matchAll(read)].map(m => m[0]));
    if (closings.some(line => { const f = figures(line); return !(ranSaid(f.ran).test(words) && caughtSaid(f.caught).test(words) && MISSED.test(words)); })) {
        out.push('a fault run ended: say how many faults ran, how many were caught and how many missed ("19 ran, 19 caught, 0 missed"), never "all caught" alone');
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
        const missing = unsaid(entries, hook.last_assistant_message);
        if (missing.length) process.stdout.write(JSON.stringify({ decision: 'block', reason: `The owner's rule for a fault run (CLAUDE.md): ${missing.join('; and ')}.` }) + '\n');
    } catch {
        // silent: see the header
    }
});
