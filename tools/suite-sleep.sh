#!/usr/bin/env bash
# How long each kit suite takes, how much of that it sleeps in waits, and where: under each
# suite, the call sites that sleep longest, as seconds, calls and the chain of callers (the wait
# first). It runs the suites from a scratch copy whose wait() adds up what it is asked to sleep;
# the repository is not touched. A measurement to read: it decides nothing.
#   bash tools/suite-sleep.sh [suite ...]      without names, every suite, one after another
#   SITES=<n> bash tools/suite-sleep.sh ...    the n longest call sites of each (8; 0 for none)
# A site at suite.mjs's until is a wait for something in the page, asked every 25 ms; one that
# never came true the suite names itself, as its check "no wait ran out". The patch keeps wait()
# on its one line, so the line numbers are the repository's.
# A suite that never imports checks/browser.mjs (catalogue, theme) prints no timing line.
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
top="${SITES:-8}"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
cp -r "$repo/kit" "$repo/checks" "$scratch/"
cd "$scratch"

node -e '
const fs = require("fs");
const file = "checks/browser.mjs";
const from = "export const wait = ms => new Promise(r => setTimeout(r, ms));";
const text = fs.readFileSync(file, "utf8");
if (text.split(from).length !== 2) { console.error("suite-sleep: wait() is not in " + file + " as expected"); process.exit(1); }
fs.writeFileSync(file, text.replace(from, () => [
  "let slept = 0, sleeps = 0; const began = Date.now(), sites = {}; Error.stackTraceLimit = 30;",
  "export const wait = ms => { slept += ms; sleeps++;",
  "const at = new Error().stack.split(\"\\n\").slice(2).map(l => (/([\\w.-]+\\.mjs):(\\d+)/.exec(l) ?? []).slice(1).join(\":\")).filter(Boolean).slice(0, 3).join(\" < \");",
  "const s = sites[at] ??= [0, 0]; s[0] += ms; s[1]++; return new Promise(r => setTimeout(r, ms)); };",
  "process.on(\"exit\", () => console.log([\"TIMING \" + (Date.now() - began) + \" ms, slept \" + slept + \" ms in \" + sleeps + \" waits\",",
  "...Object.entries(sites).map(([at, [ms, n]]) => \"SITE \" + (ms / 1000).toFixed(1) + \" \" + n + \" \" + at)].join(\"\\n\")));",
].join(" ")));
' || exit 1

if [ "$#" -gt 0 ]; then suites=("$@"); else
  suites=()
  for f in kit/web/test/*.test.mjs; do suites+=("$(basename "$f" .test.mjs)"); done
fi

for s in "${suites[@]}"; do
  [ -f "kit/web/test/$s.test.mjs" ] || { echo "suite-sleep: no suite $s" >&2; exit 1; }
  out="$(node "kit/web/test/$s.test.mjs" 2>&1 || true)"
  printf '%-14s checks %4d  failed %2d  %s\n' "$s" \
    "$(printf '%s\n' "$out" | grep -c '^ok ' || true)" "$(printf '%s\n' "$out" | grep -c '^FAIL' || true)" \
    "$(printf '%s\n' "$out" | grep '^TIMING' || echo 'no timing line')"
  [ "$top" -gt 0 ] || continue
  { printf '%s\n' "$out" | grep '^SITE ' | sort -k2,2 -n -r | head -n "$top" || true; } |
    while read -r _ secs calls at; do printf '    %6s s %5s  %s\n' "$secs" "$calls" "$at"; done
done
