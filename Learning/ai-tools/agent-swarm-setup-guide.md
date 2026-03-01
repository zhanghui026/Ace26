---
aliases: [Agent Swarm Guide, One-Person Dev Team]
tags: [learning, ai-agent, swarm, claude-code, ampcode, droid, gemini-cli, pi-mono, workflow]
created: 2026-02-24
status: learning
skill: agent-swarm-orchestration
category: automation
source: https://x.com/elvissun/status/2025920521871716562
---

# Agent Swarm 实战指南：一人多 Agent 开发团队

> 基于 Elvis (@elvissun) 的 OpenClaw 架构，适配 Claude Code + Ampcode + Droid + Codex + Gemini CLI + Pi-mono 六工具环境

---

## 核心理念

### Context Window 是零和博弈

```
装满代码 → 没有空间放业务上下文
装满业务上下文 → 没有空间放代码库
```

**解法**：分两层——Orchestrator 持有业务上下文，Coding Agents 只看代码。

### 你的优势：多 AI 工具

Elvis 只用 Codex + Claude Code + Gemini。你有更多选择：

| Agent 工具 | 擅长场景 | 启动方式 |
|-----------|---------|---------|
| **Claude Code** | 规划、架构设计、skills 系统、git 操作 | `claude -p "prompt"` |
| **Ampcode** | 快速执行、subagents 并行、编辑器集成 | `amp` (terminal) 或 VS Code |
| **Droid** (Factory.ai) | Terminal-Bench #1、端到端 feature 交付、Ticket→PR 全自动 | `droid "prompt"` 或 VS Code/Zed 扩展 |
| **Codex** | 后端逻辑、multi-file 重构、深度推理 | `codex --model gpt-5.3-codex` |
| **Gemini CLI** | 1M token 超长上下文、Google Search grounding、免费 | `gemini` (交互) 或 `gemini -p "prompt"` |
| **Pi-mono** (GLM-5) | 极致可定制、TypeScript 扩展、多模型切换、开源 | `pi` (交互) 或 `pi -p "prompt"` |

---

## Phase 1: 基础设施搭建

### Step 1.1: 创建 Agent 工作目录

```bash
# 在项目根目录创建 agent 管理结构
mkdir -p .agent-swarm/{tasks,logs,scripts}
```

目录结构：

```
.agent-swarm/
├── tasks/
│   └── active-tasks.json    # 任务注册表
├── logs/                    # Agent 运行日志
├── scripts/
│   ├── spawn-agent.sh       # 启动 agent
│   ├── check-agents.sh      # 监控 agent
│   └── cleanup.sh           # 清理 worktrees
└── config.json              # Agent 路由配置
```

### Step 1.2: 创建任务注册表

创建 `.agent-swarm/tasks/active-tasks.json`：

```json
{
  "tasks": [],
  "completedToday": 0,
  "lastChecked": null
}
```

每个任务的结构：

```json
{
  "id": "feat-user-auth",
  "description": "Implement OAuth2 login flow",
  "agent": "claude-code",
  "tmuxSession": "cc-user-auth",
  "repo": "my-saas-app",
  "worktree": "feat-user-auth",
  "branch": "feat/user-auth",
  "startedAt": 1740268800000,
  "status": "running",
  "retries": 0,
  "maxRetries": 3,
  "notifyOnComplete": true
}
```

### Step 1.3: 创建 Agent 路由配置

创建 `.agent-swarm/config.json`——定义哪些任务类型路由到哪个 agent：

```json
{
  "routing": {
    "backend-logic": "codex",
    "frontend-ui": "claude-code",
    "quick-fix": "ampcode",
    "complex-feature": "droid",
    "multi-file-refactor": "codex",
    "design-to-code": "ampcode",
    "architecture": "claude-code",
    "testing": "ampcode",
    "documentation": "claude-code",
    "large-codebase-analysis": "gemini-cli",
    "research-with-search": "gemini-cli",
    "custom-workflow": "pi-mono",
    "budget-task": "gemini-cli",
    "multi-model-experiment": "pi-mono"
  },
  "defaults": {
    "model": {
      "claude-code": "claude-opus-4-6",
      "codex": "gpt-5.3-codex",
      "ampcode": "auto",
      "droid": "auto",
      "gemini-cli": "gemini-2.5-pro",
      "pi-mono": "glm-5"
    },
    "maxConcurrentAgents": 4,
    "monitorIntervalMinutes": 10
  }
}
```

