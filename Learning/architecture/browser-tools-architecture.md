---
tags: [architecture, browser, ai-agent, claude-code]
created: 2026-03-17
status: active
---

# Claude Code 浏览器工具三层架构

Claude Code 的浏览器自动化采用三层互补架构，根据场景选择最优工具。

## 架构总览

```
Claude Code
├── 🔧 CLI Skill: agent-browser（自动化主力）
│   ├── 无头: 通用 JS 渲染抓取、批量页面
│   ├── 有头: 调试、复杂交互
│   └── 优势: @ref 系统、session 隔离、完整 Playwright 能力
│
├── 🔧 CLI Skill: chrome-cdp-skill（真实 Chrome 交互）
│   ├── 已登录页面: X/Twitter、Gmail、内部工具
│   ├── 反爬终极方案: Cloudflare 等保护站点
│   ├── 实时调试: 操作用户正在使用的 tab
│   └── 优势: 零额外进程、继承 Chrome 登录态、100+ tab
│
├── 🔌 MCP Server: Lightpanda（高性能无头 — 待部署）
│   ├── fetch --dump markdown: 快速单页提取
│   ├── mcp mode: 批量无头抓取、语义树
│   └── 优势: 9x 低内存、11x 快、140 并发
│
└── 🐍 Python Script: requests + BS4（已有）
    └── github_trending.py: 静态 HTML 抓取
```

## 场景决策矩阵

| 场景 | 推荐工具 | 原因 |
|------|---------|------|
| 读取 X/Twitter 帖子 | chrome-cdp | 已在 Chrome 登录，直接读取 |
| 批量抓取文档站 | Lightpanda | 11x 快，140 并发 |
| 复杂表单/交互 | agent-browser | @ref 系统精确操作元素 |
| Cloudflare 保护站点 | chrome-cdp | 真实 Chrome 指纹 |
| 自动化测试流程 | agent-browser | session 隔离、录屏 |
| 已登录的内部工具 | chrome-cdp | 继承 Chrome 登录态 |
| 静态 HTML 页面 | requests + BS4 | 最快、最轻 |

## 工具状态

| 工具 | 状态 | 安装位置 |
|------|------|---------|
| agent-browser | ✅ 已部署 | `~/.agents/skills/agent-browser/` |
| chrome-cdp-skill | ✅ 已部署 | `~/.agents/skills/chrome-cdp/` |
| Lightpanda | ✅ 已部署 (MCP) | `~/.local/bin/lightpanda` + MCP stdio |
| requests + BS4 | ✅ 已部署 | `~/2026/Skills/scripts/` |

## 不推荐引入的工具

| 工具 | 跳过原因 |
|------|---------|
| Chrome DevTools MCP | chrome-cdp-skill 更优（persistent daemon、100+ tab） |
| Playwright MCP | 与 agent-browser 完全重叠 |
| browser-use | Python 依赖，功能重叠 |
| Stagehand | 依赖 Browserbase 云服务，不符合 local-first |

## 关键链接

- [[chrome-cdp-skill]] — chrome-cdp 详细笔记
- [[lightpanda-browser]] — Lightpanda 详细笔记
- [[agent-browser-architecture]] — agent-browser 架构分析
