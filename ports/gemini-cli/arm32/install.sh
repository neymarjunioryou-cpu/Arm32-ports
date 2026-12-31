#!/usr/bin/env bash
set -euo pipefail

fail() {
  printf 'Error: %s\n' "$*" >&2
  exit 1
}

if [ -z "${PREFIX:-}" ] || [ ! -d "$PREFIX/bin" ]; then
  fail "This installer must run inside native Termux."
fi

case "$PREFIX" in
  */com.termux/files/usr) ;;
  *) fail "Unexpected Termux prefix: $PREFIX" ;;
esac

command -v node >/dev/null 2>&1 || fail "Node.js is missing. Install it with: pkg install nodejs-lts"
command -v npm >/dev/null 2>&1 || fail "npm is missing. Install it with: pkg install nodejs-lts"

node -e '
const major = Number(process.versions.node.split(".")[0]);
if (major < 20) {
  console.error("Gemini CLI requires Node.js 20 or newer. Found " + process.versions.node);
  process.exit(1);
}
' || fail "Upgrade Node.js with: pkg install nodejs-lts"

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE="$SCRIPT_DIR/gemini-cli.tgz"
[ -s "$PACKAGE" ] || fail "The bundled gemini-cli.tgz package is missing."

printf 'Installing Gemini CLI for native Termux...\n'
printf 'Optional native modules are omitted so the package does not try to load desktop/Linux ARM binaries.\n'

npm install --global --prefix "$PREFIX" --omit=optional --ignore-scripts "$PACKAGE"

[ -x "$PREFIX/bin/gemini" ] || fail "npm completed, but $PREFIX/bin/gemini was not created."

printf '\nInstalled version:\n'
"$PREFIX/bin/gemini" --version

printf '\nInstallation complete. Start the CLI with:\n'
printf '  gemini\n'
printf '\nYour Gemini CLI settings and authentication data are kept in ~/.gemini.\n'
