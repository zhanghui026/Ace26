---
aliases: [OpenClaw 本地配置, OpenClaw Models, OpenClaw Ace]
tags: [skill, learning, ai-agent, openclaw, setup]
skill: openclaw-local-setup
category: automation
status: mastered
source: self
learned: 2026-02-25
updated: 2026-02-28
---

# OpenClaw 本地配置与模型清单

> [!info] 本机环境
> - 版本：OpenClaw 2026.2.26
> - 平台：macOS (Apple Silicon)
> - Node：v24.3.0 (nvm)
> - Gateway：本地模式，端口 18789

---

## 一、关键文件路径

| 文件 | 用途 |
|------|------|
| `~/.openclaw/openclaw.json` | 主配置文件（gateway、模型、agent 设置） |
| `~/.openclaw/.env` | API Key 存放（chmod 600，不进 git） |
| `~/.openclaw/agents/` | Agent 配置和会话记录 |
| `~/.openclaw/logs/gateway.log` | Gateway 运行日志 |
| `~/Library/LaunchAgents/ai.openclaw.gateway.plist` | LaunchAgent 服务配置 |
| `~/.openclaw/workspace/IDENTITY.md` | Agent 身份定义（名称、职责、性格） |
| `~/.openclaw/workspace/SOUL.md` | Agent 行为准则（核心价值观、边界） |
| `~/.openclaw/workspace/USER.md` | 用户画像（Agent 维护，用于个性化服务） |
| `~/.openclaw/workspace/HEARTBEAT.md` | 周期性后台任务（记忆维护 + 系统检查） |
| `~/.openclaw/workspace/MEMORY.md` | Agent 长期记忆（已配置，bootstrap-extra-files hook 强制注入） |
| `~/.openclaw/workspace/memory/` | 短期日志目录（session-memory hook 在 /new 时自动生成） |

---

## 二、常用命令速查

### Gateway 生命周期

```bash
openclaw gateway install        # 安装并启动 LaunchAgent（开机自启）
openclaw gateway start          # 启动已安装的服务
openclaw gateway stop           # 停止服务
openclaw gateway restart        # 重启服务（改完配置后用）
openclaw gateway status         # 查看服务状态 + 健康探测
openclaw gateway uninstall      # 卸载 LaunchAgent（仅停服，不删数据）
```

### 升级 OpenClaw

```bash
openclaw update                 # 升级到最新稳定版
openclaw update --dry-run       # 预览升级内容，不实际执行
openclaw update --no-restart    # 升级但不自动重启 Gateway
openclaw update --channel beta  # 切换到 beta 频道并升级
openclaw update status          # 查看当前版本 + 更新频道
```

### 诊断与监控

```bash
openclaw doctor                 # 全面健康检查（配置、渠道、模型）
openclaw health                 # 快速查看 Gateway 健康状态
openclaw status                 # 渠道健康 + 最近活跃会话
openclaw logs --follow          # 实时日志流（调试首选）
openclaw logs --follow --log-level debug  # 详细 debug 日志
openclaw gateway usage-cost     # 查看最近 30 天 token 用量和费用
openclaw security audit         # 安全审计（配置、权限、密钥暴露）
openclaw security audit --fix   # 自动修复文件权限问题
```

### 渠道管理

```bash
openclaw channels list                      # 列出所有渠道
openclaw channels status --probe            # 检查渠道连接状态
openclaw pairing approve discord <CODE>     # 批准 DM 配对请求
openclaw directory self --channel discord   # 查看自己的 Discord 用户 ID
openclaw directory self --channel telegram  # 查看自己的 Telegram ID
```

### Agent 与会话

```bash
openclaw agents list --bindings             # 查看 Agent 及渠道绑定
openclaw agents set-identity --agent main --name "Ace" --emoji "🂡" --from-identity
openclaw sessions                           # 列出所有会话（含 token 用量）
openclaw sessions --active 60              # 最近 60 分钟活跃会话
openclaw sessions cleanup                  # 清理过期会话存储
```

### 配置管理

```bash
openclaw configure                          # 交互式配置向导（全量）
openclaw configure --section model         # 仅配置模型部分
openclaw config set <key> <value>          # 直接设置单个配置项
openclaw config get <key>                  # 读取单个配置项
openclaw reset                             # 重置配置（保留 CLI，清除 state）
```

### Cron 定时任务

