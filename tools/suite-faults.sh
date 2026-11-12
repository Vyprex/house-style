#!/usr/bin/env bash
# Every fault of one kit suite, planted and run by kit/web/test/faults.mjs, the suite named by
# hand. A change not yet committed needs no name: `faults.mjs --changed` takes the faults planted
# in a file that differs from the last commit and every fault of a suite such a file is part of,
# so a change to how a suite waits or reads runs all of that suite's. This is for a suite whose
# files are as the last commit has them.
#   bash tools/suite-faults.sh <suite> [faults.mjs options, e.g. --at-once 2]
# Its output and exit status are faults.mjs's. The faults are chosen by name, so one of another
# suite whose check starts with such a name runs too.
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
suite="${1:?the suite: list-options, layers, list, ...}"; shift
mapfile -t names < <(node "$repo/kit/web/test/faults.mjs" --list | grep -F "  [$suite]  " | sed "s/  \[$suite\]  .*//")
[ "${#names[@]}" -gt 0 ] || { echo "suite-faults: no fault of a suite $suite" >&2; exit 1; }
echo "${#names[@]} faults of $suite"
node "$repo/kit/web/test/faults.mjs" "${names[@]}" "$@"
