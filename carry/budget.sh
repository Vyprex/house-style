#!/bin/sh
set -e
# Prints each project's STATUS.md size and what the pre-commit budget would refuse.
here="$(cd "$(dirname "$0")" && pwd)"
for p in "$here"/../../Projects/*/; do
  f="$p/STATUS.md"
  [ -f "$f" ] || { echo "$(basename $p): no STATUS.md"; continue; }
  echo "== $(basename $p): $(wc -l < "$f") lines; git-ignored: $(git -C "$p" status --ignored --short | grep '^!!' | tr '\n' ' ')"
  tr -d '\r' < "$f" | LC_ALL=C tr -d '\200-\277' | LC_ALL=C awk '
    function weight(s) { n = int((length(s) + 99) / 100); return n < 1 ? 1 : n }
    function close_entry() { if (open && w > 3) bad++; open = 0; w = 0 }
    comment || /<!--/ { comment = ($0 !~ /-->/); next }
    /~~/ { struck++ }
    /^## / { close_entry(); sec = ($0 ~ /^## Now/) ? "now" : ($0 ~ /^## Done/) ? "done" : "other"; next }
    sec == "now" { now += weight($0) }
    sec == "other" { other += weight($0) }
    sec == "done" { if ($0 ~ /^[[:space:]]*$/) { close_entry(); next }
      if (!open || $0 ~ /^[[:space:]]*[-*] / || $0 ~ /^#/) { close_entry(); open = 1; entries++ }
      w += weight($0); done += weight($0) }
    END { close_entry(); printf "   Now %d (max 80); Next %d; Done %d in %d entries, %d over 3; struck %d\n", now, other, done, entries, bad, struck }'
done
