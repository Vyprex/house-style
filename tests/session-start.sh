#!/usr/bin/env bash
# The start-of-session check's checks: tests/tooling.sh runs them in its run, and
# tests/session-start-faults.sh alone, which plants each fault in a copy of the check and needs
# only these.
# Each case a fresh clone of a scratch remote, with HOME in the scratch folder so the auto
# memory folder is the test's own; the other clones in a scratch layout of README *The
# folders*. SESSION_START points at another copy of the check, to see these checks fail on a
# planted fault.
# Usage: bash tests/session-start.sh. Exit status 1 when any check fails.

alone=
if [ "${BASH_SOURCE[0]}" = "$0" ]; then   # run alone, not from tests/tooling.sh
  alone=1
  here="$(cd "$(dirname "$0")/.." && pwd)"
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  failures=0
  pass() { echo "ok    $1"; }
  fail() { echo "FAIL  $1"; failures=$((failures + 1)); }
fi

ss_hook="${SESSION_START:-$here/templates/claude/hooks/session-start.sh}"
ss="$tmp/ss"
mkdir -p "$ss/home"
git init -q --bare -b main "$ss/remote.git"
ss_config() {
  git -C "$1" config user.name test
  git -C "$1" config user.email test@example.invalid
  git -C "$1" config core.autocrlf false
}
git clone -q "$ss/remote.git" "$ss/seed" 2> /dev/null
ss_config "$ss/seed"
printf '%s\n' 'ignored/' > "$ss/seed/.gitignore"
git -C "$ss/seed" add -A && git -C "$ss/seed" commit -q -m "Seed" -m "Body." && git -C "$ss/seed" push -q origin main 2> /dev/null
n=0
fresh() {   # a new clone of the remote, its path in $c
  n=$((n + 1)); c="$ss/c$n"
  # autocrlf off from the start: set after the checkout, it leaves a CRLF file looking changed.
  git clone -q -c core.autocrlf=false "$ss/remote.git" "$c" 2> /dev/null && ss_config "$c"
}
check() {   # runs the check in $c, its output in $out and its exit status in $code
  out="$(HOME="$ss/home" CLAUDE_PROJECT_DIR="$c" bash "$ss_hook" 2>&1)"; code=$?
}
says()  { if [ "$code" = 0 ] && printf '%s\n' "$out" | grep -qE "$2"; then pass "$1"; else fail "$1"; fi; }
quiet() { if [ "$code" = 0 ] && [ -z "$out" ]; then pass "$1"; else fail "$1"; printf '%s\n' "$out" | sed 's/^/      said: /'; fi; }
# The folder Claude Code keeps a repository's memory in, named here independently of the check.
memory() {
  local top
  top="$(cygpath -m "$1" 2> /dev/null || (cd "$1" && pwd))"
  printf '%s' "$ss/home/.claude/projects/$(printf '%s' "$top" | tr -c 'A-Za-z0-9' '-')/memory"
}
remote() {   # remote <bare> <clone>: a scratch remote with one commit, and a clone of it
  git init -q --bare -b main "$1"
  git clone -q -c core.autocrlf=false "$1" "$2" 2> /dev/null && ss_config "$2"
  : > "$2/seed" && git -C "$2" add -A && git -C "$2" commit -q -m "Seed" -m "Body." &&
    git -C "$2" push -q -u origin main 2> /dev/null
}
further() {   # further <bare> [file]: one commit more on the remote, from a clone of its own
  local w
  w="$(mktemp -d "$ss/push.XXXXXX")/w"
  git clone -q -c core.autocrlf=false "$1" "$w" 2> /dev/null && ss_config "$w"
  printf '%s\n' "$RANDOM" >> "$w/${2:-b}" && git -C "$w" add -A &&
    git -C "$w" commit -q -m "Further" -m "Body." && git -C "$w" push -q origin main 2> /dev/null
}
# At the remote's own main, asked of the remote: the clone's view of it moves only by a fetch.
at_remote() { [ "$(git -C "$1" rev-parse HEAD)" = "$(git -C "$1" ls-remote origin refs/heads/main | cut -f1)" ]; }

