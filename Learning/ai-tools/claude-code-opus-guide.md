---
aliases: [Claude Code Opus 指南, Claude Code 最佳实践]
tags: [learning, claude-code, opus, workflow, best-practices]
created: 2026-02-23
status: active
skill: claude-code-mastery
category: claude-code
source: community
learned: 2026-02-23
updated: 2026-02-23
---

# Claude Code + Opus 4.5/4.6 本地使用指南

> 基于社区实践、个人经验、以及 Opus 4.5+ 模型特性，系统整理 Claude Code 的高效使用方法论。

## 参考来源

- [How I use Claude Code: Separation of planning and execution](https://news.ycombinator.com/item?id=47106686) — HN 讨论 (913 pts, 558 comments)，本文多数实践源自该帖的社区经验汇总

---

## 一、理解 Opus 4.5+ 的本质变化

### 1.1 为什么 Opus 4.5+ 改变了提示方式

早期模型（Claude 3、GPT-4 初期）的训练数据分布不均匀——大量初级代码混杂少量专家代码。当你输入模糊指令时，模型倾向于输出"平均水平"的代码。社区因此发展出一套**人格装饰**策略：告诉模型"你是 15 年经验的 MIT 教授"，本质上是在引导注意力机制（attention mechanism）偏向专家级训练数据。

Opus 4.5+ 不再需要这种装饰。原因有三：

1. **后训练对齐更强**：模型已经被校准为默认输出高质量代码，不需要外部"人格激活"
2. **指令跟随能力提升**：模型能更精确地理解具体指令，花哨的修饰反而增加噪声
3. **工具调用行为是后训练的**：Claude Code 中的文件读取、搜索、执行等行为来自 Anthropic 的后训练，不是基础训练数据

**实际影响**：

```
❌ 旧方式: "You are a renowned Python expert with 15 years of experience at Google..."
✅ 新方式: "Read every function in auth.py. Identify the race condition in the session refresh logic."
```

| 旧策略 | 新策略 | 为什么更好 |
|--------|--------|-----------|
| 人格装饰 | 具体行为指令 | 减少 token 浪费，直达问题核心 |
| "Think deeply" | "Read the full file before answering" | 前者模糊，后者可执行可验证 |
| 情感激励 ("This is very important!") | 结构化约束 (`CRITICAL:` 标记) | 前者不稳定，后者是 Anthropic 内部实践 |

### 1.2 什么仍然有效

虽然 persona 装饰失效了，但**引导注意力的底层机制**没变。有效的做法是用**结构化格式**代替修辞：

- `CRITICAL:` 或 `RULE:` 标记关键约束——这是 Anthropic 自己系统提示中使用的格式
- 明确要求 "detailed analysis" 可以防止模型跳过细节——因为这触发了更多的推理步骤（test-time compute）
- 要求 "generate twenty sentences" 比 "be verbose" 更有效——具体数量强制模型分配更多输出空间

> [!info] 核心原则
> **对 Opus 4.5+：说什么做什么（What to do），而不是说你是谁（Who you are）**

---

## 二、规划与执行分离

### 2.1 为什么必须分离

LLM 本质上是一个**假设填充引擎**（assumption engine）。当你给出任务描述时，模型会基于训练数据**自动补全你没说的部分**——架构选型、边界条件、异常处理、命名规范，所有这些都被"默默假设"了。

问题在于：**你看不到这些假设，直到它们变成了代码**。

一旦假设变成代码，调试的就不再是语法或逻辑，而是架构和约束——这比修 bug 难一个数量级。规划阶段的目的就是**把隐形假设变成可见文本**，在它们硬化为代码之前暴露出来。

```
没有规划:
  用户需求 ──→ [隐形假设 A,B,C,D] ──→ 代码
                     ↑
               你看不到这些假设
               直到代码出了问题

有规划:
  用户需求 ──→ 规划文档 ──→ 审查假设 ──→ 确认 ──→ 代码
                  ↑
            假设被显式写出
            可以在编码前纠正
```

**真实案例**：HN 上一位开发者报告，让 Claude 直接实现一个缓存系统，它默认选择了 Redis（因为训练数据中 Redis 出现频率最高）。但项目实际需要的是 file-based cache（单机部署，无 Redis 依赖）。如果有规划阶段，这个假设会在第一时间暴露。

### 2.2 分阶段规划法

**核心思想**：不要一次规划完所有事情。把计划拆成 phases，每次只实现一个 phase，完成后更新计划再继续。

**为什么分阶段比一次性规划好**：

1. **注意力衰减**：Claude 的上下文窗口虽然很长，但注意力不是均匀分布的。一个 1500 行的计划文件，后半部分的执行质量会显著下降
2. **反馈循环更短**：每个 phase 完成后可以立即验证，发现偏差时返工成本最低
3. **计划本身会演化**：Phase 1 的实现结果常常改变 Phase 3 的最优方案。过早确定后续阶段是浪费

**实操方法**：

```markdown
# PLAN.md

## Phase 1: Data Layer (当前)
- [ ] 创建 SQLite schema
- [ ] 实现 CRUD 接口
- [ ] 编写单元测试

## Phase 2: API Layer (待定)
- [ ] RESTful endpoints
- [ ] 认证中间件
- [ ] 集成测试

## Phase 3: Frontend (待定)
- [ ] 组件设计
- [ ] 状态管理
- [ ] E2E 测试
```

关键指令：

```
实现 Phase 1。完成后停下来，不要继续 Phase 2。
更新 PLAN.md 标记完成项，并记录任何影响后续 phase 的发现。
```

**尺寸约束**：

| 文档 | 推荐长度 | 为什么 |
|------|----------|--------|
| 单个 phase 计划 | 100-300 行 | 超过 300 行注意力开始衰减 |
| 总体计划 | ≤ 1500 行 | 超过此规模应拆成独立规划轮次 |
| 状态文件 | ~30 行 | 只跟踪当前 phase 的 3-5 个关键项 |

### 2.3 "先别写代码"指令

**为什么需要它**：LLM 有强烈的"代码生成惯性"。当你描述一个需求时，模型的默认行为是立刻开始写代码——因为训练数据中 "需求描述→代码" 这个模式出现了无数次。

**用法**：在任务描述中加入 `Don't implement yet`（或"先别写代码"），强制模型进入分析模式而非生成模式。

```
分析 github_trending.py 的错误处理逻辑。
列出所有可能的异常场景和当前的处理方式。
Don't implement yet — 只输出分析结果。
```

**使用场景**：

| 场景 | 示例指令 |
|------|----------|
| 架构设计 | "设计缓存层方案，比较 3 种选型。Don't implement yet." |
| Bug 分析 | "分析这个间歇性失败的根因。Don't implement yet." |
| 重构规划 | "评估这个模块的技术债务。Don't implement yet." |
| 需求澄清 | "这个需求有哪些歧义点？Don't implement yet." |

---

## 三、多文档架构

### 3.1 为什么需要多个文档

一个常见的错误是把所有信息塞进一个巨大的 CLAUDE.md 或 PLAN.md。这会导致：

1. **注意力稀释**：模型需要在大量文本中"找到"相关信息，找不到就会用默认假设替代
2. **更新困难**：修改一处可能影响其他部分的上下文
3. **职责混乱**：架构决策、实现步骤、当前状态混在一起，模型不知道该优先参考哪个

**解决方案：信息分层**

```
┌──────────────────────────────────────────────────┐
│  Specs (架构层)                                    │
│  "这个系统是什么，为什么这样设计"                      │
│  ~1000 行，包含架构图、模块说明、设计决策              │
│  更新频率：低（架构变更时才更新）                      │
├──────────────────────────────────────────────────┤
│  Plans (执行层)                                    │
│  "现在要做什么，怎么做"                               │
│  100-300 行/phase，3-5 个 phases                    │
│  更新频率：中（每个 phase 完成后更新）                 │
├──────────────────────────────────────────────────┤
│  Status (状态层)                                   │
│  "当前在哪，下一步是什么"                             │
│  ~30 行，3-5 个关键项                               │
│  更新频率：高（每次操作后可能更新）                    │
└──────────────────────────────────────────────────┘
```

### 3.2 各文档的作用与写法

#### Specs — 架构与约束

**目的**：提供稳定的上下文，防止模型做出与架构矛盾的假设。

```markdown
# specs/architecture.md

## System Overview
单机部署的 Python 脚本，通过 launchd 每日执行。
无外部服务依赖（无 Redis、无消息队列）。
数据持久化使用 SQLite。

## Module Index
- github_trending.py: 主抓取逻辑
- github_trending_db.py: 数据库层
- run_github_trending.sh: 入口脚本

## Design Decisions
- 选择 SQLite 而非 PostgreSQL: 单机、无并发、零运维
- 选择 BeautifulSoup 而非 Scrapy: 单页面抓取，不需要爬虫框架
- 输出为 Markdown: 直接被 Obsidian 消费

## Constraints
- Python 3.12+, macOS only
- 不使用 async (没有并发需求)
- 所有输出必须是 Obsidian 兼容的 Markdown
```

**为什么有效**：当 Claude 看到 "无外部服务依赖" 时，它不会建议引入 Redis。当它看到 "单页面抓取" 时，它不会建议用 Scrapy。**约束比指令更强大**——它们缩小了搜索空间。

#### Plans — 实现步骤

**目的**：为当前 phase 提供精确的、可检查的步骤。

```markdown
# plans/phase-1-data-layer.md

## Objective
为 GitHub Trending 数据添加历史趋势追踪。

## Steps
1. [ ] 扩展 SQLite schema，添加 daily_snapshots 表
2. [ ] 实现 snapshot 写入函数
3. [ ] 实现 7-day/30-day 趋势查询
4. [ ] 编写测试：正常路径 + 空数据 + 重复数据
5. [ ] 更新 run_github_trending.sh 调用新逻辑

## Acceptance Criteria
- 每日运行后 daily_snapshots 新增一行
- 查询 7 天趋势返回正确的 star 增长率
- 所有测试通过

## Out of Scope (Phase 2)
- 前端展示
- 趋势报告生成
- 告警机制
```

**关键细节**：`Out of Scope` 部分明确告诉 Claude 什么不要做。没有这个，模型可能会"热心地"把 Phase 2 的内容也实现了。

#### Status — 工作记忆

**目的**：相当于 Claude 的"短期记忆"——上下文窗口是 RAM，status 文件是磁盘。

```markdown
# status.md

## Current Phase: 1 - Data Layer
## Current Step: 3 of 5

## Completed
- ✅ Schema 扩展完成 (daily_snapshots 表)
- ✅ snapshot 写入函数实现并测试

## In Progress
- 🔄 7-day/30-day 趋势查询

## Decisions Made
- 趋势计算使用简单差值而非回归，因为数据点少 (≤30)
- star_count 字段类型用 INTEGER 而非 REAL，因为 GitHub star 是整数

## Blockers
- 无
```

**为什么需要它**：长会话中 Claude 会"遗忘"早期内容（注意力衰减）。Status 文件让它在任何时候都能快速定位当前状态，而不是试图从上下文窗口中回溯。

### 3.3 活文档知识库

**核心思想**：记录已确认的事实和决策，让 Claude "证明"每一步符合已知事实。

```markdown
# knowledge-base.md

## Confirmed Facts
- GitHub Trending HTML 结构使用 .Box-row 作为每个 repo 的容器
- Star 数量在 <svg class="octicon-star"> 的 sibling 文本节点中
- Language 信息可能不存在（部分 repo 没有标注语言）
- 页面每次加载返回 25 个 repo

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-02-20 | 用 SQLite 替代 JSON 文件 | 支持历史查询，避免文件膨胀 |
| 2026-02-21 | Star 增长率用 7 天窗口 | 30 天数据不够，1 天波动太大 |
```

**使用方式**：在实现步骤中要求 Claude "在修改解析逻辑前，先验证 knowledge-base.md 中关于 HTML 结构的描述是否仍然正确"。

**为什么有效**：这模拟了工程团队中的"设计决策记录"（ADR）。新成员不需要考古 git log 就能理解为什么选了 SQLite。对 Claude 来说同理——它不需要猜测，直接参考确认过的事实。

---

## 四、子代理 (Subagent) 策略

### 4.1 为什么要分角色

单个 Claude 会话承担所有角色（规划者、实现者、审查者）时，指令会互相干扰。规划者需要发散思维，实现者需要精确执行，审查者需要批判性思考——这三种思维模式在同一个上下文中会互相拉扯。

**分角色的好处**：

1. **指令更聚焦**：每个 agent 只收到与自己角色相关的指令，推理质量更高
2. **上下文更干净**：主会话不会被大量代码和调试输出污染
3. **可并行**：独立的子任务可以同时执行

### 4.2 三种核心角色

```
┌─────────────────────────────────────────────────────────────┐
│                      主会话 (Orchestrator)                    │
│                                                               │
│  职责：任务分解、决策、验收                                      │
│  只保留：高层状态、关键决策、最终结果                              │
└───────┬───────────────────┬──────────────────┬──────────────┘
        │                   │                  │
        ▼                   ▼                  ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│  规划代理      │  │  实现代理      │  │  审查代理      │
│               │  │               │  │               │
│ - 分析需求    │  │ - 写代码      │  │ - 检查质量    │
│ - 探索架构    │  │ - 写测试      │  │ - 发现问题    │
│ - 生成计划    │  │ - 运行测试    │  │ - 建议改进    │
│               │  │               │  │               │
│ 返回: 计划文档 │  │ 返回: 代码变更 │  │ 返回: 审查报告 │
└───────────────┘  └───────────────┘  └───────────────┘
```

**实操示例**（使用 Claude Code 的 Task 工具）：

```
# 主会话中
规划代理：探索 github_trending.py 的错误处理逻辑，
         列出所有未处理的异常路径，输出为 findings.md

# 规划代理完成后
实现代理：基于 findings.md，为每个未处理的异常路径添加错误处理。
         遵循现有代码风格。每个修改都要有对应的测试。

# 实现代理完成后
审查代理：审查实现代理的所有变更。
         检查：1) 错误处理是否完整 2) 测试覆盖率 3) 是否引入副作用
```

### 4.3 使用场景

| 场景 | Agent 配置 | 为什么 |
|------|-----------|--------|
| 新功能开发 | 规划→实现→审查 | 完整生命周期，每阶段独立验证 |
| 大型重构 | 探索 + 多个并行实现 | 探索 agent 先摸清全貌，实现 agents 并行处理独立模块 |
| Bug 修复 | 调试→修复→验证 | 调试 agent 深入分析不受干扰，修复 agent 聚焦于最小变更 |
| 知识整理 | 多个研究 agents 并行 | 同时搜索不同方向，主会话汇总 |

---

## 五、Git 与测试集成

### 5.1 小原子提交

**为什么小提交比大提交好（尤其在 AI 协作中）**：

1. **回滚精度高**：AI 生成的代码不是 100% 正确的。大提交中一个错误可能需要手动从一堆正确代码中剥离；小提交只需 `git revert` 一步
2. **上下文保留**：详细的 commit message 是未来会话的上下文来源。Claude 可以通过 `git log` 理解之前的决策链
3. **审查友好**：小 diff 更容易人工审查，发现问题的概率更高

**Commit Message 规范**：

```bash
# 不好 — 信息量为零
git commit -m "update code"

# 好 — 包含 what 和 why
git commit -m "$(cat <<'EOF'
Add retry logic for GitHub Trending HTTP requests

GitHub occasionally returns 429 (rate limit). Added exponential backoff
with max 3 retries. Chose 429-specific handling over generic retry
because other HTTP errors (404, 500) should fail fast.

Tested: simulated 429 response, confirmed retry after 1s, 2s, 4s.
EOF
)"
```

**为什么写详细 message**：这不是给自己看的——是给 6 个月后的自己、给其他开发者、给未来的 Claude 会话看的。commit message 是**持久化的决策记录**。

### 5.2 测试前置

**为什么测试应该在规划阶段就确定**：

1. **测试定义了"完成"**：没有测试，"功能完成"是主观判断；有测试，通过就是完成
2. **测试暴露假设**：写测试用例时你被迫思考边界条件，这会发现规划中遗漏的场景
3. **AI 的验证闭环**：Claude 可以自己运行测试判断代码是否正确，不需要人工验证每个细节

**在计划中集成测试**：

```markdown
## Phase 1: Data Layer

### Step 1: 扩展 Schema
- 实现: 添加 daily_snapshots 表
- 测试:
  - ✅ 表创建成功
  - ✅ 重复创建不报错 (IF NOT EXISTS)
  - ✅ 字段类型正确

### Step 2: Snapshot 写入
- 实现: insert_snapshot(repo_name, stars, date)
- 测试:
  - ✅ 正常写入并可查询
  - ✅ 同一 repo 同一天重复写入的行为 (upsert? 报错?)
  - ✅ 空值处理 (repo_name=None, stars=None)
```

**TDD 与 Claude Code 的配合**：

```
# 使用 TDD skill
1. 先写测试 → 测试应该失败 (RED)
2. 让 Claude 写最小实现 → 测试通过 (GREEN)
3. 重构代码 → 测试仍然通过 (REFACTOR)
```

这个循环的好处是**每一步都有可观测的验证点**。Claude 不需要猜测自己的代码是否正确——运行测试就知道了。

---

## 六、CLAUDE.md 配置策略

### 6.1 分层配置

Claude Code 支持多级配置文件，每级有不同的职责：

```
~/.claude/CLAUDE.md              ← 全局：跨所有项目的个人原则
~/project/CLAUDE.md              ← 项目级：这个项目的架构和规范
~/project/module/CLAUDE.md       ← 模块级：特定模块的约束（可选）
```

**为什么分层**：全局文件定义你的工作风格（"总是先规划"），项目文件定义技术约束（"用 SQLite 不用 Postgres"）。不分层的话，全局原则会被项目细节淹没，或者每个项目都要重复写通用规则。

### 6.2 写好 CLAUDE.md 的原则

**DO — 写约束而非指令**：

```markdown
# 好：约束缩小搜索空间
## Constraints
- Python 3.12+, no async
- SQLite only, no external databases
- All output must be Obsidian-compatible Markdown
```

```markdown
# 不好：指令太具体，模型可能死板执行
## Instructions
- When creating a database, use SQLite
- When writing output, format it as Markdown
- Make sure Markdown works in Obsidian
```

约束告诉模型"什么不能做"，指令告诉模型"怎么做"。约束更好是因为它给模型留下了灵活性——在约束范围内，模型可以找到最优方案。

**DO — 包含"为什么"**：

```markdown
## Design Decisions
- 选择 SQLite 而非 PostgreSQL:
  **Why**: 单机部署，无并发需求，零运维成本。
  如果未来需要多用户访问，再考虑迁移。
```

不写 Why 的话，Claude 可能在后续会话中"好心"建议迁移到 PostgreSQL（因为训练数据中 PostgreSQL 出现频率更高）。写了 Why 就钉死了这个决策的理由。

**DO — 控制长度**：

单个 CLAUDE.md ≤ 300 行。超过这个长度，用 `specs/` 目录拆分并在 CLAUDE.md 中索引：

```markdown
## Architecture
See [specs/architecture.md](specs/architecture.md) for full system design.
See [specs/data-model.md](specs/data-model.md) for database schema.
```

### 6.3 Domain-Specific Skill Files

**为什么有效**：Skill 文件为特定领域建立"模式库"，让 Claude 在该领域的输出质量显著提升。

**原理**：每个 skill 文件本质上是一个**few-shot context**——它告诉模型"在这个领域，好的工作是什么样的"。这比泛泛的指令有效得多，因为它提供了具体的模式可以模仿。

```
~/.claude/skills/
├── riper5-orchestrator/    ← 工作流编排
├── planning-with-files/    ← 文件化规划
├── test-driven-development/ ← TDD 流程
├── systematic-debugging/   ← 系统化调试
└── github-trending/        ← 项目特定 skill
```

---

## 七、成本控制与陷阱规避

### 7.1 Token 成本失控

**场景**：Claude 陷入循环——代码报错→修复→引入新错误→再修复→循环。HN 上有开发者报告 30 分钟烧了 $20。

**为什么会发生**：模型没有"停下来反思"的自觉。每次错误它都会尝试局部修复，而不是退后一步审视整体方案。

**防御措施**：

1. **在 CLAUDE.md 中设置明确规则**：
   ```markdown
   ## Cost Safety
   - 如果连续 3 次修复同一个问题未果，STOP 并报告分析结果
   - 不要循环重试失败的命令
   - 遇到阻塞时考虑替代方案，而不是蛮力尝试
   ```

2. **使用分阶段执行**：每个 phase 完成后人工确认，而不是让 Claude 一口气跑完
3. **监控 token 用量**：Claude Code 显示每个会话的 token 消耗，设置心理预算

### 7.2 注意力衰减 (Attention Decay)

**场景**：你在会话开头给了详细的约束，但 50 轮对话后 Claude 开始"忘记"这些约束。

**为什么会发生**：Transformer 的注意力分布不是均匀的。上下文窗口越长，早期信息获得的注意力权重越低。虽然 Claude 有超长上下文能力，但"能放进去"不等于"一直记得住"。

**防御措施**：

1. **关键约束放在 CLAUDE.md**：每次工具调用都会重新加载，不会衰减
2. **Status 文件定期更新**：让关键信息始终出现在最近的上下文中
3. **长会话适时重启**：如果一个会话已经进行了很多轮，考虑开新会话并通过文件传递状态

### 7.3 规划缺陷导致推倒重来

**场景**：Phase 1 的设计有根本性缺陷，Phase 3 实现到一半才发现不对。

**防御措施**：

1. **每个 Phase 结束后做 mini-review**：不只是标记完成，而是验证它是否支持后续 phases
2. **批量规划，分批执行**：不要一次规划 5000 行的完整蓝图。先规划 Phase 1-2，执行 Phase 1，根据结果调整 Phase 2，再规划 Phase 3
3. **"证明"机制**：在执行前要求 Claude "证明这一步符合 specs 中的架构约束"

---

## 八、完整工作流模板

### 8.1 日常任务（简单）

```
任务复杂度: 低 (1-2 步)
直接执行，不需要规划。

示例: 修复 github_trending.py 中 language 为 None 时的崩溃
方法: 直接描述问题 → Claude 修复 → 运行测试验证
```

### 8.2 功能开发（中等）

```
任务复杂度: 中 (3-10 步)
使用 Plan Mode。

1. 进入 Plan Mode
2. Claude 探索代码、分析需求、输出计划
3. 用户审查计划、调整
4. 执行计划（分阶段）
5. 每个阶段完成后验证
```

### 8.3 复杂系统（大型）

```
任务复杂度: 高 (多阶段、架构决策)
使用 RIPER-5 工作流。

Research → Innovate → Plan → Execute → Review

1. /research: 子代理探索代码库，输出 findings
2. /innovate: 比较 2-3 种方案，辩证分析
3. /plan: 选定方案，拆成 bite-sized tasks (2-5 min each)
4. /execute: 子代理并行执行，TDD 流程
5. /review: 逐行对比实现与规划，标记偏差
```

### 8.4 工作流决策图

```
收到任务
    │
    ├─ 1-2 步，方案明确？
    │   └─ YES → 直接执行
    │
    ├─ 3+ 步，需要规划？
    │   └─ YES → Plan Mode
    │       ├─ 需要多种方案比较？ → 先用 /innovate
    │       └─ 方案明确 → 写计划 → 执行
    │
    └─ 多阶段、架构决策？
        └─ YES → RIPER-5 全流程
            ├─ 用子代理做 Research
            ├─ 主会话做 Innovate (决策)
            ├─ 写 Plan (分 phases)
            ├─ 子代理并行 Execute
            └─ 审查代理 Review
```

---

## 九、与本地工具链的集成

### 9.1 Neovim + Claude Code + tmux

```
┌─────────────────────────────────────────────────────┐
│                    tmux 会话                          │
├──────────────────────────┬──────────────────────────┤
│                          │                          │
│      Neovim (60%)        │    Claude Code (40%)     │
│                          │                          │
│   - 代码编辑/审查         │    - AI 交互             │
│   - LSP 导航             │    - 规划/执行            │
│   - Git diff             │    - 子代理管理           │
│                          │                          │
├──────────────────────────┤                          │
│  Git/Tests (25%)         │                          │
│  - 运行测试              │                          │
│  - git status            │                          │
└──────────────────────────┴──────────────────────────┘

快捷键: C-h/j/k/l 在面板间无缝切换
布局创建: C-b C (自动创建上述布局)
```

**协作流程**：
1. Claude Code 修改文件
2. Neovim 自动检测变更（autoread）
3. `<leader>gs` 查看变更文件列表
4. `]c`/`[c` 在 hunk 间跳转审查
5. `<leader>gd` 查看完整 diff
6. 确认后 `<leader>hs` 暂存

### 9.2 Obsidian 集成

Claude Code 生成的所有文档直接写入 Obsidian vault：

```
~/2026/
├── Daily/GitHub-Trending/  ← 自动化脚本生成
├── Learning/               ← 学习笔记（本文档所在）
├── Projects/               ← 项目文档
└── CLAUDE.md               ← 项目级 AI 配置
```

通过 Wikilinks `[[]]` 关联文档，形成知识网络。Claude Code 生成的内容自动成为 Obsidian 知识图谱的一部分。

---

## 十、关键实践速查

| 实践 | 一句话总结 | 使用场景 |
|------|-----------|---------|
| 分阶段规划 | 拆成 phases，只做当前阶段 | 任何 3+ 步任务 |
| "先别写代码" | 强制分析模式，暴露假设 | 开始新任务时 |
| 多文档架构 | Specs/Plans/Status 分层 | 非 trivial 项目 |
| 活文档知识库 | 记录事实和决策，可被验证 | 多会话/多人项目 |
| 小原子提交 | 每步提交 + 详细 message | 始终 |
| 测试前置 | 测试在规划阶段就确定 | 功能开发/Bug 修复 |
| 子代理分角色 | 规划/实现/审查分开 | 中大型任务 |
| 清晰指令 | 具体行为指令，不要 persona | 始终 |
| 文件 ≤ 300 行 | 防止注意力衰减 | 始终 |
| 约束优于指令 | 说"什么不能做"比"怎么做"好 | 写 CLAUDE.md 时 |

---

## Related Notes

- [[claude-code-vs-ampcode]] - Claude Code 与 Ampcode 协作策略
- [[ai-agent-workflow-principles]] - AI Agent 工作流原则
- [[obra-superpowers]] - Superpowers 技能系统
- [[Vibe-Coding-Workflow]] - Neovim + Claude Code + tmux 工作流

---

*Back to [[Home]]*
