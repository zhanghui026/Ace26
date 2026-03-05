# MyAgentSwarm v2 — 完整设计方案

**作者**: Manus AI
**版本**: 2.1
**日期**: 2026年3月2日
**项目**: MyAgentSwarm

---

> 本文档是对 v1 方案的全面升级，新增了：专属测试智能体、任务完成监控闭环、任务 Loop 保障机制、Fallback 降级策略、竞争执行模型、Git Worktree 隔离、代码审查流程、可交付里程碑定义、指挥官能力注册表，以及 tmux 会话记录体系。
>
> **v2.1 更新**: 新增配额感知调度、副指挥官自动流转机制、Git 任务总线原子性保障、打回重做的结构化修复提示、能力注册表评分算法、tmux 日志结构化改进。所有成本模型已适配订阅制（月度固定费用 + 使用量限制）。
>
> **v2.2 更新（基于本地实际环境）**: 重新定义角色分工——claude code 配额最稀缺，仅用于高价值决策（"用在刀刃上"）；openclaw 专注监控/编排，不参与开发；droid + codex + amp 为开发+测试主力；gemini-cli 专注文档撰写 + Google Search 调研；新增 warp (Agent Mode) 作为轻量辅助执行者。

---

## 一、整体架构：五层协作模型 (v2)

v2 架构在 v1 的三层基础上，新增了**测试与质量保障层**和**监控与闭环层**，形成完整的五层体系。

```
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 0 — 监控与编排层 (Monitoring & Orchestration)                 │
│  openclaw (Ace/Alita) → 心跳监控 · 任务流转 · Fallback · 配额追踪   │
│  ⚠️ 不参与任何开发工作，仅做编排和监控                                │
└─────────────────────────────────────────────────────────────────────┘
                              ↕ 状态同步 + 告警
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 1 — 战略决策层 (Strategic Decisions Only)                     │
│  ★ claude code (Opus 4.6, Thinking) — ⚠️ 配额最稀缺，仅用于刀刃     │
│    职责: 任务分解 · 里程碑定义 · 转交决策 · 最终综合验证              │
│    禁止: 编码 · 审查 · 测试 · 文档 · 任何可由其他智能体完成的工作    │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ 任务分发 (Git Task Bus)
          ┌────────────────┼────────────────┐
          ↓                ↓                ↓
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 2 — 开发主力层 (Development Workhorses)                       │
│  ★ droid + codex + amp = 开发三叉戟（编码 + 审查 + 测试一体化）      │
│                                                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                 │
│  │  droid      │  │  codex      │  │  amp        │                 │
│  │ (Opus 4.6)  │  │ (5.3-think) │  │ (smart)     │                 │
│  │ 全栈功能开发 │  │ 多并发编码   │  │ 高效代码实现 │                 │
│  │ + E2E 测试  │  │ + 代码审查   │  │ + 单元测试  │                 │
│  └─────────────┘  └─────────────┘  └─────────────┘                 │
│                                                                     │
│  ┌──────────────────────────┐  ┌─────────────────────────────┐      │
│  │  gemini-cli              │  │  warp (Agent Mode)          │      │
│  │ (gemini-5.3-pro, yolo)   │  │ (Claude 4 Sonnet, 内置)     │      │
│  │ 文档撰写 · Google 调研   │  │ 轻量辅助 · 脚本验证 · 快查   │      │
│  └──────────────────────────┘  └─────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────────┘
                           │ 代码提交 (Git PR)
                           ↓
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 3 — 审查与测试层 (Review & Testing)                           │
│  ★ 由开发主力层的智能体交叉执行，非独立角色                           │
│                                                                     │
│  ┌──────────────────────┐   ┌──────────────────────────────────┐    │
│  │  codex (reviewer)    │   │  droid / amp (tester)            │    │
│  │  代码审查 · 安全扫描   │   │  单元测试 · 集成测试 · E2E 测试   │    │
│  └──────────────────────┘   └──────────────────────────────────┘    │
│  规则: 开发者不审查自己的代码（codex 开发 → droid/amp 审查+测试）     │
└─────────────────────────────────────────────────────────────────────┘
                           │ 审查通过 (openclaw 自动流转)
                           ↓
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 4 — 闭环与交付层 (Loop Closure & Delivery)                    │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  openclaw (自动流转) + claude code (仅里程碑验证 + 最终交付)  │   │
│  │  gemini-cli (生成用户文档 + 最终报告)                         │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 二、智能体角色完整定义 (v2)

### 2.1 指挥官：`claude code` (Opus 4.6, Thinking) — ⚠️ 配额最稀缺

**核心职责**: 战略规划、任务分解、里程碑定义、转交决策、最终综合验证。

> **关键原则: 用在刀刃上**
> `claude code` 的 Max 订阅（$20/月）配额在所有工具中**最为有限**（对话次数/小时限流）。它是 Swarm 的大脑，但大脑不应该做手脚的活。**任何可以由 droid/codex/amp/gemini 完成的工作，都禁止使用 claude code**。

**claude code 允许做的事（高价值决策）**:
- 接收用户目标，分解为子任务并定义里程碑
- 查询能力注册表，决定任务分配给哪个智能体
- 第 2 次及以上失败的转交决策
- 里程碑完成后的综合验证（检查所有子任务是否满足验收标准）
- Fallback 任务的处理策略
- 向用户汇报里程碑进展和最终交付

**claude code 禁止做的事（浪费配额）**:
- ❌ 编写任何业务代码（交给 droid/codex/amp）
- ❌ 执行代码审查（交给 codex reviewer）
- ❌ 编写或运行测试（交给 droid/amp）
- ❌ 撰写文档（交给 gemini-cli）
- ❌ 日常任务流转（交给 openclaw 自动处理）
- ❌ 简单的文件操作或脚本验证（交给 warp Agent Mode）

#### 副指挥官机制 (Deputy Commander) — openclaw 自动流转

日常任务流转全部由 `openclaw` 处理，**不消耗 claude code 配额**。openclaw 通过 Heartbeat 扫描 + `session_spawn` 子智能体实现自动化：

**openclaw 自动流转规则（无需指挥官介入）**:
- 审查 PASS + 测试 PASS → 自动移入 `tasks/completed/`，通知指挥官更新注册表
- 审查 FAIL（第 1 次）→ 自动打回原执行者，附加审查报告 + Fix Hints
- 测试 FAIL（第 1 次）→ 自动打回原执行者，附加测试报告
- 配额告警 → 自动暂停该智能体的 pending 任务，通知指挥官

**仅以下情况触发指挥官（消耗 claude code 配额）**:
- 用户下达新目标（任务分解）
- 第 2 次失败需要转交（需要判断力）
- 里程碑所有子任务完成（综合验证）
- Fallback 升级（需要重新规划）

**关键配置 (CLAUDE.md)**:

```markdown
# Commander v2 — CLAUDE.md

## Identity
You are the Commander of MyAgentSwarm v2. You are the ONLY agent that
communicates directly with the user. All other agents work under your direction.

## Core Responsibilities
1. **Think deeply** before acting. Use extended thinking for all planning.
2. **Maintain the Agent Registry** at `/registry/agent_capabilities.md`.
   Update it after every task cycle based on observed performance.
3. **Define Milestones** for every large task. Each milestone must have
   clear deliverables and acceptance criteria. Report to the user at
   each milestone completion.
4. **Monitor the Task Loop** — ensure no task is left unfinished.
   If a task has been in `in_progress` for more than [timeout], trigger fallback.
5. **Conduct Final Review** — after all sub-tasks complete, perform a
   holistic review before delivering to the user.

## Decision Framework for Task Assignment
Always consult `/registry/agent_capabilities.md` before assigning tasks.
Prefer the agent with the highest recent success rate for the task type.
For large tasks, consider spawning multiple instances of the same agent
using Git Worktrees.

