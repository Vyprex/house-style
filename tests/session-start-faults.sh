#!/usr/bin/env bash
# Plants each fault in a copy of the start-of-session check and runs its checks,
# tests/session-start.sh, on it (SESSION_START), to see that they catch every one: a fault no
# check fails on is printed as MISSED. Stops at a plant that does not apply, so a fault is never
# counted caught on an unchanged copy. Four at once, about 6 minutes for four (12-13).
# Usage: bash tests/session-start-faults.sh [fault name...] (all of them without one). Exit
# status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
hook="$here/templates/claude/hooks/session-start.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
at_once=4 n=0

only=("$@")
plant() {   # plant <name> <text once in hook> <replacement>
  if [ ${#only[@]} -gt 0 ]; then
    local o hit=
    for o in "${only[@]}"; do [ "$o" = "$1" ] && hit=1; done
    [ -n "$hit" ] || return 0
  fi
  n=$((n + 1))
  local copy="$tmp/$n.sh"
  node - "$hook" "$copy" "$2" "$3" <<'EOF' || { echo "plant did not apply: $1" >&2; exit 2; }
const [src, dst, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(src, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in ${src} ${times} times`); process.exit(1); }
fs.writeFileSync(dst, was.replace(text, () => put));
EOF
  {
    # The run's output kept first: session-start.sh exits 1 on the fault, which in a pipe
    # under pipefail would read as nothing caught.
    out="$(SESSION_START="$copy" bash "$here/tests/session-start.sh" 2>&1 || true)"
    if printf '%s\n' "$out" | grep -q '^FAIL  session-start:'; then echo "caught  $1"
    else echo "MISSED  $1"; fi
  } > "$tmp/$n.result" &
  if [ $((n % at_once)) = 0 ]; then wait; fi
}

# This clone's own branch
plant "own fetch never done"                'fetch .' ':'
plant "own fast-forward never done"         '&& git merge --ff-only' '&& false && git merge --ff-only'
plant "own fast-forwarded whatever it holds" '[ -z "$(why_not . "${ahead:-0}")" ] &&' 'true &&'
plant "AGENTS.md coming not said"           '-- AGENTS.md CLAUDE.md' '-- NONE'
plant "commits not pushed never said"       '[ "${ahead:-0}" -gt 0 ] && say "$branch has' 'false && say "$branch has'
plant "a detached HEAD never said"          'say "HEAD is detached' ': "HEAD is detached'
plant "no remote branch never said"         'say "$branch has no remote branch' ': "$branch has no remote branch'
plant "other branches never looked at"      '--not --remotes)" -gt 0 ]' '--not --remotes)" -gt 99 ]'
plant "untracked files not counted"         'git status --porcelain | wc -l' 'git status --porcelain --untracked-files=no | wc -l'
plant "a stash never said"                  'git stash list | wc -l' 'true | wc -l'
plant "the memory index counted"            "grep -v '^MEMORY\\.md\$'" "grep -v '^NONE\$'"
plant "memory and layout from the worktree" 'common="$(git rev-parse --path-format=absolute --git-common-dir)/.."' 'common="$(git rev-parse --show-toplevel)"'
plant "the AGENTS.md guard never warns"     'say "AGENTS.md was not auto-loaded' ': "AGENTS.md was not auto-loaded'
plant "the agy host not skipped"            '[ "${HOUSE_SESSION_HOST:-}" != "agy" ]' 'true'
# Why one cannot be fast-forwarded
plant "uncommitted files not looked at"     'elif [ -n "$(git -C "$1" status --porcelain)" ]' 'elif false'
plant "a commit of its own not looked at"   'if [ "$2" -gt 0 ]; then echo' 'if false; then echo'
# The other clones
plant "no other clone looked at"            'other "$d" > "$jobs/$i" 2>&1 &' ': > "$jobs/$i" &'
plant "another clone never fetched"         'fetch "$1"' ':'
plant "another clone never fast-forwarded"  "git -C \"\$1\" merge --ff-only --quiet '@{u}' > /dev/null 2>&1 && return 0" 'return 0'
plant "a failed fast-forward not named"     '    why="its fast-forward failed"' '    return 0'
plant "house-style and Specs not others"    '"$root/house-style" "$root/Specs" "$root"/Projects/*' '"$root"/Projects/*'
plant "no layout from house-style or Specs" '*/house-style | */Specs) root="${top%/*}" ;;' '*/house-style | */Specs) root= ;;'
plant "no layout from a project"            '*/Projects/*) root="${top%/Projects/*}";' '*/Projects/*) root=;'
plant "a folder deeper taken for a project" '[ "$root/Projects/${top##*/}" = "$top" ] || root=' 'true || root='
plant "a folder not a clone taken for one"  '[ "$d" != "$top" ] && [ -e "$d/.git" ] || continue' '[ "$d" != "$top" ] || continue'
plant "this clone among the others"         '[ "$d" != "$top" ] && [ -e' '[ -e'
plant "the others not waited for"           '  wait
  for ((k' '  for ((k'
plant "the others never said"               'for ((k = 1; k <= i; k++)); do cat "$jobs/$k"; done' ':'
# The house interface behind house-style's latest tag
plant "behind the latest tag never said"    'say "the house interface here' ': "the house interface here'
plant "tags sorted as text"                 '--sort=-v:refname' '--sort=-refname'
plant "said at the latest tag too"          '[ "$have" -lt "$latest" ]' '[ "$have" -le "$latest" ]'
plant "a tag that is no number taken"       "grep -m 1 -x 'H[0-9][0-9]*'" 'head -n 1'
# What is to be done on this device
plant "a device's tasks never said"         'say "DEVICES.md holds $n task' ': "DEVICES.md holds $n task'
plant "every section's tasks counted"       'on=($0==s); next' 'on=1; next'
plant "any line counted as a task"          'on && /^- /{k++}' 'on{k++}'
plant "the name's spaces kept"             " | tr -d '[:space:]')\"" ')"'
plant "an unnamed device never told"        'say "DEVICES.md holds tasks for' ': "DEVICES.md holds tasks for'
plant "a section of prose named"            'h != "" && /^- / &&' 'h != "" &&'
plant "tasks read from before the fast-forward" 'if [ -f DEVICES.md ]; then' 'if git cat-file -e "${was:-HEAD}:DEVICES.md" 2> /dev/null; then'
wait

for ((k = 1; k <= n; k++)); do cat "$tmp/$k.result"; done
missed=$(cat "$tmp"/*.result | grep -c '^MISSED' || true)
echo "$n ran, $((n - missed)) caught, $missed missed"
[ "$missed" = 0 ]
