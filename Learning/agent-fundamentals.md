---
created: 2026-04-10
tags:
  - learning
  - agent
  - phase1
source: "[[Projects/agent-mastery-plan|Agent Mastery Plan]]"
repo: https://github.com/shareAI-lab/learn-claude-code
status: complete
---

# Agent 核心原理笔记 — learn-claude-code

> **核心公式**: Agent = while(true) { LLM(context) → parse action → execute tool → append result }

## 一、系统全景：四阶段架构

```
用户输入 → messages[] → Agent Loop → Tool Pipeline → 结果回写 → 继续推理
```

| 阶段   | 章节      | 目标                     |
| ---- | ------- | ---------------------- |
| 阶段 1 | s01-s06 | 先做出一个能工作的单 agent       |
| 阶段 2 | s07-s11 | 补安全、扩展、记忆、提示词、恢复       |
| 阶段 3 | s12-s14 | 临时清单升级成持久化任务系统         |
| 阶段 4 | s15-s19 | 从单 agent 升级成多 agent 平台 |

## 二、s01 — Agent Loop（核心循环）

> **一句话**: Agent 之所以从"会说"变成"会做"，是因为系统持续把现实结果喂回模型。

### 最小回路

```
user message → LLM → stop_reason?
  ├── end_turn → 结束
  └── tool_use → 执行工具 → tool_result → 写回 messages → 下一轮
```

### 关键数据结构

```python
@dataclass
class LoopState:
    messages: list          # 对话历史 = 模型的工作上下文
    turn_count: int = 1     # 当前轮次
    transition_reason: str | None = None  # 为什么继续下一轮
```

### 三条铁律

1. **assistant 回复必须写回 messages** — 否则上下文断层
2. **tool_result 必须写回 messages** — 否则模型看不到执行结果
3. **tool_result 必须绑定 tool_use_id** — 否则模型分不清对应关系

### 最小代码骨架

```python
def agent_loop(state):
    while True:
        response = client.messages.create(
            model=MODEL, system=SYSTEM,
            messages=state.messages, tools=TOOLS
        )
        state.messages.append({"role": "assistant", "content": response.content})
        
        if response.stop_reason != "tool_use":
            return  # 任务完成
        
        results = []
        for block in response.content:
            if block.type == "tool_use":
                output = run_tool(block)
                results.append({
                    "type": "tool_result",
                    "tool_use_id": block.id,
                    "content": output,
                })
        state.messages.append({"role": "user", "content": results})
```

## 三、s02 — Tool Use（工具分发）

> **一句话**: 加工具 = 加 handler + 加 schema，循环永远不变。

### Dispatch Map 模式

```python
TOOL_HANDLERS = {
    "bash":       lambda **kw: run_bash(kw["command"]),
    "read_file":  lambda **kw: run_read(kw["path"], kw.get("limit")),
    "write_file": lambda **kw: run_write(kw["path"], kw["content"]),
    "edit_file":  lambda **kw: run_edit(kw["path"], kw["old_text"], kw["new_text"]),
}
```

### 三个稳定点

| 概念 | 作用 |
|------|------|
| **Tool Schema** | JSON schema 给模型看的说明 |
| **Handler Map** | `{tool_name: handler_fn}` 分发入口 |
| **tool_result** | 结果回流到主循环的统一出口 |

### 路径沙箱

```python
def safe_path(p: str) -> Path:
    path = (WORKDIR / p).resolve()
    if not path.is_relative_to(WORKDIR):
        raise ValueError(f"Path escapes workspace: {p}")
    return path
```

### 消息规范化

API 有三条硬性约束：
1. 每个 `tool_use` 必须有匹配的 `tool_result`
2. user/assistant 消息必须严格交替
3. 只接受协议定义的字段

> [!important]
> `messages` 列表是系统的内部表示，API 看到的是规范化后的副本。两者不是同一个东西。

## 四、s03 — Todo / Planning（会话内规划）

> **一句话**: 把"当前要做什么"从模型脑内，移到系统可观察的状态里。

### 核心思想

