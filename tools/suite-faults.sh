#!/usr/bin/env bash
# Every fault of one kit suite, planted and run by kit/web/test/faults.mjs, the suite named by
# hand. The gate of a change, `faults.mjs --changed <rev>`, takes only the faults planted where the
# change is and the new or edited, and leaves a suite's other faults to a whole run. This is for a
# suite to be run whole: its test file or page changed, and no whole run waited for.
#   bash tools/suite-faults.sh <suite> [faults.mjs options, e.g. --at-once 2]
# Its output and exit status are faults.mjs's. The faults are chosen by name, so one of another
# suite whose check starts with such a name runs too.
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
suite="${1:?the suite: list-options, layers, list, ...}"; shift
# --list names every fault only with --whole (it lists them and runs nothing).
mapfile -t names < <(node "$repo/kit/web/test/faults.mjs" --list --whole tag | grep -F "  [$suite]  " | sed "s/  \[$suite\]  .*//")
[ "${#names[@]}" -gt 0 ] || { echo "suite-faults: no fault of a suite $suite" >&2; exit 1; }
echo "${#names[@]} faults of $suite"
node "$repo/kit/web/test/faults.mjs" "${names[@]}" "$@"
