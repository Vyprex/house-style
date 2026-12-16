#!/usr/bin/env bash
# For each commit since H8 touching kit/, checks/ or tests/: the gate's list of that commit alone
# (faults.mjs --changed <commit>^ --list, at the commit, in a scratch worktree). Nothing is run.
# Usage: bash kit/measure/gate-per-commit.sh <scratch folder>, from the repository's top, after
# `git worktree add --detach <scratch folder>/wt HEAD`; g-<commit>.txt written there, one kept on a rerun.
# Then: node kit/measure/gate-history.mjs . <scratch> d6101b6=<names gate-reads-audit.mjs gives as not or outside>
set -euo pipefail
S="${1:?the scratch folder}"
cd "$(git rev-parse --show-toplevel)"
commits=$(git log --format=%h H8..HEAD -- kit checks tests)
cd "$S/wt"
for c in $commits; do
    out="$S/g-$c.txt"
    if [ -s "$out" ] && grep -q ' faults$' "$out"; then echo "$c kept"; continue; fi
    git checkout -q --detach "$c"
    node kit/web/test/faults.mjs --changed "$c^" --list > "$out" 2>&1 || { echo "$c: faults.mjs exited $?"; tail -5 "$out"; exit 1; }
    echo "$c $(grep ' faults$' "$out")"
done
echo done
