#!/usr/bin/env bash
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
"$APP_DIR/stop.sh"
sleep 1
"$APP_DIR/start.sh"
