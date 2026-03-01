---
aliases: [Ghostty Configuration]
tags: [skill, learning, productivity, terminal]
skill: ghostty-terminal
category: productivity
status: practiced
source: community
learned: 2026-02-23
updated: 2026-02-23
---

# Ghostty 终端配置

> Ghostty 1.2.3 | macOS | GPU-accelerated terminal emulator written in Zig

## 文件结构

```
~/.config/ghostty/
├── config            # 主配置文件
├── theme-current     # 当前主题（由 switch-theme.sh 管理）
└── switch-theme.sh   # 主题切换脚本（fzf 交互式）
```

`~/.zshrc` 中的 alias：
```bash
alias gtheme="~/.config/ghostty/switch-theme.sh"
```

## 主配置概览

主题通过 `config-file` 引入外部文件 `theme-current`，切换主题时只修改该文件，主配置不动。

| 模块 | 配置 | 说明 |
|------|------|------|
| **字体** | JetBrainsMono Nerd Font 14pt | 加粗渲染 + 编程连字 (calt/liga) |
| **窗口** | 0.9 透明度 + blur 20 | 毛玻璃效果，透明标题栏 |
| **分屏区分** | unfocused-split-opacity = 0.55 | 非焦点分屏明显变暗，fill 跟随主题色 |
| **光标** | bar 样式 + 闪烁 | 0.8 透明度 |
| **Quick Terminal** | Ctrl+\` 全局唤出 | 顶部下拉，自动隐藏，0.15s 动画 |
| **macOS** | Option 当 Alt 键 | 支持 Option+B/F 按词跳转 |
| **安全** | 剪贴板粘贴保护 | 防恶意粘贴，关闭确认 |
| **性能** | 25MB scrollback | bold-is-bright 增强可见性 |

## 快捷键速查

### 标签页
| 快捷键 | 功能 |
|--------|------|
| `Cmd+T` | 新建标签页 |
| `Cmd+W` | 关闭当前面板 |
| `Cmd+Shift+Left/Right` | 切换标签页 |

### 分屏
| 快捷键 | 功能 |
|--------|------|
| `Cmd+D` | 右侧分屏 |
| `Cmd+Shift+D` | 下方分屏 |
| `Cmd+Alt+方向键` | 在分屏间移动焦点 |
| `Cmd+Shift+E` | 均分所有分屏 |
| `Cmd+Shift+F` | 当前分屏全屏/还原 |

### 其他
| 快捷键              | 功能            |
| ---------------- | ------------- |
| `Ctrl+\``        | 全局 Quake 下拉终端 |
| `Cmd+Shift+,`    | 重载配置          |
| `Cmd+Plus/Minus` | 放大/缩小字体       |
| `Cmd+0`          | 重置字体大小        |

## Quick Terminal（Quake 下拉终端）

### 什么是 Quake 下拉终端

名字来源于 1996 年的游戏 Quake -- 游戏中按 `~` 键会从屏幕顶部滑出一个控制台。Ghostty 的 Quick Terminal 是同样的概念：**在任何应用中按 `Ctrl+\``，屏幕顶部立即滑出一个终端窗口；再按一次，立即收回隐藏。**

它不是一个新的 Ghostty 窗口，而是一个始终驻留在后台的专用终端面板，召唤和隐藏的延迟几乎为零（0.15s 动画）。

### 核心优势

| 优势 | 说明 |
|------|------|
| **零切换成本** | 不需要 Cmd+Tab 在应用间切换，不需要找窗口，按一个键直接出现 |
| **上下文不丢失** | 隐藏后终端状态完全保留（工作目录、运行中的命令、历史），下次唤出原样恢复 |
| **不占窗口管理** | 不出现在 Cmd+Tab 切换列表和 Mission Control 中，桌面保持整洁 |
| **全局可用** | 在 VS Code、浏览器、Finder 等任何应用的任何全屏状态下都能唤出 |
| **自动隐藏** | 点击终端外的区域自动收回（`quick-terminal-autohide = true`） |

### 典型使用场景

**场景 1: 快速执行一条命令**
正在浏览器查文档，需要跑一下 `git status` 或 `docker ps` -- 按 `Ctrl+\`` 滑出终端，执行完毕，再按一次收回，全程不离开浏览器。

**场景 2: 持久监控面板**
在 Quick Terminal 里跑 `tail -f` 看日志或 `htop` 监控资源，需要时随时按 `Ctrl+\`` 查看，不需要时一键收起，不占桌面空间。

**场景 3: AI 编码工作流**
在 IDE 中编码时，Quick Terminal 跑着 Claude Code / Factory Droid 等 AI agent。需要交互时唤出，AI 在后台执行时收起继续编码，比 IDE 内置终端更灵活。

**场景 4: 快速笔记 / 计算**
临时需要用 `python3` 算个东西、`curl` 测个接口、`jq` 解析一段 JSON -- 唤出 Quick Terminal 做完即走。

**场景 5: SSH 常驻连接**
在 Quick Terminal 里保持一个 SSH 连接到服务器，随时唤出操作，不需要专门开一个终端窗口。

### 当前配置

```ini
quick-terminal-position = top        # 从顶部滑出
quick-terminal-screen = mouse        # 出现在鼠标所在的屏幕
quick-terminal-autohide = true       # 点击外部自动收回
quick-terminal-animation-duration = 0.15  # 150ms 滑出/收回动画
keybind = global:ctrl+grave_accent=toggle_quick_terminal  # Ctrl+` 全局热键
```

> **与 iTerm2 热键窗口的区别**: iTerm2 的 Hotkey Window 功能类似但需要额外配置 Profile。Ghostty 的 Quick Terminal 是内置原生功能，配置更简单，动画更流畅，内存占用更低。

---

## 主题切换

### 使用方法

```bash
# fzf 交互选择（推荐）
gtheme

