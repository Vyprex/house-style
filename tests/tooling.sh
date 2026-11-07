#!/usr/bin/env bash
# Plants every fault the tooling has let through and checks that each is caught, in scratch
# repositories under a temporary folder, with real git commits:
#
#   - the commit-msg hook: a trailer or a missing body behind a subject that only looks like
#     one git writes, a subject-only `git commit -v` whose diff counted as a body, and CRLF
#     line endings; beside them every message the hook has always refused, and the messages
#     git writes itself, which it must accept;
#   - the hooks' own mode in the index: without the executable bit git on Linux and macOS
#     skips them;
#   - the pre-commit hook: what it must find in an added line and what it must not, a hit
#     named and never printed, a project's own list, the size limit, and STATUS.md's budget;
#   - the start-of-session check: every fact it must say — a branch behind, commits not
#     pushed on this branch or another, files changed or untracked, a stash, no remote branch,
#     a detached HEAD, auto memory left, from a worktree too — and the cases it must keep
#     quiet: clean, a git-ignored file, the memory index alone, offline, no repository;
#   - check-shared.sh: a folder with no git repository, a git folder with no CLAUDE.md, a
#     worktree, a graduated CHANGELOG.md or docs/decisions/ row, a hook missing, changed,
#     untracked or committed without the executable bit, the settings or the start-of-session
#     check missing, changed or never committed, and the entries for the house rules counted;
#   - the house checks align.mjs and tokens.mjs on their planted pages.
#
# Usage: bash tests/tooling.sh. Exit status 1 when any check fails.

here="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
failures=0

pass() { echo "ok    $1"; }
fail() { echo "FAIL  $1"; failures=$((failures + 1)); }

# --- The hook ----------------------------------------------------------------------------

repo="$tmp/repo"
git init -q -b main "$repo"
git -C "$repo" config user.name test
git -C "$repo" config user.email test@example.invalid
git -C "$repo" config core.autocrlf false
git -C "$repo" config core.hooksPath "$here/templates/githooks"

cat > "$tmp/editor" <<'EOF'
#!/bin/sh
# Writes $EDIT_MSG above git's own template, as a person typing into the editor would.
{ printf '%b' "$EDIT_MSG"; cat "$1"; } > "$1.new"
if [ -n "$EDIT_CRLF" ]; then sed 's/$/\r/' "$1.new" > "$1"; else mv "$1.new" "$1"; fi
EOF

commit() {
  echo "$RANDOM$RANDOM" >> "$repo/f"
  git -C "$repo" add f
  git -C "$repo" commit -q "$@" > /dev/null 2>&1
}
refused()  { local what="$1"; shift; if commit "$@"; then fail "refuses $what"; else pass "refuses $what"; fi; }
accepted() { local what="$1"; shift; if commit "$@"; then pass "accepts $what"; else fail "accepts $what"; fi; }

accepted "a subject and a body"                     -m "The parser reads tabs" -m "Body."

# Planted: what the hook once let through.
refused "a Revert-looking subject with a trailer"    -m "Revert the parser change" -m "Body." -m "Co-Authored-By: A <a@example.invalid>"
refused "a Revert-looking subject with no body"      -m "Revert the parser change"
refused "git's revert form with a trailer"           -m 'Revert "The parser reads tabs"' -m "Body." -m "Co-Authored-By: A <a@example.invalid>"
refused "a fixup with a trailer"                     -m "fixup! The parser reads tabs" -m "Claude-Session: https://example.invalid"
refused "a Merge-looking subject with no body"       -m "Merge the two parsers"
if GIT_EDITOR="sh $tmp/editor" EDIT_MSG='Subject only\n' commit -v; then
  fail "refuses git commit -v with only a subject"; else pass "refuses git commit -v with only a subject"; fi
if GIT_EDITOR="sh $tmp/editor" EDIT_MSG='Subject only\n' EDIT_CRLF=1 commit -v; then
  fail "refuses git commit -v with only a subject, in CRLF"; else pass "refuses git commit -v with only a subject, in CRLF"; fi

