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
owner() { printf '{"type":"user","isSidechain":false,"message":{"role":"user","content":"%s"}}\n' "${1:-go on}"; }
tool_res() { printf '{"type":"user","isSidechain":false,"message":{"role":"user","content":[{"tool_use_id":"t%s","type":"tool_result","content":"%s"}]}}\n' "$RANDOM" "${1:-ok}"; }
ups_warn() { printf '{"type":"attachment","isSidechain":false,"attachment":{"type":"hook_success","hookName":"UserPromptSubmit","hookEvent":"UserPromptSubmit","content":"Context %sk (opened at 46k): past %sk, so hand over at this stopping point, whatever the next step is (rule 11)."}}\n' "$1" "$2"; }
ptu_warn() { printf '{"type":"attachment","isSidechain":%s,"attachment":{"type":"hook_additional_context","hookName":"PostToolUse:Bash","hookEvent":"PostToolUse","content":["Context %sk (opened at 46k): past %sk, so hand over at this stopping point, whatever the next step is (rule 11)."]}}\n' "$([ "$3" = sidechain ] && echo true || echo false)" "$1" "$2"; }
# transcript <name>: the session's lines from stdin, kept under its name and at $t, which ask
# reads (at the end of a pipe it runs in a subshell, so $t is one path set here).
t="$tmp/ctx.jsonl"
transcript() { cat > "$tmp/ctx-$1.jsonl" && cp "$tmp/ctx-$1.jsonl" "$t"; }
ask() {   # ask [json_input]: runs UserPromptSubmit (or the given input) on $t
  local input="$1"
  [ -n "$input" ] || input="$(printf '{"transcript_path":"%s"}' "$(winpath "$t")")"
  out="$(printf '%s' "$input" | node "$(winpath "$ctx_hook")" 2>&1)"; code=$?
}
ask_ptu() {   # runs PostToolUse on $t
  local input
  input="$(printf '{"hook_event_name":"PostToolUse","transcript_path":"%s"}' "$(winpath "$t")")"
  out="$(printf '%s' "$input" | node "$(winpath "$ctx_hook")" 2>&1)"; code=$?
}
ctx_says() { if [ "$code" = 0 ] && printf '%s\n' "$out" | grep -qE "$2"; then pass "$1"; else fail "$1"; printf '%s\n' "$out" | sed 's/^/      said: /'; fi; }
ptu_says() {
  local msg
  msg="$(printf '%s' "$out" | node -e 'try { const o = JSON.parse(require("node:fs").readFileSync(0, "utf8")); if (o.hookSpecificOutput?.hookEventName === "PostToolUse") process.stdout.write(o.hookSpecificOutput.additionalContext ?? ""); } catch {}' 2> /dev/null)"
  if [ "$code" = 0 ] && printf '%s\n' "$msg" | grep -qE "$2"; then pass "$1"
  else fail "$1"; printf '      code=%s out=%s\n' "$code" "$out"; fi
}

{ call 46000; owner; call 60000; call 95999; } | transcript below; ask
quiet "context: grown less than 50k since the session opened, it says nothing"
{ call 46000; owner; call 70000; call 96000; } | transcript grown; ask
ctx_says "context: grown 50k, the size and a handover on a new subject" '^Context 96k \(opened at 46k\): hand over at this stopping point if the next step is a new subject \(rule 11\)\.$'
{ call 71000; owner; call 149999; } | transcript under; ask
ctx_says "context: just under 150k, still only on a new subject" '^Context 150k \(opened at 71k\): hand over at this stopping point if the next step is a new subject'
{ call 46000; owner; call 150000; } | transcript max; ask
ctx_says "context: from 150k, a handover whatever the next step" '^Context 150k \(opened at 46k\): past 150k, so hand over at this stopping point, whatever the next step is \(rule 11\)\.$'
{ call 46000; owner; call 205000; } | transcript max200; ask
ctx_says "context: from 200k, reports past 200k" '^Context 205k \(opened at 46k\): past 200k, so hand over at this stopping point, whatever the next step is \(rule 11\)\.$'
{ call 46000; call 300000 sidechain; owner; call 60000; call 300000 sidechain; } | transcript sidechain; ask
quiet "context: a subagent's calls are not the session's"
{ call 46000; owner; call 120000; printf '%s' '{"type":"assistant","isSidechain":false,"message":{"usage":{"input_tok'; } | transcript cut; ask
ctx_says "context: a last line cut mid-write, the call before it" '^Context 120k \(opened at 46k\)'

