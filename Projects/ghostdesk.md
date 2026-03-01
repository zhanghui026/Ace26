---
tags: [project, zig, ai, macos, tool]
created: 2026-01-15
status: planning
---

# GhostDesk - AI 原生操作系统外壳

> 一个 Mac 原生的 AI 工作台，左侧终端控制，右侧可切换 Web/Local 视窗。

## 核心概念

**GhostDesk** 是一个 **"Dual-Pane AI Workspace"**：
- **Left Pane (The Brain)**: Terminal + AI Chat + Action Log
- **Right Pane (The World)**: 可切换的视窗
  - **Web Mode**: Browser (WKWebView + Lightpanda)
  - **Local Mode**: Smart Finder (文件管理 + AI 操作追踪)

## 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                      GhostDesk (NSWindow)                    │
├──────────────────────────┬──────────────────────────────────┤
│                          │                                   │
│   Terminal (TUI)         │   Web / Local (Viewport)         │
│   ├─ libvaxis 渲染       │   ├─ WKWebView (人类浏览)        │
│   ├─ 命令输入            │   ├─ Lightpanda (AI 自动化)      │
│   └─ AI 日志流           │   └─ Smart Finder (本地文件)     │
│                          │                                   │
│   40%                    │   60%                             │
├──────────────────────────┴──────────────────────────────────┤
│   Status Bar: URL/Path | Agent Status | CPU/Mem             │
└─────────────────────────────────────────────────────────────┘
```

## 双核引擎

| 引擎 | 用途 | 技术 |
|------|------|------|
| **前台 (View)** | 日常浏览、查看资料 | WKWebView / Finder View |
| **后台 (Agent)** | AI 执行任务 | Lightpanda / Playwright |

## 技术栈 (Zig 生态)

| 组件 | 用途 | 链接 |
|------|------|------|
| **libvaxis** | TUI 终端界面 | [rockorager/libvaxis](https://github.com/rockorager/libvaxis) |
| **skhd.zig** | 窗口管理/快捷键 | [jackielii/skhd.zig](https://github.com/jackielii/skhd.zig) |
| **bun** | JS 运行时 | [oven-sh/bun](https://github.com/oven-sh/bun) |
| **lightpanda** | Zig headless browser | [lightpanda-io/browser](https://github.com/lightpanda-io/browser) |
| **mach** | GPU 渲染 (可选) | [hexops/mach](https://github.com/hexops/mach) |

## 交互模式

### 终端命令
```bash
# Shell 模式
ls, cd, git status

# Agent 模式 (前缀 / 或 @)
/visit google.com          # 打开网页
/extract table             # 提取页面表格
/organize ~/Downloads      # 整理文件夹
@writer "总结这篇文章"      # 调用 AI Agent
```

### 快捷键
| 键 | 功能 |
|----|------|
| `Ctrl+b o` | 切换焦点 |
| `Ctrl+Tab` | Web/Local 切换 |
| `Cmd+Enter` | 终端全屏 |
| `Cmd+Shift+Enter` | 视窗全屏 |

## 应用场景

1. **开发调试**: 终端跑服务，右侧实时查看效果
2. **信息搜集**: AI 自动搜索、提取、整理数据
3. **自动化**: 录制操作流程，一键回放
4. **文件管理**: AI 辅助整理本地文件

## 开发计划

### Phase 1: PoC 验证 ← 当前
- [ ] Zig + macOS Cocoa 互操作验证
- [ ] libvaxis TUI 可行性测试
- [ ] Lightpanda 编译与集成
- [ ] 最小化窗口原型

### Phase 2: 核心功能
- [ ] 左右分屏窗口
- [ ] 终端基础交互
- [ ] WKWebView 集成

### Phase 3: AI 集成
- [ ] Lightpanda 后台引擎
- [ ] Agent 接口
- [ ] 操作日志流

### Phase 4: 增强
- [ ] Finder 模式
- [ ] 操作录制/回放
- [ ] 完整快捷键

## 参考

- [Ghostty](https://github.com/ghostty-org/ghostty) - 终端渲染参考
- [Lightpanda](https://github.com/lightpanda-io/browser) - Zig browser
- [Playwright](https://playwright.dev/) - 浏览器自动化

---
*Created: 2026-01-15 | Updated: 2026-01-17*
