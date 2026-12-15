#!/usr/bin/env bash
# Plants every fault the tooling has let through and checks that each is caught, in scratch
# repositories under a temporary folder, with real git commits:
#
#   - the commit-msg hook: a trailer or a missing body behind a subject that only looks like
#     one git writes, a subject-only `git commit -v` whose diff counted as a body, CRLF line
#     endings and a carriage return inside a line; beside them every message the hook has always refused, and the messages
#     git writes itself, which it must accept;
#   - the hooks' own mode in the index: without the executable bit git on Linux and macOS
#     skips them;
#   - the pre-commit hook: what it must find in an added line and what it must not, a hit
#     named and never printed, a project's own list, the size limit, AGENTS.md's 24,000-byte
#     limit, STATUS.md's budget, and a carry's record closed before the manifest's House
#     interface line moves;
#   - house-style's own hooks (tests/house-hooks.sh): the shared ones run first, a fault run's
#     numbers in a message, faults.mjs --planted on a commit touching kit/, the proofs "a
#     change's faults" and "faults edited since the last commit" on one touching kit/web/test/
#     or checks/browser.mjs;
#   - the context hook (tests/context.sh), shell guard (tests/shell-guard.sh) and agy hook
#     adapter (tests/agy.sh);
#   - the start-of-session check (tests/session-start.sh): every fact it must say — a branch
#     behind, brought up to date or not, commits not pushed on this branch or another, files
#     changed or untracked, a stash, no remote branch, a detached HEAD, auto memory left, from
#     a worktree too, missing Claude Code AGENTS.md setting, another clone of the layout it
#     could not bring up to date — and the cases it must keep quiet: clean, a git-ignored
#     file, the memory index alone, offline, no repository, Claude Code setting present, agy
#     host, the other clones brought up to date, or none to bring;
#   - check-shared.sh: a folder with no git repository, a git folder with no AGENTS.md, a
#     worktree, a graduated CHANGELOG.md or docs/decisions/ row, a hook missing, changed,
#     untracked or committed without the executable bit, the settings, the start-of-session
#     check, or the agy hooks missing, changed or never committed, the entries for the house
#     rules counted, and a kit copy edited, with a file gone or added, missing, later than
#     its tag, or at a number with no tag, against a house-style of its own;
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
printf 'The parser reads tabs\nBody on line two.\n' > "$tmp/no-blank-msg"
refused "a non-blank second line"                    -F "$tmp/no-blank-msg"
printf 'The parser reads tabs\r\nBody on line two.\r\n' > "$tmp/no-blank-crlf-msg"
refused "a non-blank second line, in CRLF"           -F "$tmp/no-blank-crlf-msg"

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
# A carriage return inside a line, which awk on Windows keeps though it drops one ending a line.
printf '%s\r%s\n\nBody.\n' "${long73:0:36}" "${long73:0:36}" > "$tmp/cr-inside-msg"
accepted "a 72-character subject holding a carriage return" -F "$tmp/cr-inside-msg"
printf 'The parser reads tabs\n   \nBody.\n' > "$tmp/ws-second-msg"
accepted "a whitespace-only second line"             -F "$tmp/ws-second-msg"
printf "Merge branch 'side'\nSecond line.\n" > "$tmp/merge-noblank-msg"
accepted "a git merge message with a non-blank second line" -F "$tmp/merge-noblank-msg"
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

# AGENTS.md size: one byte over 24,000 is refused (root or nested); exactly 24,000 passes.
head -c 24001 /dev/zero | tr '\0' 'a' > "$pc/AGENTS.md" && git -C "$pc" add -A
if git -C "$pc" commit -q -m "Big agents" -m "Body." > "$tmp/pc-out" 2>&1; then fail "pre-commit refuses AGENTS.md over 24,000 bytes"; else
  grep -q 'AGENTS.md (24001 bytes; at most 24000)' "$tmp/pc-out" && pass "pre-commit refuses AGENTS.md over 24,000 bytes" || fail "pre-commit refuses AGENTS.md over 24,000 bytes (named)"
  git -C "$pc" reset -q && rm "$pc/AGENTS.md"; fi