# PostToolUse mid-turn warnings: silent below 150k, once per crossed +50k band per turn.
{ owner; call 46000; tool_res; call 149999; } | transcript ptu-below; ask_ptu
quiet "context: PostToolUse stays silent below 150k"
{ owner; call 46000; tool_res; call 150000; } | transcript ptu-150; ask_ptu
ptu_says "context: PostToolUse warns at 150k with hookSpecificOutput.additionalContext" '^Context 150k \(opened at 46k\): past 150k, so hand over at this stopping point, whatever the next step is \(rule 11\)\.$'
{ owner; call 46000; tool_res; call 155000; ptu_warn 155 150; tool_res; call 199999; } | transcript ptu-dedup; ask_ptu
quiet "context: PostToolUse stays silent in the same 150k band after warning (even after tool_result)"
{ owner; ups_warn 155 150; call 46000; call 180000; tool_res; } | transcript ptu-ups-dedup; ask_ptu
quiet "context: PostToolUse stays silent when UserPromptSubmit already emitted past 150k this turn"
{ owner; call 46000; call 155000; ptu_warn 155 150; tool_res; call 200000; } | transcript ptu-200; ask_ptu
ptu_says "context: PostToolUse warns again on crossing 200k" '^Context 200k \(opened at 46k\): past 200k, so hand over at this stopping point, whatever the next step is \(rule 11\)\.$'
{ owner; call 46000; call 205000; ptu_warn 205 200; tool_res; call 249999; } | transcript ptu-200-dedup; ask_ptu
quiet "context: PostToolUse stays silent in the 200k band after warning"
{ owner; call 46000; call 205000; ptu_warn 205 200; tool_res; call 250000; } | transcript ptu-250; ask_ptu
ptu_says "context: PostToolUse warns again on crossing 250k" '^Context 250k \(opened at 46k\): past 250k'
{ owner; call 46000; call 155000; ptu_warn 155 150; owner "next turn"; call 160000; tool_res; } | transcript ptu-newturn; ask_ptu
ptu_says "context: a new owner prompt resets the mid-turn band counter" '^Context 160k \(opened at 46k\): past 150k'
{ owner; call 46000; tool_res "Context 150k (opened at 46k): past 150k, fake in tool output"; call 160000; } | transcript ptu-tooltext; ask_ptu
ptu_says "context: warning text inside a tool_result does not suppress PostToolUse" '^Context 160k \(opened at 46k\): past 150k'
{ owner; call 46000; call 160000; ptu_warn 160 150 sidechain; tool_res; } | transcript ptu-sidewarn; ask_ptu
ptu_says "context: a sidechain PostToolUse warning does not suppress the main turn" '^Context 160k \(opened at 46k\): past 150k'

# Over the hook's 1 MB piece: the opening read at the start, the size now at the end, and with no
# call in the last piece (or a mid-turn check at MAX+ whose turn started before the tail), whole.
filler="$(head -c 4000 /dev/zero | tr '\0' 'x')"
{ call 46000; for i in $(seq 300); do owner "$filler"; done; call 180000; } | transcript long; ask
ctx_says "context: a transcript over 1 MB, read at both ends" '^Context 180k \(opened at 46k\): past 150k'
{ call 46000; call 130000; for i in $(seq 300); do owner "$filler"; done; } | transcript tail; ask
ctx_says "context: ... and whole when its end holds no call" '^Context 130k \(opened at 46k\): hand over at this stopping point if the next step is a new subject'
{ owner; call 46000; call 155000; ptu_warn 155 150; for i in $(seq 300); do tool_res "$filler"; done; call 180000; } | transcript long-ptu-dedup; ask_ptu
quiet "context: PostToolUse over 1 MB reads whole when turn started before tail, keeping dedup"
{ owner; call 46000; call 155000; ptu_warn 155 150; for i in $(seq 300); do tool_res "$filler"; done; call 210000; } | transcript long-ptu-200; ask_ptu
ptu_says "context: PostToolUse over 1 MB still warns on crossing 200k" '^Context 210k \(opened at 46k\): past 200k'
{ owner; call 46000; for i in $(seq 300); do tool_res "$filler"; done; call 130000; } | transcript long-ptu-below; ask_ptu
quiet "context: PostToolUse over 1 MB stays silent below 150k"

{ owner; } | transcript none; ask
quiet "context: a transcript with no call yet says nothing"
ask '{"transcript_path":"'"$(winpath "$tmp/ctx-gone.jsonl")"'"}'
quiet "context: a transcript not there says nothing, and exits 0"
ask 'not json'
quiet "context: input it cannot read says nothing, and exits 0"
{ call 46000; owner; call 60000; } | transcript low
out="$(printf '{"transcript_path":"%s"}' "$(winpath "$t")" | HOUSE_CONTEXT_GROWN=10000 HOUSE_CONTEXT_MAX=55000 node "$(winpath "$ctx_hook")" 2>&1)"; code=$?
ctx_says "context: the thresholds taken from the environment, for a live check" '^Context 60k \(opened at 46k\): past 55k'
{ owner; call 46000; call 75000; } | transcript step
out="$(printf '{"hook_event_name":"PostToolUse","transcript_path":"%s"}' "$(winpath "$t")" | HOUSE_CONTEXT_GROWN=10000 HOUSE_CONTEXT_MAX=55000 HOUSE_CONTEXT_STEP=20000 node "$(winpath "$ctx_hook")" 2>&1)"; code=$?
ptu_says "context: the step threshold taken from the environment" '^Context 75k \(opened at 46k\): past 75k'
diff -q "$here/templates/claude/hooks/context.mjs" "$here/.claude/hooks/context.mjs" > /dev/null &&
  pass "context: house-style's own copy is the template's" ||
  fail "context: house-style's own copy is the template's"

if [ -n "$alone" ]; then
  [ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
  [ "$failures" = 0 ]
fi
