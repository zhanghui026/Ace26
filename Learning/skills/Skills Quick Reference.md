---
aliases: [Skills Reference, 技能速查, Skills Cheatsheet]
tags: [moc, skills, reference, claude-code, cheatsheet]
created: 2026-01-11
updated: 2026-01-11
---

# Skills Quick Reference

> 所有已启用 Skills 的快速使用指南

---

## Skill Status

| 状态 | 含义 | 图标 |
|------|------|------|
| `explored` | 了解概念，知道用途 | 🔍 |
| `learning` | 正在学习中 | 📖 |
| `practiced` | 已实践过 | 🔧 |
| `mastered` | 熟练掌握 | ✅ |
| `created` | 自己创建的 | 🛠️ |

**追踪视图**: [[Learning/skills-tracker.base|Skills Tracker]] | **新建技能**: [[Templates/Skills-Learning|Skills Template]]

## Learning Workflow

```
1. 发现新 Skill → 记录到 Inbox
2. 学习 Skill → 创建笔记 (用 Skills Template)
3. 实践练习 → 更新 status 字段
4. 总结归档 → skills-tracker.base 自动汇总
```

```bash
ls ~/.claude/plugins/cache/              # 查看已安装的 skills
claude skill install <skill-name>        # 安装新 skill
cat ~/.claude/plugins/cache/<s>/SKILL.md # 查看 skill 详情
```

---

## Overview

| 类别 | 数量 | 来源 |
|------|------|------|
| Development Workflows | 7 | claude-code-workflows |
| Document Processing | 4 | anthropic-agent-skills |
| Example Skills | 14 | anthropic-agent-skills |
| Code Quality | 10 | claude-code-plugins |
| Official Tools | 8 | claude-plugins-official |
| Special Tools | 1 | daymade-skills |
| Obsidian | 3 | obsidian-skills |
| Custom | 1 | self |
| **Total** | **48+** | - |

---

## Development Workflows

> 来源: `claude-code-workflows`

### application-performance
```
用途: 性能优化、监控、可观测性
触发: "优化性能", "添加监控", "分析瓶颈"
Agent: performance-engineer, observability-engineer, frontend-developer
```

### code-documentation
```
用途: 代码文档、教程、技术手册
触发: "写文档", "生成教程", "代码审查"
Agent: code-reviewer, docs-architect, tutorial-engineer
```

### code-refactoring
```
用途: 重构、现代化、技术债务
触发: "重构代码", "升级框架", "减少技术债"
Agent: code-reviewer, legacy-modernizer
```

### code-review-ai
```
用途: 架构审查、设计模式
触发: "审查架构", "检查设计模式"
Agent: architect-review
```

### comprehensive-review
```
用途: 全面代码审查、安全审计
触发: "全面审查", "安全扫描", "合规检查"
Agent: code-reviewer, architect-review, security-auditor
```

### developer-essentials
```
用途: 开发最佳实践集合
触发: 根据具体技能触发

包含技能:
- auth-implementation-patterns  # 认证授权模式
- monorepo-management          # Monorepo 管理
- bazel-build-optimization     # Bazel 构建优化
- error-handling-patterns      # 错误处理模式
- debugging-strategies         # 调试策略
- code-review-excellence       # 代码审查最佳实践
- sql-optimization-patterns    # SQL 优化
- turborepo-caching           # Turborepo 缓存
- nx-workspace-patterns       # Nx 工作区
- e2e-testing-patterns        # E2E 测试
- git-advanced-workflows      # Git 高级工作流
```

### database-design
```
用途: 数据库架构设计与SQL优化
触发: "设计数据库", "优化SQL", "数据库架构"
包含Agents:
- database-architect  # 数据库架构师
- sql-pro             # SQL专家
包含Skills:
- postgresql          # PostgreSQL专项设计
```

---

## Document Processing

> 来源: `document-skills@anthropic-agent-skills`

### xlsx
```
用途: Excel 电子表格处理
触发: "创建表格", "分析 Excel", "处理 CSV"
格式: .xlsx, .xlsm, .csv, .tsv
功能: 公式、格式化、数据分析、可视化
```

