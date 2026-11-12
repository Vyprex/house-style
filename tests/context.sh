#!/usr/bin/env bash
# The context hook's checks: tests/tooling.sh runs them in its run, and tests/context-faults.sh
# alone, which plants each fault in a copy of the hook and needs only these.
# Transcripts written here as Claude Code writes them, one JSON object a line; the hook gets
# their path in its input as Claude Code gives it. CONTEXT_HOOK points at another copy of the
# hook, to see these checks fail on a planted fault.
# Usage: bash tests/context.sh. Exit status 1 when any check fails.

alone=
if [ "${BASH_SOURCE[0]}" = "$0" ]; then   # run alone, not from tests/tooling.sh
  alone=1
  here="$(cd "$(dirname "$0")/.." && pwd)"
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  failures=0
  pass()  { echo "ok    $1"; }
  fail()  { echo "FAIL  $1"; failures=$((failures + 1)); }
  quiet() { if [ "$code" = 0 ] && [ -z "$out" ]; then pass "$1"; else fail "$1"; printf '%s\n' "$out" | sed 's/^/      said: /'; fi; }
fi

ctx_hook="${CONTEXT_HOOK:-$here/templates/claude/hooks/context.mjs}"
winpath() { cygpath -m "$1" 2> /dev/null || printf '%s' "$1"; }
call() {   # call <context> [sidechain]: one call of the session, its context as the status line counts it
  printf '{"type":"assistant","isSidechain":%s,"message":{"id":"m%s","role":"assistant","usage":{"input_tokens":2,"cache_creation_input_tokens":1000,"cache_read_input_tokens":%s,"output_tokens":50}}}\n' \
    "$([ "$2" = sidechain ] && echo true || echo false)" "$RANDOM" "$(($1 - 1002))"
}
owner() { printf '{"type":"user","message":{"role":"user","content":"%s"}}\n' "${1:-go on}"; }
# transcript <name>: the session's lines from stdin, kept under its name and at $t, which ask
# reads (at the end of a pipe it runs in a subshell, so $t is one path set here).
t="$tmp/ctx.jsonl"
transcript() { cat > "$tmp/ctx-$1.jsonl" && cp "$tmp/ctx-$1.jsonl" "$t"; }
ask() {   # runs the hook on $t (or the input given), its output in $out and its exit status in $code
  local input="$1"
  [ -n "$input" ] || input="$(printf '{"transcript_path":"%s"}' "$(winpath "$t")")"
  out="$(printf '%s' "$input" | node "$(winpath "$ctx_hook")" 2>&1)"; code=$?
}
ctx_says() { if [ "$code" = 0 ] && printf '%s\n' "$out" | grep -qE "$2"; then pass "$1"; else fail "$1"; printf '%s\n' "$out" | sed 's/^/      said: /'; fi; }

{ call 46000; owner; call 60000; call 95999; } | transcript below; ask
quiet "context: grown less than 50k since the session opened, it says nothing"
{ call 46000; owner; call 70000; call 96000; } | transcript grown; ask
ctx_says "context: grown 50k, the size and a handover on a new subject" '^Context 96k \(opened at 46k\): hand over at this stopping point if the next step is a new subject \(rule 11\)\.$'
{ call 71000; owner; call 149999; } | transcript under; ask
ctx_says "context: just under 150k, still only on a new subject" '^Context 150k \(opened at 71k\): hand over at this stopping point if the next step is a new subject'
{ call 46000; owner; call 150000; } | transcript max; ask
ctx_says "context: from 150k, a handover whatever the next step" '^Context 150k \(opened at 46k\): past 150k, so hand over at this stopping point, whatever the next step is \(rule 11\)\.$'
{ call 46000; call 300000 sidechain; owner; call 60000; call 300000 sidechain; } | transcript sidechain; ask
quiet "context: a subagent's calls are not the session's"
{ call 46000; owner; call 120000; printf '%s' '{"type":"assistant","isSidechain":false,"message":{"usage":{"input_tok'; } | transcript cut; ask
ctx_says "context: a last line cut mid-write, the call before it" '^Context 120k \(opened at 46k\)'
# Over the hook's 1 MB piece: the opening read at the start, the size now at the end, and with no
# call in the last piece, the whole transcript.
filler="$(head -c 4000 /dev/zero | tr '\0' 'x')"
{ call 46000; for i in $(seq 300); do owner "$filler"; done; call 180000; } | transcript long; ask
ctx_says "context: a transcript over 1 MB, read at both ends" '^Context 180k \(opened at 46k\): past 150k'
{ call 46000; call 130000; for i in $(seq 300); do owner "$filler"; done; } | transcript tail; ask
ctx_says "context: ... and whole when its end holds no call" '^Context 130k \(opened at 46k\): hand over at this stopping point if the next step is a new subject'
{ owner; } | transcript none; ask
quiet "context: a transcript with no call yet says nothing"
ask '{"transcript_path":"'"$(winpath "$tmp/ctx-gone.jsonl")"'"}'
quiet "context: a transcript not there says nothing, and exits 0"
ask 'not json'
quiet "context: input it cannot read says nothing, and exits 0"
{ call 46000; owner; call 60000; } | transcript low
out="$(printf '{"transcript_path":"%s"}' "$(winpath "$t")" | HOUSE_CONTEXT_GROWN=10000 HOUSE_CONTEXT_MAX=55000 node "$(winpath "$ctx_hook")" 2>&1)"; code=$?
ctx_says "context: the thresholds taken from the environment, for a live check" '^Context 60k \(opened at 46k\): past 55k'
diff -q "$here/templates/claude/hooks/context.mjs" "$here/.claude/hooks/context.mjs" > /dev/null &&
  pass "context: house-style's own copy is the template's" ||
  fail "context: house-style's own copy is the template's"

if [ -n "$alone" ]; then
  [ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
  [ "$failures" = 0 ]
fi
