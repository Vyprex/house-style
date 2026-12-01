#!/usr/bin/env bash
# The shell-guard hook's checks (.claude/hooks/shell-guard.mjs): tests/tooling.sh runs them in its
# run, and tests/shell-guard-faults.sh alone, which plants each fault in a copy of the hook.
# SHELL_GUARD points at another copy of the hook, to see these checks fail on a planted fault.
# Usage: bash tests/shell-guard.sh. Exit status 1 when any check fails.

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

sg_hook="${SHELL_GUARD:-$here/templates/claude/hooks/shell-guard.mjs}"
sg_winpath() { cygpath -m "$1" 2> /dev/null || printf '%s' "$1"; }

sg_run() {   # sg_run <command>
  local payload
  payload="$(node -e 'process.stdout.write(JSON.stringify({ tool_input: { command: process.argv[1] } }))' "$1")"
  out="$(printf '%s' "$payload" | node "$(sg_winpath "$sg_hook")" 2>&1)"; code=$?
}

sg_denies() {   # sg_denies <label> <command> <reason-regex>
  sg_run "$2"
  local dec reason
  dec="$(printf '%s' "$out" | node -e 'try { const o = JSON.parse(require("node:fs").readFileSync(0, "utf8")); process.stdout.write(o.hookSpecificOutput?.permissionDecision ?? ""); } catch {}')"
  reason="$(printf '%s' "$out" | node -e 'try { const o = JSON.parse(require("node:fs").readFileSync(0, "utf8")); process.stdout.write(o.hookSpecificOutput?.permissionDecisionReason ?? ""); } catch {}')"
  if [ "$code" = 0 ] && [ "$dec" = deny ] && printf '%s\n' "$reason" | grep -qE "$3"; then
    pass "shell-guard: $1"
  else
    fail "shell-guard: $1"; printf '      code=%s out=%s\n' "$code" "$out"
  fi
}

sg_allows() {   # sg_allows <label> <command>
  sg_run "$2"
  if [ "$code" = 0 ] && [ -z "$out" ]; then
    pass "shell-guard: $1"
  else
    fail "shell-guard: $1"; printf '      code=%s out=%s\n' "$code" "$out"
  fi
}

# Rule 1: sed -i / --in-place
sg_denies "refuses sed -i" "sed -i 's/a/b/' file.txt" 'sed -i'
sg_denies "refuses sed -i.bak" "sed -i.bak 's/a/b/' file.txt" 'sed -i'
sg_denies "refuses sed -ri" "sed -ri 's/a/b/' file.txt" 'sed -i'
sg_denies "refuses sed --in-place" "sed --in-place 's/a/b/' file.txt" 'sed -i'
sg_denies "refuses sed -e ... -i" "sed -e 's/a/b/' -i file.txt" 'sed -i'
sg_allows "allows sed -n read" "sed -n '1,10p' file.txt"
sg_allows "allows sed stdout transform" "sed -E 's/a/b/i' file.txt"
sg_allows "allows sed expression containing -i in quotes" "sed 's/foo/ -i /' file.txt"
sg_allows "allows grep quoting sed -i" 'grep "sed -i" tests/tooling.sh'
sg_allows "allows commit message mentioning sed -i" 'git commit -m "Refuse sed -i"'
sg_allows "allows shell comment mentioning sed -i" $'# note; sed -i example\necho ok'

# Rule 2: inline node / python file writes
sg_denies "refuses node -e writeFileSync" 'node -e "require(\"fs\").writeFileSync(\"a\", \"b\")"' 'inline node'
sg_denies "refuses node --eval writeFile" 'node --eval "fs.writeFile(\"a\", \"b\", () => {})"' 'inline node'
sg_denies "refuses node heredoc writeFileSync" $'node - <<\'EOF\'\nrequire("fs").writeFileSync("a", "b")\nEOF' 'inline node'
sg_allows "allows node -e read-only" 'node -e "console.log(1 + 1)"'
sg_allows "allows node script file" 'node scripts/writeFileSync.mjs'
sg_allows "allows cat heredoc mentioning node writeFileSync" $'cat > note.txt <<\'EOF\'\nnode -e "fs.writeFileSync(\'a\', \'b\')"\nEOF'

