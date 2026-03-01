---
aliases: [Examples, 示例]
tags: [learning, examples, obsidian]
created: 2026-01-11
---

# Learning Examples

> Obsidian Skills 的实际示例文件

---

## Files

| 文件 | 类型 | 说明 |
|------|------|------|
| [[tasks.base]] | Base | 任务追踪器 - 展示过滤器、公式、多视图 |
| [[workflow.canvas]] | Canvas | 工作流画布 - 展示节点、边、分组 |

---

## 如何使用

### tasks.base

1. 创建带 `#task` 标签的笔记
2. 在 frontmatter 中添加 `status`, `priority`, `due` 属性
3. 打开 `tasks.base` 查看聚合视图

**示例笔记 frontmatter**：
```yaml
---
tags: [task]
status: todo  # todo, doing, done
priority: 1   # 1=高, 2=中, 3=低
due: 2026-01-15
---
```

### workflow.canvas

直接在 Obsidian 中打开，可以：
- 拖拽节点调整位置
- 双击编辑文本内容
- 拖拽边的端点调整连接

---

*Back to [[Obsidian Skills Guide]]*
