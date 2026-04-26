---
tags: [todo, longterm, english]
created: 2026-04-18
updated: 2026-04-18
target_cadence: daily
daily_minutes: 20
---

# 长期目标：英语学习

## 目标

- **大目标**：在 2026 年底能流畅进行英语技术会议（听 / 说 / 读 / 写）
- **子目标**：
  - [ ] 每日 20 分钟口语练习（say-eng CLI）
  - [ ] 每周 1 篇英文技术文章精读
  - [ ] 每月 1 次模拟面试

## 每日动作（会被 Today.md 提取）

- [ ] 20 min say-eng 对话练习
- [ ] 精读 1 段英文文档（边读边做笔记）

## 追踪

### 打卡记录
```dataview
TABLE file.mtime as "Modified"
FROM "Daily"
WHERE contains(file.name, "eng") OR contains(string(file.tags), "english")
SORT file.mtime DESC
LIMIT 10
```

### 进度
- 当前连续打卡：N/A
- 最长连续：N/A
- 本月完成率：N/A

## 资源

- `say-eng` CLI（见 [[Home]]）
- 常见错误笔记：（待补）

---

*回到 [[ToDo/README|ToDo]]*
