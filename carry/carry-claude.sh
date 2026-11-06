#!/usr/bin/env bash
# Rewrites a project's CLAUDE.md with the template's shared text, keeping what is the
# project's own: the part before *Start of session*, *Project constraints*, its LICENSE /
# CHANGELOG.md / docs/decisions rows of the documents table, and everything from *Build & run*.
# Usage: carry-claude.sh <project folder>
set -euo pipefail
dir="$1"
tmpl="$(cd "$(dirname "$0")/.." && pwd)/templates/CLAUDE.md"
proj="$dir/CLAUDE.md"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
tr -d '\r' < "$tmpl" > "$work/t"
tr -d '\r' < "$proj" > "$work/p"

for h in '## Start of session' '### Project constraints' '### The documents you own' '## Commits' '## Build & run'; do
  grep -qx -- "$h" "$work/p" || { echo "$proj: no heading '$h'" >&2; exit 1; }
done

# part <file> <from heading> <to heading or empty>: the lines from one heading up to the next.
part() {
  awk -v a="$2" -v b="$3" '$0 == a { on = 1 } b != "" && $0 == b { on = 0 } on' "$1"
}
awk '$0 == "## Start of session" { exit } { print }' "$work/p" > "$work/out"
part "$work/t" '## Start of session' '### Project constraints' >> "$work/out"
part "$work/p" '### Project constraints' '### The documents you own' >> "$work/out"
grep -E '^\| `(LICENSE|CHANGELOG\.md|docs/decisions)' "$work/p" > "$work/own" || true
part "$work/t" '### The documents you own' '## Build & run' |
  awk -v own="$work/own" '
    /^\| `LICENSE`/ { while ((getline l < own) > 0) print l; next }
    { print }' >> "$work/out"
part "$work/p" '## Build & run' '' >> "$work/out"
cp "$work/out" "$proj"
echo "$proj: rewritten"
