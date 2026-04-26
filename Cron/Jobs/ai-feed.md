---
job_name: ai-feed
schedule: manual
status: unscheduled
script: Skills/scripts/run_ai_feed.sh
output_dir: Daily/AI-Feed/
tags: [cron, job]
created: 2026-04-18
---

# Job: ai-feed

## 作用
抓取 AI Feed（Lenny / Reddit / Deep content）聚合到 `Daily/AI-Feed/`。

## 脚本
- `Skills/scripts/run_ai_feed.sh`
- `Skills/scripts/ai_feed_deep_content.py`
- `Skills/scripts/ai_feed_lenny.py`
- `Skills/scripts/ai_feed_reddit.py`

## 输出
`Daily/AI-Feed/`

## 建议
- 定时化：每日 08:45
- 走 wrapper
