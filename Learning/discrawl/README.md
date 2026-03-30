# discrawl 学习笔记

> 本地优先的 Discord 公会爬虫，Bot Token 驱动，数据镜像到 SQLite，支持离线全文搜索与分析。

**源码位置：** `~/workspace/github/discrawl`

## 项目概况

| 项 | 值 |
|---|---|
| 语言 | Go 1.26.1 |
| 代码量 | ~9,800 行（26 生产 + 15 测试） |
| 数据库 | SQLite (modernc.org/sqlite, 纯 Go) |
| Discord 库 | discordgo v0.29.0 |
| 构建 | CGO_ENABLED=0, GoReleaser 跨平台 |
| 测试覆盖 | ≥ 80%（CI 强制） |

## 架构分层

```
cmd/discrawl/main.go        程序入口
internal/cli/                CLI 命令层（init/sync/tail/search/sql 等）
internal/config/             TOML 配置加载与 Token 解析
internal/discord/            Discord API 薄封装（REST + Gateway）
internal/syncer/             同步编排（历史/增量/修复/实时尾随）
internal/store/              SQLite 存储层（DDL/读写/FTS5/mention）
```

## 学习路线

### 第一阶段：理解骨架
- [ ] 读 `cmd/discrawl/main.go` → `cli.Run()` 入口
- [ ] 读 `internal/cli/cli.go` — 命令分发模式
- [ ] 读 `internal/config/config.go` — TOML 配置结构
- [ ] 读 `SPEC.md` — 技术规格文档

### 第二阶段：存储层
- [ ] 读 `internal/store/store.go` — SQLite 初始化与 Schema 迁移
- [ ] 读 `internal/store/write.go` — Upsert 操作
- [ ] 读 `internal/store/query.go` — FTS5 搜索实现
- [ ] 读 `internal/store/messages.go` — 消息查询与阻塞同步
- [ ] 读 `internal/store/mentions.go` — 结构化提及查询
- [ ] 练习：用 `sqlite3` 打开 `.discrawl/discrawl.db` 观察表结构

### 第三阶段：同步引擎
- [ ] 读 `internal/syncer/syncer.go` — 同步主流程
- [ ] 读 `internal/syncer/message_sync.go` — 并发 Worker 池
- [ ] 读 `internal/syncer/tail.go` — Gateway 实时尾随 + 修复循环
- [ ] 读 `internal/syncer/errors.go` — 错误分类与重试策略
- [ ] 读 `internal/syncer/enrichment.go` — 内容规范化

### 第四阶段：Discord 客户端
- [ ] 读 `internal/discord/client.go` — API 封装与超时管理
- [ ] 了解 discordgo 库的 Session/Event 模型

### 第五阶段：测试与 CI
- [ ] 读测试文件，学习 table-driven test 和 mock 模式
- [ ] 读 `.github/workflows/ci.yml` — lint → test → vulncheck → gitleaks
- [ ] 读 `.golangci.yml` — linter 配置选择

## 核心设计模式

### 1. 单写者 SQLite
`MaxOpenConns=1` 强制串行写入，WAL 模式允许并发读取。纯 Go 驱动下避免锁竞争的最佳实践。

### 2. 追加事件日志
`messages` 表存当前状态，`message_events` 表存完整事件流。兼顾查询效率与审计追溯。

### 3. 可恢复同步
通过消息 ID 游标记录进度，中断后从断点继续，无需重新拉取。

### 4. 修复循环
每 6 小时定期同步，捕获实时尾随遗漏的事件，保证最终一致性。

### 5. 内容规范化
将消息文本、附件名、Embed 标题/描述、投票问题聚合为可搜索内容，FTS5 索引。

### 6. 错误域分类
CLI 退出码语义化：2=用法错误, 3=配置错误, 4=认证错误, 5=数据库错误。

## 目录结构

```
discrawl/
├── README.md         ← 本文件（学习总览）
├── notes/            ← 阅读源码时的笔记
├── exercises/        ← 动手练习（小实验、代码片段）
└── snippets/         ← 值得收藏的代码片段
```
