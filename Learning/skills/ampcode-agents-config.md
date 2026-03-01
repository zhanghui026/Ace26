---
aliases: [AGENTS.md, Ampcode Config]
tags: [skill, learning, ampcode, configuration]
skill: ampcode-agents-config
category: automation
status: learning
source: official
learned: 2026-02-06
updated: 2026-02-06
---

# ampcode-agents-config

> AGENTS.md 配置文件：教会 Ampcode 理解你的项目结构、规范和工作流

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `ampcode-agents-config` |
| 类别 | automation |
| 来源 | official |
| 状态 | learning |

---

## 用途

**何时使用**：
- 新项目初始化，让 ampcode 理解项目结构
- 团队协作，统一 AI 对代码的理解
- 复杂项目有特定的构建、测试、部署流程
- 需要强制执行代码风格和最佳实践
- 减少每次会话都要重新解释项目上下文的重复工作

**解决的问题**：
- Ampcode 不了解项目特定的约定和规范
- 每次都要手动告诉 AI 如何构建和测试
- 缺少对项目架构的持久化理解
- 难以在团队中统一 AI 的行为
- 新会话中丢失项目上下文

---

## Quick Reference

### 核心语法

```bash
# AGENTS.md 文件位置
.
├── AGENTS.md              # 根目录配置（全局）
├── src/
│   └── AGENTS.md          # 子目录配置（继承并覆盖）
└── tests/
    └── AGENTS.md          # 测试目录特定配置
```

### 基本结构

```markdown
# Project Name - Ampcode Guidance

Brief project description

## Build & Test

\`\`\`bash
npm run build
npm test
\`\`\`

## Code Style

- Use TypeScript strict mode
- Max line length: 100
- Use Prettier for formatting

## File Structure

@src/main.ts - Entry point
@src/utils/ - Utility functions
```

### 常用模式

| 模式 | 说明 | 示例 |
|------|------|------|
| `@file.ts` | 包含文件内容 | `@src/config.ts` |
| `@dir/` | 包含目录结构 | `@src/components/` |
| `*.ext` | Glob pattern | `*.tsx - React components` |
| Code blocks | 可执行命令 | ` \`\`\`bash npm test\`\`\` ` |

---

## 详细说明

### AGENTS.md 的工作原理

当 ampcode 启动时，它会：
1. **查找配置文件**：从当前目录向上查找 `AGENTS.md`
2. **层级继承**：子目录的配置继承并可覆盖父目录配置
3. **注入上下文**：将配置内容注入到每次对话的系统提示中
4. **验证操作**：根据配置验证 AI 的操作（比如运行测试）

### 配置文件层级

```
~/project/
├── AGENTS.md                    # Level 1: 项目全局配置
│   - 定义项目类型、语言、通用规范
│   - 构建和测试命令
│   - 通用的代码风格
│
├── frontend/
│   ├── AGENTS.md                # Level 2: 前端特定配置
│   │   - 继承 Level 1
│   │   - 覆盖：React/TypeScript 规范
│   │   - 前端构建和测试命令
│   │
│   └── components/
│       └── AGENTS.md            # Level 3: 组件特定配置
│           - 继承 Level 2
│           - 覆盖：组件设计模式
│
└── backend/
    └── AGENTS.md                # Level 2: 后端特定配置
        - 继承 Level 1
        - 覆盖：Python/FastAPI 规范
        - 后端测试和部署命令
```

### 核心配置元素

#### 1. 项目描述

清晰简洁的项目说明：

```markdown
# AI OS Workspace - Automation Scripts

这是一个基于 Obsidian 的个人 AI 操作系统，包含自动化脚本用于：
- 数据收集（GitHub Trending, RSS feeds）
- 知识管理（笔记生成、标签自动化）
- 生产力工具（Dashboard, 报告生成）

**关键特点**：
- Python 为主，使用 type hints
- 与 Obsidian vault 深度集成
- 使用 launchd 进行定时任务
```

#### 2. 构建和测试命令

让 ampcode 知道如何验证其工作：

```markdown
## Build & Test

### 开发环境设置
\`\`\`bash
cd ~/2026/Skills/scripts
source venv/bin/activate
pip install -r requirements.txt
\`\`\`

### 运行测试
\`\`\`bash
# 单元测试
pytest tests/ -v

# 集成测试
./run_github_trending.sh

# 类型检查
mypy github_trending.py --strict
\`\`\`

### 代码格式化
\`\`\`bash
black . --line-length 100
isort . --profile black
\`\`\`
```

#### 3. 代码风格和约定

强制执行项目规范：

```markdown
## Code Style & Conventions

### Python
- **Type Hints**: 所有函数必须有类型注解
- **Docstrings**: 使用 Google style docstrings
- **Error Handling**: 使用自定义异常类，不要裸 except
- **Logging**: 使用 `logging` 模块，不要用 print

### 文件组织
- `github_trending.py` - 主脚本，只包含业务逻辑
- `github_trending_db.py` - 数据库操作
- `utils/` - 工具函数
- `tests/` - 测试文件，镜像源代码结构

### 命名规范
- 函数: `snake_case`
- 类: `PascalCase`
- 常量: `UPPER_SNAKE_CASE`
- 私有方法: `_leading_underscore`
```

#### 4. 文件引用

使用 `@` 引用关键文件：

```markdown
## Key Files

@github_trending.py
主要的爬虫脚本，负责：
- 获取 GitHub Trending HTML
- 解析 repo 信息
- 生成 Obsidian markdown

@github_trending_db.py
SQLite 数据库层，提供：
- Repo 数据持久化
- 趋势分析查询
- 数据去重

@run_github_trending.sh
执行脚本，处理：
- 环境激活
- 错误日志
- macOS 通知
```

#### 5. Glob Patterns

为特定文件类型定义规则：

```markdown
## File Type Guidance

### `*.py` - Python Files
- 必须通过 `mypy --strict`
- 必须有测试覆盖（至少 80%）
- 避免使用动态代码执行

### `*.md` - Markdown Files
- 遵循 Obsidian 规范（wikilinks, frontmatter）
- 代码块必须指定语言
- 链接必须使用 `[[wikilink]]` 格式

### `tests/*.py` - Test Files
- 使用 pytest fixtures
- 测试函数必须以 `test_` 开头
- 使用 `@pytest.mark` 分类测试
```

---

## Resources

- [Ampcode Manual - AGENTS.md](https://ampcode.com/manual#agents-md)
- 相关笔记: [[ampcode-learning-plan]]

---

## Related Skills

- [[ampcode-basic-usage]] - 基础使用
- [[ampcode-thread-system]] - Thread 与 AGENTS.md 结合
- [[git-worktree]] - 类似的项目上下文管理

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-02-06 | 初次创建，包含完整的配置示例和最佳实践 |

---

*Back to [[Learning/Skills Mastery]]*
