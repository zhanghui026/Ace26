---
aliases: [AI Coding Tools Comparison]
tags: [learning, ampcode, claude-code, comparison, productivity]
created: 2026-02-06
status: active
updated: 2026-02-06
---

# Claude Code vs Ampcode - 工具对比与协作策略

> 理解两个工具的定位差异，建立互补的 AI 协作工作流

---

## 核心定位差异

### Claude Code
**定位**：智能项目助手，专注于长期理解和规划

```
🧠 Claude Code = "项目建筑师"
- 深度理解项目架构
- 长期规划和设计
- 探索性任务
- 与用户深度对话
```

**特点**：
- 超长上下文（自动摘要）
- 与 Obsidian 深度集成
- 丰富的 skills 系统
- 适合探索和学习

### Ampcode
**定位**：高效执行引擎，专注于快速实现

```
⚡ Ampcode = "高效执行者"
- 快速任务执行
- 多模型架构（Smart/Rush/Deep）
- Thread 系统和版本控制
- 并行处理能力
```

**特点**：
- 多种工作模式（速度/成本可调）
- Subagents 并行处理
- Librarian 跨仓库学习
- 编辑器深度集成

---

## 功能对比矩阵

| 功能维度 | Claude Code | Ampcode | 推荐使用 |
|---------|-------------|---------|---------|
| **项目规划** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | Claude Code |
| **快速执行** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Ampcode |
| **代码审查** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Claude Code |
| **重构** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | 看场景 |
| **Bug 修复** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Ampcode (Rush) |
| **并行任务** | ⭐⭐ | ⭐⭐⭐⭐⭐ | Ampcode |
| **架构设计** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ (Deep) | Claude Code |
| **学习探索** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ (Librarian) | Claude Code |
| **文档生成** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | Claude Code |
| **终端集成** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Ampcode |
| **编辑器集成** | ⭐⭐ | ⭐⭐⭐⭐⭐ | Ampcode |
| **知识管理** | ⭐⭐⭐⭐⭐ | ⭐⭐ | Claude Code |

---

## 使用场景决策树

```
开始任务
    │
    ├─ 需要深度理解项目？
    │   └─ 是 → Claude Code
    │
    ├─ 任务明确且可拆分？
    │   └─ 是 → Ampcode
    │
    ├─ 需要并行处理多个独立任务？
    │   └─ 是 → Ampcode (Subagents)
    │
    ├─ 需要跨仓库学习代码模式？
    │   └─ 是 → Ampcode (Librarian)
    │
    ├─ 需要生成文档或分析架构？
    │   └─ 是 → Claude Code
    │
    ├─ 快速修复 bug？
    │   └─ 是 → Ampcode (Rush)
    │
    ├─ 复杂的架构决策？
    │   └─ 是 → Claude Code 或 Ampcode (Deep)
    │
    └─ 编写新功能（从零开始）？
        └─ Claude Code 规划 → Ampcode 实现
```

---

## 典型工作流场景

### 场景 1：新功能开发

**阶段划分**：

```
1. 规划（Claude Code）
   ├─ 理解需求
   ├─ 探索现有代码
   ├─ 设计架构
   └─ 编写实现计划

2. 实现（Ampcode）
   ├─ 创建 AGENTS.md
   ├─ 使用 Smart/Rush 模式实现
   ├─ 并行处理模块（Subagents）
   └─ 保存 threads

3. 审查（Claude Code）
   ├─ 代码审查
   ├─ 重构建议
   ├─ 文档生成
   └─ 集成到知识库
```

**示例**：为 GitHub Trending 项目添加缓存功能

```bash
# Step 1: 规划（Claude Code）
claude
> 分析 github_trending.py 的架构
> 设计缓存层的实现方案
> 考虑：Redis vs file-based vs in-memory
> 输出：实现计划文档

# Step 2: 实现（Ampcode）
cd ~/2026/Skills/scripts
amp
> 基于计划实现 Redis 缓存层
> 创建 cache.py 模块
> 修改 github_trending.py 集成缓存
> 编写测试

# Step 3: 审查（Claude Code）
claude
> 审查刚才的代码变更
> 检查错误处理和边界情况
> 生成 API 文档
> 更新 Learning/ 笔记
```

