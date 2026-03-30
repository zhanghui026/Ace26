---
aliases: [Learning, Learning Index, Study]
tags: [moc, learning, 2026]
created: 2026-01-11
updated: 2026-02-28
---

# Learning

> 学习笔记与进度追踪中心

---

## Quick Links

| Action | Description |
|--------|-------------|
| [[Learning/skills/Skills Quick Reference\|Skills Hub]] | 技能参考 + 追踪 |
| [[Templates/Skills-Learning\|+ New Skill]] | 记录新技能 |
| [[Templates/Learning-Curriculum\|+ New Curriculum]] | 创建新学习计划 |
| [[Home\|Dashboard]] | 返回主页 |

---

## 目录结构

```
Learning/
├── ai-tools/       — Claude Code、Ampcode、Openclaw、AI Agent
├── makepad/        — Makepad Rust UI 框架学习
├── architecture/   — 系统架构设计与项目分析
├── workflow/       — 工具使用、工作流、生产力
├── skills/         — 技能卡片 & Skills 元文档
├── daily/          — 日常学习记录
├── Examples/       — 示例文件
└── makepad-skills/ — Makepad 技能仓库（外部 git 仓库）
```

---

## AI Tools

> Claude Code、Ampcode、Openclaw、AI Agent 工作流相关

**Claude Code**
- [[claude-code-keybindings|Claude Code Keybindings]] - 快捷键参考 ⌨️
- [[claude-code-claude-md-guide|CLAUDE.md Best Practices]] - 最佳实践指南
- [[ai-tools/claude-code-opus-guide|Claude Code Opus Guide]] - Opus 使用指南
- [[ai-tools/claude-code-vs-ampcode|Claude Code vs Ampcode]] - 工具对比分析
- [[ai-tools/claude-opus-design-prompts|Claude Opus Design Prompts]] - 设计提示词

**Ampcode**
- [[ai-tools/ampcode-learning-plan|Ampcode Learning Plan]] - 学习计划（含快速上手）

**Openclaw / Superpowers**
- [[ai-tools/openclaw-design-philosophy|Openclaw Design Philosophy]] - 设计理念
- [[ai-tools/openclaw-local-setup|Openclaw Local Setup]] - 本地配置
- [[ai-tools/openclaw-memory-guide|Openclaw Memory Guide]] - Memory 系统
- [[ai-tools/openclaw-skill-examples|Openclaw Skill Examples]] - 技能示例
- [[ai-tools/agent-swarm-setup-guide|Agent Swarm Setup Guide]] - Agent Swarm 完整实践
- [[ai-tools/discord-openclaw-quickstart|Discord Openclaw Quickstart]] - Discord 快速入门
- [[ai-tools/obra-superpowers|Obra Superpowers]] - Superpowers 插件

**AI Agent 工作流**
- [[ai-tools/ai-agent-workflow-principles|AI Agent Workflow Principles]] - 工作流原则

---

## Makepad (Rust UI Framework)

> Status: `Active` | Progress: `Phase 1`

**Core Documents**
- [[makepad/Makepad Learning Roadmap|Makepad Learning Roadmap]] - 学习路线图
- [[makepad/Makepad Skills Catalog|Makepad Skills Catalog]] - 技能目录
- [[makepad/Makepad Quick Reference|Makepad Quick Reference]] - 快速参考

**Topic Notes**
- [[makepad/Makepad Init|Makepad Init]] - 项目初始化
- [[makepad/Makepad Fundamentals|Makepad Fundamentals]] - 基础概念
- [[makepad/Makepad Rust|Makepad Rust]] - Rust 集成
- [[makepad/Makepad Shaders|Makepad Shaders]] - 着色器

**Resources**
- `makepad-skills/` - 外部技能仓库（独立 git repo）

---

## Architecture & Analysis

> 系统架构设计、项目分析与技术调研

- [[architecture/agent-browser-architecture|Agent Browser Architecture]] - Agent Browser 架构分析
- [[architecture/cli-daemon-architecture-brainstorm|CLI Daemon Architecture]] - CLI Daemon 架构探讨
- [[architecture/Flowise-Analysis|Flowise Analysis]] - Flowise 工具分析
- [[architecture/InsightPulse-Odoo-Analysis|InsightPulse Odoo Analysis]] - InsightPulse 项目分析
- [[architecture/InsightPulse-Skills-DeepDive|InsightPulse Skills DeepDive]] - Skills 系统深度分析

---

## Workflow & Tools

> 工具使用、工作流设计、生产力提升

- [[workflow/Vibe-Coding-Workflow|Vibe Coding Workflow]] - nvim + Claude Code + tmux 工作流
- [[workflow/GitHub-Trending-Workflow|GitHub Trending Workflow]] - GitHub Trending 自动化
- [[workflow/Obsidian Skills Guide|Obsidian Skills Guide]] - Obsidian Markdown、Bases、Canvas
- [[workflow/nvim-commands|Neovim Commands]] - Neovim 常用命令
- [[workflow/drawio-diagrams-learning|Draw.io Diagrams]] - Draw.io 绘图学习

---

## Skills Tracker

> 技能卡片与掌握度追踪（详见 `skills-tracker.base`）

**Meta Documents**
- [[skills/Skills Quick Reference|Skills Hub]] - 技能速查 + 状态追踪
- [[skills/Skills Problem Solver|Skills Problem Solver]] - 问题解决指南

**Recent Skill Cards** (see `skills/` for full list)

```dataview
TABLE skill, status, learned
FROM "Learning/skills"
WHERE file.name != "README"
SORT learned DESC
LIMIT 10
```

---

## Progress Overview

| 领域 | Status | 进度 |
|------|--------|------|
| Makepad | `Active` | Phase 1/5 |
| Claude Code / AI Tools | `Active` | 持续学习 |
| Openclaw / Superpowers | `Active` | 持续探索 |
| Obsidian Skills | `Done` | 100% |

---

## Study Workflow

### Daily Learning Block
1. Open [[Templates/Daily-Worksheet\|Daily Worksheet]]
2. Set learning topic and goal
3. Use Pomodoro (25min focused)
4. Take notes in topic file
5. Update progress

### Weekly Review
1. Review completed topics
2. Update progress percentages
3. Plan next week's focus
4. Archive completed materials

---

## Resources

### Templates
- [[Templates/Learning-Curriculum\|Learning Curriculum Template]]

### External
- [Makepad GitHub](https://github.com/makepad/makepad)
- [Project Robius](https://github.com/project-robius)

---

> [!tip] Pro Tip
> Use `#learning/topic-name` tags for filtering specific subjects

---

*Back to [[Home]]*
