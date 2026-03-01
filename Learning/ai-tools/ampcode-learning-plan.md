---
aliases: [Ampcode Master Plan]
tags: [learning, ampcode, coding-agent, productivity]
created: 2026-02-06
status: learning
updated: 2026-02-06
---

# Ampcode Learning Plan

> 通过实践掌握 Ampcode - 为终端和编辑器设计的前沿编码代理

---

## 学习目标

**核心目标**：
- 掌握 ampcode 的核心工作流程，能够高效地用它完成日常开发任务
- 理解多模型架构和不同模式的使用场景
- 建立与 Claude Code 互补的工具链，形成更强大的 AI 协作系统
- 通过实践项目深化理解，而非仅停留在理论层面

**可衡量的成果**：
- [ ] 完成所有阶段的实践任务
- [ ] 在真实项目中至少使用 ampcode 完成 5 个不同类型的任务
- [ ] 创建至少 2 个自定义 AGENTS.md 配置文件
- [ ] 建立 ampcode + Claude Code 的协作工作流
- [ ] 撰写个人使用最佳实践总结

---

## 学习路径

### 📍 阶段 1：基础掌握（1-2天）

**目标**：能够独立使用 ampcode 完成基本的编码任务

#### 理论学习
- [ ] 阅读官方 manual 的核心章节
- [ ] 理解 ampcode vs Claude Code 的定位差异
- [ ] 了解 Smart/Rush/Deep 三种模式的使用场景

#### 实践任务
1. **安装与配置**
   - [x] 安装 ampcode CLI 工具
   - [ ] 配置基本设置（主题、快捷键）
   - [ ] 设置 VSCode/Cursor/Neovim 编辑器集成
   - [ ] 验证 `amp` 命令可以正常运行

2. **第一个交互**
   - [ ] 启动交互式会话：`amp`
   - [ ] 尝试简单任务："列出当前目录的文件并解释项目结构"
   - [ ] 观察 ampcode 如何使用工具（ls, cat, etc）
   - [ ] 保存你的第一个 thread

3. **基础命令练习**
   ```bash
   # 交互模式
   amp

   # 执行单次任务
   amp -x "fix all TypeScript errors in src/"

   # 使用 @mention 引用文件
   amp
   > @src/main.ts 解释这个文件的主要功能

   # 切换模式
   Ctrl+S  # Smart/Rush/Deep 切换
   ```

4. **实战练习 1：Bug 修复**
   - [ ] 在你的某个项目中找一个小 bug
   - [ ] 用 ampcode 诊断并修复
   - [ ] 对比与 Claude Code 的体验差异
   - [ ] 记录：什么场景下 ampcode 更好？

5. **实战练习 2：代码重构**
   - [ ] 选择一个需要重构的文件（比如提取函数、改进命名）
   - [ ] 用 Rush 模式快速重构
   - [ ] 验证测试仍然通过

**学习产出**：
- [ ] 完成 [[ampcode-basic-usage]] skill card
- [ ] 保存至少 3 个有代表性的 threads
- [ ] 在 Daily 笔记中记录使用心得

---

### 📍 阶段 2：工作流集成（3-5天）

**目标**：将 ampcode 集成到日常开发流程，与现有工具形成互补

#### 理论学习
- [ ] 深入理解 Thread 系统的价值
- [ ] 学习 AGENTS.md 配置最佳实践
- [ ] 研究 Handoff 工作流的使用场景

#### 实践任务

1. **Thread 系统实践**
   - [ ] 为 GitHub Trending 项目创建 thread："优化 github_trending.py 的错误处理"
   - [ ] 保存 thread 并给它命名
   - [ ] 在新会话中引用这个 thread：`@@thread-id`
   - [ ] 实践 Handoff：将大任务拆分为多个 focused threads

2. **创建 AGENTS.md 配置**

   **任务 2.1：为 Skills/ 目录配置**
   - [ ] 在 `~/2026/Skills/` 创建 `AGENTS.md`
   - [ ] 定义 Python 项目的规范（pytest, black, mypy）
   - [ ] 指定测试命令：`./run_github_trending.sh`
   - [ ] 包含项目特定的上下文

   ```markdown
   # Skills/ Project Guidance

   This directory contains automation scripts for the AI OS Workspace.

   ## Build & Test

   ```bash
   cd ~/2026/Skills/scripts
   source venv/bin/activate
   python -m pytest tests/
   ./run_github_trending.sh  # Verify the main workflow
   ```

   ## Code Style

   - Use Black for formatting
   - Type hints required for all functions
   - Docstrings for public APIs

   ## File Structure

   @github_trending.py - Main script
   @github_trending_db.py - Database layer
   ```

   **任务 2.2：为 Projects/ 配置**
   - [ ] 为你的一个活跃项目创建 AGENTS.md
   - [ ] 定义构建、测试、部署命令
   - [ ] 使用 glob patterns 指定代码风格规则

