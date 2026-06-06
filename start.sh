#!/usr/bin/env bash
set -e

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$APP_DIR/frontend"
BACKEND_DIR="$APP_DIR/backend"
LOG_DIR="$APP_DIR/.logs"
FRONTEND_PORT=3019
BACKEND_PORT=8119

mkdir -p "$LOG_DIR"

# ── Backend ────────────────────────────────────────────────────────────────────
if [ ! -d "$BACKEND_DIR/.venv" ]; then
  echo "[ai-regs] Creating backend venv..."
  python3 -m venv "$BACKEND_DIR/.venv"
  "$BACKEND_DIR/.venv/bin/pip" install -q -r "$BACKEND_DIR/requirements.txt"
fi

BACKEND_PID_FILE="$LOG_DIR/backend.pid"
if [ -f "$BACKEND_PID_FILE" ] && kill -0 "$(cat "$BACKEND_PID_FILE")" 2>/dev/null; then
  echo "[ai-regs] Backend already running (pid $(cat "$BACKEND_PID_FILE"))"
else
  echo "[ai-regs] Starting backend on port $BACKEND_PORT..."
  PYTHONPATH="$APP_DIR" \
    "$BACKEND_DIR/.venv/bin/uvicorn" backend.main:app \
    --host 127.0.0.1 --port "$BACKEND_PORT" \
    >> "$LOG_DIR/backend.log" 2>&1 &
  echo $! > "$BACKEND_PID_FILE"
  sleep 2
  if kill -0 "$(cat "$BACKEND_PID_FILE")" 2>/dev/null; then
    echo "[ai-regs] Backend running (pid $(cat "$BACKEND_PID_FILE"))"
  else
    echo "[ai-regs] Backend failed — check .logs/backend.log"
    exit 1
  fi
fi

# ── Frontend ───────────────────────────────────────────────────────────────────
cd "$FRONTEND_DIR"

if [ ! -d node_modules ]; then
  echo "[ai-regs] Installing frontend dependencies..."
  npm install --silent
fi

if [ ! -d .next ]; then
  echo "[ai-regs] Building frontend..."
  npm run build
fi

FRONTEND_PID_FILE="$LOG_DIR/frontend.pid"
if [ -f "$FRONTEND_PID_FILE" ] && kill -0 "$(cat "$FRONTEND_PID_FILE")" 2>/dev/null; then
  echo "[ai-regs] Frontend already running (pid $(cat "$FRONTEND_PID_FILE"))"
else
  echo "[ai-regs] Starting frontend on port $FRONTEND_PORT..."
  PORT=$FRONTEND_PORT npm start >> "$LOG_DIR/web.log" 2>&1 &
  echo $! > "$FRONTEND_PID_FILE"
  sleep 2
  if kill -0 "$(cat "$FRONTEND_PID_FILE")" 2>/dev/null; then
    echo "[ai-regs] Frontend running on http://127.0.0.1:$FRONTEND_PORT (pid $(cat "$FRONTEND_PID_FILE"))"
  else
    echo "[ai-regs] Frontend failed — check .logs/web.log"
    exit 1
  fi
fi
