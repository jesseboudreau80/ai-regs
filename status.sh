#!/usr/bin/env bash
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_DIR="$APP_DIR/.logs"
FRONTEND_PORT=3019
BACKEND_PORT=8119

_check() {
  local name="$1" pid_file="$2" url="$3"
  if [ -f "$pid_file" ] && kill -0 "$(cat "$pid_file")" 2>/dev/null; then
    printf "[ai-regs] %-10s RUNNING — pid %s" "$name" "$(cat "$pid_file")"
    HTTP=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null)
    echo "  health: HTTP $HTTP"
  else
    echo "[ai-regs] $name STOPPED"
  fi
}

_check "Frontend" "$LOG_DIR/frontend.pid" "http://127.0.0.1:$FRONTEND_PORT/"
_check "Backend"  "$LOG_DIR/backend.pid"  "http://127.0.0.1:$BACKEND_PORT/health"
