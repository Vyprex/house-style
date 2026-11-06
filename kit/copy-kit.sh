#!/usr/bin/env bash
# Copies the web kit (kit/web/ without its tests) word for word into a project's folder, and
# writes beside that folder a stamp naming the last house-style commit that changed the kit:
# <folder>.from holds "house-style <commit>".
#
# It stops, changing nothing, when kit/web/ has changes not yet committed here (the stamp would
# name a commit that does not hold the copy) or when the copy already in the folder differs from
# the kit at the commit its stamp names (the copy was edited there; a kit change is made only in
# house-style).
#
# Usage: bash kit/copy-kit.sh <folder>   e.g. bash kit/copy-kit.sh ../Manhwara-house-kit/web/house-kit

set -euo pipefail

if [ $# -ne 1 ]; then
  echo "usage: bash kit/copy-kit.sh <folder>" >&2
  exit 2
fi

here="$(cd "$(dirname "$0")/.." && pwd)"
target="${1%/}"
stamp="$target.from"

if [ -n "$(git -C "$here" status --porcelain -- kit/web)" ]; then
  echo "copy-kit: kit/web/ has changes not committed in house-style; commit them first" >&2
  exit 1
fi
# The last commit that changed the kit, so a copy is stamped alike whatever else house-style did since.
commit="$(git -C "$here" log -1 --format=%H -- kit/web)"

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

if [ -e "$target" ]; then
  if [ ! -f "$stamp" ]; then
    echo "copy-kit: $target exists without $stamp; not a copy this script made" >&2
    exit 1
  fi
  was="$(tr -d '\r' < "$stamp" | sed -n 's/^house-style \([0-9a-f]\{40\}\)$/\1/p')"
  if [ -z "$was" ]; then
    echo "copy-kit: $stamp names no commit" >&2
    exit 1
  fi
  mkdir "$scratch/was"
  git -C "$here" archive "$was" kit/web | tar -x -C "$scratch/was"
  rm -rf "$scratch/was/kit/web/test"
  if ! diff -r "$scratch/was/kit/web" "$target" > "$scratch/diff"; then
    echo "copy-kit: $target differs from the kit at ${was:0:7}; the copy is never edited there:" >&2
    head -n 40 "$scratch/diff" >&2
    exit 1
  fi
  if [ "$was" = "$commit" ]; then
    echo "copy-kit: $target holds the kit at ${commit:0:7} already"
    exit 0
  fi
fi

mkdir "$scratch/now"
git -C "$here" archive "$commit" kit/web | tar -x -C "$scratch/now"
rm -rf "$scratch/now/kit/web/test"
rm -rf "$target"
mkdir -p "$(dirname "$target")"
cp -r "$scratch/now/kit/web" "$target"
printf 'house-style %s\n' "$commit" > "$stamp"
echo "copy-kit: kit/web at ${commit:0:7} copied into $target"
