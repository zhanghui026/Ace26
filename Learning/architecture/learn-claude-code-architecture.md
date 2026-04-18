---
title: Learn Claude Code 架构深度解析
date: 2026-04-10
tags:
  - agent
  - architecture
  - claude-code
  - learning
source: https://github.com/shareAI-lab/learn-claude-code
status: complete
---

# Learn Claude Code 架构深度解析

> 本文是对 [learn-claude-code](https://github.com/shareAI-lab/learn-claude-code) 项目的深度学习笔记，涵盖从零构建 Coding Agent 系统的完整架构设计。

## 核心思想

**模型负责思考，代码负责给模型提供工作环境（harness）。**

这个 harness 主要由以下部分组成：
- **Agent Loop**：不停地"向模型提问 → 执行工具 → 把结果喂回去"
- **Tools**：读文件、写文件、改文件、跑命令、搜索内容
- **Planning**：把大目标拆成小步骤，不让 agent 乱撞
- **Context Management**：避免上下文越跑越脏、越跑越长
- **Permissions**：危险操作先过安全关
- **Hooks**：不改核心循环，也能扩展行为
- **Memory**：把跨会话仍然有价值的信息保存下来
- **Prompt Construction**：把系统说明、工具信息、约束和上下文组装好
- **Tasks / Teams / Worktree / MCP**：让系统从单 agent 升级成更完整的工作平台

## 四阶段学习路径

| 阶段 | 章节 | 目标 |
|---|---|---|
| 1 | s01-s06 | 构建能工作的单 Agent |
| 2 | s07-s11 | 补充安全、扩展、记忆、恢复 |
| 3 | s12-s14 | 升级为持久化任务系统 |
| 4 | s15-s19 | 多 Agent 协作与外部工具 |

---

## 阶段一：核心单 Agent (s01-s06)

### s01: Agent Loop - 最小循环

**核心数据结构：**
```python
@dataclass
class LoopState:
    messages: list          # 对话历史
    turn_count: int = 1     # 轮次计数
    transition_reason: str | None = None  # 为什么继续循环
```

**核心循环逻辑：**
```
用户输入 → messages.append(user)
    ↓
调用模型 → response = client.messages.create(...)
    ↓
追加回复 → messages.append(assistant)
    ↓
检查 stop_reason ─── 不是 tool_use ──→ 结束
    ↓ 是 tool_use
执行工具 → results = execute_tool_calls()
    ↓
追加结果 → messages.append(user: tool_results)
    ↓
继续循环 ←────────────────────────────┘
```

**关键洞察：** `tool_result` 是循环的驱动力 —— 模型要工具结果才能继续思考。

### s02: Tool Use - 工具分发

**Dispatch Map（工具分发表）：**
```python
TOOL_HANDLERS = {
    "bash":       lambda **kw: run_bash(kw["command"]),
    "read_file":  lambda **kw: run_read(kw["path"], kw.get("limit")),
    "write_file": lambda **kw: run_write(kw["path"], kw["content"]),
    "edit_file":  lambda **kw: run_edit(kw["path"], kw["old_text"], kw["new_text"]),
}
```

**消息规范化：**
1. 去除 API 不认识的内部字段
2. 确保每个 tool_use 都有对应的 tool_result
3. 合并连续同角色消息（API 要求严格交替）

### s03: Todo/Planning - 会话计划

**数据结构：**
```python
@dataclass
class PlanItem:
    content: str
    status: str = "pending"      # pending / in_progress / completed
    active_form: str = ""        # 可选的进行时标签

@dataclass
class PlanningState:
    items: list[PlanItem] = field(default_factory=list)
    rounds_since_update: int = 0  # 多久没更新计划了
```

**关键约束：**
- 最多 12 个待办项
- 只能有 1 个 `in_progress`
- 超过 3 轮没更新会提醒刷新计划

### s04: Subagent - 上下文隔离

**核心模式：**
```
Parent Agent                     Subagent
+------------------+             +------------------+
| messages=[...]   |             | messages=[]      |  ← 全新上下文
|                  |  dispatch   |                  |
| tool: task       | ─────────→ | while tool_use:  |
|   prompt="..."   |            |   call tools     |
|                  |  summary   |                  |
|   result = "..." | ←───────── | return last text |
+------------------+             +------------------+
```

**为什么需要子 agent？** 父上下文保持干净，探索性工作不污染主对话。

### s05: Skills - 按需加载知识

**两层模型：**
1. **Catalog（目录）** - 放在 system prompt 里，很小
2. **Full Body（完整内容）** - 用工具按需加载

```python
class SkillRegistry:
    def describe_available(self) -> str:
        # 只返回名字和描述，很便宜
        return "\n".join(f"- {name}: {desc}" for name, desc in skills)
    
    def load_full_text(self, name: str) -> str:
        # 返回完整 skill 内容，按需加载
        return f"<skill name=\"{name}\">\n{body}\n</skill>"
```

### s06: Context Compact - 上下文压缩

**三层压缩策略：**

| 策略 | 触发条件 | 做什么 |
|---|---|---|
| **Persist** | 工具输出 > 30KB | 存到磁盘，只保留预览 |
| **Micro-compact** | 每轮自动 | 旧的 tool_result 替换为占位符 |
| **Full compact** | 总上下文 > 50KB | 让模型总结，重启对话 |

---

## 阶段二：生产加固 (s07-s11)

### s07: Permission System - 权限管道

**核心思想：安全是管道，不是布尔值**

```
工具调用请求
    ↓
[Step 0] Bash 安全校验（sudo/rm -rf → 立即拒绝）
    ↓
[Step 1] Deny 规则（无条件拒绝，不可绕过）
    ↓
[Step 2] Mode 检查
    ├── plan 模式 → 拒绝所有写操作
    ├── auto 模式 → 只读自动通过
    └── default 模式 → 继续下一步
    ↓
[Step 3] Allow 规则（匹配则通过）
    ↓
[Step 4] 询问用户（y/n/always）
```

**三种权限模式：**
| 模式 | 读操作 | 写操作 |
|---|---|---|
| `default` | 匹配规则或询问 | 匹配规则或询问 |
| `plan` | 允许 | 全部拒绝 |
| `auto` | 自动允许 | 询问 |

### s08: Hook System - 扩展点

**不改主循环也能扩展行为**

```
事件类型：SessionStart / PreToolUse / PostToolUse

退出码约定：
  0 → 继续（可输出日志）
  1 → 阻止执行
  2 → 注入消息到上下文

配置文件：.hooks.json
{
  "hooks": {
    "PreToolUse": [
      {"matcher": "bash", "command": "./check_bash.sh"}
    ]
  }
}
```

### s09: Memory System - 跨会话记忆

**核心区分：Context vs Memory**
- **Context**：当前会话临时需要的信息
- **Memory**：未来会话仍有价值的信息

**Memory 类型：**
| 类型 | 用途 |
|---|---|
| `user` | 用户偏好（"我喜欢 tabs"） |
| `feedback` | 用户纠正（"不要做 X"） |
| `project` | 项目约定（非代码可推断的） |
| `reference` | 外部资源链接 |

**不应存入 Memory：**
- 代码结构（可从代码读取）
- 临时任务状态
- 密钥/凭证

### s10: System Prompt - 提示词组装

**管道式组装，不是一个大字符串**

```
┌─────────────────────────────────┐
│ Section 1: 核心指令              │  ← 静态
├─────────────────────────────────┤
│ Section 2: 工具列表              │  ← 静态
├─────────────────────────────────┤
│ Section 3: Skill 元数据          │  ← 静态
├─────────────────────────────────┤
│ Section 4: Memory 内容           │  ← 会话开始时加载
├─────────────────────────────────┤
│ Section 5: CLAUDE.md 链          │  ← 静态
├─────────────────────────────────┤
│ === DYNAMIC_BOUNDARY ===        │
├─────────────────────────────────┤
│ Section 6: 动态上下文            │  ← 每轮变化
│ (日期、目录、模型、平台)          │
└─────────────────────────────────┘
```

### s11: Error Recovery - 错误恢复

**三条恢复路径：**

```
LLM 响应
    ↓
[检查 stop_reason]
    │
    ├── "max_tokens" ──→ 策略1: 注入继续消息，重试（最多3次）
    │                    "Output limit hit. Continue directly."
    │
    ├── API 错误 ───────→ [检查错误类型]
    │                      │
    │                      ├── prompt_too_long → 策略2: auto_compact + 重试
    │                      │
    │                      └── 连接/限流 → 策略3: 指数退避重试
    │                                      delay = base * 2^attempt + jitter
    │
    └── "end_turn" ────→ 正常退出
```

---

## 阶段三：任务管理系统 (s12-s14)

### s12: Task System - 持久化任务图

**核心区分：Todo vs Task**
| 特性 | Todo (s03) | Task (s12) |
|---|---|---|
| 生命周期 | 会话内 | 跨会话持久 |
| 存储 | 内存 | `.tasks/task_{id}.json` |
| 依赖 | 无 | `blockedBy` / `blocks` |
| 状态 | 3种 | 4种 + owner |

**依赖图解析：**
```
Task 1 (completed)
    │ blocks:[2]
    ▼
Task 2 (blockedBy:[1] → [])  ← 自动清除
    │ blocks:[3]
    ▼
Task 3 (blockedBy:[2])       ← 等待 Task 2 完成
```

### s13: Background Tasks - 后台执行

**核心架构：主线程 + 后台线程 + 通知队列**

```
Main Thread                    Background Thread
+------------------+           +------------------+
| agent_loop       |           | subprocess.run() |
|                  |           |     ...          |
| [LLM call] <-----+-----------| enqueue(result)  |
|  ^drain queue    |           +------------------+
+------------------+
```

**Stall 检测：** 超过 45 秒未完成的任务被标记为 stalled

### s14: Cron Scheduler - 定时触发

**Cron 表达式：5 字段**
```
+-------+-------+-------+-------+-------+
| min   | hour  | dom   | month | dow   |
| 0-59  | 0-23  | 1-31  | 1-12  | 0-6   |
+-------+-------+-------+-------+-------+

"*/5 * * * *"   → 每 5 分钟
"0 9 * * 1"     → 周一 9:00
"30 14 * * *"   → 每天 14:30
```

**两种持久化模式：**
| 模式 | 存储 | 适用场景 |
|---|---|---|
| session-only | 内存 | 临时调试 |
| durable | `.claude/scheduled_tasks.json` | 跨会话 |

---

## 阶段四：多 Agent 与外部系统 (s15-s19)

### s15: Agent Teams - 多 Agent 协作基础

**Subagent vs Teammate：**
| | Subagent (s04) | Teammate (s15) |
|---|---|---|
| 生命周期 | spawn → execute → destroy | spawn → work → idle → work → ... |
| 上下文 | 全新 messages=[] | 独立线程持续运行 |
| 通信 | 返回摘要 | JSONL 收件箱 |

**通信架构：**
```
.team/config.json          .team/inbox/
{"team_name": "default",    ├── alice.jsonl
 "members": [               ├── bob.jsonl
   {"name":"alice",         └── lead.jsonl
    "role":"coder",
    "status":"idle"}
 ]}
```

### s16: Team Protocols - 协议握手

**Shutdown FSM：**
```
Lead                              Teammate
+---------------------+          +---------------------+
| shutdown_request    |          |                     |
| { request_id: abc } | -------> | receives request    |
+---------------------+          | decides: approve?   |
                                 +---------------------+
                                        |
+---------------------+          +------v--------------+
| shutdown_response   | <------- | shutdown_response   |
| { request_id: abc   |          | { request_id: abc   |
|   approve: true }   |          |   approve: true }   |
+---------------------+          +---------------------+
```

**Request 持久化：** `.team/requests/{request_id}.json`

### s17: Autonomous Agents - 自治调度

**Teammate 生命周期状态机：**

```
+-------+
| spawn |
+---+---+
    │
    ▼
+-------+  tool_use    +-------+
| WORK  | <----------- |  LLM  |
+---+---+              +-------+
    │
    │ stop_reason != tool_use OR idle tool
    ▼
+--------+
| IDLE   | ← 轮询 5s/次，最多 60s
+---+----+
    │
    ├──→ inbox 有消息？  ──→ resume WORK
    ├──→ task board 有未认领任务？ ──→ claim → resume WORK
    └──→ 超时 ──→ shutdown
```

**自动认领逻辑：**
```python
def is_claimable_task(task, role=None):
    return (
        task["status"] == "pending"           # 待处理
        and not task.get("owner")             # 无人认领
        and not task.get("blockedBy")         # 无阻塞
        and _task_allows_role(task, role)     # 角色匹配
    )
```

### s18: Worktree Isolation - 隔离执行车道

**核心思想：Task 是控制平面，Worktree 是执行平面**

```
Task (控制平面)                    Worktree (执行平面)
┌─────────────────┐              ┌─────────────────────────┐
│ .tasks/         │              │ .worktrees/             │
│   task_12.json  │───绑定────→  │   index.json            │
│   {             │              │   auth-refactor/        │
│     worktree:   │              │     ├── src/            │
│     "auth-ref"  │              │     ├── tests/          │
│   }             │              │     └── .git/           │
└─────────────────┘              └─────────────────────────┘
```

**Closeout 决策：**
- `action="keep"` → 保留目录，适用场景：需要后续工作或 review
- `action="remove"` → git worktree remove，可选 complete_task=true

### s19: MCP & Plugin - 外部能力接入

**核心思想：外部工具进入同一管道，不绕过权限**

```
┌─────────────────────────────────────────────────┐
│              Tool Pool                           │
│  Native Tools + MCP Tools (mcp__{server}__{tool})│
│                          │                       │
│                          ▼                       │
│              CapabilityPermissionGate            │
│              (same pipeline for all)             │
│                          │                       │
│           ┌──────────────┴──────────────┐       │
│           ▼                             ▼       │
│    NATIVE_HANDLERS              MCPToolRouter   │
└─────────────────────────────────────────────────┘
```

**MCP 工具命名约定：** `mcp__{server_name}__{tool_name}`

---

## 六大核心设计模式

### 模式 1：Dispatch Map（分发表）
```python
TOOL_HANDLERS = {"tool_name": handler_function, ...}
handler = TOOL_HANDLERS.get(tool_name)
output = handler(**tool_input)
```

### 模式 2：Context Isolation（上下文隔离）
```python
def run_subagent(prompt):
    sub_messages = [{"role": "user", "content": prompt}]  # 全新上下文
    # ... 子循环 ...
    return summary  # 只返回摘要，子上下文丢弃
```

### 模式 3：Pipeline Gate（管道门控）
```
tool_call → [Deny] → [Mode] → [Allow] → [Ask] → execute
```

### 模式 4：Notification Queue（通知队列）
```
Background Thread → enqueue(result) → Main Thread drain → inject as user message
```

### 模式 5：Control/Execution Plane Split（控制/执行平面分离）
- 控制平面：Task Record, Schedule Record, Protocol Request
- 执行平面：Background Slot, Worktree Dir, Teammate Thread

### 模式 6：Structured Handshake（结构化握手）
```
请求方 → {request_id, kind, ...} → 响应方
                ↓
       .team/requests/{id}.json (持久化)
                ↓
响应方 → {request_id, approve, ...} → 请求方
```

---

## 关键状态存储位置

| 状态类型 | 存储位置 | 生命周期 |
|---|---|---|
| 对话历史 | `messages[]` (内存) | 会话内 |
| 会话计划 | `PlanningState` (内存) | 会话内 |
| 持久记忆 | `.memory/*.md` | 跨会话 |
| 任务图 | `.tasks/task_{id}.json` | 跨会话 |
| 定时任务 | `.claude/scheduled_tasks.json` | 跨会话 |
| 团队配置 | `.team/config.json` | 跨会话 |
| 收件箱 | `.team/inbox/{name}.jsonl` | 消费即清 |
| 协议请求 | `.team/requests/{id}.json` | 完成前持久 |
| Worktree 索引 | `.worktrees/index.json` | 跨会话 |
| 生命周期事件 | `.worktrees/events.jsonl` | 追加日志 |

---

## 完整系统架构图

```
┌─────────────────────────────────────────────────────────────────────┐
│                              User                                    │
└───────────────────────────────────┬─────────────────────────────────┘
                                    │
                         ┌──────────▼──────────┐
                         │   Prompt Assembly   │
                         │   (s10: 6 sections) │
                         └──────────┬──────────┘
                                    │
┌───────────────────────────────────▼─────────────────────────────────┐
│                         Agent Loop (s01)                             │
│                                                                     │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  │
│   │  Model  │─▶│ Permis- │─▶│  Hooks  │─▶│ Execute │─▶│ Results │  │
│   │  Think  │  │  sion   │  │  (s08)  │  │  Tool   │  │  Back   │  │
│   └────▲────┘  └─────────┘  └─────────┘  └────┬────┘  └─────────┘  │
│        │                                      │                     │
│        └──────────────────────────────────────┘                     │
│                     tool_result drives loop                         │
└───────────────────────────────────┬─────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        ▼                           ▼                           ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│   Context     │         │    Memory     │         │    Skills     │
│   (s04, s06)  │         │    (s09)      │         │    (s05)      │
└───────────────┘         └───────────────┘         └───────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      Task Management (s12-s14)                       │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐             │
│  │ Task Board  │───▶│ Background  │───▶│    Cron     │             │
│  └──────┬──────┘    └─────────────┘    └─────────────┘             │
│         │ bind_worktree                                             │
│         ▼                                                           │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                  Worktree Isolation (s18)                    │   │
│  │  控制平面 (Task) ←──绑定──→ 执行平面 (Worktree)               │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      Team System (s15-s17)                           │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐             │
│  │  Teammates  │◀──▶│  Protocols  │◀──▶│  Autonomy   │             │
│  │ • Inbox     │    │ • Shutdown  │    │ • Idle poll │             │
│  │ • Thread    │    │ • Plan      │    │ • Auto-claim│             │
│  └─────────────┘    └─────────────┘    └─────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────────┐
│                   External Capabilities (s19)                        │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │   Native Tools + MCP Tools → CapabilityPermissionGate       │   │
│  │                    → NATIVE_HANDLERS / MCPToolRouter         │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 学完能回答的核心问题

| 问题 | 答案 |
|---|---|
| Agent 最小需要什么状态？ | `messages[]` + `tool_result` 驱动循环 |
| 为什么 `tool_result` 是核心？ | 它是模型继续思考的依据，没有它循环无法推进 |
| 为什么要子 Agent？ | 上下文隔离，探索性工作不污染主对话 |
| 权限、Hook、Memory 各解决什么？ | 安全、扩展性、跨会话持久 |
| Task 和 Worktree 什么关系？ | 控制平面 vs 执行平面，解耦但可绑定 |
| 多 Agent 如何协作？ | Inbox 通信 + Protocol 握手 + 自治认领 |
| 外部工具如何接入？ | MCP 统一命名，走同一权限管道 |
| 什么时候该升级系统？ | 单 Agent 不够 → Task → Team → Worktree → MCP |

---

## 演进路径总结

```
s01-s06: 单 Agent 能工作
         ↓ 加安全/扩展/记忆
s07-s11: 单 Agent 生产可用
         ↓ 加持久化任务
s12-s14: 任务系统
         ↓ 加多 Agent
s15-s17: 团队协作
         ↓ 加隔离执行
s18:     Worktree 并行
         ↓ 加外部能力
s19:     MCP 平台
```

**目标不是抄代码，而是理解设计，然后自己能做出来。**

---

## 相关链接

- [[agent-fundamentals]] - Agent 基础概念
- [[claude-code-claude-md-guide]] - Claude Code CLAUDE.md 指南
- 项目源码：https://github.com/shareAI-lab/learn-claude-code
