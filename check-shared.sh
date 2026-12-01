#!/usr/bin/env bash
# Compares what every project shares word for word with the templates and prints, per
# project, "in sync" or what differs:
#
#   - the shared text of AGENTS.md: *Start of session* and *Standing rules* (up to
#     *Project constraints*), *The documents you own* without its LICENSE row or a row for
#     a graduated CHANGELOG.md or docs/decisions/, and *Commits* (up to *Build & run*).
#     Everything else in an AGENTS.md is the project's own and is not compared;
#   - the two hooks: .githooks/commit-msg and .githooks/pre-commit against their templates in
#     templates/githooks/, each committed with mode 100755, and core.hooksPath set to
#     .githooks in that clone. A project's .githooks/accepted is its own and not compared;
#   - .claude/settings.json, .claude/hooks/session-start.sh, .claude/hooks/context.mjs and
#     .claude/hooks/shell-guard.mjs against templates/claude/;
#   - .agents/hooks.json and .agents/hooks/agy.mjs against templates/agents/;
#   - from H2 on, for a project whose manifest has a "**House interface:** up to H<n>" line,
#     its copy of the house kit, found by the stamp kit/copy-kit.sh committed beside it, against
#     kit/web/ at the tag H<n> without its tests.
#
# Beside that it names, for a project whose manifest has a "**House interface:** up to H<n>"
# line, how far it is against the last change in interface/INTERFACE.md, and how many requests
# for the house interface its STATUS.md holds; and, for every project, how many entries for the
# house rules (rule 15). None of these is a difference: a project behind brings the changes in
# through a Round of its own, a kit session answers the requests (KIT.md), and a collection
# decides the entries (COLLECT.md).
#
# Every folder in the projects folder is a project: one that is no git repository (a
# worktree's .git file counts as one) or has no AGENTS.md is shown as differing, never
# skipped.
#
# Usage: bash check-shared.sh [projects-folder]   (default: the Projects folder beside
# this one). Exit status 1 when any project differs.

here="$(cd "$(dirname "$0")" && pwd)"
projects="${1:-$here/../Projects}"
template="$here/templates/AGENTS.md"

latest="$(tr -d '\r' 2> /dev/null < "$here/interface/INTERFACE.md" | sed -n 's/^- \*\*H\([0-9][0-9]*\)\*\*.*/\1/p' | tail -n 1)"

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

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

# kit_at <n> — the folder holding the web kit at the tag H<n>, without its tests, as
# kit/copy-kit.sh copies it; fails when house-style has no such tag.
kit_at() {
  local at="$scratch/H$1"
  if [ ! -d "$at" ]; then
    git -C "$here" rev-parse -q --verify "refs/tags/H$1" > /dev/null || return 1
    mkdir -p "$at"
    git -C "$here" archive "H$1" kit/web | tar -x -C "$at" || return 1
    rm -rf "$at/kit/web/test"
  fi
  echo "$at/kit/web"
}

# kit_copies <dir> <n> — every kit copy the project has committed (a stamp <folder>.from naming
# a house-style commit, which kit/copy-kit.sh writes beside it) against the kit at H<n>, line
# endings aside: the files that differ, are missing or are added are named.
kit_copies() {
  local dir="$1" have="$2" kit stamp copy f off found=""
  if ! kit="$(kit_at "$have")"; then
    add "house-style has no tag H$have to compare the kit copy with (git fetch --tags there)"
    return
  fi
  while IFS= read -r stamp; do
    [ -f "$dir/$stamp" ] && tr -d '\r' < "$dir/$stamp" | head -n 1 | grep -qE '^house-style [0-9a-f]{40}$' || continue
    found=1
    copy="${stamp%.from}"
    if [ ! -d "$dir/$copy" ]; then
      add "$stamp names a kit copy that is not there"
      continue
    fi
    off=""
    while IFS= read -r f; do
      if [ ! -f "$kit/$f" ] || [ ! -f "$dir/$copy/$f" ] ||
         ! cmp -s <(tr -d '\r' < "$kit/$f") <(tr -d '\r' < "$dir/$copy/$f"); then
        off="${off:+$off, }$f"
      fi
    done < <({ (cd "$kit" && find . -type f); (cd "$dir/$copy" && find . -type f); } | sed 's|^\./||' | sort -u)
    [ -n "$off" ] && add "$copy differs from the house kit at H$have: $off"
  done < <(git -C "$dir" ls-files -- '*.from')
  [ -z "$found" ] && add "no copy of the house kit, at H$have (bash kit/copy-kit.sh in house-style)"
}

