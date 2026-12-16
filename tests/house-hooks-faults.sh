#!/usr/bin/env bash
# Plants each fault in a copy of house-style's own hooks (.githooks/) and runs their checks,
# tests/house-hooks.sh, on it (HS_HOOKS), to see that they catch every one: a fault no check
# fails on is printed as MISSED. Stops at a text that is not in its hook exactly once, so a fault
# is never counted caught on an unchanged copy.
# Usage: bash tests/house-hooks-faults.sh. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
missed=0 ran=0

plant() {   # plant <name> <hook> <text once in it> <what goes with it>
  local copy="$tmp/githooks" out
  rm -rf "$copy" && cp -r "$here/.githooks" "$copy"
  node - "$copy/$2" "$3" "$4" <<'EOF' || { echo "plant did not apply: $1" >&2; exit 2; }
const [file, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(file, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in ${file} ${times} times`); process.exit(1); }
fs.writeFileSync(file, was.replace(text, () => put));
EOF
  # The run's output kept first: house-hooks.sh exits 1 on the fault.
  out="$(HS_HOOKS="$copy" bash "$here/tests/house-hooks.sh" 2>&1 || true)"
  ran=$((ran + 1))
  if printf '%s\n' "$out" | grep -q '^FAIL  house hooks:'; then
    echo "caught  $1"
  else
    echo "MISSED  $1"; missed=$((missed + 1))
  fi
}

plant "the shared commit-msg not run"   commit-msg 'sh "$here/../templates/githooks/commit-msg" "$@" || exit 1' ':'
plant "all and every not heard"         commit-msg '([0-9]+|all|every|none)' '([0-9]+)'
plant "how many ran not asked"          commit-msg '(m !~ (a "[0-9]+" w "{0,3} ran" z "|" a "ran [0-9]+|" a "[0-9]+" w "{0,2} run" z) ||' '(0 ||'
plant "how many missed not asked"       commit-msg ' || m !~ (a "[0-9]+ missed" z)' ''
plant "a wrapped message read by its last line" commit-msg 'msg = msg $0 " "' 'msg = $0 " "'
plant "the shared pre-commit not run"   pre-commit 'sh "$here/../templates/githooks/pre-commit" "$@" || exit 1' ':'
plant "a kit commit not checked"        pre-commit "grep -q '^kit/'; then" "grep -q '^kits/'; then"
plant "every commit checked"            pre-commit "grep -q '^kit/'; then" 'true; then'
plant "a stale fault let through"       pre-commit '--planted 2>&1) || {' '--planted 2>&1) || true || {'
plant "a suite commit not proved"       pre-commit "'^(kit/web/test/|" "'^(kit/web/tests/|"
plant "a browser commit not proved"     pre-commit 'checks/browser\.mjs$)' 'checks/browsers\.mjs$)'
plant "every kit commit proved"         pre-commit "'^(kit/web/test/|" "'^(kit/|"
plant "a failing proof let through"     pre-commit '2>&1) && exit 0' '2>&1); exit 0'
plant "a run record not checked"        pre-commit "grep -qx 'faults-ran.json'; then" "grep -qx 'faults-run.json'; then"
plant "a run record let through"        pre-commit '--staged 2>&1) || {' '--staged 2>&1) || true || {'
plant "the edited faults' proof not run" pre-commit ' "faults edited since the last commit" 2>&1)' ' 2>&1)'
plant "the proof's failure unnamed"     pre-commit 'printf '"'"'%s\n'"'"' "$out" | tail -n 20 | sed '"'"'s/^/  /'"'"' >&2
echo "pre-commit: for' 'echo "pre-commit: for'

echo "$ran ran, $((ran - missed)) caught, $missed missed"
[ "$missed" = 0 ]
