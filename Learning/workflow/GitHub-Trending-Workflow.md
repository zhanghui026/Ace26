# GitHub Trending 增强系统

**状态**: Active | **创建日期**: 2026-01-12

---

## 系统概述

这是一个从简单数据记录转变为智能趋势洞察和内容创作系统的增强版 GitHub Trending 工作流。

### 核心功能

| 功能 | 描述 | 输出 |
|------|------|------|
| **数据采集** | 每日抓取 Top 10 并存入数据库 | SQLite + Markdown |
| **信号检测** | 自动识别趋势信号 | 信号笔记 |
| **素材生成** | 基于信号生成写作素材 | 结构化 Obsidian 笔记 |
| **Twitter 简报** | 生成 3 种推文模板 | Twitter 草稿 |
| **趋势回顾** | 周度/月度报告 | 回顾笔记 |

---

## 文件结构

```
Daily/GitHub-Trending/
├── YYYY-MM-DD.md              # 每日 Top 10 数据
├── signals/
│   └── YYYY-MM-DD.md          # 趋势信号
├── materials/
│   └── repo-name-YYYY-MM-DD.md # 写作素材
└── reports/
    └── weekly-YYYY-WNN.md     # 周度报告

Daily/Twitter-Drafts/
└── YYYY-MM-DD.md              # Twitter 推文草稿

~/.github-trending/
└── trending.db                # SQLite 数据库
```

---

## 使用方式

### 日常使用

系统通过 launchd 每天早上 9:00 自动运行：

```bash
# 手动触发
cd ~/2026/Skills/scripts && ./run_github_trending.sh
```

### 输出内容

运行后会生成：

1. **每日数据** - `Daily/GitHub-Trending/YYYY-MM-DD.md`
2. **信号检测** - `Daily/GitHub-Trending/signals/YYYY-MM-DD.md`（如有）
3. **写作素材** - `Daily/GitHub-Trending/materials/*.md`（如有信号）
4. **Twitter 草稿** - `Daily/Twitter-Drafts/YYYY-MM-DD.md`
5. **周度报告** - `Daily/GitHub-Trending/reports/weekly-*.md`（周末）

---

## 工作流程

```
GitHub Trending → 数据采集 → SQLite + Markdown
                      ↓
                 信号检测器
                      ↓
         ┌────────────┼────────────┐
         ↓            ↓            ↓
    写作素材    Twitter 简报   趋势报告
```

---

## 信号类型

| 信号 | 触发条件 | 用途 |
|------|---------|------|
| 🔥 **持续热门** | 连续 3+ 天在榜单 | 长期跟踪项目 |
| 🚀 **爆发增长** | 单日增长 > 1000 | 发现新兴项目 |
| 📊 **领域集中** | 同领域占比 > 30% | 趋势洞察 |

---

## 配置参数

编辑 `Skills/scripts/signal_detector.py`:

```python
SIGNAL_THRESHOLDS = {
    "sustained_days": 3,       # 持续热门天数
    "burst_growth": 1000,      # 爆发增长阈值
    "domain_concentration": 0.3  # 领域集中度
}
```

---

## Obsidian 集成

### 自动 Wikilinks

系统会自动创建以下链接：

- 信号 → 每日数据
- 素材 → 信号 + 每日数据
- 相关项目之间的链接

### 标签系统

所有笔记自动添加标签：

- `#trending` - 所有 trending 相关笔记
- `#signal` - 信号笔记
- `#material` - 写作素材
- `#report` - 趋势报告
- `#twitter` - Twitter 草稿

### 查询示例

在 Obsidian 中使用 Dataview 查询：

```dataview
TABLE signal_type, repo
FROM #signal
WHERE created >= date(today) - dur(7 days)
SORT created DESC
```

---

## 内容创作流程

### 1. 发现信号

系统自动检测信号，保存到 `signals/` 目录。

### 2. 查看素材

系统自动为信号生成写作素材，包含：
- 历史数据表格
- 可用写作角度
- 相关素材链接

### 3. 选择内容

在 `Twitter-Drafts/` 中选择合适的推文模板。

### 4. 发布内容

复制到 Twitter/博客平台发布。

---

## 数据查询

### 使用 SQLite

```bash
sqlite3 ~/.github-trending/trending.db

# 查询某个项目的历史
SELECT snapshot_date, rank, stars_today
FROM daily_snapshots
WHERE repo_id = (SELECT id FROM repos WHERE repo_path = 'anomalyco/opencode')
ORDER BY snapshot_date DESC;
```

### Python 脚本

```python
from github_trending_db import get_repo_history

history = get_repo_history('anomalyco/opencode', days=30)
```

---

## 故障排除

### 数据库锁定

如果遇到数据库锁定错误：

```bash
# 检查进程
lsof ~/.github-trending/trending.db

# 结束进程
kill -9 <PID>
```

### 重复抓取

同一天的数据会自动去重（基于 snapshot_date + repo_id）。

### 信号未检测

确保数据库中有足够的历史数据（至少 3 天用于持续热门检测）。

---

## 扩展开发

### 添加新信号类型

在 `signal_detector.py` 中添加新的检测函数：

```python
def detect_your_signal(date: datetime) -> List[Dict]:
    # 实现检测逻辑
    return signals
```

### 添加新输出格式

创建新的脚本并在 `github_trending_workflow.py` 中调用。

---

## 相关资源

- [[Skills/Skills Mastery]] - 技能总览
- [[Superpowers]] - 工作流方法论
- [[CLAUDE.md]] - 项目指南

---

#github #trending #automation #workflow
