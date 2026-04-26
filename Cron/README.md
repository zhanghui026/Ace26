---
aliases: [Cron, Scheduled, Automation-Registry]
tags: [moc, cron, automation, 2026]
created: 2026-04-18
updated: 2026-04-18
---

# Cron — 自动化任务注册表与监控

> 所有定时任务的**中心化登记 + 每日执行状态**。所有 launchd plist / scripts 必须在此登记。
>
> 目标：任何时候打开 `Cron/Status/YYYY-MM-DD.md` 就能看到今天哪些任务跑了、哪些漏跑了。

---

## 结构

```
Cron/
├── README.md              # 本文件：所有 job 的注册表
├── Jobs/                  # 每个 job 的元信息 + 运行手册
│   ├── github-trending.md
│   ├── builder-pulse.md
│   └── ...
├── Status/                # 每日运行状态（wrapper 脚本写入）
│   └── YYYY-MM-DD.md
└── Logs/                  # 日志软链接或 gitignore 的原始日志
```

---

## 注册表

| Job | Schedule | 脚本 | Plist | 状态 |
|---|---|---|---|---|
| github-trending | 每日 09:00 | `Skills/scripts/run_github_trending.sh` | `com.zhanghui.github-trending.plist` | 🟢 active |
| builder-pulse | 手动 / TBD | TBD | — | ⚪ unscheduled |
| ai-feed | 手动 / TBD | `Skills/scripts/run_ai_feed.sh` | — | ⚪ unscheduled |
| x-bookmarks | 手动 / TBD | `Skills/scripts/x-bookmarks-camofox/` | — | ⚪ unscheduled |
| todo-from-signals | 每日 09:15（待加） | `Skills/scripts/todo_from_signals.py` | 待创建 | 🟡 planned |
| cron-daily-report | 每日 23:00（待加） | `Skills/scripts/cron_daily_report.py` | 待创建 | 🟡 planned |

图例：🟢 active · 🟡 planned · 🔴 broken · ⚪ unscheduled

---

## 工作原理

### Wrapper 脚本
`Skills/scripts/cron_wrap.sh JOB_NAME CMD...`：

1. 记录开始时间
2. 执行真实命令
3. 失败/成功结果 + 耗时 append 到 `Cron/Status/YYYY-MM-DD.md`
4. 日志输出到 `Cron/Logs/<job>.log`

### 每日报告（`cron_daily_report.py`）
- 对比注册表 vs Status 实际执行情况
- 发现漏跑 → append 一条 `- [ ] MISSING: <job>` 到当天 Status
- 可选：macOS 通知 / Slack webhook

---

## 聚合视图

### 最近 7 天状态
```dataview
TABLE file.mtime as "生成时间"
FROM "Cron/Status"
SORT file.name DESC
LIMIT 7
```

### 所有 Jobs
```dataview
LIST
FROM "Cron/Jobs"
SORT file.name ASC
```

---

## 添加新 Job 的流程

1. 创建 `Cron/Jobs/<name>.md`（用 [[Templates/Cron-Job|模板]]）
2. 在上面"注册表"表格加一行
3. 真实的 plist/crontab 指向 wrapper：
   ```
   /bin/bash /Users/zhanghui/2026/Skills/scripts/cron_wrap.sh <name> <real-script>
   ```
4. 首次运行后检查 `Cron/Status/YYYY-MM-DD.md` 是否有记录

---

*Back to [[Home]]*