fresh; check
quiet "session-start: a clean clone says nothing"
fresh; mkdir -p "$(memory "$c")" && : > "$(memory "$c")/MEMORY.md"; check
quiet "session-start: ... and with the auto memory index alone"
fresh; mkdir -p "$c/ignored" && : > "$c/ignored/build.out"; check
quiet "session-start: a git-ignored file is not counted"
fresh; further "$ss/remote.git"; check
says "session-start: a branch behind its remote, after a fetch, is brought up to date, and said" \
  '^- main was 1 commit\(s\) behind origin/main and is brought up to date\.$'
at_remote "$c" && pass "session-start: ... its HEAD now its remote's" || fail "session-start: ... its HEAD now its remote's"
fresh; further "$ss/remote.git"; : > "$c/u"; check
says "session-start: behind, with a file uncommitted: named" '^- main is 1 commit\(s\) behind origin/main\.$'
at_remote "$c" && fail "session-start: ... and left where it was" || pass "session-start: ... and left where it was"
fresh; : > "$c/own" && git -C "$c" add -A && git -C "$c" commit -q -m "Own" -m "Body."; further "$ss/remote.git"; check
says "session-start: behind, with a commit of its own: named" '^- main is 1 commit\(s\) behind origin/main\.$'
remote "$ss/agents.git" "$ss/agents"; further "$ss/agents.git" AGENTS.md; c="$ss/agents"; check
says "session-start: AGENTS.md among what came: read again" \
  '^- main was 1 commit\(s\) behind origin/main and is brought up to date; changed with it: AGENTS\.md, read again now\.$'
c="$ss/agents"; further "$ss/agents.git"; check
says "session-start: ... and not when it is not" 'brought up to date\.$'
fresh; : > "$c/a" && git -C "$c" add -A && git -C "$c" commit -q -m "A" -m "Body."; check
says "session-start: a commit not pushed" '^- main has 1 commit\(s\) not pushed to origin/main\.$'
fresh; git -C "$c" checkout -q -b side && : > "$c/s" && git -C "$c" add -A && git -C "$c" commit -q -m "S" -m "Body." && git -C "$c" checkout -q main; check
says "session-start: another branch with commits on no remote" '^- other branch\(es\) with commits on no remote: side\.$'
fresh; git -C "$c" branch -q merged; check
quiet "session-start: another branch with nothing of its own says nothing"
fresh; : > "$c/u"; printf '%s\n' changed >> "$c/.gitignore"; check
says "session-start: files changed and untracked" '^- 2 file\(s\) changed or untracked, not committed\.$'
fresh; printf '%s\n' stashed >> "$c/.gitignore" && git -C "$c" stash -q; check
says "session-start: a stash" '^- 1 stash\(es\)\.$'
fresh; git -C "$c" checkout -q -b local --no-track; check
says "session-start: a branch with no remote branch" '^- local has no remote branch'
fresh; git -C "$c" checkout -q --detach; check
says "session-start: a detached HEAD" '^- HEAD is detached'
fresh; mkdir -p "$(memory "$c")" && : > "$(memory "$c")/MEMORY.md" && : > "$(memory "$c")/a-lesson.md"; check
says "session-start: an auto memory file left on this device" '^- 1 auto memory file\(s\) on this device'
git -C "$c" worktree add -q "$ss/wt" 2> /dev/null; main="$c"; c="$ss/wt"; check
says "session-start: ... found from a worktree too, in its repository's folder" 'auto memory file\(s\) on this device'
c="$main"; rm -rf "$(memory "$c")"
fresh; git -C "$c" remote set-url origin "$ss/gone.git"; check
quiet "session-start: offline, the fetch failing, it says nothing"
c="$ss/plain"; mkdir -p "$c"; check
quiet "session-start: outside a git repository it says nothing"
# AGENTS.md auto-load guard: warns in Claude Code when AGENTS.md exists without CLAUDE.md
# and ~/.claude/settings.json lacks cc-plugin-agents-md with claude-md-or-agents-md or agents-md.
fresh; printf '# Rules\n' > "$c/AGENTS.md" && git -C "$c" add -A && git -C "$c" commit -q -m "Agents" -m "Body." && git -C "$c" push -q origin main 2> /dev/null
rm -f "$ss/home/.claude/settings.json"; check
says "session-start: AGENTS.md with no ~/.claude/settings.json warns" 'AGENTS\.md was not auto-loaded.*read AGENTS\.md now'
mkdir -p "$ss/home/.claude"
printf '{"pluginConfigs":{"cc-plugin-agents-md@builtin":{"options":{"instructionFiles":"claude-md"}}}}\n' > "$ss/home/.claude/settings.json"; check
says "session-start: AGENTS.md with claude-md setting warns" 'AGENTS\.md was not auto-loaded'
printf '{"pluginConfigs":{"other-plugin":{"options":{"instructionFiles":"agents-md"}}}}\n' > "$ss/home/.claude/settings.json"; check
says "session-start: AGENTS.md with another plugin's setting warns" 'AGENTS\.md was not auto-loaded'
printf '{"pluginConfigs":{"cc-plugin-agents-md@builtin":{"options":{"instructionFiles":"claude-md-or-agents-md"}}}}\n' > "$ss/home/.claude/settings.json"; check
quiet "session-start: AGENTS.md with claude-md-or-agents-md setting says nothing"
printf '{"pluginConfigs":{"cc-plugin-agents-md@builtin":{"options":{"instructionFiles":"agents-md"}}}}\n' > "$ss/home/.claude/settings.json"; check
quiet "session-start: AGENTS.md with agents-md setting says nothing"
rm -f "$ss/home/.claude/settings.json"
out="$(HOME="$ss/home" CLAUDE_PROJECT_DIR="$c" HOUSE_SESSION_HOST=agy bash "$ss_hook" 2>&1)"; code=$?
quiet "session-start: AGENTS.md under agy host skips Claude Code setting guard"
printf '# Legacy\n' > "$c/CLAUDE.md" && git -C "$c" add -A && git -C "$c" commit -q -m "Legacy" -m "Body." && git -C "$c" push -q origin main 2> /dev/null
check
quiet "session-start: when CLAUDE.md also exists, guard stays quiet"
# The other clones: a layout as README *The folders* has it, under a folder of any name.
lay="$ss/any/where"
for r in house-style Specs Projects/A Projects/B Projects/C; do remote "$ss/remotes/$r.git" "$lay/$r"; done
mkdir -p "$lay/Projects/not-a-clone"
behind_all() { for r in house-style Specs Projects/B Projects/C; do further "$ss/remotes/$r.git"; done; }
none_behind() {   # none_behind <name> <clone>...: each at its remote's HEAD
  local name="$1" d; shift
  for d in "$@"; do at_remote "$d" || { fail "$name"; echo "      behind: $d"; return; }; done
  pass "$name"
}
behind_all; c="$lay/Projects/A"; check
quiet "session-start: from a project, every other clone fetched and brought up to date, quietly"
none_behind "session-start: ... house-style two up, Specs and the other projects" \
  "$lay/house-style" "$lay/Specs" "$lay/Projects/B" "$lay/Projects/C"