```bash
openclaw cron list                          # 查看所有 cron job
openclaw cron status                        # 调度器运行状态
openclaw cron run <job-id>                  # 手动触发一次（测试用）
openclaw cron runs --id <job-id>           # 查看历史运行记录
openclaw cron enable/disable <job-id>      # 启用/禁用
openclaw cron rm <job-id>                  # 删除
```

### 记忆管理

```bash
openclaw memory status                      # 查看记忆索引状态
openclaw memory index --force              # 强制全量重建索引
openclaw memory search --query "关键词"    # 搜索记忆内容
```

### Skill 管理

```bash
openclaw skills check                       # 检查所有 skill 状态
openclaw skills info <skill-name>          # 查看单个 skill 详情
npx clawhub search <keyword>               # 搜索 ClawHub skill 市场
npx clawhub install <skill-name>           # 安装新 skill
```

### 系统工具

```bash
openclaw tui                                # 打开终端 UI（实验性）
openclaw dashboard                          # 浏览器打开控制台（http://127.0.0.1:18789/）
openclaw system heartbeat last             # 查看最近一次 heartbeat
openclaw system heartbeat enable/disable   # 启用/禁用 heartbeat
openclaw docs                              # 搜索在线文档
```

---

## 三、已配置模型清单

### 默认模型：`zhipu/glm-5`

### 智谱 AI（Anthropic Messages 兼容协议）

API 端点：`https://open.bigmodel.cn/api/anthropic`
API Key 位置：`~/.openclaw/.env` → `ZHIPU_API_KEY`

| 模型 ID | 名称 | 定位 | 上下文 | 最大输出 | 推理 |
|---------|------|------|--------|---------|------|
| `zhipu/glm-5` | GLM-5 | 最新旗舰基座，编程对齐 Claude Opus | 200K | 128K | ✅ |
| `zhipu/glm-4.7` | GLM-4.7 | 高智能，通用对话与推理 | 200K | 128K | ✅ |
| `zhipu/glm-4.7-flashx` | GLM-4.7-FlashX | 轻量高速，适合中文写作/翻译 | 200K | 128K | ❌ |
| `zhipu/glm-4.6` | GLM-4.6 | 超强性能，高级编码与工具调用 | 200K | 128K | ✅ |
| `zhipu/glm-4.5-air` | GLM-4.5-Air | 高性价比，推理/编码/智能体 | 128K | 96K | ✅ |
| `zhipu/glm-4.5-airx` | GLM-4.5-AirX | 高性价比极速版 | 128K | 96K | ✅ |
| `zhipu/glm-4-long` | GLM-4-Long | 超长输入，记忆型任务 | **1M** | 4K | ❌ |
| `zhipu/glm-4-flashx-250414` | GLM-4-FlashX | 高速低价，高并发 | 128K | 16K | ❌ |

### OpenAI（OAuth 认证）

| 模型 ID | 备注 |
|---------|------|
| `openai-codex/gpt-5.3-codex` | Codex 最新版 |
| `openai/gpt-5.1` | GPT-5.1 基座 |
| `openai/gpt-5.1-chat-latest` | GPT-5.1 Chat |
| `openai/gpt-5.1-codex` | GPT-5.1 Codex |
| `openai/gpt-5.1-codex-max` | GPT-5.1 Codex Max |
| `openai/gpt-5.1-codex-mini` | GPT-5.1 Codex Mini |
| `openai/gpt-5.2` | GPT-5.2 基座 |
| `openai/gpt-5.2-chat-latest` | GPT-5.2 Chat |
| `openai/gpt-5.2-codex` | GPT-5.2 Codex |
| `openai/gpt-5.2-pro` | GPT-5.2 Pro |

---

## 四、Fallback 降级链路

当主模型不可用（认证失败、429 限流、超时）时，OpenClaw 按 `fallbacks` 数组顺序自动切换。

**触发机制**：先在同 provider 内轮换 API Key，全部耗尽后才跳到下一个 fallback 模型。失败的 profile 有指数退避冷却（1min → 5min → 25min → 1h）。

**当前链路**：

```
zhipu/glm-5（旗舰，默认主模型）
  ↓ 失败
zhipu/glm-4.7（同 provider，高智能备选，省跨 provider 延迟）
  ↓ 失败
openai-codex/gpt-5.3-codex（跨 provider，Codex 旗舰）
  ↓ 失败
zhipu/glm-4.5-airx（回到智谱，极速高性价比，大概率可用）
  ↓ 失败
openai/gpt-5.2-codex（最终兜底）
```

