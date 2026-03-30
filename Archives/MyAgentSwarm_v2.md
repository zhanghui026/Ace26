# MyAgentSwarm v2 — 完整设计方案

**作者**: Manus AI
**版本**: 2.0
**日期**: 2026年3月2日
**项目**: MyAgentSwarm

---

> 本文档是对 v1 方案的全面升级，新增了：专属测试智能体、任务完成监控闭环、任务 Loop 保障机制、Fallback 降级策略、竞争执行模型、Git Worktree 隔离、代码审查流程、可交付里程碑定义、指挥官能力注册表，以及 tmux 会话记录体系。

---

## 一、整体架构：五层协作模型 (v2)

v2 架构在 v1 的三层基础上，新增了**测试与质量保障层**和**监控与闭环层**，形成完整的五层体系。

```
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 0 — 主动情报层 (Proactive Intelligence)                       │
│  openclaw → 定时推送 / 事件触发 / 心跳监控                            │
└─────────────────────────────────────────────────────────────────────┘
                              ↕ 情报注入
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 1 — 战略与编排层 (Strategy & Orchestration)                   │
│  ★ claude code (Opus 4.6, Thinking)                                 │
│    职责: 规划 · 委派 · 能力注册 · 里程碑管理 · 最终综合               │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ 任务分发 (Git Task Bus)
          ┌────────────────┼────────────────┐
          ↓                ↓                ↓
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 2 — 专业执行层 (Specialized Execution)                        │
│                                                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                 │
│  │  droid      │  │  codex      │  │  amp        │                 │
│  │ (Opus 4.6)  │  │ (5.3-think) │  │ (smart)     │                 │
│  │ 全栈功能开发 │  │ 多并发编码   │  │ 高效代码实现 │                 │
│  │ 多 Agent    │  │ 多 Agent    │  │ 多 Agent    │                 │
│  └─────────────┘  └─────────────┘  └─────────────┘                 │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────┐        │
│  │  gemini-cli (gemini-5.3-pro, yolo)                      │        │
│  │  专属领域: 文档撰写 · 技术调研 · UI/UX 设计稿           │        │
│  └─────────────────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────────────────┘
                           │ 代码提交 (Git PR)
                           ↓
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 3 — 审查与测试层 (Review & Testing)                           │
│                                                                     │
│  ┌──────────────────────┐   ┌──────────────────────────────────┐    │
│  │  codex (reviewer)    │   │  droid / amp (tester)            │    │
│  │  代码审查 · 安全扫描   │   │  单元测试 · 集成测试 · E2E 测试   │    │
│  └──────────────────────┘   └──────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                           │ 审查通过
                           ↓
┌─────────────────────────────────────────────────────────────────────┐
│  LAYER 4 — 监控与闭环层 (Monitoring & Loop Closure)                  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  openclaw (task monitor) + claude code (milestone validator) │   │
│  │  任务完成检测 · Fallback 触发 · 里程碑验证 · 用户交付         │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 二、智能体角色完整定义 (v2)

### 2.1 指挥官：`claude code` (Opus 4.6, Thinking)

**核心职责**: 战略规划、任务委派、能力注册表维护、里程碑管理、最终交付。

`claude code` 是整个 Swarm 的**唯一决策中心**。它在 v2 中承担了更多的管理职责：它不仅要分解任务，还要维护一份实时更新的**智能体能力注册表 (Agent Capability Registry)**，记录每个智能体的当前状态、历史表现和适合的任务类型。每次任务完成后，它都会更新这份注册表，使得下一次的任务分配更加精准。

`claude code` 还负责定义每个大型任务的**可交付里程碑 (Deliverable Milestones)**，并在每个里程碑完成时向用户汇报，而不是等到所有工作全部完成才通知。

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

### 2.2 情报官：`openclaw`

**核心职责**: 主动情报推送、任务监控、超时告警、系统心跳。

在 v2 中，`openclaw` 承担了**双重角色**：它既是外部情报的收集者，也是 Swarm 内部任务状态的监控者。它通过 Heartbeat 定期扫描 Git 仓库中的任务状态，一旦发现任务超时或卡死，立即通知指挥官触发 Fallback 流程。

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
}
```

---

### 2.3 全栈开发者：`droid` (factory.ai, Opus 4.6)

