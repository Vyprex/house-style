#!/usr/bin/env bash
# Compares the shared text of every project's CLAUDE.md with templates/CLAUDE.md and
# prints, per project, "in sync" or the lines that differ.
#
# Shared text: *Start of session* and *Standing rules* (up to *Project constraints*),
# *The documents you own* without its LICENSE row, and *Commits* (up to *Build & run*).
# Everything else in a CLAUDE.md is the project's own and is not compared.
#
# Usage: bash check-shared.sh [projects-folder]   (default: the Projects folder beside
# this one). Exit status 1 when any project differs.

here="$(cd "$(dirname "$0")" && pwd)"
projects="${1:-$here/../Projects}"
template="$here/templates/CLAUDE.md"

shared() {
  tr -d '\r' < "$1" | awk '
    /^## Start of session/        { on = 1 }
    /^### Project constraints/    { on = 0 }
    /^### The documents you own/  { on = 1 }
    /^## Build & run/             { on = 0 }
    on && /^\| `LICENSE`/         { next }
    on                            { print }
  '
}

status=0
for dir in "$projects"/*/; do
  name="$(basename "$dir")"
  [ -d "$dir/.git" ] && [ -f "$dir/CLAUDE.md" ] || continue
  if out="$(diff <(shared "$template") <(shared "$dir/CLAUDE.md"))"; then
    echo "$name: in sync"
  else
    echo "$name: DIFFERS"
    echo "$out" | sed 's/^/    /'
    status=1
  fi
done
exit $status
