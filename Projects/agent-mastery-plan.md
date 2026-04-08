---
created: 2026-04-06
tags:
  - project
  - agent
  - pi-mono
  - learning-plan
status: active
---

# 🚀 Agent Mastery Plan — pi-mono 三阶段完整学习计划

> **目标**: 从零到精通 AI Agent 开发，以 pi-mono 为核心平台，6 周内完成三阶段学习 + 实践，最终产出可发布的 Agent 产品。

---

## 📅 总览

| 阶段 | 主题 | 时间 | 核心项目 | 产出物 |
|------|------|------|----------|--------|
| Phase 1 | Foundation 底层原理 | Week 1-2 | learn-claude-code, goose | 自研 mini-agent + pi-mono tool 插件 |
| Phase 2 | Architecture 架构模式 | Week 3-4 | oh-my-claudecode, agency-agents | 多 Agent 协作系统原型 |
| Phase 3 | Advanced 高级能力 | Week 5-6 | hermes-agent, deer-flow | 自进化长任务 Agent 产品 |
| 辅助线 | 贯穿全程 | 按需 | memvid, agent-browser, GitNexus, shannon | 集成为 pi-mono tool |

---

## ═══════════════════════════════════════════

## Phase 1: Foundation 底层原理（Week 1-2）

### 🎯 阶段目标

彻底理解 Agent 的核心运行原理：**LLM Loop → Tool Calling → State Management**

### 📚 Week 1: 从零理解 Agent

#### Day 1-2: learn-claude-code — 手写 Agent Harness

- [ ] Clone [shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)
- [ ] **阅读**: 通读教程，理解 "Bash is all you need" 的核心思想
- [ ] **手写**: 跟着教程从零实现一个 minimal agent
  - [ ] Step 1: 实现基础 LLM 调用 loop
  - [ ] Step 2: 添加 system prompt + user input 循环
  - [ ] Step 3: 实现 tool definition + tool calling 解析
  - [ ] Step 4: 添加 bash 执行 tool
  - [ ] Step 5: 实现多轮对话 context 管理
- [ ] **笔记**: 记录核心抽象 → `~/2026/Learning/agent-fundamentals.md`

> [!important] 关键理解点
> - Agent = while(true) { LLM(context) → parse action → execute tool → append result }
> - Tool calling 的 JSON schema 定义方式
> - Context window 管理策略（truncation vs summarization）
> - 错误恢复和重试机制

#### Day 3-4: 对照 pi-mono 源码

