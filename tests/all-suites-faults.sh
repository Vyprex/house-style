#!/usr/bin/env bash
# The proof of kit/web/test/all.mjs, and faults planted in it for that proof to find. In a copy of
# kit/ and checks/, the copy's all.mjs runs the catalogue suite (it needs no browser): as it
# stands, with a check made to fail, made to throw, and made to fail the first time of three; what
# all.mjs must say of each and end with is below. Then each fault is planted in the copy's all.mjs
# and the proof run again: a fault under which every case still holds is printed as MISSED.
# The proof runs on the unchanged copy first: a case that does not hold there is no fault's doing,
# and nothing is planted. Stops at a text that is not in its file exactly once. The working files
# are never changed, and the copy's runs keep their passes and scratch folders inside the copy.
# Usage: bash tests/all-suites-faults.sh [<words of a fault's name>]. Exit status 1 when any fault
# is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
all="kit/web/test/all.mjs"
suite="kit/web/test/catalogue.test.mjs"
only="${1:-}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -r "$here/kit" "$here/checks" "$tmp/"
mkdir "$tmp/temp"

plant() {   # plant <file> <text> <with>: the copy's file as the repository has it, but for that text, there once
  node - "$here/$1" "$tmp/$1" "$2" "$3" <<'EOF' || { echo "plant did not apply in $1" >&2; exit 2; }
const [from, to, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(from, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in ${from} ${times} times`); process.exit(1); }
fs.writeFileSync(to, was.replace(text, () => put));
EOF
}

try() {   # try <all.mjs options>: the copy's all.mjs on catalogue, one run at a time; its output in $out, its exit status in $code
  code=0
  out="$(TEMP="$tmp/temp" TMP="$tmp/temp" TMPDIR="$tmp/temp" timeout 300 node "$tmp/$all" catalogue --at-once 1 "$@" 2>&1)" || code=$?
}

must() {   # must <what> <exit status> <line> ...: the last try ended so and printed a line matching each
  local what="$1" want="$2" line
  shift 2
  if [ "$code" != "$want" ]; then wrong+=("$what: exit status $code, not $want"); return; fi
  for line in "$@"; do
    if ! printf '%s\n' "$out" | grep -qE "$line"; then wrong+=("$what: no line $line"); return; fi
  done
}

# Fails until a file is in the run's temporary folder, and puts it there: the first run of a copy alone.
once="styled.size > ((fs, f) => (fs.existsSync(f) ? 90 : (fs.writeFileSync(f, ''), 99999)))(await import('node:fs'), process.env.TEMP + '/once')"

proof() {   # every case; those that did not hold in $wrong
  wrong=()
  cp "$here/$suite" "$tmp/$suite"
  try --times 2
  must "the suite as it stands, twice" 0 '^ok +catalogue .*run 2 of 2' '^catalogue +2 of 2 passed' '^2 runs, all passed'
  plant "$suite" 'styled.size > 90' 'styled.size > 99999'
  try
  must "a check that fails" 1 '^FAILED +catalogue' '^ +FAIL  kit\.css read' '^1 run, 1 did not pass'
  plant "$suite" 'let failures = 0;' "throw new Error('planted'); let failures = 0;"
  try
  must "a suite that throws" 1 '^FAILED +catalogue' 'it gave no closing line' '^1 run, 1 did not pass'
  plant "$suite" 'styled.size > 90' "$once"
  try --times 3
  must "a suite that fails once in three" 1 '^FAILED +catalogue .*run 1 of 3' '^catalogue +2 of 3 passed' '^3 runs, 1 did not pass'
}

faults=()   # three a fault: its name, a text once in all.mjs, what goes with it
fault() { case "$1" in *"$only"*) faults+=("$@") ;; esac; }

fault "a run that failed not counted"      'good.set(suite, good.get(suite) + 1); else bad++;' 'good.set(suite, good.get(suite) + 1);'
fault "a suite that threw taken as passed" 'const passed = r.finished && !r.failed.length;' 'const passed = !r.failed.length;'
fault "the failed checks not said"         "r.failed.map(l => 'FAIL  ' + l.slice(0, 300))" '[]'
fault "--times not heard"                  'for (let t = 1; t <= times; t++)' 'for (let t = 1; t <= 1; t++)'
fault "the exit status always 0"           'process.exit(bad ? 1 : 0);' 'process.exit(0);'

[ "${#faults[@]}" -gt 0 ] || { echo "no fault called so: $only" >&2; exit 2; }

proof
if [ "${#wrong[@]}" -gt 0 ]; then
  echo "the proof does not hold on the unchanged copy, so nothing was planted:" >&2
  printf '%s\n' "${wrong[@]}" >&2
  printf '%s\n' "$out" | sed 's/^/      the last run said: /' >&2
  exit 2
fi
echo "unchanged: every case held (4)"

missed=0
for ((i = 0; i < ${#faults[@]}; i += 3)); do
  plant "$all" "${faults[i + 1]}" "${faults[i + 2]}"
  proof
  if [ "${#wrong[@]}" -gt 0 ]; then
    echo "caught  ${faults[i]} (${wrong[0]})"
  else
    echo "MISSED  ${faults[i]}"
    missed=$((missed + 1))
  fi
done

n=$(( ${#faults[@]} / 3 )); echo "$n ran, $((n - missed)) caught, $missed missed"
[ "$missed" = 0 ]
