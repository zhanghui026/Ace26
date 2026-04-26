#!/bin/bash
# x-camofox/start-camofox.sh - Start camofox browser for X.com operations

CAMOFOX_DIR="$HOME/Projects/camofox-browser"
LOG_FILE="/tmp/camofox-9378.log"

# Check if already running
if curl -s http://127.0.0.1:9378/health > /dev/null 2>&1; then
    echo "Camofox already running on port 9378"
    exit 0
fi

# Check if directory exists
if [ ! -d "$CAMOFOX_DIR" ]; then
    echo "Error: camofox-browser not found at $CAMOFOX_DIR"
    echo "Clone with: git clone https://github.com/jo-inc/camofox-browser $CAMOFOX_DIR"
    exit 1
fi

# Start camofox
echo "Starting camofox-browser..."
cd "$CAMOFOX_DIR"
nohup node server.js > "$LOG_FILE" 2>&1 &

# Wait for startup
sleep 3

# Verify
if curl -s http://127.0.0.1:9378/health > /dev/null 2>&1; then
    echo "Camofox started successfully (PID: $!)"
    echo "Logs: tail -f $LOG_FILE"
else
    echo "Failed to start camofox. Check logs:"
    tail -20 "$LOG_FILE"
    exit 1
fi
