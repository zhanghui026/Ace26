---
type: resource
title: Pi Resource Collection
tags: [pi, resource, ai-agent, toolkit, ecosystem]
category: AI-Agents
status: maintained
created: 2026-04-21
updated: 2026-04-21
---

# Pi Resource Collection

> Pi 生态资源汇总文档 — 核心仓库、本地项目、插件生态、学习资料与配置参考

---

## 一、核心仓库

### badlogic/pi-mono

| 属性 | 值 |
|------|-----|
| GitHub | [badlogic/pi-mono](https://github.com/badlogic/pi-mono) |
| 本地 | `~/workspace/pi-mono` / `~/workspace/new-pi/pi-mono` |
| Stars | ~32.7k |
| 语言 | TypeScript |
| 协议 | MIT |

> **哲学**: Adapt pi to your workflows, not the other way around. 不内置 sub-agents、plan mode — 全部通过扩展实现。

**Monorepo Packages (7个):**

| Package | NPM | 说明 |
|---------|-----|------|
| `pi-ai` | `@mariozechner/pi-ai` | 统一多提供商 LLM API (OpenAI/Anthropic/Google/Bedrock/GLM-5 等 16+) |
| `pi-agent-core` | `@mariozechner/pi-agent-core` | Agent 运行时 — tool calling + state management |
| `pi-coding-agent` | `@mariozechner/pi-coding-agent` | 交互式编码 Agent CLI (`pi` 命令) |
| `pi-mom` | `@mariozechner/pi-mom` | Slack bot，委托消息给 pi coding agent |
| `pi-tui` | `@mariozechner/pi-tui` | 终端 UI 库，差分渲染 |
| `pi-web-ui` | `@mariozechner/pi-web-ui` | Web 组件，基于 mini-lit + Tailwind CSS v4 |
| `pi-pods` | `@mariozechner/pi-pods` | vLLM GPU pod 管理 CLI |

**安装:**
```bash
npm install -g @mariozechner/pi-coding-agent
```

**运行模式:**
- **Interactive** — 交互式 TUI
- **Print/JSON** — `pi --mode json "prompt"`
- **RPC** — `pi --mode rpc`，JSON over stdin/stdout
- **SDK** — `createAgentSession()` 嵌入其他应用

**关键文档:**
- [Providers & Models](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/providers.md) — 16+ 提供商配置
- [Extensions](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/extensions.md) — TypeScript 扩展开发
- [Skills](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md) — Agent Skills 标准
- [Pi Packages](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/packages.md) — 打包分享扩展
- [SDK](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/sdk.md) — 程序化接入
- [Session/Tree](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/session.md) — JSONL 树形会话存储
- [Custom Providers](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/custom-provider.md) — 自定义模型提供商

**社区:**
- Discord: https://discord.com/invite/3cU7Bz4UPx
- 官网: https://pi.dev ( donated by exe.dev )

---

## 二、本地基于 Pi 的项目

### 1. english-bot (pi-english)

| 属性 | 值 |
|------|-----|
| GitHub | [zhanghui026/yumberry](https://github.com/zhanghui026/yumberry) |
| 本地 | `~/workspace/english-bot` |
| 依赖 | `pi-agent-core`, `pi-ai`, `pi-tui` |

> CLI 英语老师 Agent，日常对话练习，场景化训练，本地数据存储于 `~/.pi-english/`

```bash
npm install
npm run build
npm link    # 全局可用 pi-english
pi-english --scenario ordering-food
```

### 2. whispering_woods

| 属性 | 值 |
|------|-----|
| GitHub | [zhanghui026/whispering-woods](https://github.com/zhanghui026/whispering-woods) |
| 本地 | `~/workspace/whispering_woods` |
| 依赖 | `pi-agent-core`, `pi-ai`, `typebox`, `chalk` |

> 英语学习社区，AI 角色在 Whispering Woods 中互动

### 3. PixelTutor

| 属性 | 值 |
|------|-----|
| 本地 | `~/workspace/PixelTutor` |
| 技术栈 | Electron + Vite + React + TypeScript |
| 模型 | MiniMax |
| 依赖 | `pi-agent-core`, `pi-ai` |

> 面向儿童的 macOS 桌面英语学习 App，像素 + 折纸风格
> - Phase A ✅ (外壳打通)
> - Phase B ✅ (pi-ai 接通 MiniMax)
> - Phase C~G 进行中

### 4. pi-mono-swarm

| 属性 | 值 |
|------|-----|
| 本地 | `~/workspace/pi-mono-swarm` |
| 技术栈 | TypeScript |

> 多 Agent AI 生态系统 — Soul 持久身份 + Guardian 安全层 + Soul Market 共享市场

---

## 三、外部插件与生态

### Provider 插件

| 插件 | 作者 | 说明 | 安装 |
|------|------|------|------|
| [pi-provider-kimi-code](https://github.com/Leechael/pi-provider-kimi-code) | Leechael | Kimi 代码补全 Provider | `pi install git:github.com/Leechael/pi-provider-kimi-code` |

### Pi Packages (社区)

| Package | 作者 | 说明 |
|---------|------|------|
| [pi-poster](https://github.com/Michaelliv/pi-poster) | Michaelliv | 将 poster (TSX→PNG/SVG/PDF) 接入 pi 作为 tool + skill |

**poster 基础:**
```bash
npm i -g poster-ai
pi install pi-poster
```

### 扩展示例 (官方)

`~/workspace/pi-mono/packages/coding-agent/examples/extensions/` 包含 50+ 示例：

| 类别 | 示例 |
|------|------|
| 安全 | `permission-gate.ts`, `protected-paths.ts`, `confirm-destructive.ts`, `dirty-repo-guard.ts` |
| 自定义工具 | `todo.ts`, `hello.ts`, `question.ts`, `ssh.ts`, `subagent/` |
| 命令与 UI | `preset.ts`, `plan-mode/`, `snake.ts`, `rainbow-editor.ts`, `modal-editor.ts` |
| Provider | `custom-provider-anthropic/`, `custom-provider-qwen-cli/`, `custom-provider-gitlab-duo/` |
| 其他 | `git-checkpoint.ts`, `summarize.ts`, `auto-commit-on-exit.ts`, `mac-system-theme.ts` |

---

## 四、学习资料

### 本地笔记

| 文档 | 路径 | 内容 |
|------|------|------|
| Agent Mastery Plan | `[[Projects/agent-mastery-plan]]` | 以 pi-mono 为核心的 6 周三阶段学习计划 |
| Agent Fundamentals | `[[Learning/agent-fundamentals]]` | learn-claude-code 核心原理笔记 |
| Agent Swarm Guide | `[[Learning/ai-tools/agent-swarm-setup-guide]]` | 6 工具 Agent Swarm 实战指南 (含 pi-mono) |
| English Bot 分析 | `[[AceLogs/droid/2026-03-03-research-english-bot-analysis]]` | english-bot 项目完整技术审计 |

### 关键外部仓库 (学习计划中)

| 仓库 | 用途 |
|------|------|
| [shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code) | 手写 Agent 核心循环 |
| [block/goose](https://github.com/block/goose) | Tool 扩展机制学习 |
| [Yeachan-Heo/oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode) | Multi-Agent 编排 |
| [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) | Agent 角色定义 |
| [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | 自进化 Agent |
| [bytedance/deer-flow](https://github.com/bytedance/deer-flow) | 长周期任务编排 |
| [KeygraphHQ/shannon](https://github.com/KeygraphHQ/shannon) | 自主循环模式 |

---

## 五、配置速查

### 全局配置路径

```
~/.pi/agent/
├── settings.json      # 全局设置
├── auth.json          # API Key / OAuth
├── keybindings.json   # 快捷键
├── models.json        # 自定义模型
├── sessions/          # JSONL 会话文件
├── extensions/        # 全局扩展 (*.ts)
├── skills/            # 全局技能 (*.md)
├── themes/            # 主题 (*.json)
└── prompts/           # Prompt 模板 (*.md)
```

### 项目级配置

```
.pi/
├── settings.json
├── extensions/
├── skills/
└── prompts/
```

### 常用命令

```bash
# 交互模式
pi

# Print 模式
pi -p "你的提示"

# JSON 模式
pi --mode json "你的提示"

# 指定模型
pi --model anthropic/claude-sonnet-4

# 加载扩展
pi -e ./my-extension.ts

# 安装包
pi install npm:@foo/bar
pi install git:github.com/user/repo

# 会话操作
/resume      # 恢复历史会话
/fork        # 从任意点分叉
/tree        # 树形导航
/compact     # 手动压缩上下文
/settings    # 编辑设置
```

### 支持的 Provider (内置)

**订阅制:** Claude Pro/Max, ChatGPT Plus/Pro, GitHub Copilot, Gemini CLI, Google Antigravity

**API Key:** Anthropic, OpenAI, Azure OpenAI, Google Gemini/Vertex, Amazon Bedrock, Mistral, Groq, Cerebras, xAI, OpenRouter, Vercel AI Gateway, ZAI, OpenCode Zen, Hugging Face, **Kimi For Coding**, MiniMax

---

## 六、Obsidian 内部索引

### 相关项目卡片

- `[[Projects/AI-Agents/pi-mono]]` — 核心仓库卡片
- `[[Projects/AI-Agents/pi-mono-swarm]]` — Swarm 卡片
- `[[Projects/AI-Agents/english-bot]]` — 英语老师卡片
- `[[Projects/AI-Agents/whispering_woods]]` — 英语社区卡片
- `[[Projects/External/pi-mono]]` — 外部镜像卡片

### 相关 Clippings

- `[[Clippings/introducing-poster-and-pi-poster-micLivs]]` — pi-poster 推文

---

*Last updated: 2026-04-21*
