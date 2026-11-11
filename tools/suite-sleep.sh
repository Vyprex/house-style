#!/usr/bin/env bash
# How long each kit suite takes and how much of that it sleeps in fixed waits. It runs the
# suites from a scratch copy whose wait() adds up what it is asked to sleep; the repository is
# not touched. A measurement to read: it decides nothing.
#   bash tools/suite-sleep.sh [suite ...]      without names, every suite, one after another
# A suite that never imports checks/browser.mjs (catalogue, theme) prints no timing line.
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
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
  "let slept = 0, sleeps = 0; const began = Date.now();",
  "export const wait = ms => { slept += ms; sleeps++; return new Promise(r => setTimeout(r, ms)); };",
  "process.on(\"exit\", () => console.log(\"TIMING \" + (Date.now() - began) + \" ms, slept \" + slept + \" ms in \" + sleeps + \" waits\"));",
].join("\n")));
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
done