### docx
```
用途: Word 文档处理
触发: "创建文档", "编辑 Word"
格式: .docx
功能: 格式、批注、修订追踪
```

### pptx
```
用途: PowerPoint 演示文稿
触发: "创建 PPT", "做演示文稿"
格式: .pptx
功能: 布局、动画、演讲者备注
```

### pdf
```
用途: PDF 文档处理
触发: "处理 PDF", "填写表单", "合并 PDF"
格式: .pdf
功能: 提取文本、填写表单、合并拆分
```

---

## Example Skills

> 来源: `example-skills@anthropic-agent-skills`

### frontend-design
```
用途: 前端界面设计
触发: "设计页面", "创建组件", "美化 UI"
输出: React/HTML/CSS 代码
```

### canvas-design
```
用途: 视觉艺术设计
触发: "创建海报", "设计图片"
输出: .png, .pdf
```

### algorithmic-art
```
用途: 生成艺术
触发: "创建生成艺术", "算法艺术"
技术: p5.js
```

### mcp-builder
```
用途: 创建 MCP 服务器
触发: "创建 MCP", "构建工具服务"
语言: Python (FastMCP) / TypeScript
```

### skill-creator
```
用途: 创建新的 Skills
触发: "创建 skill", "新建技能"
输出: SKILL.md 文件
```

### webapp-testing
```
用途: Web 应用测试
触发: "测试网页", "验证 UI"
工具: Playwright
```

### doc-coauthoring
```
用途: 文档协作写作
触发: "写文档", "起草提案"
流程: 上下文 → 迭代 → 验证
```

### theme-factory
```
用途: 主题样式应用
触发: "应用主题", "设置样式"
预设: 10 种主题
```

### brand-guidelines
```
用途: Anthropic 品牌规范
触发: "应用品牌", "Anthropic 风格"
```

### internal-comms
```
用途: 内部沟通文档
触发: "写状态报告", "项目更新"
```

### slack-gif-creator
```
用途: Slack 动图创建
触发: "创建 GIF", "Slack 动图"
```

### web-artifacts-builder
```
用途: 复杂 Web 组件
触发: "创建 artifact", "复杂组件"
技术: React, Tailwind, shadcn/ui
```

### changelog-generator
```
用途: 自动生成 Changelog
触发: "生成 changelog", "发布说明"
功能: 分析 git 历史生成发布说明
来源: awesome-claude-skills
```

---

## Code Quality

> 来源: `claude-code-plugins`

### /commit
```
用途: 创建 Git 提交
触发: /commit 或 "提交代码"
功能: 分析变更、生成提交信息
```

### /commit-push-pr
```
用途: 提交+推送+创建PR
触发: /commit-push-pr
功能: 一键完成 Git 工作流
```

### /code-review
```
用途: PR 代码审查
触发: /code-review 或 "审查 PR"
功能: 多 Agent 协作审查
```

### /feature-dev
```
用途: 功能开发指导
触发: /feature-dev 或 "开发功能"
流程: 探索 → 设计 → 审查
```

### code-simplifier
```
用途: 代码简化
触发: "简化代码", "重构"
功能: 清晰化、一致性、可维护性
```

### security-guidance
```
用途: 安全提醒 (自动 Hook)
触发: 编辑文件时自动检查
检查: 命令注入、XSS、不安全模式
```

### explanatory-output-style
```
用途: 教育性输出风格
触发: 自动启用
功能: 添加 ★ Insight 解释
```

### learning-output-style
```
用途: 交互式学习+教育解释
触发: 自动启用 (SessionStart hook)
功能: 学习模式请求代码贡献 + 教育性见解
```

### ralph-loop
```
用途: 迭代式 AI 开发循环
触发: /ralph-loop "任务描述"
功能: 持续迭代直到完成，基于 Ralph Wiggum 技术
```

### hookify
```
用途: 创建 Hook 防止不期望行为
触发: /hookify
功能: 分析会话创建自动拦截规则
包含: conversation-analyzer, writing-rules
```

