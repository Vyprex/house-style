#!/usr/bin/env bash
# Plants each fault in a copy of the whole-run hook (.claude/hooks/whole-run.mjs) and runs its
# checks, tests/whole-run.sh, on it (WHOLE_RUN_HOOK), to see that they catch every one: a fault
# no check fails on is printed as MISSED. Stops at a text that is not in the hook exactly once,
# so a fault is never counted caught on an unchanged copy.
# Usage: bash tests/whole-run-faults.sh. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
hook="$here/.claude/hooks/whole-run.mjs"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
missed=0 ran=0

plant() {   # plant <name> <text once in the hook> <what goes with it>
  local copy="$tmp/whole-run.mjs" out
  node - "$hook" "$copy" "$2" "$3" <<'EOF' || { echo "plant did not apply: $1" >&2; exit 2; }
const [from, to, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(from, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in the hook ${times} times`); process.exit(1); }
fs.writeFileSync(to, was.replace(text, () => put));
EOF
  # The run's output kept first: whole-run.sh exits 1 on the fault.
  out="$(WHOLE_RUN_HOOK="$copy" bash "$here/tests/whole-run.sh" 2>&1 || true)"
  ran=$((ran + 1))
  if printf '%s\n' "$out" | grep -q '^FAIL  whole-run:'; then
    echo "caught  $1"
  else
    echo "MISSED  $1"; missed=$((missed + 1))
  fi
}

plant "faults-detached.mjs not a whole run"    'faults(?:-detached)?\.mjs\b' 'faults\.mjs\b'
plant "any faults.mjs taken as a whole run"     '[^\n]*--whole\b/;' '/;'
plant "the owner's words not read"              'if (ASKED.test(said) && !TURNED_DOWN.test(said)) return;' ''
plant "a whole run let through, asked or not"   'if (ASKED.test(said) && !TURNED_DOWN.test(said)) return;' 'return;'
plant "other words for it not read"             '\bwhole(?:[- ]fault)? runs?\b|--whole\b/i;' '\bwhole run\b/i;'
plant "a turning down not read"                 ' && !TURNED_DOWN.test(said)' ''
plant "an earlier message of the owner's read"  '        return text;' '        if (ASKED.test(text)) return text;'
plant "a notification taken as the owner's"     "        if (o.origin && o.origin.kind !== 'human') continue;" ''
plant "an origin-less notification taken"       '(?:task-notification|local-command-|command-name|system-reminder)' '(?:local-command-|command-name|system-reminder)'
plant "Claude Code's own lines taken"           'o.isMeta || ' ''
plant "a tool's result taken as the owner's"    "        if (Array.isArray(c) && c.some(b => b?.type === 'tool_result')) continue;" ''
plant "the session's words taken"               "if (o.type !== 'user' || " 'if ('
plant "no transcript, let through"              '        // no transcript: the owner'"'"'s word cannot be read, so it is not there' '        return;'
plant "input not a command, thrown"             'try { command = JSON.parse(input).tool_input?.command; } catch { return; }' 'command = JSON.parse(input).tool_input?.command;'

echo "$ran ran, $((ran - missed)) caught, $missed missed"
[ "$missed" = 0 ]
