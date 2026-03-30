---
aliases: [chrome-cdp, chrome-cdp-skill, CDP Skill]
tags: [skill, learning, development, browser, chrome, cdp, ai-agent, claude-code]
skill: chrome-cdp-skill
category: development
status: practiced
source: community
learned: 2026-03-17
updated: 2026-03-17
---

# Chrome CDP Skill

轻量级 Chrome DevTools Protocol CLI 工具，直连用户真实 Chrome 浏览器会话。零依赖（仅需 Node.js 22+），单文件架构。

- GitHub: https://github.com/pasky/chrome-cdp-skill
- Stars: ~2k | License: MIT
- 作者: Petr Baudis (pasky)
- 本地代码: `~/workspace/github/chrome-cdp-skill/`
- Skill 安装位置: `~/.agents/skills/chrome-cdp/`

## 核心优势

| 特性 | 说明 |
|------|------|
| **零依赖** | 仅需 Node.js 22+（内置 WebSocket），无 Puppeteer/Playwright |
| **连接真实 Chrome** | 继承所有登录态、Cookie、扩展 |
| **Per-tab daemon** | "Allow debugging" 弹窗每 tab 仅出现一次 |
| **100+ tab 可靠** | 比 Chrome DevTools MCP 稳定（后者多 tab 枚举超时） |
| **单文件** | `cdp.mjs` ~870 行，易于理解和修改 |

## 前置条件

1. Chrome 146+ 开启 remote debugging: `chrome://inspect/#remote-debugging` 切换开关
2. Node.js 22+（当前环境 v24.3）
3. 如果浏览器 `DevToolsActivePort` 非标准位置，设置 `CDP_PORT_FILE` 环境变量

## 命令参考

```bash
# 基础路径
CDP="~/.agents/skills/chrome-cdp/scripts/cdp.mjs"

# 列出所有打开的页面（显示 targetId 前缀）
$CDP list

# 无障碍树快照（AI 友好的页面结构）
$CDP snap <target>

# 截图
$CDP shot <target> [file]

# 在页面执行 JavaScript
$CDP eval <target> <expr>

# 获取 HTML
$CDP html <target> [selector]

# 导航到 URL
$CDP nav <target> <url>

# 点击元素
$CDP click <target> <selector>       # CSS 选择器
$CDP clickxy <target> <x> <y>        # CSS 像素坐标

# 输入文本（支持跨域 iframe）
$CDP type <target> <text>

# 网络性能
$CDP net <target>

# 重复点击"加载更多"直到消失
$CDP loadall <target> <selector> [ms]

# 原始 CDP 命令
$CDP evalraw <target> <method> [json]

# 打开新 tab / 停止 daemon
$CDP open [url]
$CDP stop [target]
```

## 坐标系统

- `shot` 输出原生分辨率截图：图片像素 = CSS 像素 × DPR
- CDP Input 事件（`clickxy` 等）使用 **CSS 像素**
- 转换：`CSS px = screenshot px / DPR`
- Retina (DPR=2)：截图坐标除以 2

## 架构原理

```
Claude Code
  │  Bash("cdp.mjs snap <target>")
  ▼
cdp.mjs CLI ──────────────────────────────────────┐
  │                                                │
  │ 1. 读取 ~/Library/.../DevToolsActivePort       │
  │ 2. 解析 WebSocket 端口                         │
  │ 3. 连接 Unix socket (per-tab daemon)           │
  │    └── 无 daemon? 自动 spawn 后台进程           │
  ▼                                                │
Per-tab Daemon (detached process)                  │
  │ - 持有 CDP WebSocket session                   │
  │ - NDJSON 协议通过 Unix socket                  │
  │ - 20min 空闲自动退出                           │
  ▼                                                │
Chrome Browser ◄───────────────────────────────────┘
  (真实用户会话，所有登录态/Cookie/扩展)
```

## 与 agent-browser 对比

| 维度 | chrome-cdp-skill | agent-browser |
|------|:---:|:---:|
| **引擎** | 直连真实 Chrome | 独立 Playwright/Chromium |
| **登录态** | ✅ 继承 Chrome | ❌ 需要手动登录 |
| **内存** | ~0（复用 Chrome） | ~200MB（独立进程） |
| **反爬** | 🟢🟢 真实指纹 | 🟢 Chromium 指纹 |
| **Session 隔离** | ❌ 共享 Chrome | ✅ 独立 session |
| **@ref 系统** | ❌ | ✅ 精确元素引用 |
| **适用场景** | 已登录页面、反爬站点 | 自动化测试、独立 session |

## 使用场景

- **读取 X/Twitter 帖子**: 直接操作已登录的 tab
- **Cloudflare 保护站点**: 真实 Chrome 指纹绕过
- **已登录的内部工具**: Gmail、Jira 等已登录页面
- **实时调试**: 操作用户正在使用的 tab

## 注意事项

> [!warning] 安全提醒
> - chrome-cdp 直连真实浏览器，操作会影响实际 Chrome 会话
> - 避免在有敏感数据的 tab 上执行未经审查的 JS
> - Daemon 20 分钟空闲自动退出，无需手动清理

> [!tip] eval 安全
> 避免跨 `eval` 调用使用 `querySelectorAll(...)[i]` 索引选择（DOM 可能在调用间变化）。
> 用稳定选择器或在单次 `eval` 中收集所有数据。
