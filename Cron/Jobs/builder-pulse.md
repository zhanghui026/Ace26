---
job_name: builder-pulse
schedule: manual
status: unscheduled
script: TBD
output_dir: Daily/BuilderPulse/
tags: [cron, job]
created: 2026-04-18
---

# Job: builder-pulse

## 作用
从 HN / GitHub Trending / Google Trends / HuggingFace / Product Hunt / Reddit 等源汇总每日"builder 信号"。

## 当前状态
手动运行（通过 skill `builder-pulse`），尚未定时化。

## 输出
`Daily/BuilderPulse/YYYY-MM-DD-{en,zh}.md`

## 建议
- 加到 launchd，每日 08:30
- 改造为走 `cron_wrap.sh`，状态写入 `Cron/Status/`
