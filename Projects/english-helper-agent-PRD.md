---
created: 2026-04-11
tags:
  - project
  - prd
  - agent
  - english
source: "[[Projects/english-helper-agent|English Helper Agent 架构设计]]"
status: draft
version: "1.0"
---

# English Helper Agent - Product Requirements Document

> **Product Name**: English Helper Agent
> **Version**: 1.0 | **Date**: 2026-04-11 | **Status**: Draft
> **Author**: coeus | **Source**: learn-claude-code 19-layer architecture

---

## 1. Executive Summary

English Helper Agent 是一款基于 LLM Agent 架构的英语学习产品，核心理念是将 coding agent 的成熟架构（learn-claude-code 19 层体系）映射到英语教学场景。与传统英语聊天机器人不同，本产品具备**工具调用能力**（TTS 朗读、生词本管理、语料搜索、定时复习），能真正"做事"而非仅仅"对话"。

**核心差异化**: LLM 本身已具备纠错、翻译、解释能力。Agent 的价值在于通过 tool use 实现持久记忆、外部交互和自动化学习流程，使其从"聊天机器人"进化为"有手脚的英语教练"。

---

## 2. Background & Problem Statement

### 2.1 当前英语学习工具的痛点

**Pain Point 1 — 无记忆性 (Stateless Interaction)**
现有 AI 英语工具每次会话都从零开始，不知道用户曾犯过哪些错误、处于什么水平，无法提供持续性教学。

**Pain Point 2 — 纯文本交互 (Text-Only)**
无法朗读、无法管理生词、无法搜索真实语料，教学手段单一。

**Pain Point 3 — 无学习节奏 (No Learning Rhythm)**
缺乏间隔重复（Spaced Repetition）、学习路径规划、定时复习提醒等系统化学习机制。

**Pain Point 4 — 一刀切教学 (One-Size-Fits-All)**
不能根据个人薄弱点动态调整教学内容和难度。

### 2.2 Product Vision

构建一个具备**感知-记忆-行动-反思**闭环的 Agent 英语教练：

```
用户写了一段英文
  -> LLM 纠错（LLM 本身能力）
  -> tool: write_file 把错误记录到生词本
  -> tool: say 朗读正确版本
  -> tool: read_file 读生词本发现 "affect/effect" 错了3次
  -> LLM 针对性出练习题
```

---

## 3. Target Users

### 3.1 Primary Persona

| 属性 | 描述 |
|------|------|
| **用户画像** | 中国成人英语学习者，CEFR A2-B2 水平 |
| **学习目标** | 备考 IELTS/TOEFL、提升职场英语、日常口语进步 |
| **使用场景** | 每日 15-60 分钟碎片化学习，偶尔长时间专项训练 |
| **技术素养** | 能使用命令行或桌面应用，对 AI 工具有基本认知 |
| **核心诉求** | 个性化纠错、持续追踪进步、不想每次重新介绍自己 |

### 3.2 User Stories

| ID | As a... | I want to... | So that... | Priority |
|----|---------|-------------|------------|----------|
| US-01 | 英语学习者 | 写一段英文并获得语法纠错和朗读 | 我能同时提升写作和听力 | P0 |
| US-02 | 英语学习者 | 自动记录我的错误和生词 | 我不用手动整理笔记 | P0 |
| US-03 | 英语学习者 | 下次打开时 Agent 还记得我的水平和弱点 | 我不用每次重复说明自己的情况 | P1 |
| US-04 | 英语学习者 | 获得基于我薄弱点的针对性练习 | 我能高效提升短板 | P1 |
| US-05 | 英语学习者 | 每天早上收到复习提醒 | 我能养成规律学习习惯 | P3 |
| US-06 | 英语学习者 | 看到自己的学习路径和进度 | 我有清晰的方向感和成就感 | P3 |
| US-07 | 英语学习者 | 搜索单词在真实语境中的用法 | 我能学到地道的表达 | P0 |

---

## 4. Functional Requirements

### Phase 1: Core Single Agent (对应 s01-s06)