# Controls: what the hook has always refused.
long73="$(printf 'A%.0s' $(seq 73))"
refused "a subject only"                             -m "The parser reads tabs"
refused "a Co-Authored-By trailer"                   -m "The parser reads tabs" -m "Body." -m "Co-Authored-By: A <a@example.invalid>"
refused "a Claude-Session trailer"                   -m "The parser reads tabs" -m "Body." -m "Claude-Session: https://example.invalid"
refused "a lower-case trailer"                       -m "The parser reads tabs" -m "Body." -m "co-authored-by: A <a@example.invalid>"
refused "an indented trailer"                        -m "The parser reads tabs" -m "Body." -m "   Co-Authored-By: A <a@example.invalid>"
refused "a body of whitespace"                       -m "The parser reads tabs" -m "   "
refused "a 73-character subject"                     -m "$long73" -m "Body."

# Controls: what it must accept.
long72="$(printf 'A%.0s' $(seq 71))—"
if GIT_EDITOR="sh $tmp/editor" EDIT_MSG='The parser reads tabs\n\nBody.\n' commit -v; then
  pass "accepts git commit -v with a subject and a body"; else fail "accepts git commit -v with a subject and a body"; fi
printf '%s\r\n\r\nBody.\r\n' "$long72" > "$tmp/crlf-msg"
accepted "a 72-character subject in CRLF"            -F "$tmp/crlf-msg"
accepted "a 72-character subject holding a dash"     -m "$long72" -m "Body."
if git -C "$repo" revert --no-edit HEAD > /dev/null 2>&1; then
  pass "accepts git revert"; else fail "accepts git revert"; fi
git -C "$repo" checkout -q -b side
commit -m "The side branch reads spaces" -m "Body."
git -C "$repo" checkout -q main
if git -C "$repo" merge -q --no-ff --no-edit side > /dev/null 2>&1; then
  pass "accepts git merge"; else fail "accepts git merge"; fi
accepted "git commit --fixup"                        --fixup HEAD

for h in commit-msg pre-commit; do
  case "$(git -C "$here" ls-files -s templates/githooks/$h)" in
    100755*) pass "the $h hook is committed as executable" ;;
    *)       fail "the $h hook is committed as executable" ;;
  esac
done

# --- The pre-commit hook -----------------------------------------------------------------

pc="$tmp/pc"
git init -q -b main "$pc"
git -C "$pc" config user.name test
git -C "$pc" config user.email test@example.invalid
git -C "$pc" config core.autocrlf false
git -C "$pc" config core.hooksPath "$here/templates/githooks"
mkdir -p "$pc/.githooks"

add_line() {   # add_line <file> <text>: appends the text as a new line and commits it
  printf '%s\n' "$2" >> "$pc/$1"
  git -C "$pc" add -A
  git -C "$pc" commit -q -m "Add a line" -m "Made by tests/tooling.sh." > "$tmp/pc-out" 2>&1
}
finds() {
  if add_line "f$RANDOM" "x $1 y"; then fail "pre-commit finds $1"; else pass "pre-commit finds $1"; git -C "$pc" reset -q --hard; git -C "$pc" clean -qfd -e .githooks; fi
}
passes() {
  if add_line "f$RANDOM" "x $1 y"; then pass "pre-commit passes over $1"; else fail "pre-commit passes over $1"; git -C "$pc" reset -q --hard; fi
}
add_line base "the first line"

for s in 'a@outlook.com' 'x.y@mail.example.org' '10.0.0.5' '172.20.1.1' '172.31.0.1' \
         '192.168.1.2' '/Users/alex/x' '/home/alex' 'C:\x' 'D:\x' 'adb-R5CT12AB' \
         'Bearer abcdefghij0123456789' 'ghp_abcdefghij0123456789' 'github_pat_x' \
         'access_token=a1' 'eyJabcdefghij0123456789'; do
  finds "$s"
done
for s in 'HKLM:\SOFTWARE\x' '172.15.0.1' '172.32.0.1' 'react@18.3.1' '@androidx.annotation.Keep' \
         'github.com/users/x' '10.0.26200' 'adb-connects' 'Bearer token' 'eyJ'; do
  passes "$s"
done