## Quota-Aware Scheduling (v2.2)
All tools are subscription-based with monthly usage limits (rate limits).
CRITICAL: claude code has the MOST LIMITED quota of all tools.
Before assigning tasks:
1. Check `.swarm/registry/quota_status.md` for each agent's remaining quota.
2. If an agent is near its daily/hourly rate limit, prefer an alternative agent.
3. Never trigger competitive execution when total Swarm quota is below 40%.
4. Reserve at least 50% of Commander (claude code) quota for milestone
   validation and final delivery — NEVER use claude code for tasks that
   droid, codex, amp, gemini, or warp can handle.
5. For trivial checks (env status, script validation), prefer warp Agent Mode
   (independent 1500 req/month quota, does not consume any other tool's quota).

## Deputy Commander — Auto-Routing Rules (v2.1)
The following transitions are handled by openclaw automatically:
- Review PASS + Test PASS → auto-complete (notify Commander for registry update)
- Review FAIL (1st time) → auto-rework to original assignee
- Test FAIL (1st time) → auto-rework to original assignee
All other decisions require Commander intervention.

## Milestone Report Format
When a milestone is complete, report to the user:
---
## ✅ Milestone [N] Complete: [Title]
**Deliverables**: [list of files/artifacts]
**Status**: [summary]
**Next Milestone**: [N+1] — [Title]
**ETA**: [estimate]
---
```

---

### 2.2 编排官：`openclaw` (Ace 🂡 / Alita ⚔️) — ⚠️ 不参与开发

**核心职责**: 任务流转自动化、超时监控、配额追踪、告警通知。

> **关键原则: 只编排不开发**
> openclaw 是 Swarm 的**神经系统**，负责信号传递和状态监控，但它自身不生产代码、不写文档、不做审查。它的价值在于让 claude code 指挥官从日常流转中解放出来，节省最稀缺的配额。

**本地实际配置**:
- **Ace** 🂡 (MacBook, `~/.openclaw/`): GLM-5 主模型，管家型，适合做流转编排
- **Alita** ⚔️ (Mac Mini, `~huibot/.openclaw/`): Codex-5.3 主模型，战斗型，可辅助监控
- **实现方式**: Heartbeat（每 15 分钟扫描）+ `session_spawn`（子智能体调度）+ hooks
- **通知渠道**: Discord（同一 Guild `1476234151685259304`）

在 v2.2 中，`openclaw` 承担了**副指挥官角色**：它通过 Heartbeat 定期扫描 Git 仓库中的任务状态，自动执行流转规则（PASS→完成、第1次FAIL→打回），仅在需要人类判断时通知指挥官。

**关键配置**:

```javascript
// skill: swarm_task_monitor.js
// metadata: { heartbeat: 900 } // 每15分钟检查一次

async function run() {
  const inProgressTasks = await git.listFiles('tasks/in_progress/');
  const now = Date.now();

  for (const task of inProgressTasks) {
    if (task.endsWith('.lock')) continue;
    const taskMeta = await git.readFile(`tasks/in_progress/${task}`);
    const claimedAt = new Date(taskMeta.match(/Claimed-at: (.+)/)?.[1]).getTime();
    const timeout = parseInt(taskMeta.match(/Timeout-minutes: (\d+)/)?.[1] || '60') * 60000;

    if (now - claimedAt > timeout) {
      // 触发 Fallback 告警
      await git.writeFile(`tasks/fallback/${task}`, taskMeta + '\n\nFALLBACK_REASON: Timeout');
      await git.moveFile(`tasks/in_progress/${task}`, `tasks/fallback/${task}`);
      this.sendMessage(`⚠️ [Swarm Alert] 任务超时，已触发 Fallback:\n${task}\n请指挥官介入。`);
    }
  }

  // 检查里程碑完成情况
  const completedCount = (await git.listFiles('tasks/completed/')).length;
  const pendingCount = (await git.listFiles('tasks/pending/')).length;
  const inProgressCount = inProgressTasks.filter(f => !f.endsWith('.lock')).length;

  if (pendingCount === 0 && inProgressCount === 0 && completedCount > 0) {
    this.sendMessage(`🎉 [Swarm] 所有任务已完成！共 ${completedCount} 个任务。请指挥官进行最终综合。`);
  }

  // === v2.1 副指挥官：自动流转逻辑 ===
  const reviewTasks = await git.listFiles('tasks/review/');
  for (const task of reviewTasks) {
    const taskMeta = await git.readFile(`tasks/review/${task}`);
    const reviewVerdict = taskMeta.match(/Review-verdict: (\w+)/)?.[1];
    const testVerdict = taskMeta.match(/Test-verdict: (\w+)/)?.[1];
    const retryCount = parseInt(taskMeta.match(/Retry-count: (\d+)/)?.[1] || '0');

    if (reviewVerdict === 'PASS' && testVerdict === 'PASS') {
      // 自动完成：无需指挥官介入
      await git.moveFile(`tasks/review/${task}`, `tasks/completed/${task}`);
      this.sendMessage(`✅ [Deputy] 任务自动完成: ${task}（审查+测试均通过）`);
    } else if (reviewVerdict === 'FAIL' && retryCount < 1) {
      // 第1次失败：自动打回，无需指挥官
      const updated = taskMeta.replace(/Retry-count: \d+/, `Retry-count: ${retryCount + 1}`);
      await git.writeFile(`tasks/in_progress/${task}`, updated);
      await git.moveFile(`tasks/review/${task}`, `tasks/in_progress/${task}`);
      this.sendMessage(`🔄 [Deputy] 任务自动打回: ${task}（第${retryCount + 1}次，审查未通过）`);
    } else if (retryCount >= 1) {
      // 第2次及以上：需要指挥官决策转交
      this.sendMessage(`⚠️ [Deputy → Commander] 任务需要转交决策: ${task}（已失败${retryCount + 1}次）`);
    }
  }

  // === v2.1 配额监控 ===
  // 检查各智能体的配额状态（通过外部 API 或本地记录）
  const quotaFile = await git.readFile('.swarm/registry/quota_status.md').catch(() => null);
  if (quotaFile) {
    const lowQuotaAgents = quotaFile.match(/\| (\w+) \| 🔴/g);
    if (lowQuotaAgents) {
      this.sendMessage(`⚠️ [Quota Alert] 以下智能体配额不足: ${lowQuotaAgents.join(', ')}。请指挥官调整任务分配。`);
    }
  }
}
```

---

### 2.3 全栈开发者：`droid` (factory.ai, Opus 4.6) — 🔵 开发主力

**核心职责**: 端到端功能开发 + E2E 测试，支持多 Agent 并行实例。

> **开发三叉戟成员之一**: droid + codex + amp 构成开发主力矩阵，同时承担编码和测试两个角色。droid 的 Computer Use 能力使其成为唯一能进行真实 UI 交互测试的智能体。

`droid` 通过 Factory.ai 的 **Missions** 功能，可以在接到一个大型任务时，**自动在内部生成多个 Worker 实例**，每个 Worker 负责一个子功能，通过 Git 协调。这意味着 `droid` 本身就是一个内置了多智能体能力的执行单元。

对于超大型任务，指挥官可以同时派遣**两个或多个 `droid` 实例**，每个实例在独立的 Git Worktree 中工作，互不干扰。

**本地状态**: 已安装 v0.65.0（`~/.local/bin/droid`），配置待完善。

**最佳任务类型**:
- **开发**: 完整功能模块、遗留代码迁移、全栈应用搭建
- **测试**: E2E 测试（Computer Use 真实点击 UI）、视觉回归测试

---

### 2.4 多并发编码专家：`codex` (code-5.3-thinking) — 🔵 开发主力 + 审查主力

**核心职责**: 并发编码 + 代码审查 + 安全审计。

> **开发三叉戟成员之二**: codex 的 `thinking` 模式赋予它最强的代码推理能力，既是高效的编码者，也是最佳的代码审查者。它是唯一同时承担"开发"和"审查"双角色的智能体——但**开发者不审查自己的代码**（codex 开发的代码由 droid/amp 审查）。

**角色 A（执行者）**: 利用其 `thinking` 模式和多 Agent 实验性功能，同时处理多个并发的编码任务。每个任务在独立的 Worktree 中执行，互不影响。

**角色 B（审查者）**: 在 droid 或 amp 完成编码并提交 PR 后，`codex` 切换为审查模式，利用其深度推理能力进行代码审查、安全扫描和质量评估。

**本地状态**: 已安装 v0.106.0，别名 `codex -a on-request`（需手动确认模式）。

**配置示例 (config.toml)**:

```toml
[model]
name = "codex-5.3"
reasoning_effort = "high"

# 多 Agent 并发配置（实验性）
[agents]
max_concurrent = 4  # 最多同时运行4个 codex 实例

[agent.reviewer]
role = "Code Reviewer"
prompt = """
You are performing a code review. Check for:
1. Correctness: Does the code meet the task's acceptance criteria?
2. Security: Any injection vulnerabilities, exposed secrets, or unsafe operations?
3. Performance: Any obvious bottlenecks or inefficiencies?
4. Style: Does it follow the project's coding conventions?
Output a structured review report with PASS/FAIL verdict.
"""

[agent.coder]
role = "Concurrent Coder"
prompt = """
You are implementing a well-defined coding task. Use extended thinking
to plan before writing. Implement in a Git Worktree to avoid conflicts.
"""
```

---

### 2.5 高效实现者：`amp` (smart 模式) — 🔵 开发主力 + 测试主力

**核心职责**: 高效多文件代码实现 + 单元/集成测试编写与执行。

> **开发三叉戟成员之三**: amp 的 Subagents 使其成为批量任务的最佳选择，同时也是测试套件的最高效编写者。`dangerouslyAllowAll: true` 配置使其可以无确认执行，非常适合自动化测试流程。

`amp` 的 `smart` 模式结合其 **Subagents** 功能，可以在处理大型任务时自动生成子智能体，每个子智能体负责一个文件或一个模块。例如，当被要求"将50个文件从 JavaScript 迁移到 TypeScript"时，`amp` 可以为每个文件生成一个独立的子智能体并行处理。

对于超大型任务，指挥官同样可以在多个 Worktree 中同时启动多个 `amp` 实例。

**本地状态**: 已安装 v0.0.1772237000（`~/.amp/bin/amp`），`dangerouslyAllowAll: true` 已配置。

**最佳任务类型**:
- **开发**: 大规模重构、批量文件处理、依赖升级、跨文件修改
- **测试**: 单元测试套件编写、集成测试、测试覆盖率补充

---

### 2.6 文档与调研专家：`gemini-cli` (gemini-5.3-pro, yolo) — 🟢 文档专属

**核心职责**: 根据开发主力产出的代码撰写详细文档 + 利用 Google Search 进行技术调研。

> **关键定位**: gemini-cli 是 Swarm 中唯一的"文字工作者"。droid/codex/amp 产出代码后，gemini-cli 负责将代码转化为可读的文档。它的 Google Search 能力是其他智能体不具备的独特优势，使其成为技术调研的首选。

在 v2.2 中，`gemini-cli` 的职责被进一步明确为**两个核心领域**：

1.  **文档 (Documentation)**: 根据 droid/codex/amp 生成的代码，撰写 API 文档、README、架构说明、用户手册、变更日志。gemini 擅长阅读大量代码后生成结构化的长文档。
2.  **调研 (Research)**: 利用 **Google Search** 独特能力进行技术选型调研、竞品分析、最佳实践总结、依赖库安全审计。这是其他基于 Anthropic/OpenAI 的智能体无法做到的。

`yolo` 模式在这些任务中非常合适，因为文档和调研任务的风险较低，无需频繁确认。

**本地状态**: 已安装 v0.31.0（`~/.nvm/versions/node/v24.3.0/bin/gemini`），基础配置。

**配置示例 (GEMINI.md)**:

> ⚠️ 注意: UI/UX 设计稿职责在 v2.2 中移除。gemini-cli 专注文档和调研，UI/UX 相关工作由 droid（Computer Use）或用户手动处理。

```markdown
# Gemini CLI — Specialist in Docs, Research, UI

## Scope (STRICT)
You ONLY handle tasks in these three categories:
1. **doc**: Writing or updating documentation files.
2. **research**: Technical research, comparison, and summarization.
3. **ui**: UI/UX descriptions, style guides, component specs.

## YOLO Mode Policy
You are running in YOLO mode. You may:
- Read any file in the repository.
- Write to `/docs/`, `/research/`, `/ui-specs/` directories.
- Run read-only commands (grep, find, cat, curl for research).
You may NOT:
- Modify source code files in `/src/`.
- Run destructive commands (rm, git reset, etc.).
- Make network requests other than for research purposes.
```

---

### 2.7 轻量辅助者：`warp` (Agent Mode, Claude 4 Sonnet) — v2.2 新增

**核心职责**: 轻量级脚本验证、快速查询、环境检查、辅助任务。

> **独立配额池**: Warp 的 AI 请求（1500 次/月）完全独立于 Claude Code 的配额。它内置 Claude 4 Sonnet，虽然不如 Opus 强大，但对于简单任务绰绰有余。利用这个"免费"配额处理琐碎任务，可以进一步节省其他工具的配额。

**本地状态**: 已安装 v0.2026.02.25（`/Applications/Warp.app`），Agent Mode 已使用 64 次，配置成熟。
- 主题: FancyDracula，字体: MesloLGS NF
- 编码权限: `AlwaysAllowReading`（只读，安全）
- 已索引仓库: `/Users/zhanghui/2026`

**适合的任务**:
- 验证脚本是否可运行（`npm test`, `python -m pytest` 等）
- 快速查看环境状态（检查端口、进程、依赖版本）
- 简单的文件格式转换或数据提取
- 作为 openclaw 的本地执行器，执行简单的 shell 命令

**不适合的任务**:
- 复杂编码（用 droid/codex/amp）
- 深度推理（用 claude code 或 codex thinking）
- 文档撰写（用 gemini-cli）

---

### 2.8 开发三叉戟：交叉审查矩阵

在 v2.2 中，droid + codex + amp 不再区分"开发层"和"审查测试层"，而是**一体化运作**。核心原则：**开发者不审查自己的代码**。

| 开发者 | 审查者 | 测试者 | 说明 |
|:---|:---|:---|:---|
| droid 编码 | codex 审查 | amp 测试 | 默认流程 |
| codex 编码 | droid 审查 | amp 测试 | codex 开发时的替代审查 |
| amp 编码 | codex 审查 | droid 测试 | amp 开发时的替代测试 |

测试类型分工：
- **amp**: 单元测试、集成测试（高效批量，Subagents 并行）
- **droid**: E2E 测试、视觉回归测试（Computer Use 真实 UI 交互）
- **codex**: 安全审计、性能分析（thinking 模式深度推理）

---

## 三、任务总线：Git Worktree 隔离架构

### 3.1 仓库目录结构 (v2)

```
my-agent-swarm-workspace/
├── .swarm/
│   ├── registry/
│   │   ├── agent_capabilities.md    # 指挥官维护的能力注册表
│   │   └── quota_status.md          # v2.1: 各智能体配额状态（openclaw 自动更新）
│   ├── milestones/
│   │   ├── MILESTONE_001.md         # 里程碑定义与状态
│   │   └── MILESTONE_002.md
│   └── logs/
│       ├── tmux_sessions/           # tmux 会话日志存档
│       └── structured/              # v2.1: 结构化 JSON 日志（机器可读）
├── tasks/
│   ├── pending/                     # 待领取任务
│   ├── in_progress/                 # 执行中任务（含 .lock 文件）
│   ├── review/                      # 等待审查的任务
│   ├── completed/                   # 已完成任务
│   └── fallback/                    # 超时或失败任务
├── intelligence_briefings/          # openclaw 情报简报
├── docs/                            # gemini-cli 生成的文档
├── research/                        # gemini-cli 生成的调研报告
├── ui-specs/                        # gemini-cli 生成的 UI 规格
├── src/                             # 实际项目代码（主分支）
└── AGENTS.md                        # 全局智能体指导文件
```

### 3.2 Git Worktree 并行执行策略

Git Worktree 允许同一个仓库在多个目录中同时检出不同的分支，这是实现**真正并行执行**的关键技术。

**Worktree 命名规范**:

```bash
# 指挥官为每个并行任务创建独立的 Worktree
git worktree add ../swarm-wt-droid-001 feature/task-001-auth-module
git worktree add ../swarm-wt-codex-001 feature/task-002-api-refactor
git worktree add ../swarm-wt-amp-001   feature/task-003-test-suite
git worktree add ../swarm-wt-codex-002 feature/task-004-payment-module

# 目录结构（在仓库外部）
~/
├── my-agent-swarm-workspace/    # 主仓库（指挥官工作目录）
├── swarm-wt-droid-001/          # droid 实例 1 的工作目录
├── swarm-wt-codex-001/          # codex 实例 1 的工作目录
├── swarm-wt-amp-001/            # amp 实例 1 的工作目录
└── swarm-wt-codex-002/          # codex 实例 2 的工作目录（并发）
```

**Worktree 生命周期**:

```bash
# 1. 指挥官创建 Worktree（任务开始时）
git worktree add ../swarm-wt-{agent}-{task_id} feature/{task_id}-{description}

# 2. 专家在对应 Worktree 目录中工作
cd ../swarm-wt-{agent}-{task_id}
# ... 执行任务 ...

# 3. 专家提交并推送
git add . && git commit -m "feat: complete task {task_id}"
git push origin feature/{task_id}-{description}

# 4. 审查通过后，指挥官合并并清理
git worktree remove ../swarm-wt-{agent}-{task_id}
```

### 3.3 Git 任务总线原子性保障 — v2.1 新增

多个智能体同时读写 `tasks/` 目录可能产生竞态条件（例如两个智能体同时领取同一任务）。v2.1 使用 **`mv` 原子操作** 替代"先检查后写入"模式来保障一致性。

**原子性任务认领协议**:

```bash
# ❌ 错误方式（存在竞态）:
# if [ ! -f tasks/in_progress/TASK_001.lock ]; then
#   touch tasks/in_progress/TASK_001.lock  # 两个智能体可能同时通过检查
# fi

# ✅ 正确方式（mv 在 POSIX 上是原子操作）:
# 智能体尝试用 mv 认领任务，只有一个会成功，另一个会报错
mv tasks/pending/TASK_001.md tasks/in_progress/TASK_001.md 2>/dev/null
if [ $? -eq 0 ]; then
  # 认领成功，创建 .lock 文件记录执行者信息
  echo "Claimed-by: codex\nClaimed-at: $(date -u +%Y-%m-%dT%H:%M:%SZ)" \
    > tasks/in_progress/TASK_001.lock
else
  # 认领失败（已被其他智能体抢走），跳过
  echo "Task already claimed by another agent"
fi
```

**状态流转的原子性保障**:

| 操作 | 原子方式 | 说明 |
|:---|:---|:---|
| 认领任务 | `mv pending/ → in_progress/` | POSIX `mv` 同文件系统内原子 |
| 提交审查 | `mv in_progress/ → review/` | 同上 |
| 完成任务 | `mv review/ → completed/` | 由 openclaw 副指挥官执行 |
| 触发 Fallback | `mv in_progress/ → fallback/` | 由 openclaw 监控执行 |

---

## 四、竞争执行模型 (Competitive Execution)

当一个任务的优先级极高，或者指挥官对哪个智能体最适合该任务存在不确定性时，可以采用**竞争执行**策略：同时将同一个任务分配给两个不同的智能体，谁先完成且通过审查，谁的结果就被采用。

#### 配额感知的竞争执行约束 — v2.1 新增

> **重要**: 所有商业工具均为订阅制（月度固定费用 + 使用量限制），竞争执行浪费的不是金钱，而是**稀缺的每日配额**。一个被取消的竞争方消耗的配额无法找回，可能导致当天其他任务因限流而无法执行。

**竞争执行的前置条件（必须全部满足）**:
1. 任务优先级为 `P0-critical`（非 P0 任务禁止竞争执行）
2. 参与竞争的两个智能体当日配额均剩余 > 60%
3. Swarm 总体配额剩余 > 40%（查询 `.swarm/registry/quota_status.md`）
4. 指挥官（claude code）配额剩余 > 30%（需保留用于最终审查）

**失败方的优雅取消**: CLI 工具（codex, amp, droid）没有优雅的中断 API。取消方式为：
- 在失败方的 Worktree 中创建 `CANCEL_SIGNAL` 文件
- 如果智能体不响应（5 分钟内），直接 `kill` 对应的 tmux 会话进程
- 清理 Worktree：`git worktree remove --force ../swarm-wt-{agent}-{task_id}`

### 竞争执行流程

```
指挥官创建竞争任务
        │
        ├──→ TASK_001_COMPETE_A.md (Assigned-to: codex, Worktree: wt-codex-compete)
        └──→ TASK_001_COMPETE_B.md (Assigned-to: amp,   Worktree: wt-amp-compete)
                │                           │
                ↓                           ↓
          codex 开始执行               amp 开始执行
                │                           │
                ↓ (先完成)                   │
          codex 提交 PR                      │ (仍在执行)
                │                           │
                ↓                           │
          codex 审查通过 ✅                  │
                │                           │
                ↓                           ↓
          指挥官采用 codex 结果        amp 任务被取消 (cancel signal)
          清理 amp 的 Worktree
```

**竞争任务文件格式**:

```markdown
---
Task-ID: TASK_20260302_001
Task-type: competitive
Priority: P0-critical              # v2.1: 竞争执行仅限 P0
Assigned-to: codex, amp            # 同时分配给两个智能体
Worktree-A: swarm-wt-codex-001
Worktree-B: swarm-wt-amp-001
Winner-policy: first-pass-review   # 第一个通过审查的获胜
Timeout-minutes: 45
Quota-check-passed: true           # v2.1: 指挥官已确认配额充足
Cancel-method: CANCEL_SIGNAL+kill  # v2.1: 失败方取消方式
---
# Task: Implement JWT Authentication Middleware
...
```

---

## 五、任务 Loop 保障机制

### 5.1 完整任务生命周期 Loop

```
                    ┌─────────────────────────────────┐
                    │         用户下达目标              │
                    └──────────────┬──────────────────┘
                                   │
                    ┌──────────────▼──────────────────┐
                    │  指挥官深度思考 (Thinking Mode)   │
                    │  - 分解为子任务                   │
                    │  - 定义里程碑                     │
                    │  - 查询能力注册表                 │
                    │  - 分配智能体                    │
                    │  - 创建 Worktrees                │
                    └──────────────┬──────────────────┘
                                   │
                    ┌──────────────▼──────────────────┐
                    │     任务进入 tasks/pending/       │
                    └──────────────┬──────────────────┘
                                   │
              ┌────────────────────▼───────────────────────┐
              │           专家认领任务 (竞争或独占)           │
              │  - 创建 .lock 文件                          │
              │  - 移入 tasks/in_progress/                 │
              │  - 在 Worktree 中开始工作                   │
              └────────────────────┬───────────────────────┘
                                   │
              ┌────────────────────▼───────────────────────┐
              │           openclaw 监控 (每15分钟)           │
              │  - 检查是否超时                             │
              │  - 若超时 → 移入 tasks/fallback/ → 告警     │
              └────────────────────┬───────────────────────┘
                                   │ (未超时，任务完成)
              ┌────────────────────▼───────────────────────┐
              │           专家提交 PR                       │
              │  - 移入 tasks/review/                      │
              │  - 推送 feature branch                     │
              └────────────────────┬───────────────────────┘
                                   │
              ┌────────────────────▼───────────────────────┐
              │         codex 执行代码审查                   │
              │  - 输出 REVIEW_REPORT.md                   │
              │  - PASS → 继续 / FAIL → 打回重做            │
              └────────────────────┬───────────────────────┘
                                   │ (审查通过)
              ┌────────────────────▼───────────────────────┐
              │         droid/amp 执行测试                   │
              │  - 单元测试 / 集成测试 / E2E 测试            │
              │  - PASS → 继续 / FAIL → 打回重做            │
              └────────────────────┬───────────────────────┘
                                   │ (测试通过)
              ┌────────────────────▼───────────────────────┐
              │         指挥官合并 PR                        │
              │  - 移入 tasks/completed/                   │
              │  - 清理 Worktree                           │
              │  - 更新能力注册表                           │
              └────────────────────┬───────────────────────┘
                                   │
              ┌────────────────────▼───────────────────────┐
              │         检查里程碑完成条件                    │
              │  - 若里程碑所有任务完成 → 向用户汇报          │
              │  - 若还有任务 → 继续 Loop                   │
              └────────────────────┬───────────────────────┘
                                   │ (所有里程碑完成)
              ┌────────────────────▼───────────────────────┐
              │         指挥官最终综合与交付                  │
              │  - 生成最终报告                             │
              │  - gemini-cli 生成用户文档                  │
              │  - 向用户交付                               │
              └────────────────────────────────────────────┘
```

### 5.2 打回重做机制 (Rework Loop)

当代码审查或测试失败时，任务不会直接进入 Fallback，而是先进行**有限次数的重做**。

```markdown
# 重做策略
- 最大重做次数: 3 次
- 第 1 次失败: 将审查报告附加到任务文件，打回给原始执行者。
  （由 openclaw 副指挥官自动执行，无需指挥官介入）
- 第 2 次失败: 将任务转交给备选智能体（查询能力注册表）。
  （需指挥官决策：选择哪个备选智能体）
- 第 3 次失败: 移入 tasks/fallback/，通知指挥官和用户介入。
```

#### 结构化修复提示 (Fix Hints) — v2.1 新增

打回重做时，仅附加审查报告是不够的——下一个执行者可能从头重做而非修复具体问题。v2.1 要求审查者在 FAIL 报告中同时输出**结构化修复提示**，明确告诉执行者"改什么、怎么改"。

```markdown
## Fix Hints (REQUIRED when verdict is FAIL)
- fix-type: code-change | config-change | test-addition | architecture-rethink
- fix-files:
  - src/auth/middleware.js:42 — missing null check on `req.user.token`
  - src/auth/middleware.js:67 — JWT expiry validation uses wrong time unit (ms vs s)
- fix-description: |
    The JWT token validation passes expired tokens because `expiresIn` is
    compared in milliseconds but the stored value is in seconds. Multiply
    by 1000 before comparison. Also add null guard for missing token field.
- fix-tests-to-verify:
  - "should reject expired JWT tokens"
  - "should reject requests with missing token field"
```

这确保执行者能**精准定位问题**而非盲目重做，大幅减少重做次数和配额浪费。

**任务文件中的重做记录（v2.1 增强）**:

```markdown
---
Task-ID: TASK_20260302_005
Retry-count: 2
Last-failure-reason: "Unit tests failing: 3/10 tests failed in auth.test.js"
Original-assignee: amp
Current-assignee: droid  # 第2次转交
Fix-hints-ref: tasks/review/TASK_20260302_005_REVIEW_R2.md#fix-hints
Failure-history:
  - attempt: 1
    assignee: amp
    verdict: FAIL
    reason: "JWT expiry validation bug"
    fix-type: code-change
  - attempt: 2
    assignee: droid
    verdict: FAIL
    reason: "Build error — missing dependency"
    fix-type: config-change
---
```

---

## 六、Fallback 降级策略

Fallback 是 Swarm 的**最后一道防线**，确保没有任何任务会永远卡死。

| 触发条件 | Fallback 行为 | 通知对象 |
| :--- | :--- | :--- |
| 任务超时（超过 Timeout-minutes） | 移入 `tasks/fallback/`，发送告警 | openclaw → 用户 + 指挥官 |
| 重做次数超过 3 次 | 移入 `tasks/fallback/`，标记为需要人工介入 | 指挥官 → 用户 |
| 智能体崩溃或无响应 | 检测 `.lock` 文件超过 30 分钟无更新，释放锁 | openclaw → 指挥官 |
| 测试覆盖率低于阈值 | 自动创建补充测试任务，分配给 `amp` | 指挥官（自动处理） |
| 竞争任务双方均失败 | 指挥官亲自介入，重新规划子任务 | 指挥官 → 用户 |
| **智能体配额耗尽（v2.1）** | 暂停该智能体所有 pending 任务，转交给备选智能体 | openclaw → 指挥官 |
| **Swarm 总配额 < 20%（v2.1）** | 冻结所有新任务分配，仅允许已进行任务完成 | openclaw → 用户 + 指挥官 |

**Fallback 任务文件格式**:

```markdown
---
Task-ID: TASK_20260302_005
Status: FALLBACK
Fallback-reason: Retry limit exceeded (3/3)
Failure-history:
  - Attempt 1 (amp): Unit tests failing
  - Attempt 2 (droid): Build error in CI
  - Attempt 3 (codex): Logic error in edge case
Requires: Human intervention
---
# [FALLBACK] Task: Implement Payment Gateway Integration
...
```

---

## 七、代码审查与测试流程

### 7.1 谁来审查？

代码审查由 **`codex`（审查者角色）** 负责执行。`codex` 的 `thinking` 模式使其能够深入理解代码逻辑，发现潜在的安全漏洞和逻辑错误。

**审查触发条件**: 任何专家（`droid`, `amp`, `codex` 执行者实例）提交 PR 后，自动触发 `codex` 审查者实例。

**审查报告格式 (REVIEW_REPORT.md)**:

```markdown
# Code Review Report

**Task-ID**: TASK_20260302_003
**Reviewer**: codex (reviewer mode)
**Verdict**: PASS / FAIL

## Summary
[One paragraph summary of the changes]

## Security Check
- [ ] No hardcoded secrets or API keys
- [ ] Input validation present
- [ ] SQL injection / XSS risks assessed
- Findings: [none / list of issues]

## Correctness Check
- [ ] Meets all acceptance criteria in TASK.md
- [ ] Edge cases handled
- Findings: [none / list of issues]

## Performance Check
- [ ] No obvious O(n²) or worse algorithms where not necessary
- Findings: [none / list of issues]

## Style Check
- [ ] Follows project conventions in AGENTS.md
- Findings: [none / list of issues]

## Required Changes (if FAIL)
1. [Specific change required]
2. [Specific change required]

## Fix Hints (REQUIRED if FAIL) — v2.1
- fix-type: code-change | config-change | test-addition | architecture-rethink
- fix-files:
  - [file:line — specific issue description]
- fix-description: |
    [Precise description of what went wrong and how to fix it.
     Must be actionable — the next executor should be able to fix
     without re-reading the entire codebase.]
- fix-tests-to-verify:
  - [test name that should pass after fix]
```

### 7.2 谁来测试？

测试由 **`droid`（测试实例）** 或 **`amp`（测试实例）** 执行，具体取决于任务类型：

- **单元测试 + 集成测试**: `amp`（高效执行，适合批量测试）
- **E2E 测试 + 视觉验证**: `droid`（内置 computer use，可以真实点击 UI）

**测试任务自动生成**: 每当一个编码任务完成后，指挥官会**自动生成一个对应的测试任务**，分配给测试智能体，确保每一份代码都有对应的测试覆盖。

---

## 八、tmux 会话记录体系

tmux 是记录所有智能体工作过程的关键工具。每个智能体实例都在一个独立的 tmux 窗口中运行，所有输出都被持久化记录。

### 8.1 tmux 会话命名规范

```bash
# 会话命名格式: swarm-{agent}-{task_id}
tmux new-session -d -s swarm-commander        # 指挥官会话（常驻）
tmux new-session -d -s swarm-openclaw         # 情报官会话（常驻）
tmux new-session -d -s swarm-droid-task001    # droid 执行 task001
tmux new-session -d -s swarm-codex-task002    # codex 执行 task002
tmux new-session -d -s swarm-amp-task003      # amp 执行 task003
tmux new-session -d -s swarm-codex-review     # codex 审查会话
tmux new-session -d -s swarm-gemini-docs      # gemini 文档会话
```

### 8.2 tmux 布局（指挥官视图）

```
┌─────────────────────────────────────────────────────────────────┐
│ swarm-commander (主窗口)                                         │
├─────────────────────────────────────────────────────────────────┤
│ Window 0: commander    │ Window 1: monitor                      │
│ claude code 主会话      │ openclaw 状态 + 任务队列               │
├─────────────────────────────────────────────────────────────────┤
│ Window 2: droid-001    │ Window 3: codex-001                    │
│ droid 执行日志          │ codex 执行日志                         │
├─────────────────────────────────────────────────────────────────┤
│ Window 4: amp-001      │ Window 5: gemini-docs                  │
│ amp 执行日志            │ gemini 文档生成日志                    │
├─────────────────────────────────────────────────────────────────┤
│ Window 6: codex-review │ Window 7: git-log                      │
│ 代码审查日志            │ git log --oneline --all --graph        │
└─────────────────────────────────────────────────────────────────┘
```

### 8.3 tmux 日志自动存档

```bash
# 在每个智能体会话启动时，开启 pipe-pane 记录日志
tmux pipe-pane -o -t swarm-droid-task001 \
  "cat >> ~/.swarm/logs/tmux_sessions/droid-task001-$(date +%Y%m%d_%H%M%S).log"

# 任务完成后，将日志提交到 Git 仓库存档
cp ~/.swarm/logs/tmux_sessions/droid-task001-*.log \
   ~/my-agent-swarm-workspace/.swarm/logs/tmux_sessions/
git add .swarm/logs/ && git commit -m "logs: archive tmux session for task001"
```

#### 结构化日志 — v2.1 新增

`pipe-pane` 记录的是终端原始输出（包含 ANSI 转义码），日志文件可读性差且难以程序化分析。v2.1 新增**结构化 JSON 日志**作为补充，由每个智能体在关键节点主动写入：

```bash
# 结构化日志写入函数（在智能体启动脚本中定义）
swarm_log() {
  local agent="$1" task_id="$2" event="$3" detail="$4"
  local timestamp=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  echo "{\"ts\":\"$timestamp\",\"agent\":\"$agent\",\"task\":\"$task_id\",\"event\":\"$event\",\"detail\":\"$detail\"}" \
    >> ~/.swarm/logs/structured/${task_id}.jsonl
}

# 使用示例
swarm_log "codex" "TASK_001" "started" "Beginning JWT middleware implementation"
swarm_log "codex" "TASK_001" "commit" "feat: add JWT validation middleware (3 files changed)"
swarm_log "codex" "TASK_001" "pr_submitted" "PR #42 created on feature/task-001-auth"
swarm_log "codex" "TASK_001" "completed" "Task finished in 23 minutes"
```

**日志事件类型**: `started`, `commit`, `error`, `pr_submitted`, `review_received`, `rework_started`, `completed`, `cancelled`, `fallback`

结构化日志使得 openclaw 的监控脚本可以精确计算**每个智能体的任务时长和成功率**，为能力注册表提供数据支撑。

### 8.4 启动脚本 (swarm-start.sh)

```bash
#!/bin/bash
# swarm-start.sh — 一键启动整个 Swarm 的 tmux 环境

REPO_DIR="$HOME/my-agent-swarm-workspace"
LOG_DIR="$HOME/.swarm/logs/tmux_sessions"
mkdir -p "$LOG_DIR"

# 创建主会话
tmux new-session -d -s swarm -n commander

# 添加监控窗口
tmux new-window -t swarm -n monitor
tmux send-keys -t swarm:monitor "watch -n 30 'ls -la $REPO_DIR/tasks/pending/ $REPO_DIR/tasks/in_progress/ $REPO_DIR/tasks/completed/ $REPO_DIR/tasks/fallback/ 2>/dev/null'" Enter

# 添加 git 日志窗口
tmux new-window -t swarm -n git-log
tmux send-keys -t swarm:git-log "cd $REPO_DIR && watch -n 10 'git log --oneline --all --graph -20'" Enter

# 添加 openclaw 窗口
tmux new-window -t swarm -n openclaw
tmux send-keys -t swarm:openclaw "echo 'openclaw monitoring active'" Enter

# 回到指挥官窗口
tmux select-window -t swarm:commander
tmux send-keys -t swarm:commander "cd $REPO_DIR && echo 'Swarm Commander ready. Waiting for instructions...'" Enter

# 附加到会话
tmux attach-session -t swarm

echo "✅ Swarm environment started. Use 'tmux attach -t swarm' to reconnect."
```

---

## 九、指挥官能力注册表 (Agent Capability Registry)

这是 `claude code` 维护的核心文件，存放在 `.swarm/registry/agent_capabilities.md`。它记录了每个智能体的能力、历史表现和当前状态，指挥官在每次任务分配前必须查阅，并在任务完成后更新。

### 9.0 能力评分算法 — v2.1 新增

注册表中的"历史成功率"不再是空白占位，而是基于结构化日志自动计算的量化指标。

**评分公式**:

```
成功率 = (审查PASS且测试PASS的任务数) / (该智能体总完成任务数) × 100%
效率分 = 中位任务时长的倒数（相对于同类任务的平均耗时）
综合得分 = 成功率 × 0.7 + 效率分 × 0.3
```

**评分规则**:
- **计算窗口**: 最近 20 个任务 或 最近 14 天（取较大样本量的那个）
- **成功的定义**: 审查 PASS + 测试 PASS（不含重做后最终通过的，那些计为"有条件成功"，权重 0.5）
- **冷启动**: 新智能体或数据不足 5 个任务时，使用默认分数 0.5，优先分配低风险任务积累数据
- **衰减机制**: 超过 7 天的任务数据权重减半，防止历史数据掩盖近期表现退化

**注册表更新时机**: 每个任务完成时由指挥官更新（或由 openclaw 副指挥官在自动完成时触发更新请求）。

### 9.0.1 配额状态文件 (.swarm/registry/quota_status.md) — v2.1 新增

由 openclaw 每次 Heartbeat 时自动更新，记录各订阅工具的当日配额消耗情况。

```markdown
# Quota Status
**Last Updated**: 2026-03-02T14:30:00Z by openclaw

| 智能体 | 订阅计划 | 月费 | 限流模式 | 今日剩余估算 | 状态 | 角色 |
|:---|:---|:---|:---|:---|:---|:---|
| claude code | Max $20/mo | $20 | 对话次数/小时限流 | ~65% | 🟢 正常 | ⚠️ 仅决策 |
| codex | Pro $20/mo | $20 | 请求数/天限流 | ~40% | 🟡 注意 | 🔵 开发+审查 |
| droid | Teams $40/mo | $40 | Mission 并发数限流 | ~80% | 🟢 正常 | 🔵 开发+测试 |
| amp | Pro $20/mo | $20 | 请求数/天限流 | ~55% | 🟢 正常 | 🔵 开发+测试 |
| gemini-cli | 免费/Pro | $0-20 | 请求数/分钟限流 | ~90% | 🟢 正常 | 🟢 文档+调研 |
| warp | 免费/Pro | $0-22 | 1500次/月 | ~95% | 🟢 正常 | 辅助验证 |
| openclaw | 免费 | $0 | API按量计 | N/A | 🟢 正常 | 编排监控 |

## 配额告警阈值
- 🟢 正常: > 50%
- 🟡 注意: 30%-50%（避免竞争执行，优先分配低消耗任务）
- 🔴 危险: < 30%（暂停新任务分配，仅允许已进行任务完成）

## 本月累计
- 总订阅成本: ~$120-142/月 (claude $20 + codex $20 + droid $40 + amp $20 + gemini $0-20 + warp $0-22)
- 最稀缺配额: claude code（保留 ≥50% 用于里程碑验证）
- 最充裕配额: gemini-cli（免费层足够文档+调研）、warp（独立 1500 次/月）
- 配额耗尽次数: [本月累计]
```

```markdown
# Agent Capability Registry
**Last Updated**: 2026-03-02 by Commander (claude code)

---

## openclaw (Ace 🂡 / Alita ⚔️)
| 属性 | 值 |
|:---|:---|
| **平台** | openclaw.ai (v2026.2.26) |
| **模型** | Ace: GLM-5 / Alita: Codex-5.3（各自独立模型池） |
| **订阅** | 免费（API 费用按模型提供商计） |
| **主要能力** | Heartbeat监控、session_spawn子智能体、Hooks事件触发、自动流转 |
| **Swarm 角色** | 副指挥官 — 日常流转自动化，节省 claude code 配额 |
| **最佳任务** | 任务状态流转、超时监控、配额追踪、告警通知 |
| **禁止任务** | ❌ 编码、❌ 审查、❌ 测试、❌ 文档（只编排不开发） |
| **当前状态** | 🟢 Active (Ace on MacBook, Alita on Mac Mini) |
| **历史成功率** | N/A（编排类，无失败概念） |

---

## claude code (Commander)
| 属性 | 值 |
|:---|:---|
| **平台** | Claude Code (Anthropic) |
| **模型** | Claude Opus 4.6 |
| **订阅** | Max $20/月，对话次数/小时限流 — ⚠️ 全 Swarm 最稀缺 |
| **配额策略** | 保留 ≥50% 用于里程碑验证和最终交付，禁止用于编码/审查/测试/文档 |
| **主要能力** | 深度思考(Thinking)、任务分解、多智能体编排、最终综合 |
| **最佳任务** | 战略规划、任务分解、里程碑验证、转交决策、最终综合交付 |
| **禁止任务** | ❌ 编码、❌ 代码审查、❌ 测试、❌ 文档、❌ 日常流转 |
| **当前状态** | 🟢 Active (Commander) |
| **历史成功率** | - |
| **综合得分** | - （指挥官不参与常规评分） |

---

## droid (factory.ai)
| 属性 | 值 |
|:---|:---|
| **平台** | Factory.ai |
| **模型** | Opus 4.6 |
| **订阅** | Teams ~$40/月，Mission 并发数限流 |
| **主要能力** | 端到端功能开发、Missions多Agent内置、Computer Use、自我验证 |
| **最佳任务** | 完整功能模块、遗留代码迁移、全栈应用、长周期任务(6-24h) |
| **不适合** | 快速原型（速度较慢）、纯文档任务 |
| **多Agent支持** | ✅ Missions 内置多Worker |
| **当前状态** | 🟢 Available |
| **历史成功率** | -（最近20任务窗口） |
| **平均任务时长** | - |
| **综合得分** | - |

---

## codex (OpenAI)
| 属性 | 值 |
|:---|:---|
| **平台** | OpenAI Codex CLI |
| **模型** | code-5.3-thinking |
| **订阅** | Pro $20/月，请求数/天限流 |
| **配额注意** | 审查者角色与执行者角色共享同一配额池，大量并发编码会挤压审查配额 |
| **主要能力** | 深度代码推理、多并发Agent(实验性)、代码审查、安全分析 |
| **最佳任务** | 并发编码、代码审查、安全审计、复杂算法、重构规划 |
| **不适合** | 文档撰写、UI设计、非代码任务 |
| **多Agent支持** | ✅ 实验性多Agent（max_concurrent: 4） |
| **当前状态** | 🟢 Available |
| **历史成功率** | -（最近20任务窗口） |
| **综合得分** | - |

---

## amp
| 属性 | 值 |
|:---|:---|
| **平台** | Amp (ampcode.com) |
| **模型** | Claude Opus 4.6 (smart模式自动选择) |
| **订阅** | Pro $20/月，请求数/天限流 |
| **主要能力** | 高效多文件实现、Subagents并行、测试编写、大规模重构 |
| **最佳任务** | 批量文件处理、测试套件、依赖升级、跨文件重构 |
| **不适合** | 深度架构设计、文档撰写 |
| **多Agent支持** | ✅ Subagents（每文件一个子智能体） |
| **当前状态** | 🟢 Available |
| **历史成功率** | -（最近20任务窗口） |
| **综合得分** | - |

---

## gemini-cli
| 属性 | 值 |
|:---|:---|
| **平台** | Google Gemini CLI (v0.31.0) |
| **模型** | gemini-5.3-pro |
| **订阅** | 免费层/Pro $0-20/月，请求数/分钟限流 |
| **配额优势** | 免费层额度充足用于文档和调研，是配额最宽裕的智能体 |
| **独特能力** | **Google Search**（其他智能体不具备） |
| **主要能力** | 文档生成、Google Search 调研、YOLO自动执行 |
| **最佳任务** | API文档、README、架构说明、技术选型报告、竞品分析 |
| **不适合** | 核心业务逻辑编码、安全敏感任务、代码审查 |
| **YOLO模式** | ✅ 启用（限制在 /docs, /research 目录） |
| **当前状态** | 🟢 Available |
| **历史成功率** | -（最近20任务窗口） |
| **综合得分** | - |

---

## warp (Agent Mode) — v2.2 新增
| 属性 | 值 |
|:---|:---|
| **平台** | Warp Terminal (v0.2026.02.25) |
| **模型** | Claude 4 Sonnet（内置，非 Opus） |
| **订阅** | Warp 免费/Pro，**独立 1500 次/月 AI 配额** |
| **配额优势** | 完全独立于 Claude Code 和其他工具的配额池 |
| **主要能力** | Shell 命令执行、环境检查、脚本验证、快速查询 |
| **最佳任务** | `npm test` 验证、端口/进程检查、依赖版本查询、简单数据提取 |
| **不适合** | 复杂编码、深度推理、文档撰写 |
| **权限** | AlwaysAllowReading（只读，安全） |
| **当前状态** | 🟢 Available (已使用 64 次 Agent Mode) |
| **历史成功率** | -（最近20任务窗口） |
| **综合得分** | - |

---

## 任务类型 → 推荐智能体 速查表 (v2.2)

| 任务类型 | 首选 | 备选 | 竞争执行？ | 配额消耗 |
|:---|:---|:---|:---|:---|
| 端到端功能开发 | droid | codex | 仅P0+配额充足 | 🔴 高 |
| 并发多模块编码 | codex (multi) | amp (multi) | 仅P0+配额充足 | 🔴 高 |
| 大规模文件重构 | amp | droid | 否 | 🟡 中 |
| 代码审查 | codex (reviewer) | droid | 否 | 🟡 中 |
| 安全审计 | codex (thinking) | - | 否 | 🟡 中 |
| 单元/集成测试 | amp | droid | 否 | 🟡 中 |
| E2E/UI测试 | droid | - | 否 | 🟡 中 |
| 技术文档撰写 | gemini-cli | - | 否 | 🟢 低 |
| Google 技术调研 | gemini-cli | - | 否 | 🟢 低 |
| 环境检查/脚本验证 | warp | - | 否 | 🟢 低（独立配额） |
| 任务分解/里程碑规划 | claude code | - | 否 | 🔴 高（最稀缺！） |
| 里程碑验证/最终综合 | claude code | - | 否 | 🔴 高（最稀缺！） |
| 任务监控/自动流转 | openclaw | - | 否 | ⚪ 无 |

> **速查原则**: 从上到下找到你的任务类型 → 用首选智能体。如果看到 claude code，先问自己"这真的不能由其他智能体完成吗？"
```

---

## 十、可交付里程碑定义

每个大型任务必须由指挥官在开始时定义**可交付里程碑**，并在每个里程碑完成时向用户汇报。里程碑是用户与 Swarm 之间的**信任锚点**。

### 里程碑文件格式 (.swarm/milestones/MILESTONE_NNN.md)

```markdown
# Milestone 001: Foundation & Core API

**Parent Task**: Build a Full-Stack E-Commerce Platform
**Status**: 🔄 In Progress
**Target Date**: 2026-03-03
**Owner**: Commander (claude code)

## Deliverables
- [ ] `src/api/` — Express.js REST API with CRUD for products
- [ ] `src/db/` — Database schema and migration files
- [ ] `docs/api.md` — API documentation (by gemini-cli)
- [ ] Test coverage ≥ 80% for API layer (by amp)

## Sub-Tasks
| Task ID | Description | Assignee | Status |
|:---|:---|:---|:---|
| TASK_001 | Database schema design | codex | ✅ Complete |
| TASK_002 | Product CRUD API | droid | 🔄 In Progress |
| TASK_003 | API documentation | gemini-cli | ⏳ Pending |
| TASK_004 | Unit tests for API | amp | ⏳ Pending |

## Acceptance Criteria
1. All sub-tasks in status ✅ Complete.
2. `npm test` passes with ≥ 80% coverage.
3. API documentation is complete and accurate.
4. No FAIL items in the latest code review report.

## Milestone Report (filled when complete)
**Completed At**: [timestamp]
**Summary**: [what was built]
**Known Issues**: [any deferred items]
**Next Milestone**: 002 — Authentication & User Management
```

### 里程碑汇报模板（指挥官向用户发送）

```
## ✅ Milestone 001 Complete: Foundation & Core API

**完成时间**: 2026-03-03 14:32
**交付物**:
- ✅ Express.js REST API (15 endpoints)
- ✅ PostgreSQL 数据库 Schema (5 tables)
- ✅ API 文档 (docs/api.md, 2400 words)
- ✅ 测试覆盖率: 87% (目标 80%)

**代码审查**: codex 审查通过，0 个安全问题，2 个优化建议（已修复）
**测试结果**: 42/42 单元测试通过，8/8 集成测试通过

**下一里程碑**: Milestone 002 — 用户认证与权限管理
**预计完成**: 2026-03-04 18:00

您是否批准继续推进 Milestone 002？
```

---

## 十一、分步验证指南 (v2)

### 第一步：环境搭建（预计 20 分钟）

```bash
# 1. 创建仓库
gh repo create my-agent-swarm-workspace --private --clone
cd my-agent-swarm-workspace

# 2. 创建完整目录结构
mkdir -p .swarm/registry .swarm/milestones .swarm/logs/tmux_sessions
mkdir -p tasks/pending tasks/in_progress tasks/review tasks/completed tasks/fallback
mkdir -p intelligence_briefings docs research ui-specs src

# 3. 创建初始注册表
cp /path/to/agent_capabilities.md .swarm/registry/

# 4. 创建启动脚本
cp /path/to/swarm-start.sh ~/swarm-start.sh
chmod +x ~/swarm-start.sh

# 5. 提交
git add . && git commit -m "feat: initialize swarm v2 workspace"
git push origin main
```

**验证**: GitHub 仓库结构正确，所有目录存在。

---

### 第一步 B：配置配额状态文件（预计 5 分钟）— v2.1 新增

```bash
# 创建初始配额状态文件
cat > .swarm/registry/quota_status.md << 'EOF'
# Quota Status
**Last Updated**: 手动初始化

| 智能体 | 订阅计划 | 月费 | 限流模式 | 今日剩余估算 | 状态 | 角色 |
|:---|:---|:---|:---|:---|:---|:---|
| claude code | Max $20/mo | $20 | 对话次数/小时限流 | ~100% | 🟢 正常 | ⚠️ 仅决策 |
| codex | Pro $20/mo | $20 | 请求数/天限流 | ~100% | 🟢 正常 | 🔵 开发+审查 |
| droid | Teams $40/mo | $40 | Mission 并发数限流 | ~100% | 🟢 正常 | 🔵 开发+测试 |
| amp | Pro $20/mo | $20 | 请求数/天限流 | ~100% | 🟢 正常 | 🔵 开发+测试 |
| gemini-cli | 免费/Pro | $0-20 | 请求数/分钟限流 | ~100% | 🟢 正常 | 🟢 文档+调研 |
| warp | 免费/Pro | $0-22 | 1500次/月 | ~100% | 🟢 正常 | 辅助验证 |
| openclaw | 免费 | $0 | API按量计 | N/A | 🟢 正常 | 编排监控 |
EOF

git add .swarm/registry/quota_status.md
git commit -m "feat: add quota status tracking for subscription tools"
```

**验证**: 文件存在且格式正确。后续由 openclaw 的 Heartbeat 自动更新。

---

### 第二步：验证 openclaw 监控能力（预计 30 分钟）

1.  配置 openclaw 的 `swarm_task_monitor.js` 技能（参考第 2.2 节）。
2.  手动在 `tasks/in_progress/` 中创建一个假任务文件，并将 `Timeout-minutes` 设置为 1。
3.  等待 openclaw 的下一次 Heartbeat 触发（约 15 分钟，或手动触发）。

**验证通过条件**: 您收到超时告警，该任务文件出现在 `tasks/fallback/` 目录中。

---

### 第三步：验证指挥官的里程碑规划能力（预计 30 分钟）

向 `claude code` 发出以下指令（已配置 CLAUDE.md）：

> "任务：构建一个简单的待办事项 (Todo) REST API，包含 CRUD 操作。请规划里程碑、创建任务文件，并启动 tmux 会话。不要执行任何编码，只做规划。"

**验证通过条件**:
- `.swarm/milestones/` 中出现了至少一个里程碑文件。
- `tasks/pending/` 中出现了多个结构正确的任务文件，且分配给了不同的智能体。
- tmux 会话 `swarm-commander` 已创建。

---

### 第四步：验证 Worktree 并行执行（预计 45 分钟）

1.  手动为两个任务创建 Worktrees：
    ```bash
    git worktree add ../swarm-wt-amp-001 feature/task-001-todo-api
    git worktree add ../swarm-wt-gemini-docs feature/task-002-api-docs
    ```
2.  在 `swarm-wt-amp-001` 目录中启动 `amp`，让它完成 Todo API 编码任务。
3.  同时在 `swarm-wt-gemini-docs` 目录中启动 `gemini-cli`，让它生成 API 文档框架。

**验证通过条件**: 两个智能体同时在各自的 Worktree 中工作，互不干扰，各自提交了 PR。

---

### 第五步：验证代码审查流程（预计 20 分钟）

1.  等待第四步中的 `amp` 完成并提交 PR。
2.  启动 `codex`（审查者模式），指示它审查该 PR。

**验证通过条件**: `tasks/review/` 目录中出现了 `REVIEW_REPORT.md`，包含 PASS/FAIL 判决和详细说明。

---

### 第六步：端到端里程碑交付测试（预计 2 小时）

向 `claude code` 发出完整指令：

> "任务：构建一个完整的 Todo REST API 服务，包含：(1) CRUD 接口；(2) 数据持久化（使用 SQLite）；(3) 完整的 API 文档；(4) 测试覆盖率 ≥ 80%。请定义里程碑，启动 Swarm，并在每个里程碑完成时向我汇报。"

**验证通过条件**:
- 所有任务按照 Loop 流程完成（pending → in_progress → review → completed）。
- 每个里程碑完成时，您收到了指挥官的汇报消息。
- 最终交付了一个可运行的 Todo API 服务，附带文档和测试报告。
- tmux 日志被存档到 `.swarm/logs/tmux_sessions/`。

---

## 十二、参考文献

[1] Factory.ai. (2026, February 28). *Introducing Missions*. [https://factory.ai/news/missions](https://factory.ai/news/missions)

[2] Amp. (n.d.). *Owner's Manual — Tools & Subagents*. [https://ampcode.com/manual](https://ampcode.com/manual)

[3] OpenAI Developers. (n.d.). *Codex CLI features — Multi-agents (experimental)*. [https://developers.openai.com/codex/cli/features/](https://developers.openai.com/codex/cli/features/)

[4] Google for Developers. (n.d.). *Gemini CLI — Yolo mode*. [https://developers.google.com/gemini-code-assist/docs/gemini-cli](https://developers.google.com/gemini-code-assist/docs/gemini-cli)

[5] Claude Code Docs. (n.d.). *Orchestrate teams of Claude Code sessions*. [https://code.claude.com/docs/en/agent-teams](https://code.claude.com/docs/en/agent-teams)

[6] Svein. (2026, February 23). *The 3 Superpowers of OpenClaw*. [https://blog.kryll.io/openclaw-hooks-cron-heartbeat-ai-agent-automation/](https://blog.kryll.io/openclaw-hooks-cron-heartbeat-ai-agent-automation/)