---

## Phase 2: Git Worktree 隔离

### 为什么 Worktree

每个 agent 需要独立的代码副本，否则会互相冲突。Git worktree 比 git clone 轻量得多——共享 .git 目录。

### Step 2.1: 创建 spawn-agent 脚本

创建 `.agent-swarm/scripts/spawn-agent.sh`：

```bash
#!/bin/bash
# ============================================================================
# spawn-agent.sh - 创建隔离环境并启动 AI coding agent
# ============================================================================
# 用法: ./spawn-agent.sh <task-id> <branch-name> <agent-type> <prompt>
# 示例: ./spawn-agent.sh feat-auth feat/oauth claude-code "Implement OAuth2 flow"
# ============================================================================

set -euo pipefail

TASK_ID="${1:?Usage: spawn-agent.sh <task-id> <branch> <agent> <prompt>}"
BRANCH="${2:?Missing branch name}"
AGENT="${3:?Missing agent type: claude-code|ampcode|codex|droid|gemini-cli|pi-mono}"
PROMPT="${4:?Missing prompt}"

# 项目根目录 (从脚本位置推断)
PROJECT_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORKTREE_DIR="${PROJECT_ROOT}/.worktrees/${TASK_ID}"
TMUX_SESSION="${AGENT}-${TASK_ID}"
TASKS_FILE="${PROJECT_ROOT}/.agent-swarm/tasks/active-tasks.json"
LOG_DIR="${PROJECT_ROOT}/.agent-swarm/logs"

mkdir -p "$LOG_DIR"

# ---- Step 1: 创建 worktree ----
echo "🌿 Creating worktree: ${WORKTREE_DIR}"
if [ -d "$WORKTREE_DIR" ]; then
    echo "Worktree already exists, reusing..."
else
    git -C "$PROJECT_ROOT" worktree add "$WORKTREE_DIR" -b "$BRANCH" origin/main
fi

# ---- Step 2: 安装依赖 (如果有 package.json) ----
if [ -f "$WORKTREE_DIR/package.json" ]; then
    echo "📦 Installing dependencies..."
    cd "$WORKTREE_DIR" && npm install --silent 2>/dev/null || true
fi

# ---- Step 3: 构建 agent 启动命令 ----
case "$AGENT" in
    claude-code)
        AGENT_CMD="claude --dangerously-skip-permissions -p \"${PROMPT}\""
        ;;
    ampcode)
        AGENT_CMD="amp --yolo \"${PROMPT}\""
        ;;
    codex)
        AGENT_CMD="codex --model gpt-5.3-codex -c \"model_reasoning_effort=high\" --dangerously-bypass-approvals-and-sandbox \"${PROMPT}\""
        ;;
    droid)
        AGENT_CMD="droid \"${PROMPT}\""
        ;;
    gemini-cli)
        AGENT_CMD="gemini -p \"${PROMPT}\""
        ;;
    pi-mono)
        AGENT_CMD="pi -p \"${PROMPT}\""
        ;;
    *)
        echo "❌ Unknown agent: $AGENT"
        exit 1
        ;;
esac

# ---- Step 4: 在 tmux session 中启动 ----
echo "🚀 Spawning ${AGENT} in tmux session: ${TMUX_SESSION}"
tmux new-session -d -s "$TMUX_SESSION" \
    -c "$WORKTREE_DIR" \
    "$AGENT_CMD 2>&1 | tee ${LOG_DIR}/${TASK_ID}.log"

# ---- Step 5: 注册任务 ----
TIMESTAMP=$(date +%s000)

# 用 python 更新 JSON (macOS 兼容)
python3 -c "
import json, sys
tasks_file = '${TASKS_FILE}'
with open(tasks_file) as f:
    data = json.load(f)
new_task = {
    'id': '${TASK_ID}',
    'description': '''${PROMPT}''',
    'agent': '${AGENT}',
    'tmuxSession': '${TMUX_SESSION}',
    'worktree': '${TASK_ID}',
    'branch': '${BRANCH}',
    'startedAt': ${TIMESTAMP},
    'status': 'running',
    'retries': 0,
    'maxRetries': 3,
    'notifyOnComplete': True
}
data['tasks'].append(new_task)
with open(tasks_file, 'w') as f:
    json.dump(data, f, indent=2)
"

echo "✅ Agent spawned. Monitor with: tmux attach -t ${TMUX_SESSION}"
echo "   Or redirect with:  tmux send-keys -t ${TMUX_SESSION} 'new instruction' Enter"
```

