---
aliases: [Hookify, Hook Creation]
tags: [skill, learning, claude-code, automation, hooks]
skill: hookify
category: automation
status: explored
source: official
learned: 2026-01-11
updated: 2026-01-11
---

# hookify

> 从会话分析创建 Hook 规则，防止不期望的行为

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `hookify` |
| 类别 | automation |
| 来源 | claude-plugins-official |
| 状态 | explored |

---

## 用途

**何时使用**：
- Claude 重复犯相同错误
- 想要防止特定行为模式
- 需要自动拦截某些工具调用
- 从会话中提取可操作的模式

**解决的问题**：
- 防止重复的错误模式
- 自动拦截危险操作
- 将会话经验转化为规则

---

## Quick Reference

### 触发方式

```bash
/hookify                    # 分析当前会话
/hookify --list            # 列出所有规则
/hookify --enable <rule>   # 启用规则
/hookify --disable <rule>  # 禁用规则
```

### 工作流程

```
1. 运行 /hookify (无参数)
   ↓
2. conversation-analyzer 分析会话
   ↓
3. 识别问题模式 (frustration signals)
   ↓
4. 提取可匹配的 regex 模式
   ↓
5. 生成 hookify 规则建议
   ↓
6. 启用/禁用规则
```

---

## 详细说明

### 识别的信号类型

| 信号类型 | 示例 |
|----------|------|
| **明确纠正** | "不要用 X", "停止做 Y" |
| **沮丧反应** | "为什么你做 X?", "我没要求那个" |
| **纠正和回退** | 用户回退 Claude 的修改 |
| **重复问题** | 同类错误多次出现 |

### Hook 规则格式

```yaml
name: rule-name
description: 规则描述
pattern: 'regex_pattern'
when:
  toolUsed: [Bash, Edit, Write]
  enabled: true
message: |
  阻止时显示的消息
```

### 包含的 Agents

| Agent | 用途 |
|-------|------|
| conversation-analyzer | 分析会话找问题模式 |
| (其他 agents) | hookify 的各种子功能 |

### 包含的 Skills

| Skill | 用途 |
|-------|------|
| writing-rules | Hook 规则语法和模式 |

---

## 实践笔记

> [!example] 使用场景
> Claude 总是用 `sed` 而不是专用工具，可以创建 hook 拦截 Bash 中的 sed 调用

### 最佳实践

1. **先分析** - 运行 `/hookify` 看建议
2. **审查规则** - 检查生成的规则是否准确
3. **选择性启用** - 只启用真正需要的规则
4. **定期审查** - 使用 `/hookify --list` 检查已启用规则

---

## 配置/安装

```bash
# 已通过 settings.json 启用
"hookify@claude-plugins-official": true

# 规则存储位置
~/.claude/hookify/
```

---

## 常见问题

> [!warning] 慎用
> 过多的规则可能影响 Claude 的正常工作

### Q: 规则会共享吗?
A: 是的，hookify 规则可以团队共享

### Q: 如何临时禁用所有规则?
A: 使用 `/hookify --disable-all` 或手动编辑配置

---

## Resources

- [Claude Code Plugins](https://github.com/anthropics/claude-code-plugins)
- 相关笔记: [[Learning/Skills Quick Reference]]

---

## Related Skills

- [[learning/skills/ralph-loop]] - 使用 Stop hook 实现
- [[learning/skills/learning-output-style]] - 使用 SessionStart hook

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-01-11 | 初次学习并记录 |

---

*Back to [[Learning/Skills Mastery]]*
