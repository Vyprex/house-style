#!/usr/bin/env bash
# Plants each fault in a copy of a shared hook as it is on disk (templates/githooks/<hook>) and
# runs tests/tooling.sh in a clone with it, to see that its checks catch every one: a fault
# tooling.sh passes over is printed as MISSED. The clone takes tests/ as on disk too, so a hook and
# its checks changed together are proved before their commit. A text that is not in the hook exactly once is NOT
# PLANTED and counts as not run. Two at once (tooling.sh opens Chrome at its end), about 15
# minutes a pair at 323 checks (pre-commit's 17: 2 h 20 min, 12-13).
# Usage: bash tests/shared-hook-faults.sh pre-commit|commit-msg. Exit status 1 when any fault is
# missed or not planted.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
hook="${1:?usage: bash tests/shared-hook-faults.sh pre-commit|commit-msg}"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# Three to a fault: its name, a text once in the hook, what replaces it.
case "$hook" in
  pre-commit) faults=(
    'hits never reported'          'FNR in hit && !(FNR in passed)'  '0 && FNR in hit && !(FNR in passed)'
    'a listed text ignored'        'FNR in hit && !(FNR in passed)'  'FNR in hit'
    'a listed large file ignored'  '!(f in listed)'                  '1'
    'find patterns dropped'        '-f "$tmp/find"'                  '-f /dev/null'
    'the 1 MB limit doubled'       '$0 + 0 > limit'                  '$0 + 0 > limit * 2'
    'AGENTS.md 24k limit doubled'  '$0 + 0 > agents_limit'           '$0 + 0 > agents_limit * 2'
    'STATUS.md never checked'      "grep -qx 'STATUS.md' \"\$tmp/names\"" 'grep -qx NOPE "$tmp/names"'
    'skip ignored'                 'skipped[s] = 1'                  'skipped[s "x"] = 1'
    'the device pattern dropped'   '-e "$device" -f'                 '-e NOPE_NEVER -f'
    'the manifest never looked at' "grep -qx 'PROJECT_MANIFEST.md'"  'grep -qx NOPE'
    'a moved line never checked'   '[ "$now" -gt "$was" ]'           '[ "$now" -gt 9999 ]'
    'the old line read staged'     'git show HEAD:PROJECT_MANIFEST.md' 'git show :PROJECT_MANIFEST.md'
    'passes outside Close counted' 'inside = ($0 ~ /^## Close[[:space:]]*$/)' 'inside = 1'
    'a pass with no numbers taken' 'rest ~ /[0-9]/'                  'rest ~ /./'
    'Not checked not required'     '"Likeness|By part|By rule|Not checked", want' '"Likeness|By part|By rule", want'
    'a missing record let through' 'if (!NR) { print'                'if (!NR) { exit; print'
    'a carry never reported'       '[ -s "$tmp/carry-found" ] && cat' 'false && cat'
  ) ;;
  commit-msg) faults=(
    'trailers let through'                  'if (trailer) refuse('             'if (0) refuse('
    'trailers matched by case'              'tolower($0) ~'                    '$0 ~'
    'the diff of commit -v read as a body'  '>8 ------------------------" { exit }' '>8 ------------------------" { next }'
    'CRLF kept'                             '{ gsub(/\r/, "") }'               '{ }'
    'comment lines read'                    '/^#/ { next }'                    '/^##/ { next }'
    'non-blank second line let through'     'if (no_blank) refuse('            'if (0) refuse('
    'no body let through'                   'if (!body) refuse('               'if (0) refuse('
    "git's merge refused"                   '(branch|remote-tracking branch'   '(remote-tracking branch'
    'any Merge subject let through'         'Merge (branch|remote-tracking branch|tag|commit) \047' 'Merge '
    'any Revert subject let through'        '|Revert "|'                       '|Revert |'
    'bytes counted for characters'          'gsub(/[\200-\277]/, "", chars)'   'gsub(/x/, "", chars)'
    'the limit one higher'                  'length(chars) > 72'               'length(chars) > 73'
  ) ;;
  *) echo "usage: bash tests/shared-hook-faults.sh pre-commit|commit-msg" >&2; exit 2 ;;
esac

one() {   # one <n> <name> <text> <replacement>
  local d="$work/$1" copy n
  git clone -q "$here" "$d"
  copy="$d/templates/githooks/$hook"
  cp "$here/templates/githooks/$hook" "$copy"
  cp -r "$here/tests/." "$d/tests/"
  n=$(grep -cF -- "$3" "$copy" || true)
  [ "$n" = 1 ] || { echo "NOT PLANTED ($n times): $2"; return; }
  FROM="$3" TO="$4" perl -0pi -e 's/\Q$ENV{FROM}\E/$ENV{TO}/' "$copy"
  if bash "$d/tests/tooling.sh" > "$d.log" 2>&1; then echo "MISSED: $2"
  else echo "caught: $2 ($(grep -c '^FAIL' "$d.log" || true) checks fail)"; fi
}

i=0
for ((k = 0; k < ${#faults[@]}; k += 3)); do
  i=$((i + 1))
  one "$i" "${faults[k]}" "${faults[k + 1]}" "${faults[k + 2]}" > "$work/$i.result" &
  if [ $((i % 2)) = 0 ]; then wait; fi
done
wait
cat "$work"/*.result
ran=$(cat "$work"/*.result | grep -c '^caught\|^MISSED' || true)
caught=$(cat "$work"/*.result | grep -c '^caught' || true)
echo "$ran ran, $caught caught, $((ran - caught)) missed"
[ "$ran" = "$i" ] && [ "$caught" = "$ran" ]
