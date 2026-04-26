---
job_name: github-trending
schedule: "0 9 * * *"
schedule_human: "每日 09:00"
status: active
plist: com.zhanghui.github-trending.plist
script: Skills/scripts/run_github_trending.sh
output_dir: Daily/GitHub-Trending/
tags: [cron, job]
created: 2026-04-18
---

# Job: github-trending

## 作用
每日抓取 GitHub Trending，分类整理写入 `Daily/GitHub-Trending/YYYY-MM-DD.md`。

## 触发
- launchd plist: `/Users/zhanghui/2026/Skills/scripts/com.zhanghui.github-trending.plist`
- 加载：`launchctl load ~/Library/LaunchAgents/com.zhanghui.github-trending.plist`

## 脚本
- 入口：`Skills/scripts/run_github_trending.sh`
- 核心：`Skills/scripts/github_trending_workflow.py`

## 日志
- stdout: `Skills/scripts/trending.log`
- stderr: `Skills/scripts/trending_error.log`

## 手动执行
```bash
cd /Users/zhanghui/2026/Skills/scripts && ./run_github_trending.sh
```

## 迁移到 wrapper（TODO）
改造 plist 以使用 `cron_wrap.sh`，这样状态能自动写入 `Cron/Status/`。

## 失败排查
1. 查 `trending_error.log`
2. 确认 venv 完好：`ls Skills/scripts/venv/bin/python`
3. 网络连接 GitHub 是否正常