### plugin-dev
```
用途: Claude Code 插件开发
触发: "创建插件", "开发skill"
包含Skills:
- plugin-structure      # 插件结构
- skill-development     # Skill开发
- command-development   # 命令开发
- hook-development      # Hook开发
- agent-development     # Agent开发
- mcp-integration       # MCP集成
- plugin-settings       # 插件配置
```

---

## Special Tools

> 来源: `daymade-skills`

### claude-code-history-files-finder (transcript-fixer)
```
用途: 语音转录错误修正
触发: "修正转录", "修复ASR错误", "处理会议记录"
功能: 语音转文字错误修正 + 个性化词库学习
技术: Python + GLM API + SQLite
脚本: fix_transcription.py, fix_transcript_enhanced.py
```

---

## Obsidian Skills

> 来源: `obsidian@obsidian-skills` (项目级)

### obsidian-markdown
```
用途: Obsidian 风格 Markdown
触发: 编辑 .md 文件
语法: [[wikilinks]], > [!callouts], ![[embeds]]
```

### obsidian-bases
```
用途: 数据库视图
触发: 编辑 .base 文件
语法: filters, formulas, views
```

### json-canvas
```
用途: 可视化画布
触发: 编辑 .canvas 文件
语法: nodes, edges, groups
```

---

## Custom Skills

> 来源: 本地自建

### github-trending
```
用途: 获取 GitHub 热门项目
触发: /github-trending
位置: Skills/scripts/
输出: Daily/GitHub-Trending/YYYY-MM-DD.md
```

---

## Slash Commands 速查

| 命令 | 功能 | 来源 |
|------|------|------|
| `/commit` | Git 提交 | commit-commands |
| `/commit-push-pr` | 提交+推送+PR | commit-commands |
| `/code-review` | 代码审查 | pr-review-toolkit |
| `/feature-dev` | 功能开发 | feature-dev |
| `/github-trending` | GitHub 热门 | custom |
| `/ralph-loop` | 迭代开发循环 | ralph-loop |
| `/hookify` | 创建 Hook | hookify |
| `/research` | 代码研究 | riper5 |
| `/plan` | 计划模式 | riper5 |
| `/execute` | 执行模式 | riper5 |
| `/review` | 审查模式 | riper5 |
| `/reset` | 重置模式 | riper5 |

---

## 常用触发短语

### 开发相关
```
"帮我开发..." → /feature-dev
"审查这个 PR..." → /code-review
"提交代码" → /commit
"简化这段代码" → code-simplifier
"重构..." → code-refactoring
```

### 文档相关
```
"创建 Excel..." → xlsx
"生成 PPT..." → pptx
"处理 PDF..." → pdf
"写文档..." → doc-coauthoring
```

### 设计相关
```
"设计页面..." → frontend-design
"创建海报..." → canvas-design
"生成艺术..." → algorithmic-art
```

### Obsidian 相关
```
"创建笔记..." → obsidian-markdown
"创建数据库视图..." → obsidian-bases
"创建画布..." → json-canvas
```

---

## 配置位置

```bash
# 全局设置 (所有项目生效)
~/.claude/settings.json

# 项目设置 (当前项目)
/Users/zhanghui/2026/.claude/settings.json

# 插件缓存
~/.claude/plugins/cache/

# 本地 Skills
/Users/zhanghui/2026/.claude/skills/
```

---

## 快速启用/禁用

```bash
# 查看已启用插件
cat ~/.claude/settings.json | jq '.enabledPlugins'

# 启用插件 (编辑 settings.json)
"plugin-name@source": true

# 禁用插件
"plugin-name@source": false
```

---

## Related

- [[Learning/Skills Mastery]] - 技能学习追踪
- [[Learning/skills-tracker.base]] - 技能追踪视图
- [[Skills/README]] - 自建技能中心

---

*Last updated: 2026-01-11 (Added: database-design, changelog-generator, learning-output-style, ralph-loop, hookify, transcript-fixer)*