# A hit is named by file and line, never printed.
printf '%s\n' one two > "$pc/named" && git -C "$pc" add -A && git -C "$pc" commit -q -m "Named" -m "Body." > /dev/null 2>&1
if add_line named "ghp_abcdefghij0123456789"; then fail "pre-commit refuses a token on line 3"; else
  grep -q '^  named:3$' "$tmp/pc-out" && pass "pre-commit names the file and line" || fail "pre-commit names the file and line"
  grep -q 'ghp_' "$tmp/pc-out" && fail "pre-commit never prints the hit" || pass "pre-commit never prints the hit"
  git -C "$pc" reset -q --hard
fi

# Added lines only: a line committed before the hook is not searched again.
printf '%s\n' 'C:\old' >> "$pc/old" && git -C "$pc" add -A
git -C "$pc" -c core.hooksPath=/dev/null commit -q -m "Old" -m "Planted past the hook." > /dev/null
add_line old "a new line" && pass "pre-commit searches the added lines only" || fail "pre-commit searches the added lines only"

# The project's list, written with CRLF as an editor on Windows may leave it.
printf '%s\r\n' '# why' 'text C:\Coding\' 'find secret-[0-9]+' 'skip planted.txt' 'large big.bin' > "$pc/.githooks/accepted"
git -C "$pc" add -A && git -C "$pc" commit -q -m "List" -m "Body." > /dev/null 2>&1 \
  && pass "pre-commit lets its own list through" || fail "pre-commit lets its own list through"
add_line g 'see C:\Coding\house-style' && pass "pre-commit: a listed text passes" || { fail "pre-commit: a listed text passes"; git -C "$pc" reset -q --hard; }
if add_line g 'secret-42'; then fail "pre-commit: a listed pattern is found"; else pass "pre-commit: a listed pattern is found"; git -C "$pc" reset -q --hard; fi
add_line planted.txt 'C:\x a@outlook.com' && pass "pre-commit: a listed file is skipped" || { fail "pre-commit: a listed file is skipped"; git -C "$pc" reset -q --hard; }

# Size: one byte over 1 MB is refused unless listed; exactly 1 MB passes.
head -c 1048577 /dev/zero > "$pc/huge.bin" && git -C "$pc" add -A
if git -C "$pc" commit -q -m "Huge" -m "Body." > "$tmp/pc-out" 2>&1; then fail "pre-commit refuses a file over 1 MB"; else
  grep -q 'huge.bin (1048577 bytes)' "$tmp/pc-out" && pass "pre-commit refuses a file over 1 MB" || fail "pre-commit refuses a file over 1 MB (named)"
  git -C "$pc" reset -q && rm "$pc/huge.bin"; fi
head -c 1048576 /dev/zero > "$pc/edge.bin" && git -C "$pc" add -A
git -C "$pc" commit -q -m "Edge" -m "Body." > /dev/null 2>&1 && pass "pre-commit passes a file of exactly 1 MB" || { fail "pre-commit passes a file of exactly 1 MB"; git -C "$pc" reset -q; }
head -c 2000000 /dev/zero > "$pc/big.bin" && git -C "$pc" add -A
git -C "$pc" commit -q -m "Big" -m "Body." > /dev/null 2>&1 && pass "pre-commit: a listed large file passes" || { fail "pre-commit: a listed large file passes"; git -C "$pc" reset -q; }

