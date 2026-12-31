#!/usr/bin/env bash
set -euo pipefail

fail() {
  printf 'Error: %s\n' "$*" >&2
  exit 1
}

if [ -z "${PREFIX:-}" ] || [ ! -d "$PREFIX/bin" ]; then
  fail "This uninstaller must run inside native Termux."
fi

case "$PREFIX" in
  */com.termux/files/usr) ;;
  *) fail "Unexpected Termux prefix: $PREFIX" ;;
esac

command -v npm >/dev/null 2>&1 || fail "npm is missing."

npm uninstall --global --prefix "$PREFIX" @google/gemini-cli

printf '\nGemini CLI has been uninstalled.\n'
printf 'Your ~/.gemini settings and authentication files were left untouched.\n'
