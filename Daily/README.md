---
aliases: [Daily Notes, Daily, Journal]
tags: [moc, daily, 2026, journal]
created: 2026-01-11
updated: 2026-01-11
---

# Daily

> 每日 Worksheet 与记录中心

---

## Quick Links

| Action | Description |
|--------|-------------|
| [[Templates/Daily-Worksheet\|+ New Worksheet]] | 创建今日 Worksheet |
| [[Home\|Dashboard]] | 返回主页 |

---

## Today

> [[Daily/GitHub-Trending/2026-01-11\|2026-01-11]]

---

## Daily Sections

### GitHub Trending
> 每日 GitHub 热门项目追踪

- [[Daily/GitHub-Trending/README\|GitHub Trending Overview]]
- Auto-updated daily at 09:00

### Worksheets
> 每日工作记录

*Create from [[Templates/Daily-Worksheet\|template]]*

---

## Recent Daily Notes

```dataview
TABLE file.mtime as "Updated"
FROM "Daily"
WHERE file.name != "README"
SORT file.name DESC
LIMIT 10
```

---

## Daily Workflow

### Morning Routine (5 min)
1. Create today's worksheet from [[Templates/Daily-Worksheet\|template]]
2. Set 3 key priorities (P1, P2, P3)
3. Review blockers

### During Day
1. Update progress on tasks
2. Capture inbox items
3. Log learning notes

### Evening Review (10 min)
1. Complete "End of Day Review"
2. Mark completed tasks
3. Plan tomorrow's priorities

---

## Calendar View

### January 2026

| Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|-----|-----|-----|-----|-----|-----|-----|
| | | 1 | 2 | 3 | 4 | 5 |
| 6 | 7 | 8 | 9 | 10 | [[Daily/GitHub-Trending/2026-01-11\|11]] | 12 |
| 13 | 14 | 15 | 16 | 17 | 18 | 19 |
| 20 | 21 | 22 | 23 | 24 | 25 | 26 |
| 27 | 28 | 29 | 30 | 31 | | |

---

## Statistics

```dataview
TABLE length(rows) as "Notes"
FROM "Daily"
WHERE file.name != "README"
GROUP BY dateformat(file.ctime, "MMMM yyyy") as Month
```

---

> [!tip] Pro Tip
> Use Templater plugin to auto-create daily notes on startup

---

*Back to [[Home]]*