head -c 24000 /dev/zero | tr '\0' 'a' > "$pc/AGENTS.md" && git -C "$pc" add -A
git -C "$pc" commit -q -m "Edge agents" -m "Body." > /dev/null 2>&1 && pass "pre-commit passes AGENTS.md of exactly 24,000 bytes" || { fail "pre-commit passes AGENTS.md of exactly 24,000 bytes"; git -C "$pc" reset -q --hard; }
mkdir -p "$pc/templates" && head -c 24001 /dev/zero | tr '\0' 'a' > "$pc/templates/AGENTS.md" && git -C "$pc" add -A
if git -C "$pc" commit -q -m "Big nested agents" -m "Body." > "$tmp/pc-out" 2>&1; then fail "pre-commit refuses nested AGENTS.md over 24,000 bytes"; else
  grep -q 'templates/AGENTS.md (24001 bytes; at most 24000)' "$tmp/pc-out" && pass "pre-commit refuses nested AGENTS.md over 24,000 bytes" || fail "pre-commit refuses nested AGENTS.md over 24,000 bytes (named)"
  git -C "$pc" reset -q && rm -rf "$pc/templates"; fi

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

# A carry: the manifest's House interface line moved to a later number needs its record's close
# (house-style's CARRY.md, Step 6).
manifest() {   # manifest <n> [words]: PROJECT_MANIFEST.md at H<n>, staged
  printf '# P\n\n**House interface:** up to H%s — %s\n' "$1" "${2:-the kit copied word for word}" > "$pc/PROJECT_MANIFEST.md"
  git -C "$pc" add PROJECT_MANIFEST.md
}
record() {   # record <n> [text]: docs/carry-H<n>.md with its close, the line holding the text left out; staged
  mkdir -p "$pc/docs"
  { printf '%s\n' "# The carry onto the house interface at H$1" '' '## Inventory' '' '- one part' '' '## Close'
    printf '%s\n' '- **Likeness:** 9 screens compared, 4 breaks, 3 settled, 1 put to the owner' \
      '- **By part:** 0 left, 35 checks rerun, 35 finding something; build green, 68 tests passed' \
      '- **By rule:** 120 rules read, 3 faults mended; the bundle 862 KB to 870 KB' \
      '- **Not checked:** Android, no screen of it yet'
  } | grep -v -F -e "${2:-NOTHING LEFT OUT}" > "$pc/docs/carry-H$1.md"
  git -C "$pc" add docs
}
carry() {   # carry <what> <yes|no> [text the refusal names]: commits what is staged, refused or not
  if git -C "$pc" commit -q -m "Carry" -m "Body." > "$tmp/pc-out" 2>&1; then
    [ "$2" = no ] && pass "pre-commit: $1" || fail "pre-commit: $1"
  else
    if [ "$2" = yes ] && grep -qF -e "${3:-pre-commit:}" "$tmp/pc-out"; then pass "pre-commit: $1"
    else fail "pre-commit: $1"; sed 's/^/      said: /' "$tmp/pc-out"; fi
    git -C "$pc" reset -q --hard
  fi
}
manifest 7; carry "a House interface line first written is no carry" no
manifest 8; carry "refuses the line moved with no record" yes 'docs/carry-H8.md: not in the commit'
grep -qF 'moves the house interface from H7 to H8' "$tmp/pc-out" && grep -qF "house-style's CARRY.md" "$tmp/pc-out" &&
  pass "pre-commit: ... and says from where to where, and CARRY.md" || fail "pre-commit: ... and says from where to where, and CARRY.md"
manifest 8; record 8 '## Close'; carry "refuses a record with no ## Close" yes 'docs/carry-H8.md: no "## Close" section'
manifest 8; record 8 '## Close'; printf '%s\n' '' '## Close' >> "$pc/docs/carry-H8.md"
git -C "$pc" add docs; carry "refuses the passes written outside ## Close" yes 'no "- **Likeness:**" line with its numbers'
for p in Likeness 'By part' 'By rule'; do
  manifest 8; record 8 "- **$p:**"; carry "refuses a close with no $p line" yes "no \"- **$p:**\" line with its numbers"
