---
aliases: [Database Design Skill]
tags: [skill, learning, claude-code, database, sql]
skill: database-design
category: claude-code
status: explored
source: official
learned: 2026-01-11
updated: 2026-01-11
---

# database-design

> Claude Code 数据库架构设计与 SQL 优化专家插件

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `database-design` |
| 类别 | claude-code |
| 来源 | claude-code-workflows |
| 状态 | explored |

---

## 用途

**何时使用**：
- 设计新数据库架构
- 优化 SQL 查询性能
- 数据建模和迁移规划
- OLTP/OLAP 系统设计

**解决的问题**：
- 数据库架构设计决策
- 技术选型 (SQL/NoSQL/TimeSeries)
- 性能优化和索引设计
- 可扩展性规划

---

## Quick Reference

### 触发方式

```
"设计数据库架构"
"优化 SQL 查询"
"数据建模"
"PostgreSQL 设计"
```

### 包含的 Agents

| Agent | 用途 |
|-------|------|
| database-architect | 数据库架构专家，从零开始设计数据层 |
| sql-pro | 现代 SQL 专家，性能调优和复杂查询 |

### 包含的 Skills

| Skill | 用途 |
|-------|------|
| postgresql | PostgreSQL 专项设计和优化 |

---

## 详细说明

### database-architect

Master database architect specializing in data layer design from scratch, technology selection, schema modeling, and scalable database architectures.

**能力范围**：
- SQL/NoSQL/TimeSeries 数据库选型
- 规范化策略
- 迁移规划
- 性能优先设计

**使用时机**：数据库架构、技术选型、数据建模决策

### sql-pro

Master modern SQL with cloud-native databases, OLTP/OLAP optimization, and advanced query techniques.

**能力范围**：
- 性能调优
- 数据建模
- 混合分析系统
- 高级查询技术

**使用时机**：数据库优化或复杂分析

---

## 实践笔记

> [!tip] 主动使用
> 此插件应被主动使用：数据库架构决策、技术选型、或数据建模时

### 典型工作流

1. **架构设计阶段** → 使用 database-architect
2. **优化阶段** → 使用 sql-pro

---

## 配置/安装

```bash
# 已通过 settings.json 启用
"database-design@claude-code-workflows": true
```

---

## 常见问题

> [!info] 架构 vs 优化
> - **架构设计**: 用 database-architect
> - **性能优化**: 用 sql-pro

### Q: 什么时候用这个 skill?
A: 涉及数据库架构、技术选型、数据建模或 SQL 优化时

---

## Resources

- [Claude Code Plugins](https://github.com/anthropics/claude-code-plugins)
- 相关笔记: [[Learning/Skills Quick Reference]]

---

## Related Skills

- [[learning/skills/developer-essentials]] - 包含 sql-optimization-patterns

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-01-11 | 初次学习并记录 |

---

*Back to [[Learning/Skills Mastery]]*
