---
aliases: [Alita Discord Bot, OpenClaw Multi-Bot]
tags: [skill, learning, automation, openclaw, discord]
skill: openclaw-multi-bot-discord
category: automation
status: practiced
source: self
learned: 2026-03-01
updated: 2026-03-25
---

# OpenClaw 双 Bot 配置：Ace (MacBook) + Alita (Mac Mini)

## 架构

| Bot | 机器 | 渠道 | 角色 | 版本 |
| --- | --- | --- | --- | --- |
| Ace 🂡 | MacBook | Discord + (other) | 私人/高权限任务 | OpenClaw 2026.3.23-2 |
| Alita ⚔️ | Mac Mini | Discord + Telegram | Guild 日常对话 | OpenClaw 2026.3.23-2 |

两个 Bot 同一个 Guild (`1476234151685259304`)，`requireMention: true` 确保各自只响应 `@自己` 的消息。

## 关键配置文件

### ~/.openclaw/openclaw.json（Mac Mini Alita）

**新增 `agents.list` 设置身份：**

```json
"agents": {
  "defaults": { ... },
  "list": [
    {
      "id": "main",
      "identity": {
        "name": "Alita",
        "theme": "战斗天使 — 赛博空间的守望者，张辉的数字战友",
        "emoji": "⚔️"
      }
    }
  ]
}
```

**新增 `channels.discord`：**

```json
"channels": {
  "discord": {
    "enabled": true,
    "token": "${DISCORD_BOT_TOKEN_ALITA}",
    "groupPolicy": "allowlist",
    "dmPolicy": "pairing",
    "guilds": {
      "1476234151685259304": {
        "requireMention": true,
        "users": ["1115526983405805588"]
      }
    },
    "ackReaction": "zap"
  }
}
```

> `ackReaction: "zap"` (⚡) 区别于 Ace 的 `eyes` (👀)

### ~/.openclaw/.env（Mac Mini）

```bash
DISCORD_BOT_TOKEN_ALITA='<token>'
```

### ~/.openclaw/workspace/IDENTITY.md（Mac Mini）

改写为 Alita 身份，清除旧 "Z" identity。

### ~/.openclaw/workspace/MEMORY.md（Mac Mini）

清空旧 "Z/Steven Cool" 记忆，写入 Alita 新起点。

## Discord Developer Portal 步骤

1. New Application → 名称 `Alita`
2. Bot → Reset Token → 复制（只显示一次）
3. 开启 **Message Content Intent**（Privileged Gateway Intents）
4. OAuth2 → URL Generator → scope: `bot`，permissions:
   - View Channels (1024)
   - Send Messages (2048)
   - Embed Links (16384)
   - Read Message History (65536)
   - Add Reactions (64)
   - Send Messages in Threads (274877906944)
   - 合计: `274877992000`
5. 用邀请链接加入 Guild

## 验证方法

重启后查看 gateway 日志确认：

```
[discord] [default] starting provider (@Alita)
[discord] channels resolved: guild:1476234151685259304→...
[discord] logged in to discord as <bot-id>
```

Discord 中 `@Alita 你好` → 响应 + ⚡ reaction = 成功。

## 模型配置对比

### 主模型 + Fallback 链

| 优先级 | Ace 🂡 (MacBook) | Alita ⚔️ (Mac Mini) |
| --- | --- | --- |
| **Primary** | `openai-codex/gpt-5.4` | `openai-codex/gpt-5.4` |
| Fallback #1 | `openai-codex/gpt-5.3-codex` | `openai-codex/gpt-5.3-codex` |
| Fallback #2 | `zhipu/glm-5` | `openai-codex/gpt-5.2-codex` |
| Fallback #3 | `zhipu/glm-4.7` | `openai-codex/gpt-5.2` |
| Fallback #4+ | zhipu 系列 | openai-codex + zhipu 系列 |

> **2026-03-25 更新**：两台 primary 均已切换到 `gpt-5.4`。Ace 偏"管家型"（GLM fallback 靠前），Alita 偏"战斗型"（Codex fallback 靠前）。

### 模型池对比