**设计原则**：
- 先同 provider 降级（省延迟），再跨 provider 降级（保可用性）
- 交替使用两个 provider，避免单 provider 全军覆没
- 优先选择编码能力强的模型（codex 系列）

**配置位置**：`~/.openclaw/openclaw.json` → `agents.defaults.model.fallbacks`

---

## 五、Discord 渠道配置

### Bot 信息

| 项目 | 值 |
|------|-----|
| Bot 名称 | Ace 🂡 |
| Guild ID | `1476234151685259304` |
| 授权用户 ID | `1115526983405805588` |

### 配置结构

Discord 渠道在 `~/.openclaw/openclaw.json` → `channels.discord` 中定义，关键字段：

| 字段 | 值 | 说明 |
|------|-----|------|
| `enabled` | `true` | 启用 Discord 渠道 |
| `token` | `${DISCORD_BOT_TOKEN}` | 引用 `.env` 中的 Token |
| `groupPolicy` | `allowlist` | 仅允许白名单 Guild |
| `dmPolicy` | `pairing` | DM 需配对验证 |
| `guilds.<id>.requireMention` | `true` | 群聊中必须 @Bot 才响应 |
| `guilds.<id>.users` | `[...]` | 白名单用户 ID 列表 |
| `historyLimit` | `20` | 上下文消息历史条数 |
| `ackReaction` | `eyes` | Bot 收到消息后的反应 emoji（👀） |

### 安全策略

- **groupPolicy: allowlist** — 只有在 `guilds` 中明确列出的 Guild 才能触发 Bot
- **dmPolicy: pairing** — 陌生人 DM 需要通过 `openclaw pairing approve discord <CODE>` 验证
- **requireMention: true** — 群聊中必须 @Ace 才会响应，避免意外触发
- **Token 安全** — Token 使用 `${DISCORD_BOT_TOKEN}` 引用 `~/.openclaw/.env`，不明文写入配置

### Discord Developer Portal 必要设置

