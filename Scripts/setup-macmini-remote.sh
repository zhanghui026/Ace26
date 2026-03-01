#!/bin/bash
# Mac mini 远程控制一键配置脚本
# 在 Mac mini 上执行此脚本

set -e

echo "🚀 开始配置 Mac mini 远程环境..."

# ========== 1. 开启 SSH 远程登录 ==========
echo "🔧 开启 SSH 远程登录..."
sudo systemsetup -setremotelogin on

# 检查 SSH 服务状态
if sudo systemsetup -getremotelogin | grep -q "On"; then
    echo "✅ SSH 远程登录已开启"
else
    echo "❌ SSH 开启失败"
    exit 1
fi

# ========== 2. 检查/安装 tmux ==========
echo "🔧 检查 tmux..."
if ! command -v tmux &> /dev/null; then
    echo "📦 安装 tmux..."
    if command -v brew &> /dev/null; then
        brew install tmux
    else
        echo "⚠️ 未检测到 Homebrew，请先安装: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
        exit 1
    fi
else
    echo "✅ tmux 已安装"
fi

# ========== 3. 创建 tmux 配置文件 ==========
echo "📝 创建 tmux 配置..."
cat > ~/.tmux.conf << 'EOF'
# 基础配置
set -g mouse on
set -g history-limit 10000
set -g default-terminal "screen-256color"

# 前缀键改为 Ctrl+a（更容易按）
unbind C-b
set -g prefix C-a
bind C-a send-prefix

# 窗口分割快捷键
bind | split-window -h
bind - split-window -v
unbind '"'
unbind %

# 快速切换窗口
bind -n M-Left select-window -t :-  # Alt+左箭头
bind -n M-Right select-window -t :+ # Alt+右箭头

# 状态栏样式
set -g status-bg colour235
set -g status-fg colour250
set -g status-left '#[fg=green]#h #[default]'
set -g status-right '#[fg=yellow]%H:%M %Y-%m-%d#[default]'
EOF

echo "✅ tmux 配置完成"

# ========== 4. 显示网络信息 ==========
echo ""
echo "📡 Mac mini 网络信息："
echo "   IP 地址: $(ipconfig getifaddr en0 2>/dev/null || echo '请手动查看')"
echo "   主机名: $(hostname -s)"
echo ""
echo "🎯 从主力 Mac 连接命令："
echo "   ssh huibot@192.168.31.229"
echo ""
echo "🚀 配置完成！"