# B's fetch made slower than all this clone's own checks: what it says is waited for.
git -C "$lay/Projects/B" config remote.origin.uploadpack 'sleep 4; git-upload-pack'
further "$ss/remotes/Projects/B.git"; : > "$lay/Projects/B/u"; c="$lay/house-style"; check
says "session-start: from house-style, one behind with a file uncommitted is named, a slow fetch waited for" \
  '^- B: main is 1 commit\(s\) behind origin/main, not brought up to date: something in it is uncommitted\.$'
at_remote "$lay/Projects/B" && fail "session-start: ... and left where it was" || pass "session-start: ... and left where it was"
git -C "$lay/Projects/B" config --unset remote.origin.uploadpack
rm "$lay/Projects/B/u"; git -C "$lay/Projects/B" merge -q --ff-only '@{u}'
: > "$lay/Projects/C/own" && git -C "$lay/Projects/C" add -A && git -C "$lay/Projects/C" commit -q -m "Own" -m "Body."
further "$ss/remotes/Projects/C.git"; c="$lay/Specs"; check
says "session-start: from Specs, one behind with a commit of its own is named" \
  '^- C: main is 1 commit\(s\) behind origin/main, not brought up to date: it has 1 commit\(s\) of its own\.$'
git -C "$lay/Projects/C" reset -q --hard '@{u}'
further "$ss/remotes/Projects/B.git"; : > "$lay/Projects/B/.git/index.lock"; c="$lay/Projects/A"; check
says "session-start: one whose fast-forward fails is named" \
  '^- B: main is 1 commit\(s\) behind origin/main, not brought up to date: its fast-forward failed\.$'
