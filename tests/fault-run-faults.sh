#!/usr/bin/env bash
# Plants each fault in a copy of the fault-run hook (.claude/hooks/fault-run.mjs) and runs its
# checks, tests/fault-run.sh, on it (FAULT_RUN_HOOK), to see that they catch every one: a fault
# no check fails on is printed as MISSED. Stops at a text that is not in the hook exactly once,
# so a fault is never counted caught on an unchanged copy.
# Usage: bash tests/fault-run-faults.sh. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
hook="$here/.claude/hooks/fault-run.mjs"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
missed=0 ran=0

plant() {   # plant <name> <text once in the hook> <what goes with it>
  local copy="$tmp/fault-run.mjs" out
  node - "$hook" "$copy" "$2" "$3" <<'EOF' || { echo "plant did not apply: $1" >&2; exit 2; }
const [from, to, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(from, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in the hook ${times} times`); process.exit(1); }
fs.writeFileSync(to, was.replace(text, () => put));
EOF
  # The run's output kept first: fault-run.sh exits 1 on the fault.
  out="$(FAULT_RUN_HOOK="$copy" bash "$here/tests/fault-run.sh" 2>&1 || true)"
  ran=$((ran + 1))
  if printf '%s\n' "$out" | grep -q '^FAIL  fault-run:'; then
    echo "caught  $1"
  else
    echo "MISSED  $1"; missed=$((missed + 1))
  fi
}

plant "reading the file taken as a start"   '\bnode\s+["'"'"']?(?:[^\s"'"'"']*[/\\])?faults(?:-detached)?' 'faults(?:-detached)?'
plant "Start-Process not a start"           '|Start-Process\b[^\n]*faults(?:-detached)?\.mjs/' '/'
plant "a *-faults.sh not a start"           '|\bbash\s+' '|\bbashed\s+'
plant "--list taken as a start"             '--(?:list|planted|proof)' '--(?:planted|proof)'
plant "a refused run taken as started"      ' && !results.some(r => r.id === id && REFUSED.test(r.text))' ''
plant "a run in an earlier turn counted"    ') from = i;' ') from = from;'
plant "the time not asked"                  'COUNT.test(words) && TIME.test(words)' 'COUNT.test(words)'
plant "the count not asked"                 'COUNT.test(words) && TIME.test(words)' 'TIME.test(words)'
plant "how many ran not asked"              'ranSaid(f.ran).test(words) && ' ''
plant "how many caught not asked"           'caughtSaid(f.caught).test(words) && ' ''
plant "how many missed not asked"           ' && MISSED.test(words)' ''
plant "any run's figure for how many ran"   'ranSaid(f.ran)' "ranSaid('\\\\d+')"
plant "any run's figure for how many caught" 'caughtSaid(f.caught)' "caughtSaid('\\\\d+')"
plant "only the first closing held"         'closings.some(line =>' 'closings.slice(0, 1).some(line =>'
plant "the opening message not read"        '[[opening, IN_EVENT], ...results' '[...results'
plant "a Monitor's event not read"          "IN_EVENT = closing('(?:^|<event>)')" "IN_EVENT = closing('^')"
plant "a script's closing line not read"    '|${SCRIPT_END}' ''
plant "a script's closing read in prose"    'missed(?:\r?$|<\/event>)' 'missed\b'
plant "a script's closing in an event not read" '(?:\r?$|<\/event>)' '\r?$'
plant "the header taken as a closing"       ' \(\d+ s, \d+ at once\)' ''
plant "a closing read anywhere in a line"   "IN_OUTPUT = closing('^')" "IN_OUTPUT = closing('')"
plant "an event in output read as a closing" "IN_OUTPUT = closing('^')" "IN_OUTPUT = closing('(?:^|<event>)')"
plant "output read as the opening is"       '[r.text, IN_OUTPUT]' '[r.text, IN_EVENT]'
plant "the last text Stop gives not read"   'unsaid(entries, hook.last_assistant_message)' 'unsaid(entries)'
plant "emphasis left in the words"          ".replace(/[*\`]/g, '')" ''
plant "thousands commas left in the words"  ".replace(/(\\d),(?=\\d{3}\\b)/g, '\$1')" ''
plant "faults ran and were caught not read" '(?:\w+ ){0,2}caught' 'caught'
plant "a range not taken as a time"         '(?:\s*(?:–|-|to|or)\s*${FIGURE})?' ''
plant "a time in words not taken"           '|½|an?|half an?|a few|a couple of)' ')'
plant "no faults to plant taken as a run"   '|^no faults to plant$' ''
plant "a turn sent back, sent back again"   'hook.stop_hook_active || ' ''
plant "an error thrown out of the hook"     '    } catch {' '    } catch (e) { throw e;'

echo "$ran ran, $((ran - missed)) caught, $missed missed"
[ "$missed" = 0 ]
