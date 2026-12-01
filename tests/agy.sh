#!/usr/bin/env bash
# The agy hook adapter's checks (.agents/hooks/agy.mjs): tests/tooling.sh runs them in its run,
# and tests/agy-faults.sh alone, which plants each fault in a copy of the adapter.
# AGY_HOOK points at another copy of the adapter, to see these checks fail on a planted fault.
# Usage: bash tests/agy.sh. Exit status 1 when any check fails.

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

agy_hook="${AGY_HOOK:-$here/templates/agents/hooks/agy.mjs}"
winpath() { cygpath -m "$1" 2> /dev/null || printf '%s' "$1"; }

agy_user() {
  printf '{"step_index":%s,"source":"USER_EXPLICIT","type":"USER_INPUT","status":"DONE","content":"%s"}\n' \
    "${1:-0}" "${2:-go on}"
}
agy_call() {   # agy_call <total_tokens> [input_tokens]
  local total="$1" inp="${2:-2000}"
  printf '{"step_index":1,"source":"MODEL","type":"PLANNER_RESPONSE","status":"DONE","input_tokens":%s,"cache_read_tokens":%s,"output_tokens":100}\n' \
    "$inp" "$((total - inp))"
}
agy_tool() {
  printf '{"step_index":2,"source":"MODEL","type":"GENERIC","status":"DONE","content":"%s"}\n' "${1:-ok}"
}

at="$tmp/agy.jsonl"
agy_transcript() { cat > "$tmp/agy-$1.jsonl" && cp "$tmp/agy-$1.jsonl" "$at"; }

agy_run() {   # agy_run <event_arg_or_empty> <json_input>
  local ev="$1" input="$2"
  if [ -n "$ev" ]; then
    out="$(printf '%s' "$input" | node "$(winpath "$agy_hook")" "$ev" 2>&1)"; code=$?
  else
    out="$(printf '%s' "$input" | node "$(winpath "$agy_hook")" 2>&1)"; code=$?
  fi
}

agy_empty() {
  if [ "$code" = 0 ] && [ "$out" = '{}' ]; then pass "$1"
  else fail "$1"; printf '      code=%s out=%s\n' "$code" "$out"; fi
}

agy_injects() {   # agy_injects <label> <regex>
  local msg
  msg="$(printf '%s' "$out" | node -e 'const o = JSON.parse(require("node:fs").readFileSync(0, "utf8")); process.stdout.write(o.injectSteps?.[0]?.systemMessage?.systemMessage ?? "");' 2> /dev/null)"
  if [ "$code" = 0 ] && printf '%s\n' "$msg" | grep -qE "$2"; then pass "$1"
  else fail "$1"; printf '      code=%s out=%s\n' "$code" "$out"; fi
}

# --- SessionStart ------------------------------------------------------------------------
as_dir="$tmp/agy-ss"
mkdir -p "$as_dir/home"
git init -q --bare -b main "$as_dir/remote.git"
git clone -q -c core.autocrlf=false "$as_dir/remote.git" "$as_dir/repo" 2> /dev/null
git -C "$as_dir/repo" config user.name test
git -C "$as_dir/repo" config user.email test@localhost
mkdir -p "$as_dir/repo/.claude/hooks" "$as_dir/repo/sub"
cp "$here/templates/claude/hooks/session-start.sh" "$as_dir/repo/.claude/hooks/session-start.sh"
cp "$here/templates/claude/hooks/shell-guard.mjs" "$as_dir/repo/.claude/hooks/shell-guard.mjs"
printf '# Rules\n' > "$as_dir/repo/AGENTS.md"
git -C "$as_dir/repo" add -A
git -C "$as_dir/repo" commit -q -m "Init" -m "Body."
git -C "$as_dir/repo" push -q origin main 2> /dev/null

out="$(HOME="$as_dir/home" printf '{"hookEventName":"SessionStart","cwd":"%s"}' "$(winpath "$as_dir/repo")" | HOME="$as_dir/home" node "$(winpath "$agy_hook")" SessionStart 2>&1)"; code=$?
agy_empty "agy: SessionStart on a clean repo (even with AGENTS.md and no Claude settings) outputs {}"

