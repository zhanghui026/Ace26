#!/bin/bash
# 修复 Shadowrocket 与 Tailscale 路由冲突
# Shadowrocket TUN 模式会添加一条 100.64/10 -> Wi-Fi 网关的路由，
# 导致 Tailscale 内网流量被送到 Wi-Fi 而非 Tailscale 隧道。
#
# 用法: sudo ./fix-tailscale-route.sh

set -e

# 找到 Tailscale 的 utun 接口
TS_IFACE=$(ifconfig | grep -B1 "inet 100\." | head -1 | cut -d: -f1)

if [ -z "$TS_IFACE" ]; then
    echo "❌ Tailscale 未运行或未获得 IP，请先启动 Tailscale"
    exit 1
fi

TS_IP=$(ifconfig "$TS_IFACE" | grep "inet 100\." | awk '{print $2}')
echo "✅ Tailscale 接口: $TS_IFACE (IP: $TS_IP)"

# 检查是否存在冲突路由（100.64/10 走 Wi-Fi 网关）
CONFLICT=$(netstat -rn | grep "100.64/10" | grep -v "$TS_IFACE" | grep -v "link#" | head -1)

if [ -n "$CONFLICT" ]; then
    GW=$(echo "$CONFLICT" | awk '{print $2}')
    echo "⚠️  发现冲突路由: 100.64/10 -> $GW"
    sudo route delete -net 100.64.0.0/10 "$GW" 2>/dev/null && echo "✅ 已删除冲突路由"
else
    echo "✅ 无冲突路由"
fi

# 确保 Tailscale 路由存在
TS_ROUTE=$(netstat -rn | grep "100.64/10" | grep "$TS_IFACE")
if [ -z "$TS_ROUTE" ]; then
    sudo route add -net 100.64.0.0/10 -interface "$TS_IFACE" 2>/dev/null && echo "✅ 已添加 Tailscale 路由"
else
    echo "✅ Tailscale 路由已存在"
fi

# 验证
echo ""
echo "📋 验证:"
DEST=$(route -n get 100.85.236.121 2>/dev/null | grep "interface" | awk '{print $2}')
echo "   100.85.236.121 -> $DEST"

if [ "$DEST" = "$TS_IFACE" ]; then
    echo "✅ 路由正确，Tailscale 流量走 $TS_IFACE"
else
    echo "❌ 路由异常，请检查"
fi