**核心职责**: 端到端功能开发，支持多 Agent 并行实例。

`droid` 在 v2 中通过 Factory.ai 的 **Missions** 功能，可以在接到一个大型任务时，**自动在内部生成多个 Worker 实例**，每个 Worker 负责一个子功能，通过 Git 协调。这意味着 `droid` 本身就是一个内置了多智能体能力的执行单元。

对于超大型任务，指挥官可以同时派遣**两个或多个 `droid` 实例**，每个实例在独立的 Git Worktree 中工作，互不干扰。

**最佳任务类型**: 完整功能模块开发、遗留代码迁移（如 COBOL → Java）、全栈应用搭建。

---

### 2.4 多并发编码专家：`codex` (code-5.3-thinking)

**核心职责**: 并发编码任务执行 + 代码审查。

在 v2 中，`codex` 承担了**双重角色**：

**角色 A（执行者）**: 利用其 `thinking` 模式和多 Agent 实验性功能，同时处理多个并发的编码任务。每个任务在独立的 Worktree 中执行，互不影响。

**角色 B（审查者）**: 在专家完成编码并提交 PR 后，`codex` 切换为审查模式，利用其深度推理能力进行代码审查、安全扫描和质量评估。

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

### 2.5 高效实现者：`amp` (smart 模式)

**核心职责**: 高效多文件代码实现，支持多 Agent 并行。

`amp` 的 `smart` 模式结合其 **Subagents** 功能，可以在处理大型任务时自动生成子智能体，每个子智能体负责一个文件或一个模块。例如，当被要求"将50个文件从 JavaScript 迁移到 TypeScript"时，`amp` 可以为每个文件生成一个独立的子智能体并行处理。

对于超大型任务，指挥官同样可以在多个 Worktree 中同时启动多个 `amp` 实例。

**最佳任务类型**: 大规模重构、批量文件处理、测试套件编写、依赖升级。

---

### 2.6 文档与研究专家：`gemini-cli` (gemini-5.3-pro, yolo)

**核心职责**: 技术文档撰写、技术调研、UI/UX 设计稿生成。

在 v2 中，`gemini-cli` 的职责范围被**明确收窄**，专注于三个领域：

1.  **文档 (Documentation)**: 根据代码自动生成 API 文档、README、架构说明文档、用户手册。
2.  **调研 (Research)**: 技术选型调研、竞品分析、最佳实践总结。
3.  **UI/UX (Design)**: 生成 UI 组件描述、设计稿标注、前端样式指南。

`yolo` 模式在这些任务中非常合适，因为文档和调研任务的风险较低，无需频繁确认。

**配置示例 (GEMINI.md)**:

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

## 三、任务总线：Git Worktree 隔离架构

### 3.1 仓库目录结构 (v2)

```
my-agent-swarm-workspace/
├── .swarm/
│   ├── registry/
│   │   └── agent_capabilities.md    # 指挥官维护的能力注册表
│   ├── milestones/
│   │   ├── MILESTONE_001.md         # 里程碑定义与状态
│   │   └── MILESTONE_002.md
│   └── logs/
│       └── tmux_sessions/           # tmux 会话日志存档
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

---

## 四、竞争执行模型 (Competitive Execution)

当一个任务的优先级极高，或者指挥官对哪个智能体最适合该任务存在不确定性时，可以采用**竞争执行**策略：同时将同一个任务分配给两个不同的智能体，谁先完成且通过审查，谁的结果就被采用。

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
Assigned-to: codex, amp          # 同时分配给两个智能体
Worktree-A: swarm-wt-codex-001
Worktree-B: swarm-wt-amp-001
Winner-policy: first-pass-review  # 第一个通过审查的获胜
Timeout-minutes: 45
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
- 第 2 次失败: 将任务转交给备选智能体（查询能力注册表）。
- 第 3 次失败: 移入 tasks/fallback/，通知指挥官和用户介入。
```

**任务文件中的重做记录**:

```markdown
---
Task-ID: TASK_20260302_005
Retry-count: 2
Last-failure-reason: "Unit tests failing: 3/10 tests failed in auth.test.js"
Original-assignee: amp
Current-assignee: droid  # 第2次转交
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

```markdown
# Agent Capability Registry
**Last Updated**: 2026-03-02 by Commander (claude code)

---

