---
job_name: <name>
schedule: "<cron expr>"
schedule_human: "<每日 HH:MM>"
status: planned   # planned | active | broken | unscheduled
plist: <plist file name or ->
script: <path/to/runner.sh>
output_dir: <path/to/output>
tags: [cron, job]
created: {{date:YYYY-MM-DD}}
---

# Job: <name>

## 作用
（一句话说明这个 job 做什么）

## 触发
- launchd plist: `<path>`
- 加载：`launchctl load ~/Library/LaunchAgents/<plist>`

## 脚本
- 入口：`<path>`
- 核心：`<path>`

## 日志
- stdout: `Cron/Logs/<name>.log`
- stderr: `Cron/Logs/<name>.err.log`

## 手动执行
```bash
/bin/bash /Users/zhanghui/2026/Skills/scripts/cron_wrap.sh <name> <cmd...>
```

## 失败排查
1.
2.
