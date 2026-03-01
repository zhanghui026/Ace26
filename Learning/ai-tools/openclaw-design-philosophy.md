---
aliases: [Ace 设计理念, OpenClaw 设计哲学, Ace 管家架构]
tags: [skill, learning, ai-agent, openclaw, design, architecture]
skill: openclaw-design-philosophy
category: automation
status: learning
source: self
learned: 2026-02-26
updated: 2026-02-28
---

# Ace 管家设计理念

> [!info] 文档定位
> 本文是**"为什么"文档**，记录设计决策、架构思考和演进历程。
> 操作命令、配置细节、文件路径 → 见 [[openclaw-local-setup]]

---

## 一、整体愿景

### AI OS + 管家架构

目标不是一个聊天机器人，而是一个**数字世界的首席管家**：

- **不只是响应式**：不只是等待提问才回答，而是主动感知、定期巡检、按优先级提醒
- **跨平台统一身份**：无论在 Discord、DM、终端，都是同一个 Ace，有同样的记忆和风格
- **与主人共同成长**：随时间积累对主人的了解，越用越懂，越用越贴心

整个系统建立在两个核心组件上：
- **Obsidian Vault（`~/2026/`）**：知识库 + 项目管理 + 自动化脚本，是主人的数字大脑
- **OpenClaw（`~/.openclaw/`）**：AI OS 层，管家的运行环境、记忆系统和渠道接入

两者的关系：Obsidian 是**静态知识**，OpenClaw 是**动态智能**。未来会打通两者，让管家能直接读写知识库。

---

## 二、核心哲学原则

### 原则一：记忆跟着人走，不跟着频道走

这是整个记忆系统设计最重要的原则。

**错误的直觉**：在公开频道里，管家应该"不知道"主人的私密信息——所以 MEMORY.md 只在私聊中加载。

**正确的理解**：Ace 服务于张辉。无论张辉在哪个频道说话，Ace 都应该完整地认识张辉。**信息安全的边界不是"在哪个频道加载记忆"，而是"在哪个频道分享信息"。**

> 比喻：一个管家不会因为主人在客厅接待客人就"假装不认识主人"。管家始终了解主人；但管家知道什么该在客人面前说，什么不该说。

这个原则导致了 AGENTS.md 的最终设计：加载 MEMORY.md 是**无条件的**，约束信息分享的是行为准则（SOUL.md）。

### 原则二：软约束不可靠，硬约束才可信

最初版本只在 AGENTS.md 里写"每次会话读取 MEMORY.md"。这是**软约束**：依赖 Ace 主动执行指令。

问题在于：LLM 不总是严格遵循指令，尤其在 Discord 频道等非主会话场景下，Ace 不一定每次都主动执行读取操作。

**根本解法**：把关键行为下沉到系统层——用 `bootstrap-extra-files` hook 在 `agent:bootstrap` 事件时**系统级强制注入** MEMORY.md。这是**硬约束**：无论 AGENTS.md 里写什么，hook 保证每次都执行。

> 规律：对于"每次都必须做"的事，用 hook（系统配置），而不是用指令（文本说明）。

### 原则三：安全边界在配置层，不在指令层

AGENTS.md 是文本指令，Ace 可以读也可以"忘记遵守"。如果要限制 MEMORY.md 只在某些场景加载，正确的方式是：**从 hook 配置的 `paths` 列表中移除 MEMORY.md**，而不是在 AGENTS.md 里加条件判断。

配置（`openclaw.json`）是代码，是强执行的。指令（AGENTS.md）是文本，是弱执行的。安全边界必须在代码层控制。

---

## 三、Discord 频道行为设计

### `requireMention: true` 的设计理由

群聊中必须 @Ace 才会响应，不是因为 Ace"不知道"频道里发生什么，而是**避免意外触发**：

- 群聊中的消息大多数不是发给 Ace 的
- 如果 Ace 响应所有消息，会打断正常对话，令人烦躁
- 按需触发 = 主动召唤时再介入，保持存在感而不刷屏

但 `historyLimit: 20` 意味着：**触发时** Ace 会看到频道最近 20 条消息作为上下文。触发前的内容 Ace 不主动处理，但触发时有充分的上下文感知。

**结论**：Ace 不是"沉默的旁观者"，也不是"全天候监控者"——是**按需唤醒、上下文感知**的管家。

### General 频道的定位

General 频道不是公共群聊，而是**多管家协作枢纽**。设计预期：
- 张辉自己在里面
- 未来可能有多个 Ace 实例（主机 + Mac Mini）或不同专职 Agent
- Agent 之间可以在这里协调任务、同步状态

这解释了为什么 AGENTS.md 里有"group chats"的特别说明：即使是群聊，也是内部协作场景，不是对外的公开群组。

---

## 四、记忆系统架构决策

### 两层记忆设计

```
长期记忆：MEMORY.md
    ↑ 定期提炼（HEARTBEAT 每 2-3 天）
短期日志：memory/YYYY-MM-DD-slug.md（/new 时自动生成）
    ↑ session-memory hook 在 /new 时触发
memoryFlush：上下文压缩前自动写入（防丢失）
加载方式：bootstrap-extra-files hook 在所有会话启动时强制注入
```

**为什么不只用一层？**

- 短期日志是**原始记录**：每次对话的细节，包括可能重要也可能不重要的内容
- 长期记忆是**提炼智慧**：经过筛选的关键事实、决策、对主人的了解

如果只保留短期日志，随时间增长 MEMORY.md 会变得巨大，注入成本高昂，且信噪比下降。定期提炼保持记忆精简高效。

### memoryFlush 的作用