# STATUS.md's budget: § Now at most 80 lines, a § Done entry at most 3, nothing struck through.
lines() { local i; for i in $(seq "$1"); do printf '%s\n' "${2:-a line}"; done; }
long() { local i; for i in $(seq "$1"); do printf '%s' "${2:-x}"; done; printf '\n'; }
status() {   # status <what> <yes|no>: commits STATUS.md as written to $tmp/st, refused or not
  cp "$tmp/st" "$pc/STATUS.md" && git -C "$pc" add -A
  if git -C "$pc" commit -q -m "Status" -m "Body." > "$tmp/pc-out" 2>&1; then
    [ "$2" = no ] && pass "pre-commit: $1" || fail "pre-commit: $1"
  else
    [ "$2" = yes ] && pass "pre-commit: $1" || fail "pre-commit: $1"
    git -C "$pc" reset -q --hard
  fi
}
frame() {   # frame <§ Now body file> <§ Done body file>; § Now is its blank line and the body
  { printf '%s\n' '# T — Status' '' '<!--' "$(lines 90 'a comment')" '-->' '' '## Now' ''
    cat "$1"; printf '%s\n' '## Next' '' '- an item' '' '## Done' ''; cat "$2"; } > "$tmp/st"
}
lines 1 '- Round 1 — done' > "$tmp/d1"
lines 79 > "$tmp/now80"; frame "$tmp/now80" "$tmp/d1"
status "a § Now of 80 lines passes" no
lines 80 > "$tmp/now81"; frame "$tmp/now81" "$tmp/d1"
status "refuses a § Now of 81 lines" yes
grep -q '§ Now is 81 lines; at most 80' "$tmp/pc-out" && pass "pre-commit: says how long § Now is" || fail "pre-commit: says how long § Now is"
{ lines 78; long 101; } > "$tmp/nlong"; frame "$tmp/nlong" "$tmp/d1"
status "refuses a § Now that a line of 101 characters takes past 80" yes
{ lines 70; printf '%s\n' '<!--'; lines 30; printf '%s\n' '-->'; } > "$tmp/ncom"; frame "$tmp/ncom" "$tmp/d1"
status "a comment in § Now is not counted" no
{ printf '%s\n' '- Round 2 — the parser' '  reads tabs' '  and spaces'; printf '\n'; cat "$tmp/d1"; } > "$tmp/d3"; frame "$tmp/now80" "$tmp/d3"
status "a § Done entry of 3 lines passes" no
{ printf '%s\n' '- Round 2 — the parser' '  reads tabs' '  and spaces' '  and more'; cat "$tmp/d1"; } > "$tmp/d4"; frame "$tmp/now80" "$tmp/d4"
status "refuses a § Done entry of 4 lines" yes
grep -q 'STATUS.md:[0-9]*: a § Done entry of 4 lines; at most 3' "$tmp/pc-out" && pass "pre-commit: names the entry's line" || fail "pre-commit: names the entry's line"
{ printf '%s' '- '; long 298; } > "$tmp/d300"; frame "$tmp/now80" "$tmp/d300"
status "a § Done entry on one line of 300 characters passes" no
{ printf '%s' '- '; long 298 'é'; } > "$tmp/dacc"; frame "$tmp/now80" "$tmp/dacc"
status "counts characters, not bytes" no
{ printf '%s' '- '; long 299; } > "$tmp/d301"; frame "$tmp/now80" "$tmp/d301"
status "refuses a § Done entry on one line of 301 characters" yes
printf '%s\n' '### Round 3' '' 'One.' 'Two.' 'Three.' 'Four.' > "$tmp/dpara"; frame "$tmp/now80" "$tmp/dpara"
status "refuses a § Done paragraph of 4 lines" yes
printf '%s\n' '- Round 4, piece by piece' '  - one' '  - two' '  - three' > "$tmp/dnest"; frame "$tmp/now80" "$tmp/dnest"
status "a nested § Done item is an entry of its own" no
{ cat "$tmp/d1"; printf '%s\n' '- ~~Round 0~~'; } > "$tmp/dstrike"; frame "$tmp/now80" "$tmp/dstrike"
status "refuses struck-through text" yes
lines 80 > "$tmp/now81"; frame "$tmp/now81" "$tmp/d1"; cp "$tmp/st" "$pc/STATUS.md" && git -C "$pc" add -A
git -C "$pc" -c core.hooksPath=/dev/null commit -q -m "Over" -m "Planted past the hook." > /dev/null
add_line h 'another file' && pass "pre-commit: a STATUS.md not staged is not measured" || { fail "pre-commit: a STATUS.md not staged is not measured"; git -C "$pc" reset -q --hard; }
mkdir -p "$pc/templates" && cp "$tmp/st" "$pc/templates/STATUS.md" && git -C "$pc" add -A
git -C "$pc" commit -q -m "Template" -m "Body." > /dev/null 2>&1 && pass "pre-commit: only the top STATUS.md is measured" || { fail "pre-commit: only the top STATUS.md is measured"; git -C "$pc" reset -q --hard; }

# --- The start-of-session check ----------------------------------------------------------
# Each case a fresh clone of a scratch remote, with HOME in the scratch folder so the auto
# memory folder is the test's own. SESSION_START points at another copy of the check, to see
# these checks fail on a planted fault.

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