done
manifest 8; record 8 '- **Likeness:**'; printf '%s\n' '- **Likeness:** every screen, alike' >> "$pc/docs/carry-H8.md"
git -C "$pc" add docs; carry "refuses a pass with no numbers" yes 'no "- **Likeness:**" line with its numbers'
manifest 8; record 8 '- **Not checked:**'; carry "refuses a close not saying what was not checked" yes 'no "- **Not checked:**" line saying what'
manifest 8; record 8 '- **Not checked:**'; printf '%s\n' '- **Not checked:**  ' >> "$pc/docs/carry-H8.md"
git -C "$pc" add docs; carry "... nor with the line left empty" yes 'no "- **Not checked:**" line saying what'
manifest 8; record 8; sed -i 's/$/\r/' "$pc/docs/carry-H8.md"; git -C "$pc" add docs
carry "the line moved with its record's close passes, in CRLF too" no
manifest 8 'the kit copied, its stamp beside it'; carry "a manifest changed with its line kept is no carry" no
record 9; carry "a record committed alone passes" no
manifest 9; carry "the line moved, its record committed before, passes" no
manifest 10; carry "refuses H9 to H10, numbers compared as numbers" yes 'docs/carry-H10.md: not in the commit'

# --- House-style's own hooks (.githooks/) ------------------------------------------------
# Their checks in their own file, which tests/house-hooks-faults.sh runs alone.

. "$here/tests/house-hooks.sh"

# --- The start-of-session check ----------------------------------------------------------
# Its checks in their own file, which tests/session-start-faults.sh runs alone.

. "$here/tests/session-start.sh"

# --- The context hook, shell guard and agy hook adapter ----------------------------------
# Their checks in their own files, which tests/*-faults.sh run alone.

. "$here/tests/context.sh"
. "$here/tests/shell-guard.sh"
. "$here/tests/agy.sh"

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
    "$here/templates/AGENTS.md" > "$dir/AGENTS.md"
  cp "$here/templates/DEVELOPMENT.md" "$dir/DEVELOPMENT.md"
  cp -r "$here/templates/claude" "$dir/.claude"
  cp -r "$here/templates/agents" "$dir/.agents"
  case "$2" in
    nopc)      rm "$dir/.githooks/pre-commit" ;;
    changedpc) printf '%s\n' '# a local edit' >> "$dir/.githooks/pre-commit" ;;
    nosettings) rm "$dir/.claude/settings.json" ;;
    changedss) printf '%s\n' '# a local edit' >> "$dir/.claude/hooks/session-start.sh" ;;
    nocontext) rm "$dir/.claude/hooks/context.mjs" ;;
    changedctx) printf '%s\n' '// a local edit' >> "$dir/.claude/hooks/context.mjs" ;;
    noshellguard) rm "$dir/.claude/hooks/shell-guard.mjs" ;;
    changedshellguard) printf '%s\n' '// a local edit' >> "$dir/.claude/hooks/shell-guard.mjs" ;;
    noagyjson) rm "$dir/.agents/hooks.json" ;;
    changedagy) printf '%s\n' '// a local edit' >> "$dir/.agents/hooks/agy.mjs" ;;
  esac
  git -C "$dir" add -A
  [ "$2" = untracked ] && git -C "$dir" rm -q --cached .githooks/pre-commit
  [ "$2" = untrackedss ] && git -C "$dir" rm -q --cached .claude/settings.json
  [ "$2" = untrackedagy ] && git -C "$dir" rm -q --cached .agents/hooks/agy.mjs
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
mkdir -p "$all/nogit" && cp "$here/templates/AGENTS.md" "$all/nogit/"
project "$all/noagents" && rm "$all/noagents/AGENTS.md"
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
project "$all/noshellguard" noshellguard
project "$all/changedshellguard" changedshellguard
project "$all/noagyjson" noagyjson
project "$all/changedagy" changedagy
project "$all/untrackedagy" untrackedagy
project "$all/lessons"
printf '%s\n' '# Lessons' '' '## Next' '' '- **For the house rules:** a correction.' \
  '  - **For the house rules:** another, nested.' '- **For the house interface:** not counted here.' > "$all/lessons/STATUS.md"
project "$all/onelesson"
printf '%s\n' '# One' '' '## Next' '' '- **For the house rules:** a correction.' > "$all/onelesson/STATUS.md"

project "$all/behind"
printf '%s\n' '# Behind' '' '**House interface:** up to H0' > "$all/behind/PROJECT_MANIFEST.md"
printf '%s\n' '# Behind' '' '## Next' '' '- **For the house interface:** a picker of folders.' \
  '- **For the house interface:** a date field.' > "$all/behind/STATUS.md"