### Step 2.2: 实际操作练习

```bash
# 1. 确保你在项目目录
cd ~/your-project

# 2. 初始化 agent-swarm 结构
mkdir -p .agent-swarm/{tasks,logs,scripts} .worktrees
echo '{"tasks":[],"completedToday":0,"lastChecked":null}' > .agent-swarm/tasks/active-tasks.json

# 3. 把 spawn-agent.sh 复制进去并赋权
chmod +x .agent-swarm/scripts/spawn-agent.sh

# 4. 试运行：用 Claude Code 做一个小任务
./agent-swarm/scripts/spawn-agent.sh \
    fix-typo \
    fix/readme-typo \
    claude-code \
    "Fix the typo in README.md line 42, then commit and create a PR"

# 5. 观察 agent 工作
tmux attach -t claude-code-fix-typo

# 6. 如果 agent 跑偏了，注入纠正（不要 kill）
tmux send-keys -t claude-code-fix-typo "Stop. Only fix the typo, don't refactor anything." Enter
```

---

## Phase 3: 监控系统

### Step 3.1: 创建 check-agents 脚本

创建 `.agent-swarm/scripts/check-agents.sh`：

```bash
#!/bin/bash
# ============================================================================
# check-agents.sh - 监控所有活跃 agent 的状态
# ============================================================================
# 由 cron 每 10 分钟调用，或手动运行
# ============================================================================

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TASKS_FILE="${PROJECT_ROOT}/.agent-swarm/tasks/active-tasks.json"

if [ ! -f "$TASKS_FILE" ]; then
    echo "No tasks file found"
    exit 0
fi

echo "🔍 Checking agents at $(date)"
echo "================================"

# 读取所有 running 任务
python3 << 'PYEOF'
import json, subprocess, os, sys

project_root = os.environ.get("PROJECT_ROOT", ".")
tasks_file = f"{project_root}/.agent-swarm/tasks/active-tasks.json"

with open(tasks_file) as f:
    data = json.load(f)

needs_attention = []
updated = False

for task in data["tasks"]:
    if task["status"] != "running":
        continue

    task_id = task["id"]
    tmux_session = task["tmuxSession"]
    branch = task["branch"]

    # 1. 检查 tmux session 是否还活着
    result = subprocess.run(
        ["tmux", "has-session", "-t", tmux_session],
        capture_output=True
    )
    session_alive = result.returncode == 0

    if not session_alive:
        print(f"  💀 {task_id}: tmux session dead")

        # 检查是否有 PR
        pr_check = subprocess.run(
            ["gh", "pr", "list", "--head", branch, "--json", "number,state,statusCheckRollup"],
            capture_output=True, text=True
        )

        if pr_check.returncode == 0:
            prs = json.loads(pr_check.stdout)
            if prs:
                pr = prs[0]
                print(f"    📋 PR #{pr['number']} exists")
                task["status"] = "pr-created"
                task["pr"] = pr["number"]
                updated = True
                continue

        # 没有 PR，agent 可能失败了
        if task["retries"] < task["maxRetries"]:
            task["retries"] += 1
            needs_attention.append({
                "task": task_id,
                "action": "respawn",
                "reason": "session died without PR"
            })
            print(f"    🔄 Will respawn (attempt {task['retries']}/{task['maxRetries']})")
        else:
            task["status"] = "failed"
            needs_attention.append({
                "task": task_id,
                "action": "human",
                "reason": f"Failed after {task['maxRetries']} retries"
            })
            print(f"    ❌ Max retries reached, needs human attention")
        updated = True
    else:
        print(f"  ✅ {task_id}: running in {tmux_session}")

        # 检查是否已经有 PR 了
        pr_check = subprocess.run(
            ["gh", "pr", "list", "--head", branch, "--json", "number,statusCheckRollup"],
            capture_output=True, text=True
        )
        if pr_check.returncode == 0:
            prs = json.loads(pr_check.stdout)
            if prs:
                pr = prs[0]
                # 检查 CI 状态
                checks = pr.get("statusCheckRollup", [])
                all_passed = all(
                    c.get("conclusion") == "SUCCESS"
                    for c in checks if c.get("status") == "COMPLETED"
                )
                if all_passed and checks:
                    print(f"    🎉 PR #{pr['number']} - CI passed!")
                    task["status"] = "ready-for-review"
                    task["pr"] = pr["number"]
                    needs_attention.append({
                        "task": task_id,
                        "action": "review",
                        "pr": pr["number"]
                    })
                    updated = True

if updated:
    with open(tasks_file, "w") as f:
        json.dump(data, f, indent=2)

# 发送通知 (macOS)
for item in needs_attention:
    if item["action"] == "review":
        subprocess.run([
            "osascript", "-e",
            f'display notification "PR #{item["pr"]} ready for review" with title "Agent Swarm" sound name "Glass"'
        ])
    elif item["action"] == "human":
        subprocess.run([
            "osascript", "-e",
            f'display notification "Task {item["task"]} needs attention: {item["reason"]}" with title "Agent Swarm ⚠️" sound name "Basso"'
        ])

if not needs_attention:
    print("\n✨ All agents running smoothly")
else:
    print(f"\n⚠️  {len(needs_attention)} tasks need attention")
PYEOF
```

