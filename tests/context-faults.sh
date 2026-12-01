#!/usr/bin/env bash
# Plants each fault in a copy of the context hook and runs its checks, tests/context.sh, on it
# (CONTEXT_HOOK), to see that they catch every one: a fault no check fails on is
# printed as MISSED. Stops at a plant that does not apply, so a fault is never counted caught
# on an unchanged copy.
# Usage: bash tests/context-faults.sh. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
hook="$here/templates/claude/hooks/context.mjs"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
missed=0 ran=0

plant() {   # plant <name> <text once in hook> <replacement>
  local copy="$tmp/$((ran + 1)).mjs"
  node - "$hook" "$copy" "$2" "$3" <<'EOF' || { echo "plant did not apply: $1" >&2; exit 2; }
const [src, dst, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(src, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in ${src} ${times} times`); process.exit(1); }
fs.writeFileSync(dst, was.replace(text, () => put));
EOF
  # The run's output kept first: context.sh exits 1 on the fault, which in a pipe under pipefail
  # would read as nothing caught.
  local out
  out="$(CONTEXT_HOOK="$copy" bash "$here/tests/context.sh" 2>&1 || true)"
  ran=$((ran + 1))
  if printf '%s\n' "$out" | grep -q '^FAIL  context:'; then
    echo "caught  $1"
  else
    echo "MISSED  $1"; missed=$((missed + 1))
  fi
}

plant "a subagent's calls counted"              'if (o.isSidechain) continue;' 'if (false) continue;'
plant "the size, not the growth, compared"      'last - first < GROWN' 'last < GROWN'
plant "the thresholds not from the environment" 'Number(process.env.HOUSE_CONTEXT_GROWN) || ' ''
plant "the step not from the environment"       'Number(process.env.HOUSE_CONTEXT_STEP) || ' ''
plant "150k itself not past it on UserPromptSubmit" 'const milestone = last >= MAX ?' 'const milestone = last > MAX ?'
plant "150k itself not past it on PostToolUse"  'if (last < MAX) return;' 'if (last <= MAX) return;'
plant "PostToolUse warns below MAX"             'if (last < MAX) return;' 'if (false) return;'
plant "PostToolUse ignores band dedup"          'if (bandK <= maxWarnedK) return;' 'if (false) return;'
plant "PostToolUse ignores UserPromptSubmit dedup" "a.hookEvent === 'UserPromptSubmit'" "a.hookEvent === 'NEVER'"
plant "PostToolUse ignores PostToolUse dedup"   "a.hookEvent === 'PostToolUse'" "a.hookEvent === 'NEVER'"
plant "tool_result resets band counter"         "!content.some((p) => p && p.type === 'tool_result')" 'true'
plant "owner prompt does not reset band counter" 'sawOwner = true;
      maxWarnedK = 0;' 'sawOwner = true;'
plant "PostToolUse omits hookSpecificOutput"    "hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: msg }" 'additionalContext: msg'
plant "milestone fixed at MAX on PostToolUse"   'const milestone = MAX + Math.floor((last - MAX) / STEP) * STEP;' 'const milestone = MAX;'
plant "only the first piece read"               'parse(read(fd, size - piece, piece))' 'parse(read(fd, 0, piece))'
plant "no whole read when tail lacks turn start" ' || (isPostTool && last >= MAX && !tail.sawOwner)' ''
plant "no whole read when an end is empty"      'if (first === undefined || last === undefined || (isPostTool && last >= MAX && !tail.sawOwner))' 'if (false)'
plant "an error thrown out of the hook"         '  } catch {' '  } catch (e) { throw e;'
plant "the cache read left out"                 ' + (u.cache_read_input_tokens ?? 0)' ''

echo "$ran ran, $((ran - missed)) caught, $missed missed"
[ "$missed" = 0 ]