OpenClaw 在上下文接近压缩阈值时会自动触发 `memoryFlush`，把当前对话的关键内容写入记忆文件。这是**防丢失机制**：即使用户没有主动 `/new`，重要信息也不会在上下文压缩中消失。

当前配置：`softThresholdTokens: 4000`——距离压缩点还有 4000 tokens 时触发写入。

---

## 五、当前实现状态

### Phase 0 ✅ 基础设施（完成于 2026-02-25）

| 组件 | 状态 | 说明 |
|------|------|------|
| Gateway 启动 | ✅ | LaunchAgent 安装，端口 18789 |
| 主模型配置 | ✅ | zhipu/glm-5 为默认模型 |
| Fallback 链路 | ✅ | 5 级降级，跨 provider 交替 |
| Discord 渠道 | ✅ | Guild 白名单 + DM 配对验证 |
| Ace 身份建立 | ✅ | IDENTITY.md + SOUL.md + USER.md |

### Phase 1 ✅ 记忆系统（完成于 2026-02-26）

| 组件 | 状态 | 说明 |
|------|------|------|
| MEMORY.md 创建 | ✅ | Phase 0 种子信息已写入 |
| bootstrap-extra-files hook | ✅ | 所有会话强制注入 MEMORY.md |
| session-memory hook | ✅ | `/new` 时自动生成日志 |
| memoryFlush 配置 | ✅ | softThreshold 4000 tokens |
| HEARTBEAT.md 记忆维护任务 | ✅ | 每 2-3 天提炼一次 |
| AGENTS.md 最终版 | ✅ | 无条件加载，安全边界在 hook 层 |

### Phase 2 ✅ 周期任务（完成于 2026-02-28）

| 组件 | 状态 | 说明 |
|------|------|------|
| Heartbeat 内置轮询 | ✅ | 每 30 分钟自动触发，读 HEARTBEAT.md |
| morning-briefing cron | ✅ | 每天 09:00 CST，isolated session，announce 到 `#ace-logs` |
| memory-maintenance cron | ✅ | 每天 14:00 CST，main session 静默执行 |
| `#ace-logs` 频道 | ✅ | 专用频道接收 Ace 自动消息，不污染 #general |

**设计决策**：
- 用 **Cron**（而非只靠 Heartbeat）做定时巡检，因为 Cron 可以精确控时、指定投递频道和 session 模式
- 早间巡检用 **isolated session + announce**：独立执行，结果推送到 Discord
- 记忆维护用 **main session + system-event**：静默执行，不打扰用户
- `#ace-logs` 分离自动消息和人工对话，保持 `#general` 干净

---

### Phase 3 ✅ 工具集成（完成于 2026-02-28）

| 组件 | 状态 | 说明 |
|------|------|------|
| Obsidian skill | ✅ | `obsidian-cli` 可读写 vault 笔记 |
| GitHub skill | ✅ | `gh` CLI，原已就绪 |
| Apple Reminders | ✅ | `remindctl` 管理提醒事项 |
| Apple Notes | ✅ | `memo` 管理备忘录 |
| Google Workspace | ✅ | `gog` 已安装，需 OAuth 授权 |
| 邮件 | ✅ | `himalaya` 已安装，需配置账号 |
| URL 总结 | ✅ | `summarize` 抓取和总结网页/播客 |
| Skill 总数 | 30/60 | 从 21 提升到 30 |

**设计决策**：
- **Skill = CLI 工具**：OpenClaw 不内嵌功能，而是调用外部 CLI。解耦清晰，每个工具独立升级
- **按需配置**：部分 skill（gog、himalaya）需要 OAuth/账号配置才能实际使用，安装和授权分两步
- **剩余 30 个 missing skill** 大多需要特定硬件（Sonos、Hue）或服务（Slack、1Password），按需再装

---

## 六、未来计划

### Phase 4：多 Agent 协作

多 Agent 是**同一台机器上的分工协作**，不是多机器部署。Ace 作为主管家，可以派发子任务给 Sub-Agent，或调用其他 AI 工具。

**Sub-Agent 模式**（同机器，不同模型，不同任务）：
- Ace 主会话继续使用旗舰模型（glm-5）处理核心推理和决策
- 拆分出的子任务分配给更适合的模型：
  - 长文档分析 → `glm-4-long`（1M context）
  - 快速轻量操作 → `glm-4.7-flashx` 或 `glm-4.5-airx`
  - 代码 Review → `gpt-5.2-pro`（交叉验证）
- 子任务并行执行，结果汇总给 Ace 整合
- 设计原则：**主管家编排，专家模型执行**

**其他 AI 工具集成**（待规划，之后再讨论）

**可选扩展：General 频道第二管家**：
- 在 General 频道配置另一个独立 Agent（非 Ace 的 Sub-Agent）
- 定位：专职角色（如专注某类任务的助手），与 Ace 在同一频道协作
- 适合未来多管家分工场景，暂不实现

---

## 七、文档关系说明

| 文档 | 职责 | 更新频率 |
|------|------|---------|
| **本文**（openclaw-design-philosophy.md） | 设计理念、决策背景、架构思考 | 每个 Phase 完成后更新 |
| [[openclaw-local-setup]] | 操作手册、命令、配置细节、文件路径 | 随配置变更随时更新 |
| [[openclaw-memory-guide]] | 记忆系统专项指南 | 记忆架构变更时更新 |
| [[openclaw-agent-swarm-elvis]] | Agent Swarm 架构参考 | 进入 Phase 4 时参考 |

---

## Related

- [[openclaw-local-setup]] - 操作手册（怎么做）
- [[openclaw-memory-guide]] - 记忆系统指南
- [[openclaw-agent-swarm-elvis]] - Agent Swarm 架构
