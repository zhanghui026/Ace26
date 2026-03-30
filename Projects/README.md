---
aliases: [Projects, Project Index]
tags: [moc, projects, 2026]
created: 2026-01-11
updated: 2026-03-26
---

# Projects

> ~/workspace 项目摘要中心

---

## Quick Links

| Action | Description |
|--------|-------------|
| [[Templates/Project-Card\|+ New Project Card]] | 创建项目卡片 |
| [[Catalog/README\|GitHub Trending Catalog]] | Trending 分类目录 |
| [[Home\|Dashboard]] | 返回主页 |

---

## All Project Cards

```dataview
TABLE category, status, language, last_commit as "Last Commit"
FROM "Projects"
WHERE type = "project-card"
SORT category ASC, status ASC
```

---

## By Category

### AI Agents
> AI 智能体平台与框架

```dataview
TABLE status, language, stack
FROM "Projects/AI-Agents"
WHERE type = "project-card"
SORT status ASC
```

### AI Skills
> AI 能力模块

```dataview
TABLE status, language
FROM "Projects/AI-Skills"
WHERE type = "project-card"
SORT status ASC
```

### Apps
> 应用程序

```dataview
TABLE status, language
FROM "Projects/Apps"
WHERE type = "project-card"
SORT status ASC
```

### Enterprise
> 企业/业务系统

```dataview
TABLE status, language
FROM "Projects/Enterprise"
WHERE type = "project-card"
SORT status ASC
```

### Experiments
> 实验与学习项目

```dataview
TABLE status, language
FROM "Projects/Experiments"
WHERE type = "project-card"
SORT status ASC
```

### External
> Cloned 外部项目 (~/workspace/github/)

```dataview
TABLE status, language, github_url as "GitHub"
FROM "Projects/External"
WHERE type = "project-card"
SORT title ASC
```

---

## Plans

- [[Projects/Plans/fish-speech-local|Fish Speech Local]]
- [[Projects/Plans/MAGIC_LINKS_IMPLEMENTATION_PLAN|Magic Links Plan]]

---

*Back to [[Home]]*
