#!/usr/bin/env bash
# The fault-run hook's checks (.claude/hooks/fault-run.mjs): tests/tooling.sh runs them in its
# run, and tests/fault-run-faults.sh alone, which plants each fault in a copy of the hook.
# Transcripts written here as Claude Code writes them, one JSON object a line; the hook gets
# their path in its input as Claude Code gives it on Stop. FAULT_RUN_HOOK points at another copy
# of the hook, to see these checks fail on a planted fault.
# Usage: bash tests/fault-run.sh. Exit status 1 when any check fails.

alone=
if [ "${BASH_SOURCE[0]}" = "$0" ]; then   # run alone, not from tests/tooling.sh
  alone=1
  here="$(cd "$(dirname "$0")/.." && pwd)"
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  failures=0
  pass()  { echo "ok    $1"; }
  fail()  { echo "FAIL  $1"; failures=$((failures + 1)); }
fi

fr_hook="${FAULT_RUN_HOOK:-$here/.claude/hooks/fault-run.mjs}"
fr_path() { cygpath -m "$1" 2> /dev/null || printf '%s' "$1"; }
# The lines of a turn. Texts are JSON string bodies: \n is a new line.
owner()  { printf '{"type":"user","message":{"role":"user","content":"%s"}}\n' "${1:-go on}"; }
words()  { printf '{"type":"assistant","isSidechain":false,"message":{"role":"assistant","content":[{"type":"text","text":"%s"}]}}\n' "$1"; }
runs()   { printf '{"type":"assistant","isSidechain":false,"message":{"role":"assistant","content":[{"type":"tool_use","id":"%s","name":"%s","input":{"command":"%s"}}]}}\n' "$1" "${3:-Bash}" "$2"; }
answer() { printf '{"type":"user","message":{"role":"user","content":[{"tool_use_id":"%s","type":"tool_result","content":"%s"}]}}\n' "$1" "$2"; }
gate='node kit/web/test/faults.mjs --changed --at-once 1'
closing='as it should caught  bar gap (31 s)\n\n19 caught; all as they should be (840 s, 1 at once)'
fr_t="$tmp/fault-run.jsonl"
fr_ask() {   # runs the hook on the transcript at $fr_t, its output in $out and its exit status in $code
  out="$(printf '{"transcript_path":"%s"%s}' "$(fr_path "$fr_t")" "${1:+,$1}" | node "$(fr_path "$fr_hook")" 2>&1)"; code=$?
}
silent() { if [ "$code" = 0 ] && [ -z "$out" ]; then pass "$1"; else fail "$1"; printf '%s\n' "$out" | sed 's/^/      said: /'; fi; }
asks()   { if [ "$code" = 0 ] && printf '%s\n' "$out" | grep -q '"decision":"block"' && printf '%s\n' "$out" | grep -qE "$2"; then pass "$1"; else fail "$1"; printf '%s\n' "$out" | sed 's/^/      said: /'; fi; }
start='how many faults it runs and about how long'
report='how many faults ran, how many were caught and how many missed'

{ owner; runs a 'git status'; answer a 'clean'; words 'Done.'; } > "$fr_t"; fr_ask
silent "fault-run: a turn with no fault run says nothing"
{ owner; runs a "$gate"; answer a 'clean     list-options'; words 'The gate is running.'; } > "$fr_t"; fr_ask
asks "fault-run: a run started with no count or time" "$start"
{ owner; words 'The gate: 19 faults, about 20 minutes one at a time.'; runs a "$gate"; answer a 'clean     list-options'; } > "$fr_t"; fr_ask
silent "fault-run: ... and with both, said before it"
{ owner; words 'The gate runs 19 faults.'; runs a "$gate"; answer a 'clean     list-options'; } > "$fr_t"; fr_ask
asks "fault-run: ... with the count but no time" "$start"
{ owner; words 'The gate runs about 20 minutes.'; runs a "$gate"; answer a 'clean     list-options'; } > "$fr_t"; fr_ask
asks "fault-run: ... with the time but no count" "$start"
{ owner; runs a 'Start-Process node -ArgumentList kit/web/test/faults.mjs,--changed -RedirectStandardOutput gate.log' PowerShell; answer a '4120'; words 'Started.'; } > "$fr_t"; fr_ask
asks "fault-run: a run started detached by Start-Process" "$start"
{ owner; runs a 'bash tests/context-faults.sh'; answer a 'caught  x'; words 'Running.'; } > "$fr_t"; fr_ask
asks "fault-run: a *-faults.sh run" "$start"
{ owner; runs a 'node kit/web/test/faults.mjs --changed --list'; answer a '19 faults'; words 'Listed.'; } > "$fr_t"; fr_ask
silent "fault-run: --list runs nothing"
{ owner; runs a 'node kit/web/test/faults.mjs --proof'; answer a '3 proved; all as they should be (2 s, 1 at once)'; words 'Proved.'; } > "$fr_t"; fr_ask
silent "fault-run: --proof proves the tool"
{ owner; runs a 'grep -n wholeRunDue kit/web/test/faults.mjs'; answer a '1190:function'; words 'Found.'; } > "$fr_t"; fr_ask
silent "fault-run: a command that only reads the file"
{ owner; runs a 'node tools/faults-detached.mjs'; answer a 'not started: not run: no fault named'; words 'Refused.'; } > "$fr_t"; fr_ask
silent "fault-run: a run the tool refused"
{ owner; runs a "$gate"; answer a 'clean'; owner 'and now?'; words 'Still going.'; } > "$fr_t"; fr_ask
silent "fault-run: a run started in an earlier turn"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'All caught.'; } > "$fr_t"; fr_ask
asks "fault-run: a run's end told as all caught" "$report"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Gate: 19 ran, 19 caught, 0 missed (840 s).'; } > "$fr_t"; fr_ask
silent "fault-run: ... and with its numbers"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Gate: 19 caught, 0 missed.'; } > "$fr_t"; fr_ask
asks "fault-run: ... with no count of how many ran" "$report"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Gate: 19 ran, 19 caught.'; } > "$fr_t"; fr_ask
asks "fault-run: ... with none missed left unsaid" "$report"
{ owner; words 'Last time 19 ran, 19 caught, 0 missed.'; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Done.'; } > "$fr_t"; fr_ask
asks "fault-run: ... the numbers said only before the end was read" "$report"
{ owner; runs a 'cat run.txt'; answer a 'caught  a\n7 ran, 7 caught, 0 missed'; words 'Every fault caught.'; } > "$fr_t"; fr_ask
asks "fault-run: a script's closing line" "$report"
{ owner '<task-notification>gate.log: 19 caught; all as they should be (840 s, 1 at once)</task-notification>'; words 'The gate ended.'; } > "$fr_t"; fr_ask
asks "fault-run: a closing line in the notification that opens the turn" "$report"
{ owner; runs a "$gate"; answer a 'clean'; words 'Running.'; } > "$fr_t"; fr_ask '"stop_hook_active":true'
silent "fault-run: a turn it already sent back ends"
out="$(printf '{"transcript_path":"%s"}' "$(fr_path "$tmp/fault-run-gone.jsonl")" | node "$(fr_path "$fr_hook")" 2>&1)"; code=$?
silent "fault-run: a transcript that is not there, silent"

if [ -n "$alone" ]; then
  echo
  [ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
  [ "$failures" = 0 ]
fi
