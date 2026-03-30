# GitHub Trending 增强系统 - 实施计划

**目标**: 从简单的数据记录转变为有价值的趋势洞察和内容创作系统

**架构**: 三层设计（采集层 → 分析层 → 输出层）

**技术栈**: Python + SQLite + Obsidian Markdown

---

## Task 1: 数据层改造 - 引入 SQLite 持久化

**文件**: `Skills/scripts/github_trending_db.py`
**步骤**:
1. 创建 SQLite schema（repos, daily_snapshots, signals）
2. 修改现有脚本，同时写入 Markdown 和数据库
3. 添加数据去重逻辑（避免重复抓取同一天）

**预期输出**: 数据库文件 `~/.github-trending/trending.db`

---

## Task 2: 信号检测器

**文件**: `Skills/scripts/signal_detector.py`
**步骤**:
1. 实现持续热门检测（查询 N 天连续记录）
2. 实现爆发增长检测（单日增长 > 阈值）
3. 实现领域集中检测（同标签占比统计）
4. 生成信号 Markdown 文件

**预期输出**: `Daily/GitHub-Trending/signals/YYYY-MM-DD.md`

---

## Task 3: 写作素材生成器

**文件**: `Skills/scripts/material_generator.py`
**步骤**:
1. 读取信号数据
2. 查询历史数据（历史排名、增长趋势）
3. 生成结构化素材笔记（带 YAML frontmatter）
4. 自动创建 wikilink 到相关素材

**预期输出**: `Daily/GitHub-Trending/materials/repo-name-YYYY-MM-DD.md`

---

## Task 4: Twitter 简报生成器

**文件**: `Skills/scripts/twitter_brief.py`
**步骤**:
1. 读取当日 trending 数据
2. 生成 280 字以内的简报
3. 可选：自动调用 Twitter API 发布
4. 或：保存到 `Daily/Twitter-Drafts/` 供手动发布

**预期输出**: `Daily/Twitter-Drafts/YYYY-MM-DD.md`

---

## Task 5: 趋势回顾报告（周/月）

**文件**: `Skills/scripts/trend_report.py`
**步骤**:
1. 查询时间范围内的数据
2. 聚合统计（热门项目、语言分布、新兴标签）
3. 生成回顾报告 Markdown
4. 可选：触发写作素材生成

**预期输出**: `Daily/GitHub-Trending/reports/weekly-YYYY-WNN.md`

---

## Task 6: 主工作流编排

**文件**: `Skills/scripts/run_github_trending.sh`
**步骤**:
1. 抓取 trending 数据
2. 运行信号检测
3. 如有信号 → 生成素材
4. 生成 Twitter 简报
5. 更新 launchd 定时任务

**预期输出**: 一键运行的完整流程

---

## Task 7: Obsidian 集成

**文件**: `Learning/GitHub-Trending-Workflow.md`
**步骤**:
1. 创建工作流说明文档
2. 创建 MOC（素材索引页）
3. 更新 CLAUDE.md 添加新命令

**预期输出**: 可搜索的素材知识库

---

## 实施优先级

| 优先级 | 任务 | 理由 |
|-------|------|------|
| P0 | Task 1 + Task 6 | 基础设施，现有功能不中断 |
| P1 | Task 2 | 核心价值：自动发现趋势 |
| P1 | Task 3 | 核心价值：为写作提供素材 |
| P2 | Task 4 | 内容输出：Twitter 自动化 |
| P2 | Task 5 | 内容输出：周期性回顾 |
| P3 | Task 7 | 文档和知识沉淀 |

---

## 配置参数

```python
# config.py
SIGNAL_THRESHOLDS = {
    "sustained_days": 3,      # 持续热门天数
    "burst_growth": 1000,     # 爆发增长阈值
    "domain_concentration": 0.3  # 领域集中度
}

TWITTER_CONFIG = {
    "max_length": 280,
    "auto_post": False,       # 是否自动发布
}

DATABASE_PATH = Path.home() / ".github-trending" / "trending.db"
```

---

## 风险与缓解

| 风险 | 缓解措施 |
|------|---------|
| GitHub 反爬虫 | 添加随机延迟，使用 Session |
| 数据库锁 | 使用 SQLite WAL 模式 |
| 误报信号 | 可调整阈值，支持手动标记 |
| Twitter API 限制 | 先生成草稿，手动发布 |

---

**下一步**: 从 Task 1 开始，引入 SQLite 持久化
