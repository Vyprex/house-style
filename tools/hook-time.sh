#!/bin/bash
# How long a pre-commit or commit-msg hook takes on a commit of a given size, against another: a
# measurement to read, deciding and changing nothing. In a scratch clone of house-style,
# STATUS.md, LESSONS.md and README.md each gain a line and <files> new one-line files are added
# (default 0), all staged; each hook then runs <runs> times (default 5), in turn, given the last
# commit's message as its file (which a pre-commit hook ignores), and each time is printed.
#   bash tools/hook-time.sh <hook-a> <hook-b> [files] [runs]
# e.g. the committed shared hook against the one on disk:
#   git show HEAD:templates/githooks/pre-commit > old; bash tools/hook-time.sh old templates/githooks/pre-commit 30
# A hook that runs another by its own path (house-style's .githooks/) is timed from a copy of
# its folder that holds that other at the same path.
# Stops at its first failure (DEVELOPMENT.windows.md); a hook's own refusal is a time, not one.
set -euo pipefail

a=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
b=$(cd "$(dirname "$2")" && pwd)/$(basename "$2")
files=${3:-0}
runs=${4:-5}
here=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

git clone -q "$here" "$tmp/clone"
cd "$tmp/clone"
git config core.autocrlf false
for f in STATUS.md LESSONS.md README.md; do echo "a line" >> "$f"; done
for i in $(seq "$files"); do echo "line $i" > "added-$i.txt"; done
git add -A
git log -1 --format=%B > "$tmp/msg"

ms() { local s; s=$(date +%s%N); sh "$1" "$tmp/msg" > /dev/null 2>&1 || true; echo $(( ($(date +%s%N) - s) / 1000000 )); }
for r in $(seq "$runs"); do
  echo "run $r: $(basename "$a") $(ms "$a") ms, $(basename "$b") $(ms "$b") ms"
done
