---
aliases: [Obsidian Skills]
tags: [skill, learning, obsidian, claude-code]
skill: obsidian-skills
category: claude-code
status: mastered
source: community
learned: 2026-01-11
updated: 2026-01-11
---

# obsidian-skills

> Claude Code 的 Obsidian 文件格式支持技能包

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `obsidian-skills` |
| 类别 | claude-code |
| 来源 | community (by Steph Ango) |
| 状态 | mastered |

---

## 包含技能

| 子技能 | 文件类型 | 用途 |
|--------|----------|------|
| `obsidian-markdown` | `.md` | Obsidian 风格 Markdown |
| `obsidian-bases` | `.base` | 数据库视图 |
| `json-canvas` | `.canvas` | 可视化画布 |

---

## Quick Reference

### obsidian-markdown

```markdown
[[Note]]                    # Wikilink
[[Note|Display]]            # 自定义显示
![[Note]]                   # 嵌入
> [!tip] Title              # Callout
#tag #nested/tag            # 标签
$E=mc^2$                    # 数学公式
```

**Callout 类型**：
`note` `tip` `info` `warning` `danger` `success` `question` `example` `quote`

### obsidian-bases

```yaml
filters:
  and:
    - file.hasTag("task")
formulas:
  days: '((now() - file.ctime) / 86400000).round(0)'
views:
  - type: table  # table | cards | list | map
    name: "View"
    order: [file.name, status]
```

### json-canvas

```json
{
  "nodes": [
    {"id": "1", "type": "text", "x": 0, "y": 0,
     "width": 300, "height": 150, "text": "# Title"}
  ],
  "edges": [
    {"id": "e1", "fromNode": "1", "toNode": "2"}
  ]
}
```

**节点类型**：`text` `file` `link` `group`
**颜色预设**：`"1"`红 `"2"`橙 `"3"`黄 `"4"`绿 `"5"`青 `"6"`紫

---

## 详细文档

- [[Learning/Obsidian Skills Guide]] - 完整语法指南
- [[Learning/Examples/tasks.base]] - Base 示例
- [[Learning/Examples/workflow.canvas]] - Canvas 示例

---

## 安装位置

```
~/.claude/plugins/cache/obsidian-skills/obsidian/1.0.0/
├── skills/
│   ├── obsidian-markdown/SKILL.md
│   ├── obsidian-bases/SKILL.md
│   └── json-canvas/SKILL.md
└── plugin.json
```

---

## Resources

- [GitHub](https://github.com/kepano/obsidian-skills)
- [Obsidian Help](https://help.obsidian.md/)

---

*Back to [[Learning/Skills Mastery]]*
