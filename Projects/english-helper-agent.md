---
created: 2026-04-11
tags:
  - project
  - agent
  - english
  - learning
source: "[[Projects/agent-mastery-plan|Agent Mastery Plan]]"
related: "[[Learning/agent-fundamentals|Agent 核心原理笔记]]"
status: design
---

# 🎓 English Helper Agent — 基于 learn-claude-code 的架构设计

> **核心思想**: 把 coding agent 的 19 层架构映射到英语教学场景，用 Agent 模式做一个==真正有手脚的英语教练==，而不只是聊天机器人。

## 一、为什么需要 Agent 而不是聊天机器人

> [!important] 没有 tool 就是聊天机器人，有了 tool 才是 Agent
> LLM 自己就能纠错/翻译/解释。Agent 的价值在于**能做事**：朗读、存生词、搜真实语料、定时复习。

```
用户写了一段英文
  → LLM 纠错（LLM 本身能力）
  → tool: write_file 把错误记录到生词本
  → tool: say 朗读正确版本
  → tool: read_file 读生词本发现 "affect/effect" 错了3次
  → LLM 针对性出练习题
```

---

## 二、四阶段架构总览

| 阶段 | 章节 | English Helper 用途 |
|------|------|-------------------|
| 阶段 1 | s01-s06 | 能工作的英语教练 |
| 阶段 2 | s07-s11 | 安全、记忆、恢复 |
| 阶段 3 | s12-s14 | 学习路径 + 定时复习 |
| 阶段 4 | s15-s19 | 教学团队 + 外部能力 |

---

## 三、阶段 1：核心单 Agent（s01-s06）

### s01 — Agent Loop（循环不变）

四个零件，只换 SYSTEM 和 TOOLS：

```
零件 1: SYSTEM         — 换成英语教练身份
零件 2: TOOLS + handler — 换成 say/生词本/搜索
零件 3: LoopState       — 完全不变
零件 4: agent_loop      — 完全不变
```

核心流程：

```
用户输入 "I goed to school yesterday"
  → LLM 调 tool → 执行 → 结果写回 messages → 下一轮
  → 可能多轮: 先调 say 朗读，再调 write_file 记生词
  → 最终输出: "应该用 went，不是 goed..."
```

### s02 — Tool Use（Dispatch Map）

> [!tip] 加工具 = 加 handler + 加 schema，循环永远不动

```python
TOOL_HANDLERS = {
    "say":           lambda **kw: run_say(kw["text"]),
    "save_vocab":    lambda **kw: run_save_vocab(kw["word"], kw["note"]),
    "read_vocab":    lambda **kw: run_read_vocab(),
    "search_usage":  lambda **kw: run_search(kw["query"]),
}
```

| Tool | 做什么 | 为什么 LLM 自己做不了 |
|------|--------|----------------------|
| `say` | macOS TTS 朗读 | LLM 不能发声 |
| `save_vocab` | 存生词到文件 | LLM 没有持久存储 |
| `read_vocab` | 读生词本 | 需要读文件 |
| `search_usage` | 搜真实语料 | LLM 知识有截止日期 |

### s03 — Todo / Planning（学习会话计划）

防止学习漫无目的，保持节奏：

```
[x] Correct grammar errors
[>] Practice "affect vs effect"     (Doing fill-in-the-blank exercise)
[ ] Review today's new vocabulary
[ ] Read aloud practice
```

- 同一时间最多 1 个 `in_progress`，聚焦当前环节
- 连续 3 轮没更新计划 → 系统提醒刷新

### s04 — Subagent（助教）

```
Parent = 英语教练（和用户互动）
Subagent = 助教（后台查资料，只报结论）
```

```
用户: "帮我把这篇文章翻译成英文"
  → task("分析文章，提取关键词汇和句式")
  → Subagent 读文章、搜词、分析（这些过程全丢弃）
  → 只返回摘要: "主题: 旅行，关键词: itinerary, scenic..."
  → 父上下文干干净净，继续教学
```