> **目标**: 一个能工作的英语教练，具备基础教学能力和工具调用。

#### FR-1.1 Agent Loop (s01)

**Description**: 实现基础 Agent 循环，将 LLM 能力与工具调用结合。

**核心组件**:

| 组件 | 说明 | 定制内容 |
|------|------|---------|
| SYSTEM Prompt | Agent 身份定义 | 英语教练身份、教学原则 |
| TOOLS + Handler | 工具注册与执行 | say / save_vocab / read_vocab / search_usage |
| LoopState | 循环状态管理 | 复用标准实现，无需修改 |
| agent_loop | 主循环逻辑 | 复用标准实现，无需修改 |

**Acceptance Criteria**:
- AC-1: 用户输入英文后，Agent 能调用 LLM 进行纠错并返回修改建议
- AC-2: Agent 能在单次交互中连续调用多个 tool（如先朗读、再记生词）
- AC-3: Agent loop 在 tool 返回结果后能继续推理，直到 LLM 判断任务完成

#### FR-1.2 Tool Use - Dispatch Map (s02)

**Description**: 实现 4 个核心 tool，通过 dispatch map 路由调用。

| Tool Name | Input Schema | 功能 | 为什么 LLM 自己做不了 |
|-----------|-------------|------|----------------------|
| `say` | `{text: string, speed?: "slow"\|"normal"\|"fast"}` | macOS TTS 朗读英文文本 | LLM 不能发声 |
| `save_vocab` | `{word: string, meaning: string, example: string, note?: string}` | 存生词到本地文件 | LLM 没有持久存储 |
| `read_vocab` | `{filter?: string, limit?: number}` | 读取生词本内容 | 需要读文件系统 |
| `search_usage` | `{query: string, source?: "corpus"\|"web"}` | 搜索真实语料/例句 | LLM 知识有截止日期 |

**Acceptance Criteria**:
- AC-1: 每个 tool 有完整的 JSON Schema 定义，LLM 能正确生成调用参数
- AC-2: 新增 tool 只需添加 handler + schema，无需修改 agent loop
- AC-3: Tool 执行失败时返回结构化错误信息，LLM 能据此调整策略

#### FR-1.3 Todo / Planning (s03)

**Description**: 学习会话内的轻量级任务规划，保持教学节奏。

**行为规则**:
- 每次会话开始时，Agent 根据用户意图生成学习计划
- 同一时间最多 1 个 `in_progress` 任务，确保聚焦
- 连续 3 轮未更新计划时，系统提醒 Agent 刷新进度

**示例计划**:
```
[x] Correct grammar errors
[>] Practice "affect vs effect" (fill-in-the-blank exercise)
[ ] Review today's new vocabulary
[ ] Read aloud practice
```

**Acceptance Criteria**:
- AC-1: Agent 能自动生成并维护当前会话的学习计划
- AC-2: 用户可以看到当前进度状态
- AC-3: 计划能根据会话进展动态调整

#### FR-1.4 Subagent - 助教模式 (s04)

**Description**: 通过 Subagent 处理后台任务，保持主对话上下文简洁。

**使用场景**:
- 分析长篇文章、提取关键词汇和句式
- 批量搜索多个单词的用法
- 生成大量练习题

**工作模式**:
```
Parent (英语教练，与用户直接对话)
  -> task("分析文章，提取关键词汇和句式")
  -> Subagent 执行分析（过程对用户不可见）
  -> 返回摘要结果给 Parent
  -> Parent 基于摘要继续教学
```

**Acceptance Criteria**:
- AC-1: Subagent 的执行过程不污染主对话上下文
- AC-2: Subagent 返回的结果经过摘要压缩
- AC-3: 主 Agent 能基于 Subagent 结果继续流畅教学

#### FR-1.5 Skills - 备课笔记系统 (s05)

**Description**: 按教学场景组织专业知识，按需加载。

**预设 Skills**:

