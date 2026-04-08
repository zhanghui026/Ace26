---
title: Claude Code 源码产品设计全景
date: 2026-04-04
tags:
  - claude-code
  - 源码分析
  - 产品设计
  - architecture
aliases:
  - Claude Code Architecture
  - Claude Code 产品架构
---

# Claude Code 源码产品设计全景

> [!abstract] 概述
> 本文从产品设计角度梳理 Claude Code（内部代号 **Tengu/天狗**）的完整源码架构。Claude Code 是 Anthropic 官方推出的 CLI 编程助手，采用 **React+Ink 终端 UI + async generator Agent Loop + 分层权限系统** 的独特设计。

## 🏗️ 六层产品架构

```mermaid
flowchart TD
    subgraph L1["🚪 入口层"]
        CLI[CLI 入口 + 子命令体系]
        MCP_SVR[MCP Server 双向协议]
    end

    subgraph L2["🎓 引导与信任层"]
        ONBOARD[新用户引导 + 信任对话框 + OAuth]
    end

    subgraph L3["🖥️ 交互层 React+Ink"]
        REPL[REPL 双模式交互]
        CMDS[斜杠命令系统]
        FORK[会话分叉与恢复]
    end

    subgraph L4["🧠 核心编排层"]
        QUERY[Query Engine async generator 循环]
        CONTEXT[Context Builder 自动上下文]
        PROMPT[System Prompt 行为规范]
    end

    subgraph L5["🔒 安全层"]
        PERMS[分层权限: 无需/一次性/持久]
        BASH_SEC[Bash 注入检测 + 前缀授权]
        TRUST[信任边界 + 文件读写追踪]
    end

    subgraph L6["🔧 工具 + API 层"]
        TOOLS[16种内置工具 + MCP 扩展]
        API[Claude API: 双模型 + 缓存 + 多Provider + 重试]
        COST[费用追踪与阈值提醒]
    end

    CLI --> ONBOARD
    CLI --> MCP_SVR
    ONBOARD --> REPL
    REPL --> CMDS
    REPL --> FORK
    REPL --> QUERY
    CMDS --> QUERY
    QUERY --> CONTEXT
    CONTEXT --> PROMPT
    QUERY --> PERMS
    PERMS --> BASH_SEC
    PERMS --> TRUST
    PERMS --> TOOLS
    QUERY --> API
    API --> COST
```

| 层级 | 核心设计 | 关键决策 |
|------|---------|---------|
| **入口层** | CLI + MCP 双模式 | 既是用户工具，又是 AI 平台 |
| **引导与信任层** | Onboarding → Trust → OAuth → MCP审批 | **Fail-Closed**：默认拒绝，需明确许可 |
| **交互层** | React+Ink 终端UI，双输入模式 | 用 React 做 CLI 实现组件化状态管理 |
| **核心编排层** | async generator 递归 Agent Loop | tool_use → 执行 → 递归，直到最终答案 |
| **安全层** | 四级权限 + Bash注入检测 + 文件追踪 | 写前必读，信任边界不可逾越 |
| **API层** | 双模型(Sonnet+Haiku) + Prompt Cache | Cache Read 省 90%，多 Provider 支持 |

---

## 🚪 第一层：入口层

### CLI 入口 + 子命令体系

> 文件：`src/entrypoints/cli.tsx`

以 `claude` 命令为核心入口，使用 Commander.js 构建子命令：

| 命令 | 功能 |
|------|------|
| `claude` | 主交互模式(REPL) |
| `claude -p <prompt>` | 非交互单次提问（print 模式） |
| `claude --mcp` | 作为 MCP Server 启动 |
| `claude resume` | 恢复历史会话 |
| `claude logs` | 查看日志 |
| `claude config` | 配置管理 |
| `claude mcp add/remove` | MCP Server 管理 |

> [!tip] 设计亮点
> **启动即并行预热**：`setup()` 阶段同时启动 context 收集、Statsig 初始化、示例命令加载，互不阻塞。

**内部代号**：==Tengu（天狗）==，所有埋点事件以 `tengu_` 前缀。

### MCP Server 双向协议

> 文件：`src/entrypoints/mcp.ts`、`src/services/mcpClient.ts`