status=0
for dir in "$projects"/*/; do
  name="$(basename "$dir")"
  problems=""
  if [ ! -f "$dir/AGENTS.md" ]; then
    add "no AGENTS.md"
  elif ! out="$(diff <(shared "$template") <(shared "$dir/AGENTS.md"))"; then
    add "$out"
  fi
  for hook in commit-msg pre-commit; do
    if [ ! -f "$dir/.githooks/$hook" ]; then
      add "no .githooks/$hook"
    elif ! diff -q <(tr -d '\r' < "$here/templates/githooks/$hook") <(tr -d '\r' < "$dir/.githooks/$hook") > /dev/null; then
      add ".githooks/$hook differs from the template"
    fi
  done
  for file in settings.json hooks/session-start.sh hooks/context.mjs hooks/shell-guard.mjs; do
    if [ ! -f "$dir/.claude/$file" ]; then
      add "no .claude/$file"
    elif ! diff -q <(tr -d '\r' < "$here/templates/claude/$file") <(tr -d '\r' < "$dir/.claude/$file") > /dev/null; then
      add ".claude/$file differs from the template"
    elif [ -e "$dir/.git" ] && [ -z "$(git -C "$dir" ls-files ".claude/$file")" ]; then
      # Not committed, it is on this device only, and every other device runs without it.
      add ".claude/$file is not committed"
    fi
  done
  for file in hooks.json hooks/agy.mjs; do
    if [ ! -f "$dir/.agents/$file" ]; then
      add "no .agents/$file"
    elif ! diff -q <(tr -d '\r' < "$here/templates/agents/$file") <(tr -d '\r' < "$dir/.agents/$file") > /dev/null; then
      add ".agents/$file differs from the template"
    elif [ -e "$dir/.git" ] && [ -z "$(git -C "$dir" ls-files ".agents/$file")" ]; then
      add ".agents/$file is not committed"
    fi
  done
  if [ ! -e "$dir/.git" ]; then
    add "not a git repository"
  else
    if [ "$(git -C "$dir" config core.hooksPath)" != ".githooks" ]; then
      add "core.hooksPath is not .githooks"
    fi
    # Without the executable bit git on Linux and macOS skips a hook without a word.
    for hook in commit-msg pre-commit; do
      case "$(git -C "$dir" ls-files -s ".githooks/$hook")" in
        100755*) ;;
        "") [ -f "$dir/.githooks/$hook" ] && add ".githooks/$hook is not committed" ;;
        *) add ".githooks/$hook is not committed as executable (git add --chmod=+x)" ;;
      esac
    done
  fi
  note=""
  have="$(tr -d '\r' 2> /dev/null < "$dir/PROJECT_MANIFEST.md" | sed -n 's/.*\*\*House interface:\*\* up to H\([0-9][0-9]*\).*/\1/p' | head -n 1)"
  # H1 was the interface in words only; the kit is copied from H2 on.
  if [ -n "$have" ] && [ "$have" -ge 2 ] && [ -e "$dir/.git" ]; then
    kit_copies "$dir" "$have"
  fi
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
  rules="$(tr -d '\r' 2> /dev/null < "$dir/STATUS.md" | grep -c '^[[:space:]]*- \*\*For the house rules:\*\*')"
  [ "${rules:-0}" -gt 0 ] && note="$note ($rules entr$([ "$rules" = 1 ] && echo y || echo ies) for the house rules, for COLLECT.md)"
  if [ -z "$problems" ]; then
    echo "$name: in sync$note"
  else
    echo "$name: DIFFERS$note"
    echo "$problems" | sed 's/^/    /'
    status=1
  fi
done
exit $status
