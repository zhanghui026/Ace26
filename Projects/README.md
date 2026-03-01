---
aliases: [Projects, Project Index]
tags: [moc, projects, 2026]
created: 2026-01-11
updated: 2026-01-11
---

# Projects

> 2026 年工程项目管理中心

---

## Quick Links

| Action | Description |
|--------|-------------|
| [[Templates/Project-Template\|+ New Project]] | 创建新项目 |
| [[Home\|Dashboard]] | 返回主页 |

---

## Active Projects

```dataview
TABLE status, priority, file.mtime as "Updated"
FROM "Projects"
WHERE file.name != "README"
SORT priority ASC
```

---

## Project Status Overview

| Status | Icon | Description |
|--------|------|-------------|
| Planning | `Planning` | 规划中 |
| In Progress | `Active` | 进行中 |
| On Hold | `Paused` | 暂停 |
| Completed | `Done` | 已完成 |

---

## Project Categories

### Engineering
> 技术工程项目

- *No projects yet*

### Personal
> 个人项目

- *No projects yet*

### Learning
> 学习相关项目

- [[Learning/Makepad Learning Roadmap\|Makepad Learning]]

---

## Create New Project

1. Copy [[Templates/Project-Template\|Project Template]]
2. Rename to `Projects/[Project-Name].md`
3. Fill in project details
4. Add to relevant category above

---

## Archive

Completed projects move to [[Archives/]]

---

> [!tip] Pro Tip
> Use tags like `#project/engineering` or `#project/personal` for filtering

---

*Back to [[Home]]*
