---
aliases: [Changelog Generator Skill]
tags: [skill, learning, claude-code, git, automation]
skill: changelog-generator
category: automation
status: explored
source: community
learned: 2026-01-11
updated: 2026-01-11
---

# changelog-generator

> 从 git commits 自动生成用户友好的发布说明

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `changelog-generator` |
| 类别 | automation |
| 来源 | awesome-claude-skills |
| 状态 | explored |

---

## 用途

**何时使用**：
- 准备新版本的发布说明
- 创建每周/每月产品更新摘要
- 为应用商店提交编写更新说明
- 维护公共 changelog 页面

**解决的问题**：
- 将技术 commits 转换为客户友好的语言
- 自动分类变更 (功能/改进/修复)
- 过滤内部提交 (重构/测试等)
- 节省手动编写 changelog 的时间

---

## Quick Reference

### 触发方式

```
"生成 changelog"
"创建发布说明"
"编写更新日志"
```

### 工作流程

```
1. 扫描 Git 历史
   ↓
2. 分类变更 (features/improvements/fixes/breaking/security)
   ↓
3. 转换技术语言 → 用户友好语言
   ↓
4. 格式化输出
   ↓
5. 过滤噪音 (内部 commits)
```

---

## 详细说明

### 功能特性

| 功能 | 说明 |
|------|------|
| 扫描历史 | 分析指定时间段或版本间的 commits |
| 自动分类 | features, improvements, bug fixes, breaking changes, security |
| 语言转换 | 技术术语 → 客户理解的语言 |
| 过滤噪音 | 排除重构、测试等内部提交 |
| 专业格式 | 清晰的结构化输出 |
| 最佳实践 | 遵循 changelog 指南和品牌语调 |

### 输出格式

```markdown
## [版本号] - 发布日期

### 新增功能
- 功能描述 (用户视角)

### 改进优化
- 优化描述

### 问题修复
- 修复描述

### 破坏性变更
- 变更说明和迁移指南

### 安全更新
- 安全问题说明
```

---

## 实践笔记

> [!example] 使用场景
> 发布新版本时，自动从 commits 生成发布说明

### 最佳实践

1. **Commit 规范** - 使用 conventional commits 格式获得更好效果
2. **审查生成** - 生成后人工审核确保准确性
3. **补充细节** - 添加用户需要知道的重要信息

---

## 配置/安装

```bash
# 已通过 settings.json 启用
"changelog-generator@awesome-claude-skills": true
```

---

## 常见问题

> [!warning] 注意
> 生成的 changelog 应该人工审核后发布

### Q: 支持哪些 commit 格式?
A: Conventional Commits 格式效果最好

### Q: 如何排除某些 commits?
A: Skill 会自动过滤内部提交，也可手动指定排除规则

---

## Resources

- [awesome-claude-skills](https://github.com/fynn-florianog/awesome-claude-skills)
- [Keep a Changelog](https://keepachangelog.com/)
- 相关笔记: [[Learning/Skills Quick Reference]]

---

## Related Skills

- [[learning/skills/github-trending]] - GitHub 自动化

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-01-11 | 初次学习并记录 |

---

*Back to [[Learning/Skills Mastery]]*