| 模型 | Ace | Alita | 用途 |
| --- | --- | --- | --- |
| `openai-codex/gpt-5.3-codex` | ✅ | ✅ | Codex 旗舰，编码专精 |
| `openai-codex/gpt-5.3-codex-spark` | — | ✅ | 轻量高速，快速辅助 |
| `openai-codex/gpt-5.2-codex` | — | ✅ | 上一代 Codex 旗舰 |
| `openai-codex/gpt-5.2` | — | ✅ | 通用 |
| `openai-codex/gpt-5.1-codex-max` | — | ✅ | Max 推理模式，复杂 bug |
| `openai-codex/gpt-5.1-codex-mini` | — | ✅ | 轻量批量任务 |
| `openai-codex/gpt-5.1` | — | ✅ | 通用 |
| `openai/gpt-5.2-codex` | ✅ | ✅ | OpenAI 原生 Codex |
| `openai/gpt-5.2` | ✅ | ✅ | OpenAI 通用 |
| `openai/gpt-5.2-pro` | ✅ | — | Pro 推理 |
| `openai/gpt-5.2-chat-latest` | ✅ | — | Chat 最新 |
| `openai/gpt-5.1` | ✅ | ✅ | OpenAI 通用 |
| `openai/gpt-5.1-chat-latest` | ✅ | — | Chat 最新 |
| `openai/gpt-5.1-codex` | ✅ | — | OpenAI 原生 Codex |
| `openai/gpt-5.1-codex-max` | ✅ | — | Max 推理 |
| `openai/gpt-5.1-codex-mini` | ✅ | — | 轻量 |
| `zhipu/glm-5` | ✅ | ✅ | 智谱旗舰推理 |
| `zhipu/glm-4.7` | ✅ | ✅ | 推理，中文优势 |
| `zhipu/glm-4.7-flashx` | ✅ | ✅ | 快速非推理 |
| `zhipu/glm-4.6` | ✅ | ✅ | 推理 |
| `zhipu/glm-4.5-air` | ✅ | ✅ | 轻量推理 |
| `zhipu/glm-4.5-airx` | ✅ | ✅ | 轻量推理 |
| `zhipu/glm-4-long` | ✅ | ✅ | 1M context，超长文档 |
| `zhipu/glm-4-flashx-250414` | ✅ | ✅ | 快速非推理 |

> **差异说明**：
> - Ace 通过 `openai/` 前缀访问 OpenAI 原生模型（需 API key）
> - Alita 通过 `openai-codex/` 前缀访问 Codex OAuth 模型（免 key）
> - 两者的 zhipu 模型池完全一致

### Alita Sub-Agent 模型路由表

| 任务类型 | 推荐模型 | 原因 |
| --- | --- | --- |
| 写代码 / 修 bug | `openai-codex/gpt-5.3-codex` | Codex 旗舰，编码专精（也是主模型） |
| 重度推理 / 复杂 bug | `openai-codex/gpt-5.1-codex-max` | Max 推理模式 |
| Code Review | `zhipu/glm-5` | 推理能力强，交叉验证 |
| 快速辅助 / 轻量任务 | `openai-codex/gpt-5.3-codex-spark` | 轻量高速 |
| 超长文档 | `zhipu/glm-4-long` | 1M context |

## 版本历史

| 日期 | 版本 | 备注 |
| --- | --- | --- |
| 2026-03-25 | 2026.3.23-2 | Node 升级后重装。Ace 需移除 openrouter provider（缺 API Key 导致启动失败）；Alita 需重新 load launchd 服务 |
| 2026-03-09 | 2026.3.8 | Alita 首次配置此版本 |

## 注意事项

- 两台机器的 `openclaw.json` **完全独立**，互不影响
- Mac Mini 用 `macmini-lan`（LAN）连接，Tailscale 地址偶尔超时
- SSH user 是 `huibot`（非 `zhanghui`）
- Telegram 渠道在 Mac Mini 保留，Alita 同时服务两个渠道
- **升级注意**：新版对 `${ENV_VAR}` 校验更严格，配置中引用但未设置的环境变量会阻止启动
- **Ace 已移除 openrouter provider**（2026-03-25），后续如需恢复需同时在 plist 和 openclaw.json 中配置 `OPENROUTER_API_KEY`
