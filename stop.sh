#!/usr/bin/env bash
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_DIR="$APP_DIR/.logs"

_stop() {
  local name="$1" pid_file="$2" fallback_pattern="$3"
  if [ -f "$pid_file" ]; then
    PID=$(cat "$pid_file")
    if kill -0 "$PID" 2>/dev/null; then
      kill "$PID"
      echo "[ai-regs] $name stopped (pid $PID)"
    else
      echo "[ai-regs] $name process $PID not running"
    fi
    rm -f "$pid_file"
  else
    pkill -f "$fallback_pattern" 2>/dev/null && echo "[ai-regs] $name stopped" || echo "[ai-regs] $name not running"
  fi
}

_stop "Backend"  "$LOG_DIR/backend.pid"  "uvicorn backend.main"
_stop "Frontend" "$LOG_DIR/frontend.pid" "next.*3019"