### 场景 2：Bug 修复

**快速修复流程**：

```bash
# 直接使用 Ampcode (Rush 模式)
amp
> @github_trending.py 修复解析错误
> 当 repo 没有 language 时崩溃
> 添加防御性检查

# 验证
> 运行测试确认修复
> 保存 thread: bugfix-parsing-null-language
```

**复杂 Bug 分析**：

```bash
# 使用 Claude Code 深度分析
claude
> 分析这个间歇性失败的 bug
> 需要追踪数据流和状态变化
> 给出可能的根因和修复方案

# 然后用 Ampcode 实现修复
```

### 场景 3：大型重构

**协作模式**：

```bash
# 1. Claude Code: 分析和规划
claude
> 分析项目的技术债务
> 设计重构策略
> 拆分为独立的子任务
> 输出：重构计划（refactor-plan.md）

# 2. Ampcode: 并行执行
amp
> 使用 4 个 subagents 执行重构计划：
> - Subagent 1: 重构模块 A
> - Subagent 2: 重构模块 B
> - Subagent 3: 重构模块 C
> - Subagent 4: 更新测试

# 3. Claude Code: 验证和文档
claude
> 审查重构结果
> 确保一致性
> 更新架构文档
```

### 场景 4：学习新技术

**学习工作流**：

```bash
# 1. Ampcode: 跨仓库学习
amp
> 使用 Librarian 搜索 GitHub
> "Rust error handling best practices"
> 仓库：tokio, actix-web, serde

# 2. Claude Code: 深度理解和应用
claude
> 基于 Ampcode 找到的最佳实践
> 解释 Result<T, E> 的使用模式
> 创建学习笔记：Learning/rust-error-handling.md
> 应用到我的项目
```

---

## 协作工作流模式

### 模式 1：规划-执行-审查循环

```
┌─────────────┐
│ Claude Code │ ─┐
│   规划      │  │
└─────────────┘  │
                 │
       ┌─────────▼────────┐
       │   创建计划文档    │
       │   + AGENTS.md    │
       └─────────┬────────┘
                 │
┌─────────────┐  │
│  Ampcode    │ ◄┘
│   执行      │
└─────────────┘
       │
       │ (保存 threads)
       │
┌─────────────┐
│ Claude Code │
│   审查      │
└─────────────┘
```

### 模式 2：并行探索-汇总

```
┌─────────────┐
│ Claude Code │
│ 定义任务    │
└──┬───┬───┬──┘
   │   │   │
   ▼   ▼   ▼
┌──────────────────────┐
│  Ampcode Subagents   │
│  ├─ 探索方案 A      │
│  ├─ 探索方案 B      │
│  └─ 探索方案 C      │
└──────┬───────────────┘
       │
       ▼
┌─────────────┐
│ Claude Code │
│ 分析对比    │
│ 做出决策    │
└─────────────┘
```

### 模式 3：迭代式开发

```
迭代 N:
  ├─ Claude Code: 设计迭代目标
  ├─ Ampcode: 快速实现
  ├─ 本地测试
  ├─ Claude Code: 收集反馈
  └─ 循环

迭代 N+1:
  └─ 继续...
```

---

## 工具配置协同

### 共享 AGENTS.md

两个工具都可以读取 AGENTS.md：

```markdown
# 项目根目录 AGENTS.md

## For Claude Code
- 详细的项目背景和目标
- 长期的设计决策
- 架构图和文档链接

## For Ampcode
- 构建和测试命令
- 代码风格规范
- 常用工具和脚本

## Shared
- 项目结构说明
- 关键文件索引
- 依赖关系
```

### 工作空间设置