| Skill ID | 内容 | 触发条件 |
|----------|------|---------|
| `grammar-correction` | 语法纠错规则、常见错误模式、中式英语陷阱 | 用户提交文本纠错时 |
| `essay-writing` | 写作结构（TEEL/PEE）、评分标准、连接词 | 用户说"写作文"/"写邮件" |
| `pronunciation` | 发音规则、易混淆音、连读规则 | 用户请求朗读/发音练习 |
| `ielts-speaking` | 雅思口语评分维度、Part 1-3 模板 | 用户提到"雅思"/"IELTS" |
| `business-email` | 商务邮件格式、常用句式、语气把控 | 用户说"写邮件"/"email" |

**加载机制**: System Prompt 中仅放轻量目录索引；用户触发相关场景时通过 `load_skill()` 动态加载完整内容。

**Acceptance Criteria**:
- AC-1: Skill 按需加载，未触发的 Skill 不占用上下文
- AC-2: 每个 Skill 文件格式统一，便于扩展
- AC-3: 用户可自定义添加新 Skill

#### FR-1.6 Context Compact - 长会话续航 (s06)

**Description**: 三层压缩机制，确保长时间学习会话不因上下文溢出而中断。

| 压缩层级 | 触发条件 | 处理方式 |
|---------|---------|---------|
| **持久化** | Tool 输出内容过大（如长文分析） | 全文写入磁盘，上下文中仅留摘要预览 |
| **微压缩** | 旧练习记录累积 | 仅保留最近 3 个完整练习结果，更早的压缩为统计 |
| **完整压缩** | 整体上下文接近上限 | 生成全局摘要，替换历史消息 |

**压缩后必须保留的信息（不可丢失）**:
1. 当前学习目标
2. 已掌握的内容摘要
3. 反复出错的知识点（如 "affect/effect 错了 3 次"）
4. 本次会话生词本新增条目
5. 下一步学习计划

**Acceptance Criteria**:
- AC-1: 学习 1 小时以上不因上下文溢出而中断
- AC-2: 压缩后 Agent 仍能准确引用用户的薄弱点
- AC-3: 压缩过程对用户透明，不影响交互体验

---

### Phase 2: Production Hardening (对应 s07-s11)

> **目标**: 安全性、记忆持久化、错误恢复——让产品从"能用"到"好用"。

#### FR-2.1 Permission System (s07)

**Description**: 根据使用场景控制 tool 行为，兼顾用户体验和数据安全。

**权限模式**:

| Mode | `say` | `save_vocab` | `search_usage` | 适用场景 |
|------|-------|-------------|----------------|---------|
| `default` | 每次询问 | 自动执行 | 自动执行 | 日常学习 |
| `quiet` | 禁用 | 自动执行 | 自动执行 | 图书馆/会议 |
| `auto` | 自动执行 | 自动执行 | 自动执行 | 独自练习 |

**智能行为**:
- `quiet` 模式下 `say` 被 deny 时，LLM 自动降级为输出音标文本
- 用户连续 3 次拒绝 `save_vocab` → 提示"看起来你不想记单词，要切换模式吗？"

**Acceptance Criteria**:
- AC-1: 用户可随时切换权限模式
- AC-2: quiet 模式下无任何声音输出
- AC-3: 权限拒绝不中断教学流程，Agent 能优雅降级

#### FR-2.2 Hook System - 学习数据自动采集 (s08)

**Description**: 通过 Hook 机制在不侵入主逻辑的前提下采集学习数据。

| Hook Event | 触发时机 | 用途 |
|-----------|---------|------|
| `SessionStart` | 会话启动 | 读取上次学习进度，提醒待复习内容 |
| `PreToolUse(save_vocab)` | 存生词前 | 自动查重，避免重复记录 |
| `PostToolUse(grammar_correct)` | 每次纠错后 | 统计错误类型分布（时态/冠词/介词等） |
| `SessionEnd` | 会话结束 | 生成本次学习摘要，更新学习统计 |

**Acceptance Criteria**:
- AC-1: Hook 执行不影响主循环性能（异步执行或轻量同步）
- AC-2: Hook 产生的数据自动写入 Memory 系统
- AC-3: 增删 Hook 不需要修改 Agent 主逻辑

