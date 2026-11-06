#!/usr/bin/env bash
# Says, at the start of a Claude Code session, what is off on this device, and nothing when
# nothing is; its output is added to the session's context (.claude/settings.json runs it).
#   - The branch behind its remote, after a fetch: work started on an old state is done twice.
#     Offline the fetch fails and the check says nothing new.
#   - What never left this device: commits not pushed, on this branch or another, files
#     changed or untracked, a stash. The work moves between devices, and what stays on one
#     is missing on the others. A git-ignored file is not counted: it is ignored on purpose.
#   - Auto memory files left on this device. Auto memory is off (.claude/settings.json), as
#     it stays on one machine; a file left from before holds what has to be written into the
#     repository (rule 15), and then the file goes. Claude Code names the folder after the
#     repository's top folder, every character but a letter or a digit made a "-", the same
#     for all its worktrees.
# Shared, word for word, by every project: a copy lives at .claude/hooks/session-start.sh.

cd "${CLAUDE_PROJECT_DIR:-.}" 2> /dev/null || exit 0
git rev-parse --git-dir > /dev/null 2>&1 || exit 0

say() { echo "- $1"; }
out="$(
  branch="$(git branch --show-current)"
  if [ -z "$branch" ]; then
    say "HEAD is detached, on no branch."
  elif up="$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2> /dev/null)"; then
    if command -v timeout > /dev/null; then
      GIT_TERMINAL_PROMPT=0 timeout 15 git fetch --quiet > /dev/null 2>&1
    else
      GIT_TERMINAL_PROMPT=0 git fetch --quiet > /dev/null 2>&1
    fi
    behind="$(git rev-list --count 'HEAD..@{u}' 2> /dev/null)"
    ahead="$(git rev-list --count '@{u}..HEAD' 2> /dev/null)"
    [ "${behind:-0}" -gt 0 ] && say "$branch is $behind commit(s) behind $up."
    [ "${ahead:-0}" -gt 0 ] && say "$branch has $ahead commit(s) not pushed to $up."
  else
    say "$branch has no remote branch: nothing on it has left this device."
  fi
  others=""
  for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do
    [ "$b" = "$branch" ] && continue
    [ "$(git rev-list --count "$b" --not --remotes)" -gt 0 ] && others="${others:+$others, }$b"
  done
  [ -n "$others" ] && say "other branch(es) with commits on no remote: $others."
  n="$(git status --porcelain | wc -l)"
  [ "$n" -gt 0 ] && say "$n file(s) changed or untracked, not committed."
  n="$(git stash list | wc -l)"
  [ "$n" -gt 0 ] && say "$n stash(es)."
  top="$(cd "$(git rev-parse --path-format=absolute --git-common-dir)/.." && { pwd -W 2> /dev/null || pwd; })"
  dir="$HOME/.claude/projects/$(printf '%s' "$top" | sed 's/[^A-Za-z0-9]/-/g')/memory"
  n="$(ls "$dir" 2> /dev/null | grep -v '^MEMORY\.md$' | wc -l)"
  [ "$n" -gt 0 ] && say "$n auto memory file(s) on this device, in $dir."
)"
[ -n "$out" ] && printf 'The start-of-session check found, on this device:\n%s\n' "$out"
exit 0