fresh; check
quiet "session-start: a clean clone says nothing"
fresh; mkdir -p "$(memory "$c")" && : > "$(memory "$c")/MEMORY.md"; check
quiet "session-start: ... and with the auto memory index alone"
fresh; mkdir -p "$c/ignored" && : > "$c/ignored/build.out"; check
quiet "session-start: a git-ignored file is not counted"
fresh; behind="$c"; fresh; : > "$c/b" && git -C "$c" add -A && git -C "$c" commit -q -m "B" -m "Body." && git -C "$c" push -q origin main 2> /dev/null
c="$behind"; check
says "session-start: a branch behind its remote, after a fetch" '^- main is 1 commit\(s\) behind origin/main\.$'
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
diff -q "$here/templates/claude/settings.json" "$here/.claude/settings.json" > /dev/null &&
  diff -q "$here/templates/claude/hooks/session-start.sh" "$here/.claude/hooks/session-start.sh" > /dev/null &&
  pass "session-start: house-style's own .claude is the template's" ||
  fail "session-start: house-style's own .claude is the template's"

# --- The context hook --------------------------------------------------------------------
# Transcripts written here as Claude Code writes them, one JSON object a line; the hook gets
# their path in its input as Claude Code gives it. CONTEXT_HOOK points at another copy of the
# hook, to see these checks fail on a planted fault.

ctx_hook="${CONTEXT_HOOK:-$here/templates/claude/hooks/context.mjs}"
winpath() { cygpath -m "$1" 2> /dev/null || printf '%s' "$1"; }
call() {   # call <context> [sidechain]: one call of the session, its context as the status line counts it
  printf '{"type":"assistant","isSidechain":%s,"message":{"id":"m%s","role":"assistant","usage":{"input_tokens":2,"cache_creation_input_tokens":1000,"cache_read_input_tokens":%s,"output_tokens":50}}}\n' \
    "$([ "$2" = sidechain ] && echo true || echo false)" "$RANDOM" "$(($1 - 1002))"
}
owner() { printf '{"type":"user","message":{"role":"user","content":"%s"}}\n' "${1:-go on}"; }
# transcript <name>: the session's lines from stdin, kept under its name and at $t, which ask
# reads (at the end of a pipe it runs in a subshell, so $t is one path set here).
t="$tmp/ctx.jsonl"
transcript() { cat > "$tmp/ctx-$1.jsonl" && cp "$tmp/ctx-$1.jsonl" "$t"; }
ask() {   # runs the hook on $t (or the input given), its output in $out and its exit status in $code
  local input="$1"
  [ -n "$input" ] || input="$(printf '{"transcript_path":"%s"}' "$(winpath "$t")")"
  out="$(printf '%s' "$input" | node "$(winpath "$ctx_hook")" 2>&1)"; code=$?
}
ctx_says() { if [ "$code" = 0 ] && printf '%s\n' "$out" | grep -qE "$2"; then pass "$1"; else fail "$1"; printf '%s\n' "$out" | sed 's/^/      said: /'; fi; }

