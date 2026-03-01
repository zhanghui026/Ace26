---
aliases: [Ampcode Parallel Processing, Subagents]
tags: [skill, learning, ampcode, automation, parallel]
skill: ampcode-subagents
category: productivity
status: learning
source: official
learned: 2026-02-06
updated: 2026-02-06
---

# ampcode-subagents

> 使用 Subagents 并行处理独立任务，显著提升开发效率

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `ampcode-subagents` |
| 类别 | productivity |
| 来源 | official |
| 状态 | learning |

---

## 用途

**何时使用**：
- 需要同时处理多个独立的文件或模块
- 批量应用相似的代码转换或重构
- 并行运行不同的测试套件
- 同时生成多个文档或配置文件
- 加速大型项目的初始化或迁移

**解决的问题**：
- 串行处理多个独立任务效率低下
- 等待时间过长（每个任务依次完成）
- 难以在大型项目中快速应用统一的变更
- 手动协调多个 AI 会话太繁琐

---

## Quick Reference

### 核心语法

```bash
# 基本 Subagent 调用
amp
> 使用 3 个 subagents 将 src/ 下的 JS 文件转换为 TypeScript

# 指定 subagent 数量
> 用 5 个 subagents 并行运行测试套件

# 显式任务分配
> 创建 subagents：
> - Subagent 1: 重构 auth.py
> - Subagent 2: 重构 database.py
> - Subagent 3: 重构 api.py
```

### 常用模式

| 场景 | Subagent 数量 | 示例 |
|------|---------------|------|
| 批量文件转换 | 3-5 | 转换 CSS → Tailwind |
| 并行测试 | 与测试套件数相同 | 前端、后端、E2E 同时运行 |
| 多模块重构 | 2-4 | 各模块独立重构 |
| 文档生成 | 2-3 | README, API docs, 教程 |

---

## 详细说明

### Subagents 工作原理

**关键特性**：
1. **独立运行**：每个 subagent 有自己的上下文和工具
2. **并行处理**：真正的并行，不是顺序处理
3. **结果汇总**：主会话收集并整合所有 subagent 的结果
4. **错误隔离**：一个 subagent 失败不影响其他

### 任务独立性判断

**适合 Subagents 的任务**（独立性高）：
- ✅ 修改不同的文件
- ✅ 运行不同的测试套件
- ✅ 生成不同的文档
- ✅ 对多个模块应用相同的重构模式
- ✅ 批量处理数据文件

**不适合 Subagents 的任务**（有依赖）：
- ❌ 需要共享状态或数据
- ❌ 任务之间有顺序依赖（A 必须在 B 之前）
- ❌ 需要协调冲突（比如修改同一个文件的不同部分）
- ❌ 单一复杂任务（无法拆分）

---

## Resources

- [Ampcode Manual - Subagents](https://ampcode.com/manual#subagents)
- 相关笔记: [[ampcode-learning-plan]]

---

## Related Skills

- [[ampcode-basic-usage]] - 基础使用
- [[ampcode-thread-system]] - Handoff 工作流
- [[dispatching-parallel-agents]] - Claude Code 的并行代理模式

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-02-06 | 初次创建，包含并行处理模式和最佳实践 |

---

*Back to [[Learning/Skills Mastery]]*
