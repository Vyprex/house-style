#!/usr/bin/env bash
# Compares what every project shares word for word with the templates and prints, per
# project, "in sync" or what differs:
#
#   - the shared text of CLAUDE.md: *Start of session* and *Standing rules* (up to
#     *Project constraints*), *The documents you own* without its LICENSE row or a row for
#     a graduated CHANGELOG.md or docs/decisions/, and *Commits* (up to *Build & run*).
#     Everything else in a CLAUDE.md is the project's own and is not compared;
#   - the commit-msg hook: .githooks/commit-msg against templates/githooks/commit-msg,
#     committed with mode 100755, and core.hooksPath set to .githooks in that clone;
#   - the pre-push search: the template's grep line in DEVELOPMENT.md, *Publishing*.
#
# Beside that it names, for a project whose manifest has a "**House interface:** up to H<n>"
# line, how far it is against the last change in interface/INTERFACE.md, and how many requests
# for the house interface its STATUS.md holds. Neither is a difference: a project behind brings
# the changes in through a Round of its own, and a kit session answers the requests (KIT.md).
#
# Every folder in the projects folder is a project: one that is no git repository (a
# worktree's .git file counts as one) or has no CLAUDE.md is shown as differing, never
# skipped.
#
# Usage: bash check-shared.sh [projects-folder]   (default: the Projects folder beside
# this one). Exit status 1 when any project differs, 2 when the template's search line
# cannot be read.

here="$(cd "$(dirname "$0")" && pwd)"
projects="${1:-$here/../Projects}"
template="$here/templates/CLAUDE.md"
hook="$here/templates/githooks/commit-msg"
search="$(tr -d '\r' < "$here/templates/DEVELOPMENT.md" | sed -n 's/^[[:space:]]*\(grep -n -i -E .*\)$/\1/p')"

latest="$(tr -d '\r' 2> /dev/null < "$here/interface/INTERFACE.md" | sed -n 's/^- \*\*H\([0-9][0-9]*\)\*\*.*/\1/p' | tail -n 1)"

if [ -z "$search" ]; then
  echo "check-shared: no 'grep -n -i -E' line in templates/DEVELOPMENT.md to compare against" >&2
  exit 2
fi

shared() {
  tr -d '\r' < "$1" | awk '
    /^## Start of session/        { on = 1 }
    /^### Project constraints/    { on = 0 }
    /^### The documents you own/  { on = 1 }
    /^## Build & run/             { on = 0 }
    on && /^\| `(LICENSE|CHANGELOG\.md|docs\/decisions)/ { next }
    on                            { print }
  '
}

add() {
  problems="${problems:+$problems
}$1"
}

status=0
for dir in "$projects"/*/; do
  name="$(basename "$dir")"
  problems=""
  if [ ! -f "$dir/CLAUDE.md" ]; then
    add "no CLAUDE.md"
  elif ! out="$(diff <(shared "$template") <(shared "$dir/CLAUDE.md"))"; then
    add "$out"
  fi
  if [ ! -f "$dir/.githooks/commit-msg" ]; then
    add "no .githooks/commit-msg"
  elif ! diff -q <(tr -d '\r' < "$hook") <(tr -d '\r' < "$dir/.githooks/commit-msg") > /dev/null; then
    add ".githooks/commit-msg differs from the template"
  fi
  if [ ! -e "$dir/.git" ]; then
    add "not a git repository"
  else
    if [ "$(git -C "$dir" config core.hooksPath)" != ".githooks" ]; then
      add "core.hooksPath is not .githooks"
    fi
    # Without the executable bit git on Linux and macOS skips the hook without a word.
    case "$(git -C "$dir" ls-files -s .githooks/commit-msg)" in
      100755*) ;;
      *) add ".githooks/commit-msg is not committed as executable (git add --chmod=+x)" ;;
    esac
  fi
  if ! tr -d '\r' 2> /dev/null < "$dir/DEVELOPMENT.md" | grep -qF -- "$search"; then
    add "DEVELOPMENT.md lacks the template's pre-push search"
  fi
  note=""
  have="$(tr -d '\r' 2> /dev/null < "$dir/PROJECT_MANIFEST.md" | sed -n 's/.*\*\*House interface:\*\* up to H\([0-9][0-9]*\).*/\1/p' | head -n 1)"
  if [ -n "$have" ] && [ -n "$latest" ]; then
    if [ "$have" -lt "$latest" ]; then
      note=" (house interface: H$have of H$latest, behind"
    else
      note=" (house interface: H$have, current"
    fi
    asks="$(tr -d '\r' 2> /dev/null < "$dir/STATUS.md" | grep -c '^[[:space:]]*- \*\*For the house interface:\*\*')"
    [ "$asks" -gt 0 ] && note="$note; $asks open request(s) for KIT.md"
    note="$note)"
  fi
  if [ -z "$problems" ]; then
    echo "$name: in sync$note"
  else
    echo "$name: DIFFERS$note"
    echo "$problems" | sed 's/^/    /'
    status=1
  fi
done
exit $status
