#!/usr/bin/env bash
# Copies the shared hooks and templates/claude/ into a project, adds the .gitattributes and
# .gitignore lines they need, and stages them, the hooks executable.
# Usage: carry-files.sh <project folder>
set -euo pipefail
dir="$1"
house="$(cd "$(dirname "$0")/.." && pwd)"
cd "$dir"
mkdir -p .githooks .claude/hooks
cp "$house/templates/githooks/commit-msg" "$house/templates/githooks/pre-commit" .githooks/
cp "$house/templates/claude/settings.json" .claude/settings.json
cp "$house/templates/claude/hooks/session-start.sh" .claude/hooks/session-start.sh
touch .gitattributes .gitignore
if ! tr -d '\r' < .gitattributes | grep -qx '\.claude/hooks/\* text eol=lf'; then
  printf '\n# The start-of-session check runs under bash, so it keeps LF endings\n.claude/hooks/* text eol=lf\n' >> .gitattributes
fi
if ! tr -d '\r' < .gitignore | grep -qx '\.claude/settings\.local\.json'; then
  printf '\n# Claude Code settings of this device alone; .claude/ itself is committed\n.claude/settings.local.json\n' >> .gitignore
fi
git config core.hooksPath .githooks
git add --chmod=+x .githooks/commit-msg .githooks/pre-commit
git add .claude/settings.json .claude/hooks/session-start.sh .gitattributes .gitignore
echo "$dir: files carried"