### s05 — Skills（备课笔记）

```
skills/
  grammar-correction/SKILL.md    ← 纠错规则和常见模式
  essay-writing/SKILL.md         ← 写作结构、评分标准
  pronunciation/SKILL.md         ← 发音规则、易混音
  ielts-speaking/SKILL.md        ← 雅思评分维度、模板
  business-email/SKILL.md        ← 商务邮件格式
```

System Prompt 里只放轻量目录，用户说"写邮件"时才 `load_skill("business-email")`。

### s06 — Context Compact（长会话续航）

三层压缩：

| 层级 | 触发 | 做法 |
|------|------|------|
| 持久化 | 工具输出太大 | 全文写磁盘，留预览 |
| 微压缩 | 旧练习积累 | 只保留最近 3 个完整结果 |
| 完整压缩 | 整体过长 | 生成摘要，==保住薄弱点== |

压缩后必须保住：
1. 当前学习目标
2. 已掌握的内容
3. 反复出错的点（affect/effect 错了 3 次）
4. 生词本新增了什么
5. 下一步该做什么

---

## 四、阶段 2：生产加固（s07-s11）

### s07 — Permission（防打扰 + 保护数据）

```python
MODES = ("default", "quiet", "auto")
# quiet: 禁用 say（图书馆/开会）
# auto:  全部自动放行（独自练习）
```

- `say` 在 quiet 模式下被 deny → LLM 改为打字输出音标
- 连续 3 次拒绝 `save_vocab` → 提示用户可能不想记单词

### s08 — Hook（学习数据自动采集）

| 事件 | 用途 |
|------|------|
| `SessionStart` | 读取上次学习进度，提醒复习 |
| `PreToolUse` | 存生词前自动查重 |
| `PostToolUse` | 每次纠错后自动统计错误类型 |

主循环只管教英语，Hook 在旁边默默记录学习轨迹。

### s09 — Memory（学生画像）

> [!tip] Memory 是教学系统的灵魂——让每次新会话不从零开始

```markdown
# .memory/user_level.md
---
name: user_level
type: user
---
Level: CEFR B1, Goal: IELTS 7.0
Prefers: 中文解释, 英文例句

# .memory/weak_tenses.md
---
name: weak_tenses
type: feedback
---
Past tense: confused "goed" with "went" (5 times)
Present perfect: often omits "have/has"

# .memory/confusing_pairs.md
---
name: confusing_pairs
type: feedback
---
- affect / effect (错了 6 次)
- advice / advise (错了 3 次)
```

**不该存的**：今天练了哪些句子（临时）、某篇文章内容（可重读）、所有做过的练习题（太多）。

### s10 — System Prompt（流水线组装）

```
Section 1: core        ← 英语教练身份和行为规则
Section 2: tools       ← say/vocab/search 列表
Section 3: skills      ← 语法/写作/雅思技能目录
Section 4: memory      ← 学生画像 + 薄弱点
Section 5: CLAUDE.md   ← 教学原则（先鼓励再纠正、最多指出3个错误）
═══ DYNAMIC_BOUNDARY ═══
Section 6: dynamic     ← 今天日期 + 当前模式
```

### s11 — Error Recovery（批改断了接着改）

```
① max_tokens → 作文批改写到一半 → 注入续写提示，接着改
② prompt too long → 练了1小时太长 → 压缩，保留薄弱点
③ timeout → API 抖动 → 退避重试，用户无感知
```

---

## 五、阶段 3：任务系统（s12-s14）

### s12 — Task System（学习路径图）

```
┌──────────┐     ┌──────────┐
│ 基础语法  │────→│ 阅读理解  │──┐
│ [>] #1   │──┐  │ [ ] #3   │  │  ┌──────────┐
└──────────┘  │  └──────────┘  ├─→│ 全真模考  │
              └→┌──────────┐  │  │ [ ] #6   │
                │ 写作练习  │──┘  └──────────┘
┌──────────┐    └──────────┘       ↑
│ 核心词汇  │────→┌──────────┐     │
│ [>] #2   │     │ 口语练习  │─────┘
└──────────┘     │ [ ] #5   │
                 └──────────┘
```