#### FR-2.3 Memory System - 学生画像 (s09)

**Description**: 跨会话持久化存储，让每次新会话不从零开始。这是教学系统的灵魂。

**Memory 结构**:

| Memory File | Type | 内容 | 更新频率 |
|------------|------|------|---------|
| `user_level.md` | user | CEFR 等级、学习目标、偏好（中文解释+英文例句） | 低频，重大变化时 |
| `weak_tenses.md` | feedback | 时态错误记录（如 "goed→went" 出现 5 次） | 每次纠错后 |
| `confusing_pairs.md` | feedback | 易混淆词对及错误次数 | 每次出错后 |
| `learning_stats.md` | stats | 累计学习时间、总纠错数、进步曲线 | 每次会话后 |

**不该存储的内容**（避免 Memory 膨胀）:
- 今天练了哪些具体句子（临时性）
- 某篇文章的完整内容（可重读）
- 所有做过的练习题详情（数据量过大）

**Acceptance Criteria**:
- AC-1: 新会话启动时自动加载 Memory，Agent 能直接引用用户历史信息
- AC-2: Memory 文件格式统一，支持程序化读写
- AC-3: Memory 有上限保护机制，超出时自动归档旧数据

#### FR-2.4 System Prompt Assembly (s10)

**Description**: 流水线式组装 System Prompt，确保各组件有序组合。

**组装顺序**:

```
Section 1: core        <- 英语教练身份和行为规则
Section 2: tools       <- say / vocab / search 工具列表
Section 3: skills      <- 语法/写作/雅思技能目录（仅索引）
Section 4: memory      <- 学生画像 + 薄弱点
Section 5: CLAUDE.md   <- 教学原则（先鼓励再纠正、最多指出3个错误...）
=========== DYNAMIC_BOUNDARY ===========
Section 6: dynamic     <- 今天日期 + 当前权限模式 + 待复习词汇
```

**教学原则（CLAUDE.md 核心内容）**:
- 先肯定做得好的地方，再指出错误
- 单次纠错最多 3 个重点问题，避免打击信心
- 用中文解释语法规则，用英文给例句
- 鼓励用户尝试，错了也给正面反馈

**Acceptance Criteria**:
- AC-1: Prompt 各 Section 可独立更新，互不影响
- AC-2: 动态部分（Section 6）每次会话自动刷新
- AC-3: 总 Prompt 长度有预算控制，超出时触发压缩

#### FR-2.5 Error Recovery (s11)

**Description**: 应对常见 LLM 交互故障，确保学习体验不中断。

| 故障场景 | 触发条件 | 恢复策略 |
|---------|---------|---------|
| **max_tokens 截断** | 作文批改写到一半 | 注入续写提示，Agent 从断点继续 |
| **prompt too long** | 练了 1 小时，上下文溢出 | 触发 Context Compact，保留薄弱点 |
| **API timeout** | 网络抖动或服务不稳定 | 指数退避重试（1s → 2s → 4s），用户无感知 |
| **Tool 执行失败** | TTS 服务不可用等 | 返回错误信息，LLM 选择替代方案 |

**Acceptance Criteria**:
- AC-1: max_tokens 截断后能自动续写，用户不需要手动干预
- AC-2: 上下文溢出时自动压缩，不丢失关键教学数据
- AC-3: API 重试对用户透明，重试 3 次仍失败时给出友好提示

---

### Phase 3: Task System (对应 s12-s14)

> **目标**: 从单次会话扩展到系统化学习路径 + 自动化复习。

#### FR-3.1 Task System - 学习路径图 (s12)

**Description**: 以 DAG（有向无环图）组织学习任务，支持前置依赖和自动解锁。

**学习路径结构**:

```
基础语法 ──> 阅读理解 ──┐
    └──> 写作练习 ───┤──> 全真模考
核心词汇 ──> 口语练习 ──┘
```

**Task 状态流转**:
- `blocked` → 前置任务未完成
- `ready` → 前置任务已完成，可以开始
- `in_progress` → 正在学习
- `completed` → 已完成，解锁后续任务

