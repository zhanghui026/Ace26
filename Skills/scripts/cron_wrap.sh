#!/bin/bash
# cron_wrap.sh - 包装任意 cron/launchd 任务，向 Cron/Status/YYYY-MM-DD.md 写入执行记录。
#
# 用法：
#   cron_wrap.sh <job_name> <cmd> [args...]
#
# 示例：
#   cron_wrap.sh github-trending /Users/zhanghui/2026/Skills/scripts/run_github_trending.sh

set -u

VAULT_ROOT="/Users/zhanghui/2026"
STATUS_DIR="$VAULT_ROOT/Cron/Status"
LOGS_DIR="$VAULT_ROOT/Cron/Logs"

JOB_NAME="${1:-}"
if [ -z "$JOB_NAME" ]; then
    echo "Usage: cron_wrap.sh <job_name> <cmd> [args...]" >&2
    exit 2
fi
shift

if [ "$#" -eq 0 ]; then
    echo "Error: no command given for job '$JOB_NAME'" >&2
    exit 2
fi

mkdir -p "$STATUS_DIR" "$LOGS_DIR"

DATE_STAMP="$(date +%F)"
TIME_STAMP="$(date +%H:%M)"
STATUS_FILE="$STATUS_DIR/$DATE_STAMP.md"
LOG_FILE="$LOGS_DIR/${JOB_NAME}.log"
ERR_FILE="$LOGS_DIR/${JOB_NAME}.err.log"

# 若当天 status 文件不存在，初始化
if [ ! -f "$STATUS_FILE" ]; then
    cat > "$STATUS_FILE" <<EOF
---
tags: [cron, status]
date: $DATE_STAMP
---

# Cron Status — $DATE_STAMP

## Runs

EOF
fi

START_EPOCH=$(date +%s)

# 执行命令，stdout/stderr 同时落盘
"$@" >>"$LOG_FILE" 2>>"$ERR_FILE"
EXIT_CODE=$?

END_EPOCH=$(date +%s)
DURATION=$((END_EPOCH - START_EPOCH))

if [ "$EXIT_CODE" -eq 0 ]; then
    STATUS_ICON="✅"
    MARK="x"
else
    STATUS_ICON="❌"
    MARK=" "
fi

printf -- "- [%s] %s %s %s duration=%ss exit=%s\n" \
    "$MARK" "$TIME_STAMP" "$JOB_NAME" "$STATUS_ICON" "$DURATION" "$EXIT_CODE" \
    >>"$STATUS_FILE"

exit "$EXIT_CODE"