3. **编辑器集成实践**

   如果使用 VSCode/Cursor：
   - [ ] 安装 ampcode 扩展
   - [ ] 尝试从编辑器直接调用 ampcode
   - [ ] 使用快捷键发送选中代码给 ampcode
   - [ ] 对比：编辑器中使用 vs 终端中使用

   如果使用 Neovim：
   - [ ] 配置 ampcode.nvim 插件
   - [ ] 设置快捷键映射
   - [ ] 实践在 vim buffer 中与 ampcode 交互

4. **模式选择实践**

   用同一个任务分别尝试三种模式：

   **任务**：为 `github_trending.py` 添加缓存功能

   - [ ] Smart 模式：让它自由发挥，观察决策过程
   - [ ] Rush 模式：给出明确指令，快速实现
   - [ ] Deep 模式：探索多种缓存方案（Redis, file-based, in-memory）

   记录：
   - 每种模式的响应时间
   - 代码质量差异
   - 成本差异
   - 适用场景

5. **实战项目：增强 GitHub Trending Workflow**

   用 ampcode 完成以下改进（选择 2-3 个）：
   - [ ] 添加数据可视化（生成趋势图）
   - [ ] 实现邮件通知功能
   - [ ] 添加命令行参数支持（自定义日期范围）
   - [ ] 集成 GitHub API 获取更详细的 repo 信息
   - [ ] 创建 Obsidian plugin 实时同步

   对于每个任务：
   1. 创建独立的 thread
   2. 让 ampcode 读取 AGENTS.md
   3. 实现功能
   4. 要求它生成测试
   5. 验证并保存 thread

**学习产出**：
- [ ] 完成 [[ampcode-thread-system]] skill card
- [ ] 完成 [[ampcode-agents-config]] skill card
- [ ] 至少 2 个真实项目的 AGENTS.md 配置
- [ ] 一个完整的实战项目改进

---

### 📍 阶段 3：高级特性（1周）

**目标**：掌握 ampcode 的高级功能，能够处理复杂的多步骤任务

#### 理论学习
- [ ] 研究 Subagents 并行处理机制
- [ ] 理解 Oracle（GPT-5.2）的使用场景
- [ ] 学习 MCP 工具扩展系统
- [ ] 探索 Librarian 跨仓库搜索

#### 实践任务

1. **Subagents 并行任务**

   **场景**：重构多个相似文件

   ```bash
   amp
   > 使用 3 个 subagents 将 Skills/scripts/ 下的所有 Python 文件
   > 转换为使用 pathlib 而非 os.path
   ```

   观察：
   - [ ] Subagents 如何分配任务
   - [ ] 并行执行的效率提升
   - [ ] 如何处理冲突

   练习：
   - [ ] 批量更新多个 markdown 文件的 frontmatter
   - [ ] 同时为多个项目生成 README
   - [ ] 并行运行多个测试套件

2. **Oracle 深度分析**

   **任务**：架构设计决策

   ```bash
   amp
   > 使用 Oracle 分析：我的 AI OS Workspace 应该如何扩展？
   > 考虑：
   > 1. 增加财务数据自动化（股票、基金、账单）
   > 2. 健康数据追踪（Apple Health, 饮食记录）
   > 3. 社交媒体内容管理（Twitter, GitHub 动态）
   >
   > 给出技术方案对比和推荐架构
   ```

   练习：
   - [ ] 用 Oracle 进行代码架构审查
   - [ ] 用 Oracle 生成技术方案设计文档
   - [ ] 对比 Oracle vs Smart 模式的深度差异

3. **MCP 工具集成**

   **创建自定义工具**：

   - [ ] 学习 MCP 协议基础
   - [ ] 创建一个 MCP server：`obsidian-tools`
     - 功能：从 ampcode 直接操作 Obsidian vault
     - 命令：创建笔记、更新 frontmatter、搜索笔记
   - [ ] 配置到 `~/.config/amp/settings.json`
   - [ ] 在 ampcode 中测试使用

   ```json
   {
     "amp.mcpServers": {
       "obsidian-tools": {
         "command": "node",
         "args": ["/path/to/obsidian-mcp-server.js"],
         "env": {
           "OBSIDIAN_VAULT": "/Users/zhanghui/2026"
         }
       }
     }
   }
   ```

