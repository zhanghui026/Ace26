---
aliases: [Learning Output Style, 交互式学习]
tags: [skill, learning, claude-code, output-style]
skill: learning-output-style
category: claude-code
status: practiced
source: official
learned: 2026-01-11
updated: 2026-01-11
---

# learning-output-style

> 交互式学习 + 教育性见解输出风格

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `learning-output-style` |
| 类别 | claude-code |
| 来源 | claude-plugins-official |
| 状态 | practiced |

---

## 用途

**何时使用**：
- 想要主动参与代码编写 (而非完全自动化)
- 学习新的编程概念和架构模式
- 理解代码库的设计决策
- 培养编码最佳实践

**解决的问题**：
- 避免被动接受代码
- 在关键决策点参与实现
- 获得教育性的实现见解
- 平衡自动化与学习

---

## Quick Reference

### 工作原理

通过 **SessionStart hook** 在每个会话开始时注入上下文，使 Claude 采用：

1. **Learning Mode** - 请求你在关键决策点编写 5-10 行有意义的代码
2. **Explanatory Mode** - 提供实现选择和代码库模式的教育见解

### 会请求贡献的场景

| 场景 | 示例 |
|------|------|
| 业务逻辑 | session timeout 策略 |
| 错误处理 | 错误处理策略选择 |
| 算法实现 | 排序/搜索算法选择 |
| 数据结构 | 数据模型设计 |
| UX 决策 | 用户交互行为 |
| 架构模式 | 状态管理方案 |

### 不会请求贡献的场景

- 样板代码
- 明显的实现
- 配置代码
- 简单 CRUD 操作

---

## 详细说明

### ★ Insight 格式

```markdown
★ Insight ─────────────────────────────────────
[2-3 个关键教育要点]
─────────────────────────────────────────────────
```

### 示例交互

**Claude**:
> 我已经设置了认证中间件。Session timeout 是安全性与 UX 的权衡 - 应该在活动时自动延长，还是有硬性超时？
>
> 在 `auth/middleware.ts` 中，实现 `handleSessionTimeout()` 函数来定义超时行为。
>
> 考虑：自动延长改善 UX，但可能使会话保持打开时间更长；硬性超时更安全，但可能让活跃用户感到沮丧。

**You**: [编写 5-10 行实现你偏好的方法]

---

## 实践笔记

> [!tip] 当前状态
> 你**当前正在使用**这个输出风格！观察会话中的★ Insight标记

### 特点

- **结合功能** = unshipped Learning + explanatory-output-style
- **自动启用** - 通过 SessionStart hook
- **Token 成本** - 每个会话额外的指令

---

## 配置/安装

```bash
# 已通过 settings.json 启用
"learning-output-style@claude-plugins-official": true
```

### 禁用警告

> [!warning] Token 成本
> 如果不希望增加 token 成本或交互式学习，禁用此插件

---

## 常见问题

### Q: 如何判断是否启用?
A: 查看会话开始时是否有 "learning output style" 相关提示，以及是否看到 ★ Insight 标记

### Q: 可以同时启用 explanatory-output-style 吗?
A: 不建议，此插件已包含其所有功能

---

## Resources

- [Claude Code Plugins](https://github.com/anthropics/claude-code-plugins)
- 相关笔记: [[Learning/Skills Quick Reference]]

---

## Related Skills

- [[learning/skills/explanatory-output-style]] - 教育见解子集

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-01-11 | 初次学习并记录 |

---

*Back to [[Learning/Skills Mastery]]*