**Task 数据模型**:

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 唯一标识 |
| `title` | string | 任务名称 |
| `description` | string | 任务详细描述 |
| `blockedBy` | string[] | 前置依赖任务 ID 列表 |
| `status` | enum | blocked / ready / in_progress / completed |
| `estimated_hours` | number | 预计学习时长 |
| `skill_required` | string | 关联的 Skill ID |

**Acceptance Criteria**:
- AC-1: 完成前置任务后，后续任务自动从 blocked 变为 ready
- AC-2: 用户可查看完整学习路径图和当前进度
- AC-3: Agent 能根据路径图推荐下一步学习内容

#### FR-3.2 Background Tasks - 后台生成 (s13)

**Description**: 耗时任务在后台异步执行，不阻塞用户交互。

**使用场景**:
- 生成专项练习题（如 "affect/effect 20 道选择题"）
- 分析一篇长文章并提取词汇表
- 根据学习数据生成周报

**交互模式**:
```
用户: "准备 affect/effect 专项练习"
  -> background_run() -> 立刻返回 task_id
  -> 用户继续和教练聊别的话题
  -> 30 秒后通知: "20 道练习题准备好了！"
```

**Acceptance Criteria**:
- AC-1: 后台任务不阻塞前台对话
- AC-2: 任务完成后主动通知用户
- AC-3: 用户可查询后台任务状态

#### FR-3.3 Cron Scheduler - 间隔重复学习 (s14)

**Description**: 基于 cron 的定时任务系统，支持艾宾浩斯遗忘曲线等科学复习策略。

**预设定时任务**:

| 任务 | Cron 表达式 | 说明 |
|------|-----------|------|
| 每日生词复习 | `0 9 * * *` | 每天 9:00 筛选最近 3 天新增和错过 2 次以上的词 |
| 艾宾浩斯复习 | 动态创建 | 学新词后自动创建 20min/1h/1d/3d/7d 的复习任务 |
| 每周学习周报 | `0 20 * * 0` | 每周日 20:00 生成本周学习统计 |

**艾宾浩斯复习链示例**:
```
学了 "comprehensive"
  -> 20 分钟后: 测试拼写和含义
  -> 1 小时后: 用 comprehensive 造句
  -> 1 天后: 在语境中识别
  -> 3 天后: 与近义词辨析
  -> 7 天后: 综合应用测试
```

**Acceptance Criteria**:
- AC-1: 定时任务按时触发，误差不超过 1 分钟
- AC-2: 艾宾浩斯复习链能根据用户回答结果动态调整间隔
- AC-3: 用户可自定义复习时间和频率

---

### Phase 4: Multi-Agent Platform (对应 s15-s19)

> **目标**: 从单一教练扩展为教学团队，接入外部专业能力。

#### FR-4.1 Agent Teams - 教学团队 (s15)

**Description**: 多个专业 Agent 协作，形成完整教学团队。

**团队架构**:

| Agent | 角色 | 职责 | 状态 |
|-------|------|------|------|
| `lead` | 英语教练（主） | 直接与用户对话，协调其他 Agent | 始终在线 |
| `grammar_bot` | 语法专家 | 深度语法分析、语法练习生成 | 长期在线 |
| `vocab_bot` | 词汇管理员 | 生词本管理、间隔复习调度 | 长期在线 |
| `pronunciation_bot` | 发音教练 | 朗读示范、音标指导、连读训练 | 按需启动 |

**Acceptance Criteria**:
- AC-1: 各 Agent 有独立的 System Prompt 和 Tool 集合
- AC-2: Lead Agent 能根据用户需求分发任务到对应 Agent
- AC-3: 多 Agent 并行工作时互不干扰

#### FR-4.2 Team Protocols - 教学协议 (s16)

**Description**: Agent 间的结构化通信协议，确保教学决策有审批流程。

**协议类型**:

