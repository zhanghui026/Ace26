---
tags: [learning, ai, tool, analysis]
created: 2026-01-22
status: active
source: local-repo
---

# Flowise 分析笔记

> 基于对本地仓库 `/Users/zhanghui/Library/CloudStorage/OneDrive-Personal/github/FlowiseAI/Flowise` 的分析。

## 项目概览

**Flowise** 是一个开源的 UI 可视化工具，用于构建定制化的 LLM (Large Language Model) 编排流程。它基于 LangChain.js，允许用户通过拖拽节点的方式创建 AI 应用。

- **核心价值**: "Build AI Agents, Visually" (可视化构建 AI 代理)。
- **版本**: 3.0.12 (基于 package.json)。
- **License**: Apache-2.0。

## 架构分析

Flowise 采用 **Monorepo** 架构，使用 **TurboRepo** 和 **PNPM** 进行管理。

### 目录结构 (`packages/`)

1.  **`server/`**:
    -   **功能**: Node.js 后端服务，处理 API 请求和流程执行逻辑。
    -   **关键点**: 承载了核心的 LangChain 调用和图执行引擎。
2.  **`ui/`**:
    -   **功能**: React 前端界面。
    -   **关键点**: 提供画布（Canvas）供用户拖拽节点、连接连线。
3.  **`components/`**:
    -   **功能**: 第三方集成和节点定义。
    -   **关键点**: 这里包含了各种 LLM 模型、向量数据库、工具的集成代码。
4.  **`api-documentation/`**:
    -   **功能**: 自动生成的 Swagger API 文档。

### 技术栈

-   **Runtime**: Node.js (>=18.15.0)
-   **包管理**: PNPM (>=9)
-   **构建工具**: TurboRepo
-   **前端**: React, TypeScript
-   **后端**: TypeScript, Express (推测), LangChain.js
-   **数据库**: 支持 SQLite (默认), 以及其他 TypeORM 支持的数据库。

## 快速开始 (本地开发)

由于这是一个 Monorepo，开发时通常需要构建所有包。

### 1. 环境准备
```bash
# 安装 PNPM
npm i -g pnpm

# 确保 Node 版本
node -v # 应该是 >=18.15.0
```

### 2. 安装与构建
```bash
cd /Users/zhanghui/Library/CloudStorage/OneDrive-Personal/github/FlowiseAI/Flowise

# 安装依赖
pnpm install

# 构建所有包
pnpm build
```

### 3. 启动开发模式
```bash
# 同时启动前端和后端
pnpm start
```
- 访问地址: `http://localhost:3000`

### 4. Docker 部署
项目根目录提供了 `docker/` 目录，包含 `docker-compose.yml`。
```bash
cd docker
cp .env.example .env
docker compose up -d
```

## 关键功能点

-   **可视化编排**: 拖拽式界面，降低了 LangChain 的使用门槛。
-   **API 暴露**: 构建好的流程可以作为 API 被外部调用。
-   **生态集成**: 内置了大量主流 LLM (OpenAI, Anthropic 等) 和向量库 (Pinecone, Chroma 等) 的支持。
-   **可扩展性**: 开发者可以通过 `components` 包添加自定义节点。

## 学习建议

如果想要深入学习 Flowise：
1.  **关注 `packages/components`**: 了解如何封装一个新的 LangChain 组件为 Flowise 节点。
2.  **研究 `packages/server`**: 这里的 `src` 目录应该包含了图的解析和执行逻辑，是核心引擎所在。
3.  **尝试自定义节点**: 尝试编写一个自定义的 Tool 或 Chain 节点并集成进去。

---
*Created by Gemini Analysis on 2026-01-22*