4. **Librarian 跨仓库搜索**

   **场景**：学习开源项目最佳实践

   ```bash
   amp
   > 使用 Librarian 在 GitHub 上搜索：
   > "如何实现 Python CLI 工具的优雅错误处理"
   >
   > 限定仓库：rich, click, typer
   >
   > 提取最佳实践并应用到我的 github_trending.py
   ```

   练习：
   - [ ] 搜索 React hooks 最佳实践
   - [ ] 研究 Rust error handling patterns
   - [ ] 学习 Obsidian plugin 开发技巧

5. **复杂多步骤项目**

   **实战：构建一个 Dashboard Generator**

   需求：
   - 读取 Obsidian vault 的统计数据
   - 生成 HTML dashboard（展示笔记数量、标签分布、最近活动）
   - 每日自动更新
   - 支持多种主题

   用 ampcode 完成：
   1. [ ] 架构设计（使用 Deep 模式）
   2. [ ] 数据收集脚本（Python）
   3. [ ] HTML/CSS 生成
   4. [ ] 自动化配置（launchd）
   5. [ ] 测试和文档
   6. [ ] 部署到本地服务器

   要求：
   - 全程使用 thread 系统记录过程
   - 创建专门的 AGENTS.md
   - 使用 Subagents 并行处理独立模块
   - 用 Oracle 进行关键设计决策

**学习产出**：
- [ ] 完成 [[ampcode-subagents]] skill card
- [ ] 完成 [[ampcode-mcp-tools]] skill card
- [ ] 一个自定义 MCP server
- [ ] 一个完整的多步骤项目（包含完整的 threads）

---

### 📍 阶段 4：生产实践与优化（持续）

**目标**：形成稳定的 ampcode 工作流，持续优化和积累经验

#### 日常集成

1. **建立 ampcode + Claude Code 工作流**

   **分工原则**：
   - **Claude Code**：
     - 项目初始化和规划
     - 长时间探索性任务
     - 需要大量上下文的重构
     - 与 Obsidian 深度集成的任务

   - **Ampcode**：
     - 快速 bug 修复（Rush 模式）
     - 并行任务处理（Subagents）
     - 跨仓库学习和参考（Librarian）
     - 深度架构设计（Deep + Oracle）

   **协作模式**：
   - [ ] 用 Claude Code 做项目规划和设计
   - [ ] 导出关键文件和需求到 AGENTS.md
   - [ ] 用 ampcode 执行实现（保存 threads）
   - [ ] 用 Claude Code 做代码审查和文档编写
   - [ ] 循环迭代

2. **建立个人 AGENTS.md 模板库**

   在 `~/2026/Templates/AGENTS/` 创建：
   - [ ] `AGENTS-python.md` - Python 项目通用配置
   - [ ] `AGENTS-typescript.md` - TypeScript/Node.js 项目
   - [ ] `AGENTS-rust.md` - Rust 项目
   - [ ] `AGENTS-obsidian.md` - Obsidian 相关项目

   每个模板包含：
   - 构建和测试命令
   - 代码风格指南
   - 常用文件路径
   - 项目特定约定

3. **Thread 管理策略**

   建立命名和归档规范：
   - [ ] 创建 thread 索引：`~/2026/Projects/ampcode-threads.md`
   - [ ] 按类型分类（bug-fix, feature, refactor, learning）
   - [ ] 标注关键 thread（可复用的模式）
   - [ ] 定期导出重要 threads 作为文档

   示例结构：
   ```markdown
   ## Bug Fixes
   - [thread-123] Fix GitHub Trending parsing error - 2026-02-08
   - [thread-145] Handle network timeout gracefully - 2026-02-10

   ## Features
   - [thread-156] Add caching to GitHub API - 2026-02-12
   - [thread-189] Dashboard generator project - 2026-02-15

   ## Learning
   - [thread-201] Study React Server Components - 2026-02-18
   ```

4. **性能和成本优化**

   - [ ] 分析你的 ampcode 使用统计（`amp.showCosts: true`）
   - [ ] 识别高成本场景，考虑切换模式
   - [ ] 建立 Rush 优先策略（明确任务用 Rush，复杂任务用 Smart）
   - [ ] 利用 $10 daily grant 最大化价值

#### 持续改进任务

1. **每周回顾**

   在你的 Daily 笔记中记录：
   - [ ] 本周用 ampcode 完成的任务清单
   - [ ] 哪些场景效率提升明显？
   - [ ] 遇到的问题和解决方案
   - [ ] 发现的新技巧或模式
   - [ ] 下周想尝试的高级功能

