#!/usr/bin/env bash
# Plants each fault in a copy of the shared pre-commit hook as it is on disk
# (templates/githooks/pre-commit) and runs tests/tooling.sh in a clone with it, to see that its
# checks catch every one: a fault tooling.sh passes over is printed as MISSED. A text that is not
# in the hook exactly once is NOT PLANTED and counts as not run. Two at once (tooling.sh opens
# Chrome at its end), about 5 minutes a pair.
# Usage: bash tests/pre-commit-faults.sh. Exit status 1 when any fault is missed or not planted.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# name|text once in the hook|what replaces it
faults=(
  'hits never reported|FNR in hit && !(FNR in passed)|0 && FNR in hit && !(FNR in passed)'
  'a listed text ignored|FNR in hit && !(FNR in passed)|FNR in hit'
  'a listed large file ignored|!(f in listed)|1'
  'find patterns dropped|-f "$tmp/find"|-f /dev/null'
  'the 1 MB limit doubled|$0 + 0 > limit|$0 + 0 > limit * 2'
  "STATUS.md never checked|grep -qx 'STATUS.md' \"\$tmp/names\"|grep -qx NOPE \"\$tmp/names\""
  'skip ignored|skipped[s] = 1|skipped[s "x"] = 1'
  'the device pattern dropped|-e "$device" -f|-e NOPE_NEVER -f'
)

one() {   # one <n> <name> <text> <replacement>
  local d="$work/$1" hook n
  git clone -q "$here" "$d"
  hook="$d/templates/githooks/pre-commit"
  cp "$here/templates/githooks/pre-commit" "$hook"
  n=$(grep -cF -- "$3" "$hook" || true)
  [ "$n" = 1 ] || { echo "NOT PLANTED ($n times): $2"; return; }
  FROM="$3" TO="$4" perl -0pi -e 's/\Q$ENV{FROM}\E/$ENV{TO}/' "$hook"
  if bash "$d/tests/tooling.sh" > "$d.log" 2>&1; then echo "MISSED: $2"
  else echo "caught: $2 ($(grep -c '^FAIL' "$d.log" || true) checks fail)"; fi
}

i=0
for f in "${faults[@]}"; do
  IFS='|' read -r name from to <<< "$f"
  i=$((i + 1))
  one "$i" "$name" "$from" "$to" > "$work/$i.result" &
  if [ $((i % 2)) = 0 ]; then wait; fi
done
wait
cat "$work"/*.result
ran=$(cat "$work"/*.result | grep -c '^caught\|^MISSED' || true)
caught=$(cat "$work"/*.result | grep -c '^caught' || true)
echo "$ran ran, $caught caught, $((ran - caught)) missed"
[ "$ran" = "${#faults[@]}" ] && [ "$caught" = "$ran" ]
