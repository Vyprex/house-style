#!/usr/bin/env bash
# House-style's own hooks' checks (.githooks/commit-msg and pre-commit, each running the shared
# one first): tests/tooling.sh runs them in its run, and tests/house-hooks-faults.sh alone, which
# plants each fault in a copy of the hooks. A scratch house-style holds its hooks, the shared ones
# they run, and the kit --planted reads; they are turned on as a clone turns them on, by a path
# from the top. HS_HOOKS points at another copy of .githooks, to see these checks fail on a
# planted fault.
# Usage: bash tests/house-hooks.sh. Exit status 1 when any check fails.

alone=
if [ "${BASH_SOURCE[0]}" = "$0" ]; then   # run alone, not from tests/tooling.sh
  alone=1
  here="$(cd "$(dirname "$0")/.." && pwd)"
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  failures=0
  pass()  { echo "ok    $1"; }
  fail()  { echo "FAIL  $1"; failures=$((failures + 1)); }
fi

hs="$tmp/hs"
git init -q -b main "$hs"
git -C "$hs" config user.name test
git -C "$hs" config user.email test@example.invalid
git -C "$hs" config core.autocrlf false
mkdir -p "$hs/templates"
cp -r "${HS_HOOKS:-$here/.githooks}" "$hs/.githooks"
cp -r "$here/templates/githooks" "$hs/templates/"
cp -r "$here/kit" "$here/checks" "$hs/"
git -C "$hs" add -A && git -C "$hs" -c core.hooksPath=/dev/null commit -q -m "House" -m "Made by tests/tooling.sh." > /dev/null
git -C "$hs" config core.hooksPath .githooks
hs_commit() {   # hs_commit <file> <git commit arguments>...: adds a line ($HS_LINE or a number) to the file, commits it alone
  local f="$1"; shift
  printf '%s\n' "${HS_LINE:-$RANDOM$RANDOM}" >> "$hs/$f"
  git -C "$hs" add -- "$f"
  git -C "$hs" commit -q "$@" > "$tmp/hs-out" 2>&1
}
hs_refused()  { local what="$1"; shift; if hs_commit "$@"; then fail "house hooks: refuse $what"; else pass "house hooks: refuse $what"; git -C "$hs" reset -q --hard; fi; }
hs_accepted() { local what="$1"; shift; if hs_commit "$@"; then pass "house hooks: accept $what"; else fail "house hooks: accept $what"; sed 's/^/      said: /' "$tmp/hs-out"; git -C "$hs" reset -q --hard; fi; }

hs_accepted "a message with no fault run"                 notes -m "Notes" -m "A body."
hs_refused  "a fault run told as all caught"              notes -m "Notes" -m "The gate ran: all caught."
hs_refused  "... as every fault caught"                   notes -m "Notes" -m "faults-tool-faults.sh: every fault caught."
hs_refused  "... with no count of how many ran"           notes -m "Notes" -m "Gate: 19 caught, 0 missed."
hs_refused  "... with none missed left unsaid"            notes -m "Notes" -m "Gate: 19 ran, 19 caught."
hs_accepted "... with its three numbers, wrapped"         notes -m "Notes" -m "The gate (faults.mjs --changed) ran
19 faults: 19 caught,
0 missed."
hs_accepted "... as N ran, N caught, N missed"            notes -m "Notes" -m "16 ran, 16 caught, 0 missed."
hs_refused  "what the shared commit-msg refuses"          notes -m "Notes"
HS_LINE='mail someone@example.com' hs_refused "what the shared pre-commit refuses" notes -m "Notes" -m "A body."
hs_accepted "a kit commit, every fault planted"           kit/web/kit.css -m "Kit" -m "A body."
# A fault's text changed, so --planted finds it stale: refused only with kit/ in the commit.
node -e 'const fs = require("node:fs"), p = process.argv[1]; fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace("--type-heading: 18px;", "--type-heading:  18px;"))' "$(cygpath -m "$hs/kit/web/kit.css" 2> /dev/null || echo "$hs/kit/web/kit.css")"
hs_accepted "a stale fault on disk, the commit not in kit/" notes -m "Notes" -m "A body."
if hs_commit kit/web/kit.css -m "Kit" -m "A body."; then fail "house hooks: refuse a kit commit with a fault stale"; else
  grep -q 'STALE  section heading 16' "$tmp/hs-out" && pass "house hooks: refuse a kit commit with a fault stale, named" ||
    { fail "house hooks: refuse a kit commit with a fault stale, named"; sed 's/^/      said: /' "$tmp/hs-out"; }
  git -C "$hs" reset -q --hard