sg_denies "refuses python -c open w (escaped quotes)" 'python -c "open(\"a\", \"w\").write(\"b\")"' 'inline python'
sg_denies "refuses python -c open w (single quotes)" "python -c \"open('a', 'w').write('b')\"" 'inline python'
sg_denies "refuses python3 -c write_text" 'python3 -c "Path(\"a\").write_text(\"b\")"' 'inline python'
sg_denies "refuses py -c write_bytes" 'py -c "Path(\"a\").write_bytes(b\"x\")"' 'inline python'
sg_denies "refuses python heredoc open mode=wb" $'python - <<\'EOF\'\nwith open("a", mode="wb") as fh:\n    fh.write(b"x")\nEOF' 'inline python'
sg_denies "refuses python -c open r+" 'python -c "open(\"a\", \"r+\").write(\"b\")"' 'inline python'
sg_allows "allows python -c open read" 'python -c "print(open(\"a\", \"r\").read())"'
sg_allows "allows python -c open single-letter filename" 'python -c "print(open(\"a\").read())"'
sg_allows "allows python script file" 'python scripts/edit.py'
sg_allows "allows cat heredoc mentioning python write" $'cat > note.txt <<\'EOF\'\npython -c "open(\'a\', \'w\')"\nEOF'

# Rule 3: git commit -F .git/COMMIT_EDITMSG
sg_denies "refuses git commit -F .git/COMMIT_EDITMSG" 'git commit -F .git/COMMIT_EDITMSG' 'COMMIT_EDITMSG'
sg_denies "refuses git commit --file=.git/COMMIT_EDITMSG" 'git commit --file=.git/COMMIT_EDITMSG' 'COMMIT_EDITMSG'
sg_denies "refuses git -C repo commit -F .git/COMMIT_EDITMSG" 'git -C repo commit -q -F ".git/COMMIT_EDITMSG"' 'COMMIT_EDITMSG'
sg_denies "refuses Windows backslash COMMIT_EDITMSG" 'git commit -F .git\COMMIT_EDITMSG' 'COMMIT_EDITMSG'
sg_allows "allows git commit -F scratch file" 'git commit -F scratch/msg.txt'
sg_allows "allows reading COMMIT_EDITMSG" 'cat .git/COMMIT_EDITMSG'
sg_allows "allows cat heredoc mentioning COMMIT_EDITMSG" $'cat > note.txt <<\'EOF\'\ngit commit -F .git/COMMIT_EDITMSG\nEOF'

# Rule 4: tail -f / -F / --follow
sg_denies "refuses tail -f" 'tail -f run.log' 'tail -f.*run ended: exit'
sg_denies "refuses tail -F" 'tail -F run.log' 'tail -f.*run ended: exit'
sg_denies "refuses tail --follow" 'tail --follow run.log' 'tail -f.*run ended: exit'
sg_denies "refuses tail --follow=name" 'tail --follow=name run.log' 'tail -f'
sg_denies "refuses tail -n +1 -f piped" 'tail -n +1 -f run.log | grep -E "PASS|FAIL"' 'tail -f'
sg_denies "refuses tail -qf" 'tail -qf run.log' 'tail -f'
sg_denies "refuses tail -50f" 'tail -50f run.log' 'tail -f'
sg_denies "refuses chained tail -F" 'sleep 1 && /usr/bin/tail -F run.log' 'tail -f'
sg_allows "allows bounded tail -n" 'tail -n 50 run.log'
sg_allows "allows tail -n +1" 'tail -n +1 run.log'
sg_allows "allows tail on filename with -file" 'tail -n 20 my-file.log'
sg_allows "allows tail on literal -file arg" 'tail -n 20 -- -file.log'
sg_allows "allows tail with -f inside quotes" 'tail -n 20 "foo -f bar.log"'
sg_allows "allows grep quoting tail -f" 'grep "tail -f" tests/shell-guard.sh'
sg_allows "allows grep tail -f pattern-file" 'grep tail -f patterns.txt'
sg_allows "allows shell comment mentioning tail -f" $'# do not run tail -f\ntail -n 20 run.log'
sg_allows "allows cat heredoc mentioning tail -f" $'cat > note.txt <<\'EOF\'\ntail -f run.log\nEOF'

# General redirections stay allowed
sg_allows "allows stdout redirection" 'echo hello > scratch/out.txt'
sg_allows "allows test log redirection" 'node test.mjs > out.log 2>&1'

# Malformed input exits 0 silently
out="$(printf 'not json' | node "$(sg_winpath "$sg_hook")" 2>&1)"; code=$?
[ "$code" = 0 ] && [ -z "$out" ] && pass "shell-guard: bad JSON exits 0 silently" || fail "shell-guard: bad JSON exits 0 silently"

grep -qE '"matcher":[[:space:]]*"Bash\|PowerShell\|Monitor"' "$here/templates/claude/settings.json" &&
  pass "shell-guard: settings.json PreToolUse matcher covers Bash, PowerShell and Monitor" ||
  fail "shell-guard: settings.json PreToolUse matcher covers Bash, PowerShell and Monitor"

diff -q "$here/templates/claude/hooks/shell-guard.mjs" "$here/.claude/hooks/shell-guard.mjs" > /dev/null &&
  pass "shell-guard: house-style's own copy is the template's" ||
  fail "shell-guard: house-style's own copy is the template's"

if [ -n "$alone" ]; then
  [ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
  [ "$failures" = 0 ]
fi
