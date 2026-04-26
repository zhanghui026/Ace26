---
tags: [memory, decisions, adr]
created: 2026-04-18
updated: 2026-04-18
---

# Architecture Decisions

> 轻量 ADR。每条记录：Context（为什么要决策）/ Decision（选了啥）/ Consequences（后果）。

---

## ADR-001 · 2026-04-18 · 新增 ToDo / Cron / Design / Memory / Prompts / Review 顶层目录

**Context**
Vault 作为 AI OS，但长期记忆、自动化监控、任务回顾、可复用 prompt 都没有专属位置。Daily/Worksheet 承担了太多不相关职责。

**Decision**
新增六个顶层目录：
- `ToDo/` — 信号驱动的候选项 + 长期目标日课
- `Cron/` — 定时任务注册表与状态监控
- `Design/` — UI / AI 生图 / 系统图
- `Memory/` — lessons / decisions / facts
- `Prompts/` — 可复用 prompt 库
- `Review/` — 周 / 月 / 季回顾

**Consequences**
- ✅ 职责清晰，Daily 回归纯日志
- ✅ AI 会话开始可先读 Memory
- ⚠️ 需要更新 Home.md 与 dataview
- ⚠️ 需要自动化脚本（cron_wrap, todo_from_signals, cron_daily_report）补齐

---

<!-- 新增 ADR 模板：
## ADR-XXX · YYYY-MM-DD · <标题>

**Context**

**Decision**

**Consequences**
-->
