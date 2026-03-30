---
aliases: [Ghostty Configuration]
tags: [skill, learning, productivity, terminal]
skill: ghostty-terminal
category: productivity
status: practiced
source: community
learned: 2026-02-23
updated: 2026-03-10
---

# Ghostty 终端配置

> Ghostty 1.3.0 | macOS | GPU-accelerated terminal emulator written in Zig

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
| **分屏** | unfocused-split-opacity = 0.55 | 非焦点分屏变暗，zoom 时可导航 |
| **目录继承** | 标签/分屏继承，新窗口不继承 | 1.3 新增细粒度控制 |
| **通知** | 长命令完成桌面通知 | 切后台 30s 后完成的命令触发通知 |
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
| `Ctrl+Shift+R` | 进入分屏 resize 模式（方向键调整，Esc 退出） |

### 搜索 (1.3 新增)
| 快捷键 | 功能 |
|--------|------|
| `Cmd+F` | Scrollback 搜索 |
| `Cmd+G` | 跳转到下一个匹配 |
| `Shift+Cmd+G` | 跳转到上一个匹配 |

### 其他
| 快捷键 | 功能 |
|--------|------|
| `Ctrl+\`` | 全局 Quake 下拉终端 |
| `Cmd+Shift+,` | 重载配置 |
| `Cmd+Plus/Minus` | 放大/缩小字体 |
| `Cmd+0` | 重置字体大小 |
| `Cmd+Shift+O` | 切换背景透明度 |
| `Cmd+Shift+\`` | 下一个 Ghostty 窗口 |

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

### Quick Terminal 环境变量 (1.3 新增)

1.3 自动设置 `GHOSTTY_QUICK_TERMINAL` 环境变量。在 `~/.zshrc` 中据此使用简短 prompt：

```bash
elif [[ -n "$GHOSTTY_QUICK_TERMINAL" ]]; then
  PROMPT='⚡ %1~ %# '
  RPROMPT=''
```

> **与 iTerm2 热键窗口的区别**: iTerm2 的 Hotkey Window 功能类似但需要额外配置 Profile。Ghostty 的 Quick Terminal 是内置原生功能，配置更简单，动画更流畅，内存占用更低。

---

## 命令完成通知 (1.3 新增)

在切到其他窗口后，长时间运行的命令（>30s）完成时会收到 macOS 桌面通知。跑测试、编译、AI 长任务时非常有用。

```ini
notify-on-command-finish = unfocused
notify-on-command-finish-action = no-bell,notify
notify-on-command-finish-after = 30s
```

| 值 | 说明 |
|------|------|
| `unfocused` | 仅终端窗口不在前台时通知 |
| `always` | 任何情况都通知 |
| `no-bell,notify` | 不响铃，只弹桌面通知 |

---

## Key Tables — 分屏 Resize 模式 (1.3 新增)

Key Tables 是模态快捷键（类似 vim 模式）。进入 resize 模式后，方向键调整分屏大小，Esc 退出。

```ini
keybind = ctrl+shift+r=activate_key_table:resize
keybind = resize/arrow_up=resize_split:up,10
keybind = resize/arrow_down=resize_split:down,10
keybind = resize/arrow_left=resize_split:left,10
keybind = resize/arrow_right=resize_split:right,10
keybind = resize/escape=deactivate_key_table
keybind = resize/catch_all=ignore
```

操作流程：`Ctrl+Shift+R` → 方向键反复调整 → `Esc` 退出。`catch_all=ignore` 防止调整时误输入。

---

## Scrollback 搜索 (1.3 新增)

开箱即用，无需配置。搜索在独立线程运行，不影响终端 I/O。

- `Cmd+F` 打开搜索框
- `Cmd+G` 下一个匹配
- `Shift+Cmd+G` 上一个匹配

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

> 完整配置见 `~/.config/ghostty/config`，此处省略以避免重复维护。使用 `ghostty +show-config` 查看当前生效配置。

## 1.3.0 升级受益的 Bug Fix

| Issue | 修复内容 |
|-------|---------|
| #10251 | Claude Code emoji/hyperlink 密集输出导致内存泄漏 |
| #9905 | Fish Ctrl+L 历史丢失（CSI Scroll Up 保留 scrollback） |
| #9588 | Quick Terminal 重启后状态恢复 |
| #10341 | zsh 窗口标题 `\n` 问题 |
| #10863 | Cmd+点击 `~` 路径正确展开 home 目录 |

## 其他 1.3 值得了解的功能

- **只读终端**: Command Palette 或绑定 `toggle_readonly`，监控面板防误输入
- **双击标签页重命名**: macOS 原生支持，无需配置
- **右键标签页设置颜色**: 视觉区分不同项目/环境
- **Session 搜索**: Command Palette 中按标题或工作目录搜索所有终端
- **AppleScript 自动化**: 预览功能，可脚本化控制窗口/标签/分屏
- **原生滚动条**: 默认跟随系统设置（`scrollbar = system`）

## 参考来源

- 初始配置: [davila7/ghostty_config](https://gist.github.com/davila7/5b07f55a6e65a06c121da9702d10c2e2)
- [Ghostty 官方文档](https://ghostty.org/docs)
- [Ghostty 1.3.0 Release Notes](https://ghostty.org/docs/help/release-notes#1.3.0)
- [Ghostty 配置在线工具](https://ghostty.zerebos.com)
- [A Minimal Ghostty Config](https://samuellawrentz.com/blog/minimal-ghostty-config/)