out="$(bash "$here/check-shared.sh" "$all")"; code=$?
expect "check-shared: a project behind the house interface is named, and in sync" '^behind: in sync \(house interface: H0 of H[0-9]+, behind'
expect "check-shared: open requests for the house interface are counted" '^behind: .*; 2 open request\(s\) for KIT\.md\)'
expect "check-shared: a project with no house interface line has no note" '^good: in sync$'
expect "check-shared: a project with graduated rows is in sync"   '^good: in sync'
expect "check-shared: a worktree is checked, and in sync"         '^wt: in sync'
expect "check-shared: a folder with no git repository differs"    '^nogit: DIFFERS'
expect "check-shared: ... and says so"                            'not a git repository'
expect "check-shared: a git folder with no AGENTS.md differs"     '^noagents: DIFFERS'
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
within "check-shared: a project with no shell guard differs" noshellguard 'no \.claude/hooks/shell-guard\.mjs'
within "check-shared: a shell guard changed in a project differs" changedshellguard 'shell-guard\.mjs differs from the template'
within "check-shared: a project with no .agents/hooks.json differs" noagyjson 'no \.agents/hooks\.json'
within "check-shared: an agy hook changed in a project differs" changedagy 'agy\.mjs differs from the template'
within "check-shared: an agy hook never committed differs" untrackedagy 'agy\.mjs is not committed$'
expect "check-shared: entries for the house rules are counted, not as a difference" '^lessons: in sync \(2 entries for the house rules, for COLLECT\.md\)$'
expect "check-shared: ... one in the singular" '^onelesson: in sync \(1 entry for the house rules, for COLLECT\.md\)$'
[ "$code" = 1 ] && pass "check-shared: exit 1 when any differs" || fail "check-shared: exit 1 when any differs (got $code)"

clean="$tmp/clean"
project "$clean/good"
git -C "$clean/good" worktree add -q "$clean/wt" 2> /dev/null
out="$(bash "$here/check-shared.sh" "$clean")"; code=$?
[ "$code" = 0 ] && pass "check-shared: exit 0 when all are in sync" || fail "check-shared: exit 0 when all are in sync (got $code)"

# The kit copies, against a house-style of the tests' own: H2 tagged on a kit with a test of its
# own, then a later kit. Each copy made by kit/copy-kit.sh, as a project's would be.
house="$tmp/house"
mkdir -p "$house/interface" "$house/kit/web/test"
git init -q -b main "$house"
git -C "$house" config user.name test
git -C "$house" config user.email test@example.invalid
git -C "$house" config core.autocrlf false
cp "$here/check-shared.sh" "$house/"
cp "$here/kit/copy-kit.sh" "$house/kit/"
cp -r "$here/templates" "$house/templates"
printf '%s\n' '# The house interface' '' '## Changes' '' '- **H1** — words.' '- **H2** — the web kit.' > "$house/interface/INTERFACE.md"
printf '%s\n' ':root { --space-4: 16px; }' > "$house/kit/web/kit.css"
printf '%s\n' 'export const order = [];' > "$house/kit/web/order.js"
printf '%s\n' '// the kit test' > "$house/kit/web/test/kit.test.mjs"
housecommit() { git -C "$house" add -A && git -C "$house" -c core.hooksPath=/dev/null commit -q -m "$1" -m "Made by tests/tooling.sh." > /dev/null; }
housecommit "The kit at H2"
git -C "$house" tag H2

kits="$tmp/kits"
kitproject() {   # kitproject <name> <manifest number> [copy] — with the kit at the house's HEAD copied in
  project "$kits/$1"
  printf '%s\n' "# $1" '' "**House interface:** up to H$2" > "$kits/$1/PROJECT_MANIFEST.md"
  [ "$3" = copy ] && bash "$house/kit/copy-kit.sh" "$kits/$1/web/house-kit" > /dev/null
  git -C "$kits/$1" add -A
  git -C "$kits/$1" -c core.hooksPath=/dev/null commit -q -m "Kit: the house kit" -m "Made by tests/tooling.sh." > /dev/null
}
kitproject kitgood 2 copy
kitproject kitcrlf 2 copy
for f in "$kits/kitcrlf/web/house-kit/"*; do sed 's/$/\r/' "$f" > "$f.crlf" && mv "$f.crlf" "$f"; done
kitproject kitedited 2 copy
printf '%s\n' ':root { --space-4: 15px; }' > "$kits/kitedited/web/house-kit/kit.css"
kitproject kitmissing 2 copy
rm "$kits/kitmissing/web/house-kit/order.js"
kitproject kitextra 2 copy
printf '%s\n' '.mine {}' > "$kits/kitextra/web/house-kit/mine.css"
kitproject kitnone 2
kitproject kitold 1
kitproject kitnotag 3
printf '%s\n' ':root { --space-4: 18px; }' > "$house/kit/web/kit.css"
housecommit "A later kit"
kitproject kitlater 2 copy