| Protocol | 发起方 | 审批方 | 场景 |
|----------|--------|--------|------|
| `difficulty_adjustment` | grammar_bot | lead | 连续 10 次正确率 >90%，建议升级难度 |
| `focus_shift` | vocab_bot | lead | 发现新的高频错误词，建议调整学习重点 |
| `progress_report` | any bot | lead | 阶段性学习报告汇总 |

**协议消息格式**:
```json
{
  "type": "difficulty_adjustment",
  "request_id": "req_042",
  "from": "grammar_bot",
  "to": "lead",
  "payload": {
    "current": "B1",
    "proposed": "B2",
    "reason": "连续10次正确率>90%"
  },
  "status": "pending"
}
```

**Acceptance Criteria**:
- AC-1: 所有难度调整必须经 lead 审批
- AC-2: 协议消息有完整日志，可追溯
- AC-3: 审批超时有默认处理策略

#### FR-4.3 Autonomous Agents - 自治教学 (s17)

**Description**: Agent 在用户离线时自主执行预备性任务。

**工作模式**:
```
grammar_bot 空闲
  -> 扫描任务板
  -> 发现 "写作练习" 状态为 ready，claim_role = grammar
  -> 自动认领，开始准备写作素材和练习题
  -> 用户下次上线: "写作练习已经准备好了！"
```

**Acceptance Criteria**:
- AC-1: Bot 仅认领与自身角色匹配的任务
- AC-2: 自主准备的内容在用户上线时呈现
- AC-3: 用户可关闭自治模式

#### FR-4.4 Worktree Isolation - 学习空间隔离 (s18)

**Description**: 多 Agent 并行工作时的文件系统隔离。

**目录结构**:
```
.learning-spaces/
  grammar-practice/    <- grammar_bot 工作目录
  essay-writing/       <- 写作练习空间
  pronunciation/       <- 发音练习空间
```

**Acceptance Criteria**:
- AC-1: 各 Agent 工作目录互相隔离
- AC-2: 共享数据通过明确的接口传递
- AC-3: 空间清理有自动化机制

#### FR-4.5 MCP & Plugin - 外部能力接入 (s19)

**Description**: 通过 MCP（Model Context Protocol）和 Plugin 机制接入外部专业服务。

**外部能力规划**:

| 接入类型 | 服务 | 用途 |
|---------|------|------|
| Native Tool | `say()`, `save_vocab()` | 本地基础能力 |
| MCP Server | dictionary-server | 在线词典 API（Oxford/Cambridge） |
| MCP Server | grammar-checker | LanguageTool / Grammarly API |
| MCP Server | corpus-search | 语料库搜索（COCA/BNC） |
| Plugin | spaced-repetition | Anki 算法集成 |

**Acceptance Criteria**:
- AC-1: MCP Server 通过标准协议接入，可热插拔
- AC-2: 外部服务不可用时不影响核心教学功能
- AC-3: 插件系统支持第三方开发者扩展

---

## 5. Non-Functional Requirements

### 5.1 Performance

| 指标 | 目标值 | 说明 |
|------|-------|------|
| 首次响应时间 | < 3s | 用户输入后到 Agent 开始回复 |
| Tool 执行时间 | < 1s | 单个 tool 调用完成时间 |
| 会话持续时间 | >= 60min | 不因上下文溢出中断 |
| Memory 加载时间 | < 500ms | 新会话启动时加载用户画像 |

### 5.2 Reliability

| 指标 | 目标值 |
|------|-------|
| API 调用成功率 | >= 99.5% (含重试) |
| 数据持久化成功率 | 100% (生词本、Memory) |
| Error Recovery 覆盖率 | 覆盖 max_tokens / timeout / tool_failure |

### 5.3 Security & Privacy

- 用户学习数据仅存储在本地文件系统
- 外部 MCP 服务调用不传输用户个人信息
- Permission 系统默认最小权限原则

### 5.4 Extensibility

- 新 Tool 添加: 仅需 handler + schema，不改主循环
- 新 Skill 添加: 遵循 SKILL.md 格式，放入 skills/ 目录
- 新 Agent 添加: 注册到团队配置，定义角色和 Tool 集合