```json
// .vscode/settings.json
{
  "claude-code.projectContext": ".claude/PROJECT.md",
  "ampcode.agentsConfig": "./AGENTS.md",

  // 共享配置
  "editor.formatOnSave": true,
  "editor.rulers": [100],

  // Claude Code 特定
  "claude-code.enableSkills": true,

  // Ampcode 特定
  "ampcode.defaultMode": "rush"
}
```

---

## 成本优化策略

### Claude Code
- **免费层**：充分利用免费额度
- **长对话**：适合深度探索和规划
- **知识积累**：生成的文档和笔记可复用

### Ampcode
- **免费层**：每天 $10 grant
- **模式选择**：
  - Rush 模式：简单任务（最便宜）
  - Smart 模式：复杂任务
  - Deep 模式：关键决策（最贵，谨慎使用）
- **Subagents**：虽然并发成本高，但节省时间
- **Thread 复用**：保存有价值的 threads，减少重复对话

### 成本效益对比

| 任务类型 | Claude Code 成本 | Ampcode 成本 | 推荐 |
|---------|----------------|--------------|------|
| 探索性分析 | 低（长对话） | 中（Smart 模式） | Claude Code |
| 快速修复 | 中 | 低（Rush 模式） | Ampcode Rush |
| 并行任务 | 高（串行） | 中（并行但短） | Ampcode |
| 文档生成 | 低 | 中 | Claude Code |
| 深度设计 | 中 | 高（Deep 模式） | Claude Code |

---

## 最佳实践总结

### Claude Code 最佳实践

✅ **适合**：
- 项目初始化和规划
- 复杂的代码审查
- 生成文档和学习笔记
- 探索性重构
- 知识管理（与 Obsidian 集成）

❌ **不适合**：
- 简单的 bug 修复（太慢）
- 需要并行处理的任务
- 快速迭代的小改动

### Ampcode 最佳实践

✅ **适合**：
- 明确的实现任务
- 快速 bug 修复（Rush 模式）
- 批量代码转换（Subagents）
- 终端驱动的工作流
- 跨仓库学习（Librarian）

❌ **不适合**：
- 需要深度理解项目背景
- 长期的规划和设计
- 知识管理和文档组织
- 需要大量上下文的任务

---

## 个人工作流建议

### 日常开发流程

```
早晨（规划）:
├─ Claude Code: 回顾昨日进展
├─ Claude Code: 规划今日任务
└─ 输出: Daily/YYYY-MM-DD.md 工作清单

白天（执行）:
├─ Ampcode: 快速修复和小改动（Rush）
├─ Ampcode: 实现功能（Smart + Subagents）
└─ 保存重要的 threads

晚上（总结）:
├─ Claude Code: 审查今日代码
├─ Claude Code: 更新文档和笔记
└─ 输出: 更新 Learning/ 和 Projects/
```

### 周度流程

```
周一（计划）:
└─ Claude Code: 制定本周目标和任务分解

周二-周五（执行）:
└─ Ampcode: 主要实现工作

周五（回顾）:
├─ Claude Code: 周度回顾
├─ Claude Code: 更新项目文档
└─ Claude Code: 规划下周
```

---

## 快速参考卡片

### 什么时候用 Claude Code？

```
🧠 需要"思考"时用 Claude Code:
- "帮我设计这个功能的架构"
- "分析这段代码的问题"
- "给我解释这个概念"
- "生成项目文档"
- "审查我的代码"
```

### 什么时候用 Ampcode？

```
⚡ 需要"行动"时用 Ampcode:
- "修复这个 bug"（Rush）
- "重构这些文件"（Subagents）
- "转换代码格式"（Rush）
- "实现这个功能"（Smart）
- "学习其他项目的实现"（Librarian）
```

---

## Related Notes

- [[ampcode-learning-plan]] - Ampcode 学习路线
- [[Learning/obra-superpowers]] - Claude Code Superpowers
- [[Learning/Vibe-Coding-Workflow]] - AI 协作工作流

---

*Back to [[Learning/README]]*