### Step 3.2: 设置 Cron 监控

```bash
# 每 10 分钟检查一次 agent 状态
chmod +x .agent-swarm/scripts/check-agents.sh

# 编辑 crontab
crontab -e

# 添加这一行 (替换项目路径):
# */10 * * * * /path/to/your/project/.agent-swarm/scripts/check-agents.sh >> /path/to/your/project/.agent-swarm/logs/monitor.log 2>&1
```

---

## Phase 4: 多 Agent 路由策略

### 你的 Agent 选型矩阵

基于你已有的工具，建立路由规则：

```
┌───────────────────────────────────────────────────────────────────────┐
│                          你 (Orchestrator)                             │
│     持有: 业务上下文、客户需求、架构决策、Obsidian vault                │
└───┬──────────┬──────────┬──────────┬──────────┬───────────┬───────────┘
    │          │          │          │          │           │
┌───▼────┐ ┌──▼────┐ ┌───▼──┐ ┌────▼─────┐ ┌──▼─────┐ ┌──▼──────┐
│ Claude │ │Ampcode│ │Codex │ │  Droid   │ │Gemini  │ │Pi-mono  │
│ Code   │ │       │ │      │ │(Factory) │ │ CLI    │ │(GLM-5)  │
│        │ │       │ │      │ │          │ │        │ │         │
│架构规划 │ │快速执行│ │深度推理│ │端到端    │ │1M上下文│ │极致定制  │
│Skills  │ │并行任务│ │后端   │ │Ticket→PR│ │免费    │ │多模型   │
│Git 操作│ │前端 UI│ │重构   │ │多模型调度│ │Search  │ │TS 扩展  │
│文档    │ │批量变更│ │Debug  │ │CI/CD    │ │Grounding│ │开源     │
└────────┘ └───────┘ └──────┘ └──────────┘ └────────┘ └─────────┘
```

### Droid 的特殊定位

Droid (Factory.ai) 不是普通的 coding agent——它是目前 Terminal-Bench 排名第一的 agent：
- **Droid + Opus** (58.8%) 打败 **Claude Code + Opus** (43.2%)
- **Droid + GPT-5** (52.5%) 打败 **Codex CLI** (42.8%)

核心差异：Droid 从同一个模型中**榨取更多能力**，而不是依赖更好的模型。它自带：
- GitHub/GitLab/Jira/Slack 原生集成——从 issue assign 自动触发
- 多模型调度——内部自动选最合适的模型
- 全链路追踪——从 ticket 到 code 到 PR 全程可追溯
- VS Code / Zed 扩展 + 终端 CLI 双入口

**路由建议**：当任务是一个完整的、有清晰 spec 的 feature 时，优先给 Droid。它擅长的不是单步操作，而是端到端交付。

### Gemini CLI 的特殊定位

Gemini CLI 是 Google 开源的终端 AI agent，核心优势是**免费 + 1M token context**：
- 用个人 Google 账号登录即可免费使用 Gemini 2.5 Pro
- **1M token context window**——可以一次性装入整个中型项目的所有代码
- 内置 **Google Search grounding**——agent 能实时搜索文档和 API 参考
- 开源 (Apache 2.0)，可审计、可魔改
- 支持 MCP 协议扩展

