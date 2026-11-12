#!/usr/bin/env bash
# Plants each fault below in kit/web/test/faults.mjs, in a copy of kit/ and checks/, and runs the
# copy's own proof on it (--proof <what>), to see that the proof finds every one: a fault its
# proof does not call WRONG is printed as MISSED. faults.mjs works on the kit/ and checks/ it
# stands in, so the working files are never changed.
# The proofs run on the unchanged copy first: one WRONG there is no fault's doing, and nothing is
# planted. Stops at a text that is not in faults.mjs exactly once, so a fault is never counted
# caught on an unchanged copy. A run that has not ended in ten minutes is ended and its fault
# MISSED; what it had started is left running.
# Usage: bash tests/faults-tool-faults.sh [<words of a fault's name>]. Exit status 1 when any
# fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
tool="kit/web/test/faults.mjs"
only="${1:-}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -r "$here/kit" "$here/checks" "$tmp/"

faults=()   # four a fault: its name, the proof that must find it, a text once in faults.mjs, what goes with it
fault() { case "$1" in *"$only"*) faults+=("$@") ;; esac; }

goes='a suite that goes on after its check failed'
kept='a clean pass over the same files is kept'
other='a clean pass over other files is run again'
failed='a clean pass that fails is not kept'
bears="a change's faults"
git="a change's files, as git says"

# The run's ending.
fault "the run not ended at its check"       "$goes"   'clearTimeout(timer); ending = end();' ''
fault "a suite not ended at all"             "$goes"   'function endTree(child) {' 'function endTree(child) { return Promise.resolve();'
# The clean passes kept.
fault "no pass kept"                         "$kept"   'again ? undefined : read()[suite]' 'undefined'
fault "a kept pass read under other content" "$other"  '.update(readFileSync(e));' ';'
fault "a failed pass kept"                   "$failed" 'if (r.finished && !r.failed.length) {' 'if (r.finished) {'
# The faults a change bears on.
fault "the file a fault is planted in not counted" "$bears" 'changed.has(f.file) || ' ''
fault "a suite's shared file not followed"   "$bears"  'files.add(h);' ';'
fault "a shared file's own files not followed" "$bears" 'for (const f of files) {' 'for (const f of [...files]) {'
fault "untracked files left out"             "$git"    ", ...git('ls-files', '--others', '--exclude-standard', '-z')" ''

[ "${#faults[@]}" -gt 0 ] || { echo "no fault called so: $only" >&2; exit 2; }

prove() {   # prove <what> ...: the copy's proof of those, its output in $out and its exit status in $code
  code=0
  out="$(timeout 600 node "$tmp/$tool" --proof "$@" 2>&1)" || code=$?
}

proofs=()
for ((i = 1; i < ${#faults[@]}; i += 4)); do
  seen=no
  for p in "${proofs[@]}"; do if [ "$p" = "${faults[i]}" ]; then seen=yes; fi; done
  if [ "$seen" = no ]; then proofs+=("${faults[i]}"); fi
done
prove "${proofs[@]}"
if [ "$code" != 0 ]; then
  echo "the proof does not pass on the unchanged copy, so nothing was planted:" >&2
  printf '%s\n' "$out" >&2
  exit 2
fi
echo "unchanged: every proof as it should be (${#proofs[@]})"

missed=0
for ((i = 0; i < ${#faults[@]}; i += 4)); do
  name="${faults[i]}" proof="${faults[i + 1]}"
  node - "$here/$tool" "$tmp/$tool" "${faults[i + 2]}" "${faults[i + 3]}" <<'EOF' || { echo "plant did not apply: $name" >&2; exit 2; }
const [from, to, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(from, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in faults.mjs ${times} times`); process.exit(1); }
fs.writeFileSync(to, was.replace(text, () => put));
EOF
  prove "$proof"
  wrong="$(printf '%s\n' "$out" | grep '^WRONG ' || true)"
  case "$wrong" in
    *" $proof"*) echo "caught  $name" ;;
    *)
      if [ "$code" = 124 ]; then echo "MISSED  $name: the run did not end in ten minutes"; else echo "MISSED  $name"; fi
      printf '%s\n' "$out" | sed 's/^/      said: /'
      missed=$((missed + 1)) ;;
  esac
done

[ "$missed" = 0 ] && echo "every fault caught" || echo "$missed fault(s) missed"
[ "$missed" = 0 ]