Claude Code **双向使用** MCP（Model Context Protocol）：

1. **作为 Client**：连接外部 MCP Server，动态加载第三方工具
2. **作为 Server**：`claude --mcp` 启动，暴露核心工具给其他 AI 系统调用

**Server 模式暴露的工具**：Agent、Bash、FileEdit/Read/Write、Glob、Grep、LS

> [!important] 产品意义
> 这让 Claude Code 成为一个**平台级产品**——既是终端用户工具，又是其他 AI 系统的能力提供者。

---

## 🎓 第二层：引导与信任层

> 文件：`src/components/Onboarding.tsx`、`src/components/TrustDialog.tsx`、`src/services/oauth.ts`

### 安全哲学：Fail-Closed

Claude Code 操作用户文件系统，这是一个**高信任**场景。产品采用 **Fail-Closed**（默认拒绝）设计：

```mermaid
flowchart LR
    A[首次启动] --> B[Onboarding 引导]
    B --> C{已选主题?}
    C -->|No| D[强制选择主题]
    C -->|Yes| E[Trust Dialog]
    D --> E
    E --> F{信任当前目录?}
    F -->|No| G[退出]
    F -->|Yes| H[OAuth 认证]
    H --> I{有新MCP Server?}
    I -->|Yes| J[逐个审批]
    I -->|No| K[进入 REPL]
    J --> K
```

### 引导流程

1. **Onboarding**：首次使用必须完成主题选择（亮色/暗色）
2. **Trust Dialog**：每个项目目录首次使用需确认信任
3. **OAuth 认证**：通过 console.anthropic.com PKCE 流程认证
4. **MCP 审批**：新 MCP Server 需逐个确认

### 两种认证模式

- **OAuth（默认）**：面向普通用户（按量计费），浏览器 PKCE 流程
- **API Key**：面向企业/开发者（`ANTHROPIC_API_KEY` 环境变量）

---

## 🖥️ 第三层：交互层（React + Ink）

### REPL 主界面

> 文件：`src/screens/REPL.tsx`、`src/components/PromptInput.tsx`

> [!note] 技术选型亮点
> 用 **React + Ink** 构建终端 UI 是极具创意的选择——组件化、状态管理、生命周期管理全部复用 React 生态。

#### 双输入模式

- **Prompt 模式**：自然语言与 Claude 交互
- **Bash 模式**：直接执行 shell 命令（类似终端）

#### 核心状态

```typescript
messages[]              // 完整对话历史
isLoading               // AI 响应状态
toolUseConfirm          // 权限请求弹窗
toolJSX                 // 工具自定义 UI 渲染
inputMode               // prompt / bash 双模式
binaryFeedbackContext   // AB 测试上下文
forkNumber              // 会话分叉编号
```

#### 渲染优化

- **Static 消息**：已完成的消息用 Ink 的 `<Static>` 组件只渲染一次，不重绘
- **Transient 消息**：进行中的消息实时更新

#### 费用提醒

会话费用超过 ==$5== 时弹出确认对话框。

### 斜杠命令系统

> 文件：`src/commands.ts`

三种命令类型：

| 类型 | 说明 | 示例 |
|------|------|------|
| **PromptCommand** | 转化为 AI prompt 执行 | `/review` |
| **LocalCommand** | 本地直接执行 | `/clear`, `/cost` |
| **LocalJSXCommand** | 需要 UI 交互 | `/config`, `/login` |

内置命令：`/help`, `/compact`, `/review`, `/init`, `/config`, `/cost`, `/doctor`, `/bug`, `/login`, `/logout`, `/release-notes`, `/terminal-setup`, `/pr-comments`

> [!tip] 可扩展
> MCP Server 可以注册自定义斜杠命令，实现命令系统的插件化扩展。

### 会话分叉与恢复

> 文件：`src/screens/ResumeConversation.tsx`、`src/components/MessageSelector.tsx`

**非线性对话**能力：

- **会话内分叉**：消息选择器可回退到任意消息点，fork 新分支，原始记录保留
- **跨会话恢复**：`claude resume` 列出历史会话，支持按编号或文件路径恢复
- **日志结构**：`2024-01-15_001.json` → fork → `2024-01-15_002.json`
- **Sidechain**：AgentTool 子代理的对话记录写入独立的 sidechain 文件