{ call 46000; owner; call 60000; call 95999; } | transcript below; ask
quiet "context: grown less than 50k since the session opened, it says nothing"
{ call 46000; owner; call 70000; call 96000; } | transcript grown; ask
ctx_says "context: grown 50k, the size and a handover on a new subject" '^Context 96k \(opened at 46k\): hand over at this stopping point if the next step is a new subject \(rule 11\)\.$'
{ call 71000; owner; call 149999; } | transcript under; ask
ctx_says "context: just under 150k, still only on a new subject" '^Context 150k \(opened at 71k\): hand over at this stopping point if the next step is a new subject'
{ call 46000; owner; call 150000; } | transcript max; ask
ctx_says "context: from 150k, a handover whatever the next step" '^Context 150k \(opened at 46k\): past 150k, so hand over at this stopping point, whatever the next step is \(rule 11\)\.$'
{ call 46000; call 300000 sidechain; owner; call 60000; call 300000 sidechain; } | transcript sidechain; ask
quiet "context: a subagent's calls are not the session's"
{ call 46000; owner; call 120000; printf '%s' '{"type":"assistant","isSidechain":false,"message":{"usage":{"input_tok'; } | transcript cut; ask
ctx_says "context: a last line cut mid-write, the call before it" '^Context 120k \(opened at 46k\)'
# Over the hook's 1 MB piece: the opening read at the start, the size now at the end, and with no
# call in the last piece, the whole transcript.
filler="$(head -c 4000 /dev/zero | tr '\0' 'x')"
{ call 46000; for i in $(seq 300); do owner "$filler"; done; call 180000; } | transcript long; ask
ctx_says "context: a transcript over 1 MB, read at both ends" '^Context 180k \(opened at 46k\): past 150k'
{ call 46000; call 130000; for i in $(seq 300); do owner "$filler"; done; } | transcript tail; ask
ctx_says "context: ... and whole when its end holds no call" '^Context 130k \(opened at 46k\): hand over at this stopping point if the next step is a new subject'
{ owner; } | transcript none; ask
quiet "context: a transcript with no call yet says nothing"
ask '{"transcript_path":"'"$(winpath "$tmp/ctx-gone.jsonl")"'"}'
quiet "context: a transcript not there says nothing, and exits 0"
ask 'not json'
quiet "context: input it cannot read says nothing, and exits 0"
{ call 46000; owner; call 60000; } | transcript low
out="$(printf '{"transcript_path":"%s"}' "$(winpath "$t")" | HOUSE_CONTEXT_GROWN=10000 HOUSE_CONTEXT_MAX=55000 node "$(winpath "$ctx_hook")" 2>&1)"; code=$?
ctx_says "context: the thresholds taken from the environment, for a live check" '^Context 60k \(opened at 46k\): past 55k'
diff -q "$here/templates/claude/hooks/context.mjs" "$here/.claude/hooks/context.mjs" > /dev/null &&
  pass "context: house-style's own copy is the template's" ||
  fail "context: house-style's own copy is the template's"

# --- check-shared.sh ---------------------------------------------------------------------

# A project as BOOTSTRAP.md leaves it, with a graduated CHANGELOG.md and docs/decisions/ row.
project() {
  local dir="$1"
  mkdir -p "$dir/.githooks"
  git init -q -b main "$dir"
  git -C "$dir" config user.name test
  git -C "$dir" config user.email test@example.invalid
  git -C "$dir" config core.autocrlf false
  git -C "$dir" config core.hooksPath .githooks
  cp "$here/templates/githooks/commit-msg" "$here/templates/githooks/pre-commit" "$dir/.githooks/"
  awk '{ print } /^\| `DEVELOPMENT.md`/ {
         print "| `CHANGELOG.md` | the published history |"
         print "| `docs/decisions/` | the decisions that need their history |" }' \
    "$here/templates/CLAUDE.md" > "$dir/CLAUDE.md"
  cp "$here/templates/DEVELOPMENT.md" "$dir/DEVELOPMENT.md"
  cp -r "$here/templates/claude" "$dir/.claude"
  case "$2" in
    nopc)      rm "$dir/.githooks/pre-commit" ;;
    changedpc) printf '%s\n' '# a local edit' >> "$dir/.githooks/pre-commit" ;;
    nosettings) rm "$dir/.claude/settings.json" ;;
    changedss) printf '%s\n' '# a local edit' >> "$dir/.claude/hooks/session-start.sh" ;;
    nocontext) rm "$dir/.claude/hooks/context.mjs" ;;
    changedctx) printf '%s\n' '// a local edit' >> "$dir/.claude/hooks/context.mjs" ;;
  esac
  git -C "$dir" add -A
  [ "$2" = untracked ] && git -C "$dir" rm -q --cached .githooks/pre-commit
  [ "$2" = untrackedss ] && git -C "$dir" rm -q --cached .claude/settings.json
  # Planted either way: cp keeps the template's bit on Linux and macOS, and on Windows has none.
  git -C "$dir" update-index --chmod=+x .githooks/commit-msg
  [ -f "$dir/.githooks/pre-commit" ] && [ "$2" != untracked ] && git -C "$dir" update-index --chmod=+x .githooks/pre-commit
  [ "$2" = nonexec ] && git -C "$dir" update-index --chmod=-x .githooks/commit-msg
  [ "$2" = nonexecpc ] && git -C "$dir" update-index --chmod=-x .githooks/pre-commit
  # The fixture's own commit past its hooks: the templates it copies hold texts they find.
  git -C "$dir" -c core.hooksPath=/dev/null commit -q -m "Project: a test project" -m "Made by tests/tooling.sh." > /dev/null
}

