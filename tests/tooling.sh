#!/usr/bin/env bash
# Plants every fault the tooling has let through and checks that each is caught, in scratch
# repositories under a temporary folder, with real git commits:
#
#   - the commit-msg hook: a trailer or a missing body behind a subject that only looks like
#     one git writes, a subject-only `git commit -v` whose diff counted as a body, and CRLF
#     line endings; beside them every message the hook has always refused, and the messages
#     git writes itself, which it must accept;
#   - the hook's own mode in the index: without the executable bit git on Linux and macOS
#     skips it;
#   - check-shared.sh: a folder with no git repository, a git folder with no CLAUDE.md, a
#     worktree, a graduated CHANGELOG.md or docs/decisions/ row, a hook committed without the
#     executable bit, a project running an old pre-push search, and a template whose search
#     line cannot be read;
#   - the pre-push search in templates/DEVELOPMENT.md: what it must find, and what it must not.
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
  cp "$here/templates/githooks/commit-msg" "$dir/.githooks/commit-msg"
  awk '{ print } /^\| `DEVELOPMENT.md`/ {
         print "| `CHANGELOG.md` | the published history |"
         print "| `docs/decisions/` | the decisions that need their history |" }' \
    "$here/templates/CLAUDE.md" > "$dir/CLAUDE.md"
  cp "$here/templates/DEVELOPMENT.md" "$dir/DEVELOPMENT.md"
  git -C "$dir" add -A
  # Planted either way: cp keeps the template's bit on Linux and macOS, and on Windows has none.
  if [ "$2" = nonexec ]; then
    git -C "$dir" update-index --chmod=-x .githooks/commit-msg
  else
    git -C "$dir" update-index --chmod=+x .githooks/commit-msg
  fi
  git -C "$dir" commit -q -m "Project: a test project" -m "Made by tests/tooling.sh." > /dev/null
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
project "$all/oldsearch"
sed 's/^\([[:space:]]*\)grep -n -i -E .*/\1grep -n -i -E "@gmail|(^|[^a-z])[a-z]:[\\]|192\\.168"/' \
  "$here/templates/DEVELOPMENT.md" > "$all/oldsearch/DEVELOPMENT.md"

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
expect "check-shared: a hook committed without the executable bit differs" 'not committed as executable'
expect "check-shared: an old pre-push search differs"             'lacks the template.s pre-push search'
[ "$code" = 1 ] && pass "check-shared: exit 1 when any differs" || fail "check-shared: exit 1 when any differs (got $code)"

clean="$tmp/clean"
project "$clean/good"
git -C "$clean/good" worktree add -q "$clean/wt" 2> /dev/null
out="$(bash "$here/check-shared.sh" "$clean")"; code=$?
[ "$code" = 0 ] && pass "check-shared: exit 0 when all are in sync" || fail "check-shared: exit 0 when all are in sync (got $code)"

# A template whose search line is written differently: nothing to compare against.
mkdir -p "$tmp/hs" && cp -r "$here/check-shared.sh" "$here/templates" "$tmp/hs/"
sed 's/grep -n -i -E/grep -niE/' "$here/templates/DEVELOPMENT.md" > "$tmp/hs/templates/DEVELOPMENT.md"
bash "$tmp/hs/check-shared.sh" "$clean" > /dev/null 2>&1; code=$?
[ "$code" = 2 ] && pass "check-shared: exit 2 when the template's search line cannot be read" \
  || fail "check-shared: exit 2 when the template's search line cannot be read (got $code)"

# --- The pre-push search -----------------------------------------------------------------

pattern="$(tr -d '\r' < "$here/templates/DEVELOPMENT.md" | sed -n 's/^[[:space:]]*grep -n -i -E "\(.*\)"[[:space:]]*$/\1/p')"
[ -n "$pattern" ] || fail "the pre-push search is read from templates/DEVELOPMENT.md"
for s in 'a@outlook.com' 'x.y@mail.example.org' '10.0.0.5' '172.20.1.1' '172.31.0.1' \
         '192.168.1.2' '/Users/alex/x' '/home/alex' 'C:\x' 'D:\x'; do
  printf '%s\n' "$s" | grep -q -i -E "$pattern" && pass "search finds $s" || fail "search finds $s"
done
for s in 'HKLM:\SOFTWARE\x' '172.15.0.1' '172.32.0.1' 'react@18.3.1' '@androidx.annotation.Keep' \
         'github.com/users/x' '10.0.26200'; do
  printf '%s\n' "$s" | grep -q -i -E "$pattern" && fail "search passes over $s" || pass "search passes over $s"
done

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
