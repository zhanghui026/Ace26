#!/bin/bash
# ============================================================================
# dev - 项目级 tmux session 管理
# ============================================================================
# 每个目录一个独立 session，自动恢复或创建
# 用法: dev [目录路径]
# ============================================================================

WORK_DIR="${1:-$PWD}"
WORK_DIR=$(cd "$WORK_DIR" && pwd)  # 转为绝对路径

# 用目录名作为 session 名 (sanitize: 替换特殊字符)
SESSION_NAME=$(basename "$WORK_DIR" | tr './' '__')

# 如果 session 已存在，直接 attach
if tmux has-session -t "$SESSION_NAME" 2>/dev/null; then
    if [ -n "$TMUX" ]; then
        # 已在 tmux 内，切换到目标 session
        tmux switch-client -t "$SESSION_NAME"
    else
        tmux attach-session -t "$SESSION_NAME"
    fi
    exit 0
fi

# ============================================================================
# 创建新 session (4 pane 布局)
# ┌─────────────────────┬─────────────┐
# │       nvim          │   lazygit   │
# │      (编辑)          │   (Git)     │
# ├─────────────────────┼─────────────┤
# │      claude         │    shell    │
# │     (AI 助手)        │   (命令)    │
# └─────────────────────┴─────────────┘
# ============================================================================

# 如果不是 git 仓库，先初始化
if [ ! -d "$WORK_DIR/.git" ]; then
    git -C "$WORK_DIR" init
    git -C "$WORK_DIR" add -A
    git -C "$WORK_DIR" commit -m "Initial commit" --allow-empty
fi

# 创建 session (pane 1: 左上)
tmux new-session -d -s "$SESSION_NAME" -c "$WORK_DIR"

# 水平分割: 右边 (pane 2: 右上)
tmux split-window -h -t "$SESSION_NAME:1.1" -l 40% -c "$WORK_DIR"

# 左边垂直分割: (pane 2: 左下, 原右边变 pane 3)
tmux split-window -v -t "$SESSION_NAME:1.1" -l 50% -c "$WORK_DIR"

# 右边垂直分割: (pane 4: 右下)
tmux split-window -v -t "$SESSION_NAME:1.3" -l 30% -c "$WORK_DIR"

sleep 0.3

# 启动程序
# pane 1: 左上 nvim | pane 2: 左下 claude | pane 3: 右上 lazygit | pane 4: 右下 shell
tmux send-keys -t "$SESSION_NAME:1.1" "nvim ." Enter
tmux send-keys -t "$SESSION_NAME:1.2" "claude" Enter
tmux send-keys -t "$SESSION_NAME:1.3" "lazygit" Enter
# pane 4 保持空白 shell

# 聚焦到 claude pane
tmux select-pane -t "$SESSION_NAME:1.2"

# attach/switch
if [ -n "$TMUX" ]; then
    tmux switch-client -t "$SESSION_NAME"
else
    tmux attach-session -t "$SESSION_NAME"
fi