2. **月度项目**

   每月选择一个更大的项目，全程用 ampcode 完成：
   - 月度 1：构建一个新的自动化工具
   - 月度 2：重构一个老项目
   - 月度 3：学习一门新语言/框架（用 Librarian 学习）
   - 月度 4：贡献开源项目

3. **分享和文档化**

   - [ ] 撰写 `Learning/ampcode-best-practices.md`
   - [ ] 记录你的 Top 10 ampcode workflows
   - [ ] 整理 AGENTS.md 最佳配置
   - [ ] 分享经验（博客、Twitter、Reddit）

**学习产出**：
- [ ] 完成 [[ampcode-editor-integration]] skill card
- [ ] 个人 ampcode 最佳实践文档
- [ ] AGENTS.md 模板库
- [ ] Thread 管理系统
- [ ] 至少 3 个月的持续使用记录

---

## 学习资源

### 官方文档
- [Ampcode Manual](https://ampcode.com/manual) - 主要参考
- [Ampcode Changelog](https://ampcode.com/changelog) - 跟踪新功能
- [MCP Protocol Spec](https://modelcontextprotocol.io/) - 工具扩展

### 社区资源
- Reddit: r/ampcode（假设存在，需验证）
- Discord/Slack community（查找官方社区）
- GitHub discussions（如果有开源 integrations）

### 对比学习
- [[obra-superpowers]] - Claude Code 的 superpowers 插件
- [[Vibe-Coding-Workflow]] - 与 AI 协作的工作流
- [[Learning/nvim-commands]] - 编辑器集成参考

---

## 成功指标

### 技能掌握度检查表

**基础级（2 周内达成）**：
- [ ] 能够流畅使用 amp 命令完成日常任务
- [ ] 理解 Smart/Rush/Deep 的适用场景
- [ ] 创建了至少 3 个 AGENTS.md 配置文件
- [ ] 保存了至少 10 个有价值的 threads

**进阶级（1 个月内达成）**：
- [ ] 能够使用 Subagents 处理并行任务
- [ ] 掌握 Thread 系统的引用和 Handoff
- [ ] 完成了至少 1 个 MCP 工具集成
- [ ] 建立了 ampcode + Claude Code 协作流程

**高级级（3 个月内达成）**：
- [ ] 熟练使用 Oracle 进行深度分析
- [ ] 创建了自定义的 MCP servers
- [ ] 用 Librarian 跨仓库学习成为习惯
- [ ] 形成了个人的 ampcode 工作流体系

### 项目产出检查

- [ ] 至少 5 个用 ampcode 完成的真实项目
- [ ] 完整的 AGENTS.md 模板库
- [ ] 个人最佳实践文档
- [ ] Thread 管理和归档系统
- [ ] 可分享的 workflow 示例

---

## 常见陷阱

> [!warning] 避免这些错误

1. **过度依赖 Smart 模式**
   - Smart 模式成本高，适合复杂任务
   - 简单任务用 Rush 模式，明确、快速、便宜

2. **忽略 AGENTS.md**
   - AGENTS.md 是 ampcode 理解项目的关键
   - 投入时间写好配置，后续效率会大幅提升

3. **不保存 threads**
   - Threads 是宝贵的知识资产
   - 养成保存和命名的习惯

4. **孤立使用 ampcode**
   - ampcode 不是 Claude Code 的替代品，是互补工具
   - 根据任务特性选择合适的工具

5. **忽略编辑器集成**
   - 纯终端使用效率较低
   - 编辑器集成能显著提升体验

---

## 下一步行动

从今天开始：

1. [ ] 安装 ampcode（如果还没有）
2. [ ] 完成阶段 1 的第一个实践任务
3. [ ] 创建第一个 skill card：[[ampcode-basic-usage]]
4. [ ] 在今天的 Daily 笔记中记录学习进度

**本周目标**：
- [ ] 完成阶段 1 的所有任务
- [ ] 用 ampcode 完成至少 2 个真实的工作任务
- [ ] 保存至少 5 个 threads
- [ ] 开始创建第一个 AGENTS.md

---

## Related Notes

- [[Claude Code vs Ampcode]] - 工具对比分析
- [[Learning/obra-superpowers]] - Claude Code 插件参考
- [[Learning/Vibe-Coding-Workflow]] - AI 协作工作流
- [[Projects/AI-OS-Workspace]] - 整体系统架构

---

*Back to [[Learning/README]]*