: > "$as_dir/repo/dirty.txt"
out="$(printf '{"hookEventName":"SessionStart","cwd":"%s"}' "$(winpath "$as_dir/repo")" | HOME="$as_dir/home" node "$(winpath "$agy_hook")" SessionStart 2>&1)"; code=$?
agy_injects "agy: SessionStart wraps session-start.sh output in injectSteps" '1 file\(s\) changed or untracked'

out="$(printf '{"hookEventName":"SessionStart","cwd":"%s"}' "$(winpath "$as_dir/repo")" | HOME="$as_dir/home" node "$(winpath "$agy_hook")" 2>&1)"; code=$?
agy_injects "agy: SessionStart also dispatches by hookEventName alone" '1 file\(s\) changed or untracked'

# --- PreInvocation -----------------------------------------------------------------------
pre_input() { printf '{"hookEventName":"PreInvocation","transcriptPath":"%s"}' "$(winpath "$at")"; }

{ agy_user; agy_call 11000; agy_tool; agy_call 60999; agy_user; } | agy_transcript below
agy_run PreInvocation "$(pre_input)"
agy_empty "agy: PreInvocation grown less than 50k says nothing"

{ agy_user; agy_call 11000; agy_tool; agy_call 61000; agy_user; } | agy_transcript grown
agy_run PreInvocation "$(pre_input)"
agy_injects "agy: PreInvocation grown 50k warns on a new subject" '^Context 61k \(opened at 11k\): hand over at this stopping point if the next step is a new subject \(rule 11\)\.$'

{ agy_user; agy_call 71000; agy_call 149999; agy_user; } | agy_transcript under
agy_run PreInvocation "$(pre_input)"
agy_injects "agy: PreInvocation just under 150k warns only on a new subject" '^Context 150k \(opened at 71k\): hand over at this stopping point if the next step is a new subject'

{ agy_user; agy_call 11000; agy_call 150000; agy_user; } | agy_transcript max
agy_run PreInvocation "$(pre_input)"
agy_injects "agy: PreInvocation from 150k warns whatever the next step" '^Context 150k \(opened at 11k\): past 150k, so hand over at this stopping point, whatever the next step is \(rule 11\)\.$'

# Gate: once per owner message — silent mid-turn after a PLANNER_RESPONSE, fires again on next USER_INPUT.
{ agy_user; agy_call 11000; agy_tool; agy_call 150000; agy_tool; } | agy_transcript midturn
agy_run PreInvocation "$(pre_input)"
agy_empty "agy: PreInvocation is silent mid-turn after a PLANNER_RESPONSE"

{ agy_user; agy_call 11000; agy_call 150000; agy_user; agy_call 155000; agy_tool; } | agy_transcript secondcall
agy_run PreInvocation "$(pre_input)"
agy_empty "agy: PreInvocation is silent on the second call of a later turn"

{ agy_user; agy_call 11000; agy_call 120000; agy_user; printf '%s' '{"type":"GENERIC","content":"cut'; } | agy_transcript cut
agy_run PreInvocation "$(pre_input)"
agy_injects "agy: PreInvocation skips a last line cut mid-write" '^Context 120k \(opened at 11k\)'

# Over the 1 MB piece: both ends, whole-read fallback, and mid-turn fast gate.
filler="$(head -c 4000 /dev/zero | tr '\0' 'x')"
{ agy_user; agy_call 11000; for i in $(seq 300); do agy_tool "$filler"; done; agy_call 180000; agy_user; } | agy_transcript long
agy_run PreInvocation "$(pre_input)"
agy_injects "agy: PreInvocation over 1 MB reads both ends" '^Context 180k \(opened at 11k\): past 150k'

{ agy_user; agy_call 11000; agy_call 130000; for i in $(seq 300); do agy_tool "$filler"; done; agy_user; } | agy_transcript tail
agy_run PreInvocation "$(pre_input)"
agy_injects "agy: PreInvocation over 1 MB reads whole when tail holds no response" '^Context 130k \(opened at 11k\): hand over at this stopping point if the next step is a new subject'

{ agy_user; agy_call 11000; for i in $(seq 300); do agy_tool "$filler"; done; agy_user; agy_call 180000; agy_tool; } | agy_transcript longmid
agy_run PreInvocation "$(pre_input)"
agy_empty "agy: PreInvocation over 1 MB stays silent mid-turn"

