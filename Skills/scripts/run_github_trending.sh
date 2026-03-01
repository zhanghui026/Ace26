#!/bin/bash
# GitHub Trending Enhanced Workflow Runner
# 每日自动获取并分析 GitHub Trending

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# 激活虚拟环境并运行工作流
source venv/bin/activate
python github_trending_workflow.py

# 记录日志
echo "[$(date)] GitHub Trending workflow completed" >> "$SCRIPT_DIR/trending.log"
