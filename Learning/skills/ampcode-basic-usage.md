---
aliases: [Ampcode Basics, amp CLI]
tags: [skill, learning, ampcode, coding-agent]
skill: ampcode-basic-usage
category: development
status: learning
source: official
learned: 2026-02-06
updated: 2026-03-01
---

# ampcode-basic-usage

> Ampcode 的基础使用：安装、配置、核心命令和工作模式

---

## Core Commands

```bash
amp                                      # 交互式会话
amp -x "fix TypeScript errors in src/"   # 执行单次任务后退出
amp -x "run tests and fix failures" &    # 后台执行
amp --execute --stream-json "generate README"  # 流式 JSON 输出（脚本集成）
```

## Keyboard Shortcuts

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+S` | 切换模式（Smart / Rush / Deep） |
| `Ctrl+O` | 命令面板 |
| `Ctrl+G` | 在外部编辑器编辑提示词 |
| `Ctrl+R` | 浏览历史提示词 |
| `@file` | 引用文件 |
| `@@thread` | 引用之前的 thread |

## 工作模式

| 模式 | 模型 | 适用场景 | 成本 |
|------|------|---------|------|
| **Smart** | Claude Opus 4.5 | 复杂任务、架构设计 | 高 |
| **Rush** | 快速模型 | bug 修复、格式化、简单重构 | 低 |
| **Deep** | GPT-5.2 Codex | 复杂算法、性能优化 | 最高 |

## 用途

**何时用 Ampcode**（vs Claude Code）：
- 快速修复、批量重构 → **Ampcode Rush**
- 并行多文件任务 → **Ampcode Subagents**
- 项目规划、深度探索 → **Claude Code**

**安全**：危险命令（rm -rf、git push --force）需手动确认。用 `.ampignore` 排除敏感文件（类似 .gitignore）。

## Related Skills

- [[ampcode-agents-config]] - AGENTS.md 项目配置（战术参考）
- [[ampcode-learning-plan]] - 完整 4 阶段学习计划
- [[obra-superpowers]] - Claude Code superpowers 对比

## Resources

- [Ampcode Manual](https://ampcode.com/manual)

---

| 日期 | 变更 |
|------|------|
| 2026-02-06 | 初次创建 |
| 2026-03-01 | 精简至快速参考卡片格式 |
