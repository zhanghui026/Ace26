---
aliases: [GitHub Trending Skill]
tags: [skill, learning, automation, github]
skill: github-trending
category: automation
status: created
source: self
learned: 2026-01-11
updated: 2026-01-11
---

# github-trending

> 每日自动获取 GitHub Trending Top 10 并保存为 Obsidian 笔记

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `github-trending` |
| 类别 | automation |
| 来源 | self (自建) |
| 状态 | created |

---

## 用途

**何时使用**：
- 想了解每日热门开源项目
- 发现新技术趋势
- 寻找学习参考项目

**解决的问题**：
- 自动化获取 GitHub Trending
- 记录历史趋势数据
- 与 Obsidian 工作流集成

---

## Quick Reference

### 手动运行

```bash
cd ~/2026/Skills/scripts
./run_github_trending.sh
```

### 设置定时任务

```bash
# 安装 launchd 配置
cp com.zhanghui.github-trending.plist ~/Library/LaunchAgents/

# 加载（每日 09:00 运行）
launchctl load ~/Library/LaunchAgents/com.zhanghui.github-trending.plist

# 查看状态
launchctl list | grep github-trending

# 卸载
launchctl unload ~/Library/LaunchAgents/com.zhanghui.github-trending.plist
```

### 输出位置

```
Daily/GitHub-Trending/
├── README.md
├── 2026-01-11.md
└── ...
```

---

## 文件结构

```
Skills/scripts/
├── github_trending.py           # 主脚本
├── run_github_trending.sh       # 运行脚本
├── com.zhanghui.github-trending.plist  # launchd 配置
└── venv/                        # Python 虚拟环境
```

---

## 输出格式

每日笔记包含：

| 字段 | 说明 |
|------|------|
| Repository | 仓库名（链接） |
| Description | 项目描述 |
| Language | 编程语言 |
| Stars | 总 Star 数 |
| Today | 今日新增 |

---

## 配置修改

编辑 `github_trending.py`：

```python
# 修改输出目录
OUTPUT_DIR = "~/2026/Daily/GitHub-Trending"

# 修改获取数量
TOP_N = 10
```

---

## 常见问题

> [!warning] 网络问题
> 如果获取失败，检查网络连接或使用代理

### Q: 定时任务没有运行?
A: 检查 `launchctl list | grep github-trending`，确认已加载

### Q: 输出文件在哪里?
A: `~/2026/Daily/GitHub-Trending/YYYY-MM-DD.md`

---

## Resources

- [[Daily/GitHub-Trending/README]] - 输出目录说明
- [[Skills/README]] - 技能中心

---

*Back to [[Learning/Skills Mastery]]*
