---
aliases: [Lightpanda, Lightpanda Browser]
tags: [skill, learning, development, browser, zig, ai-agent, headless]
skill: lightpanda-browser
category: development
status: learning
source: community
learned: 2026-03-15
updated: 2026-03-15
---

# Lightpanda Browser

用 Zig 从零构建的开源 headless 浏览器，专为 AI Agent、爬虫和自动化测试设计。

- GitHub: https://github.com/lightpanda-io/browser
- 官网: https://lightpanda.io
- Stars: 17.2k | License: AGPL-3.0
- 本地代码: `~/workspace/github/browser/`

## 核心优势

| 指标 | Lightpanda | Chrome Headless |
|------|-----------|-----------------|
| 内存占用 | **9x 更低** (24MB) | 207MB |
| 执行速度 | **11x 更快** (2.3s/100页) | 25.2s |
| 启动时间 | **< 100ms** | 3-5 秒 |
| 并发实例 (8GB) | **140** | 15 |

## 技术栈

- **语言**: Zig 0.15.2 — arena allocator 完美匹配 DOM 图结构的内存生命周期
- **JS 引擎**: V8 (via zig-v8-fork) — 支持 V8 snapshot 嵌入实现瞬间启动
- **HTML 解析**: html5ever (Servo) — v0.2.0 从 Netsurf Hubbub 迁移
- **DOM**: 纯 Zig 自研 — v0.2.0 从 Netsurf LibDOM 迁移
- **HTTP**: libcurl + BoringSSL + Brotli/zlib + nghttp2

### 为什么选 Zig 而不是 Rust？

DOM 节点天然需要共享可变状态（parent/child 指针、event listeners），Rust 的 `Rc<RefCell<T>>` 处理循环引用极其复杂。Zig 的手动内存管理 + arena allocator 更适合图结构。

## 三种运行模式

```bash
# 1. CDP 服务器 — 兼容 Puppeteer/Playwright
./lightpanda serve --host 127.0.0.1 --port 9222

# 2. 单页抓取
./lightpanda fetch --dump markdown https://example.com

# 3. MCP 服务器 — 直接对接 AI Agent
./lightpanda mcp
```

## MCP 工具集（AI Agent 专用）

| 工具 | 功能 |
|------|------|
| `goto` | 导航到 URL |
| `markdown` | 页面转 Markdown（节省 token）|
| `links` | 提取所有链接 |
| `evaluate` | 执行 JavaScript |
| `semantic_tree` | 精简语义 DOM 树（AI 推理优化）|
| `interactiveElements` | 提取可交互元素 |
| `structuredData` | 提取 JSON-LD/OpenGraph 等 |

## 已实现功能

- [x] HTTP 加载、HTML 解析、DOM 树
- [x] JavaScript 执行 (V8)、XHR/Fetch API
- [x] CDP/WebSocket 协议（兼容 Puppeteer/Playwright）
- [x] 点击、表单输入、Cookies
- [x] 代理支持、网络拦截
- [x] `robots.txt` 遵守 (`--obey_robots`)
- [x] iframe 支持 (`--with_frames`, v0.2.5+)
- [x] Markdown 导出 (`--dump markdown`, v0.2.4+)
- [x] `window.structuredClone` (v0.2.6)
- [x] WebBotAuth 协议 (v0.2.6)
- [ ] 完整 Web API 覆盖（WIP，数百个待实现）

## 版本演进

| 版本 | 日期 | 关键变更 |
|------|------|---------|
| v0.2.6 | 2026-03-14 | 内存修复、structuredClone、WebBotAuth |
| v0.2.5 | 2026-03-03 | iframe 支持、MCP server |
| v0.2.4 | 2026-02-19 | 多线程 CDP、markdown 导出 |
| v0.2.3 | 2026-02-11 | robots.txt 支持 |
| **v0.2.0** | **2026-01-08** | **重大重写: html5ever + 纯 Zig DOM** |
| v0.1.0 | 2026-01-07 | 最后的 Netsurf 版本 |

## 团队 & 融资

- **Francis Bouvier** (创始人) + **Pierre Tachoire** (联合创始人)
- 前 BlueBoard 团队（电商价格监控 SaaS，管理数千 headless 实例）
- Pre-seed ~$286K，ISAI 领投
- 天使: **Mistral、Hugging Face、Dust** 创始人

## 安装 (已完成 2026-03-17)

```bash
# macOS (aarch64) — 下载到 ~/.local/bin
curl -L -o ~/.local/bin/lightpanda https://github.com/lightpanda-io/browser/releases/download/nightly/lightpanda-aarch64-macos
chmod a+x ~/.local/bin/lightpanda

# Docker
docker run -d --name lightpanda -p 9222:9222 lightpanda/browser:nightly
```

- 二进制安装位置: `~/.local/bin/lightpanda`
- Claude Code MCP 配置: `claude mcp add --scope user --transport stdio lightpanda -- lightpanda mcp`
- MCP 状态: ✅ Connected（`claude mcp list` 确认）

## 已知兼容性问题

- **GitHub Trending**: `adoptedStyleSheets` API 未实现，Shadow DOM 报错但仍能输出 markdown
- **X/Twitter**: Web API 不完整，无法正常渲染（用 chrome-cdp 代替）
- 简单/文档类站点（example.com, docs 站）表现良好

## 风险 & 限制

1. **反爬检测** — 非 Chromium 指纹，容易被识别拦截
2. **Web API 覆盖不完整** — 部分网站会崩溃（已验证 GitHub Shadow DOM 问题）
3. **AGPL-3.0** — 商业闭源使用需要授权
4. **Zig 尚未 1.0** — 语言可能有 breaking changes

## 参考资料

- [Show HN: Lightpanda](https://news.ycombinator.com/item?id=42817439)
- [Why we built Lightpanda in Zig](https://news.ycombinator.com/item?id=46165249)
- [Lightpanda migrates DOM to Zig](https://news.ycombinator.com/item?id=46586179)
- [Lightpanda raises pre-seed](https://lightpanda.io/blog/posts/lightpanda-raises-preseed)
- [Benchmark details](https://github.com/lightpanda-io/demo)