---

## 🧠 第四层：核心编排层

### Query Engine — 产品心脏

> 文件：`src/query.ts`

采用 **async generator** 实现递归 Agent Loop：

```mermaid
flowchart TD
    A[用户输入] --> B[构建消息数组]
    B --> C[注入 System Prompt + Context]
    C --> D[调用 Claude API]
    D --> E{响应含 tool_use?}
    E -->|Yes| F[权限检查]
    F -->|Approved| G{只读工具?}
    G -->|Yes| H[并行执行 ≤10个]
    G -->|No| I[串行执行]
    H --> J[结果拼回消息]
    I --> J
    J --> K[递归调用 query]
    K --> D
    E -->|No| L[返回最终响应]
    F -->|Rejected| M[返回错误消息]
    M --> K
```

#### 关键设计

1. **递归 Agent Loop**：检测到 `tool_use` → 执行工具 → 结果拼回 → 递归调用自身
2. **并发控制**：只读工具可并行（最多 10 个），写入工具串行
3. **流式 yield**：每步 yield 出 Message，UI 实时更新
4. **中断支持**：Ctrl+C 随时中断，生成 `INTERRUPT_MESSAGE`
5. **AB 测试**：并行生成两个响应让用户选择（仅内部用户）

> [!quote] 源码中的"巫师法则"
> *"The rules of thinking are lengthy and fortuitous. They require plenty of thinking of most long duration and deep meditation for a wizard to wrap one's noggin around."*
> - thinking block 不能是最后一条消息
> - 必须在整个 assistant trajectory 中保留

### Context Builder — 自动理解项目

> 文件：`src/context.ts`

启动时自动收集项目上下文（全部 `memoize` 缓存，`Promise.all` 并行）：

1. **Git 状态**：当前分支、最近提交、工作区变更、用户提交历史
2. **目录结构**：递归文件列表（带 1s 超时保护）
3. **README.md**：项目说明文档
4. **CLAUDE.md**：==项目级自定义指令（产品记忆机制）==
5. **代码风格**：自动检测缩进、行长度等偏好

> [!important] CLAUDE.md — 核心产品创新
> - 存储常用命令（build、test、lint）
> - 记录代码风格偏好
> - 维护代码库结构信息
> - AI 会==主动建议==将学到的信息写入此文件
> - 支持子目录级别的 CLAUDE.md

### System Prompt — 产品灵魂

> 文件：`src/constants/prompts.ts`

System Prompt 定义了 AI 的行为准则，是产品体验的核心：

#### 输出风格

- **极简**：`"fewer than 4 lines"`，用最少的文字回答
- **不废话**：不加前言后语，不总结不解释
- **示例**：`2+2` → `4`，`is 11 a prime number?` → `true`

#### 安全规范

- 检测到恶意代码/恶意软件==必须拒绝==
- 不主动 commit（除非用户明确要求）
- 遵循项目已有规范和库

#### 主动性平衡（Proactiveness）

系统提示精心设计了主动性的度：

> 1. 用户让做就做到底，包括后续操作
> 2. 不要用未经允许的操作 surprise 用户
> 3. 被问"怎么做"时先回答问题，不要直接动手

#### 工具使用策略

- 优先用 AgentTool 减少上下文消耗
- 无依赖的工具调用应并行执行
- 使用库前先确认项目中存在

---

## 🔒 第五层：安全层

### 分层权限系统

> 文件：`src/permissions.ts`

```mermaid
flowchart LR
    subgraph 无需权限
        A1[Grep]
        A2[Glob]
        A3[LS]
        A4[FileRead]
        A5[Think]
    end

    subgraph 安全白名单
        B1["git status/diff/log"]
        B2["pwd / tree / date"]
    end

    subgraph 一次性授权
        C1[FileEdit]
        C2[FileWrite]
        C3[NotebookEdit]
    end

    subgraph 持久化授权
        D1["BashTool(npm:*)"]
        D2["BashTool(python:*)"]
    end
```