**路由建议**：
- 大代码库全局分析（monorepo 理解、依赖关系梳理）→ 利用 1M context 优势
- 需要联网查资料的任务（查 API 文档、查最新 SDK 用法）→ Search grounding
- 低优先级批量任务 → 免费额度消化

### Pi-mono (GLM-5) 的特殊定位

Pi-mono 是极致可定制的 AI agent toolkit，搭配 GLM-5 模型：
- **多模型随时切换**：支持 16+ providers（OpenAI, Anthropic, Bedrock, GLM-5 等），同一个工作流中可按步骤选模型
- **TypeScript 扩展系统**：自定义 tools、UI、prompt templates，热重载
- **Session 树形管理**：JSONL 存储，支持 `/fork` 从任意历史点分叉，`/tree` 导航
- **GLM-5 中文优势**：中文代码注释、中文文档生成等场景表现更好
- **哲学差异**：Pi 不内置 sub-agents、plan mode、permission gates——全部通过扩展实现，"adapt pi to your workflows, not the other way around"

**路由建议**：
- 需要高度定制工作流的任务 → 写 TypeScript 扩展
- 中文密集型任务（中文文档、中文 API 对接）→ GLM-5 母语优势
- 需要在任务中途切换底层模型 → Pi 的多 provider 切换
- 实验性任务（尝试不同模型对比效果）→ Pi 快速切 provider

### 路由决策表

| 任务特征 | 选择 Agent | 原因 |
|---------|-----------|------|
| 需要读 Obsidian vault 上下文 | Claude Code | Skills 系统 + memory |
| 并行修改 5+ 个文件 | Ampcode | Subagents 并行 |
| 后端业务逻辑 bug | Codex | 深度推理最强 |
| 快速 CSS/UI 调整 | Ampcode | Rush 模式最快 |
| 完整 feature (Ticket→PR) | Droid | 端到端自动化最强，自带 context 抓取 |
| 新功能架构设计 | Claude Code | Plan mode + worktree |
| Multi-repo 重构 | Codex | 跨文件推理能力强 |
| 写测试 | Ampcode | 批量生成 + 并行验证 |
| Git 操作 (rebase, merge) | Claude Code | 权限更灵活 |
| 紧急 hotfix | Ampcode | 速度最快 |
| 完整 feature (有 spec/ticket) | Droid | 端到端最强，自动拉 context |
| 从 Jira/GitHub issue 出发 | Droid | 原生集成，issue assign 即触发 |
| 需要最高代码质量 | Droid | Terminal-Bench #1，同模型产出更好 |
| 超大代码库分析 (monorepo) | Gemini CLI | 1M token context，装得下整个项目 |
| 需要联网搜索的任务 | Gemini CLI | 内置 Google Search grounding |
| 预算敏感的批量任务 | Gemini CLI | 免费额度，适合低优先级任务 |
| 高度定制的工作流 | Pi-mono | TypeScript 扩展，自定义 tools |
| 尝试 GLM-5 中文场景 | Pi-mono | 原生支持 GLM-5，中文理解强 |
| 需要切换多个底层模型 | Pi-mono | 支持 16+ providers，随时切换 |

### 实际操作：同时启动多个 Agent

```bash
# 场景：一个完整 feature 需要多个 agent 协作

# 1. 后端 API (Codex - 深度推理)
./agent-swarm/scripts/spawn-agent.sh \
    feat-api \
    feat/billing-api \
    codex \
    "Implement POST /api/billing/subscribe endpoint. Schema in src/types/billing.ts. Follow existing patterns in src/routes/."

# 2. 前端 UI (Ampcode - 快速执行)
./agent-swarm/scripts/spawn-agent.sh \
    feat-ui \
    feat/billing-ui \
    ampcode \
    "Build the subscription page at /billing. Use existing components from src/components/. Match the design in figma-exports/billing.png"

# 3. 测试 (Claude Code - 全面覆盖)
./agent-swarm/scripts/spawn-agent.sh \
    feat-tests \
    feat/billing-tests \
    claude-code \
    "Write comprehensive tests for the billing feature. Unit tests for API + E2E tests with Playwright. Cover edge cases: expired cards, duplicate subscriptions, webhook failures."

# 4. API 文档 (Gemini CLI - 免费 + 联网查 Stripe 文档)
./agent-swarm/scripts/spawn-agent.sh \
    feat-docs \
    feat/billing-docs \
    gemini-cli \
    "Generate API documentation for the billing endpoints. Search for Stripe API best practices and include webhook setup guide."

# 5. 中文用户手册 (Pi-mono/GLM-5 - 中文生成优势)
./agent-swarm/scripts/spawn-agent.sh \
    feat-zh-docs \
    feat/billing-zh-docs \
    pi-mono \
    "根据 src/routes/billing 的 API 接口，生成中文版用户手册，包含请求示例和错误码说明。"

# 查看所有 agent 状态
tmux list-sessions | grep -E "codex|ampcode|claude-code|droid|gemini|pi-mono"
```

