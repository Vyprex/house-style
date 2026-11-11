#!/usr/bin/env bash
# One kit suite run several times, a number of them at once, from the working files: whether it
# passes each time under the load of its own copies, and how long a run takes then. After a change
# to how a suite waits; the plan's one command for every suite (STATUS.md) will take its place.
#   bash tools/suite-repeat.sh <suite> [rounds (3)] [at once (4)]
# Each run's line: its exit status, the suite's closing line, its seconds, its failed checks; then
# every FAIL line. Exit status 1 when any run failed.
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
suite="${1:?the suite: list-options, layers, list, ...}"; rounds="${2:-3}"; at_once="${3:-4}"
[ -f "$repo/kit/web/test/$suite.test.mjs" ] || { echo "suite-repeat: no suite $suite" >&2; exit 1; }
logs="$(mktemp -d)"
trap 'rm -rf "$logs"' EXIT
for round in $(seq "$rounds"); do
  for i in $(seq "$at_once"); do
    (
      log="$logs/$round-$i.log"; began=$(date +%s); status=0
      node "$repo/kit/web/test/$suite.test.mjs" > "$log" 2>&1 || status=$?
      echo "round $round run $i: exit $status, $(tail -n 1 "$log"), $(( $(date +%s) - began )) s, $(grep -c '^FAIL' "$log" || true) failed"
      [ "$status" -eq 0 ] || touch "$logs/failed"
    ) &
  done
  wait
done
grep -h '^FAIL' "$logs"/*.log | cut -c1-300 || true
[ ! -e "$logs/failed" ]
