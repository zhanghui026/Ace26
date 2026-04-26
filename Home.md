---
aliases: [Dashboard, Index, MOC]
tags: [moc, home, 2026]
created: 2026-01-11
updated: 2026-01-11
---

# 2026 AI OS Workspace

> *Your digital brain for work management - powered by Obsidian + Claude Code*

---

## Quick Actions

| Action | Link |
|--------|------|
| Today's Worksheet | [[Daily/GitHub-Trending/2026-01-11\|Today]] |
| Inbox | [[Inbox/README\|Inbox]] |
| Quick Start Guide | [[QUICK-START]] |

---

## Areas

### Projects
> ~/workspace 项目摘要中心

- [[Projects/README\|Projects Overview]]
- [[Projects/AI-Agents/openclaw\|OpenClaw]] · [[Projects/AI-Agents/pi-mono\|Pi-Mono]] · [[Projects/AI-Agents/pi-mono-swarm\|Swarm]]
- [[Projects/Apps/airead\|AiRead]] · [[Projects/Enterprise/ip\|IP System]]

### Catalog
> GitHub Trending 分类目录

- [[Catalog/README\|Trending Catalog (1194 repos, 42 subcategories)]]
- [[Daily/GitHub-Trending/GitHub-Trending-Category-Index\|Category Index (raw)]]

### Learning
> 学习笔记与进度

- [[Learning/claude-code-keybindings\|Claude Code Keybindings 快捷键参考]]
- [[Learning/claude-code-opus-guide\|Claude Code + Opus 使用指南]]
- [[Learning/openclaw-agent-swarm-elvis\|Agent Swarm 原文翻译 (Elvis/OpenClaw)]]
- [[Learning/agent-swarm-setup-guide\|Agent Swarm 实战指南 (六工具版)]]
- [[Learning/Makepad Learning Roadmap\|Makepad Learning Roadmap]]
- [[Learning/Makepad Skills Catalog\|Skills Catalog]]
- [[Learning/Makepad Quick Reference\|Quick Reference]]

### Skills
> AI 工作流与自动化

- [[Skills/README\|Skills Overview]]

### Investments
> 投资追踪与分析

- [[Investments/README\|Portfolio Dashboard]]

### Daily
> 每日 Worksheet 与记录

- [[Daily/GitHub-Trending/README\|GitHub Trending 日报]]

### ToDo
> 信号驱动候选项 + 长期目标日课

- [[ToDo/README\|ToDo Overview]] · [[ToDo/Today\|Today]] · [[ToDo/Inbox\|Inbox]] · [[ToDo/Backlog\|Backlog]]

### Cron
> 自动化任务注册表 + 每日执行状态

- [[Cron/README\|Cron Registry]]

### Design
> UI 稿 / AI 生成图 / 系统图

- [[Design/README\|Design Overview]]

### Memory
> AI OS 长期记忆：lessons / decisions / facts

- [[Memory/README\|Memory Overview]] · [[Memory/lessons\|Lessons]] · [[Memory/decisions\|ADR]] · [[Memory/facts\|Facts]]

### Prompts
> 可复用 prompt 库

- [[Prompts/README\|Prompts Overview]]

### Review
> 周 / 月 / 季 回顾

- [[Review/README\|Review Overview]]

---

## Resources

### Templates
- [[Templates/Daily-Worksheet\|Daily Worksheet]]
- [[Templates/Project-Template\|Project Template]]
- [[Templates/Learning-Curriculum\|Learning Curriculum]]
- [[Templates/Investment-Tracker\|Investment Tracker]]
- [[Templates/ToDo-LongTerm\|ToDo — Long Term]]
- [[Templates/Cron-Job\|Cron Job]] · [[Templates/Cron-Status-Daily\|Cron Daily Status]]
- [[Templates/Design-AI-Image\|Design AI Image]]
- [[Templates/Decision-ADR\|ADR (Decision)]]
- [[Templates/Prompt\|Prompt]]
- [[Templates/Weekly-Review\|Weekly Review]]

### Reference
- [[CLAUDE\|CLAUDE.md - AI Context]]
- [[QUICK-START\|Quick Start Guide]]

---

## Tools

### say-eng — Pi English CLI 英语老师

> 基于 [pi-mono](https://github.com/badlogic/pi-mono) 构建的 CLI 英语对话练习 Agent，数据本地存储于 `~/.pi-english/`

**启动命令：**
```bash
say-eng
```

**核心功能：**
- 自由对话练习，实时纠正语法与表达
- 场景化练习（点餐、面试、日常会话等）
- 学习进度追踪 + 连续打卡记录
- 常见错误模式检测与针对性改进建议

**项目路径：** `~/workspace/english-bot/`

---

## Current Focus

```dataview
TASK
FROM "Daily"
WHERE !completed
LIMIT 5
```

---

## Recent Activity

```dataview
TABLE file.mtime as "Modified"
FROM ""
SORT file.mtime DESC
LIMIT 10
```

---

## Tags Index

- #2026 - Year tag
- #project - Project related
- #learning - Learning content
- #investment - Investment tracking
- #daily - Daily notes
- #moc - Map of Content

---

*Last updated: 2026-04-18 — added ToDo / Cron / Design / Memory / Prompts / Review*