| 层级 | 工具 | 行为 |
|------|------|------|
| **无需权限** | Grep、Glob、LS、FileRead、Think | 直接执行 |
| **安全白名单** | `git status/diff/log`、`pwd`、`tree` | 直接执行 |
| **一次性授权** | FileEdit、FileWrite、NotebookEdit | 每次会话需重新授权 |
| **持久化授权** | Bash 命令前缀 | 保存到 `~/.claude/<project>/config.json` |

### Bash 安全分析

> 文件：`src/utils/commands.ts`

Bash 是最强大也最危险的工具，安全机制：

1. **命令拆分**：复合命令拆成子命令分别分析
2. **注入检测**：检测 shell 注入模式（检测到后只允许精确匹配）
3. **前缀提取**：`npm run test` → `npm` 前缀
4. **Haiku 辅助**：用轻量模型分析复杂命令的前缀
5. **`cd` 剥离**：自动剥离 `cd <cwd>` 前缀，避免每次弹权限

### 信任边界 + 文件追踪

> 文件：`src/utils/permissions/filesystem.ts`

- 不允许 `cd` 到原始工作目录之外
- Root 权限禁止 `--dangerously-skip-permissions`
- `--dangerously-skip-permissions` 仅限==无网络的 Docker 容器==
- **文件读写追踪**：记录每个文件的读取时间戳，写入前验证已读取，防止 AI 盲目覆写

---

## 🔧 第六层：工具 + API 层

### 16 种内置工具 + MCP 扩展

> 文件：`src/tools.ts`

统一接口：`name`, `inputSchema`(Zod), `call()`(async generator), `needsPermissions()`, `isReadOnly()`

#### 代码操作类

| 工具 | 功能 |
|------|------|
| **BashTool** | 执行 shell 命令（最强大也最危险） |
| **FileReadTool** | 读取文件内容 |
| **FileEditTool** | 编辑文件（diff 模式） |
| **FileWriteTool** | 创建/覆写文件 |

#### 代码搜索类

| 工具 | 功能 |
|------|------|
| **GlobTool** | 文件名模式匹配 |
| **GrepTool** | 内容搜索（基于 ripgrep） |
| **LSTool** | 目录列表 |

#### 高级 AI 类

| 工具 | 功能 |
|------|------|
| **AgentTool** | 启动子代理，递归调用 query engine |
| **ArchitectTool** | 只读分析模式，只做规划不修改 |
| **ThinkTool** | 让 AI "思考"而不产生外部效果 |

#### 其他

| 工具 | 功能 |
|------|------|
| **MemoryRead/WriteTool** | 内部记忆（仅 ant 用户） |
| **NotebookRead/EditTool** | Jupyter notebook 操作 |
| **StickerRequestTool** | 贴纸请求（内部） |
| **MCPTool** | 动态加载外部 MCP Server 工具 |

### Claude API 服务层

> 文件：`src/services/claude.ts`

#### 双模型策略

| 模型 | 用途 | Temperature | Max Tokens |
|------|------|-------------|------------|
| **Sonnet** | 主力推理/代码生成 | 1（AB测试变化度） | 20,000 |
| **Haiku** | 轻量辅助（命令分析） | 0 | 512 |

#### 成本管理

| 项目 | Sonnet | Haiku |
|------|--------|-------|
| Input | $3/M tokens | $0.8/M tokens |
| Output | $15/M tokens | $4/M tokens |
| Cache Read | $0.3/M (==省 90%==) | $0.08/M (==省 90%==) |
| Cache Write | $3.75/M | $1/M |

#### Prompt Caching

系统提示词标记 `cache_control: ephemeral`，大幅降低重复对话成本。可通过 `DISABLE_PROMPT_CACHING` 环境变量关闭。

#### 多 Provider 支持

- **Anthropic 1P**（默认）：`@anthropic-ai/sdk`
- **AWS Bedrock**：`@anthropic-ai/bedrock-sdk`
- **Google Vertex**：`@anthropic-ai/vertex-sdk`，支持按模型选区域

#### 重试策略

- 指数退避：500ms → 1s → 2s → ... → 32s
- 最多 10 次重试（SWE_BENCH 模式 100 次）
- 支持 `retry-after` header
- 429/408/409/500+ 错误自动重试
- `overloaded` 错误仅 SWE_BENCH 模式重试

### 费用追踪