### 场景二：用 Droid 做端到端交付

当任务有清晰 spec 时，Droid 一个顶五个：

```bash
# Droid 从 GitHub issue 自动拉 context，实现完整 feature
./agent-swarm/scripts/spawn-agent.sh \
    feat-billing-full \
    feat/billing-complete \
    droid \
    "Implement the billing feature described in issue #42. Include API, frontend, tests, and documentation."
```

---

## Phase 5: Mid-Task Redirection（关键技巧）

这是整套系统最实用的技巧——agent 跑偏时不要 kill，用 tmux send-keys 注入纠正指令。

### 基本操作

```bash
# 查看 agent 当前在做什么
tmux capture-pane -t claude-code-feat-api -p | tail -20

# 纠正方向 (Claude Code)
tmux send-keys -t claude-code-feat-api "Stop. Focus on the API layer first, don't touch the database schema yet." Enter

# 补充上下文 (Codex)
tmux send-keys -t codex-feat-api "The billing schema is in src/types/billing.ts. Use Stripe's API format." Enter

# 缩小范围 (Ampcode)
tmux send-keys -t ampcode-feat-ui "Only modify src/pages/billing.tsx and src/components/PricingCard.tsx. Don't create new files." Enter

# 让 Gemini 搜索特定文档 (Gemini CLI)
tmux send-keys -t gemini-cli-feat-docs "Search for the latest Stripe Checkout Session API and update the webhook examples." Enter

# 切换 Pi-mono 底层模型 (Pi-mono)
tmux send-keys -t pi-mono-feat-zh-docs "/model glm-5" Enter
```

### 为什么比 kill + respawn 好

```
Kill + Respawn:
  ❌ 丢失 agent 已建立的代码理解
  ❌ 重新读取所有文件，浪费 tokens
  ❌ 可能重复犯同样的错误

Mid-task Redirect:
  ✅ 保留已有上下文
  ✅ 只注入增量信息
  ✅ agent 能从错误中学习
  ✅ 更像"管理一个人"而不是"重启机器"
```

---

## Phase 6: 自动化 Code Review

### 多模型交叉 Review

Elvis 用三个 AI reviewer，你可以这样配置：

```bash
# 在 PR 创建后，自动触发 review
# 可以做成 GitHub Action 或本地脚本

# Review 1: Droid (最全面 - Terminal-Bench #1)
droid "Review PR #${PR_NUMBER}. Check logic, edge cases, security, and performance."

# Review 2: Claude Code (架构 + 安全)
claude -p "Review this PR for architectural issues and security vulnerabilities. Be specific, not generic. Only flag issues with HIGH confidence. PR diff: $(gh pr diff $PR_NUMBER)"

# Review 3: Gemini CLI (免费 + 联网验证 - 查最新 API 用法是否正确)
gemini -p "Review this PR. Search for current best practices of any libraries used. Flag deprecated APIs or security advisories. PR diff: $(gh pr diff $PR_NUMBER)"
```

**Review 工具选型建议**：

| Reviewer | 强项 | 成本 |
|----------|------|------|
| Droid | 最全面，逻辑 + edge cases + 安全 | 按量 |
| Claude Code | 架构一致性，overengineering 检测 | 订阅内 |
| Gemini CLI | 联网验证依赖版本/API 是否过期 | 免费 |
| Codex | 深度推理，race conditions | 按量 |
| Pi-mono | 可定制 review 规则，团队规范检查 | API 按量 |

### Definition of Done 清单

