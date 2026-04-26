---
tags: [todo, longterm]
created: {{date:YYYY-MM-DD}}
updated: {{date:YYYY-MM-DD}}
target_cadence: daily   # daily | weekly | monthly
daily_minutes: 15
---

# 长期目标：<名称>

## 目标

- **大目标**：
- **子目标**：
  - [ ]

## 每日动作（Today.md 会提取这里）

- [ ]

## 追踪

### 打卡记录
```dataview
TABLE file.mtime as "Modified"
FROM "Daily"
WHERE contains(string(file.tags), "<tag>")
SORT file.mtime DESC
LIMIT 10
```

### 进度
- 当前连续打卡：
- 本月完成率：

## 资源

-

---

*回到 [[ToDo/README|ToDo]]*
