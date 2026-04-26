---
aliases: [Memory, Lessons, Decisions, ADR]
tags: [moc, memory, 2026]
created: 2026-04-18
updated: 2026-04-18
---

# Memory

> AI OS 的**长期记忆**：经验教训、架构决策、已确认事实。
>
> 目的：让每次和 AI 协作时不必重复解释 context，也不重复犯同一个错。

---

## 结构

```
Memory/
├── README.md        # 本文件
├── lessons.md       # 被用户纠正后记录的 patterns
├── decisions.md     # 架构决策 log（ADR 轻量）
└── facts.md         # 已确认的事实 / 偏好 / 约定
```

---

## 何时写入

- **lessons.md**：被用户纠正后，立刻写一条（"这次错在哪、下次怎么避免"）
- **decisions.md**：做了架构/工具选型决定后，写 Context + Decision + Consequences
- **facts.md**：用户反复陈述的偏好（"我习惯用 X 而不是 Y"）、已选型的工具链

---

## 使用方式

session 开始时 AI 应快速扫这三个文件。`~/.factory/AGENTS.md` 已经说明 self-improvement loop，本目录是它的落点。

---

*Back to [[Home]]*
