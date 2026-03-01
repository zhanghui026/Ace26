# GitHub Trending Daily Tracker

每日自动追踪 GitHub Trending Top 10 项目。

## 目录结构

```
Daily/GitHub-Trending/
├── README.md          # 本文件
├── 2026-01-11.md      # 每日记录 (YYYY-MM-DD.md)
└── ...
```

## 手动运行

```bash
cd ~/2026/Skills/scripts
./run_github_trending.sh
```

## 设置每日自动运行

将 launchd 配置安装到系统：

```bash
# 复制配置文件
cp ~/2026/Skills/scripts/com.zhanghui.github-trending.plist ~/Library/LaunchAgents/

# 加载定时任务 (每天早上 9:00 运行)
launchctl load ~/Library/LaunchAgents/com.zhanghui.github-trending.plist

# 查看状态
launchctl list | grep github-trending

# 如需卸载
launchctl unload ~/Library/LaunchAgents/com.zhanghui.github-trending.plist
```

## 记录格式

每日记录包含：
- Top 10 仓库列表（表格形式）
- 仓库链接、描述、语言、Stars、今日增长
- Highlights 统计

## 标签

所有记录使用以下 Obsidian 标签：
- `#github`
- `#trending`
- `#daily`

---

*由 Claude Code 自动生成*