完成基础语法 → 自动解锁写作练习（`blockedBy` 清空 → ready）

### s13 — Background Tasks（练习题后台生成）

```
用户: "准备 affect/effect 专项练习"
  → background_run → 立刻返回 task_id
  → 用户继续和教练聊别的
  → 30 秒后通知: "20 道练习题准备好了！"
```

### s14 — Cron Scheduler（间隔重复学习）

```python
# 每日生词复习
{"cron": "0 9 * * *", "prompt": "读生词本，挑出最近3天新增和错过2次以上的词"}

# 艾宾浩斯曲线
# 学了 "comprehensive" → 自动创建:
{"cron": "*/20", "prompt": "测试 comprehensive"}   # 20分钟后
{"cron": "0 *",  "prompt": "用 comprehensive 造句"} # 1小时后

# 每周学习周报
{"cron": "0 20 * * 0", "prompt": "生成本周学习周报"}
```

---

## 六、阶段 4：多 Agent 平台（s15-s19）

### s15 — Agent Teams（教学团队）

```
lead (英语教练 — 和用户对话)
  ├── grammar_bot (语法专家) — 长期在线，有邮箱
  ├── vocab_bot (词汇管理员) — 管理生词本、间隔复习
  └── pronunciation_bot (发音教练) — 朗读、音标
```

### s16 — Team Protocols（教学协议）

```python
# 难度调整审批
{"type": "difficulty_adjustment", "request_id": "req_042",
 "from": "grammar_bot", "to": "lead",
 "payload": {"current": "B1", "proposed": "B2",
             "reason": "连续10次正确率>90%"},
 "status": "pending"}  # lead 审批后才生效
```

### s17 — Autonomous Agents（自治教学）

```
grammar_bot 空闲 → 扫描任务板
  → #4 写作练习 ready + claim_role=grammar → 匹配！
  → 自动认领，开始准备写作材料
  → 用户下次来: "写作练习已经准备好了！"
```

### s18 — Worktree Isolation（学习空间隔离）

```
.learning-spaces/
  grammar-practice/    ← grammar_bot 工作目录
  essay-writing/       ← 写作练习空间
  pronunciation/       ← 发音练习空间
```

多个 bot 同时工作时互不干扰。

### s19 — MCP & Plugin（外部能力接入）

```
Agent tool router
  ├── native: say(), save_vocab()
  ├── MCP: dictionary-server     ← 在线词典 API
  ├── MCP: grammar-checker       ← Grammarly/LanguageTool
  └── MCP: corpus-search         ← 语料库搜索
```

---

## 七、实现优先级

> [!abstract] MVP 路线：先做阶段1，能用了再加

| 优先级 | 功能 | 来自 |
|--------|------|------|
| ==P0== | Agent Loop + 4 个 tool (say/vocab/read/search) | s01-s02 |
| ==P0== | System Prompt (教练身份) | s10 |
| P1 | Memory (学生画像+薄弱点) | s09 |
| P1 | Todo (学习会话计划) | s03 |
| P2 | Skills (语法/写作/雅思指南) | s05 |
| P2 | Context Compact | s06 |
| P2 | Error Recovery | s11 |
| P3 | Cron (每日复习/艾宾浩斯) | s14 |
| P3 | Task (学习路径图) | s12 |
| P4 | Teams + Protocols + Autonomous | s15-s17 |
| P4 | MCP (词典/语法检查 API) | s19 |

## 相关链接

- 架构来源: [[Learning/agent-fundamentals|Agent 核心原理笔记]]
- 学习计划: [[Projects/agent-mastery-plan|Agent Mastery Plan]]
- 教程仓库: [learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)