out="$(bash "$house/check-shared.sh" "$kits")"; code=$?
expect "check-shared: a copy of the kit at its tag, without the kit's tests, is current" '^kitgood: in sync \(house interface: H2, current\)$'
expect "check-shared: ... in CRLF too"                             '^kitcrlf: in sync \(house interface: H2, current\)$'
within "check-shared: a kit copy edited in a project differs" kitedited 'web/house-kit differs from the house kit at H2: kit\.css$'
within "check-shared: a kit copy with a file gone differs" kitmissing 'web/house-kit differs from the house kit at H2: order\.js$'
within "check-shared: a kit copy with a file added differs" kitextra 'web/house-kit differs from the house kit at H2: mine\.css$'
within "check-shared: a project at H2 with no kit copy differs" kitnone 'no copy of the house kit'
within "check-shared: a kit copy later than its tag differs" kitlater 'web/house-kit differs from the house kit at H2: kit\.css$'
within "check-shared: a number house-style has no tag for differs" kitnotag 'house-style has no tag H3'
expect "check-shared: before H2 no kit copy is asked for"          '^kitold: in sync \(house interface: H1 of H2, behind\)$'

# --- The house checks --------------------------------------------------------------------
# checks/align.mjs on tests/align-faults.html, in headless Chrome: its six planted faults are
# reported and its nine fine rows are not.

align="$(node "$here/checks/align.mjs" "file:///$(cd "$here/tests" && pwd -W 2> /dev/null || pwd)/align-faults.html" 2>&1)"
align_status=$?
printf '%s\n' "$align" | grep -q ': 20 pairs compared, 6 off$' && pass "align: six faults among twenty pairs" || fail "align: six faults among twenty pairs ($(printf '%s' "$align" | head -n 1))"
[ "$align_status" = 1 ] && pass "align: exits 1 on a fault" || fail "align: exits 1 on a fault (exit $align_status)"
printf '%s\n' "$align" | grep -q 'side by side, middles | body > div.row.fault | span ~ span' && pass "align: a switch on the line's baseline" || fail "align: a switch on the line's baseline"
printf '%s\n' "$align" | grep -q 'stacked | body > div.rail.fault' && pass "align: a label off its icon's axis" || fail "align: a label off its icon's axis"
printf '%s\n' "$align" | grep -q 'side by side, baselines | body > div.row.fault' && pass "align: two sizes of text off one baseline" || fail "align: two sizes of text off one baseline"
printf '%s\n' "$align" | grep -q 'side by side, middles | body > div.row.fault | span.caps ~ span.caps.signed' && pass "align: a name with its sign off the name beside it" || fail "align: a name with its sign off the name beside it"
printf '%s\n' "$align" | grep -q 'side by side, middles | body > div.row.fault | span.icon ~ span.icon' && pass "align: a field's icon off the one beside it, both inside its input" || fail "align: a field's icon off the one beside it, both inside its input"
printf '%s\n' "$align" | grep -q 'side by side, middles | body > div.row.fault | b.capped ~ span.pills' && pass "align: pills apart, a group placed by its box, off the heading's capitals" || fail "align: pills apart, a group placed by its box, off the heading's capitals"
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

# Started through a link to checks/ (a junction on Windows), each check still runs: with no url it
# says its usage and exits 2, where one comparing its path as given ran nothing and exited 0.
if command -v powershell.exe > /dev/null 2>&1; then
    powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$(cygpath -w "$tmp")\\linked-checks' -Target '$(cygpath -w "$here/checks")' | Out-Null"
else
    ln -s "$here/checks" "$tmp/linked-checks"
fi
for check in align tokens; do
    linked="$(node "$tmp/linked-checks/$check.mjs" 2>&1)"
    linked_status=$?
    [ "$linked_status" = 2 ] && printf '%s\n' "$linked" | grep -q "^usage: node checks/$check.mjs" && pass "$check: runs when started through a link" || fail "$check: runs when started through a link (exit $linked_status)"
done

echo
[ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
[ "$failures" = 0 ]
