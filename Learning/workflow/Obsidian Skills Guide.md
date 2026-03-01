---
aliases: [Obsidian Skills, Claude Code Obsidian]
tags: [learning, obsidian, skills, claude-code, 2026]
created: 2026-01-11
updated: 2026-01-11
status: active
---

# Obsidian Skills Guide

> Claude Code 的 Obsidian 技能集，让 AI 能够创建和编辑 Obsidian 特有格式的文件

---

## Overview

已安装的插件：**obsidian-skills** (by [Steph Ango](https://stephango.com/))

| Skill | 文件类型 | 用途 |
|-------|----------|------|
| [[#obsidian-markdown]] | `.md` | Obsidian 风格 Markdown |
| [[#obsidian-bases]] | `.base` | 数据库视图 |
| [[#json-canvas]] | `.canvas` | 可视化画布 |

---

## obsidian-markdown

> 创建符合 Obsidian Flavored Markdown 规范的文件

### Wikilinks（内部链接）

```markdown
[[Note Name]]                    # 基本链接
[[Note Name|显示文本]]            # 自定义显示
[[Note Name#Heading]]            # 链接到标题
[[Note Name#^block-id]]          # 链接到块
[[#本文标题]]                     # 同文件内链接
```

**实际例子**：
- [[Home]] - 链接到主页
- [[Learning/Makepad Learning Roadmap|Makepad 路线图]] - 自定义显示文本
- [[#obsidian-bases]] - 同文件内跳转

### Embeds（嵌入）

```markdown
![[Note Name]]                   # 嵌入整个笔记
![[Note Name#Heading]]           # 嵌入特定章节
![[image.png]]                   # 嵌入图片
![[image.png|300]]               # 指定宽度
![[document.pdf#page=3]]         # 嵌入 PDF 特定页
```

### Callouts（提示框）

> [!note] 笔记
> 这是一个普通笔记提示框

> [!tip] 技巧
> 使用 `>` 开头，加上 `[!type]` 来创建 callout

> [!warning] 警告
> 重要的警告信息会显示为橙色

> [!example]- 可折叠示例（默认收起）
> 在类型后加 `-` 表示默认折叠
> 加 `+` 表示默认展开但可折叠

**支持的 Callout 类型**：

| 类型 | 颜色 | 用途 |
|------|------|------|
| `note` | 蓝色 | 一般笔记 |
| `tip` / `hint` | 青色 | 技巧提示 |
| `info` | 蓝色 | 信息说明 |
| `warning` / `caution` | 橙色 | 警告 |
| `danger` / `error` | 红色 | 危险/错误 |
| `success` / `check` | 绿色 | 成功/完成 |
| `question` / `faq` | 黄色 | 问题 |
| `example` | 紫色 | 示例 |
| `quote` / `cite` | 灰色 | 引用 |

### Properties（Frontmatter）

```yaml
---
title: 文档标题
date: 2026-01-11
tags:
  - tag1
  - nested/tag2
aliases:
  - 别名1
  - 别名2
status: active
priority: 1
cssclasses:
  - custom-class
---
```

### 数学公式

行内公式：$E = mc^2$

块级公式：
$$
\sum_{i=1}^{n} x_i = x_1 + x_2 + \cdots + x_n
$$

### Mermaid 图表

```mermaid
graph LR
    A[开始] --> B{条件判断}
    B -->|是| C[执行 A]
    B -->|否| D[执行 B]
    C --> E[结束]
    D --> E
```

### 任务列表

- [x] 已完成任务
- [ ] 未完成任务
- [ ] 带子任务的任务
  - [x] 子任务 1
  - [ ] 子任务 2

---

## obsidian-bases

> 创建数据库视图，类似 Notion Database

### 基本结构

```yaml
# 全局过滤器
filters:
  and:
    - file.hasTag("task")

# 自定义公式
formulas:
  formula_name: 'expression'

# 属性显示名
properties:
  status:
    displayName: "状态"

# 视图定义
views:
  - type: table
    name: "视图名称"
    order: [file.name, status]
```

### 常用过滤器

```yaml
# 按标签过滤
filters:
  and:
    - file.hasTag("project")

# 按文件夹过滤
filters:
  and:
    - file.inFolder("Projects")

# 按日期过滤（最近 7 天）
filters:
  and:
    - 'file.mtime > now() - "7d"'

# 组合条件
filters:
  or:
    - file.hasTag("important")
    - 'priority == 1'
```

### 常用公式

```yaml
formulas:
  # 距离截止日期的天数
  days_until: '((date(due) - today()) / 86400000).round(0)'

  # 条件图标
  status_icon: 'if(done, "✅", "⏳")'

  # 日期格式化
  created: 'file.ctime.format("YYYY-MM-DD")'

  # 相对时间
  updated: 'file.mtime.relative()'
```

### 实际例子

参见：[[Examples/tasks.base]] - 任务追踪器示例

---

## json-canvas

> 创建无限画布，用于思维导图、流程图、项目规划

### 基本结构

```json
{
  "nodes": [],
  "edges": []
}
```

### 节点类型

| 类型 | 用途 | 必需属性 |
|------|------|----------|
| `text` | 文本/Markdown | `text` |
| `file` | 文件引用 | `file` |
| `link` | 外部链接 | `url` |
| `group` | 分组容器 | `label` (可选) |

### 颜色预设

| 值 | 颜色 |
|----|------|
| `"1"` | 红色 |
| `"2"` | 橙色 |
| `"3"` | 黄色 |
| `"4"` | 绿色 |
| `"5"` | 青色 |
| `"6"` | 紫色 |

### 实际例子

参见：[[Examples/workflow.canvas]] - 工作流画布示例

---

## 使用技巧

> [!tip] 自动触发
> 这些 skills 会根据文件类型和上下文自动生效，无需手动调用

### 常用命令

| 需求 | 对 Claude 说 |
|------|-------------|
| 创建笔记 | "创建一个关于 X 的笔记" |
| 添加 callout | "给这段内容加个警告提示框" |
| 创建数据库 | "创建一个任务追踪的 base 文件" |
| 创建画布 | "用 canvas 画一个项目架构图" |
| 添加链接 | "添加到 [[某笔记]] 的链接" |

### 最佳实践

1. **Frontmatter 先行**：每个笔记都加 YAML 元数据
2. **善用 Wikilinks**：建立笔记间的关联
3. **Callouts 高亮重点**：让重要信息更醒目
4. **Base 视图聚合**：用 `.base` 文件管理同类笔记
5. **Canvas 可视化**：复杂关系用画布呈现

---

## Related

- [[Home]] - 主页
- [[Skills/README]] - 技能中心
- [[Learning/README]] - 学习中心

---

## References

- [Obsidian Help - Syntax](https://help.obsidian.md/syntax)
- [Obsidian Help - Bases](https://help.obsidian.md/bases/syntax)
- [JSON Canvas Spec](https://jsoncanvas.org/spec/1.0/)
- [obsidian-skills GitHub](https://github.com/kepano/obsidian-skills)

---

*学习日期：2026-01-11*
