#!/bin/bash
# 修复 SSH + tmux 中 Delete/Backspace 键失效问题
# 在 Mac mini 上执行

echo "🔧 诊断 Delete/Backspace 键问题..."

# ========== 1. 修复终端类型 ==========
echo "📝 配置终端类型..."
cat >> ~/.zshrc << 'EOF'

# 修复远程 SSH 终端键位
export TERM=xterm-256color
bindkey '^?' backward-delete-char  # Delete 键
bindkey '^H' backward-delete-char  # Ctrl+H (Backspace)
bindkey '\e[3~' delete-char        # Fn+Delete
EOF

# 如果使用的是 bash
if [ -f ~/.bash_profile ]; then
    cat >> ~/.bash_profile << 'EOF'

# 修复远程 SSH 终端键位
export TERM=xterm-256color
bind '"\e[3~": delete-char'       # Delete 键
EOF
fi

# ========== 2. 修复 tmux 配置 ==========
echo "📝 修复 tmux 键盘绑定..."
cat >> ~/.tmux.conf << 'EOF'

# ========== 键盘修复配置 ==========
# 修复 Delete/Backspace 键
set -g default-terminal "screen-256color"
set -ga terminal-overrides ",xterm-256color:Tc"
set -ga terminal-overrides ',*:smcup@:rmcup@'

# 向后删除字符（Backspace）
bind-key -n BSpace send-keys C-h
# 向前删除字符（Delete 键）
bind-key -n DC send-keys Delete
EOF

# ========== 3. 修复 SSH 环境变量 ==========
echo "📝 配置 SSH 接受 TERM 变量..."
if [ -f /etc/ssh/sshd_config ]; then
    sudo grep -q "^AcceptEnv TERM" /etc/ssh/sshd_config || \
        sudo sh -c 'echo "AcceptEnv TERM" >> /etc/ssh/sshd_config'
fi

# ========== 4. 显示测试结果 ==========
echo ""
echo "✅ 配置完成！请执行以下操作："
echo ""
echo "1️⃣  重新加载配置："
echo "   source ~/.zshrc"
echo ""
echo "2️⃣  重启 tmux（如果正在运行）："
echo "   tmux kill-server"
echo "   tmux new -s test"
echo ""
echo "3️⃣  测试 Delete 键："
echo "   在终端输入：cat -v"
echo "   然后按 Delete 键，应该显示 ^[ 或 ^?"
echo "   按 Ctrl+C 退出测试"
echo ""
echo "4️⃣  如果还有问题，检查键盘设置："
echo "   系统设置 → 键盘 → 键盘快捷键 → 输入来源"
echo "   确保没有冲突的快捷键"
