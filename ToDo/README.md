---
aliases: [ToDo, Tasks, Backlog]
tags: [moc, todo, 2026]
created: 2026-04-18
updated: 2026-04-18
---

# ToDo

> 基于信号（BuilderPulse / Trending / Bookmarks）生成的**尝试项**与**长期目标**的每日督促中心。
>
> 与 `Daily/` 的区别：Daily 是当日日志 + P1/P2/P3 执行；ToDo 是**来源**（从哪里来）、**持续性**（跨天 / 长期）和**建议性**（AI 从信号提炼出来的候选动作）。

---

## 结构

```
ToDo/
├── README.md          # 本文件（索引 + dataview 聚合）
├── Inbox.md           # 临时捕获，待分拣
├── Today.md           # 今日督促（由 cron 从 LongTerm + Signals 生成）
├── Backlog.md         # 从信号中沉淀的候选项，未排期
├── Someday.md         # Someday/Maybe，不紧急的想法
├── LongTerm/          # 长期目标，每个一个 md
│   ├── English.md     # 英语学习
│   └── ...
└── Weekly/            # 周计划 & 回顾
    └── YYYY-Wxx.md
```

---

## 三类 Todo

### 1. Signal-driven（信号驱动）
来源：`Daily/BuilderPulse/`、`Daily/GitHub-Trending/`、`Clippings/`（X bookmarks）。

由 `Skills/scripts/todo_from_signals.py` 周期性聚合，写入 `Backlog.md`，附来源链接。

### 2. Long-term（长期目标督促）
`LongTerm/*.md` 中定义目标、节奏、验证方式。`Today.md` 每天提取当天该做的动作。

示例：英语学习每日 20min，项目推进每周 1 commit。

### 3. Workflow suggestions（工作流建议）
从使用模式总结的可复用动作，例如"上次这个信号出现时你做了 X，要不要再来一次？"

---

## 快速操作

| 动作 | 链接 |
|---|---|
| 今日 | [[ToDo/Today\|Today.md]] |
| Inbox | [[ToDo/Inbox\|Inbox.md]] |
| Backlog | [[ToDo/Backlog\|Backlog.md]] |
| 英语 | [[ToDo/LongTerm/English\|English]] |

---

## 聚合视图

### 今日未完成
```dataview
TASK
FROM "ToDo"
WHERE !completed
GROUP BY file.link
LIMIT 20
```

### 最近新增的 Backlog
```dataview
TABLE file.mtime as "Updated"
FROM "ToDo/Backlog" OR "ToDo/Inbox"
SORT file.mtime DESC
LIMIT 10
```

---

## 工作流

- **晨**：浏览 `Today.md`，挑选 2–3 条纳入 `Daily/YYYY-MM-DD` 的 P1/P2/P3
- **日间**：有新想法先丢 `Inbox.md`
- **晚**：分拣 Inbox → Backlog / LongTerm / Someday / 删除
- **周**：在 `Weekly/YYYY-Wxx.md` 做回顾，Backlog 调序

---

*Back to [[Home]]*

## 日期文件格式 (2026-04-XX.md)

每日自动生成或手动创建的任务文件，包含：

1. **长期目标日课** — 每日必做
2. **🎯 今日重点任务** — P1/P2/P3 级别任务，带详细背景信息
3. **来源链接** — 关联的信号来源
4. **验证标准** — 完成后可勾选

示例：[[ToDo/2026-04-19]]

