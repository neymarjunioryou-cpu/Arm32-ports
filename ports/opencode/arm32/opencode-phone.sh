#!/data/data/com.termux/files/usr/bin/sh
set -eu

ROOT="${OPENCODE_INSTALL_DIR:-$HOME/.local/opt/opencode-termux-arm32}"
if [ ! -f "$ROOT/opencode.mjs" ]; then
  echo "OpenCode bundle is missing at $ROOT. Re-run install.sh from the downloaded package."
  exit 1
fi

MODE="${1:-phone}"
case "$MODE" in
  phone|web)
    if [ "$#" -gt 0 ]; then shift; fi
    ;;
  "")
    ;;
  *)
    exec node "$ROOT/opencode.mjs" "$@"
    ;;
esac

STATE="${XDG_STATE_HOME:-$HOME/.local/state}/opencode-termux-arm32"
mkdir -p "$STATE"
chmod 700 "$STATE" 2>/dev/null || true
LOG="$STATE/server.log"
PIDFILE="$STATE/server.pid"
PASSFILE="$STATE/server.password"

PASS="${OPENCODE_PASSWORD:-${OPENCODE_SERVER_PASSWORD:-}}"
if [ -z "$PASS" ]; then
  if [ -s "$PASSFILE" ]; then
    PASS="$(cat "$PASSFILE")"
  else
    umask 077
    PASS="$(od -An -N24 -tx1 /dev/urandom | tr -d ' \n')"
    printf '%s\n' "$PASS" > "$PASSFILE"
  fi
fi

BASE_PORT="${OPENCODE_PHONE_PORT:-49374}"
PORT="$BASE_PORT"
SERVER_URL=""
RUNNING=0
attempt=0
while [ "$attempt" -lt 12 ]; do
  SERVER_URL="http://127.0.0.1:$PORT"
  STATUS="$(curl -sS --max-time 1 -o /dev/null -w '%{http_code}' "$SERVER_URL/api/info" 2>/dev/null || true)"
  if [ "$STATUS" = "000" ]; then
    break
  fi
  if curl -fsS --max-time 2 -u "opencode:$PASS" "$SERVER_URL/api/info" >/dev/null 2>&1; then
    RUNNING=1
    break
  fi
  PORT=$((PORT + 1))
  attempt=$((attempt + 1))
done

if [ "$RUNNING" -eq 0 ]; then
  if [ "$attempt" -ge 12 ]; then
    echo "Could not find an available local port starting at $BASE_PORT."
    exit 1
  fi
  OPENCODE_PASSWORD="$PASS" OPENCODE_SERVER_PASSWORD="$PASS" \
    nohup node "$ROOT/opencode.mjs" serve --hostname 127.0.0.1 --port "$PORT" \
    >"$LOG" 2>&1 </dev/null &
  SERVER_PID=$!
  printf '%s\n' "$SERVER_PID" > "$PIDFILE"

  ready=0
  i=0
  while [ "$i" -lt 30 ]; do
    if curl -fsS --max-time 2 -u "opencode:$PASS" "$SERVER_URL/api/info" >/dev/null 2>&1; then
      ready=1
      break
    fi
    sleep 1
    i=$((i + 1))
  done
  if [ "$ready" -ne 1 ]; then
    echo "OpenCode server did not start. Recent log output:"
    tail -n 60 "$LOG" 2>/dev/null || true
    exit 1
  fi
fi

PAIR_JSON="$(curl -fsS --max-time 10 -u "opencode:$PASS" -X POST "$SERVER_URL/api/pair" 2>&1)" || {
  echo "Could not create a browser pairing link."
  printf '%s\n' "$PAIR_JSON"
  tail -n 60 "$LOG" 2>/dev/null || true
  exit 1
}
PAIR_CODE="$(printf '%s' "$PAIR_JSON" | node -e 'const p=JSON.parse(require("fs").readFileSync(0,"utf8")); if (!p.code) process.exit(1); process.stdout.write(p.code)')"
PAIR_URL="$SERVER_URL/auth/connect/$PAIR_CODE"
OPEN_URL="$PAIR_URL"

echo "OpenCode phone interface: $SERVER_URL/"
echo "The pairing link, when opened, is single-use and expires after five minutes."
echo "Server logs: $LOG"
echo "Stop this server with: kill $(cat "$PIDFILE")"

if command -v termux-open-url >/dev/null 2>&1; then
  termux-open-url "$OPEN_URL" >/dev/null 2>&1 || echo "Open this URL in your browser: $OPEN_URL"
elif command -v am >/dev/null 2>&1; then
  am start -a android.intent.action.VIEW -d "$OPEN_URL" >/dev/null 2>&1 || echo "Open this URL in your browser: $OPEN_URL"
else
  echo "Open this URL in your browser: $OPEN_URL"
fi

exit 0
