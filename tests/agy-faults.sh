#!/usr/bin/env bash
# Plants each fault in a copy of the agy hook adapter and runs its checks, tests/agy.sh, on it
# (AGY_HOOK), to see that they catch every one: a fault no check fails on is printed as MISSED.
# Stops at a plant that does not apply, so a fault is never counted caught on an unchanged copy.
# Usage: bash tests/agy-faults.sh. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
hook="$here/templates/agents/hooks/agy.mjs"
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
  local out
  out="$(AGY_HOOK="$copy" bash "$here/tests/agy.sh" 2>&1 || true)"
  ran=$((ran + 1))
  if printf '%s\n' "$out" | grep -q '^FAIL  agy:'; then
    echo "caught  $1"
  else
    echo "MISSED  $1"; missed=$((missed + 1))
  fi
}

plant "mid-turn below MAX not gated"        'if (last < MAX) return '\'''\'';' 'if (false) return '\'''\'';'
plant "150k itself not past it mid-turn"    'if (last < MAX) return '\'''\'';' 'if (last <= MAX) return '\'''\'';'
plant "mid-turn band dedup dropped"         'if (bandK <= maxWarnedK) return '\'''\'';' 'if (false) return '\'''\'';'
plant "SYSTEM_SDK source check dropped"     "&& o.source === 'SYSTEM_SDK'" ''
plant "USER_INPUT does not reset dedup"     'seenResponseAfterUser = false;
      maxWarnedK = 0;' 'seenResponseAfterUser = false;'
plant "milestone fixed at MAX mid-turn"     'const milestone = MAX + Math.floor((last - MAX) / STEP) * STEP;' 'const milestone = MAX;'
plant "step threshold ignored"              'Number(process.env.HOUSE_CONTEXT_STEP) || ' ''
plant "large-file turn spanning tail skips whole read" '      } else {
        const all = parse(readChunk(fd, 0, size));' '      } else {
        const all = { ...tail, first: parse(readChunk(fd, 0, piece)).first, sawUser: true };'
plant "cache_read_tokens dropped"           ' + (o.cache_read_tokens ?? 0)' ''
plant "size compared instead of growth"     'last - first < GROWN' 'last < GROWN'
plant "150k itself not past it at turn start" 'const milestone = last >= MAX ?' 'const milestone = last > MAX ?'
plant "env thresholds ignored"              'Number(process.env.HOUSE_CONTEXT_GROWN) || ' ''
plant "injectSteps wrapper broken"          'injectSteps: [{ systemMessage: { systemMessage: text } }]' 'text'
plant "agy host env dropped on SessionStart" "HOUSE_SESSION_HOST: 'agy'" "HOUSE_SESSION_HOST: ''"
plant "whole-file fallback dropped"         'if (first === undefined || last === undefined) {' 'if (false) {'
plant "PreToolUse dispatch dropped"         "else if (event === 'PreToolUse') writeJson(await preToolUse(data));" "else if (false) writeJson(await preToolUse(data));"
plant "PreToolUse deny decision broken"     "decision: 'deny'," "decision: 'allow',"
plant "PreToolUse allow returns empty obj"  ": { decision: 'allow' };" ": {};"
plant "PreToolUse workspacePaths dropped"   'const candidates = [data.workspacePaths?.[0], data.cwd, fromScript];' 'const candidates = [data.cwd, fromScript];'
plant "error thrown out of hook"            '} catch {
    if (cliEvent === '\''PreToolUse'\'')' '} catch (e) { throw e;
    if (cliEvent === '\''PreToolUse'\'')'

echo "$ran ran, $((ran - missed)) caught, $missed missed"
[ "$missed" = 0 ]