# 直接指定
gtheme "Catppuccin Mocha"
gtheme "TokyoNight Day"
```

切换后 Ghostty 自动检测文件变化并重载。

### 精选主题列表

**深色 (22)**

| 主题 | 风格 |
|------|------|
| Catppuccin Mocha | 暖色深巧克力，社区最热门 |
| Catppuccin Macchiato | 比 Mocha 稍浅的暗色 |
| Catppuccin Frappe | 蓝灰调深色 |
| TokyoNight / Storm / Moon / Night | 蓝紫调，4 个浓度可选 |
| Dracula / Dracula+ | 经典紫色系 |
| Nord | 北欧冷色，蓝白灰 |
| Rose Pine / Moon | 柔和暖紫调 |
| Kanagawa Wave / Dragon | 日式水墨蓝 |
| Gruvbox Dark / Material Dark | 复古暖棕色 |
| Everforest Dark Hard | 自然绿调深色 |
| GitHub Dark / Dimmed | GitHub 同款 |
| Atom One Dark | Atom 编辑器经典 |
| Ayu Mirage | 深蓝灰，对比度适中 |
| Solarized Dark Patched | 经典 Solarized 改良 |

**浅色 (14)**

| 主题 | 风格 | 推荐场景 |
|------|------|----------|
| Catppuccin Latte | 暖白 | 与 Mocha 同系列，切换无违和感 |
| TokyoNight Day | 冷白偏蓝 | 长时间编码，对比度好 |
| Rose Pine Dawn | 暖粉白 | 柔和优雅 |
| GitHub Light Default | 纯白 | 和 GitHub 网页一致 |
| Atom One Light | 清爽明亮 | 经典编辑器风格 |
| Ayu Light | 温暖浅色 | 色彩柔和不刺眼 |
| Gruvbox Light / Material Light | 暖棕浅色 | 复古风格 |
| Everforest Light Med | 绿调暖白 | 最护眼的浅色之一 |
| Nord Light | 北欧浅色 | 冷色调但不刺眼 |
| Builtin Solarized Light | 经典米黄 | Solarized 标准浅色 |
| Flexoki Light | 纸质暖白 | 模拟纸张色温，眼睛最舒适 |
| Raycast Light | 干净明亮 | macOS 原生感 |
| Bluloco Light | 蓝调亮白 | 色彩鲜明，代码区分度高 |

### 自定义主题列表

编辑 `~/.config/ghostty/switch-theme.sh` 中的 `THEMES` 数组增减主题。Ghostty 内置 438 个主题，查看全部：

```bash
ghostty +list-themes
```

## 完整配置文件

```ini
# ============================================
# Ghostty Terminal - Complete Configuration
# ============================================
# File: ~/.config/ghostty/config
# Reload: Cmd+Shift+, (macOS)
# View options: ghostty +show-config --default --docs

# --- Typography ---
font-family = JetBrainsMono Nerd Font
font-size = 14
font-thicken = true
font-thicken-strength = 200
adjust-cell-height = 2
font-feature = calt
font-feature = liga

# --- Theme and Colors ---
config-file = /Users/zhanghui/.config/ghostty/theme-current

# --- Window and Appearance ---
background-opacity = 0.9
background-blur-radius = 20
macos-titlebar-style = transparent
window-padding-x = 10
window-padding-y = 8
window-save-state = always
window-theme = auto
window-inherit-working-directory = true
window-inherit-font-size = true
resize-overlay = after-first

# --- Unfocused Split Dimming ---
unfocused-split-opacity = 0.55

# --- Cursor ---
cursor-style = bar
cursor-style-blink = true
cursor-opacity = 0.8

# --- Mouse ---
mouse-hide-while-typing = true
copy-on-select = clipboard
link-url = true

# --- macOS Specific ---
macos-option-as-alt = true
confirm-close-surface = true
auto-update = check

# --- Quick Terminal (Quake-style dropdown) ---
quick-terminal-position = top
quick-terminal-screen = mouse
quick-terminal-autohide = true
quick-terminal-animation-duration = 0.15

# --- Security ---
clipboard-paste-protection = true
clipboard-paste-bracketed-safe = true

# --- Shell Integration ---
shell-integration = detect

# --- Keybindings ---
keybind = cmd+t=new_tab
keybind = cmd+shift+left=previous_tab
keybind = cmd+shift+right=next_tab
keybind = cmd+w=close_surface
keybind = cmd+d=new_split:right
keybind = cmd+shift+d=new_split:down
keybind = cmd+alt+left=goto_split:left
keybind = cmd+alt+right=goto_split:right
keybind = cmd+alt+up=goto_split:top
keybind = cmd+alt+down=goto_split:bottom
keybind = cmd+plus=increase_font_size:1
keybind = cmd+minus=decrease_font_size:1
keybind = cmd+zero=reset_font_size
keybind = global:ctrl+grave_accent=toggle_quick_terminal
keybind = cmd+shift+e=equalize_splits
keybind = cmd+shift+f=toggle_split_zoom
keybind = cmd+shift+comma=reload_config

# --- Clipboard ---
clipboard-read = ask
clipboard-write = allow

# --- Performance ---
scrollback-limit = 25000000
bold-is-bright = true
```

## 参考来源

- 初始配置: [davila7/ghostty_config](https://gist.github.com/davila7/5b07f55a6e65a06c121da9702d10c2e2)
- [Ghostty 官方文档](https://ghostty.org/docs)
- [Ghostty 配置在线工具](https://ghostty.zerebos.com)
- [A Minimal Ghostty Config](https://samuellawrentz.com/blog/minimal-ghostty-config/)