{ agy_user; } | agy_transcript none
agy_run PreInvocation "$(pre_input)"
agy_empty "agy: PreInvocation with no response yet outputs {}"

agy_run PreInvocation '{"hookEventName":"PreInvocation","transcriptPath":"'"$(winpath "$tmp/agy-gone.jsonl")"'"}'
agy_empty "agy: PreInvocation with missing transcript outputs {} and exits 0"

agy_run PreInvocation 'not json'
agy_empty "agy: bad JSON input outputs {} and exits 0"

{ agy_user; agy_call 46000; agy_call 60000; agy_user; } | agy_transcript low
out="$(printf '%s' "$(pre_input)" | HOUSE_CONTEXT_GROWN=10000 HOUSE_CONTEXT_MAX=55000 node "$(winpath "$agy_hook")" PreInvocation 2>&1)"; code=$?
agy_injects "agy: PreInvocation reads thresholds from the environment" '^Context 60k \(opened at 46k\): past 55k'

# --- PreToolUse (shell guard) ------------------------------------------------------------
agy_ptu_payload() {   # agy_ptu_payload <cmd> <cwd> [workspace]
  node -e 'const [cmd, cwd, ws] = process.argv.slice(1); const o = { hookEventName: "PreToolUse", cwd, toolCall: { id: "t1", name: "run_command", args: { CommandLine: cmd } } }; if (ws) o.workspacePaths = [ws]; process.stdout.write(JSON.stringify(o));' "$1" "$2" "${3:-}"
}
agy_denies() {   # agy_denies <label> <regex>
  local dec reason
  dec="$(printf '%s' "$out" | node -e 'try { process.stdout.write(JSON.parse(require("node:fs").readFileSync(0, "utf8")).decision ?? ""); } catch {}')"
  reason="$(printf '%s' "$out" | node -e 'try { process.stdout.write(JSON.parse(require("node:fs").readFileSync(0, "utf8")).reason ?? ""); } catch {}')"
  if [ "$code" = 0 ] && [ "$dec" = deny ] && printf '%s\n' "$reason" | grep -qE "$2"; then pass "$1"
  else fail "$1"; printf '      code=%s out=%s\n' "$code" "$out"; fi
}

agy_run PreToolUse "$(agy_ptu_payload "sed -i 's/a/b/' file.txt" "$(winpath "$as_dir/repo")")"
agy_denies "agy: PreToolUse refuses sed -i" 'sed -i'

agy_run "" "$(agy_ptu_payload 'node -e "fs.writeFileSync(\"a\",\"b\")"' "$(winpath "$as_dir/repo")")"
agy_denies "agy: PreToolUse dispatches by hookEventName and refuses inline node write" 'inline node'

agy_run PreToolUse "$(agy_ptu_payload 'git commit -F .git/COMMIT_EDITMSG' "$(winpath "$as_dir/repo/sub")" "$(winpath "$as_dir/repo")")"
agy_denies "agy: PreToolUse finds shell-guard via workspacePaths from a subdir cwd" 'COMMIT_EDITMSG'

agy_allows() {
  if [ "$code" = 0 ] && [ "$out" = '{"decision":"allow"}' ]; then pass "$1"
  else fail "$1"; printf '      code=%s out=%s\n' "$code" "$out"; fi
}

agy_run PreToolUse "$(agy_ptu_payload 'echo hi > out.txt' "$(winpath "$as_dir/repo")")"
agy_allows "agy: PreToolUse allows general redirection with decision=allow"

agy_run PreToolUse '{"hookEventName":"PreToolUse","cwd":"'"$(winpath "$as_dir/repo")"'","toolCall":{"name":"run_command","args":{}}}'
agy_allows "agy: PreToolUse with missing CommandLine outputs decision=allow"

agy_run PreToolUse 'not json'
agy_allows "agy: PreToolUse with bad JSON outputs decision=allow"

diff -q "$here/templates/agents/hooks.json" "$here/.agents/hooks.json" > /dev/null &&
  diff -q "$here/templates/agents/hooks/agy.mjs" "$here/.agents/hooks/agy.mjs" > /dev/null &&
  pass "agy: house-style's own .agents is the template's" ||
  fail "agy: house-style's own .agents is the template's"

if [ -n "$alone" ]; then
  [ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
  [ "$failures" = 0 ]
fi
