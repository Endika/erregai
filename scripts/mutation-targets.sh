#!/usr/bin/env bash
# Comma-separated logic files a PR must leave without surviving mutants: every changed
# source file plus every source a changed test imports. The entry point, the views that
# build DOM, the browser adapters (audio, geolocation, vibration, wake lock), the
# translation tables and the generated datasets stay out.
set -euo pipefail
base="$1"

resolve() {
  local p="$1"
  for c in "$p" "$p.ts" "$p/index.ts"; do [ -f "$c" ] && { echo "$c"; return; }; done
}

# A deleted test counts too, through the imports it had on the base branch.
# A moved test does not: relocating it changes nothing about what it kills.
git diff --name-only --find-renames --diff-filter=AMD "$base"...HEAD -- src tests |
  while read -r f; do
    case "$f" in
      tests/*.test.ts)
        { [ -f "$f" ] && cat "$f" || git show "$base:$f"; } |
          grep -oE "from '[^']+'" | sed -E "s/from '(.*)'/\1/" |
          while read -r spec; do
            case "$spec" in
              .*) resolve "$(realpath -m --relative-to=. "$(dirname "$f")/$spec")" ;;
            esac
          done
        ;;
      *) [ -f "$f" ] && echo "$f" ;;
    esac
  done |
  grep -E '^src/.*\.ts$' |
  grep -vE '\.d\.ts$|\.data\.ts$|^src/main\.ts$|^src/i18n/(ca|en|es|eu|gl|va)\.ts$|^src/adapters/(audio|geolocation|vibrate|wakeLock)\.ts$|^src/app/(first-run|pane-view)\.ts$|^src/ui/(alert-slot|announcer|answer-card|detail|first-run|list|map-legend|map|pane-switch|place-search|radar-list|settings|sortBar|trip)\.ts$' |
  sort -u | paste -sd, -
