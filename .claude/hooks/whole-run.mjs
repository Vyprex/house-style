// Holds the owner's rule that a whole fault run is theirs to start (LESSONS.md, 2026-11-24 and
// 2026-11-25: two started on § Now's word alone, hours each, both stopped by the owner). House-
// style's own: .claude/settings.json runs it before each Bash or PowerShell command. A command
// that starts a whole run (faults.mjs or faults-detached.mjs with --whole, by node or
// Start-Process) is refused unless the owner's latest message names a whole run itself and does
// not turn it down: an answer of "sure" to a question about one is not enough, the owner's words
// are ("start the whole run"). Refused: decision "deny" with what to do instead. A whole run's
// command whose transcript cannot be read is refused too; input that is not a command: silent.
import { readFileSync } from 'node:fs';

const WHOLE = /faults(?:-detached)?\.mjs\b[^\n]*--whole\b/;
const ASKED = /\bwhole(?:[- ]fault)? runs?\b|--whole\b/i;
const TURNED_DOWN = /\b(?:no|not|don't|dont|do not|never|without|cancel|stop|skip|instead of)\b[^.?!\n]{0,40}(?:\bwhole(?:[- ]fault)? runs?\b|--whole\b)/i;

const textOf = c => typeof c === 'string' ? c : Array.isArray(c) ? c.map(b => b?.type === 'text' ? b.text : '').join('\n') : '';

/** The owner's latest message: a person's, not a notification's, a tool's result or Claude Code's own. */
function ownersLast(entries) {
    for (let i = entries.length - 1; i >= 0; i--) {
        const o = entries[i], c = o.message?.content;
        if (o.type !== 'user' || o.isMeta || o.isSidechain) continue;
        if (Array.isArray(c) && c.some(b => b?.type === 'tool_result')) continue;
        if (o.origin && o.origin.kind !== 'human') continue;
        const text = textOf(c);
        if (/^\s*<(?:task-notification|local-command-|command-name|system-reminder)/.test(text)) continue;
        return text;
    }
    return '';
}

let input = '';
process.stdin.on('data', d => (input += d));
process.stdin.on('end', () => {
    let command;
    try { command = JSON.parse(input).tool_input?.command; } catch { return; }
    if (typeof command !== 'string' || !WHOLE.test(command)) return;
    let said = '';
    try {
        const entries = [];
        for (const line of readFileSync(JSON.parse(input).transcript_path, 'utf8').split('\n')) {
            try { if (line.trim()) entries.push(JSON.parse(line)); } catch { /* a line cut mid-write */ }
        }
        said = ownersLast(entries);
    } catch {
        // no transcript: the owner's word cannot be read, so it is not there
    }
    if (ASKED.test(said) && !TURNED_DOWN.test(said)) return;
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny',
        permissionDecisionReason: "A whole fault run is the owner's to start (LESSONS.md, 2026-11-24 and 11-25), and their latest message does not ask for one. Put it to them instead: how many faults, about how long, and when the last whole run ran; it starts once their own words ask for a whole run." } }) + '\n');
});
