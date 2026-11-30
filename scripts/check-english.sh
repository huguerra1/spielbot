#!/usr/bin/env bash
# Fails when a tracked text file, or a tracked file name, holds an accented Latin letter: the cheap sign of text that
# is not in English (AGENTS.md, "Working on this repository"). Locale data is allowed line by line, in ALLOW.
# Usage: scripts/check-english.sh
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
# U+00C0 to U+00FF are the UTF-8 bytes C3 80 to C3 BF (97 and B7, the multiplication and division signs, are allowed).
ACCENT=$'\xc3[\x80-\x96\x98-\xb6\xb8-\xbf]'
# The chapter label of a video in Portuguese.
ALLOW='^toolkit/compose/build\.mjs:[0-9]+:const chapterLabel = '
hits=$(LC_ALL=C git grep -nI "$ACCENT" -- . | LC_ALL=C grep -vE "$ALLOW" || true)
names=$(git -c core.quotepath=off ls-files | LC_ALL=C grep "$ACCENT" || true)
if [ -n "$hits$names" ]; then
    printf 'not in English:\n%s\n%s\n' "$hits" "$names" >&2
    exit 1
fi
echo "english: ok"