rm "$lay/Projects/B/.git/index.lock"; git -C "$lay/Projects/B" merge -q --ff-only '@{u}'
git -C "$lay/Projects/B" checkout -q --detach; further "$ss/remotes/Projects/B.git"
git -C "$lay/Projects/C" branch -q --unset-upstream; further "$ss/remotes/Projects/C.git"
git -C "$lay/Specs" remote set-url origin "$ss/gone.git"; further "$ss/remotes/Specs.git"
c="$lay/Projects/A"; check
quiet "session-start: one detached, one with no remote branch, one offline: nothing said"
git -C "$lay/Projects/B" checkout -q main; git -C "$lay/Projects/C" branch -q -u origin/main
git -C "$lay/Specs" remote set-url origin "$ss/remotes/Specs.git"
: > "$lay/Projects/A/own" && git -C "$lay/Projects/A" add -A && git -C "$lay/Projects/A" commit -q -m "Own" -m "Body."
further "$ss/remotes/Projects/A.git"; c="$lay/Projects/A"; check
says "session-start: from a project behind with a commit of its own, it is named" '^- main is 1 commit\(s\) behind origin/main\.$'
printf '%s\n' "$out" | grep -q '^- A:' && fail "session-start: ... once, never among the other clones" ||
  pass "session-start: ... once, never among the other clones"
git -C "$lay/Projects/A" reset -q --hard '@{u}'
mkdir -p "$ss/elsewhere/Projects"
remote "$ss/remotes/x.git" "$ss/elsewhere/x"; remote "$ss/remotes/D.git" "$ss/elsewhere/Projects/D"
remote "$ss/remotes/E.git" "$ss/elsewhere/Projects/E/deeper"
further "$ss/remotes/D.git"; further "$ss/remotes/E.git"
for c in "$ss/elsewhere/x" "$ss/elsewhere/Projects/E/deeper"; do check; done
at_remote "$ss/elsewhere/Projects/D" && fail "session-start: a clone outside the layout touches no other" ||
  pass "session-start: a clone outside the layout touches no other"
behind_all; git -C "$lay/Projects/A" worktree add -q "$ss/wt-A" -b wt 2> /dev/null; c="$ss/wt-A"; check
none_behind "session-start: from a project's worktree, its layout found the same" \
  "$lay/house-style" "$lay/Specs" "$lay/Projects/B" "$lay/Projects/C"
# The data outside git: house-style's tools/switch.mjs, here a stand-in that, asked `waiting`,
# says what the layout folder's switch-says holds, with a noise on stderr.
mkdir -p "$lay/house-style/tools"
cat > "$lay/house-style/tools/switch.mjs" <<'EOF'
import { readFileSync } from 'node:fs';
if (process.argv[2] !== 'waiting') process.exit(2);
console.error('a noise on stderr');
process.stdout.write(readFileSync(new URL('../../switch-says', import.meta.url), 'utf8'));
EOF
git -C "$lay/house-style" add -A && git -C "$lay/house-style" commit -q -m "Switch" -m "Body." &&
  git -C "$lay/house-style" push -q origin main 2> /dev/null
: > "$lay/switch-says"; c="$lay/Projects/A"; check
quiet "session-start: nothing waiting from another device, nothing said, nor the switch's errors"
printf '%s\n' 'newer data from another device waits for P: run arrive now.' 'the last leave: Q undone.' > "$lay/switch-says"; check
says "session-start: from a project, newer data waiting said" '^- newer data from another device waits for P: run arrive now\.$'
says "session-start: ... each line it says" '^- the last leave: Q undone\.$'
printf '%s\n' 'newer data waits.' > "$lay/switch-says"; c="$lay/house-style"; check
says "session-start: from house-style too" '^- newer data waits\.$'
: > "$lay/switch-says"

diff -q "$here/templates/claude/settings.json" "$here/.claude/settings.json" > /dev/null &&
  diff -q "$here/templates/claude/hooks/session-start.sh" "$here/.claude/hooks/session-start.sh" > /dev/null &&
  pass "session-start: house-style's own .claude is the template's" ||
  fail "session-start: house-style's own .claude is the template's"

if [ -n "$alone" ]; then
  [ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
  [ "$failures" = 0 ]
fi
