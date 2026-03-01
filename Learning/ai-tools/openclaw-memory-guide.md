---
aliases: [OpenClaw Memory 终极指南]
tags: [skill, learning, ai-agent, memory-system, openclaw]
skill: openclaw-memory
category: ai-agent
status: learning
source: community
learned: 2026-02-23
updated: 2026-02-23
---

# OpenClaw Memory 终极指南

> [!info] 来源
> - 原文推文：[李韭二 @lijiuer92 - OpenClaw Memory终极指南](https://x.com/lijiuer92/status/2025678747509391664)
> - 官方文档：[OpenClaw Memory Concepts](https://docs.openclaw.ai/concepts/memory)
> - 研究教程：[OpenClaw Agent 记忆系统研究教程 - 博客园](https://www.cnblogs.com/gyc567/p/19559062)

---

## 一、核心架构

OpenClaw 的记忆系统以 **纯 Markdown 文件作为唯一真相来源**（source of truth），模型只保留写入磁盘的内容。

### 两层文件结构

| 层级 | 文件 | 用途 | 特点 |
|------|------|------|------|
| 长期记忆 | `MEMORY.md` | 用户偏好、项目规范、重要决策 | 精心维护，持久不衰减 |
| 短期记忆 | `memory/YYYY-MM-DD.md` | 每日工作笔记、会议要点 | Append-only，会话启动时加载 |

文件默认存储在 `~/.openclaw/workspace`。

### 核心工具

系统提供两个 Agent 级工具：
- **`memory_search`**：语义搜索，返回相关文本片段
- **`memory_get`**：精确读取指定文件位置的内容

---

## 二、向量搜索体系

### Provider 自动选择优先级

1. **本地模型**（如配置路径存在）
2. **OpenAI**（如 API Key 可用）
3. **Gemini → Voyage → Mistral**（按顺序）

### 混合搜索（BM25 + Vector）

结合语义相似度与关键词匹配：

- **向量搜索**：处理语义理解（"Mac Studio gateway" ≈ "运行网关的机器"）
- **BM25 全文检索**：擅长精确匹配（ID、环境变量、代码符号）

```
finalScore = vectorWeight × vectorScore + textWeight × textScore
```

默认权重：向量 70% + BM25 30%。

### MMR 重排序（多样性）

Maximal Marginal Relevance 减少冗余：

```
λ × relevance − (1−λ) × max_similarity_to_selected
```

默认 `lambda=0.7`，偏向相关性。

### 时间衰减（新鲜度加权）

对记忆施加指数衰减：

```
decayedScore = score × e^(−λ × ageInDays)
```

| 时间 | 衰减后得分 |
|------|-----------|
| 今天 | 100% |
| 7 天前 | 84% |
| 30 天前 | 50% |
| 180 天前 | 1.6% |

> [!important] Evergreen 文件（`MEMORY.md` 和非日期文件）永不衰减。

---

## 三、QMD 后端（实验性）

QMD 是 BM25 + 向量 + 重排序的本地搜索侧车：

- 配置：`memory.backend = "qmd"`
- 完全本地运行（Bun + GGUF 模型自动下载）
- 支持 macOS/Linux（Windows 需 WSL2）
- 支持三种搜索模式：`search`、`vsearch`、`query`
- 整合会话记录、自定义集合

---

## 四、自动记忆保存机制

### Context Compaction 前的记忆刷新

当上下文接近限制时，OpenClaw 会触发一个"静默 Agent 回合"，提醒模型保存重要记忆：

- 在可配置的软阈值时触发
- 用户通常看不到这个过程（返回 `NO_REPLY`）
- 仅在工作区可写时运行

关键配置：`reserveTokensFloor`、`softThresholdTokens`

---

## 五、高级配置

### Embedding 缓存

避免重新嵌入未变更的文本：

```json5
memorySearch: {
  cache: {
    enabled: true,
    maxEntries: 50000
  }
}
```

### 扩展搜索路径

将外部目录纳入记忆搜索范围：

```json5
memorySearch: {
  extraPaths: ["../team-docs", "/srv/shared-notes/overview.md"]
}
```

### 会话记忆搜索（实验性）

索引历史会话记录：

```json5
memorySearch: {
  experimental: { sessionMemory: true },
  sources: ["memory", "sessions"]
}
```

### 完整推荐配置

```json5
agents: {
  defaults: {
    compaction: {
      memoryFlush: {
        enabled: true,
        softThresholdTokens: 4000
      }
    },
    memorySearch: {
      provider: "openai",
      model: "text-embedding-3-small",
      query: {
        hybrid: {
          enabled: true,
          mmr: { enabled: true, lambda: 0.7 },
          temporalDecay: { enabled: true, halfLifeDays: 30 }
        }
      },
      cache: { enabled: true, maxEntries: 50000 },
      remote: { batch: { enabled: true, concurrency: 2 } }
    }
  }
}
```

---

## 六、最佳实践

1. **长期记忆精简维护**：只存决策、偏好和持久事实
2. **短期日志自由记录**：每日笔记可以放心写
3. **自然语言搜索**：用口语化的描述而非关键词
4. **隐私优先**：选择本地嵌入模型避免数据外传
5. **定期维护索引**：保持搜索性能

---

## 七、与 Claude Code Memory 的对比

| 特性 | OpenClaw | Claude Code |
|------|----------|-------------|
| 存储格式 | Markdown 文件 | Markdown 文件 |
| 长期记忆 | `MEMORY.md` | `MEMORY.md` |
| 向量搜索 | 支持（多 Provider） | 不支持 |
| 时间衰减 | 支持 | 不支持 |
| 混合搜索 | BM25 + Vector | 无 |
| 会话记忆 | 实验性支持 | 不支持 |
| 自动刷新 | Compaction 前触发 | Compaction 前触发 |

> [!tip] 启发
> OpenClaw 的向量搜索和时间衰减机制值得关注，未来 Claude Code 可能也会引入类似功能。当前 Claude Code 的 auto-memory 更简单但足够实用。

---

## 参考链接

- [原文推文 - @lijiuer92](https://x.com/lijiuer92/status/2025678747509391664)
- [OpenClaw Memory 官方文档](https://docs.openclaw.ai/concepts/memory)
- [OpenClaw Agent 记忆系统研究教程](https://www.cnblogs.com/gyc567/p/19559062)
- [OpenClaw Memory 修复指南](https://blog.dailydoseofds.com/p/openclaws-memory-is-broken-heres)
- [OpenClaw CLI Memory 文档](https://fossies.org/linux/openclaw/docs/zh-CN/cli/memory.md)
- [Mem0 + OpenClaw 集成](https://mem0.ai/blog/add-persistent-memory-openclaw)
- [OpenClaw Memory 深度配置](https://deepwiki.com/openclaw/openclaw/7.1-memory-configuration)