expect() {   # expect <what> <pattern> — in the output of the last run
  if printf '%s\n' "$out" | grep -qE "$2"; then pass "$1"; else fail "$1"; fi
}

all="$tmp/projects"
project "$all/good"
git -C "$all/good" worktree add -q "$all/wt" 2> /dev/null
mkdir -p "$all/nogit" && cp "$here/templates/CLAUDE.md" "$all/nogit/"
project "$all/noclaude" && rm "$all/noclaude/CLAUDE.md"
project "$all/nonexec" nonexec
project "$all/nonexecpc" nonexecpc
project "$all/nopc" nopc
project "$all/changedpc" changedpc
project "$all/untracked" untracked
project "$all/nosettings" nosettings
project "$all/changedss" changedss
project "$all/untrackedss" untrackedss
project "$all/nocontext" nocontext
project "$all/changedctx" changedctx
project "$all/lessons"
printf '%s\n' '# Lessons' '' '## Next' '' '- **For the house rules:** a correction.' \
  '  - **For the house rules:** another, nested.' '- **For the house interface:** not counted here.' > "$all/lessons/STATUS.md"
project "$all/onelesson"
printf '%s\n' '# One' '' '## Next' '' '- **For the house rules:** a correction.' > "$all/onelesson/STATUS.md"

project "$all/behind"
printf '%s\n' '# Behind' '' '**House interface:** up to H0' > "$all/behind/PROJECT_MANIFEST.md"
latest="$(sed -n 's/^- \*\*H\([0-9][0-9]*\)\*\*.*/\1/p' "$here/interface/INTERFACE.md" | tail -n 1)"
printf '%s\n' '# Behind' '' '## Next' '' '- **For the house interface:** a picker of folders.' \
  '- **For the house interface:** a date field.' > "$all/behind/STATUS.md"
project "$all/current"
printf '%s\n' '# Current' '' "**House interface:** up to H$latest" > "$all/current/PROJECT_MANIFEST.md"

out="$(bash "$here/check-shared.sh" "$all")"; code=$?
expect "check-shared: a project behind the house interface is named, and in sync" '^behind: in sync \(house interface: H0 of H[0-9]+, behind'
expect "check-shared: open requests for the house interface are counted" '^behind: .*; 2 open request\(s\) for KIT\.md\)'
expect "check-shared: a project at the last house change is current"  '^current: in sync \(house interface: H[0-9]+, current\)'
expect "check-shared: a project with no house interface line has no note" '^good: in sync$'
expect "check-shared: a project with graduated rows is in sync"   '^good: in sync'
expect "check-shared: a worktree is checked, and in sync"         '^wt: in sync'
expect "check-shared: a folder with no git repository differs"    '^nogit: DIFFERS'
expect "check-shared: ... and says so"                            'not a git repository'
expect "check-shared: a git folder with no CLAUDE.md differs"     '^noclaude: DIFFERS'
within() {   # within <what> <project> <pattern> — in that project's lines of the last run
  if printf '%s\n' "$out" | awk -v p="$2:" 'index($0, p) == 1 { on = 1; print; next } /^[^ ]/ { on = 0 } on' |
     grep -qE "$3"; then pass "$1"; else fail "$1"; fi
}
within "check-shared: commit-msg committed without the executable bit differs" nonexec 'commit-msg is not committed as executable'
within "check-shared: pre-commit committed without the executable bit differs" nonexecpc 'pre-commit is not committed as executable'
within "check-shared: a project with no pre-commit hook differs" nopc '^nopc: DIFFERS|no \.githooks/pre-commit'
within "check-shared: ... and says so" nopc 'no \.githooks/pre-commit'
within "check-shared: a pre-commit hook changed in a project differs" changedpc 'pre-commit differs from the template'
within "check-shared: a pre-commit hook never committed differs" untracked 'pre-commit is not committed$'
within "check-shared: a project with no .claude/settings.json differs" nosettings 'no \.claude/settings\.json'
within "check-shared: a start-of-session check changed in a project differs" changedss 'session-start\.sh differs from the template'
within "check-shared: settings never committed differ" untrackedss 'settings\.json is not committed$'
within "check-shared: a project with no context hook differs" nocontext 'no \.claude/hooks/context\.mjs'
within "check-shared: a context hook changed in a project differs" changedctx 'context\.mjs differs from the template'
expect "check-shared: entries for the house rules are counted, not as a difference" '^lessons: in sync \(2 entries for the house rules, for COLLECT\.md\)$'
expect "check-shared: ... one in the singular" '^onelesson: in sync \(1 entry for the house rules, for COLLECT\.md\)$'
[ "$code" = 1 ] && pass "check-shared: exit 1 when any differs" || fail "check-shared: exit 1 when any differs (got $code)"

