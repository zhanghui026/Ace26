#!/bin/bash
# Tailscale 安装配置脚本
# 在两台 Mac 上都执行此脚本

set -e

echo "🚀 安装配置 Tailscale..."

# ========== 安装 Tailscale ==========
if ! command -v tailscale &> /dev/null; then
    echo "📦 安装 Tailscale..."
    if command -v brew &> /dev/null; then
        brew install --cask tailscale
        echo "✅ Tailscale 安装完成"
    else
        echo "❌ 请先安装 Homebrew:"
        echo '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
        exit 1
    fi
else
    echo "✅ Tailscale 已安装"
fi

# ========== 启动服务 ==========
echo "🔧 启动 Tailscale..."
open -a Tailscale

# ========== 设备信息 ==========
echo ""
echo "📋 Tailscale 网络设备："
echo "  macbook-pro:       100.78.208.41"
echo "  huibots-mac-mini:  100.85.236.121"

# ========== 验证连接 ==========
echo ""
echo "🔍 验证 Tailscale 连接..."
tailscale status 2>/dev/null || echo "⚠️  请先在菜单栏登录 Tailscale"

# ========== Shadowrocket 共存配置 ==========
echo ""
echo "📋 Shadowrocket TUN 模式共存配置："
echo "   在 Shadowrocket Rules 最顶部添加以下规则："
echo ""
echo "   IP-CIDR, 100.64.0.0/10, DIRECT"
echo "   IP-CIDR, fd7a:115c:a1e0::/48, DIRECT"
echo "   DOMAIN-SUFFIX, tailscale.com, DIRECT"
echo "   DOMAIN-SUFFIX, tailscale.io, DIRECT"
echo "   DOMAIN-SUFFIX, ts.net, DIRECT"
echo "   DOMAIN-SUFFIX, derp.tailscale.com, DIRECT"
echo ""

# ========== SSH 配置 ==========
echo "📋 SSH 配置 (~/.ssh/config) 已包含:"
cat << 'EOF'

# Mac mini via Tailscale (works from anywhere)
Host macmini-tail
    HostName 100.85.236.121
    User huibot
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    ServerAliveInterval 60
    ServerAliveCountMax 3
EOF

echo ""
echo "🎉 使用方式："
echo "   ssh macmini-tail    # 通过 Tailscale 连接 Mac mini (任何网络)"
echo "   ssh macmini-lan     # 通过局域网连接 (同一 WiFi)"
echo "   ssh macmini-wan     # 通过公网连接 (需端口转发)"
