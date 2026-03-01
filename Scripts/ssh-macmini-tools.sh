#!/bin/bash
# Mac mini SSH 连接工具包
# 在主力 Mac 上执行

MACMINI_IP="192.168.31.229"
MACMINI_USER="huibot"

# ========== 一键连接 Mac mini ==========
ssh_macmini() {
    echo "🔗 连接 Mac mini..."
    ssh macmini -t "tmux attach -t agents 2>/dev/null || tmux new -s agents"
}

# ========== 诊断 Delete 键问题 ==========
diagnose_keys() {
    echo "🔍 远程诊断键盘问题..."
    ssh macmini bash << 'REMOTESCRIPT'
        echo "=== 终端类型 ==="
        echo "TERM=$TERM"
        echo ""
        echo "=== Shell 类型 ==="
        echo "$SHELL"
        echo ""
        echo "=== 测试 Delete 键 (按 Delete 后按 Ctrl+C) ==="
        echo "正常应显示: ^[ 或 ^?"
        timeout 3 cat -v || true
        echo ""
        echo "=== 当前 tmux 配置 ==="
        grep -E "(terminal|delete|backspace)" ~/.tmux.conf 2>/dev/null || echo "无特殊配置"
REMOTESCRIPT
}

# ========== 修复远程键盘配置 ==========
fix_remote_keys() {
    echo "🔧 修复 Mac mini 键盘配置..."
    ssh macmini bash << 'REMOTESCRIPT'
# 修复 zsh 配置
cat > ~/.zshrc.d/keyboard-fix.zsh 2>/dev/null << 'EOF'
# SSH 键盘修复
export TERM=xterm-256color

# 修复 Delete/Backspace
bindkey '^?' backward-delete-char
bindkey '^H' backward-delete-char
bindkey '\e[3~' delete-char
bindkey '\e[H' beginning-of-line
bindkey '\e[F' end-of-line
EOF

# 确保加载子目录配置
if ! grep -q "zshrc.d" ~/.zshrc 2>/dev/null; then
    echo "for f in ~/.zshrc.d/*.zsh; do [ -f \$f ] && source \$f; done" >> ~/.zshrc
fi
mkdir -p ~/.zshrc.d

# 修复 tmux 配置
cat >> ~/.tmux.conf << 'EOF'

# === 键盘修复 ===
set -g default-terminal "screen-256color"
set -ga terminal-overrides ",xterm-256color:Tc"
set -g xterm-keys on
EOF

echo "✅ 远程配置已修复，请重新连接"
REMOTESCRIPT
}

# ========== 创建快捷命令 ==========
setup_aliases() {
    cat >> ~/.zshrc << EOF

# === Mac mini 快捷命令 ===
alias macmini='ssh macmini -t "tmux attach -t agents 2>/dev/null || tmux new -s agents"'
alias macmini-vnc='open vnc://$MACMINI_IP'
alias macmini-fix='~/2026/Scripts/ssh-macmini-tools.sh fix'
EOF
    echo "✅ 快捷命令已添加: macmini, macmini-vnc, macmini-fix"
}

# ========== 主菜单 ==========
case "${1:-menu}" in
    ssh)
        ssh_macmini
        ;;
    diagnose)
        diagnose_keys
        ;;
    fix)
        fix_remote_keys
        ;;
    setup)
        setup_aliases
        ;;
    *)
        echo "Mac mini SSH 工具包"
        echo ""
        echo "用法: $0 [命令]"
        echo ""
        echo "命令:"
        echo "  ssh       - 一键连接 Mac mini (自动附加 tmux)"
        echo "  diagnose  - 诊断键盘问题"
        echo "  fix       - 修复远程键盘配置"
        echo "  setup     - 添加本地快捷命令"
        echo ""
        echo "示例:"
        echo "  $0 ssh       # 快速连接"
        echo "  $0 diagnose  # 排查问题"
        ;;
esac
