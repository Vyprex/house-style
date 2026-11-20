#!/usr/bin/env bash
# Plants each fault in a copy of the context hook and runs its checks, tests/context.sh, on it
# (CONTEXT_HOOK), to see that they catch every one: a fault no check fails on is
# printed as MISSED. Stops at a plant that does not apply, so a fault is never counted caught
# on an unchanged copy.
# Usage: bash tests/context-faults.sh. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
hook="$here/templates/claude/hooks/context.mjs"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
missed=0 ran=0

plant() {   # plant <name> <sed expression>
  local copy="$tmp/$1.mjs"
  sed "$2" "$hook" > "$copy"
  if cmp -s "$hook" "$copy"; then echo "plant did not apply: $1" >&2; exit 2; fi
  # The run's output kept first: context.sh exits 1 on the fault, which in a pipe under pipefail
  # would read as nothing caught.
  local out
  out="$(CONTEXT_HOOK="$copy" bash "$here/tests/context.sh" 2>&1 || true)"
  ran=$((ran + 1))
  if printf '%s\n' "$out" | grep -q '^FAIL  context:'; then
    echo "caught  $1"
  else
    echo "MISSED  $1"; missed=$((missed + 1))
  fi
}

plant "a subagent's calls counted"        's/ || o\.isSidechain//'
plant "the size, not the growth, compared" 's/last - first < GROWN/last < GROWN/'
plant "the thresholds not from the environment" 's/Number(process\.env\.HOUSE_CONTEXT_GROWN) || //'
plant "150k itself not past it"           's/last >= MAX/last > MAX/'
plant "only the first piece read"         's/sizes(read(fd, size - piece, piece))\.at(-1)/sizes(read(fd, 0, piece)).at(-1)/'
plant "no whole read when an end is empty" 's/if (first === undefined || last === undefined) {/if (false) {/'
plant "an error thrown out of the hook"   's/^  } catch {$/  } catch (e) { throw e;/'
plant "the cache read left out"           's/ + (u\.cache_read_input_tokens ?? 0)//'

echo "$ran ran, $((ran - missed)) caught, $missed missed"
[ "$missed" = 0 ]
