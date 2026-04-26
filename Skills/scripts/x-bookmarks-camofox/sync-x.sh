#!/bin/zsh
# Sync X bookmarks via camofox-browser (cookie-based, no Chrome required).
#
# What it does:
#   1. Lazy-start camofox on port 9378 (from ~/Projects/camofox-browser) if not up
#   2. Inject cookies from ~/.camofox/cookies/cookie.txt (filtered to x.com/twitter.com)
#   3. Open x.com/i/bookmarks, scroll, extract tweet listings via /evaluate
#   4. Write raw JSON + markdown to ~/2026/Inbox/Unread/X/Bookmarks/
#
# Usage:   ./sync-x.sh [--max-items=40] [--max-steps=20]

set -e
PORT=9378
SCRIPT_DIR="${0:A:h}"
CAMOFOX_DIR="$HOME/Projects/camofox-browser"
LOG=/tmp/camofox-9378.log

health() { curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; }

if ! health; then
  echo "[camofox] starting on :$PORT ..." >&2
  (cd "$CAMOFOX_DIR" && CAMOFOX_PORT=$PORT nohup node server.js >"$LOG" 2>&1 &)
  for i in {1..15}; do sleep 1; health && break; done
  health || { echo "camofox failed to start; see $LOG"; exit 1; }
  echo "[camofox] ready" >&2
fi

exec node "$SCRIPT_DIR/sync_x_bookmarks_camofox.js" "$@"