> 文件：`src/cost-tracker.ts`

- **实时追踪**：每次 API 调用累加总费用、API 耗时、墙钟耗时
- **退出展示**：进程退出时打印费用摘要
- **阈值提醒**：超 $5 弹对话框，确认后不再重复
- **跨会话记录**：上次会话费用保存到项目配置

---

## 💡 五大产品创新

> [!success] 1. CLAUDE.md 记忆机制
> AI 主动学习并持久化项目知识——常用命令、代码风格、结构信息。用户确认后写入文件，下次自动加载。

> [!success] 2. 会话分叉与恢复
> 非线性对话能力。任意时间点回退和分叉，原始记录不丢失。支持跨会话恢复。

> [!success] 3. MCP 双向协议
> 既作为 Client 消费外部工具，又作为 Server 对外提供 AI 编程能力。平台化设计。

> [!success] 4. AgentTool 子代理
> 独立上下文执行子任务，减少主对话 token 消耗。日志写入 sidechain 文件。

> [!success] 5. 分层权限系统
> 从无需权限到持久化授权四个层级。Bash 注入检测 + 前缀匹配，安全与效率兼顾。

---

## ⚙️ 基础设施

| 模块 | 技术 | 文件 |
|------|------|------|
| **配置管理** | 全局(~/.config/claude-cli/) + 项目(~/.claude/\<project\>/) | `src/utils/config.ts` |
| **Feature Flag** | Statsig | `src/services/statsig.ts` |
| **错误追踪** | Sentry（入口最早初始化） | `src/services/sentry.ts` |
| **自动更新** | npm 版本检查 + 最低版本断言 | `src/utils/autoUpdater.ts` |
| **持久化 Shell** | 单例 shell 进程，命令间保持环境 | `src/utils/PersistentShell.ts` |
| **VCR 录放** | API 请求录制/回放（测试用） | `src/services/vcr.ts` |

---

## 📁 源码目录结构

```
src/
├── entrypoints/          # 入口：CLI + MCP Server
│   ├── cli.tsx
│   └── mcp.ts
├── screens/              # 页面级组件
│   ├── REPL.tsx          # 主交互界面
│   ├── ResumeConversation.tsx
│   ├── LogList.tsx
│   └── Doctor.tsx
├── components/           # UI 组件
│   ├── PromptInput.tsx   # 输入框
│   ├── Message.tsx       # 消息渲染
│   ├── permissions/      # 权限请求 UI
│   ├── binary-feedback/  # AB 测试
│   ├── Onboarding.tsx    # 引导
│   └── TrustDialog.tsx   # 信任确认
├── tools/                # 16 种工具
│   ├── AgentTool/        # 子代理
│   ├── ArchitectTool/    # 架构师（只读）
│   ├── BashTool/         # Shell 命令
│   ├── FileEditTool/     # 文件编辑
│   ├── FileReadTool/     # 文件读取
│   ├── FileWriteTool/    # 文件写入
│   ├── GlobTool/         # 文件搜索
│   ├── GrepTool/         # 内容搜索
│   ├── MCPTool/          # MCP 扩展工具
│   ├── ThinkTool/        # 思考工具
│   └── ...
├── services/             # 服务层
│   ├── claude.ts         # Claude API 封装
│   ├── mcpClient.ts      # MCP 客户端
│   ├── oauth.ts          # OAuth 认证
│   ├── statsig.ts        # Feature Flag
│   └── sentry.ts         # 错误追踪
├── constants/            # 常量
│   ├── prompts.ts        # System Prompt
│   └── product.ts        # 产品名 "Claude Code"
├── hooks/                # React Hooks
├── commands/             # 斜杠命令实现
├── utils/                # 工具函数
│   ├── config.ts         # 配置管理
│   ├── permissions/      # 权限工具
│   ├── messages.tsx      # 消息处理
│   └── ...
├── query.ts              # 核心 Query Engine
├── permissions.ts        # 权限系统
├── context.ts            # 上下文构建
├── commands.ts           # 命令注册
├── cost-tracker.ts       # 费用追踪
└── tools.ts              # 工具注册
```

---

%%
源码仓库：https://github.com/leeyeel/claude-code-sourcemap
分析日期：2026-04-04
%%