PR 不等于完成。在 merge 之前确认：

- [ ] PR created with description
- [ ] Branch synced to main (no conflicts)
- [ ] CI passing (lint, types, tests)
- [ ] At least 1 AI review passed
- [ ] Screenshots included (if UI changes)
- [ ] Human review completed (5-10 min)

---

## Phase 7: Worktree 清理

### 创建清理脚本

创建 `.agent-swarm/scripts/cleanup.sh`：

```bash
#!/bin/bash
# 清理已完成任务的 worktrees

PROJECT_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TASKS_FILE="${PROJECT_ROOT}/.agent-swarm/tasks/active-tasks.json"

echo "🧹 Cleaning up completed worktrees..."

python3 << 'PYEOF'
import json, subprocess, os

project_root = os.environ.get("PROJECT_ROOT", ".")
tasks_file = f"{project_root}/.agent-swarm/tasks/active-tasks.json"

with open(tasks_file) as f:
    data = json.load(f)

remaining = []
cleaned = 0

for task in data["tasks"]:
    if task["status"] in ("completed", "merged", "failed"):
        worktree = f"{project_root}/.worktrees/{task['worktree']}"
        if os.path.exists(worktree):
            subprocess.run(["git", "-C", project_root, "worktree", "remove", worktree, "--force"])
            print(f"  🗑️  Removed: {task['id']}")
            cleaned += 1
        # 清理已 merge 的远程分支
        if task["status"] == "merged":
            subprocess.run(["git", "-C", project_root, "branch", "-d", task["branch"]], capture_output=True)
    else:
        remaining.append(task)

data["tasks"] = remaining
with open(tasks_file, "w") as f:
    json.dump(data, f, indent=2)

print(f"\n✅ Cleaned {cleaned} worktrees. {len(remaining)} tasks still active.")
PYEOF
```

```bash
# 每天运行一次清理
chmod +x .agent-swarm/scripts/cleanup.sh

# 加入 crontab (每天凌晨 2 点)
# 0 2 * * * /path/to/project/.agent-swarm/scripts/cleanup.sh >> /path/to/project/.agent-swarm/logs/cleanup.log 2>&1
```

---

## Phase 8: 渐进式采纳路线

不要一步到位。按以下顺序逐步引入：

### Week 1: 手动 Worktree + 单 Agent

```bash
# 只用 git worktree 隔离 + 单个 agent
git worktree add ../feat-xxx -b feat/xxx origin/main
cd ../feat-xxx
claude -p "your prompt"
```

**目标**：熟悉 worktree 工作流，体验隔离带来的好处。

### Week 2: Tmux + Mid-task Redirection

```bash
# 在 tmux 中运行 agent，练习 send-keys 纠正
tmux new-session -d -s agent1 "claude -p 'prompt'"
tmux send-keys -t agent1 "correction" Enter
```

**目标**：掌握 tmux 管理 agent 的核心技巧。

### Week 3: 双 Agent 并行

```bash
# 同时启动两个 agent 做不同任务
# Agent 1: Claude Code 做后端
# Agent 2: Ampcode 做前端
```

**目标**：体验并行开发，感受 RAM 和 context 的边界。

### Week 4: 完整 Swarm + 监控

```bash
# 使用 spawn-agent.sh + check-agents.sh
# 自动监控 + 通知
```

**目标**：跑通完整流程，开始积累路由经验。

---

## 瓶颈与注意事项

### RAM 是真正的瓶颈

| 并行 Agent 数 | 预估 RAM 需求 | 适合机器 |
|:---:|:---:|:---:|
| 1-2 | 8-16 GB | MacBook Air/Pro |
| 3-4 | 32 GB | Mac Mini M4 Pro |
| 5-8 | 64-128 GB | Mac Studio M4 Max |

每个 agent = 独立 worktree + node_modules + 编译器 + 测试 runner。

### 成本估算

| 工具 | 月费 | 备注 |
|------|------|------|
| Claude Code (Max plan) | $100-200 | 主力 orchestrator + agent |
| Codex | $90 | 后端深度推理 |
| Ampcode | $20-100 | 快速执行 |
| Droid (Factory.ai) | $40-200 | 端到端 feature 交付，Terminal-Bench #1 |
| Gemini CLI | 免费 | 个人 Google 账号即可，1M context |
| Pi-mono (GLM-5) | API 按量 | GLM-5 API 费用，相对便宜 |
| **合计** | **$250-590+** | 6 个工具，覆盖所有场景 |

