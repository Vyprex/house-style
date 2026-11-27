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
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Gate: 19 ran, 0 missed.'; } > "$fr_t"; fr_ask
asks "fault-run: ... with how many were caught left unsaid" "$report"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Gate: 19 ran, 18 caught, 0 missed.'; } > "$fr_t"; fr_ask
asks "fault-run: ... how many were caught not the run's own" "$report"
{ owner; runs a 'tail -1 gate.log'; answer a '19 caught, 1 did not run; 1 not as they should be (900 s, 1 at once)'; words 'Gate: 19 ran, 19 caught, 0 missed.'; } > "$fr_t"; fr_ask
asks "fault-run: ... how many ran not the run's own, one that did not run left out" "$report"
{ owner; words 'Last time 18 ran, 18 caught, 0 missed.'; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Done.'; } > "$fr_t"; fr_ask
asks "fault-run: ... only another run's figures said" "$report"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Gate: 18 ran, 18 caught, 0 missed.'; } > "$fr_t"; fr_ask
asks "fault-run: ... figures that are not the run's own" "$report"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'Gate: 19 ran, 19 caught, 0 missed.'; runs b 'tail -1 gate.log'; answer b '19 caught; all as they should be (840 s, 1 at once)'; words 'Committing.'; } > "$fr_t"; fr_ask
silent "fault-run: ... the same log read again after its figures were said"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; runs c 'tail -1 one.log'; answer c '2 caught; all as they should be (60 s, 1 at once)'; words 'Gate: 19 ran, 19 caught, 0 missed.'; } > "$fr_t"; fr_ask
asks "fault-run: ... two runs ended, one told" "$report"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; words 'The gate: **19 faults ran, 19 were caught, 0 were missed** (`840 s`).'; } > "$fr_t"; fr_ask
silent "fault-run: ... told in emphasis, faults ran and were caught"
{ owner; runs a 'tail -2 faults-run.txt'; answer a '1155 caught, 1 did not run; 1 not as they should be (28366 s, 1 at once)'; words 'The whole run: 1,156 ran, 1,155 caught, 0 missed, 1 did not run.'; } > "$fr_t"; fr_ask
silent "fault-run: ... with thousands commas, every verdict counted as ran"
{ owner; runs a 'tail -3 gate.log'; answer a "$closing"; } > "$fr_t"; fr_ask '"last_assistant_message":"Gate: 19 ran, 19 caught, 0 missed."'
silent "fault-run: ... told in the last text, not yet in the transcript"
{ owner; runs a "$gate"; answer a 'clean'; } > "$fr_t"; fr_ask '"last_assistant_message":"The gate: 19 faults, about 20 minutes."'
silent "fault-run: a start told in the last text, not yet in the transcript"
{ owner; runs a 'head -4 faults-run.txt'; answer a 'clean     controls (9 s)\nthe last whole run: 2026-11-24 08:38, 1155 caught, 1 did not run; 1 not as they should be'; words 'Running.'; } > "$fr_t"; fr_ask
silent "fault-run: a run's header, its last whole run, is no closing line"
{ owner; runs a 'cat whole-run.json'; answer a '{\"on\":\"2026-11-24 08:38\",\"result\":\"1155 caught, 1 did not run; 1 not as they should be\"}'; words 'Read.'; } > "$fr_t"; fr_ask
silent "fault-run: the record of a whole run is no closing line"
{ owner; runs a 'grep -n should tests/fault-run.sh'; answer a "52:{ owner 'gate.log: 19 caught; all as they should be (840 s, 1 at once)'"; words 'Found.'; } > "$fr_t"; fr_ask
silent "fault-run: a closing line quoted inside another line"
{ owner; runs a 'git log -1'; answer a 'The gate ran clean:\n19 caught; all as they should be, as before.'; words 'Read.'; } > "$fr_t"; fr_ask
silent "fault-run: prose wrapped to begin like a closing line, without its time"
{ owner; runs a 'cat STATUS.md'; answer a 'Seen failing first on each of its plants (`faults.mjs`:\n8 ran, 8 caught, 0 missed); the suites ok.'; words 'Read.'; } > "$fr_t"; fr_ask
silent "fault-run: prose wrapped to begin like a script's closing line"
{ owner '<task-notification><event>7 ran, 7 caught, 0 missed</event></task-notification>'; words 'Ended.'; } > "$fr_t"; fr_ask
asks "fault-run: a script's closing line in a Monitor event" "$report"
{ owner; runs a 'cat run.txt'; answer a 'caught  a\n7 ran, 7 caught, 0 missed'; words 'Every fault caught.'; } > "$fr_t"; fr_ask
asks "fault-run: a script's closing line" "$report"
{ owner '<task-notification><summary>Monitor event: gate</summary><event>19 caught; all as they should be (840 s, 1 at once)</event></task-notification>'; words 'The gate ended.'; } > "$fr_t"; fr_ask
asks "fault-run: a closing line in the Monitor event that opens the turn" "$report"
{ owner '<task-notification>\n<summary>Monitor event: \"gate\"</summary>\n<event>7 ran, 7 caught, 0 missed</event>\n</task-notification>'; words 'Ended.'; } > "$fr_t"; fr_ask
asks "fault-run: ... its event on the line after its summary" "$report"
{ owner; runs a 'grep -c event *.jsonl'; answer a "     11 r '<task-notification><summary>Monitor event: gate</summary><event>19 caught; all as they should be (840 s, 1 at once)\n#12 closings: <event>7 ran, 7 caught, 0 missed</event>"; words 'Counted.'; } > "$fr_t"; fr_ask
silent "fault-run: old events printed in a command's output, mid-line"
{ owner; runs a 'node replay.mjs'; answer a '<event>19 caught; all as they should be (840 s, 1 at once)\n<event>7 ran, 7 caught, 0 missed</event>'; words 'Replayed.'; } > "$fr_t"; fr_ask
silent "fault-run: ... starting their lines"
{ owner; words 'The gate: 22 faults, about 20–25 minutes.'; runs a "$gate"; answer a 'clean'; } > "$fr_t"; fr_ask
silent "fault-run: a start told with a range of minutes"
{ owner; words 'The gate: **8 faults**, about **10 minutes**.'; runs a "$gate"; answer a 'clean'; } > "$fr_t"; fr_ask
silent "fault-run: ... in emphasis"
{ owner; words 'One fault, about a minute.'; runs a "$gate"; answer a 'clean'; } > "$fr_t"; fr_ask
silent "fault-run: ... in words"
{ owner; runs a "$gate"; answer a 'all 1472 would be planted\nno faults to plant'; words 'Nothing to run.'; } > "$fr_t"; fr_ask
silent "fault-run: a run with no faults to plant"
{ owner; runs a "$gate"; answer a 'clean'; words 'Running.'; } > "$fr_t"; fr_ask '"stop_hook_active":true'
silent "fault-run: a turn it already sent back ends"
out="$(printf '{"transcript_path":"%s"}' "$(fr_path "$tmp/fault-run-gone.jsonl")" | node "$(fr_path "$fr_hook")" 2>&1)"; code=$?
silent "fault-run: a transcript that is not there, silent"

if [ -n "$alone" ]; then
  echo
  [ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
  [ "$failures" = 0 ]
fi
