#!/bin/bash
# AI Feed - Daily Digest Runner
# Fetches Reddit, Lenny's Newsletter, and extracts deep content

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

LOG_FILE="$SCRIPT_DIR/ai_feed.log"

echo "[$(date)] AI Feed workflow starting..." >> "$LOG_FILE"

# Activate virtual environment
source venv/bin/activate

# Step 1: Fetch Reddit
echo "[$(date)] Step 1: Fetching Reddit..." >> "$LOG_FILE"
python ai_feed_reddit.py 2>&1 | tee -a "$LOG_FILE"

# Step 2: Fetch Lenny's Newsletter
echo "[$(date)] Step 2: Fetching Lenny's Newsletter..." >> "$LOG_FILE"
python ai_feed_lenny.py 2>&1 | tee -a "$LOG_FILE"

# Step 3: Extract deep content from all URLs
echo "[$(date)] Step 3: Extracting deep content..." >> "$LOG_FILE"
python ai_feed_deep_content.py 2>&1 | tee -a "$LOG_FILE"

echo "[$(date)] AI Feed workflow completed" >> "$LOG_FILE"
