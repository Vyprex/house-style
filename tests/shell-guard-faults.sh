#!/usr/bin/env bash
# Plants each fault in a copy of the shell guard hook and runs its checks, tests/shell-guard.sh,
# on it (SHELL_GUARD), to see that they catch every one: a fault no check fails on is printed as
# MISSED. Stops at a plant that does not apply, so a fault is never counted caught on an unchanged
# copy.
# Usage: bash tests/shell-guard-faults.sh. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
hook="$here/templates/claude/hooks/shell-guard.mjs"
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
  out="$(SHELL_GUARD="$copy" bash "$here/tests/shell-guard.sh" 2>&1 || true)"
  ran=$((ran + 1))
  if printf '%s\n' "$out" | grep -q '^FAIL  shell-guard:'; then
    echo "caught  $1"
  else
    echo "MISSED  $1"; missed=$((missed + 1))
  fi
}

plant "sed -i check dropped"              'if (SED_IN_PLACE.test(unquoted)) {' 'if (false) {'
plant "sed --in-place dropped"            '--in-place(?:[=\\s]|$)|' ''
plant "quote masking dropped for sed"     'SED_IN_PLACE.test(unquoted)' 'SED_IN_PLACE.test(shellOnly)'
plant "inline node write check dropped"   'if (nodeHit && NODE_WRITE.test(forNode.slice(nodeHit.index))) {' 'if (false) {'
plant "inline python write check dropped" 'if (pyHit && PY_WRITE.test(forPy.slice(pyHit.index))) {' 'if (false) {'
plant "python open comma guard dropped"   '\([^)]*,\s*(?:mode\s*=\s*)?' '\([^)]*(?:mode\s*=\s*)?'
plant "COMMIT_EDITMSG check dropped"      'if (COMMIT_EDITMSG.test(shellOnly)) {' 'if (false) {'
plant "tail -f check dropped"             'if (TAIL_FOLLOW.test(unquoted)) {' 'if (false) {'
plant "tail --follow dropped"             '--follow(?:[=\\s]|$)|' ''
plant "tail -F dropped"                   '[fF]' 'f'
plant "tail flag boundary dropped"        '(?=[qvz]*(?:[\\s;&|]|$))' ''
plant "quote masking dropped for tail"    'TAIL_FOLLOW.test(unquoted)' 'TAIL_FOLLOW.test(shellOnly)'
plant "other heredoc bodies not stripped" "kind = INLINE_NODE.test(line) ? 'node' : INLINE_PY.test(line) ? 'py' : 'other';" "kind = 'node'; endTag = null;"
plant "shell comments not stripped"       'if (!/^\s*#/.test(line)) shellOnly.push(line);' 'shellOnly.push(line);'
plant "deny permissionDecision broken"    "permissionDecision: 'deny'," "permissionDecision: 'allow',"

echo "$ran ran, $((ran - missed)) caught, $missed missed"
[ "$missed" = 0 ]