### 常见陷阱

1. **Token 成本失控**：agent 陷入循环 30 分钟能烧 $20。设置 timeout。
2. **Agent 之间的 merge conflict**：确保各 agent 改不同文件，或按顺序 merge。
3. **过度依赖 AI review**：AI review 是辅助，不能替代你对业务逻辑的理解。
4. **Commit 数量虚荣指标**：94 commits/day 不等于 94 个有价值的功能。

---

## 快速参考卡片

```bash
# ---- 启动 ----
./agent-swarm/scripts/spawn-agent.sh <id> <branch> <agent> "prompt"

# ---- 监控 ----
tmux list-sessions                              # 查看所有 agent
tmux attach -t <session>                         # 进入 agent 终端
tmux capture-pane -t <session> -p | tail -20     # 偷看 agent 输出

# ---- 纠正 ----
tmux send-keys -t <session> "new instruction" Enter

# ---- 状态 ----
./agent-swarm/scripts/check-agents.sh            # 检查所有 agent

# ---- 清理 ----
./agent-swarm/scripts/cleanup.sh                 # 清理已完成的 worktrees
git worktree list                                # 查看所有 worktrees
```

---

## 来源：Elvis 的 OpenClaw 原型

> 原文作者: Elvis (@elvissun) | 2026-02-23 | 905K Views, 3.6K Likes, 436 RT
> 原文链接: [X Article](https://x.com/elvissun/status/2025920521871716562)

### 实战数据

- **单日 94 次 commit**——最高产的一天，当天开了 3 个客户电话，一次都没打开编辑器。日均约 50 次 commit。
- **30 分钟内 7 个 PR**——从想法到生产环境，编码和验证基本全自动化。
- **Commit → MRR**：当天交付大多数 feature request，速度把线索转化为付费客户。

### Orchestrator vs Coding Agent：Context 分工

> 专业化来自 context，而不是不同的模型。

| | **ZOE (编排器)** | **CODEX (编码 Agent)** |
|---|---|---|
| **持有内容** | 业务上下文、客户 CRM、会议纪要、付款人信息 | AGENTS.md、代码仓库规范、代码风格指南 |
| **工程文档** | — | 设计文档、Feature specs、API schema |
| **擅长** | 理解"为什么"、客户优先级、撰写 prompt | 理解代码库、遵循规范、写正确代码 |
| **不擅长** | 写实际代码、代码规范 | 知道为什么重要、长期记忆 |

### Ralph Loop V2：主动学习的编排器

这套系统的核心不是"重启失败的 agent"，而是让 Orchestrator 分析失败并带着完整业务上下文写出更好的 prompt：

- Agent 跑出 context → "只关注这三个文件。"
- Agent 走错方向 → "Stop. 客户要的是 X 不是 Y。这是他们在会议上说的原话。"
- Agent 需要澄清 → "这是客户的邮件和他们公司的业务。"

**Orchestrator 不等人分配任务，而是主动找活干**：
- Morning: 扫 Sentry → 发现新 error → spawn agent 调查和修复
- After meetings: 扫会议纪要 → 标记 feature request → spawn coding agents
- Evening: 扫 git log → 更新 changelog 和客户文档

奖励信号 = CI passing + 多 AI review 通过 + human merge。随时间推移，Orchestrator 写的 prompt 越来越好，因为它记得什么 shipped 了。

### 一键搭建捷径

把本文整个复制进 OpenClaw/Claude Code，告诉它："Implement this agent swarm setup for my codebase." 它会读架构、创建脚本、搭目录结构、配置 cron 监控。约 10 分钟搞定。

---

## Related

- [[ai-agent-workflow-principles]] - Agent 工作流原则
- [[claude-code-vs-ampcode]] - 工具对比
- [[ampcode-subagents]] - Ampcode 并行处理
- 原文: [Elvis @elvissun on X](https://x.com/elvissun/status/2025920521871716562)

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-02-24 | 初次创建，基于 Elvis 的 OpenClaw 架构，适配多 AI 工具环境 |
| 2026-03-01 | 合并 openclaw-agent-swarm-elvis.md 独有内容（ZOE/CODEX 对比、Ralph Loop V2、实战数据） |