---

## 6. Technical Architecture

### 6.1 System Overview

```
┌─────────────────────────────────────────────┐
│                  User Interface              │
│            (CLI / Desktop App)               │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────▼──────────────────────────┐
│              Agent Loop (s01)                │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐ │
│  │ System   │  │ LLM API  │  │ LoopState │ │
│  │ Prompt   │  │ (Claude) │  │           │ │
│  └──────────┘  └──────────┘  └───────────┘ │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────▼──────────────────────────┐
│           Tool Dispatch Map (s02)            │
│  ┌─────┐ ┌──────────┐ ┌──────────┐ ┌─────┐│
│  │ say │ │save_vocab│ │read_vocab│ │search││
│  └─────┘ └──────────┘ └──────────┘ └─────┘│
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────▼──────────────────────────┐
│             Support Systems                  │
│  ┌────────┐ ┌────────┐ ┌────────┐           │
│  │ Memory │ │ Hooks  │ │ Skills │           │
│  │  (s09) │ │  (s08) │ │  (s05) │           │
│  └────────┘ └────────┘ └────────┘           │
│  ┌────────┐ ┌─────────┐ ┌──────────┐       │
│  │ Cron   │ │ Task    │ │ Error    │       │
│  │  (s14) │ │  (s12)  │ │ Recovery │       │
│  └────────┘ └─────────┘ └──────────┘       │
└─────────────────────────────────────────────┘
```

### 6.2 Data Model

**生词本 (vocab.jsonl)**:
```json
{"word": "comprehensive", "meaning": "全面的", "example": "a comprehensive review", "added_at": "2026-04-11", "review_count": 0, "last_reviewed": null, "error_count": 2}
```

**Memory 文件 (.memory/)**:
```
.memory/
  user_level.md        # 用户等级和偏好
  weak_tenses.md       # 时态薄弱点
  confusing_pairs.md   # 易混淆词
  learning_stats.md    # 学习统计
```

### 6.3 Technology Stack

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| LLM | Claude API (Anthropic) | 核心推理引擎 |
| Agent Framework | Claude Agent SDK | Agent Loop 和 Tool 管理 |
| Runtime | Node.js / Python | Tool handler 实现 |
| TTS | macOS `say` / Edge TTS | 文本转语音 |
| Storage | Local filesystem (JSONL/Markdown) | 轻量级持久化 |
| External APIs | MCP Protocol | 词典/语法检查/语料库 |

---

## 7. Milestone & Roadmap

### Phase 1: MVP Core (预计 2-3 周)

| Week | 交付物 | 优先级 |
|------|--------|--------|
| W1 | Agent Loop + 4 个核心 Tool (say/vocab/read/search) | P0 |
| W1 | System Prompt 英语教练身份 | P0 |
| W2 | Todo/Planning 会话内学习计划 | P1 |
| W2 | Subagent 助教模式 | P1 |
| W3 | Skills 系统（grammar-correction + essay-writing） | P2 |
| W3 | Context Compact 基础版 | P2 |

**Phase 1 Exit Criteria**: 用户能进行完整的纠错-朗读-记词-练习学习闭环。

### Phase 2: Production Hardening (预计 2 周)

| Week | 交付物 | 优先级 |
|------|--------|--------|
| W4 | Memory 系统（学生画像持久化） | P1 |
| W4 | Permission 系统（quiet/auto 模式） | P2 |
| W5 | Hook 系统（自动数据采集） | P2 |
| W5 | Error Recovery（续写/重试/压缩） | P2 |

**Phase 2 Exit Criteria**: 跨会话记忆有效，长时间学习不中断。

### Phase 3: Learning System (预计 3 周)

| Week | 交付物 | 优先级 |
|------|--------|--------|
| W6-W7 | Task System 学习路径图 | P3 |
| W7 | Background Tasks 异步练习生成 | P3 |
| W8 | Cron Scheduler + 艾宾浩斯复习 | P3 |

**Phase 3 Exit Criteria**: 用户有清晰的学习路径，复习自动化运行。