## openclaw
| 属性 | 值 |
|:---|:---|
| **平台** | openclaw.ai |
| **模型** | 可配置 |
| **主要能力** | Cron定时、Heartbeat监控、Hooks事件触发、主动推送 |
| **最佳任务** | 定时情报、系统监控、任务超时告警、事件通知 |
| **不适合** | 复杂代码生成、深度推理 |
| **当前状态** | 🟢 Active |
| **历史成功率** | N/A（监控类，无失败概念） |

---

## claude code (Commander)
| 属性 | 值 |
|:---|:---|
| **平台** | Claude Code (Anthropic) |
| **模型** | Claude Opus 4.6 |
| **主要能力** | 深度思考(Thinking)、任务分解、多智能体编排、代码审查 |
| **最佳任务** | 战略规划、任务分解、里程碑管理、最终综合、复杂决策 |
| **不适合** | 大量重复性代码生成（浪费其推理能力） |
| **当前状态** | 🟢 Active (Commander) |
| **历史成功率** | - |

---

## droid (factory.ai)
| 属性 | 值 |
|:---|:---|
| **平台** | Factory.ai |
| **模型** | Opus 4.6 |
| **主要能力** | 端到端功能开发、Missions多Agent内置、Computer Use、自我验证 |
| **最佳任务** | 完整功能模块、遗留代码迁移、全栈应用、长周期任务(6-24h) |
| **不适合** | 快速原型（速度较慢）、纯文档任务 |
| **多Agent支持** | ✅ Missions 内置多Worker |
| **当前状态** | 🟢 Available |
| **历史成功率** | - |
| **平均任务时长** | - |

---

## codex (OpenAI)
| 属性 | 值 |
|:---|:---|
| **平台** | OpenAI Codex CLI |
| **模型** | code-5.3-thinking |
| **主要能力** | 深度代码推理、多并发Agent(实验性)、代码审查、安全分析 |
| **最佳任务** | 并发编码、代码审查、安全审计、复杂算法、重构规划 |
| **不适合** | 文档撰写、UI设计、非代码任务 |
| **多Agent支持** | ✅ 实验性多Agent（max_concurrent: 4） |
| **当前状态** | 🟢 Available |
| **历史成功率** | - |

---

## amp
| 属性 | 值 |
|:---|:---|
| **平台** | Amp (ampcode.com) |
| **模型** | Claude Opus 4.6 (smart模式自动选择) |
| **主要能力** | 高效多文件实现、Subagents并行、测试编写、大规模重构 |
| **最佳任务** | 批量文件处理、测试套件、依赖升级、跨文件重构 |
| **不适合** | 深度架构设计、文档撰写 |
| **多Agent支持** | ✅ Subagents（每文件一个子智能体） |
| **当前状态** | 🟢 Available |
| **历史成功率** | - |

---

## gemini-cli
| 属性 | 值 |
|:---|:---|
| **平台** | Google Gemini CLI |
| **模型** | gemini-5.3-pro |
| **主要能力** | 文档生成、技术调研、UI/UX规格、Web搜索、YOLO自动执行 |
| **最佳任务** | API文档、README、技术选型报告、UI组件规格、研究摘要 |
| **不适合** | 核心业务逻辑编码、安全敏感任务 |
| **YOLO模式** | ✅ 启用（限制在 /docs, /research, /ui-specs 目录） |
| **当前状态** | 🟢 Available |
| **历史成功率** | - |

---

## 任务类型 → 推荐智能体 速查表

| 任务类型 | 首选 | 备选 | 竞争执行？ |
|:---|:---|:---|:---|
| 端到端功能开发 | droid | codex | 高优先级时可用 |
| 并发多模块编码 | codex (multi) | amp (multi) | ✅ 推荐 |
| 大规模文件重构 | amp | droid | 否 |
| 代码安全审查 | codex (reviewer) | claude code | 否 |
| 单元/集成测试 | amp | droid | 否 |
| E2E/UI测试 | droid | - | 否 |
| 技术文档撰写 | gemini-cli | - | 否 |
| 技术调研报告 | gemini-cli | - | 否 |
| UI/UX规格 | gemini-cli | - | 否 |
| 快速原型验证 | gemini-cli | amp | 否 |
| 复杂架构设计 | claude code | codex | 否 |
| 任务监控/告警 | openclaw | - | 否 |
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
