#!/bin/bash
# Mac mini 一键安装 Tailscale 脚本
# 用法: ssh macmini-lan 后执行 bash install-tailscale-macmini.sh

set -e

echo "=== Mac mini Tailscale 安装脚本 ==="
echo ""

# ========== 1. 安装 Homebrew ==========
if ! command -v brew &> /dev/null; then
    echo "[1/3] 安装 Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

    # Apple Silicon 需要配置 PATH
    if [[ $(uname -m) == "arm64" ]]; then
        echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
        eval "$(/opt/homebrew/bin/brew shellenv)"
    fi
    echo "Homebrew 安装完成"
else
    echo "[1/3] Homebrew 已安装，跳过"
fi

# ========== 2. 安装 Tailscale CLI ==========
echo "[2/3] 安装 Tailscale..."
if ! command -v tailscale &> /dev/null; then
    brew install tailscale
    echo "Tailscale 安装完成"
else
    echo "Tailscale 已安装: $(tailscale version)"
fi

# ========== 3. 启动并登录 ==========
echo "[3/3] 启动 Tailscale..."
sudo brew services start tailscale

echo ""
echo "=== 登录 Tailscale ==="
echo "运行以下命令获取登录链接："
echo ""
echo "  sudo tailscale up"
echo ""
echo "然后在浏览器中打开显示的链接完成授权。"
echo ""
echo "登录后验证："
echo "  tailscale status"
echo "  tailscale ip"