- 不是替模型思考，而是把"正在做什么"**外显**出来
- 会话内的轻量计划，**不是**持久化任务系统（那是 s12）

### 关键约束

```
同一时间，最多一个 in_progress
```

### 数据结构

```python
@dataclass
class PlanItem:
    content: str                    # 这一步要做什么
    status: str = "pending"         # pending | in_progress | completed
    active_form: str = ""           # 进行时描述

@dataclass
class PlanningState:
    items: list[PlanItem]
    rounds_since_update: int = 0    # 多少轮没更新了
```

### Reminder 机制

如果连续 3 轮没更新计划，系统主动提醒：
```python
if rounds_since_update >= 3:
    inject("<reminder>Refresh your plan before continuing.</reminder>")
```

## 五、s04 — Subagent（子智能体）

> **一句话**: 子智能体的核心不是多一个角色，而是多一个**干净上下文**。

### 核心模式

```
Parent agent → task tool → Subagent(fresh messages=[])
                              ↓
                        独立执行，共享文件系统
                              ↓
                        只返回摘要 → Parent continues
```

### 关键设计

| 决策 | 原因 |
|------|------|
| 新建空 `messages[]` | 上下文隔离，减噪 |
| 过滤工具集（不给 task） | 防止无限递归 |
| 设 `max_turns` | 防止无限运行 |
| 只返回摘要 | 父上下文保持干净 |

### Fork 模式（进阶）

```python
sub_messages = list(parent_messages)  # 继承父上下文
sub_messages.append({"role": "user", "content": prompt})
```

> [!tip]
> 先把一次性子任务外包做明白，再考虑 fork、角色化、多 agent 协作。

## 六、s05 — Skills（按需知识加载）

> **一句话**: 把可选知识从常驻 prompt 里拆出来，改成按需加载。

### 两层设计

```
第 1 层：轻量发现（目录） → 名称 + 描述，放 system prompt
第 2 层：按需加载（正文） → load_skill() 工具返回完整内容
```

### Skill vs Memory vs CLAUDE.md

| 概念 | 用途 |
|------|------|
| **Skill** | 某类任务才需要的做法/知识（可选手册） |
| **Memory** | 跨会话仍然有价值的事实/偏好 |
| **CLAUDE.md** | 更稳定的全局规则 |

## 七、s06 — Context Compact（上下文压缩）

> **一句话**: 压缩不是删历史，而是把细节搬走，好让系统继续工作。

### 三层压缩策略

| 层级 | 触发条件 | 做法 |
|------|----------|------|
| **持久化** | 工具输出太大 | 全文写磁盘，留预览 |
| **微压缩** | 旧结果积累 | 只保留最近 3 个完整结果，旧的换占位 |
| **完整压缩** | 整体过长 | 生成连续性摘要替换历史 |

### 压缩后必须保住的 5 类信息

1. 当前任务目标
2. 已完成的关键动作
3. 已修改或重点查看过的文件
4. 关键决定与约束
5. 下一步应该做什么

## 八、核心抽象总结

```
┌─────────────────────────────────────────┐
│            Agent 系统全景                 │
├─────────────────────────────────────────┤
│  messages[] ← 工作上下文（心脏）          │
│  LoopState  ← 循环控制状态               │
│  ToolDispatchMap ← 工具名 → handler      │
│  PlanningState ← 外显计划状态            │
│  SubagentContext ← 隔离的子上下文         │
│  SkillRegistry ← 按需知识注册表          │
│  CompactState ← 上下文预算管理           │
└─────────────────────────────────────────┘
```

> [!success] 学完标志
> 能凭记忆写出 `messages → model → tool_result → next turn` 这条回路，并理解每层机制插在这条流的哪个位置。

## 相关链接

- 仓库: [learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)
- 代码目录: `~/Projects/learn-claude-code/agents/`
- 文档目录: `~/Projects/learn-claude-code/docs/zh/`
- 下一步: [[agent-mastery-plan#Day 3-4 对照 pi-mono 源码|Day 3-4 对照 pi-mono 源码]]