> [!warning] 关键步骤
> 在 [Discord Developer Portal](https://discord.com/developers/applications) 中，必须开启 **Message Content Intent**，否则 Bot 无法读取消息内容。
>
> 路径：Application → Bot → Privileged Gateway Intents → Message Content Intent ✅

### 常用操作

```bash
# 邀请 Bot 到 Guild（需替换 CLIENT_ID）
# https://discord.com/oauth2/authorize?client_id=<CLIENT_ID>&permissions=274877991936&scope=bot

# 配对验证（当有人通过 DM 联系 Bot 时）
openclaw pairing approve discord <CODE>

# 检查渠道状态
openclaw channels status --probe

# 查看渠道列表
openclaw channels list
```

---

## 六、Ace 管家身份系统

### Workspace 三文件架构

OpenClaw 的 Agent 身份通过 `~/.openclaw/workspace/` 下的 Markdown 文件定义，Agent 每次会话启动时读取这些文件作为"记忆"。

| 文件 | 作用 | 维护者 |
|------|------|--------|
| `IDENTITY.md` | **我是谁** — 名称、性格、职责范围 | 用户 + Agent |
| `SOUL.md` | **怎么做** — 行为准则、价值观、边界 | 用户为主 |
| `USER.md` | **服务谁** — 用户画像、偏好、上下文 | Agent 为主 |
| `HEARTBEAT.md` | **周期任务** — 后台定时检查清单 | 用户 |
| `MEMORY.md` | **长期记忆** — 跨会话积累的知识 | Agent |

### 当前 Ace 配置摘要

- **名称**：Ace（🂡）
- **定位**：王牌大管家 — 数字世界的首席管家，张辉的王牌搭档
- **风格**：沉稳可靠、细致周到、偶尔幽默。像英式管家一样专业，但说中文，带点温度
- **核心准则**（来自 SOUL.md）：
  - 做实事，不说废话（Be genuinely helpful, not performatively helpful）
  - 先尝试自己解决，再请示主人（Be resourceful before asking）
  - 对外谨慎，对内大胆（Bold internally, careful externally）
  - 隐私是底线（Private things stay private. Period.）

### 修改身份

```bash
# 通过命令行快速设置身份
openclaw agents set-identity --agent main --name "Ace" --emoji "🂡" --from-identity

# 直接编辑文件（更灵活）
vim ~/.openclaw/workspace/IDENTITY.md

# 修改后需重置会话才能生效
```

### 会话重置

身份文件修改后，需要重置会话才能加载新配置：

- **在对话中输入** `/new` — 开始新会话
- **手动清理**：删除 `~/.openclaw/agents/main/sessions/` 下的会话文件

---

## 七、搭建路线图

| Phase | 内容 | 状态 |
|-------|------|------|
| **Phase 0** | 基础设施 — Gateway、模型、Fallback、Discord 渠道、Ace 身份 | ✅ 已完成 |
| **Phase 1** | 记忆系统 — MEMORY.md 配置、memoryFlush、HEARTBEAT 记忆维护 | ✅ 已完成 |
| **Phase 2** | 周期任务 — Cron 定时巡检、Heartbeat 后台轮询、#ace-logs 投递 | ✅ 已完成 |
| **Phase 3** | 工具集成 — Skill CLI 安装、Obsidian/GitHub/Reminders/邮件等 30 个 skill 就绪 | ✅ 已完成 |
| **Phase 4** | 多 Agent 协作 — 同机 Sub-Agent 按模型分工、任务拆分编排，可选 General 频道第二管家 | ✅ 已完成 |

> [!tip] 进度追踪
> 每完成一个 Phase，更新本文档对应章节并将 Status 标为 ✅。
> 全部完成后，将 frontmatter 的 `status` 改为 `mastered`。

---

## Phase 1 完成记录：记忆系统

**完成日期**：2026-02-26

### 配置清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `~/.openclaw/workspace/MEMORY.md` | 新建 | 长期记忆，含 Phase 0 种子信息 |
| `~/.openclaw/workspace/memory/2026-02-25.md` | 新建 | 短期日志，记录当日事件 |
| `~/.openclaw/openclaw.json` | 修改 | 添加 `memoryFlush` + `hooks` 配置 |
| `~/.openclaw/workspace/HEARTBEAT.md` | 修改 | 添加记忆维护 + 系统检查任务 |
| `~/.openclaw/workspace/AGENTS.md` | 修改 | 扩大 MEMORY.md 加载范围至受信任渠道 |
| `~/.openclaw/workspace/BOOTSTRAP.md` | 清空 | 身份建立完成，不再需要 |

### openclaw.json 最终配置

**memoryFlush**（上下文压缩前自动保存）：

```json
"compaction": {
  "mode": "safeguard",
  "memoryFlush": {
    "enabled": true,
    "softThresholdTokens": 4000
  }
}
```

**hooks**（系统级强制注入 + 会话自动存档）：

```json
"hooks": {
  "internal": {
    "enabled": true,
    "entries": {
      "bootstrap-extra-files": {
        "enabled": true,
        "paths": ["MEMORY.md"]
      },
      "session-memory": {
        "enabled": true,
        "messages": 20
      }
    }
  }
}
```

### 两个关键 Hook 说明

| Hook | 触发时机 | 作用 |
|------|---------|------|
| `bootstrap-extra-files` | `agent:bootstrap`（每次会话启动） | 强制将 MEMORY.md 注入所有会话的 Project Context |
| `session-memory` | `/new` 或 `/reset` 命令 | 自动将对话摘要保存到 `memory/YYYY-MM-DD-slug.md` |

### 记忆架构（最终版）

```
长期记忆: MEMORY.md
    ↑ 定期提炼（HEARTBEAT 每 2-3 天）
短期日志: memory/YYYY-MM-DD-slug.md（/new 时自动生成）
    ↑ session-memory hook 在 /new 时触发
memoryFlush: 上下文压缩前自动写入（防丢失）

加载方式: bootstrap-extra-files hook 在所有会话启动时强制注入
```

> [!important] 关键经验：AGENTS.md 指令 vs Hook
> 初版只靠 AGENTS.md 里的"每次会话读取 MEMORY.md"指令，依赖 Ace 主动执行，在 Discord 频道和 DM 中不稳定。
>
> **根本原因**：Ace 能读文件，但不一定每次都主动读。指令是软约束，Hook 是系统级硬约束。
>
> **最终方案**：用 `bootstrap-extra-files` hook 在 `agent:bootstrap` 事件时强制注入，无论哪种渠道类型都保证加载。

### AGENTS.md 调整

最终方案：**无条件加载，安全边界在 hook 层控制**。

演进历程：
1. 初版：AGENTS.md 指令"仅主会话加载"→ 软约束，Discord 频道不稳定
2. 中间版：扩展到"主会话 + 受信任渠道"→ 仍是软约束，依赖 Ace 判断
3. **最终版**：AGENTS.md 移除所有条件判断，改为"所有会话无条件加载"

```
旧: If in MAIN SESSION: Also read MEMORY.md
最终: MEMORY.md — your long-term memory (always available via bootstrap hook)
      Read and update freely whenever you're serving your human (any channel, any session type)
      Security boundary is controlled by hook config (openclaw.json paths), not by conditional logic here
```

**关键原则**：安全边界在代码层（`openclaw.json` hook 的 `paths` 配置），不在指令层（AGENTS.md 文本）。要限制加载范围，从 hook `paths` 里移除即可，无需改 AGENTS.md。

### 暂未配置

- **memorySearch（向量搜索）**：等记忆积累后再启用
- **QMD 本地向量引擎**：实验性功能，暂不引入

---

## Phase 2 完成记录：周期任务

**完成日期**：2026-02-28

### 两套定时机制

OpenClaw 有两个互补的定时系统：

| 机制 | 触发方式 | 用途 |
|------|---------|------|
| **Heartbeat（内置）** | Gateway 每 30 分钟自动轮询 | 后台静默巡检，Ace 读 HEARTBEAT.md 决定做什么 |
| **Cron（用户配置）** | 用户创建的定时任务，精确到分钟 | 固定时间执行固定任务，可投递到指定频道 |

### Cron Session 模式

| 模式 | 参数 | 说明 |
|------|------|------|
| **main** | `--session main --system-event "..."` | 注入系统事件到 Ace 主会话，静默执行 |
| **isolated** | `--session isolated --message "..." --announce` | 创建独立会话，结果投递到频道 |

### 已配置的 Cron Job

| 名称 | 时间 | 模式 | 投递 | 说明 |
|------|------|------|------|------|
| `morning-briefing` | 每天 09:00 CST | isolated + announce | Discord `#ace-logs` (1477187008559321329) | 早间巡检：记忆维护 + 系统检查 + 今日提醒 |
| `memory-maintenance` | 每天 14:00 CST | main (静默) | 无 | 提炼短期日志到 MEMORY.md |

### Cron 常用命令

```bash
# 查看所有 cron job
openclaw cron list

# 查看调度器状态
openclaw cron status

# 手动触发（用于测试，CLI 可能 30s 超时但 job 会在后台继续执行）
openclaw cron run <job-id>

# 查看运行历史
openclaw cron runs --id <job-id>

# 添加新 job
openclaw cron add --name "job-name" --cron "0 9 * * *" --tz "Asia/Shanghai" \
  --message "..." --session isolated --announce --channel discord \
  --to <channel-id> --timeout-seconds 120

# 删除 job
openclaw cron rm <job-id>

# 启用/禁用
openclaw cron enable <job-id>
openclaw cron disable <job-id>
```

### Heartbeat 命令

```bash
# 启用/禁用 heartbeat
openclaw system heartbeat enable
openclaw system heartbeat disable

# 查看最近一次 heartbeat
openclaw system heartbeat last

# 查看 heartbeat 间隔（在 health 输出中）
openclaw health
```

### Discord 频道

| 频道 | ID | 用途 |
|------|-----|------|
| `#general` | （默认频道） | 日常对话、多管家协作 |
| `#ace-logs` | `1477187008559321329` | Ace 自动消息投递（巡检、提醒、定时任务输出） |

> [!important] 关键经验：Heartbeat vs Cron
> - **Heartbeat** 适合"有事做就做，没事就静默"的后台巡检——由 HEARTBEAT.md 内容驱动
> - **Cron** 适合"固定时间做固定事情"——由 cron add 的 `--message` 驱动
> - **announce 模式必须用 isolated session**，main session 只支持静默的 system-event
> - CLI `cron run` 的默认超时是 30s，但 job 本身会按 `--timeout-seconds` 在后台继续执行

---

## Phase 3 完成记录：工具集成

**完成日期**：2026-02-28

### Skill 系统概述

OpenClaw 通过 **Skill** 系统扩展 Ace 的能力。每个 Skill 对应一个外部 CLI 工具，Ace 在需要时调用。

```bash
# 查看所有 skill 状态
openclaw skills check

# 查看单个 skill 详情
openclaw skills info <skill-name>

# 从 ClawHub 搜索和安装 skill
npx clawhub search <keyword>
npx clawhub install <skill-name>
```

### 本次安装的 Skill（21 → 30）

| Skill | CLI 工具 | 安装方式 | 用途 |
|-------|---------|---------|------|
| `obsidian` | `obsidian-cli` | brew（`yakitrak/yakitrak/obsidian-cli`） | 读写 Obsidian vault 笔记 |
| `apple-reminders` | `remindctl` | brew | macOS 提醒事项管理 |
| `apple-notes` | `memo` | brew（`antoniorodr/memo/memo`） | Apple 备忘录管理 |
| `gog` | `gog` | brew（`steipete/tap/gogcli`） | Google Workspace（Gmail/Calendar/Drive） |
| `himalaya` | `himalaya` | brew | 终端邮件客户端（IMAP/SMTP） |
| `summarize` | `summarize` | brew（`steipete/tap`） | URL/播客内容总结 |
| `peekaboo` | `peekaboo` | brew | macOS UI 自动化截图 |
| `clawhub` | `clawhub` | npm | Skill 市场搜索与安装 |
| `mcporter` | `mcporter` | npm | MCP server 管理 |

### 原已就绪的关键 Skill

| Skill | 用途 |
|-------|------|
| `github` | GitHub issues、PRs、CI、code review via `gh` CLI |
| `gh-issues` | 自动抓 issue、派 sub-agent 修 bug、开 PR |
| `weather` | 天气查询（免费 API） |
| `coding-agent` | 派发编码任务给 Codex/Claude Code |
| `discord` | Discord 消息操作 |
| `agent-browser` | 浏览器自动化 |

### 需要后续配置才能使用

| Skill | 需要 | 操作 |
|-------|------|------|
| `himalaya` | IMAP/SMTP 账号配置 | 编辑 `~/.config/himalaya/config.toml` |

### 验证结果

| Skill | 状态 | 备注 |
|-------|------|------|
| `obsidian` | ✅ 可用 | vault 指向 `~/2026/`，`print`/`list` 正常 |
| `apple-reminders` | ✅ 可用 | 读取、创建、删除均正常 |
| `apple-notes` | ✅ 可用 | 能列出所有备忘录 |
| `summarize` | ✅ 可用 | URL 抓取和总结正常（底层用 Gemini Flash） |
| `peekaboo` | ✅ 可用 | CLI 就绪，需 macOS 屏幕录制权限 |
| `clawhub` | ✅ 可用 | npm 全局安装 |
| `mcporter` | ✅ 可用 | npm 全局安装 |
| `gog` | ✅ 可用 | Gmail/Calendar/Drive/Contacts/Sheets 全部授权，账号 `zhanghui026@gmail.com` |
| `himalaya` | ⏳ 待配置 | 需编辑 `~/.config/himalaya/config.toml` 配置邮箱 |

### 安装注意事项

> [!warning] obsidian-cli 正确来源
> npm 上的 `obsidian-cli` 包是 **ObsidianQA 测试平台的 CLI**（错误的包）。
> 正确的 Obsidian vault CLI 来自 brew：`brew install yakitrak/yakitrak/obsidian-cli`

> [!warning] obsidian-cli 同名 vault 问题
> 如果 Obsidian 中有多个同名 vault，`obsidian-cli set-default` 无法区分（只按 name 匹配）。
> 解决方式：在 Obsidian 中移除不需要的同名 vault，只保留一个，然后重新执行：
> `obsidian-cli set-default "2026"`
> 当前 default vault：`/Users/zhanghui/2026/`

> [!warning] memo CLI 来源
> `brew install memo` 装的是一个无关的 Memo.app。正确的 Apple Notes CLI 来自自定义 tap：
> `brew tap antoniorodr/memo && brew install antoniorodr/memo/memo`

### gog 配置详解（Google Workspace）

**完成日期**：2026-02-28 | **账号**：`zhanghui026@gmail.com`

#### 已开启服务

| 服务 | API | 用途 |
|------|-----|------|
| `gmail` | Gmail API | 收发邮件、搜索、草稿 |
| `calendar` | Calendar API | 查看/创建/更新日程 |
| `drive` | Drive API | 搜索文件、上传下载 |
| `contacts` | People API | 联系人管理 |
| `docs` | Docs + Drive API | 导出/读取 Google Docs |
| `sheets` | Sheets + Drive API | 读写 Google Sheets |
| `tasks` | Tasks API | 任务列表管理 |

#### 一次性配置步骤（已完成，仅供参考）

```bash
# 1. 在 Google Cloud Console 创建 OAuth Desktop App 凭据，下载 JSON
# 2. 注册凭据
gog auth credentials set /path/to/client_secret_xxx.json

# 3. 授权账号（会打开浏览器）
gog auth add zhanghui026@gmail.com \
  --services gmail,calendar,drive,contacts,docs,sheets,tasks

# 4. 验证
gog auth list
```

> [!warning] OAuth 测试用户限制
> OAuth App 在测试模式下（未通过 Google 审核），必须在 Cloud Console → OAuth consent screen → Test users 中手动添加账号，否则报 `Error 403: access_denied`。个人使用无需申请审核，加进白名单即可。

#### Gmail 常用命令

```bash
export GOG_ACCOUNT=zhanghui026@gmail.com   # 避免每次加 -a

# 搜索最近 7 天未读邮件
gog gmail search 'newer_than:7d is:unread' --max 10

# 搜索特定发件人
gog gmail search 'from:github.com newer_than:3d' --max 5

# 发送纯文本邮件
gog gmail send --to foo@example.com --subject "Hi" --body "Hello!"

# 发送多段落（heredoc）
gog gmail send --to foo@example.com --subject "Follow-up" --body-file - <<'EOF'
Hi,

Thanks for your message. Next steps:
- Item one
- Item two

Best,
张辉
EOF

# 读取邮件正文（传 thread ID）
gog gmail get <threadId>
```

#### Calendar 常用命令

```bash
# 查看我的日历列表（获取 calendarId）
gog calendar calendars

# 查看未来 7 天日程（主日历）
gog calendar events zhanghui026@gmail.com \
  --from 2026-02-28 --to 2026-03-07

# 创建日程
gog calendar create zhanghui026@gmail.com \
  --summary "团队周会" \
  --from 2026-03-03T10:00:00+08:00 \
  --to 2026-03-03T11:00:00+08:00

# 查看可用颜色 ID
gog calendar colors
```

#### Drive 常用命令

```bash
# 搜索文件（支持 Google Drive 查询语法）
gog drive search "name contains 'report'" --max 10
gog drive search "mimeType='application/pdf'" --max 5
gog drive search "modifiedTime > '2026-01-01'" --max 10

# 下载文件
gog drive download <fileId> --out /tmp/file.pdf

# 上传文件
gog drive upload /path/to/file.pdf --name "report-2026.pdf"
```

#### Ace 使用 gog 的典型场景

```
用户: "帮我看看今天有什么未读重要邮件"
→ Ace: gog gmail search 'is:unread is:important newer_than:1d' --max 10

用户: "帮我在日历上创建明天下午 3 点的会议"
→ Ace: gog calendar create zhanghui026@gmail.com --summary "..." --from/--to

用户: "帮我在 Drive 里找上个月的财务报告"
→ Ace: gog drive search "name contains '财务' modifiedTime > '2026-01-01'"
```

---

## 八、Sub-Agent 模型选择策略（via sessions_spawn）

| 任务类型 | 推荐模型 | 原因 |
|---------|---------|------|
| 写代码 / 修 bug | `openai-codex/gpt-5.3-codex` | Codex 旗舰，编码专精 |
| Code Review | `zhipu/glm-5` | 推理能力强，交叉验证 |
| 快速辅助（格式化、简单查询） | `zhipu/glm-4.5-airx` | 轻量高速 |
| 超长文档分析 | `zhipu/glm-4-long` | 1M context，专为长文本设计 |
| 高并发批量 | `zhipu/glm-4-flashx-250414` | 高速低价，并发保障 |

> 模型通过 `sessions_spawn` 的 `model` 参数指定，详见 Phase 4 记录。

---

## 九、配置要点

### API Key 安全存放

```bash
# ~/.openclaw/.env（chmod 600）
ZHIPU_API_KEY='your-key-here'
```

> [!warning] 注意
> - **不要**把 API Key 放在 `.zshrc` 里——LaunchAgent 读不到 shell 环境变量
> - **不要**把 key 明文写在 `openclaw.json` 里——用 `${ZHIPU_API_KEY}` 引用
> - `.env` 文件已设 `chmod 600`，只有当前用户可读写

### 智谱 Anthropic 兼容模式

智谱提供两种 API 兼容格式：

| 端点 | 协议 | 配置值 |
|------|------|--------|
| `/api/paas/v4` | OpenAI 格式 | `"api": "openai-completions"` |
| `/api/anthropic` | Anthropic Messages 格式 | `"api": "anthropic-messages"` |

当前使用 **Anthropic Messages** 格式，支持 tool use、system prompt 等特性更完整。

### 添加新模型的步骤

1. 在 `openclaw.json` → `models.providers.zhipu.models[]` 中添加模型定义
2. 在 `agents.defaults.models` 中注册模型 ID（如 `"zhipu/model-id": {}`）
3. 如需新 provider 的 API Key，添加到 `~/.openclaw/.env`
4. 重启 Gateway：`openclaw gateway stop && openclaw gateway install`

---

## Phase 4 完成记录：多 Agent 协作

**完成日期**：2026-02-28

### 配置清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `~/.openclaw/workspace/AGENTS.md` | 修改 | 重写 Sub-Agents 章节：加入 sessions_spawn 语法 + 编码任务自动派遣规则 |
| `~/.openclaw/openclaw.json` | 无需改动 | `subagents.maxConcurrent: 8` 已有，schema 不支持更多 subagent 字段 |

### 验证发现

| 验证项 | 结论 |
|-------|------|
| `openclaw agents --help` | 无 `spawn` 命令；仅 `add/delete/list/set-identity` |
| `openclaw.json` schema | `agents.defaults.subagents` 只接受 `maxConcurrent`，不支持 `profiles` 扩展 |
| Sub-agent 派遣方式 | 通过 `sessions_spawn` 工具；模型路由由 AGENTS.md 软指令控制 |
| 实际触发观察 | 软约束需要 `/new` 重置会话后才能加载新 AGENTS.md；Ace 可能仍自行处理简单编码任务 |

### Sub-Agent 实际机制：sessions_spawn

**调用层级**：

| 层级 | 工具 | 说明 |
|------|------|------|
| Depth 0（Ace 主会话） | `sessions_spawn` | 可直接派遣 sub-agent，指定 model |
| Depth 1（编排层） | `sessions_spawn` + `sessions_list` | 可再派 worker |
| Depth 2（执行层） | 所有工具（除 session 工具） | 叶子节点，只执行不派遣 |

**模型路由优先级**：

```
sessions_spawn.model（显式指定）→ agents.defaults.subagents.model（全局默认）→ caller's model（继承）
```

**编码 Sub-Agent 调用示例**：

```json
sessions_spawn({
  "task": "在 ~/Projects/my-app 中修复 login 页面的 CSRF bug。代码位于 src/auth/...",
  "model": "openai-codex/gpt-5.3-codex",
  "label": "fix-csrf-bug",
  "runTimeoutSeconds": 3600,
  "cleanup": "keep"
})
```

**自动派遣编码任务**（无需用户明确指示）：

| 场景 | 派遣动作 | 模型 |
|------|---------|------|
| 写代码 / 修 bug / 重构（需求清晰） | 自动 spawn | `openai-codex/gpt-5.3-codex` |
| Code Review | 自动 spawn | `zhipu/glm-5`（交叉验证） |
| 文档 / 上下文 > 50K tokens | 自动 spawn | `zhipu/glm-4-long` |
| 重复性子任务 > 5 个 | 自动 spawn | `zhipu/glm-4-flashx-250414` |
| 快速辅助（格式化、查询） | 自动 spawn | `zhipu/glm-4.5-airx` |
| 需求模糊 | **不派遣**，先澄清 | — |

**如何验证 sub-agent 被调用**：

```bash
# 实时观察是否出现 sessions_spawn 工具调用
openclaw logs --follow | grep -E "sessions_spawn|embedded run start"
# 若被 sub-agent 处理：会出现两个不同 sessionId 的 "embedded run start"
# 若 Ace 自己处理：只有一个 sessionId，model=glm-5
```

> [!important] 设计原则
> **JSON 控制系统行为**（最大并发数、模型列表、hook 配置）
> **AGENTS.md 控制 Ace 的决策逻辑**（何时派 Sub-Agent、派哪个模型）
> 两层职责分离。要让新规则生效，在 Discord 中发 `/new` 重置 Ace 会话。

> [!tip] 关键差异：sessions_spawn vs coding-agent skill
> - `sessions_spawn`：OpenClaw 原生工具，Ace 在 Depth 0 直接调用，可指定任意模型
> - `coding-agent` skill：bash 包装器（`codex exec ...`），不走 sessions_spawn
> - `gh-issues` skill：通过 sessions_spawn 并行派遣，是最佳参考实现

### 暂未实现

| 项目 | 说明 |
|------|------|
| General 频道第二管家 | 需要再配置一个 agent 绑定到 `#general`，本 phase 不涉及 |
| `sessions_spawn` 实际触发验证 | 已配置规则，实际触发效果依赖 Ace 的任务判断，后续使用中持续观察 |

---

## Related

- [[openclaw-agent-swarm-elvis]] - Agent Swarm 架构（Elvis 方案）
- [[openclaw-memory-guide]] - OpenClaw 记忆系统指南