### Phase 4: Multi-Agent Platform (预计 4 周)

| Week | 交付物 | 优先级 |
|------|--------|--------|
| W9-W10 | Agent Teams + Protocols | P4 |
| W11 | Autonomous Agents + Worktree | P4 |
| W12 | MCP & Plugin 外部能力接入 | P4 |

**Phase 4 Exit Criteria**: 多 Agent 协作教学，外部词典/语法检查集成完成。

---

## 8. Success Metrics

### 8.1 Core Metrics

| 指标 | 目标 | 衡量方式 |
|------|------|---------|
| **学习留存率** | D7 >= 50% | 7 天内再次使用的用户比例 |
| **会话时长** | 平均 >= 20min | 每次学习会话持续时间 |
| **纠错准确率** | >= 95% | 语法纠错的准确性 |
| **生词记忆率** | 7 天后 >= 70% | 通过艾宾浩斯复习的词汇记住比例 |
| **用户满意度** | NPS >= 40 | 净推荐值 |

### 8.2 Technical Metrics

| 指标 | 目标 |
|------|------|
| Tool 调用成功率 | >= 99% |
| 上下文压缩信息保留率 | 关键信息 100% |
| Memory 跨会话加载成功率 | 100% |
| 定时任务准时率 | >= 99% |

---

## 9. Risk Assessment

| 风险 | 可能性 | 影响 | 缓解措施 |
|------|--------|------|---------|
| LLM API 延迟/不稳定 | 中 | 高 | 重试机制 + 降级策略（缓存常见纠错模式） |
| 上下文窗口不够用 | 中 | 高 | 三层压缩机制 + 关键信息持久化 |
| TTS 服务兼容性 | 低 | 中 | macOS `say` 作为 fallback + Edge TTS 跨平台 |
| Memory 数据格式演化 | 中 | 中 | 版本化 Memory schema + 迁移脚本 |
| 用户期望超出 Agent 能力 | 高 | 中 | 清晰的能力边界说明 + 优雅拒绝策略 |
| 多 Agent 通信复杂度 | 中 | 高 | Phase 4 充分测试 + 协议版本控制 |

---

## 10. Open Questions

| # | 问题 | 影响范围 | 待决策 |
|---|------|---------|--------|
| Q1 | 是否需要支持 Windows/Linux 平台的 TTS？ | Tool 实现 | Phase 1 前确认 |
| Q2 | 生词本数据格式用 JSONL 还是 SQLite？ | 数据层 | Phase 1 前确认 |
| Q3 | 艾宾浩斯算法参数是否允许用户自定义？ | Phase 3 | Phase 3 前确认 |
| Q4 | 多 Agent 架构是否使用独立进程还是线程？ | Phase 4 | Phase 4 前确认 |
| Q5 | 是否需要支持语音输入（STT）？ | 全局 | 路线图评审时确认 |

---

## Appendix A: Glossary

| Term | Definition |
|------|-----------|
| **Agent** | 具备工具调用能力的 LLM 应用，能感知环境、做决策、执行动作 |
| **Agent Loop** | Agent 的核心运行循环：接收输入 → LLM 推理 → 调用 Tool → 返回结果 |
| **Tool** | Agent 可调用的外部能力（如 TTS、文件读写、网络搜索） |
| **Dispatch Map** | Tool 名称到 handler 函数的映射表 |
| **Skill** | 按场景组织的专业知识包，按需加载到上下文 |
| **Memory** | 跨会话持久化的用户信息和学习数据 |
| **Hook** | 在特定事件触发时自动执行的回调函数 |
| **MCP** | Model Context Protocol，标准化的外部服务接入协议 |
| **CEFR** | Common European Framework of Reference for Languages，欧洲语言共同参考框架 |
| **Spaced Repetition** | 间隔重复学习法，基于遗忘曲线安排复习时间 |

## Appendix B: Reference

- Architecture source: [learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)
- Design doc: `Projects/english-helper-agent.md`
- Learning plan: `Projects/agent-mastery-plan.md`
