#!/usr/bin/env bash
# Compares what every project shares word for word with the templates and prints, per
# project, "in sync" or what differs:
#
#   - the shared text of CLAUDE.md: *Start of session* and *Standing rules* (up to
#     *Project constraints*), *The documents you own* without its LICENSE row, and
#     *Commits* (up to *Build & run*). Everything else in a CLAUDE.md is the project's own
#     and is not compared;
#   - the commit-msg hook: .githooks/commit-msg against templates/githooks/commit-msg,
#     and core.hooksPath set to .githooks in that clone.
#
# Usage: bash check-shared.sh [projects-folder]   (default: the Projects folder beside
# this one). Exit status 1 when any project differs.

here="$(cd "$(dirname "$0")" && pwd)"
projects="${1:-$here/../Projects}"
template="$here/templates/CLAUDE.md"
hook="$here/templates/githooks/commit-msg"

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
  problems=""
  if ! out="$(diff <(shared "$template") <(shared "$dir/CLAUDE.md"))"; then
    problems="$out"
  fi
  if [ ! -f "$dir/.githooks/commit-msg" ]; then
    problems="${problems:+$problems
}no .githooks/commit-msg"
  elif ! diff -q <(tr -d '\r' < "$hook") <(tr -d '\r' < "$dir/.githooks/commit-msg") > /dev/null; then
    problems="${problems:+$problems
}.githooks/commit-msg differs from the template"
  fi
  if [ "$(git -C "$dir" config core.hooksPath)" != ".githooks" ]; then
    problems="${problems:+$problems
}core.hooksPath is not .githooks"
  fi
  if [ -z "$problems" ]; then
    echo "$name: in sync"
  else
    echo "$name: DIFFERS"
    echo "$problems" | sed 's/^/    /'
    status=1
  fi
done
exit $status
