#!/data/data/com.termux/files/usr/bin/sh
set -eu

SOURCE="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
DEST="$HOME/.local/opt/opencode-termux-arm32"

if [ ! -f "$SOURCE/opencode.mjs" ] || [ ! -d "$SOURCE/assets" ] || [ ! -f "$SOURCE/opencode" ]; then
  echo "Package is incomplete. Extract the full ZIP before running install.sh."
  exit 1
fi

mkdir -p "$DEST" "$PREFIX/bin"
cp "$SOURCE/opencode.mjs" "$DEST/opencode.mjs"
rm -rf "$DEST/assets"
cp -R "$SOURCE/assets" "$DEST/assets"
cp "$SOURCE/opencode" "$PREFIX/bin/opencode"
chmod 755 "$PREFIX/bin/opencode"

echo "Installed OpenCode ARM32 phone build."
echo "Run: opencode"
echo "Run CLI commands: opencode --help"
