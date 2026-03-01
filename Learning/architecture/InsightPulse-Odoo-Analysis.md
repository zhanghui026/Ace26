---
tags: [project, odoo, ai, mcp, analysis]
created: 2026-01-22
status: active
source: github
---

# InsightPulse Odoo 项目分析

> **来源**: [https://github.com/jgtolentino/insightpulse-odoo](https://github.com/jgtolentino/insightpulse-odoo)
> **本地路径**: `/Users/zhanghui/Library/CloudStorage/OneDrive-Personal/github/insightpulse-odoo`

## 1. 项目概览

**InsightPulse Odoo** 是一个企业级的 Odoo SaaS 替代方案。它的核心愿景是通过 **Odoo (ERP) + AI + 开源工具** 的组合，来替换掉昂贵的 SaaS 订阅服务（如 Notion, SAP Concur, Jira, Tableau 等）。

*   **核心架构**: Odoo 19.0 CE + OCA 社区模块 + InsightPulse 自研模块。
*   **AI 集成**: 深度集成了 OpenAI (GPT-4o) 和向量数据库 (pgvector/Qdrant) 用于语义搜索和文档处理。
*   **成本优势**: 声称能将企业 SaaS 成本降低 90% 以上（从 $60k/年 降至 <$240/年）。

## 2. 核心亮点：AI Skills (技能) 体系

这个项目最值得学习的地方在于它对 **"AI Skills"** 的定义和组织方式。它不仅仅是写代码，而是把“技能”变成了一种可复用、可调用的资产。

### 2.1 技能的双重含义

在 InsightPulse 中，“Skill” 分为两类：

#### A. 认知技能 (Documentation Skills / System Prompts)
这类技能本质上是**结构化的 System Prompts**。它们定义了 AI 在特定领域的“人设”和“知识库”。

*   **示例**: `skills/core/repo-architect-ai-engineer/SKILL.md`
*   **作用**: 当你需要 AI 帮你做架构设计时，让 AI 读取这个文件。它不仅告诉 AI "你是一个架构师"，还规定了：
    *   **核心能力**: 需要掌握 Monorepo 设计、微服务架构等。
    *   **评估标准**: 比如 "构建时间必须小于 15 分钟"。
    *   **输出范例**: AI 应该输出什么样的 Artifacts (如 ADR 文档、Makefile)。
*   **启示**: 我们可以为自己的工作流创建类似的 `SKILL.md`，把原本零散的 Prompt 固化成标准化的技能说明书。

#### B. 执行技能 (Executable Skills / MCP Tools)
这类技能是 **AI 可以调用的实际工具**，通过 **MCP (Model Context Protocol)** 暴露给 AI。

*   **定义**: 在 `skills/REGISTRY.yaml` 中注册。
*   **示例**:
    *   `automation_executor`: 通过 OpenAPI 调用 Odoo 的原子功能。
    *   `git_specialist`: 自动创建分支、提交代码、发起 PR。
    *   `sap_process_intelligence`: 连接 SAP 进行流程挖掘。
*   **架构**: 使用 `mcp/` 目录下的服务器（Coordinator）来调度这些工具。这意味着你可以用 Claude Desktop 直接连接这个项目，操作 Odoo 数据。

### 2.2 技能目录结构

```text
skills/
├── core/              # 核心技能（架构、DevOps）
│   └── repo-architect-ai-engineer/SKILL.md
├── integrations/      # 集成技能（外部工具）
│   ├── drawio-adapter/  # 画图工具
│   └── sap-process-intelligence/
├── templates/         # 技能模板
└── REGISTRY.yaml      # 技能注册表（定义输入/输出/依赖）
```

## 3. 技术栈深度解析

*   **后端**: Python (Odoo 框架), FastAPI (MCP Server)。
*   **数据层**: PostgreSQL 16 + pgvector (向量存储)。
*   **工作流**: n8n (自动化流程编排)。
*   **BI 分析**: Apache Superset (替代 Tableau)。
*   **部署**: Docker Compose, DigitalOcean Droplets。

## 4. 对我们工作流的借鉴

1.  **标准化 "Skill" 定义**: 我们可以模仿它的 `SKILL.md` 格式，把我们在 `Skills/` 目录下的 Python 脚本包装成更完善的 "Skill 资产"。每个脚本都应该有一个配套的 Markdown 说明，定义它的输入、输出和使用场景。
2.  **MCP 的应用**: 既然我们已经在使用 Claude Code，未来可以考虑部署一个本地的 MCP Server，把我们本地的 Python 脚本（如 GitHub TrendingFetcher）变成 Claude 可以直接调用的工具，而不是通过 Shell 命令调用。
3.  **Prompt Engineering as Code**: 它的 Prompt 不是随便写的，而是像代码一样有版本控制 (`Version: 1.0.0`)、有测试标准。

## 5. 关键文件索引

*   `README.md`: 项目总览。
*   `skills/core/repo-architect-ai-engineer/SKILL.md`: **必读**。这是如何定义一个高质量 AI Skill 的最佳范本。
*   `mcp/coordinator.yaml`: 了解它是如何编排多个 AI 工具的。

---
*Created by Gemini Analysis on 2026-01-22*