clean="$tmp/clean"
project "$clean/good"
git -C "$clean/good" worktree add -q "$clean/wt" 2> /dev/null
out="$(bash "$here/check-shared.sh" "$clean")"; code=$?
[ "$code" = 0 ] && pass "check-shared: exit 0 when all are in sync" || fail "check-shared: exit 0 when all are in sync (got $code)"

# --- The house checks --------------------------------------------------------------------
# checks/align.mjs on tests/align-faults.html, in headless Chrome: its four planted faults are
# reported and its seven fine rows are not.

align="$(node "$here/checks/align.mjs" "file:///$(cd "$here/tests" && pwd -W 2> /dev/null || pwd)/align-faults.html" 2>&1)"
align_status=$?
printf '%s\n' "$align" | grep -q ': 14 pairs compared, 4 off$' && pass "align: four faults among fourteen pairs" || fail "align: four faults among fourteen pairs ($(printf '%s' "$align" | head -n 1))"
[ "$align_status" = 1 ] && pass "align: exits 1 on a fault" || fail "align: exits 1 on a fault (exit $align_status)"
printf '%s\n' "$align" | grep -q 'side by side, middles | body > div.row.fault | span ~ span' && pass "align: a switch on the line's baseline" || fail "align: a switch on the line's baseline"
printf '%s\n' "$align" | grep -q 'stacked | body > div.rail.fault' && pass "align: a label off its icon's axis" || fail "align: a label off its icon's axis"
printf '%s\n' "$align" | grep -q 'side by side, baselines | body > div.row.fault' && pass "align: two sizes of text off one baseline" || fail "align: two sizes of text off one baseline"
printf '%s\n' "$align" | grep -q 'side by side, middles | body > div.row.fault | span.caps ~ span.caps.signed' && pass "align: a name with its sign off the name beside it" || fail "align: a name with its sign off the name beside it"
printf '%s\n' "$align" | grep -q '\.fine' && fail "align: passes over the fine rows" || pass "align: passes over the fine rows"

# checks/tokens.mjs on tests/token-faults.html: the two kit tokens its own stylesheet defines again
# are reported, its own custom property is not; with ?fine nothing is.
faults_page="file:///$(cd "$here/tests" && pwd -W 2> /dev/null || pwd)/token-faults.html"
tokens="$(node "$here/checks/tokens.mjs" "$faults_page" 2>&1)"
tokens_status=$?
printf '%s\n' "$tokens" | grep -q 'tokens compared, 2 defined again$' && pass "tokens: two tokens defined again" || fail "tokens: two tokens defined again ($(printf '%s' "$tokens" | head -n 1))"
[ "$tokens_status" = 1 ] && pass "tokens: exits 1 on a fault" || fail "tokens: exits 1 on a fault (exit $tokens_status)"
printf '%s\n' "$tokens" | grep -q '^  --motion: 240ms cubic-bezier' && pass "tokens: --motion with an easing" || fail "tokens: --motion with an easing"
printf '%s\n' "$tokens" | grep -q '^  --space-4: 15px' && pass "tokens: --space-4 changed" || fail "tokens: --space-4 changed"
printf '%s\n' "$tokens" | grep -q 'app-gap' && fail "tokens: passes over the app's own property" || pass "tokens: passes over the app's own property"
tokens_fine="$(node "$here/checks/tokens.mjs" "$faults_page?fine" 2>&1)"
[ $? = 0 ] && printf '%s\n' "$tokens_fine" | grep -q 'tokens compared, 0 defined again$' && pass "tokens: kit.css alone, nothing" || fail "tokens: kit.css alone, nothing ($(printf '%s' "$tokens_fine" | head -n 1))"

echo
[ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
[ "$failures" = 0 ]