- [ ] Clone [badlogic/pi-mono](https://github.com/badlogic/pi-mono)
- [ ] `npm install && npm run build`
- [ ] **深度阅读** `packages/pi-agent-core/` 源码
  - [ ] 入口文件：理解 Agent 类的初始化流程
  - [ ] Tool 注册：如何定义和注册工具
  - [ ] 消息循环：LLM 调用 → 工具执行 → 结果回传
  - [ ] 状态管理：conversation history 的存储方式
- [ ] **深度阅读** `packages/pi-ai/` 源码
  - [ ] 统一 API 层如何抽象 OpenAI/Anthropic/Google
  - [ ] Streaming 实现方式
  - [ ] Token 计数和费用追踪
- [ ] **对比笔记**: 手写 agent vs pi-mono 的架构差异 → `~/2026/Learning/pi-mono-architecture.md`

### 🔧 Week 2: Tool 系统 + Extension

#### Day 5-7: block/goose — Tool 扩展机制

- [ ] Clone [block/goose](https://github.com/block/goose)
- [ ] **安装使用**: 体验 goose 的完整工作流
  - [ ] 安装 goose CLI
  - [ ] 运行一个编码任务，观察 tool 调用链
  - [ ] 尝试不同的 LLM provider
- [ ] **源码学习**: 重点分析 extension 系统
  - [ ] Extension 注册协议（如何声明工具名、参数、描述）
  - [ ] Sandbox 隔离（工具执行的安全边界）
  - [ ] 工具结果的格式化和回传
  - [ ] 权限控制（哪些工具需要确认）
- [ ] **学习笔记** → `~/2026/Learning/goose-extension-system.md`

#### Day 8-10: 实践 — pi-mono Tool 插件开发

- [ ] **实践项目**: 为 pi-agent-core 开发 3 个自定义 tool
  - [ ] Tool 1: **file-analyzer** — 分析文件结构并生成摘要
  - [ ] Tool 2: **web-fetcher** — 抓取网页内容并提取关键信息
  - [ ] Tool 3: **code-reviewer** — 对代码 diff 进行自动审查
- [ ] 参考 goose 的 extension 协议设计 tool 接口
- [ ] 编写每个 tool 的单元测试
- [ ] 在 pi-coding-agent 中集成并测试
- [ ] **代码提交** → `~/Projects/pi-mono-tools/`

### ✅ Phase 1 检查点

- [ ] 能口述 Agent 核心循环的 5 个步骤
- [ ] 能解释 pi-mono 的 pi-ai / pi-agent-core 分层设计
- [ ] 能解释 tool calling 的完整流程（定义 → 调用 → 执行 → 回传）
- [ ] 完成 3 个自定义 tool 并通过测试
- [ ] 产出 2 篇学习笔记

### 🎁 Phase 1 收获

| 收获 | 说明 |
|------|------|
| **深度理解** | 不再是 "会用 agent"，而是 "能造 agent" |
| **pi-mono 源码熟悉度** | 为后续扩展打下基础 |
| **Tool 开发能力** | 能快速为任何 agent 开发自定义工具 |
| **技术博客素材** | "从零手写 Agent" 系列文章 |

---

## ═══════════════════════════════════════════

## Phase 2: Architecture 架构模式（Week 3-4）

### 🎯 阶段目标

掌握 **Multi-Agent 编排** 和 **Agent 角色设计**，从单 Agent 进化到 Agent 团队

### 📚 Week 3: Multi-Agent 编排

#### Day 11-13: oh-my-claudecode — 多 Agent 协作

- [ ] Clone [Yeachan-Heo/oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode)
- [ ] **阅读架构文档**：理解 Teams-first 设计理念
- [ ] **源码分析**（TypeScript 同生态，可直接对照）
  - [ ] Agent 定义格式：每个 agent 的 role / tools / constraints
  - [ ] 编排层：如何分配任务给不同 agent
  - [ ] 通信协议：agent 之间如何传递信息和中间结果
  - [ ] 冲突解决：多个 agent 修改同一文件时的策略
  - [ ] 聚合层：如何将多个 agent 的输出合并为最终结果
- [ ] **对比**: oh-my-claudecode vs pi-mono 的 agent 抽象差异
- [ ] **学习笔记** → `~/2026/Learning/multi-agent-orchestration.md`

#### Day 14-15: agency-agents — Agent 角色定义

- [ ] Clone [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents)
- [ ] **分析 5 个核心角色**的定义方式：
  - [ ] Frontend Wizard — 前端开发专家
  - [ ] Code Reviewer — 代码审查员
  - [ ] Research Agent — 研究调查员
  - [ ] Project Manager — 项目管理者
  - [ ] QA Tester — 测试工程师
- [ ] **提取模式**：每个角色的结构
  - [ ] System Prompt 模板
  - [ ] 可用工具集
  - [ ] 输出格式规范
  - [ ] 交付物定义
  - [ ] 人格特征（如何影响行为）
- [ ] **学习笔记** → `~/2026/Learning/agent-role-design.md`

### 🔧 Week 4: 实践 — 构建 Multi-Agent 系统

#### Day 16-20: 基于 pi-mono 的 Agent Team

- [ ] **设计**: 定义一个 3-agent 协作团队

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Researcher  │────→│   Coder     │────→│  Reviewer   │
│  调研 + 方案  │     │  编码实现    │     │  审查 + 测试  │
└─────────────┘     └─────────────┘     └─────────────┘
       ↑                                       │
       └───────────── 反馈循环 ────────────────┘
```

- [ ] **实现 Orchestrator**: 基于 pi-agent-core 构建编排层
  - [ ] 任务分解器：将用户请求拆分为子任务
  - [ ] Agent 路由器：根据子任务类型分配给对应 agent
  - [ ] 结果聚合器：收集各 agent 输出并合成
  - [ ] 反馈循环：Reviewer 的修改建议回传给 Coder
- [ ] **实现 3 个 Agent 角色**:
  - [ ] `ResearcherAgent` — tools: web_search, read_docs, summarize
  - [ ] `CoderAgent` — tools: file_read, file_write, bash_exec, test_run
  - [ ] `ReviewerAgent` — tools: diff_review, lint_check, test_run
- [ ] **集成 pi-mom**: 通过 Slack 触发多 Agent 协作任务
- [ ] **端到端测试**: 给出一个 feature request，验证 3 agent 协作完成
- [ ] **代码提交** → `~/Projects/pi-agent-team/`

### ✅ Phase 2 检查点

- [ ] 能画出 multi-agent 系统的架构图并解释每个组件
- [ ] 能解释 agent 编排的 3 种模式（pipeline / fan-out / loop）
- [ ] 3-agent 团队能端到端完成一个简单 feature 开发
- [ ] 通过 pi-mom (Slack) 能触发并监控多 agent 任务
- [ ] 产出 2 篇学习笔记

### 🎁 Phase 2 收获

| 收获 | 说明 |
|------|------|
| **系统设计能力** | 从单体到分布式 agent 的架构思维 |
| **编排模式** | 掌握 pipeline / fan-out / feedback loop 三种核心模式 |
| **角色设计方法论** | 能为任何领域设计专业 agent 角色 |
| **可展示项目** | "AI Agent Team" — 多 agent 协作开发系统 |
| **Slack 集成** | 通过 pi-mom 实现 ChatOps 风格的 agent 调度 |

---

## ═══════════════════════════════════════════

## Phase 3: Advanced 高级能力（Week 5-6）

### 🎯 阶段目标

构建 **自进化 + 长周期任务** 能力，让 Agent 从 "执行者" 变成 "自主学习者"

### 📚 Week 5: 自进化 + Memory

#### Day 21-23: hermes-agent — Agent 自进化

- [ ] Clone [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent)
- [ ] **源码分析**:
  - [ ] **Skill Learning Loop**: agent 如何从交互中提取可复用的 skill
  - [ ] **Experience Replay**: 如何存储和检索历史经验
  - [ ] **Self-Evaluation**: agent 如何评估自己的表现并改进
  - [ ] **Knowledge Graph**: 经验知识的结构化存储
  - [ ] **Curriculum Learning**: 从简单任务逐步到复杂任务的策略
- [ ] **关键问题思考**:
  - 什么样的经验值得记忆？如何避免 "记忆污染"？
  - 如何在 skill 泛化和 task-specific 之间平衡？
  - 自进化的终止条件是什么？
- [ ] **学习笔记** → `~/2026/Learning/self-evolving-agent.md`

#### Day 24-25: memvid + agent-browser — Memory & Tools

- [ ] **memvid 集成**:
  - [ ] 理解 single-file memory 的存储格式
  - [ ] 实现 pi-agent-core 的 MemoryProvider 接口
  - [ ] 测试：跨会话的信息回忆准确率
- [ ] **agent-browser 集成**:
  - [ ] 封装为 pi-agent-core 标准 tool
  - [ ] 实现 `browse(url)`, `click(selector)`, `extract(selector)`, `screenshot()` 4 个 action
  - [ ] 测试：web research 任务的端到端执行

### 🔧 Week 6: 长周期任务 + 最终产品

#### Day 26-28: deer-flow — Long-Horizon 编排

- [ ] Clone [bytedance/deer-flow](https://github.com/bytedance/deer-flow)
- [ ] **源码分析**:
  - [ ] **Task Decomposition**: 如何将大任务拆解为 DAG
  - [ ] **Sandbox Management**: 每个子任务的隔离执行环境
  - [ ] **Checkpoint & Resume**: 长任务的中断恢复机制
  - [ ] **Message Gateway**: 子 agent 之间的异步通信
  - [ ] **Progress Tracking**: 任务进度的可视化和报告
- [ ] **关键问题思考**:
  - 如何预估长任务的总时间和 token 消耗？
  - 子任务失败时的回滚策略？
  - 如何让用户对小时级任务保持信心？
- [ ] **学习笔记** → `~/2026/Learning/long-horizon-agent.md`

#### Day 29-30: shannon — Autonomous Loop（选修）

- [ ] 分析 [KeygraphHQ/shannon](https://github.com/KeygraphHQ/shannon) 的自主循环
  - [ ] 目标设定 → 环境感知 → 计划制定 → 执行 → 评估 → 调整
  - [ ] 如何在没有人类干预的情况下决定 "下一步做什么"
- [ ] 提取 autonomous loop 的通用模式

#### Day 31-35: 最终实践 — 自进化长任务 Agent

- [ ] **构建最终产品**: `pi-super-agent` — 基于 pi-mono 的自进化 Agent

**核心特性**:

```
┌───────────────────────────────────────────────┐
│                pi-super-agent                  │
├───────────────────────────────────────────────┤
│                                               │
│  ┌─────────┐  ┌──────────┐  ┌─────────────┐ │
│  │ Memory  │  │ Skill    │  │ Task        │ │
│  │ Layer   │  │ Library  │  │ Planner     │ │
│  │(memvid) │  │(hermes)  │  │(deer-flow)  │ │
│  └────┬────┘  └────┬─────┘  └──────┬──────┘ │
│       │            │               │         │
│  ┌────▼────────────▼───────────────▼──────┐  │
│  │         pi-agent-core (编排层)          │  │
│  └────┬────────────┬───────────────┬──────┘  │
│       │            │               │         │
│  ┌────▼────┐ ┌─────▼─────┐ ┌──────▼──────┐ │
│  │Researcher│ │  Coder    │ │  Reviewer   │ │
│  │  Agent   │ │  Agent    │ │  Agent      │ │
│  └─────────┘ └───────────┘ └─────────────┘  │
│       │            │               │         │
│  ┌────▼────────────▼───────────────▼──────┐  │
│  │            Tool Layer                   │  │
│  │  browser | bash | files | git | web    │  │
│  └────────────────────────────────────────┘  │
│                                               │
│  ┌────────────────────────────────────────┐  │
│  │         pi-ai (统一 LLM API)           │  │
│  │  OpenAI | Anthropic | Google | vLLM   │  │
│  └────────────────────────────────────────┘  │
└───────────────────────────────────────────────┘
```

- [ ] **实现清单**:
  - [ ] Memory Layer: 基于 memvid 的跨会话记忆
  - [ ] Skill Library: 从成功任务中自动提取 reusable skill
  - [ ] Task Planner: 将复杂需求分解为 DAG 并调度执行
  - [ ] Progress Dashboard: Web UI 展示任务进度（基于 pi-web-ui）
  - [ ] Slack Integration: 通过 pi-mom 接收任务和推送进度
- [ ] **端到端测试场景**:
  - [ ] 场景 1: "研究 X 技术趋势并写一篇分析报告" (1-2 小时)
  - [ ] 场景 2: "为项目 Y 添加 feature Z，包括测试" (30 分钟)
  - [ ] 场景 3: "每天自动汇总 GitHub Trending 并生成洞察" (定时任务)
- [ ] **代码提交** → `~/Projects/pi-super-agent/`

### ✅ Phase 3 检查点

- [ ] 能解释 self-evolving agent 的 3 个核心组件
- [ ] memvid memory 集成通过跨会话回忆测试
- [ ] agent-browser tool 能完成 web research 任务
- [ ] pi-super-agent 能端到端完成 3 个测试场景
- [ ] 产出 2 篇学习笔记

### 🎁 Phase 3 收获

| 收获 | 说明 |
|------|------|
| **自进化架构** | 理解 agent 如何从经验中学习并持续改进 |
| **长任务编排** | 掌握 DAG 分解、checkpoint/resume、异步通信 |
| **Memory 工程** | 从 context window 到持久化记忆的完整方案 |
| **可发布产品** | pi-super-agent — 一个真正可用的 AI Agent 系统 |
| **开源贡献** | 可贡献 tool/plugin 回 pi-mono 社区 |

---

## ═══════════════════════════════════════════

## 📊 总体收益分析

### 技能成长矩阵

| 维度 | Phase 1 后 | Phase 2 后 | Phase 3 后 |
|------|-----------|-----------|-----------|
| Agent 原理 | ⬛⬛⬛⬛⬜ | ⬛⬛⬛⬛⬛ | ⬛⬛⬛⬛⬛ |
| Tool 开发 | ⬛⬛⬛⬜⬜ | ⬛⬛⬛⬛⬜ | ⬛⬛⬛⬛⬛ |
| 多 Agent 编排 | ⬜⬜⬜⬜⬜ | ⬛⬛⬛⬛⬜ | ⬛⬛⬛⬛⬛ |
| Memory 系统 | ⬜⬜⬜⬜⬜ | ⬛⬜⬜⬜⬜ | ⬛⬛⬛⬛⬜ |
| 系统架构 | ⬛⬛⬜⬜⬜ | ⬛⬛⬛⬛⬜ | ⬛⬛⬛⬛⬛ |
| pi-mono 精通度 | ⬛⬛⬛⬜⬜ | ⬛⬛⬛⬛⬜ | ⬛⬛⬛⬛⬛ |

### 产出物清单

| 类别 | 产出 | 价值 |
|------|------|------|
| 📝 笔记 | 6 篇深度学习笔记 | 个人知识库，可转化为博客 |
| 🛠️ 工具 | 3 个 pi-mono 自定义 tool | 提升日常开发效率 |
| 🤖 系统 | 3-agent 协作团队 | 自动化开发流程 |
| 🚀 产品 | pi-super-agent 自进化 Agent | 可开源发布 |
| 💬 集成 | Slack ChatOps 集成 | 团队协作工具 |
| 📊 仪表板 | Web UI 任务监控 | 可视化 agent 运行状态 |

### 长期价值

> [!success] 对个人
> - **就业竞争力**: Agent 工程是 2026 最热岗位之一
> - **开源影响力**: pi-mono 生态贡献者身份
> - **复利效应**: 每天使用自建 agent 系统提升效率
> - **技术深度**: 从 "使用者" 到 "构建者" 的跨越

> [!success] 对他人
> - **开源工具**: 自定义 tool 和 agent 角色可分享给社区
> - **教程价值**: 学习笔记可帮助其他人少走弯路
> - **方法论**: 三阶段学习路线本身就是一个可复用的模板

---

## 📋 每日执行模板

每天开始时：
- [ ] 阅读今日任务清单
- [ ] 设定 2-3 个具体目标
- [ ] 记录时间投入

每天结束时：
- [ ] 更新本文件的完成状态
- [ ] 写 3-5 句今日学到的关键点到 `~/2026/Daily/YYYY-MM-DD.md`
- [ ] 如有代码产出，commit 到对应项目目录

每阶段结束时：
- [ ] 完成检查点自评
- [ ] 写一篇阶段总结
- [ ] 评估是否需要调整下阶段计划

---

## 🔗 相关链接

- [[2026-04-06]] — Agent 学习 Top 10 筛选
- `~/2026/Daily/GitHub-Trending/` — Trending 数据源
- `~/2026/Learning/` — 学习笔记目录
- `~/Projects/` — 实践项目目录
