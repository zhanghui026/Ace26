---
aliases: [Ralph Loop, Ralph Wiggum Technique]
tags: [skill, learning, claude-code, automation, iteration]
skill: ralph-loop
category: automation
status: explored
source: official
learned: 2026-01-11
updated: 2026-01-11
---

# ralph-loop

> 基于 Ralph Wiggum 技术的迭代式 AI 开发循环

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `ralph-loop` |
| 类别 | automation |
| 来源 | claude-plugins-official |
| 状态 | explored |

---

## 用途

**何时使用**：
- 需要 Claude 持续迭代直到完成任务
- 想要自动化的测试-修复循环
- 需要多次尝试才能完成的复杂任务

**解决的问题**：
- 避免手动多次运行相同提示
- 自动化 bug 修复循环
- 实现持续改进直到满足条件

---

## Quick Reference

### 核心概念

> "Ralph is a Bash loop" - 一个简单的 `while true` 循环，重复向 AI agent 提供提示文件

### 使用方式

```bash
/ralph-loop "任务描述" --completion-promise "完成标记" --max-iterations 50
```

**工作原理**：
1. Claude 工作于任务
2. 尝试退出会话
3. Stop hook 阻止退出
4. Stop hook 将相同提示反馈回来
5. 重复直到输出完成标记

---

## 详细说明

### 核心机制

```
┌─────────────────────────────────────────┐
│  1. 你运行一次 /ralph-loop               │
│     ─────────────────────────           │
│  2. Claude 工作于任务                    │
│     ─────────────────────────           │
│  3. Claude 尝试退出                     │
│     ─────────────────────────           │
│  4. Stop hook 阻止退出                  │
│     ─────────────────────────           │
│  5. 相同提示再次注入                     │
│     ─────────────────────────           │
│  6. 循环直到 <promise>完成</promise>    │
└─────────────────────────────────────────┘
```

### 关键特性

| 特性 | 说明 |
|------|------|
| 自引用循环 | 提示在迭代间不变 |
| 文件持久化 | Claude 的工作保留在文件中 |
| Git 历史 | 每次迭代看到修改后的文件和历史 |
| 自主改进 | Claude 通过读取自己的工作改进 |

### 命令选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `--max-iterations <n>` | 最大迭代次数 | 无限 |
| `--completion-promise <text>` | 完成时的输出标记 | 必需 |

---

## 实践笔记

> [!example] 示例
> ```bash
> /ralph-loop "构建 REST API for todos。要求：CRUD 操作、输入验证、测试。完成后输出 <promise>DONE</promise>" --completion-promise "DONE" --max-iterations 50
> ```

### 典型工作流

1. **实现** → Claude 实现 API
2. **测试** → 运行测试看到失败
3. **修复** → 基于测试输出修复 bug
4. **迭代** → 重复直到所有要求满足
5. **完成** → 输出完成标记

### 命名来源

Ralph Wiggum (来自《辛普森一家》) - 体现"尽管挫折仍持续迭代"的哲学

---

## 配置/安装

```bash
# 已通过 settings.json 启用
"ralph-loop@claude-plugins-official": true
```

---

## 常见问题

> [!warning] 注意
> 循环发生在**当前会话内部** - 不需要外部 bash 循环

### Q: 如何停止循环?
A: Ctrl+C 或达到 max-iterations

### Q: 完成标记必须精确吗?
A: 是的，Claude 必须输出完全匹配的文本才会停止

---

## Resources

- [Claude Code Plugins](https://github.com/anthropics/claude-code-plugins)
- [Geoffrey Huntley's Ralph Technique](https://geoffreyhuntley/posts/posts/ralph-wiggum-coding-technique/)
- 相关笔记: [[Learning/Skills Quick Reference]]

---

## Related Skills

- [[learning/skills/hookify]] - 使用 Stop hook 实现

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-01-11 | 初次学习并记录 |

---

*Back to [[Learning/Skills Mastery]]*