fi
# The proof "a change's faults", on a commit touching what a suite is made of: list.test.mjs coming
# to name /places.html makes list one more suite of that page, which the proof's list does not say
# (which of its cases says so follows who loads the page: named by list among those it is part of).
hs_accepted "a suite commit, the proof's lists right"     kit/web/test/list.test.mjs -m "Suite" -m "A body."
if HS_LINE='// /places.html' hs_commit kit/web/test/list.test.mjs -m "Suite" -m "A body."; then
  fail "house hooks: refuse a suite commit the proof's lists do not say"; git -C "$hs" reset -q --hard HEAD~1
else
  grep -q "a tool proof fails" "$tmp/hs-out" && grep -Eq "a change's faults: [^:]*: part of ([a-z]+, )*list(, [a-z]+)*, not " "$tmp/hs-out" &&
    pass "house hooks: refuse a suite commit the proof's lists do not say, named" ||
    { fail "house hooks: refuse a suite commit the proof's lists do not say, named"; sed 's/^/      said: /' "$tmp/hs-out"; }
  git -C "$hs" reset -q --hard
fi
# The proof "faults edited since the last commit", in the same call: editedOf pointing a fault's own
# `from './…'` home, as it did from 110401a to 8108863 unseen, reads that fault as edited at every
# change to faults.mjs (LESSONS.md, 2026-11-28).
node -e 'const fs = require("node:fs"), [p, was, now] = process.argv.slice(1), t = fs.readFileSync(p, "utf8"); if (t.split(was).length !== 2) process.exit(1); fs.writeFileSync(p, t.replace(was, () => now))' \
  "$(cygpath -m "$hs/kit/web/test/faults.mjs" 2> /dev/null || echo "$hs/kit/web/test/faults.mjs")" \
  "/^(import [^'\n]* from )'\.\/([\w.-]+)'/gm" "/(from )'\.\/([\w.-]+)'/g" || fail "house hooks: the edited faults' fault planted"
if HS_LINE='// a change' hs_commit kit/web/test/faults.mjs -m "Tool" -m "A body."; then
  fail "house hooks: refuse a tool commit whose edited faults are misread"; git -C "$hs" reset -q --hard HEAD~1
else
  grep -q "not proved.*faults edited since the last commit: 1 edited against itself" "$tmp/hs-out" &&
    pass "house hooks: refuse a tool commit whose edited faults are misread, named" ||
    { fail "house hooks: refuse a tool commit whose edited faults are misread, named"; sed 's/^/      said: /' "$tmp/hs-out"; }
  git -C "$hs" reset -q --hard
fi
# The same list stale on disk: a commit to checks/browser.mjs is proved, one to a kit file alone not.
printf '%s\n' '// /places.html' >> "$hs/kit/web/test/list.test.mjs"
hs_accepted "a kit commit outside the suites, a list stale on disk" kit/web/kit.css -m "Kit" -m "A body."
hs_refused  "a commit to the browser, a list stale on disk"       checks/browser.mjs -m "Browser" -m "A body."
git -C "$hs" checkout -q -- .
# The run record (faults-ran.json): an entry new in a commit names the tree it holds in kit/ and checks/.
t=$(git -C "$hs" ls-tree HEAD kit checks | git -C "$hs" mktree)
printf '{\n  "a": ["%s", "2026-12-16"]\n}\n' "$t" > "$hs/faults-ran.json"
git -C "$hs" add faults-ran.json
if git -C "$hs" commit -q -m "Ran" -m "A body." > "$tmp/hs-out" 2>&1; then pass "house hooks: accept a run record on the tree committed"; else
  fail "house hooks: accept a run record on the tree committed"; sed 's/^/      said: /' "$tmp/hs-out"; git -C "$hs" reset -q --hard; fi
printf '{\n  "a": ["%s", "2026-12-16"],\n  "b": ["%s", "2026-12-16"]\n}\n' "$t" "$(printf 'f%.0s' $(seq 40))" > "$hs/faults-ran.json"
git -C "$hs" add faults-ran.json
if git -C "$hs" commit -q -m "Ran" -m "A body." > "$tmp/hs-out" 2>&1; then
  fail "house hooks: refuse a run record caught on other files"; git -C "$hs" reset -q --hard HEAD~1
else
  grep -q "1 entry new in the commit caught on other files than it holds in kit/ and checks/: b$" "$tmp/hs-out" &&
    pass "house hooks: refuse a run record caught on other files, named" ||
    { fail "house hooks: refuse a run record caught on other files, named"; sed 's/^/      said: /' "$tmp/hs-out"; }
  git -C "$hs" reset -q --hard
fi
for h in commit-msg pre-commit; do
  case "$(git -C "$here" ls-files -s .githooks/$h)" in
    100755*) pass "house-style's own $h hook is committed as executable" ;;
    *)       fail "house-style's own $h hook is committed as executable" ;;
  esac
done

if [ -n "$alone" ]; then
  echo
  [ "$failures" = 0 ] && echo "all checks pass" || echo "$failures checks fail"
  [ "$failures" = 0 ]
fi
